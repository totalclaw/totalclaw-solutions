function xl(l, s) {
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
const wt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue-router"];
if (!wt) throw new Error("宿主模块未就绪：npm:vue-router");
wt.default;
const t = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/i18n.ts"];
if (!t) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/i18n.ts");
t.default;
const we = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/stores/notification.ts"];
if (!we) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/stores/notification.ts");
we.default;
const hl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/PageBackButton.vue"];
if (!hl) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/PageBackButton.vue");
const Yl = hl.default, xt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/ipcPlain.ts"];
if (!xt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/ipcPlain.ts");
xt.default;
const Yt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/humanize.ts"];
if (!Yt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/humanize.ts");
Yt.default;
const ie = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts"];
if (!ie) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts");
ie.default;
function Se(l, s) {
  return l == null || l === "" ? s || "" : Yt.humanizeErrorMessage(l, s || t.t("操作失败，请稍后重试"));
}
const nl = "⟪totalclaw-ipc-meta⟫";
function ht(l) {
  const s = l, n = [typeof l == "string" ? l : s?.message, s?.sourceMessage, s?.stack].filter((p) => typeof p == "string" && !!p), r = [];
  for (const p of n) {
    const o = p.indexOf(nl);
    if (r.push(o >= 0 ? p.slice(0, o) : p), !(o < 0))
      try {
        const c = JSON.parse(p.slice(o + nl.length).split(/\r?\n/, 1)[0] || "")?.sourceMessage;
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
  return n.invoke(l, xt.toPlain(s ?? {}));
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
const ye = e.ref(null), al = e.ref(!1);
async function Ce() {
  const l = await se("boot");
  return ye.value = l, l;
}
const St = e.ref(""), Fe = e.ref({ tab: "home", seq: 0 });
function it(l) {
  Fe.value = { tab: l, seq: Fe.value.seq + 1 };
}
const qt = e.ref(""), bt = e.ref("");
function Jl(l, s = "") {
  qt.value = l, bt.value = s, it("settings");
}
function Ie(l) {
  const s = l.kind === "task" ? "tasks" : l.kind === "meeting" || l.kind === "meeting_plan" ? "meetings" : "projects";
  Fe.value = { tab: s, link: l, seq: Fe.value.seq + 1 };
}
function Ql(l) {
  const s = Array.isArray(l) ? l[0] : l;
  if (typeof s != "string") return null;
  const n = /^(meeting|meeting_plan|task|project|project_summary|report):([A-Za-z0-9_-]{1,80})$/.exec(s.trim());
  return n ? { kind: n[1], id: n[2] } : null;
}
const Lt = {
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
function Xl(l) {
  const s = bl.findIndex((n) => n.statuses.includes(l));
  return s < 0 ? 0 : s;
}
const Ht = {
  offline: t.t("线下"),
  tencent: t.t("腾讯会议"),
  zoom: t.t("Zoom")
}, dt = {
  to_accept: t.t("待接收"),
  not_started: t.t("未开始"),
  in_progress: t.t("进行中"),
  done: t.t("已完成"),
  cancelled: t.t("已取消")
};
function _l(l) {
  return l ? l.stage === "review" ? t.t("异议处理中 · 待复核") : l.stage === "dept_reply" ? t.t("异议处理中 · 待部门回应") : l.stage === "arbitration" ? t.t("异议处理中 · 待裁决") : "" : "";
}
const Kt = {
  content: t.t("任务内容"),
  time: t.t("时间节点"),
  requirement: t.t("执行要求")
}, gt = {
  active: t.t("进行中"),
  closing: t.t("结项中"),
  archived: t.t("已归档")
};
t.t("待指认"), t.t("发言确认"), t.t("纪要终审"), t.t("定稿待选择"), t.t("指定负责人"), t.t("方案确认"), t.t("待接收"), t.t("更新进度"), t.t("我接收的任务"), t.t("异议复核"), t.t("异议回应"), t.t("待裁决"), t.t("报告审核"), t.t("处理失败"), t.t("发言人说不是本人"), t.t("离职人员待确认"), t.t("待上传"), t.t("总结报告未生成");
const Zl = {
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
const ol = ["#e05a8a", "#3b82f6", "#f59e0b", "#8b5cf6", "#ef4444", "#0ea5a4", "#16a34a", "#6366f1", "#d97706", "#0284c7"];
function Be(l) {
  const s = String(l || "?");
  let n = 0;
  for (const r of s) n = n * 31 + r.charCodeAt(0) >>> 0;
  return { text: s.slice(0, 1), color: ol[n % ol.length] };
}
const Jt = (l) => l && /^\d{4}-\d{2}-\d{2}$/.test(l) ? l.slice(5) : l || "-";
function Wt(l) {
  if (!l) return "-";
  const s = new Date(l), n = (r) => String(r).padStart(2, "0");
  return `${s.getFullYear()}-${n(s.getMonth() + 1)}-${n(s.getDate())}`;
}
function Ue(l) {
  const s = Math.max(0, Math.floor(l || 0)), n = Math.floor(s / 3600), r = Math.floor(s % 3600 / 60), p = s % 60, o = (c) => String(c).padStart(2, "0");
  return n ? `${n}:${o(r)}:${o(p)}` : `${o(r)}:${o(p)}`;
}
function Bl(l, s = Date.now()) {
  if (!l) return "";
  const n = s - l;
  if (n < 6e4) return t.t("刚刚");
  if (n < 36e5) return t.t("{n} 分钟前", { n: Math.floor(n / 6e4) });
  const r = new Date(l), p = (d) => String(d).padStart(2, "0"), o = new Date(s), c = new Date(s - 864e5), a = `${p(r.getHours())}:${p(r.getMinutes())}`;
  return r.toDateString() === o.toDateString() ? t.t("今天 {t}", { t: a }) : r.toDateString() === c.toDateString() ? t.t("昨天 {t}", { t: a }) : `${p(r.getMonth() + 1)}-${p(r.getDate())} ${a}`;
}
const sl = e.ref(!1), Ut = e.ref(""), wl = "totalclaw:meeting-mgmt-operator:v1";
function en() {
  try {
    return localStorage.getItem(wl) || "";
  } catch {
    return "";
  }
}
const at = e.ref(en());
function tn(l) {
  at.value = l;
  try {
    localStorage.setItem(wl, l);
  } catch {
  }
}
let ot = null;
function Qe(l = !1) {
  if (!l && ot && Date.now() - ot.at < 3e4) return ot.data;
  const s = se("people.list").then((n) => ({ depts: n?.depts ?? [], people: n?.people ?? [] }));
  return ot = { at: Date.now(), data: s }, s.catch(() => {
    ot = null;
  }), s;
}
function _t() {
  ot = null;
}
function Sl(l, s = "", n) {
  const r = s.trim().toLowerCase(), p = l.people.filter((d) => !d.left && !0 && (!r || d.name.toLowerCase().includes(r) || (d.title || "").toLowerCase().includes(r))), o = [], c = /* @__PURE__ */ new Set();
  for (const d of l.depts) {
    const i = p.filter((y) => y.deptId === d.id);
    c.add(d.id), i.length && o.push({ id: d.id, name: d.name, people: i });
  }
  const a = p.filter((d) => !c.has(d.deptId));
  return a.length && o.push({ id: "", name: t.t("其他"), people: a }), o;
}
const Re = (l) => String(l).padStart(2, "0");
function qe(l) {
  if (!l) return "-";
  const s = new Date(l);
  return `${s.getFullYear()}-${Re(s.getMonth() + 1)}-${Re(s.getDate())} ${Re(s.getHours())}:${Re(s.getMinutes())}`;
}
function Bt(l) {
  if (!l) return "-";
  const s = new Date(l);
  return `${Re(s.getMonth() + 1)}-${Re(s.getDate())}`;
}
function Dt(l) {
  const s = new Date(l);
  return `${s.getFullYear()}-${Re(s.getMonth() + 1)}-${Re(s.getDate())}`;
}
function ln(l) {
  const s = new Date(l);
  return `${Dt(l)}T${Re(s.getHours())}:${Re(s.getMinutes())}`;
}
function nn(l) {
  const s = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(l || "");
  return s ? new Date(+s[1], +s[2] - 1, +s[3], +s[4], +s[5]).getTime() : NaN;
}
function an(l) {
  const s = Number(l) || 0;
  return s >= 1024 ** 3 ? `${(s / 1024 ** 3).toFixed(2)} GB` : s >= 1024 ** 2 ? `${(s / 1024 ** 2).toFixed(1)} MB` : s >= 1024 ? `${Math.round(s / 1024)} KB` : `${s} B`;
}
function on(l) {
  const s = Math.round(Number(l) || 0);
  if (!s) return "";
  const n = Math.max(1, Math.round(s / 60));
  return n < 60 ? t.t("{n} 分钟", { n }) : t.t("{h} 小时 {m} 分", { h: Math.floor(n / 60), m: Re(n % 60) });
}
function sn(l) {
  const s = Math.max(0, Math.floor(l / 1e3));
  if (s < 60) return t.t("{n} 秒", { n: s });
  const n = Math.floor(s / 60);
  return n < 60 ? t.t("{m} 分 {s} 秒", { m: n, s: s % 60 }) : t.t("{h} 小时 {m} 分", { h: Math.floor(n / 60), m: Re(n % 60) });
}
const rn = () => [t.t("周日"), t.t("周一"), t.t("周二"), t.t("周三"), t.t("周四"), t.t("周五"), t.t("周六")];
function cn(l, s = Date.now()) {
  const n = /^(\d{4})-(\d{2})-(\d{2})$/.exec(l || "");
  if (!n) return { day: "", md: l || "-" };
  const r = `${n[2]}-${n[3]}`;
  if (l === Dt(s)) return { day: t.t("今天"), md: r };
  if (l === Dt(s + 864e5)) return { day: t.t("明天"), md: r };
  const p = new Date(+n[1], +n[2] - 1, +n[3]).getDay();
  return { day: rn()[p], md: r };
}
const pt = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
function dn(l) {
  const s = l + 1;
  let n = !1;
  try {
    n = String(t.i18n.global.locale.value || "zh-CN") === "zh-CN";
  } catch {
    n = !0;
  }
  if (!n) return String(s);
  const r = pt[10];
  return s <= 10 ? pt[s] : s < 20 ? r + pt[s - 10] : s < 100 ? pt[Math.floor(s / 10)] + r + (s % 10 ? pt[s % 10] : "") : String(s);
}
const Ct = {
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
}, ct = {
  extract: t.t("提取音轨"),
  transcribe: t.t("转写"),
  diarize: t.t("识别发言人"),
  parse: t.t("解析文字记录"),
  organize: t.t("AI 整理纪要"),
  done: t.t("处理完成")
}, rl = {
  audio: t.t("录音"),
  video: t.t("录屏"),
  transcript: t.t("文字记录")
};
function il(l, s) {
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
  const o = [...p.values()].map((a) => ({ ...a, label: s || !a.projectName ? a.title : `${a.title} · ${a.projectName}` })), c = /* @__PURE__ */ new Map();
  for (const a of o) {
    const d = (c.get(a.label) ?? 0) + 1;
    c.set(a.label, d), d > 1 && (a.label = `${a.label} (${d})`);
  }
  return {
    projects: [...r.values()],
    meetings: o.map(({ id: a, label: d, count: i }) => ({ id: a, label: d, count: i }))
  };
}
function cl(l, s) {
  return (Array.isArray(l) ? l : []).filter((r) => (!s.projectId || r.projectId === s.projectId) && (!s.meetingId || r.meetingId === s.meetingId));
}
const dl = { urgent: 0, today: 1, week: 2 }, mn = ["urgent", "today", "week"], un = { urgent: t.t("紧急"), today: t.t("今天"), week: t.t("本周") }, ml = { meeting: t.t("会议"), task: t.t("任务"), project: t.t("项目") };
function pn(l) {
  const s = Array.isArray(l) ? l : [];
  return mn.map((n) => {
    const r = s.filter((p) => (p.urgency || "week") === n).sort((p, o) => (p.at || 0) - (o.at || 0));
    return { key: n, title: un[n], urgent: n === "urgent", items: r };
  }).filter((n) => n.items.length);
}
const vn = {
  speech_confirm: t.t("等确认发言"),
  plan_confirm: t.t("等确认方案"),
  accept_task: t.t("等接收任务"),
  dept_reply: t.t("等回应驳回"),
  task_overdue: t.t("任务逾期"),
  task_progress: t.t("等更新进度")
}, ul = ["speech_confirm", "plan_confirm", "accept_task", "dept_reply", "task_overdue", "task_progress"];
function kn(l) {
  const s = /* @__PURE__ */ new Map();
  for (const r of Array.isArray(l) ? l : [])
    s.has(r.type) || s.set(r.type, []), s.get(r.type).push(r);
  const n = (r) => {
    const p = ul.indexOf(r);
    return p < 0 ? ul.length : p;
  };
  return [...s.entries()].map(([r, p]) => ({
    key: r,
    title: vn[r] || r,
    urgent: p.some((o) => o.urgency === "urgent"),
    items: [...p].sort((o, c) => dl[o.urgency] - dl[c.urgency] || (o.since || 0) - (c.since || 0))
  })).sort((r, p) => Number(p.urgent) - Number(r.urgent) || n(r.key) - n(p.key));
}
function gn(l) {
  if (!l) return "";
  const s = l.me?.person?.name;
  if (s && (l.projects || []).some((r) => r.ownerName === s)) return t.t("项目负责人");
  const n = new Set((l.todos || []).map((r) => r.type));
  return n.has("arbitrate") || n.has("review_report") || n.has("regen_report") ? t.t("项目负责人") : n.has("review_minutes") || n.has("assign_speaker") || n.has("decide_tasks") || n.has("assign_owner") || n.has("retry_process") || n.has("resolve_dispute") || n.has("proxy_confirm") || n.has("upload_files") ? t.t("主持人") : n.has("confirm_plan") || n.has("review_objection") ? t.t("任务负责人") : n.has("accept_task") || n.has("update_progress") || n.has("do_task") || n.has("dept_reply") ? t.t("部门负责人") : n.has("confirm_speech") ? t.t("发言人") : l.me?.isAdmin ? t.t("管理员") : t.t("项目成员");
}
function fn(l, s) {
  if (!l) return "";
  const n = l.meeting.status;
  return l.my.isPlanOwner && (n === "plan_confirm" || n === "dispatched") ? t.t("任务负责人") : l.my.isHost ? t.t("主持人") : l.my.isPlanOwner ? t.t("任务负责人") : l.my.isSpeaker ? t.t("发言人") : s && l.meeting.attendeeIds.includes(s) ? t.t("参会人") : t.t("项目成员");
}
function et(l, s) {
  return l.speakers.find((n) => n.label === s)?.personId;
}
function Ft(l, s) {
  return l.speakers.find((n) => n.label === s);
}
function yn(l, s) {
  return Ft(l, s)?.kind === "ignored";
}
function ft(l, s) {
  const n = Ft(l.meeting, s);
  if (n?.kind === "external") return n.externalName || s;
  if (n?.kind === "ignored") return t.t("无效 / 杂音");
  const r = n?.personId;
  return r && l.names[r] ? l.names[r].name : t.t("未识别 {label}", { label: s });
}
function En(l, s) {
  const n = Ft(l.meeting, s);
  return n?.kind === "external" ? t.t("外部") : n?.personId && l.names[n.personId]?.left ? t.t("已离职") : "";
}
function yt(l, s, n) {
  if (Ft(l.meeting, s)?.kind) return !1;
  if (l.my.myLabels.includes(s)) return !0;
  const r = et(l.meeting, s);
  return !!n && r === n;
}
function $n(l, s) {
  const n = l.meeting;
  return n.status !== "pending_confirm" || !n.segments.some((p) => yt(l, p.speakerLabel, s)) ? !1 : l.my.isHost ? (s ? n.confirmations.find((p) => p.personId === s) : void 0)?.status === "pending" : !0;
}
function Nn(l, s, n = 2) {
  const r = l.meeting.segments.map((o, c) => ({ s: o, idx: c })).sort((o, c) => o.s.start - c.s.start || o.idx - c.idx).map((o) => o.s), p = /* @__PURE__ */ new Map();
  for (let o = 0; o < r.length; o++) {
    const c = r[o];
    if (!yt(l, c.speakerLabel, s)) continue;
    const a = [];
    for (let d = o - 1; d >= 0 && a.length < n; d--) {
      const i = r[d];
      if (yt(l, i.speakerLabel, s)) break;
      a.unshift(i);
    }
    a.length && p.set(c.id, a);
  }
  return p;
}
function Vn(l) {
  const s = l.meeting, n = new Map(s.segments.map((a) => [a.id, a])), r = /* @__PURE__ */ new Set(), p = [], o = (a) => {
    const d = [];
    for (const i of a) {
      const y = n.get(i);
      if (!y) continue;
      const N = ft(l, y.speakerLabel);
      d.includes(N) || d.push(N);
    }
    return d;
  };
  for (const a of s.topics || []) {
    const d = (a.segmentIds || []).filter((i) => n.has(i) && !r.has(i));
    d.forEach((i) => r.add(i)), p.push({ id: a.id, title: a.title, segmentIds: d, speakers: o(d) });
  }
  const c = s.segments.filter((a) => !r.has(a.id)).sort((a, d) => a.start - d.start).map((a) => a.id);
  return c.length && p.push({ id: "__rest", title: p.length ? t.t("其他发言") : t.t("全部发言"), segmentIds: c, speakers: o(c) }), p;
}
function hn(l, s) {
  const n = l?.log?.length ? l.log[l.log.length - 1].at : void 0;
  return Math.max(s || 0, n || 0, l?.startedAt || 0) || void 0;
}
const bn = 10 * 6e4, _n = {
  key: 0,
  class: "mm-pcols__empty"
}, Bn = {
  class: "mm-pcol c1",
  "data-test": "mm-pcol-projects"
}, wn = { class: "mm-pcol__head" }, Sn = { class: "mm-pcol__n" }, Dn = ["aria-label"], Cn = ["aria-selected", "tabindex", "data-key", "data-test", "title", "onClick", "onDblclick"], Tn = { class: "mm-item__main" }, In = ["title"], Mn = ["title"], zn = { class: "mm-item__foot" }, An = ["title"], jn = { class: "mm-bar" }, Ln = {
  class: "mm-pcol c2",
  "data-test": "mm-pcol-meetings"
}, Fn = { class: "mm-pcol__head" }, On = { class: "mm-pcol__n" }, Un = {
  key: 0,
  class: "mm-pcol__ctx",
  "data-test": "mm-pcol-project-ctx"
}, Pn = ["title"], Rn = ["aria-label"], qn = {
  key: 0,
  class: "mm-pcol__none",
  "data-test": "mm-pcol-meetings-empty"
}, Hn = ["aria-selected", "tabindex", "data-key", "data-test", "title", "onClick", "onDblclick"], Kn = { class: "mm-item__main" }, Wn = ["title"], Gn = ["title"], xn = { class: "mm-item__foot" }, Yn = ["title"], Jn = { class: "mm-bar" }, Qn = {
  class: "mm-pcol prog",
  "data-test": "mm-pcol-progress"
}, Xn = { class: "mm-pcol__head" }, Zn = ["title"], ea = { class: "mm-prog__head" }, ta = ["aria-label"], la = ["aria-current"], na = { class: "mm-steps__dot" }, aa = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, oa = { class: "mm-steps__label" }, sa = { class: "mm-facts" }, ra = {
  key: 0,
  class: "mm-bar wide"
}, ia = {
  key: 1,
  class: "mm-prog__note",
  "data-test": "mm-prog-note"
}, ca = { class: "mm-facts" }, da = {
  key: 0,
  class: "mm-bar wide"
}, ma = {
  key: 3,
  class: "mm-ptasks",
  "data-test": "mm-prog-tasks"
}, ua = {
  key: 0,
  class: "mm-pcol__none inline"
}, pa = { key: 1 }, va = ["data-test"], ka = ["aria-expanded", "data-test", "onClick"], ga = {
  class: "mm-ptask__ico",
  "aria-hidden": "true"
}, fa = { class: "mm-item__main" }, ya = ["title"], Ea = ["title"], $a = { class: "mm-item__foot" }, Na = ["title"], Va = { class: "mm-bar" }, ha = ["data-test"], ba = ["aria-label", "data-test"], _a = ["aria-current"], Ba = { class: "mm-steps__dot" }, wa = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Sa = { class: "mm-steps__label" }, Da = { class: "mm-facts" }, Ca = {
  key: 0,
  class: "mm-bar wide"
}, Ta = { class: "mm-ptask__act" }, Ia = ["data-test", "onClick"], Ma = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectColumns",
  props: {
    tree: {}
  },
  setup(l) {
    const s = l, n = { bad: "ri-error-warning-line", warn: "ri-time-line", ok: "ri-checkbox-circle-line" }, r = (S) => S.replace(/["\\]/g, "\\$&"), p = (S, U) => U ? Math.max(0, Math.min(100, Math.round(S / U * 100))) : 0, o = (S) => Math.max(0, Math.min(100, Math.round(Number(S) || 0))), c = (S, U, q) => U ? { pct: p(S, U), text: `${S}/${U}`, title: t.t("任务完成 {a}/{b}", { a: S, b: U }), bad: q > 0 } : void 0, a = e.computed(() => s.tree.map((S) => ({
      key: `p:${S.id}`,
      id: S.id,
      kind: "project",
      title: S.name,
      note: S.note,
      icon: "ri-folder-3-line",
      tone: S.overdue ? "bad" : S.status === "closing" ? "warn" : "brand",
      tags: [
        { text: gt[S.status] || S.status, tone: S.status === "active" ? "brand" : "warn" },
        ...S.isOwner ? [{ text: t.t("我负责"), tone: "" }] : []
      ],
      progress: c(S.done, S.total, S.overdue),
      late: S.overdue > 0
    })));
    function d(S) {
      return S.overdue ? "bad" : Ct[S.status] || "";
    }
    function i(S) {
      return [
        { text: Lt[S.status] || S.status, tone: Ct[S.status] || "" },
        ...S.isHost ? [{ text: t.t("我主持"), tone: "" }] : []
      ];
    }
    const y = e.ref(""), N = e.ref(""), g = /* @__PURE__ */ new Map(), V = e.computed(() => s.tree.find((S) => S.id === y.value)), D = e.computed(() => {
      const S = V.value;
      if (!S) return [];
      const U = S.meetings.map((q) => ({
        key: `m:${q.id}`,
        id: q.id,
        kind: "meeting",
        title: q.title,
        note: `${Bt(q.time)} · ${q.note}`,
        icon: "ri-vidicon-line",
        tone: d(q),
        tags: i(q),
        progress: c(q.done, q.total, q.overdue),
        late: q.overdue > 0
      }));
      if (S.otherTasks.length) {
        const q = S.otherTasks.filter((de) => de.overdue).length;
        U.push({
          key: `o:${S.id}`,
          id: S.id,
          kind: "other",
          title: t.t("其他任务"),
          note: t.t("{n} 项任务和你有关，但所属会议你没参加", { n: S.otherTasks.length }),
          icon: "ri-stack-line",
          tone: q ? "bad" : "muted",
          tags: [],
          progress: c(S.otherTasks.filter((de) => de.status === "done").length, S.otherTasks.length, q),
          late: q > 0
        });
      }
      return U;
    }), E = e.computed(() => N.value.startsWith("m:") ? V.value?.meetings.find((S) => `m:${S.id}` === N.value) : void 0), u = e.computed(() => !!V.value && N.value === `o:${V.value.id}`), m = e.computed(() => E.value?.tasks ?? (u.value ? V.value.otherTasks : [])), h = e.computed(() => {
      const S = E.value;
      return S ? S.status === "dispatched" ? t.t("这场会派发的任务你都看不到") : S.status === "ended" ? t.t("这场会不需要生成任务") : t.t("方案确认后才会派发任务") : "";
    }), C = e.computed(() => E.value?.title ?? (u.value ? t.t("其他任务") : V.value?.name ?? ""));
    function M() {
      const S = D.value.map((q) => q.key);
      if (S.includes(N.value)) return;
      const U = g.get(y.value);
      N.value = U && S.includes(U) ? U : S[0] ?? "";
    }
    e.watch(() => s.tree, (S) => {
      S.some((U) => U.id === y.value) || (y.value = S[0]?.id ?? ""), M();
    }, { immediate: !0 });
    const T = e.ref(null), w = e.ref(null), O = e.ref(null);
    function I(S) {
      S !== y.value && (y.value = S, N.value = "", M(), e.nextTick(() => {
        w.value?.scrollTo?.({ top: 0 }), O.value?.scrollTo?.({ top: 0 });
      }));
    }
    function _(S) {
      S !== N.value && (N.value = S, g.set(y.value, S), e.nextTick(() => O.value?.scrollTo?.({ top: 0 })));
    }
    const f = e.ref(/* @__PURE__ */ new Set());
    function $(S) {
      const U = new Set(f.value);
      U.has(S) ? U.delete(S) : U.add(S), f.value = U;
    }
    function z(S) {
      return S.status === "done" ? "ok" : S.overdue ? "bad" : S.objectionStage || S.status === "to_accept" ? "warn" : S.status === "in_progress" ? "brand" : "muted";
    }
    function A(S) {
      return S.status === "done" ? "ri-checkbox-circle-fill" : S.overdue ? "ri-error-warning-fill" : S.objectionStage ? "ri-question-answer-line" : "ri-checkbox-blank-circle-line";
    }
    function ee(S) {
      const U = [];
      return S.objectionStage ? U.push({ text: t.t("异议中"), tone: "warn" }) : U.push({ text: dt[S.status] || S.status, tone: S.status === "done" ? "ok" : S.status === "to_accept" ? "warn" : S.status === "in_progress" ? "brand" : "" }), S.overdue && U.push({ text: t.t("逾期 {n} 天", { n: Math.max(1, S.overdueDays) }), tone: "bad" }), S.mine ? U.push({ text: t.t("我的"), tone: "brand" }) : S.byMe && U.push({ text: t.t("我派发"), tone: "" }), U;
    }
    const X = [
      { label: t.t("录音处理"), statuses: ["pending_upload", "processing", "failed"] },
      { label: t.t("发言确认"), statuses: ["pending_assign", "pending_confirm"] },
      { label: t.t("纪要定稿"), statuses: ["pending_review", "finalized", "ended"] },
      { label: t.t("执行方案"), statuses: ["pending_owner", "plan_confirm"] },
      { label: t.t("任务派发"), statuses: ["dispatched"] }
    ], Z = [
      { label: t.t("待接收"), status: "to_accept" },
      { label: t.t("未开始"), status: "not_started" },
      { label: t.t("进行中"), status: "in_progress" },
      { label: t.t("已完成"), status: "done" }
    ];
    function L(S) {
      const U = S.status, q = X.findIndex((de) => de.statuses.includes(U));
      return X.map((de, pe) => ({
        label: de.label,
        state: U === "dispatched" ? "done" : U === "ended" ? pe <= q ? "done" : "skip" : pe < q ? "done" : pe === q ? U === "failed" ? "bad" : "cur" : "todo"
      }));
    }
    function ne(S) {
      const U = Z.findIndex((q) => q.status === S.status);
      return Z.map((q, de) => ({
        label: q.label,
        state: S.status === "done" || de < U ? "done" : de === U ? S.overdue || S.objectionStage ? "bad" : "cur" : "todo"
      }));
    }
    function W(S) {
      return [
        { label: t.t("时间"), value: Bt(S.time) },
        { label: t.t("主持人"), value: S.isHost ? t.t("{p0}（我）", { p0: S.hostName }) : S.hostName },
        ...S.total ? [
          { label: t.t("任务完成"), value: `${S.done}/${S.total}`, pct: p(S.done, S.total), tone: S.overdue ? "bad" : void 0 },
          { label: t.t("逾期任务"), value: S.overdue ? t.t("{n} 项", { n: S.overdue }) : t.t("没有"), tone: S.overdue ? "bad" : "ok" }
        ] : []
      ];
    }
    function H(S) {
      return [
        { label: t.t("项目负责人"), value: S.isOwner ? t.t("{p0}（我）", { p0: S.ownerName }) : S.ownerName },
        { label: t.t("状态"), value: gt[S.status] || S.status },
        { label: t.t("任务完成"), value: S.total ? `${S.done}/${S.total}` : t.t("还没有派发任务"), pct: S.total ? p(S.done, S.total) : void 0, tone: S.overdue ? "bad" : void 0 },
        { label: t.t("逾期任务"), value: S.overdue ? t.t("{n} 项", { n: S.overdue }) : t.t("没有"), tone: S.overdue ? "bad" : "ok" }
      ];
    }
    function x(S) {
      const U = S.due ? cn(S.due).md : "—";
      return [
        { label: t.t("接收人"), value: S.mine ? t.t("{p0}（我）", { p0: S.assigneeName }) : S.assigneeName },
        ...S.deptName ? [{ label: t.t("部门"), value: S.deptName }] : [],
        { label: t.t("任务负责人"), value: S.byMe ? t.t("{p0}（我）", { p0: S.ownerNames }) : S.ownerNames },
        { label: t.t("截止"), value: S.overdue ? t.t("{p0} · 逾期 {n} 天", { p0: U, n: Math.max(1, S.overdueDays) }) : U, tone: S.overdue ? "bad" : void 0 },
        S.status === "done" ? { label: t.t("完成时间"), value: S.doneAt ? Bt(S.doneAt) : "—", tone: "ok" } : { label: t.t("进度"), value: `${o(S.percent)}%`, pct: o(S.percent), tone: S.overdue ? "bad" : void 0 },
        ...S.status !== "done" && S.status !== "to_accept" ? [{ label: t.t("最近更新"), value: Bl(S.lastProgressAt) }] : []
      ];
    }
    function te(S, U) {
      e.nextTick(() => {
        const q = S?.querySelector(`[data-key="${r(U)}"]`);
        q?.focus(), q?.scrollIntoView?.({ block: "nearest" });
      });
    }
    function ce(S, U) {
      const q = U === 0 ? a.value : D.value, de = U === 0 ? `p:${y.value}` : N.value, pe = q.findIndex((F) => F.key === de), ge = (F) => {
        F && (U === 0 ? I(F.id) : _(F.key), te(U === 0 ? T.value : w.value, F.key));
      };
      let j = !0;
      if (S.key === "ArrowDown") ge(q[Math.min(q.length - 1, pe + 1)]);
      else if (S.key === "ArrowUp") ge(q[Math.max(0, pe - 1)]);
      else if (S.key === "Home") ge(q[0]);
      else if (S.key === "End") ge(q[q.length - 1]);
      else if (S.key === "ArrowRight")
        U === 0 && N.value ? te(w.value, N.value) : U === 1 && e.nextTick(() => O.value?.querySelector("button")?.focus());
      else if (S.key === "ArrowLeft")
        U === 1 && te(T.value, `p:${y.value}`);
      else if (S.key === "Enter") {
        const F = q[pe];
        F?.kind === "project" ? Ie({ kind: "project", id: F.id }) : F?.kind === "meeting" && Ie({ kind: "meeting", id: F.id });
      } else j = !1;
      j && S.preventDefault();
    }
    function J(S) {
      S.key !== "ArrowLeft" || !N.value || (S.preventDefault(), te(w.value, N.value));
    }
    return (S, U) => (e.openBlock(), e.createElementBlock(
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
            e.createElementVNode("section", Bn, [
              e.createElementVNode("header", wn, [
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
                  e.toDisplayString(S.$t("项目")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  Sn,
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
                "aria-label": S.$t("项目"),
                onKeydown: U[0] || (U[0] = (q) => ce(q, 0))
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(a.value, (q) => (e.openBlock(), e.createElementBlock("div", {
                    key: q.key,
                    class: e.normalizeClass(["mm-item", { on: q.id === y.value, late: q.late }]),
                    role: "option",
                    "aria-selected": q.id === y.value,
                    tabindex: q.id === y.value ? 0 : -1,
                    "data-key": q.key,
                    "data-test": `mm-pcol-p-${q.id}`,
                    title: S.$t("双击打开项目"),
                    onClick: (de) => I(q.id),
                    onDblclick: (de) => e.unref(Ie)({ kind: "project", id: q.id })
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
                    e.createElementVNode("span", Tn, [
                      e.createElementVNode("strong", {
                        title: q.title
                      }, e.toDisplayString(q.title), 9, In),
                      e.createElementVNode("small", {
                        title: q.note
                      }, e.toDisplayString(q.note), 9, Mn),
                      e.createElementVNode("span", zn, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(q.tags, (de) => (e.openBlock(), e.createElementBlock(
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
                        q.progress ? (e.openBlock(), e.createElementBlock("span", {
                          key: 0,
                          class: "mm-item__prog",
                          title: q.progress.title
                        }, [
                          e.createElementVNode("span", jn, [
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
                        ], 8, An)) : e.createCommentVNode("v-if", !0)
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
                  ], 42, Cn))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 40, Dn)
            ]),
            e.createCommentVNode(" ② 会议（选中项目的） "),
            e.createElementVNode("section", Ln, [
              e.createElementVNode("header", Fn, [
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
                  e.toDisplayString(S.$t("会议")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  On,
                  e.toDisplayString(V.value?.meetings.length ?? 0),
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
                V.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "ss-link mm-pcol__link",
                  "data-test": "mm-pcol-open-project",
                  onClick: U[1] || (U[1] = (q) => e.unref(Ie)({ kind: "project", id: V.value.id }))
                }, [
                  e.createTextVNode(
                    e.toDisplayString(S.$t("打开项目")),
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
              V.value ? (e.openBlock(), e.createElementBlock("p", Un, [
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
                  title: V.value.name
                }, e.toDisplayString(V.value.name), 9, Pn),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(S.$t("负责人 {p0}", { p0: V.value.isOwner ? S.$t("{p0}（我）", { p0: V.value.ownerName }) : V.value.ownerName })),
                  1
                  /* TEXT */
                )
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", {
                ref_key: "col2",
                ref: w,
                class: "mm-pcol__body",
                role: "listbox",
                "aria-label": S.$t("会议"),
                onKeydown: U[2] || (U[2] = (q) => ce(q, 1))
              }, [
                D.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                  "p",
                  qn,
                  e.toDisplayString(S.$t("这个项目还没有和你有关的会议")),
                  1
                  /* TEXT */
                )),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(D.value, (q) => (e.openBlock(), e.createElementBlock("div", {
                    key: q.key,
                    class: e.normalizeClass(["mm-item", [q.kind, { on: q.key === N.value, late: q.late }]]),
                    role: "option",
                    "aria-selected": q.key === N.value,
                    tabindex: q.key === N.value ? 0 : -1,
                    "data-key": q.key,
                    "data-test": q.kind === "other" ? `mm-pcol-o-${y.value}` : `mm-pcol-m-${q.id}`,
                    title: q.kind === "meeting" ? S.$t("双击打开会议") : void 0,
                    onClick: (de) => _(q.key),
                    onDblclick: (de) => q.kind === "meeting" && e.unref(Ie)({ kind: "meeting", id: q.id })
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
                    e.createElementVNode("span", Kn, [
                      e.createElementVNode("strong", {
                        title: q.title
                      }, e.toDisplayString(q.title), 9, Wn),
                      e.createElementVNode("small", {
                        title: q.note
                      }, e.toDisplayString(q.note), 9, Gn),
                      e.createElementVNode("span", xn, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(q.tags, (de) => (e.openBlock(), e.createElementBlock(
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
                        q.progress ? (e.openBlock(), e.createElementBlock("span", {
                          key: 0,
                          class: "mm-item__prog",
                          title: q.progress.title
                        }, [
                          e.createElementVNode("span", Jn, [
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
                        ], 8, Yn)) : e.createCommentVNode("v-if", !0)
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
                  ], 42, Hn))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 40, Rn)
            ]),
            e.createCommentVNode(" ③ 进展（选中会议的；项目还没有会议时是项目概况） "),
            e.createElementVNode("section", Qn, [
              e.createElementVNode("header", Xn, [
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
                  e.toDisplayString(S.$t("进展")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("small", {
                  class: "mm-pcol__sub",
                  title: C.value
                }, e.toDisplayString(C.value), 9, Zn)
              ]),
              e.createElementVNode(
                "div",
                {
                  ref_key: "col3",
                  ref: O,
                  class: "mm-pcol__body prog",
                  onKeydown: J
                },
                [
                  E.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("div", ea, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(i(E.value), (q) => (e.openBlock(), e.createElementBlock(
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
                          onClick: U[3] || (U[3] = (q) => e.unref(Ie)({ kind: "meeting", id: E.value.id }))
                        }, [
                          e.createTextVNode(
                            e.toDisplayString(S.$t("打开会议")),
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
                        "aria-label": S.$t("进度阶段"),
                        "data-test": "mm-prog-steps"
                      }, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(L(E.value), (q, de) => (e.openBlock(), e.createElementBlock("li", {
                            key: q.label,
                            class: e.normalizeClass(q.state),
                            "aria-current": q.state === "cur" ? "step" : void 0
                          }, [
                            e.createElementVNode("span", na, [
                              q.state === "done" ? (e.openBlock(), e.createElementBlock("i", aa)) : (e.openBlock(), e.createElementBlock(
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
                              oa,
                              e.toDisplayString(q.label),
                              1
                              /* TEXT */
                            )
                          ], 10, la))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ], 8, ta),
                      e.createElementVNode(
                        "p",
                        {
                          class: e.normalizeClass(["mm-prog__note", d(E.value)]),
                          "data-test": "mm-prog-note"
                        },
                        [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(n[d(E.value)] || "ri-information-line"),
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
                      e.createElementVNode("dl", sa, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(W(E.value), (q) => (e.openBlock(), e.createElementBlock(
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
                                  q.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", ra, [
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
                  )) : u.value && V.value ? (e.openBlock(), e.createElementBlock("p", ia, [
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
                      e.toDisplayString(S.$t("这些任务由你接收或由你派发，但所属会议你不在参会人里，所以只列任务本身")),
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
                      e.createElementVNode("dl", ca, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(H(V.value), (q) => (e.openBlock(), e.createElementBlock(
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
                                  q.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", da, [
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
                  E.value || u.value ? (e.openBlock(), e.createElementBlock("section", ma, [
                    e.createElementVNode("h5", null, [
                      e.createTextVNode(
                        e.toDisplayString(E.value ? S.$t("派发的任务") : S.$t("任务")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(m.value.length),
                        1
                        /* TEXT */
                      )
                    ]),
                    m.value.length ? (e.openBlock(), e.createElementBlock("ul", pa, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(m.value, (q) => (e.openBlock(), e.createElementBlock("li", {
                          key: q.id,
                          class: e.normalizeClass(["mm-ptask", [z(q), { open: f.value.has(q.id) }]]),
                          "data-test": `mm-prog-t-${q.id}`
                        }, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "mm-ptask__row",
                            "aria-expanded": f.value.has(q.id),
                            "data-test": `mm-prog-ttoggle-${q.id}`,
                            onClick: (de) => $(q.id)
                          }, [
                            e.createElementVNode("span", ga, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(A(q))
                                },
                                null,
                                2
                                /* CLASS */
                              )
                            ]),
                            e.createElementVNode("span", fa, [
                              e.createElementVNode("strong", {
                                title: q.title
                              }, e.toDisplayString(q.title), 9, ya),
                              e.createElementVNode("small", {
                                title: q.note
                              }, e.toDisplayString(q.note), 9, Ea),
                              e.createElementVNode("span", $a, [
                                (e.openBlock(!0), e.createElementBlock(
                                  e.Fragment,
                                  null,
                                  e.renderList(ee(q), (de) => (e.openBlock(), e.createElementBlock(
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
                                q.status !== "done" ? (e.openBlock(), e.createElementBlock("span", {
                                  key: 0,
                                  class: "mm-item__prog",
                                  title: S.$t("进度 {n}%", { n: o(q.percent) })
                                }, [
                                  e.createElementVNode("span", Va, [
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
                                ], 8, Na)) : e.createCommentVNode("v-if", !0)
                              ])
                            ]),
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(["mm-ptask__caret", f.value.has(q.id) ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line"]),
                                "aria-hidden": "true"
                              },
                              null,
                              2
                              /* CLASS */
                            )
                          ], 8, ka),
                          f.value.has(q.id) ? (e.openBlock(), e.createElementBlock("div", {
                            key: 0,
                            class: "mm-ptask__det",
                            "data-test": `mm-prog-tdet-${q.id}`
                          }, [
                            e.createElementVNode("ol", {
                              class: "mm-steps sm",
                              "aria-label": S.$t("进度阶段"),
                              "data-test": `mm-prog-tsteps-${q.id}`
                            }, [
                              (e.openBlock(!0), e.createElementBlock(
                                e.Fragment,
                                null,
                                e.renderList(ne(q), (de, pe) => (e.openBlock(), e.createElementBlock("li", {
                                  key: de.label,
                                  class: e.normalizeClass(de.state),
                                  "aria-current": de.state === "cur" ? "step" : void 0
                                }, [
                                  e.createElementVNode("span", Ba, [
                                    de.state === "done" ? (e.openBlock(), e.createElementBlock("i", wa)) : (e.openBlock(), e.createElementBlock(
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
                                    Sa,
                                    e.toDisplayString(de.label),
                                    1
                                    /* TEXT */
                                  )
                                ], 10, _a))),
                                128
                                /* KEYED_FRAGMENT */
                              ))
                            ], 8, ba),
                            e.createElementVNode("dl", Da, [
                              (e.openBlock(!0), e.createElementBlock(
                                e.Fragment,
                                null,
                                e.renderList(x(q), (de) => (e.openBlock(), e.createElementBlock(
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
                                        de.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", Ca, [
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
                            e.createElementVNode("div", Ta, [
                              e.createElementVNode("button", {
                                type: "button",
                                class: "mm-btn sm soft",
                                "data-test": `mm-prog-topen-${q.id}`,
                                onClick: (de) => e.unref(Ie)({ kind: "task", id: q.id })
                              }, [
                                e.createTextVNode(
                                  e.toDisplayString(S.$t("打开任务")),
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
                              ], 8, Ia)
                            ])
                          ], 8, ha)) : e.createCommentVNode("v-if", !0)
                        ], 10, va))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ])) : (e.openBlock(), e.createElementBlock(
                      "p",
                      ua,
                      e.toDisplayString(h.value),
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
        )) : (e.openBlock(), e.createElementBlock("p", _n, [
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
            e.toDisplayString(S.$t("还没有参与的项目")),
            1
            /* TEXT */
          )
        ]))
      ],
      2
      /* CLASS */
    ));
  }
}), ke = (l, s) => {
  const n = l.__vccOpts || l;
  for (const [r, p] of s)
    n[r] = p;
  return n;
}, za = /* @__PURE__ */ ke(Ma, [["__scopeId", "data-v-685f0188"]]), Aa = ["data-test"], ja = { class: "mm-select" }, La = ["value", "data-test"], Fa = { value: "" }, Oa = ["value"], Ua = { class: "mm-select" }, Pa = ["value", "disabled", "data-test"], Ra = { value: "" }, qa = ["value"], Ha = ["data-test"], Ka = /* @__PURE__ */ e.defineComponent({
  __name: "ScopeSelect",
  props: {
    items: {},
    modelValue: {},
    testId: {}
  },
  emits: ["update:modelValue"],
  setup(l, { emit: s }) {
    const n = l, r = s, p = e.computed(() => il(n.items, n.modelValue.projectId));
    function o(a) {
      const d = !!n.modelValue.meetingId && il(n.items, a).meetings.some((i) => i.id === n.modelValue.meetingId);
      r("update:modelValue", { projectId: a, meetingId: d ? n.modelValue.meetingId : "" });
    }
    function c(a) {
      r("update:modelValue", { ...n.modelValue, meetingId: a });
    }
    return e.watch(p, (a) => {
      const { projectId: d, meetingId: i } = n.modelValue, y = !!d && !a.projects.some((g) => g.id === d), N = !!i && !a.meetings.some((g) => g.id === i);
      (y || N) && r("update:modelValue", { projectId: y ? "" : d, meetingId: y || N ? "" : i });
    }), (a, d) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-scope",
      "data-test": l.testId
    }, [
      e.createElementVNode("label", ja, [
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
            Fa,
            e.toDisplayString(a.$t("全部")),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(p.value.projects, (i) => (e.openBlock(), e.createElementBlock("option", {
              key: i.id,
              value: i.id
            }, e.toDisplayString(a.$t("{p0}（{p1}）", { p0: i.label, p1: i.count })), 9, Oa))),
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
      e.createElementVNode("label", Ua, [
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
          onChange: d[1] || (d[1] = (i) => c(i.target.value))
        }, [
          e.createElementVNode(
            "option",
            Ra,
            e.toDisplayString(a.$t("全部")),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(p.value.meetings, (i) => (e.openBlock(), e.createElementBlock("option", {
              key: i.id,
              value: i.id
            }, e.toDisplayString(a.$t("{p0}（{p1}）", { p0: i.label, p1: i.count })), 9, qa))),
            128
            /* KEYED_FRAGMENT */
          ))
        ], 40, Pa),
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
      }, e.toDisplayString(a.$t("清除")), 9, Ha)) : e.createCommentVNode("v-if", !0)
    ], 8, Aa));
  }
}), pl = /* @__PURE__ */ ke(Ka, [["__scopeId", "data-v-0ef27d05"]]), Wa = {
  class: "mm-home",
  "data-test": "mm-home"
}, Ga = {
  key: 0,
  class: "ss-note danger"
}, xa = {
  key: 1,
  class: "ss-note"
}, Ya = {
  class: "mm-card",
  "data-test": "mm-home-todos"
}, Ja = { class: "mm-card__head" }, Qa = {
  class: "mm-card__n",
  "data-test": "mm-todo-count"
}, Xa = { class: "mm-card__sub" }, Za = {
  key: 0,
  class: "mm-empty",
  "data-test": "mm-todo-empty"
}, eo = {
  key: 1,
  class: "mm-cats"
}, to = ["data-test"], lo = { class: "mm-cat__head" }, no = { class: "mm-cat__n" }, ao = ["data-test", "onClick"], oo = { class: "mm-todo__main" }, so = { class: "mm-todo__top" }, ro = ["data-test"], io = ["title"], co = ["title"], mo = { class: "mm-todo__side" }, uo = ["onClick"], po = ["data-test", "onClick"], vo = {
  class: "mm-card",
  "data-test": "mm-home-followups"
}, ko = { class: "mm-card__head" }, go = {
  class: "mm-card__n",
  "data-test": "mm-follow-count"
}, fo = { class: "mm-card__sub" }, yo = {
  key: 0,
  class: "ss-note danger",
  "data-test": "mm-follow-error"
}, Eo = {
  key: 1,
  class: "ss-note",
  "data-test": "mm-follow-done"
}, $o = {
  key: 2,
  class: "mm-empty",
  "data-test": "mm-follow-empty"
}, No = {
  key: 3,
  class: "mm-cats"
}, Vo = ["data-test"], ho = { class: "mm-cat__head" }, bo = { class: "mm-cat__n" }, _o = ["data-test", "onClick"], Bo = { class: "mm-todo__main" }, wo = ["title"], So = ["title"], Do = ["data-test"], Co = { class: "mm-todo__side" }, To = ["disabled", "title", "data-test", "onClick"], Io = ["data-test", "onClick"], Mo = {
  class: "mm-card",
  "data-test": "mm-home-projects"
}, zo = { class: "mm-card__head" }, Ao = { class: "mm-card__n" }, jo = { class: "mm-card__sub" }, Lo = ["aria-label"], vt = 3, Fo = /* @__PURE__ */ e.defineComponent({
  __name: "HomeTab",
  emits: ["role"],
  setup(l, { expose: s, emit: n }) {
    const r = n, p = e.ref(null), o = e.ref(""), c = e.reactive({}), a = e.ref({ projectId: "", meetingId: "" }), d = e.ref({ projectId: "", meetingId: "" }), i = e.computed(() => p.value?.todos ?? []), y = e.computed(() => p.value?.followups ?? []), N = e.computed(() => p.value?.projectTree ?? []), g = e.computed(() => cl(i.value, a.value)), V = e.computed(() => cl(y.value, d.value)), D = e.computed(() => pn(g.value)), E = e.computed(() => kn(V.value));
    function u(A, ee) {
      return c[A] ? ee : ee.slice(0, vt);
    }
    function m(A) {
      c[A] = !c[A];
    }
    async function h() {
      try {
        p.value = await se("home.get"), o.value = "";
      } catch (A) {
        o.value = ie.errorMessage(A);
      }
    }
    const C = e.ref(Date.now());
    let M = null;
    const T = e.reactive({}), w = e.ref(""), O = e.ref("");
    let I = null;
    const _ = (A) => A.targets.map((ee) => ee.name).join(t.t("、"));
    function f(A) {
      return !!A.nextNudgeAt && A.nextNudgeAt > C.value;
    }
    function $(A) {
      return f(A) ? t.t("刚催过，{n} 分钟后可以再催", { n: Math.max(1, Math.ceil((A.nextNudgeAt - C.value) / 6e4)) }) : t.t("给 {p0} 发一条催办（系统内通知；接了企微也推卡片）", { p0: _(A) });
    }
    async function z(A) {
      if (!(f(A) || T[A.id])) {
        T[A.id] = !0, w.value = "";
        try {
          await se("followup.nudge", { id: A.id }), O.value = t.t("已催办 {p0}：{p1}", { p0: _(A), p1: A.title }), I && clearTimeout(I), I = setTimeout(() => {
            O.value = "";
          }, 5e3), C.value = Date.now(), await h();
        } catch (ee) {
          O.value = "", w.value = ie.errorMessage(ee);
        } finally {
          T[A.id] = !1;
        }
      }
    }
    return e.watch(() => gn(p.value), (A) => {
      A && r("role", A);
    }, { immediate: !0 }), e.onMounted(() => {
      h(), M = setInterval(() => {
        C.value = Date.now();
      }, 3e4);
    }), e.onBeforeUnmount(() => {
      M && clearInterval(M), I && clearTimeout(I);
    }), s({ refresh: h }), (A, ee) => (e.openBlock(), e.createElementBlock("div", Wa, [
      o.value ? (e.openBlock(), e.createElementBlock("p", Ga, [
        ee[3] || (ee[3] = e.createElementVNode(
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
            onClick: h
          },
          e.toDisplayString(A.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      !p.value && !o.value ? (e.openBlock(), e.createElementBlock("p", xa, [
        ee[4] || (ee[4] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(A.$t("正在加载首页…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      p.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 1. 待处理：轮到我做的事，按类型拆开；可按具体项目 / 会议筛选 "),
          e.createElementVNode("section", Ya, [
            e.createElementVNode("header", Ja, [
              ee[5] || (ee[5] = e.createElementVNode(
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
                e.toDisplayString(A.$t("待处理")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Qa,
                e.toDisplayString(g.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Xa,
                e.toDisplayString(A.$t("轮到我做的事")),
                1
                /* TEXT */
              ),
              ee[6] || (ee[6] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createVNode(pl, {
                modelValue: a.value,
                "onUpdate:modelValue": ee[0] || (ee[0] = (X) => a.value = X),
                items: i.value,
                "test-id": "mm-todo-scope"
              }, null, 8, ["modelValue", "items"])
            ]),
            D.value.length ? (e.openBlock(), e.createElementBlock("div", eo, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(D.value, (X) => (e.openBlock(), e.createElementBlock("section", {
                  key: X.key,
                  class: e.normalizeClass(["mm-cat", { urgent: X.urgent }]),
                  "data-test": `mm-todo-cat-${X.key}`
                }, [
                  e.createElementVNode("header", lo, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(X.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      no,
                      e.toDisplayString(X.items.length),
                      1
                      /* TEXT */
                    )
                  ]),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(u(`t:${X.key}`, X.items), (Z) => (e.openBlock(), e.createElementBlock("article", {
                      key: Z.id,
                      class: e.normalizeClass(["mm-todo", { urgent: Z.urgency === "urgent" }]),
                      "data-test": `mm-todo-${Z.id}`,
                      onClick: (L) => e.unref(Ie)(Z.link)
                    }, [
                      e.createElementVNode("div", oo, [
                        e.createElementVNode("span", so, [
                          e.createElementVNode("span", {
                            class: "mm-todo__type",
                            "data-test": `mm-todo-module-${Z.id}`
                          }, e.toDisplayString(e.unref(ml)[Z.group] || e.unref(ml).task), 9, ro),
                          e.createElementVNode("strong", {
                            title: Z.title
                          }, e.toDisplayString(Z.title), 9, io)
                        ]),
                        Z.subtitle ? (e.openBlock(), e.createElementBlock("small", {
                          key: 0,
                          title: Z.subtitle
                        }, e.toDisplayString(Z.subtitle), 9, co)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("div", mo, [
                        Z.hint ? (e.openBlock(), e.createElementBlock(
                          "span",
                          {
                            key: 0,
                            class: e.normalizeClass(["mm-todo__hint", Z.urgency])
                          },
                          e.toDisplayString(Z.hint),
                          3
                          /* TEXT, CLASS */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode("button", {
                          type: "button",
                          class: e.normalizeClass(["mm-btn sm", Z.urgency === "urgent" ? "primary" : "soft"]),
                          onClick: e.withModifiers((L) => e.unref(Ie)(Z.link), ["stop"])
                        }, e.toDisplayString(e.unref(Zl)[Z.type]), 11, uo)
                      ])
                    ], 10, ao))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  X.items.length > vt ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link mm-cat__more",
                    "data-test": `mm-todo-cat-more-${X.key}`,
                    onClick: (Z) => m(`t:${X.key}`)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(c[`t:${X.key}`] ? A.$t("收起") : A.$t("展开其余 {n} 项", { n: X.items.length - vt })),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(c[`t:${X.key}`] ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
                      },
                      null,
                      2
                      /* CLASS */
                    )
                  ], 8, po)) : e.createCommentVNode("v-if", !0)
                ], 10, to))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])) : (e.openBlock(), e.createElementBlock("p", Za, [
              ee[7] || (ee[7] = e.createElementVNode(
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
                e.toDisplayString(i.value.length ? A.$t("这个项目 / 会议下没有待处理的事") : A.$t("暂无待办")),
                1
                /* TEXT */
              )
            ]))
          ]),
          e.createCommentVNode(" 2. 待跟进：我派发出去、等别人处理的事（主持人 → 发言人 / 任务负责人；任务负责人 → 部门负责人），可以催办 "),
          e.createElementVNode("section", vo, [
            e.createElementVNode("header", ko, [
              ee[8] || (ee[8] = e.createElementVNode(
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
                e.toDisplayString(A.$t("待跟进")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                go,
                e.toDisplayString(V.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                fo,
                e.toDisplayString(A.$t("我派发出去、等别人处理的事")),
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
              e.createVNode(pl, {
                modelValue: d.value,
                "onUpdate:modelValue": ee[1] || (ee[1] = (X) => d.value = X),
                items: y.value,
                "test-id": "mm-follow-scope"
              }, null, 8, ["modelValue", "items"])
            ]),
            w.value ? (e.openBlock(), e.createElementBlock("p", yo, [
              ee[10] || (ee[10] = e.createElementVNode(
                "i",
                { class: "ri-error-warning-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(w.value),
                1
                /* TEXT */
              )
            ])) : O.value ? (e.openBlock(), e.createElementBlock("p", Eo, [
              ee[11] || (ee[11] = e.createElementVNode(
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
            E.value.length ? (e.openBlock(), e.createElementBlock("div", No, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(E.value, (X) => (e.openBlock(), e.createElementBlock("section", {
                  key: X.key,
                  class: e.normalizeClass(["mm-cat", { urgent: X.urgent }]),
                  "data-test": `mm-follow-cat-${X.key}`
                }, [
                  e.createElementVNode("header", ho, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(X.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      bo,
                      e.toDisplayString(X.items.length),
                      1
                      /* TEXT */
                    )
                  ]),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(u(`f:${X.key}`, X.items), (Z) => (e.openBlock(), e.createElementBlock("article", {
                      key: Z.id,
                      class: e.normalizeClass(["mm-todo", { urgent: Z.urgency === "urgent" }]),
                      "data-test": `mm-follow-${Z.id}`,
                      onClick: (L) => e.unref(Ie)(Z.link)
                    }, [
                      e.createElementVNode("div", Bo, [
                        e.createElementVNode("strong", {
                          title: Z.title
                        }, e.toDisplayString(Z.title), 9, wo),
                        e.createElementVNode("small", {
                          title: Z.subtitle
                        }, e.toDisplayString(Z.subtitle), 9, So),
                        Z.nudge ? (e.openBlock(), e.createElementBlock("small", {
                          key: 0,
                          class: "mm-nudged",
                          "data-test": `mm-follow-nudged-${Z.id}`
                        }, [
                          ee[13] || (ee[13] = e.createElementVNode(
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
                            e.toDisplayString(A.$t("已催办 {n} 次 · 最近 {p0}（{p1}）", { n: Z.nudge.count, p0: e.unref(Bl)(Z.nudge.at), p1: Z.nudge.byName })),
                            1
                            /* TEXT */
                          )
                        ], 8, Do)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("div", Co, [
                        Z.hint ? (e.openBlock(), e.createElementBlock(
                          "span",
                          {
                            key: 0,
                            class: e.normalizeClass(["mm-todo__hint", Z.urgency])
                          },
                          e.toDisplayString(Z.hint),
                          3
                          /* TEXT, CLASS */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode("button", {
                          type: "button",
                          class: e.normalizeClass(["mm-btn sm", f(Z) ? "" : Z.urgency === "urgent" ? "primary" : "soft"]),
                          disabled: f(Z) || !!T[Z.id],
                          title: $(Z),
                          "data-test": `mm-follow-nudge-${Z.id}`,
                          onClick: e.withModifiers((L) => z(Z), ["stop"])
                        }, e.toDisplayString(f(Z) ? A.$t("已催办") : A.$t("催办")), 11, To)
                      ])
                    ], 10, _o))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  X.items.length > vt ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link mm-cat__more",
                    "data-test": `mm-follow-cat-more-${X.key}`,
                    onClick: (Z) => m(`f:${X.key}`)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(c[`f:${X.key}`] ? A.$t("收起") : A.$t("展开其余 {n} 项", { n: X.items.length - vt })),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(c[`f:${X.key}`] ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
                      },
                      null,
                      2
                      /* CLASS */
                    )
                  ], 8, Io)) : e.createCommentVNode("v-if", !0)
                ], 10, Vo))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])) : (e.openBlock(), e.createElementBlock("p", $o, [
              ee[12] || (ee[12] = e.createElementVNode(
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
                e.toDisplayString(y.value.length ? A.$t("这个项目 / 会议下没有要跟进的事") : A.$t("没有要跟进的事：你派发出去的都已处理，或还不到该催的时候")),
                1
                /* TEXT */
              )
            ]))
          ]),
          e.createCommentVNode(" 3. 我的项目：项目 / 会议 / 进展 三栏联动 "),
          e.createElementVNode("section", Mo, [
            e.createElementVNode("header", zo, [
              ee[19] || (ee[19] = e.createElementVNode(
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
                e.toDisplayString(A.$t("我的项目")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Ao,
                e.toDisplayString(N.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                jo,
                e.toDisplayString(A.$t("选项目看它的会议，选会议看进展：走到哪一步、在等谁、任务完成得怎样")),
                1
                /* TEXT */
              ),
              ee[20] || (ee[20] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ul", {
                class: "mm-legend",
                "aria-label": A.$t("颜色说明"),
                "data-test": "mm-tree-legend"
              }, [
                e.createElementVNode("li", null, [
                  ee[14] || (ee[14] = e.createElementVNode(
                    "i",
                    { class: "ok" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(A.$t("已完成")),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  ee[15] || (ee[15] = e.createElementVNode(
                    "i",
                    { class: "brand" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(A.$t("进行中")),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  ee[16] || (ee[16] = e.createElementVNode(
                    "i",
                    { class: "warn" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(A.$t("等人处理")),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  ee[17] || (ee[17] = e.createElementVNode(
                    "i",
                    { class: "bad" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(A.$t("逾期 / 失败")),
                    1
                    /* TEXT */
                  )
                ])
              ], 8, Lo),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-link",
                onClick: ee[2] || (ee[2] = (X) => e.unref(it)("projects"))
              }, [
                e.createTextVNode(
                  e.toDisplayString(A.$t("全部项目")),
                  1
                  /* TEXT */
                ),
                ee[18] || (ee[18] = e.createElementVNode(
                  "i",
                  { class: "ri-arrow-right-s-line" },
                  null,
                  -1
                  /* CACHED */
                ))
              ])
            ]),
            e.createVNode(za, { tree: N.value }, null, 8, ["tree"])
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Oo = /* @__PURE__ */ ke(Fo, [["__scopeId", "data-v-df21f1ec"]]);
function Tt(l) {
  for (let s = l.parentElement; s; s = s.parentElement) {
    const n = getComputedStyle(s).overflowY;
    if (n === "auto" || n === "scroll") return s;
  }
  return null;
}
function Dl(l, s = {}) {
  const n = s.minHeight ?? 480, r = s.bottomGap ?? 20, p = e.ref(0), o = e.ref(0);
  function c() {
    const y = l.value;
    if (!y) return;
    const N = Tt(y), g = y.getBoundingClientRect(), V = N ? g.top - N.getBoundingClientRect().top + N.scrollTop : g.top + window.scrollY, D = N ? N.clientHeight : window.innerHeight, E = N && parseFloat(getComputedStyle(N).paddingBottom) || 0, u = window.devicePixelRatio || 1, m = g.top * u, h = (Math.ceil(m - 1e-3) - m) / u;
    o.value = h > 0.01 ? Math.round(h * 1e3) / 1e3 : 0, p.value = Math.max(n, Math.floor(D - V - o.value - E - r));
  }
  let a = null;
  function d() {
    a?.disconnect(), a = null;
    const y = l.value;
    if (!y || (c(), typeof ResizeObserver > "u")) return;
    const N = Tt(y);
    a = new ResizeObserver(() => c()), N && a.observe(N), y.parentElement && a.observe(y.parentElement);
  }
  e.onMounted(() => {
    d(), window.addEventListener("resize", c);
  }), e.watch(l, () => {
    e.nextTick(d);
  }), e.onBeforeUnmount(() => {
    a?.disconnect(), a = null, window.removeEventListener("resize", c);
  });
  const i = e.computed(() => p.value ? { "--mm-pane-h": `${p.value}px`, paddingTop: o.value ? `${o.value}px` : void 0 } : void 0);
  return { paneH: p, paneNudge: o, paneStyle: i, fit: c };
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
function Qt(l, s, n) {
  if (!s || s === n || l.status !== "pending_confirm" && l.status !== "pending_review") return null;
  const r = l.confirmations.find((p) => p.personId === s);
  return r ? r.status === "confirmed" ? "confirmed" : null : l.status === "pending_review" ? "new" : null;
}
async function Xt(l, s, n, r) {
  const p = s === "new" ? t.t("其他发言人都已确认，{name} 不在确认名单里。这次把发言改到他名下，要请他确认吗？", { name: l }) : n === "text" ? t.t("{name} 已经确认过自己的发言。这次改了他的发言内容，要请他重新确认吗？", { name: l }) : t.t("{name} 已经确认过自己的发言。这次把发言改到他名下，要请他重新确认吗？", { name: l }), o = await Ae.useDialog().choice({
    title: t.t("要不要重新确认"),
    message: p,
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
async function Uo() {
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
const Po = {
  class: "mm-up",
  "data-test": "mm-upload-panel"
}, Ro = {
  key: 0,
  class: "mm-up__zone"
}, qo = ["disabled"], Ho = { class: "mm-up__formats" }, Ko = { class: "ss-muted" }, Wo = {
  key: 1,
  class: "ss-note"
}, Go = {
  key: 0,
  class: "mm-up__proc",
  "data-test": "mm-process-queued"
}, xo = { class: "mm-up__line" }, Yo = ["disabled"], Jo = { class: "ss-muted" }, Qo = {
  key: 1,
  class: "mm-up__proc"
}, Xo = { class: "mm-up__stages" }, Zo = { class: "mm-up__bar" }, es = { class: "mm-up__line" }, ts = {
  key: 0,
  class: "ss-muted"
}, ls = {
  key: 1,
  class: "ss-muted"
}, ns = ["disabled"], as = {
  key: 0,
  class: "ss-note warn",
  "data-test": "mm-process-stalled"
}, os = {
  key: 1,
  class: "ss-muted"
}, ss = {
  class: "ss-note danger",
  "data-test": "mm-process-failed"
}, rs = { key: 0 }, is = { key: 1 }, cs = { class: "ss-actions" }, ds = ["disabled"], ms = ["disabled"], us = {
  key: 2,
  class: "ss-muted"
}, ps = {
  key: 3,
  class: "ss-note danger"
}, vs = /* @__PURE__ */ e.defineComponent({
  __name: "UploadPanel",
  props: {
    detail: {},
    live: {},
    now: {},
    waitFrom: {}
  },
  emits: ["changed", "log", "wait"],
  setup(l, { emit: s }) {
    const n = l, r = s, p = we.useNotificationStore(), o = e.ref(!1), c = e.ref(""), a = e.computed(() => n.detail.meeting), d = e.computed(() => n.detail.names[a.value.hostId]?.name || ""), i = e.computed(() => {
      const w = a.value.process;
      return n.live ? { stage: n.live.stage, progress: n.live.progress, text: n.live.text } : { stage: w?.stage || "extract", progress: w?.progress || 0, text: w?.log?.length ? w.log[w.log.length - 1].text : "" };
    }), y = e.computed(() => Math.max(0, Math.min(100, Math.round(i.value.progress || 0)))), N = e.computed(() => {
      const w = a.value.files || [];
      if (w.length && w.every((I) => I.kind === "transcript")) return ["parse", "organize"];
      const O = w.some((I) => I.kind === "video") ? ["extract", "transcribe", "diarize", "organize"] : ["transcribe", "diarize", "organize"];
      return O.includes(i.value.stage) ? O : ["extract", "transcribe", "diarize", "parse", "organize"];
    }), g = e.computed(() => Math.max(0, N.value.indexOf(i.value.stage))), V = e.computed(() => a.value.process?.startedAt || 0), D = e.computed(() => Math.max(hn(a.value.process, n.live?.at) || 0, n.waitFrom || 0)), E = e.computed(() => !!D.value && n.now - D.value > bn), u = e.computed(() => Math.floor((n.now - D.value) / 6e4)), m = e.computed(() => !!a.value.process?.queued), h = e.computed(() => !!n.detail.my.isHost && !!n.detail.can?.cancel);
    async function C() {
      if (!o.value && await We(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。"))) {
        o.value = !0, c.value = "";
        try {
          await se("meeting.process.cancel", { id: a.value.id }), p.success(t.t("已取消处理")), r("changed");
        } catch (w) {
          c.value = ie.errorMessage(w);
        } finally {
          o.value = !1;
        }
      }
    }
    async function M() {
      if (!o.value) {
        o.value = !0, c.value = "";
        try {
          await se("meeting.pickFiles", { id: a.value.id }) && p.success(t.t("文件已上传，开始处理")), r("changed");
        } catch (w) {
          c.value = ie.errorMessage(w);
        } finally {
          o.value = !1;
        }
      }
    }
    async function T() {
      if (!o.value) {
        o.value = !0, c.value = "";
        try {
          await se("meeting.retry", { id: a.value.id }), r("changed");
        } catch (w) {
          c.value = ie.errorMessage(w);
        } finally {
          o.value = !1;
        }
      }
    }
    return (w, O) => (e.openBlock(), e.createElementBlock("section", Po, [
      e.createCommentVNode(" 待上传 "),
      a.value.status === "pending_upload" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          l.detail.my.isHost ? (e.openBlock(), e.createElementBlock("div", Ro, [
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
              e.toDisplayString(w.$t("上传会议录音、录屏或文字记录")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              null,
              e.toDisplayString(w.$t("优先上传录音或录屏：系统按停顿切段转写，再和本场参会人的声纹比对，自动认出谁在说话。只有文字记录时，没有发言人标注的段落要你手动分配。")),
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
                e.toDisplayString(o.value ? w.$t("正在拷入文件…") : w.$t("选择文件")),
                1
                /* TEXT */
              )
            ], 8, qo),
            e.createElementVNode("ul", Ho, [
              e.createElementVNode("li", null, [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(w.$t("录音")),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(w.$t("mp3、m4a、wav、aac、amr、flac、ogg、opus、wma 等")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("li", null, [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(w.$t("录屏")),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(w.$t("mp4、mov、mkv、avi、flv、wmv、webm 等，自动提取音轨")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("li", null, [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(w.$t("文字记录")),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(w.$t("txt、md、docx、srt、vtt、json，跳过转写，按参会昵称匹配员工")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createElementVNode(
              "small",
              Ko,
              e.toDisplayString(w.$t("扩展名不认识的文件会先探测，有音轨就当录音处理；可以一次选多个文件。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("p", Wo, [
            O[4] || (O[4] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(w.$t("等待主持人 {name} 上传会议文件", { name: d.value })),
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
          m.value ? (e.openBlock(), e.createElementBlock("div", Go, [
            e.createElementVNode("p", xo, [
              e.createElementVNode("b", null, [
                O[5] || (O[5] = e.createElementVNode(
                  "i",
                  { class: "ri-time-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  " " + e.toDisplayString(w.$t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, l.detail.queue?.ahead || 0) })),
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
              h.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn sm",
                disabled: o.value,
                "data-test": "mm-process-cancel",
                onClick: C
              }, [
                O[6] || (O[6] = e.createElementVNode(
                  "i",
                  { class: "ri-close-circle-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(w.$t("取消处理")),
                  1
                  /* TEXT */
                )
              ], 8, Yo)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode(
              "small",
              Jo,
              e.toDisplayString(w.$t("为了不把电脑拖慢，同一时间只处理一场会议；前面的处理完会自动开始这一场，不用守着。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("div", Qo, [
            e.createElementVNode("ol", Xo, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(N.value, (I, _) => (e.openBlock(), e.createElementBlock(
                  "li",
                  {
                    key: I,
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
                      e.toDisplayString(e.unref(ct)[I]),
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
            e.createElementVNode("div", Zo, [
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
            e.createElementVNode("p", es, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(e.unref(ct)[i.value.stage]) + " · " + e.toDisplayString(y.value) + "%",
                1
                /* TEXT */
              ),
              i.value.text ? (e.openBlock(), e.createElementBlock(
                "span",
                ts,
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
              V.value ? (e.openBlock(), e.createElementBlock(
                "span",
                ls,
                e.toDisplayString(w.$t("已用时 {t}", { t: e.unref(sn)(l.now - V.value) })),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0),
              h.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 2,
                type: "button",
                class: "ss-btn sm",
                disabled: o.value,
                "data-test": "mm-process-cancel",
                onClick: C
              }, [
                O[8] || (O[8] = e.createElementVNode(
                  "i",
                  { class: "ri-close-circle-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(w.$t("取消处理")),
                  1
                  /* TEXT */
                )
              ], 8, ns)) : e.createCommentVNode("v-if", !0)
            ]),
            E.value ? (e.openBlock(), e.createElementBlock("p", as, [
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
                e.toDisplayString(w.$t("已经 {m} 分钟没有新进度。长录音转写较慢，可以继续等待；也可以看看处理日志。", { m: u.value })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: O[0] || (O[0] = (I) => r("wait"))
                },
                e.toDisplayString(w.$t("继续等待")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: O[1] || (O[1] = (I) => r("log"))
                },
                e.toDisplayString(w.$t("查看日志")),
                1
                /* TEXT */
              )
            ])) : (e.openBlock(), e.createElementBlock(
              "small",
              os,
              e.toDisplayString(w.$t("处理在后台进行，可以先去做别的事；完成后发言人会收到确认通知。")),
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
          e.createElementVNode("p", ss, [
            O[11] || (O[11] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            a.value.process?.cancelled ? (e.openBlock(), e.createElementBlock(
              "span",
              rs,
              e.toDisplayString(w.$t("已取消处理，可以重试或换文件重新上传")),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock(
              "span",
              is,
              e.toDisplayString(w.$t("处理失败（{stage}）：{error}", { stage: e.unref(ct)[a.value.process?.stage || "extract"], error: e.unref(Se)(a.value.process?.error, w.$t("未知原因")) })),
              1
              /* TEXT */
            ))
          ]),
          e.createElementVNode("div", cs, [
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
                e.toDisplayString(w.$t("重试")),
                1
                /* TEXT */
              )
            ], 8, ds)) : e.createCommentVNode("v-if", !0),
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
                e.toDisplayString(w.$t("换文件重新上传")),
                1
                /* TEXT */
              )
            ], 8, ms)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn ghost",
              onClick: O[2] || (O[2] = (I) => r("log"))
            }, [
              O[13] || (O[13] = e.createElementVNode(
                "i",
                { class: "ri-file-list-3-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(w.$t("查看处理日志")),
                1
                /* TEXT */
              )
            ]),
            l.detail.my.isHost ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "span",
              us,
              e.toDisplayString(w.$t("等待主持人 {name} 重试", { name: d.value })),
              1
              /* TEXT */
            ))
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("p", ps, [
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
}), ks = /* @__PURE__ */ ke(vs, [["__scopeId", "data-v-c3cdec41"]]), gs = ["data-test"], fs = ["aria-label", "data-test", "onClick"], ys = ["data-test"], Es = { class: "mm-pss__name" }, $s = { key: 0 }, Ns = ["aria-label", "aria-expanded", "aria-activedescendant", "placeholder", "disabled", "data-test"], Vs = ["aria-label", "data-test"], hs = {
  key: 3,
  class: "ri-arrow-down-s-line mm-pss__caret",
  "aria-hidden": "true"
}, bs = ["aria-multiselectable", "data-test"], _s = { class: "mm-pss-pop__group" }, Bs = ["id", "aria-selected", "data-test", "onMouseenter", "onClick"], ws = { class: "mm-pss-pop__name" }, Ss = { key: 0 }, Ds = { key: 1 }, Cs = {
  key: 2,
  class: "ri-check-line mm-pss-pop__check",
  "aria-hidden": "true"
}, Ts = {
  key: 0,
  class: "mm-pss-pop__empty"
}, Is = /* @__PURE__ */ e.defineComponent({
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
    const n = l, r = s, p = e.ref(null), o = e.ref(null), c = e.ref(null), a = e.ref(!1), d = e.ref(""), i = e.ref(0), y = e.ref(null), N = e.ref(!1), g = e.ref({}), V = `mm-pss-${Math.random().toString(36).slice(2, 9)}`, D = `${V}-list`, E = e.computed(() => n.placeholder || t.t("搜索姓名、拼音或部门")), u = e.computed(() => n.people ?? y.value ?? { depts: [], people: [] }), m = (j) => u.value.depts.find((F) => F.id === j)?.name || "";
    let h = null;
    const C = e.ref(!1);
    function M() {
      h || C.value || Promise.resolve().then(() => _S).then((j) => {
        h = j.pinyin, C.value = !0;
      }).catch(() => {
      });
    }
    const T = /* @__PURE__ */ new Map();
    function w(j) {
      if (C.value, !h || !/[㐀-鿿]/.test(j)) return "";
      const F = T.get(j);
      if (F !== void 0) return F;
      let P = "";
      try {
        const le = h(j, { toneType: "none", type: "array" }).map((me) => String(me).toLowerCase());
        P = `${le.join("")} ${le.map((me) => me[0] || "").join("")}`;
      } catch {
        P = "";
      }
      return T.set(j, P), P;
    }
    function O(j, F, P, le, me = "") {
      const fe = m(P) || me, be = Be(F), De = n.hint?.(j) || "";
      return C.value, {
        value: j,
        label: F,
        sub: [fe, le].filter(Boolean).join(" · "),
        hint: De,
        initial: be.text,
        color: be.color,
        deptId: P,
        search: `${F} ${fe} ${le || ""} ${w(F)}`.toLowerCase()
      };
    }
    const I = e.computed(() => {
      const j = n.only ? new Set(n.only) : null, F = new Set(n.exclude ?? []);
      return u.value.people.filter((P) => !P.left && (!j || j.has(P.id)) && !F.has(P.id)).map((P) => O(P.id, P.name, P.deptId, P.title));
    }), _ = e.computed(() => (n.extras ?? []).map((j) => {
      const F = Be(j.label);
      return { value: j.value, label: j.label, sub: j.sub || "", hint: "", initial: F.text, color: F.color, deptId: "", search: `${j.label} ${j.sub || ""} ${w(j.label)}`.toLowerCase() };
    })), f = e.computed(() => {
      const j = new Set(n.exclude ?? []);
      return (n.pinned ?? []).filter((F) => !j.has(F)).map((F) => {
        const P = u.value.people.find((me) => me.id === F);
        if (P) return O(P.id, P.name, P.deptId, P.title);
        const le = n.names?.[F];
        return O(F, le?.name || F, "", void 0, le?.deptName || "");
      });
    });
    function $(j, F) {
      return F ? F.split(/\s+/).filter(Boolean).every((P) => j.search.includes(P)) : !0;
    }
    const z = e.computed(() => {
      const j = d.value.trim().toLowerCase(), F = [], P = _.value.filter((Ee) => $(Ee, j));
      P.length && F.push({ key: "__extras", label: n.extrasLabel || t.t("本场发言人"), options: P });
      const le = f.value.filter((Ee) => $(Ee, j));
      le.length && F.push({ key: "__pinned", label: n.pinnedLabel || t.t("本场参会人"), options: le });
      const me = new Set(n.pinned ?? []), fe = I.value.filter((Ee) => !me.has(Ee.value) && $(Ee, j)), be = /* @__PURE__ */ new Set();
      for (const Ee of u.value.depts) {
        be.add(Ee.id);
        const $e = fe.filter((Te) => Te.deptId === Ee.id);
        $e.length && F.push({ key: Ee.id, label: Ee.name, options: $e });
      }
      const De = fe.filter((Ee) => !be.has(Ee.deptId));
      return De.length && F.push({ key: "__other", label: t.t("其他"), options: De }), F;
    }), A = e.computed(() => z.value.flatMap((j) => j.options)), ee = e.computed(() => n.multiple ? n.values.filter(Boolean) : n.modelValue ? [n.modelValue] : []), X = (j) => ee.value.includes(j), Z = e.computed(() => n.multiple ? null : ne(n.modelValue)), L = e.computed(() => ee.value.map(ne).filter((j) => !!j));
    function ne(j) {
      return j ? _.value.find((F) => F.value === j) ?? f.value.find((F) => F.value === j) ?? I.value.find((F) => F.value === j) ?? (() => {
        const F = u.value.people.find((le) => le.id === j), P = n.names?.[j];
        return F || P ? O(j, F?.name || P.name, F?.deptId || "", F?.title, P?.deptName || "") : null;
      })() : null;
    }
    const W = (j) => `${V}-${j.value.replace(/[^A-Za-z0-9_-]/g, "_")}`;
    function H() {
      const j = p.value;
      if (!j) return;
      const F = j.getBoundingClientRect(), P = window.innerHeight || 800, le = P - F.bottom - 12, me = F.top - 12, fe = le < 220 && me > le, be = Math.max(160, Math.min(340, fe ? me : le));
      g.value = {
        position: "fixed",
        left: `${Math.round(F.left)}px`,
        width: `${Math.round(Math.max(F.width, 260))}px`,
        maxHeight: `${Math.round(be)}px`,
        ...fe ? { bottom: `${Math.round(P - F.top + 4)}px` } : { top: `${Math.round(F.bottom + 4)}px` }
      };
    }
    function x() {
      a.value && H();
    }
    function te() {
      if (n.disabled || a.value) return;
      M(), !n.people && !y.value && !N.value && (N.value = !0, Qe().then((F) => {
        y.value = F;
      }).catch(() => {
      }).finally(() => {
        N.value = !1;
      })), d.value = "", a.value = !0;
      const j = A.value.findIndex((F) => X(F.value));
      i.value = j >= 0 ? j : 0, H(), window.addEventListener("scroll", x, !0), window.addEventListener("resize", x), e.nextTick(pe);
    }
    function ce() {
      a.value && (a.value = !1, d.value = "", window.removeEventListener("scroll", x, !0), window.removeEventListener("resize", x));
    }
    function J(j) {
      if (!n.disabled) {
        if (j.target !== o.value && j.preventDefault(), a.value && j.target !== o.value) {
          ce();
          return;
        }
        o.value?.focus(), te();
      }
    }
    function S() {
      ce();
    }
    function U(j) {
      if (!j) return;
      const F = ee.value;
      F.includes(j) ? r("update:values", F.filter((P) => P !== j)) : (!n.max || F.length < n.max) && r("update:values", [...F, j]), d.value = "";
    }
    function q() {
      if (n.multiple) {
        r("update:values", []);
        return;
      }
      de("");
    }
    function de(j) {
      if (n.multiple) {
        U(j);
        return;
      }
      j !== n.modelValue && (r("update:modelValue", j), r("change", j)), ce(), o.value?.blur();
    }
    function pe() {
      const j = A.value[i.value];
      if (!j || !c.value) return;
      c.value.querySelector(`#${CSS.escape(W(j))}`)?.scrollIntoView?.({ block: "nearest" });
    }
    function ge(j) {
      if (j.isComposing || j.keyCode === 229) {
        j.key === "Escape" && a.value && j.stopPropagation();
        return;
      }
      if (n.multiple && j.key === "Backspace" && !d.value && ee.value.length) {
        U(ee.value[ee.value.length - 1]);
        return;
      }
      if (!a.value && (j.key === "ArrowDown" || j.key === "Enter")) {
        j.preventDefault(), te();
        return;
      }
      if (!a.value) return;
      const F = A.value.length;
      if (j.key === "ArrowDown")
        j.preventDefault(), F && (i.value = (i.value + 1) % F), e.nextTick(pe);
      else if (j.key === "ArrowUp")
        j.preventDefault(), F && (i.value = (i.value - 1 + F) % F), e.nextTick(pe);
      else if (j.key === "Enter") {
        j.preventDefault();
        const P = A.value[i.value];
        P && de(P.value);
      } else j.key === "Escape" ? (j.preventDefault(), j.stopPropagation(), ce()) : j.key === "Tab" && ce();
    }
    return e.watch(() => A.value.length, (j) => {
      i.value >= j && (i.value = Math.max(0, j - 1));
    }), e.watch(() => n.disabled, (j) => {
      j && ce();
    }), e.onMounted(() => {
      !n.people && ee.value.length && (N.value = !0, Qe().then((j) => {
        y.value = j;
      }).catch(() => {
      }).finally(() => {
        N.value = !1;
      }));
    }), e.onBeforeUnmount(ce), (j, F) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        ref_key: "root",
        ref: p,
        class: e.normalizeClass(["mm-pss", { open: a.value, disabled: l.disabled, multi: l.multiple }]),
        onMousedown: J
      },
      [
        F[7] || (F[7] = e.createElementVNode(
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
          e.renderList(L.value, (P) => (e.openBlock(), e.createElementBlock("span", {
            key: P.value,
            class: "mm-pss__chip",
            "data-test": l.dataTest ? `${l.dataTest}-chip-${P.value}` : void 0
          }, [
            e.createElementVNode(
              "span",
              {
                class: "mm-pss__av",
                style: e.normalizeStyle({ background: P.color })
              },
              e.toDisplayString(P.initial),
              5
              /* TEXT, STYLE */
            ),
            e.createTextVNode(
              e.toDisplayString(P.label) + " ",
              1
              /* TEXT */
            ),
            l.disabled ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "mm-pss__chip-x",
              "aria-label": j.$t("移除 {name}", { name: P.label }),
              "data-test": l.dataTest ? `${l.dataTest}-chip-x-${P.value}` : void 0,
              onMousedown: F[0] || (F[0] = e.withModifiers(() => {
              }, ["prevent", "stop"])),
              onClick: (le) => U(P.value)
            }, [...F[5] || (F[5] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 40, fs))
          ], 8, gs))),
          128
          /* KEYED_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0),
        !l.multiple && !a.value && Z.value ? (e.openBlock(), e.createElementBlock("span", {
          key: 1,
          class: "mm-pss__value",
          "data-test": l.dataTest ? `${l.dataTest}-value` : void 0
        }, [
          e.createElementVNode(
            "span",
            {
              class: "mm-pss__av",
              style: e.normalizeStyle({ background: Z.value.color })
            },
            e.toDisplayString(Z.value.initial),
            5
            /* TEXT, STYLE */
          ),
          e.createElementVNode(
            "span",
            Es,
            e.toDisplayString(Z.value.label),
            1
            /* TEXT */
          ),
          Z.value.sub ? (e.openBlock(), e.createElementBlock(
            "small",
            $s,
            e.toDisplayString(Z.value.sub),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ], 8, ys)) : e.createCommentVNode("v-if", !0),
        e.withDirectives(e.createElementVNode("input", {
          ref_key: "inputEl",
          ref: o,
          "onUpdate:modelValue": F[1] || (F[1] = (P) => d.value = P),
          class: e.normalizeClass(["mm-pss__input", { ghost: !l.multiple && !a.value && !!Z.value }]),
          type: "text",
          role: "combobox",
          autocomplete: "off",
          spellcheck: "false",
          "aria-label": l.ariaLabel || E.value,
          "aria-expanded": a.value,
          "aria-autocomplete": "list",
          "aria-controls": D,
          "aria-activedescendant": a.value && A.value[i.value] ? W(A.value[i.value]) : void 0,
          placeholder: l.multiple ? ee.value.length ? "" : E.value : !a.value && Z.value ? "" : E.value,
          disabled: l.disabled,
          "data-test": l.dataTest,
          onFocus: te,
          onInput: F[2] || (F[2] = (P) => i.value = 0),
          onKeydown: ge,
          onBlur: S
        }, null, 42, Ns), [
          [e.vModelText, d.value]
        ]),
        l.clearable && ee.value.length && !l.disabled ? (e.openBlock(), e.createElementBlock("button", {
          key: 2,
          type: "button",
          class: "mm-pss__clear",
          "aria-label": j.$t("清除"),
          "data-test": l.dataTest ? `${l.dataTest}-clear` : void 0,
          onMousedown: F[3] || (F[3] = e.withModifiers(() => {
          }, ["prevent", "stop"])),
          onClick: q
        }, [...F[6] || (F[6] = [
          e.createElementVNode(
            "i",
            { class: "ri-close-circle-fill" },
            null,
            -1
            /* CACHED */
          )
        ])], 40, Vs)) : (e.openBlock(), e.createElementBlock("i", hs)),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          a.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            id: D,
            ref_key: "popEl",
            ref: c,
            class: "mm-pss-pop",
            role: "listbox",
            "aria-multiselectable": l.multiple || void 0,
            style: e.normalizeStyle(g.value),
            "data-test": l.dataTest ? `${l.dataTest}-list` : void 0,
            onMousedown: F[4] || (F[4] = e.withModifiers(() => {
            }, ["prevent"]))
          }, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(z.value, (P) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: P.key
                },
                [
                  e.createElementVNode(
                    "div",
                    _s,
                    e.toDisplayString(P.label),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(P.options, (le) => (e.openBlock(), e.createElementBlock("div", {
                      id: W(le),
                      key: le.value,
                      role: "option",
                      "aria-selected": X(le.value),
                      class: e.normalizeClass(["mm-pss-pop__opt", { active: A.value[i.value]?.value === le.value, sel: X(le.value) }]),
                      "data-test": l.dataTest ? `${l.dataTest}-opt-${le.value}` : void 0,
                      onMouseenter: (me) => i.value = A.value.indexOf(le),
                      onClick: (me) => de(le.value)
                    }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: "mm-pss__av",
                          style: e.normalizeStyle({ background: le.color })
                        },
                        e.toDisplayString(le.initial),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode(
                        "span",
                        ws,
                        e.toDisplayString(le.label),
                        1
                        /* TEXT */
                      ),
                      le.sub ? (e.openBlock(), e.createElementBlock(
                        "small",
                        Ss,
                        e.toDisplayString(le.sub),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      le.hint ? (e.openBlock(), e.createElementBlock(
                        "em",
                        Ds,
                        e.toDisplayString(le.hint),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      X(le.value) ? (e.openBlock(), e.createElementBlock("i", Cs)) : e.createCommentVNode("v-if", !0)
                    ], 42, Bs))),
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
            A.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "div",
              Ts,
              e.toDisplayString(N.value ? j.$t("正在加载人员…") : d.value.trim() ? j.$t("没有找到「{q}」", { q: d.value.trim() }) : j.$t("没有可选的人员")),
              1
              /* TEXT */
            ))
          ], 44, bs)) : e.createCommentVNode("v-if", !0)
        ]))
      ],
      34
      /* CLASS, NEED_HYDRATION */
    ));
  }
}), mt = /* @__PURE__ */ ke(Is, [["__scopeId", "data-v-ec9e9005"]]), Ms = { class: "mm-sa__head" }, zs = { key: 0 }, As = { class: "ss-muted" }, js = ["aria-expanded"], Ls = {
  key: 0,
  class: "ss-note"
}, Fs = ["data-test"], Os = { class: "mm-sa__who" }, Us = { class: "mm-sa__label" }, Ps = ["data-test"], Rs = { class: "mm-sa__sample" }, qs = ["data-test"], Hs = ["src"], Ks = { class: "mm-sa__ops" }, Ws = ["disabled", "data-test", "onClick"], Gs = ["disabled", "title", "data-test", "onClick"], xs = ["data-test"], Ys = ["data-test"], Js = {
  key: 2,
  class: "ss-chip ok"
}, Qs = {
  key: 3,
  class: "ss-chip warn"
}, Xs = ["data-test", "onClick"], Zs = ["aria-label"], er = ["aria-checked", "data-test", "onClick"], tr = ["disabled", "data-test", "onClick"], lr = ["onUpdate:modelValue", "placeholder", "aria-label", "data-test", "onKeydown"], nr = ["disabled", "data-test", "onClick"], ar = { class: "ss-muted mm-sa__hint" }, or = ["disabled", "data-test", "onClick"], sr = {
  key: 3,
  class: "ss-chip warn"
}, rr = {
  key: 0,
  class: "ss-note ok",
  "data-test": "mm-speaker-export-result"
}, ir = {
  key: 0,
  class: "ss-muted"
}, cr = {
  key: 1,
  class: "ss-note danger"
}, dr = { class: "ss-muted" }, mr = /* @__PURE__ */ e.defineComponent({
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
    ], c = e.reactive({}), a = e.reactive({}), d = e.reactive({}), i = e.reactive({}), y = e.reactive({}), N = e.reactive({}), g = e.ref(""), V = e.ref(""), D = e.ref(null), E = we.useNotificationStore(), u = e.ref(""), m = e.ref("");
    let h = !1;
    const C = e.computed(() => n.detail.meeting), M = e.computed(() => C.value.status !== "pending_assign"), T = e.ref(!M.value || !!n.inDialog), w = e.computed(() => n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(C.value.status)), O = e.ref({ depts: [], people: [] });
    e.onMounted(async () => {
      try {
        O.value = await Qe();
      } catch {
      }
    }), e.onBeforeUnmount(() => {
      h = !0, ne();
    }), e.watch(() => C.value.id, () => {
      ne();
      for (const J of [c, a, d, N, i, y]) Object.keys(J).forEach((S) => {
        delete J[S];
      });
      u.value = "", m.value = "";
    });
    function I(J) {
      return C.value.segments.filter((S) => S.speakerLabel === J).map((S) => S.id).join(",");
    }
    e.watch(() => C.value.speakers.map((J) => `${J.label}:${I(J.label)}`).join("|"), () => {
      for (const J of Object.keys(c)) a[J] !== I(J) && (delete c[J], delete a[J]);
    });
    const _ = e.computed(() => C.value.files.some((J) => (J.kind === "audio" || J.kind === "video") && !!J.path)), f = e.computed(() => n.detail.names[C.value.hostId]?.name || ""), $ = (J) => n.detail.names[J]?.name || J;
    function z(J) {
      return !!J.personId || J.kind === "external" || J.kind === "ignored";
    }
    function A(J) {
      return i[J] || "person";
    }
    const ee = e.computed(() => {
      const J = C.value.speakers.map((S) => {
        const U = C.value.segments.filter((pe) => pe.speakerLabel === S.label).sort((pe, ge) => pe.start - ge.start), q = U.filter((pe) => pe.text.trim()).slice(0, 2).map((pe) => pe.text.length > 60 ? `${pe.text.slice(0, 60)}…` : pe.text), de = U.reduce((pe, ge) => pe + Math.max(0, ge.end - ge.start), 0);
        return { ...S, count: U.length, seconds: de, samples: q };
      });
      return [...J.filter((S) => !z(S)), ...J.filter((S) => z(S))];
    }), X = e.computed(() => ee.value.filter((J) => !z(J)));
    function Z(J, S) {
      return C.value.speakers.find((U) => U.personId === J && U.label !== S)?.label || "";
    }
    function L(J) {
      u.value = J.label, d[J.label] = J.personId || "", i[J.label] = J.kind === "external" ? "external" : J.kind === "ignored" ? "ignored" : "person", y[J.label] = J.externalName || "";
    }
    e.watch(() => C.value.speakers.map((J) => J.label).join("|"), () => {
      for (const J of C.value.speakers) y[J.label] === void 0 && !/^S\d+$/.test(J.label) && (y[J.label] = J.externalName || J.label);
    }, { immediate: !0 });
    function ne(J) {
      p.value?.querySelectorAll("audio").forEach((S) => {
        S !== J && S.pause();
      });
    }
    async function W(J) {
      if (N[J]) return;
      ne();
      const S = C.value.id;
      if (c[J] && a[J] !== I(J) && (delete c[J], delete a[J]), c[J]) {
        const U = c[J];
        c[J] = "", setTimeout(() => {
          !h && C.value.id === S && (c[J] = U);
        }, 0);
        return;
      }
      N[J] = !0, m.value = "";
      try {
        const U = await se("meeting.speaker.clip", { id: S, label: J });
        if (h || C.value.id !== S) return;
        if (!U?.dataUrl) throw new Error(t.t("这位发言人没有可试听的片段"));
        ne(), c[J] = U.dataUrl, a[J] = I(J);
      } catch (U) {
        !h && C.value.id === S && (m.value = ie.errorMessage(U));
      } finally {
        delete N[J];
      }
    }
    async function H(J) {
      if (!_.value || V.value) return;
      const S = C.value.segments.filter((U) => U.speakerLabel === J).sort((U, q) => U.start - q.start).map((U) => U.id);
      if (S.length) {
        V.value = J, m.value = "";
        try {
          const U = await se("meeting.exportClips", { id: C.value.id, segmentIds: S, withText: !1 });
          if (!U) return;
          D.value = U, E.success(t.t("已导出：{name}", { name: U.name }));
        } catch (U) {
          m.value = ie.errorMessage(U);
        } finally {
          V.value = "";
        }
      }
    }
    function x(J, S) {
      J.isComposing || J.keyCode === 229 || te(S, "external");
    }
    async function te(J, S) {
      const U = (y[J] || "").trim();
      if (!(S === "external" && !U) && g.value !== J) {
        g.value = J, m.value = "";
        try {
          await se("meeting.speaker.mark", { id: C.value.id, label: J, kind: S, ...S === "external" ? { name: U } : {} }), u.value = "", r("changed");
        } catch (q) {
          m.value = ie.errorMessage(q);
        } finally {
          g.value = "";
        }
      }
    }
    async function ce(J) {
      const S = d[J];
      if (!S) return;
      let U;
      const q = Qt(C.value, S, ye.value?.me?.person?.id);
      if (q) {
        const de = n.detail.names[S]?.name || O.value.people.find((ge) => ge.id === S)?.name || S, pe = await Xt(de, q, "speaker", C.value.status === "pending_review");
        if (pe === null) return;
        U = pe;
      }
      g.value = J, m.value = "";
      try {
        await se("meeting.speaker.assign", { id: C.value.id, label: J, personId: S, ...U === void 0 ? {} : { reconfirm: U } }), u.value = "", r("changed");
      } catch (de) {
        m.value = ie.errorMessage(de);
      } finally {
        g.value = "";
      }
    }
    return (J, S) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        ref_key: "rootEl",
        ref: p,
        class: e.normalizeClass(["mm-sa", { quiet: M.value, flat: l.inDialog }]),
        "data-test": "mm-speaker-assign"
      },
      [
        e.createElementVNode("header", Ms, [
          l.inDialog ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "h4",
            zs,
            e.toDisplayString(M.value ? J.$t("更正发言人") : J.$t("指认发言人")),
            1
            /* TEXT */
          )),
          e.createElementVNode(
            "span",
            As,
            e.toDisplayString(M.value ? J.$t("声纹认错了：试听后整组改给正确的人；只是个别段认错，在下面的纪要里逐段改") : X.value.length ? J.$t("{n} 位没认出来 · 试听片段后选人；客户、嘉宾标「外部人员」，杂音标「无效」", { n: X.value.length }) : J.$t("发言人都已认出")),
            1
            /* TEXT */
          ),
          S[3] || (S[3] = e.createElementVNode(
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
            "aria-expanded": T.value,
            "data-test": "mm-speaker-toggle",
            onClick: S[0] || (S[0] = (U) => T.value = !T.value)
          }, [
            e.createTextVNode(
              e.toDisplayString(T.value ? J.$t("收起") : J.$t("展开")),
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
          ], 8, js)) : e.createCommentVNode("v-if", !0)
        ]),
        !l.detail.my.isHost && !M.value ? (e.openBlock(), e.createElementBlock("p", Ls, [
          S[4] || (S[4] = e.createElementVNode(
            "i",
            { class: "ri-time-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(J.$t("等待主持人 {name} 指认发言人", { name: f.value })),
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
              e.renderList(ee.value, (U) => (e.openBlock(), e.createElementBlock("article", {
                key: U.label,
                class: e.normalizeClass(["mm-sa__row", { unknown: !z(U), ignored: U.kind === "ignored" }]),
                "data-test": `mm-speaker-${U.label}`
              }, [
                e.createElementVNode("div", Os, [
                  e.createElementVNode(
                    "span",
                    Us,
                    e.toDisplayString(U.label),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(J.$t("{n} 段 · 约 {t}", { n: U.count, t: e.unref(Ue)(U.seconds) })),
                    1
                    /* TEXT */
                  ),
                  U.uncertain ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sa__unsure-chip",
                    "data-test": `mm-speaker-uncertain-${U.label}`
                  }, e.toDisplayString(J.$t("零散短句")), 9, Ps)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", Rs, [
                  U.uncertain && !z(U) ? (e.openBlock(), e.createElementBlock("p", {
                    key: 0,
                    class: "ss-note warn mm-sa__unsure",
                    "data-test": `mm-speaker-uncertain-hint-${U.label}`
                  }, [
                    S[5] || (S[5] = e.createElementVNode(
                      "i",
                      { class: "ri-error-warning-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(J.$t("这些是声音太短、和本场谁都不像的零散短句，系统分不清是谁，可能来自不同的人。请逐段试听，在下面的纪要里逐段改发言人；都是杂音就整组标「无效」。")),
                      1
                      /* TEXT */
                    )
                  ], 8, qs)) : e.createCommentVNode("v-if", !0),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(U.samples, (q, de) => (e.openBlock(), e.createElementBlock(
                      "p",
                      { key: de },
                      e.toDisplayString(q),
                      1
                      /* TEXT */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  c[U.label] ? (e.openBlock(), e.createElementBlock("audio", {
                    key: 1,
                    src: c[U.label],
                    controls: "",
                    autoplay: "",
                    preload: "auto",
                    class: "mm-sa__audio",
                    onPlay: S[1] || (S[1] = (q) => ne(q.target))
                  }, null, 40, Hs)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", Ks, [
                  e.createCommentVNode(" 文字记录导入的会议没有录音，不给「试听」（B-105） "),
                  _.value ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !!N[U.label],
                    "data-test": `mm-speaker-clip-${U.label}`,
                    onClick: (q) => W(U.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(N[U.label] ? "ri-loader-4-line spin" : "ri-play-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(J.$t("试听")),
                      1
                      /* TEXT */
                    )
                  ], 8, Ws)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !_.value || !!V.value || !U.count,
                    title: _.value ? J.$t("导出这位发言人的全部 {n} 段录音（按时间顺序合成一个文件）", { n: U.count }) : J.$t("这场会议是文字记录导入的，没有录音可以导出"),
                    "data-test": `mm-speaker-export-${U.label}`,
                    onClick: (q) => H(U.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(V.value === U.label ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(J.$t("导出")),
                      1
                      /* TEXT */
                    )
                  ], 8, Gs),
                  z(U) && u.value !== U.label ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      U.kind === "external" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 0,
                        class: "ss-chip brand",
                        "data-test": `mm-speaker-ext-${U.label}`
                      }, e.toDisplayString(J.$t("外部人员 · {name}", { name: U.externalName || U.label })), 9, xs)) : U.kind === "ignored" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 1,
                        class: "ss-chip muted",
                        "data-test": `mm-speaker-ign-${U.label}`
                      }, e.toDisplayString(J.$t("无效 / 杂音")), 9, Ys)) : (e.openBlock(), e.createElementBlock("span", Js, [
                        e.createTextVNode(
                          e.toDisplayString($(U.personId)),
                          1
                          /* TEXT */
                        ),
                        U.matchedBy === "voiceprint" && U.score != null ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(J.$t("声纹 {p}", { p: U.score.toFixed(2) })),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : U.matchedBy === "nickname" ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 1 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(J.$t("昵称匹配")),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])),
                      U.personId && l.detail.names[U.personId]?.left ? (e.openBlock(), e.createElementBlock(
                        "span",
                        Qs,
                        e.toDisplayString(J.$t("已离职")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      l.detail.my.isHost && w.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 4,
                        type: "button",
                        class: "ss-link",
                        "data-test": `mm-speaker-edit-${U.label}`,
                        onClick: (q) => L(U)
                      }, e.toDisplayString(J.$t("更正")), 9, Xs)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : l.detail.my.isHost && w.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 2 },
                    [
                      e.createElementVNode("div", {
                        class: "mm-sa__modes",
                        role: "radiogroup",
                        "aria-label": J.$t("这位发言人是")
                      }, [
                        (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(o, (q) => e.createElementVNode("button", {
                            key: q.key,
                            type: "button",
                            role: "radio",
                            "aria-checked": A(U.label) === q.key,
                            class: e.normalizeClass({ on: A(U.label) === q.key }),
                            "data-test": `mm-speaker-mode-${q.key}-${U.label}`,
                            onClick: (de) => i[U.label] = q.key
                          }, e.toDisplayString(q.title), 11, er)),
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ], 8, Zs),
                      A(U.label) === "person" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createVNode(mt, {
                            "model-value": d[U.label] || "",
                            "onUpdate:modelValue": (q) => d[U.label] = q,
                            class: "mm-sa__select",
                            people: O.value,
                            pinned: C.value.attendeeIds,
                            "pinned-label": J.$t("本场参会人"),
                            names: l.detail.names,
                            hint: (q) => Z(q, U.label) ? J.$t("（已指认给 {l}）", { l: Z(q, U.label) }) : "",
                            "aria-label": J.$t("选择发言人…"),
                            "data-test": `mm-speaker-pick-${U.label}`
                          }, null, 8, ["model-value", "onUpdate:modelValue", "people", "pinned", "pinned-label", "names", "hint", "aria-label", "data-test"]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !d[U.label] || g.value === U.label,
                            "data-test": `mm-speaker-save-${U.label}`,
                            onClick: (q) => ce(U.label)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(g.value === U.label ? "ri-loader-4-line spin" : "ri-check-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(J.$t("确认")),
                              1
                              /* TEXT */
                            )
                          ], 8, tr)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : A(U.label) === "external" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (q) => y[U.label] = q,
                            type: "text",
                            class: "mm-sa__ext",
                            maxlength: "40",
                            placeholder: J.$t("称呼，例如「客户 王总」"),
                            "aria-label": J.$t("外部人员的称呼"),
                            "data-test": `mm-speaker-ext-input-${U.label}`,
                            onKeydown: e.withKeys((q) => x(q, U.label), ["enter"])
                          }, null, 40, lr), [
                            [e.vModelText, y[U.label]]
                          ]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !(y[U.label] || "").trim() || g.value === U.label,
                            "data-test": `mm-speaker-ext-save-${U.label}`,
                            onClick: (q) => te(U.label, "external")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(g.value === U.label ? "ri-loader-4-line spin" : "ri-check-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(J.$t("确认")),
                              1
                              /* TEXT */
                            )
                          ], 8, nr)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode(
                            "span",
                            ar,
                            e.toDisplayString(J.$t("不进纪要正文、不用确认")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm",
                            disabled: g.value === U.label,
                            "data-test": `mm-speaker-ign-save-${U.label}`,
                            onClick: (q) => te(U.label, "ignored")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(g.value === U.label ? "ri-loader-4-line spin" : "ri-volume-mute-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(J.$t("标为无效")),
                              1
                              /* TEXT */
                            )
                          ], 8, or)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )),
                      u.value === U.label ? (e.openBlock(), e.createElementBlock(
                        "button",
                        {
                          key: 3,
                          type: "button",
                          class: "ss-link",
                          onClick: S[2] || (S[2] = (q) => u.value = "")
                        },
                        e.toDisplayString(J.$t("取消")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock(
                    "span",
                    sr,
                    e.toDisplayString(J.$t("未识别")),
                    1
                    /* TEXT */
                  ))
                ])
              ], 10, Fs))),
              128
              /* KEYED_FRAGMENT */
            )),
            D.value ? (e.openBlock(), e.createElementBlock("p", rr, [
              S[6] || (S[6] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-circle-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(J.$t("已导出 {name}（{n} 段，时长 {t}）", { name: D.value.name, n: D.value.segments, t: e.unref(Ue)(D.value.durationSec) })),
                1
                /* TEXT */
              ),
              D.value.note ? (e.openBlock(), e.createElementBlock(
                "small",
                ir,
                e.toDisplayString(D.value.note),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])) : e.createCommentVNode("v-if", !0),
            m.value ? (e.openBlock(), e.createElementBlock("p", cr, [
              S[7] || (S[7] = e.createElementVNode(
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
            e.createElementVNode(
              "small",
              dr,
              e.toDisplayString(M.value ? J.$t("改给别人后，新的发言人要重新确认，其他人的确认保留；外部人员和杂音不用确认，也不会拿来学声纹。") : J.$t("只和本场参会人比对声纹；没来得及加进参会人的人也能直接选。客户、嘉宾等外部人员填个称呼即可；杂音、空调声标「无效」。全部指认完自动进入发言确认，系统通知每位员工发言人核对本人发言。")),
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
}), ur = /* @__PURE__ */ ke(mr, [["__scopeId", "data-v-c6f5eb13"]]), pr = ["aria-label"], vr = { class: "mm-sad" }, kr = { class: "mm-sad__head" }, gr = { class: "mm-sad__title" }, fr = ["title"], yr = ["title", "aria-label"], Er = { class: "mm-sad__body" }, $r = /* @__PURE__ */ e.defineComponent({
  __name: "SpeakerAssignDialog",
  props: {
    detail: {}
  },
  emits: ["close", "changed"],
  setup(l, { emit: s }) {
    const n = l, r = s, p = e.computed(() => n.detail.meeting.status !== "pending_assign"), o = e.computed(() => p.value ? t.t("更正发言人") : t.t("指认发言人"));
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
        e.createElementVNode("section", vr, [
          e.createElementVNode("header", kr, [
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
            e.createElementVNode("div", gr, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(o.value),
                1
                /* TEXT */
              ),
              e.createElementVNode("small", {
                title: l.detail.meeting.title
              }, e.toDisplayString(l.detail.meeting.title), 9, fr)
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
            ])], 8, yr)
          ]),
          e.createElementVNode("div", Er, [
            (e.openBlock(), e.createBlock(ur, {
              key: p.value ? "correct" : "assign",
              detail: l.detail,
              "in-dialog": "",
              onChanged: d[1] || (d[1] = (i) => r("changed"))
            }, null, 8, ["detail"]))
          ])
        ])
      ], 8, pr)
    ]));
  }
}), Nr = /* @__PURE__ */ ke($r, [["__scopeId", "data-v-a9932f8e"]]), Vr = ["disabled"], hr = ["disabled"], br = {
  key: 0,
  class: "ss-note warn mm-stale",
  "data-test": "mm-minutes-stale"
}, _r = ["disabled"], Br = {
  key: 0,
  "data-test": "mm-summary"
}, wr = { class: "mm-summary" }, Sr = {
  key: 1,
  class: "ss-muted"
}, Dr = {
  key: 2,
  class: "ss-muted"
}, Cr = {
  key: 3,
  class: "ss-muted"
}, Tr = {
  key: 4,
  class: "ss-muted"
}, Ir = {
  key: 2,
  class: "mm-mde",
  "data-test": "mm-minutes-editor"
}, Mr = ["onUpdate:modelValue", "aria-label", "data-test"], zr = { class: "ss-actions" }, Ar = ["disabled"], jr = ["disabled"], Lr = {
  key: 3,
  class: "ss-note"
}, Fr = {
  key: 4,
  class: "ss-note danger"
}, Or = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesDraftSide",
  props: {
    detail: {},
    wide: { type: Boolean, default: !1 }
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, r = s, p = e.computed(() => n.detail.meeting), o = e.computed(() => !["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"].includes(p.value.status)), c = e.computed(() => n.detail.my.isHost && n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(p.value.status)), a = e.computed(() => n.detail.my.isHost && !o.value && n.detail.projectStatus === "active"), d = e.ref(!1), i = e.ref(""), y = e.ref(""), N = e.ref(""), g = e.reactive({ summary: ["", "", ""] });
    function V() {
      g.summary = [0, 1, 2].map((u) => p.value.summaryLines[u] || ""), y.value = "", N.value = "", d.value = !0;
    }
    async function D() {
      i.value = "save", y.value = "";
      try {
        await se("meeting.minutes.save", {
          id: p.value.id,
          summaryLines: g.summary.map((u) => u.trim()).filter(Boolean)
        }), d.value = !1, r("changed");
      } catch (u) {
        y.value = ie.errorMessage(u);
      } finally {
        i.value = "";
      }
    }
    async function E() {
      i.value = "ai", y.value = "", N.value = "";
      try {
        const u = await se("meeting.minutes.reorganize", { id: p.value.id });
        N.value = u?.note || t.t("已重新整理"), r("changed");
      } catch (u) {
        y.value = ie.errorMessage(u);
      } finally {
        i.value = "";
      }
    }
    return (u, m) => (e.openBlock(), e.createElementBlock(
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
          m[2] || (m[2] = e.createElementVNode(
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
                onClick: V
              }, [
                m[1] || (m[1] = e.createElementVNode(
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
              ], 8, Vr),
              c.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-link",
                disabled: !!i.value || !p.value.segments.length,
                "data-test": "mm-minutes-reorganize",
                onClick: E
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
              ], 8, hr)) : e.createCommentVNode("v-if", !0)
            ],
            64
            /* STABLE_FRAGMENT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        c.value && p.value.minutesStale && !d.value ? (e.openBlock(), e.createElementBlock("p", br, [
          m[3] || (m[3] = e.createElementVNode(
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
            disabled: !!i.value || !p.value.segments.length,
            "data-test": "mm-minutes-stale-reorganize",
            onClick: E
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
          ], 8, _r)
        ])) : e.createCommentVNode("v-if", !0),
        d.value ? (e.openBlock(), e.createElementBlock("div", Ir, [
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
            e.renderList(g.summary, (h, C) => e.withDirectives((e.openBlock(), e.createElementBlock("input", {
              key: C,
              "onUpdate:modelValue": (M) => g.summary[C] = M,
              type: "text",
              maxlength: "200",
              "aria-label": u.$t("摘要第 {n} 行", { n: C + 1 }),
              "data-test": `mm-summary-input-${C}`
            }, null, 8, Mr)), [
              [e.vModelText, g.summary[C]]
            ])),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("div", zr, [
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
            ], 8, Ar),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link",
              disabled: !!i.value,
              onClick: m[0] || (m[0] = (h) => d.value = !1)
            }, e.toDisplayString(u.$t("取消")), 9, jr)
          ])
        ])) : (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            e.createCommentVNode(" 只显示纪要摘要（2026-12-05 用户定：不再列「AI 识别的决议事项」；决议数据还在，生成任务时照常用） "),
            p.value.summaryLines.length && (!o.value || c.value) ? (e.openBlock(), e.createElementBlock("div", Br, [
              e.createElementVNode("ul", wr, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(p.value.summaryLines, (h, C) => (e.openBlock(), e.createElementBlock(
                    "li",
                    { key: C },
                    e.toDisplayString(h),
                    1
                    /* TEXT */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ])) : (e.openBlock(), e.createElementBlock(
              "p",
              Sr,
              e.toDisplayString(o.value ? u.$t("处理完成后在这里生成纪要摘要") : u.$t("没有纪要摘要")),
              1
              /* TEXT */
            )),
            c.value ? (e.openBlock(), e.createElementBlock(
              "small",
              Dr,
              e.toDisplayString(u.$t("AI 初稿，定稿前请核对：摘要会进纪要通知。发言人改过后可「AI 重新整理」。")),
              1
              /* TEXT */
            )) : o.value ? (e.openBlock(), e.createElementBlock(
              "small",
              Cr,
              e.toDisplayString(u.$t("终审通过后可选择「生成任务」或「无需生成任务」")),
              1
              /* TEXT */
            )) : a.value ? (e.openBlock(), e.createElementBlock(
              "small",
              Tr,
              e.toDisplayString(u.$t("纪要已定稿：发现错字可以编辑修正。")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )),
        N.value ? (e.openBlock(), e.createElementBlock("p", Lr, [
          m[4] || (m[4] = e.createElementVNode(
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
        y.value ? (e.openBlock(), e.createElementBlock("p", Fr, [
          m[5] || (m[5] = e.createElementVNode(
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
}), Ur = /* @__PURE__ */ ke(Or, [["__scopeId", "data-v-2c974122"]]), Pr = ["data-test"], Rr = ["placeholder", "aria-label", "data-test"], qr = ["disabled", "data-test"], Hr = {
  key: 1,
  class: "ss-note danger"
}, Kr = /* @__PURE__ */ e.defineComponent({
  __name: "SegmentSpeakerPicker",
  props: {
    detail: {},
    segmentId: {}
  },
  emits: ["done"],
  setup(l, { emit: s }) {
    const n = l, r = s, p = e.computed(() => n.detail.meeting), o = e.computed(() => p.value.segments.find((m) => m.id === n.segmentId)?.speakerLabel || ""), c = e.ref(`label:${o.value}`), a = e.ref(""), d = e.ref(!1), i = e.ref(""), y = e.ref({ depts: [], people: [] }), N = e.computed(() => {
      const m = p.value.speakers.map((h) => ({
        value: `label:${h.label}`,
        label: h.kind === "external" ? t.t("{name}（外部人员）", { name: h.externalName || h.label }) : h.kind === "ignored" ? t.t("无效 / 杂音") : h.personId ? t.t("{p0}（{p1}）", { p0: ft(n.detail, h.label), p1: h.label }) : h.label,
        sub: h.personId && n.detail.names[h.personId]?.deptName || ""
      }));
      return m.push({ value: "external:", label: t.t("新的外部人员（客户 / 嘉宾）…"), sub: t.t("填称呼") }), p.value.speakers.some((h) => h.kind === "ignored") || m.push({ value: "ignored:", label: t.t("无效 / 杂音"), sub: t.t("不进纪要正文、不用确认") }), m;
    }), g = e.computed(() => p.value.speakers.filter((m) => !m.kind).map((m) => m.personId).filter(Boolean)), V = e.computed({
      get: () => c.value.startsWith("person:") ? c.value.slice(7) : c.value,
      set: (m) => {
        c.value = m ? /^(label|external|ignored):/.test(m) ? m : `person:${m}` : "";
      }
    }), D = e.computed(() => !c.value || c.value === `label:${o.value}` ? !1 : c.value === "external:" ? !!a.value.trim() : !0);
    function E(m) {
      m.isComposing || m.keyCode === 229 || u();
    }
    async function u() {
      if (!D.value || d.value) return;
      const m = c.value.indexOf(":"), [h, C] = [c.value.slice(0, m), c.value.slice(m + 1)], M = h === "label" ? { label: C } : h === "external" ? { external: a.value.trim() } : h === "ignored" ? { ignored: !0 } : { personId: C }, T = h === "person" ? C : h === "label" ? p.value.speakers.find((I) => I.label === C && !I.kind)?.personId : void 0;
      let w;
      const O = Qt(p.value, T, ye.value?.me?.person?.id);
      if (O && T) {
        const I = n.detail.names[T]?.name || y.value.people.find((f) => f.id === T)?.name || T, _ = await Xt(I, O, "speaker", p.value.status === "pending_review");
        if (_ === null) return;
        w = _;
      }
      d.value = !0, i.value = "";
      try {
        await se("meeting.segment.speaker", { id: p.value.id, segmentId: n.segmentId, ...M, ...w === void 0 ? {} : { reconfirm: w } }), r("done", !0);
      } catch (I) {
        i.value = ie.errorMessage(I);
      } finally {
        d.value = !1;
      }
    }
    return e.onMounted(async () => {
      try {
        y.value = await Qe();
      } catch (m) {
        i.value = ie.errorMessage(m);
      }
    }), (m, h) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-ssp",
      "data-test": `mm-seg-speaker-${l.segmentId}`
    }, [
      e.createVNode(mt, {
        modelValue: V.value,
        "onUpdate:modelValue": h[0] || (h[0] = (C) => V.value = C),
        class: "mm-ssp__select",
        people: y.value,
        extras: N.value,
        "extras-label": m.$t("本场发言人 / 非员工"),
        exclude: g.value,
        "aria-label": m.$t("这段的发言人"),
        "data-test": `mm-seg-speaker-pick-${l.segmentId}`
      }, null, 8, ["modelValue", "people", "extras", "extras-label", "exclude", "aria-label", "data-test"]),
      c.value === "external:" ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
        key: 0,
        "onUpdate:modelValue": h[1] || (h[1] = (C) => a.value = C),
        type: "text",
        class: "mm-ssp__ext",
        maxlength: "40",
        placeholder: m.$t("称呼，例如「客户 王总」"),
        "aria-label": m.$t("外部人员的称呼"),
        "data-test": `mm-seg-speaker-ext-${l.segmentId}`,
        onKeydown: e.withKeys(E, ["enter"])
      }, null, 40, Rr)), [
        [e.vModelText, a.value]
      ]) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("button", {
        type: "button",
        class: "ss-btn sm primary",
        disabled: d.value || !D.value,
        "data-test": `mm-seg-speaker-save-${l.segmentId}`,
        onClick: u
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
          e.toDisplayString(m.$t("改给这个人")),
          1
          /* TEXT */
        )
      ], 8, qr),
      e.createElementVNode(
        "button",
        {
          type: "button",
          class: "ss-link",
          onClick: h[2] || (h[2] = (C) => r("done", !1))
        },
        e.toDisplayString(m.$t("取消")),
        1
        /* TEXT */
      ),
      i.value ? (e.openBlock(), e.createElementBlock("p", Hr, [
        h[3] || (h[3] = e.createElementVNode(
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
    ], 8, Pr));
  }
}), vl = /* @__PURE__ */ ke(Kr, [["__scopeId", "data-v-9ec7173d"]]);
function lt(l) {
  return !!l.objection && l.objection.stage !== "resolved";
}
function It(l) {
  if (lt(l)) {
    const s = l.objection.stage;
    if (s === "review") return t.t("待复核");
    if (s === "dept_reply") return t.t("待部门回应");
    if (s === "arbitration") return t.t("待裁决");
  }
  return dt[l.status] ?? l.status;
}
function Wr(l) {
  return lt(l) ? _l(l.objection) : dt[l.status] ?? l.status;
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
function Gr(l) {
  const s = (n) => /^\d{4}-\d{2}-\d{2}$/.test(String(n.due || "")) ? String(n.due) : "";
  return [...l].sort((n, r) => {
    const p = s(n), o = s(r);
    return !p || !o ? +!p - +!o || (r.createdAt || 0) - (n.createdAt || 0) : o.localeCompare(p) || (r.createdAt || 0) - (n.createdAt || 0) || String(n.title).localeCompare(String(r.title));
  });
}
const kl = (l) => String(l || "").toLowerCase().replace(/\s+/g, "");
function Tl(l, s) {
  const n = kl(l), r = kl(s);
  if (!r || n.includes(r)) return !0;
  const p = String(s).toLowerCase().split(/\s+/).filter(Boolean);
  if (p.length > 1 && p.every((c) => n.includes(c))) return !0;
  let o = 0;
  for (const c of n) if (c === r[o] && ++o === r.length) return !0;
  return !1;
}
function Il(l) {
  return l.ownerIds?.length ? l.ownerIds : l.ownerId ? [l.ownerId] : [];
}
function xr(l, s = Date.now()) {
  const n = new Date(s), r = (p) => Al(new Date(n.getFullYear(), n.getMonth(), n.getDate() + p).getTime());
  return l >= 0 ? { dueFrom: r(-(l - 1)), dueTo: r(0) } : { dueFrom: r(0), dueTo: r(-l - 1) };
}
function Ml(l) {
  return lt(l) ? `objection_${l.objection.stage}` : l.status;
}
const gl = ["to_accept", "objection_review", "objection_dept_reply", "objection_arbitration", "not_started", "in_progress", "done", "cancelled"];
function Mt(l, s, n = []) {
  const r = (p) => !n.includes(p);
  return l.filter((p) => {
    if (r("project") && s.projectId && p.projectId !== s.projectId || r("meeting") && s.meetingId && p.meetingId !== s.meetingId || r("name") && s.name.trim() && !Tl(p.title, s.name) || r("assignee") && s.assigneeId && p.assigneeId !== s.assigneeId || r("owner") && s.ownerId && !Il(p).includes(s.ownerId) || r("status") && s.status && Ml(p) !== s.status) return !1;
    if (r("due") && (s.dueFrom || s.dueTo)) {
      if (!p.due) return !1;
      const o = String(p.due).slice(0, 10);
      if (s.dueFrom && o < s.dueFrom || s.dueTo && o > s.dueTo) return !1;
    }
    return !0;
  });
}
function Et(l, s) {
  const n = /* @__PURE__ */ new Map();
  for (const r of l)
    for (const p of s(r)) {
      if (!p.id) continue;
      const o = n.get(p.id) ?? { id: p.id, label: p.label || p.id, count: 0 };
      o.count += 1, n.set(p.id, o);
    }
  return [...n.values()];
}
function Yr(l, s) {
  const n = Mt(l, { ...s, meetingId: "" }, ["name", "assignee", "owner", "due", "status"]), r = Mt(l, s, ["name", "assignee", "owner", "due", "status"]), p = (o) => {
    const c = gl.indexOf(o);
    return c < 0 ? gl.length : c;
  };
  return {
    statuses: Et(r, (o) => [{ id: Ml(o), label: It(o) }]).sort((o, c) => p(o.id) - p(c.id)),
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
function Ze(l) {
  if (!l) return "";
  const s = new Date(l);
  return `${Le(s.getMonth() + 1)}-${Le(s.getDate())}`;
}
function Al(l = Date.now()) {
  const s = new Date(l);
  return `${s.getFullYear()}-${Le(s.getMonth() + 1)}-${Le(s.getDate())}`;
}
function Gt(l, s, n = "") {
  if (!s) return n;
  const r = l?.[s];
  return r ? typeof r == "string" ? r : r.name || n || s : n || s;
}
const Jr = /* @__PURE__ */ new Set([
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
function Qr(l) {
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
    case "assigned":
      return t.t("指派给别人");
    default:
      return l.action;
  }
}
function Xr(l) {
  return (l ?? []).filter((s) => Jr.has(s.action)).sort((s, n) => n.at - s.at);
}
function Zr(l) {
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
function ei(l, s) {
  const n = {}, r = l.title.trim(), p = l.standard.trim(), o = l.due.trim();
  return r && r !== s.title && (n.title = r), p && p !== s.standard && (n.standard = p), o && o !== s.due && (n.due = o), Object.keys(n).length ? n : void 0;
}
function ti(l) {
  return { title: l.title, standard: l.standard, due: l.objection?.suggestedDue || l.due };
}
function li(l, s) {
  return s?.review || s?.reply || s?.escalate || s?.arbitrate || lt(l) ? "objection" : "detail";
}
function ni(l, s, n, r = {}) {
  return s ? r.arbitrate ? t.t("项目负责人") : r.review ? t.t("任务负责人") : r.accept || r.object || r.progress || r.complete || r.change || r.reply || r.escalate || l.assigneeId === s ? t.t("部门负责人") : (l.ownerIds?.length ? l.ownerIds : [l.ownerId]).includes(s) ? t.t("任务负责人") : n && n === s ? t.t("项目负责人") : t.t("项目成员") : "";
}
function ai(l, s) {
  return !l || !s ? "" : l.ownerId === s ? t.t("项目负责人") : l.memberIds.includes(s) ? t.t("项目成员") : "";
}
const jl = ["active", "closing", "archived"];
function oi(l) {
  const s = jl.indexOf(l);
  return s < 0 ? 0 : s;
}
function si(l) {
  return l === "active" ? "brand" : l === "closing" ? "warn" : "muted";
}
function $t(l, s = [], n = {}) {
  if (l.kind === "objection") {
    const o = s.find((c) => c.id === l.id)?.objection?.stage === "arbitration" && n.canArbitrate ? t.t("去裁决") : t.t("去处理");
    return { chip: t.t("异议"), tone: "warn", action: o, link: { kind: "task", id: l.id } };
  }
  if (l.kind === "meeting") return { chip: t.t("会议"), tone: "brand", action: t.t("查看"), link: { kind: "meeting", id: l.id } };
  const r = s.find((p) => p.id === l.id)?.overdue;
  return { chip: r ? t.t("逾期") : t.t("未完成"), tone: r ? "bad" : "", action: t.t("查看"), link: { kind: "task", id: l.id } };
}
function ri(l) {
  const s = l ?? [], n = new Set(s.filter((r) => r.kind === "objection").map((r) => r.id));
  return s.filter((r) => !(r.kind === "task" && n.has(r.id)));
}
function ii(l) {
  return l ? l.kind === "project" ? { projectId: l.id, tab: "gantt" } : l.kind === "project_summary" ? { projectId: l.id, tab: "summary" } : l.kind === "report" ? l.anchor ? { projectId: l.id, reportId: l.anchor, tab: "reports" } : { projectId: l.id, reportId: l.id, tab: "reports" } : null : null;
}
function Ll(l, s, n) {
  const r = Math.max(1, Math.ceil(l.length / n)), p = Math.min(Math.max(1, s), r);
  return { rows: l.slice((p - 1) * n, p * n), page: p, pages: r };
}
function zt(l) {
  if (typeof l == "string") return l;
  if (l && typeof l == "object") {
    const s = l;
    for (const n of ["url", "link", "href"]) if (typeof s[n] == "string") return s[n];
  }
  return "";
}
function Zt(l, s, n) {
  const r = n.trim().toLowerCase();
  return r ? [l.name, l.title, s].some((p) => String(p || "").toLowerCase().includes(r)) : !0;
}
function Fl(l, s) {
  if (!s.length) return "none";
  const n = s.filter((r) => l.has(r)).length;
  return n === 0 ? "none" : n === s.length ? "all" : "some";
}
function ci(l, s) {
  const n = new Set(l);
  if (Fl(l, s) === "all") for (const r of s) n.delete(r);
  else for (const r of s) n.add(r);
  return n;
}
function fl(l, s, n = {}) {
  const r = l.filter((o) => !o.left);
  if (s.size) {
    const o = r.filter((c) => s.has(c.person.id));
    return { mode: "picked", rows: o, collected: o.filter((c) => c.status === "collected").length };
  }
  const p = r.filter((o) => o.status === "missing");
  return !p.length && n.fallbackAll ? { mode: "all", rows: r, collected: r.length } : { mode: "missing", rows: p, collected: 0 };
}
function di(l, s) {
  const n = [];
  for (const r of l) {
    const p = s(r.speakerLabel), o = n.find((c) => c.name === p);
    o ? o.count += 1 : n.push({ name: p, count: 1 });
  }
  return n;
}
function mi(l, s, n) {
  return n ? l.filter((r) => s(r.speakerLabel) === n) : l;
}
function ui(l) {
  return l.reduce((s, n) => s + Math.max(0, n.end - n.start), 0);
}
async function At(l) {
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
function pi(l) {
  if (!l) return "";
  const s = window.electronAPI?.getPathForFile;
  try {
    return (s ? s(l) : l.path) || "";
  } catch {
    return "";
  }
}
function vi(l, s) {
  const n = we.useNotificationStore(), r = t.t("这场会议是文字记录导入的，没有录音可以导出"), p = e.ref(!1), o = e.ref(/* @__PURE__ */ new Set()), c = e.ref(""), a = e.ref(!1), d = e.ref(""), i = e.ref(""), y = e.ref(null), N = e.computed(() => [...l().meeting.segments].sort((O, I) => O.start - I.start)), g = (O) => ft(l(), O), V = e.computed(() => di(N.value, g)), D = e.computed(() => N.value.filter((O) => o.value.has(O.id))), E = e.computed(() => ui(D.value));
  e.watch(() => l().meeting.segments.map((O) => O.id).join(","), () => {
    const O = new Set(l().meeting.segments.map((_) => _.id)), I = new Set([...o.value].filter((_) => O.has(_)));
    I.size !== o.value.size && (o.value = I);
  }), e.watch(() => l().meeting.id, () => {
    o.value = /* @__PURE__ */ new Set(), c.value = "", p.value = !1, y.value = null, i.value = "";
  });
  function u() {
    p.value = !p.value, p.value || (c.value = "");
  }
  function m(O) {
    const I = new Set(o.value);
    I.has(O) ? I.delete(O) : I.add(O), o.value = I;
  }
  function h(O) {
    const I = new Set(o.value);
    for (const _ of O) I.add(_);
    o.value = I;
  }
  function C() {
    o.value = /* @__PURE__ */ new Set();
  }
  async function M(O, I) {
    if (!(!s() || d.value || !O.length)) {
      d.value = I, i.value = "";
      try {
        const _ = await se("meeting.exportClips", { id: l().meeting.id, segmentIds: O, withText: a.value });
        if (!_) return;
        y.value = _, n.success(t.t("已导出：{name}", { name: _.name }));
      } catch (_) {
        i.value = ie.errorMessage(_), n.error(i.value);
      } finally {
        d.value = "";
      }
    }
  }
  return {
    noAudioText: r,
    picking: p,
    picked: o,
    speakerFilter: c,
    withText: a,
    busy: d,
    error: i,
    result: y,
    transcript: N,
    nameOf: g,
    speakers: V,
    selectedList: D,
    selectedSec: E,
    togglePicking: u,
    togglePick: m,
    selectAll: h,
    clearSelection: C,
    exportOne: (O) => M([O], O),
    exportSelected: () => M(D.value.map((O) => O.id), "many")
  };
}
const ki = ["data-view"], gi = { class: "mm-min__bar" }, fi = {
  key: 0,
  class: "mm-seg-switch",
  role: "tablist"
}, yi = ["aria-selected"], Ei = ["aria-selected"], $i = { class: "ss-muted" }, Ni = ["title"], Vi = ["disabled"], hi = ["disabled", "title"], bi = ["disabled"], _i = {
  key: 0,
  class: "mm-min__note",
  "data-test": "mm-clip-no-audio"
}, Bi = {
  key: 1,
  class: "mm-min__clipbar",
  "data-test": "mm-clip-bar"
}, wi = ["aria-label"], Si = { value: "" }, Di = ["value"], Ci = ["disabled"], Ti = {
  class: "mm-min__count",
  "data-test": "mm-clip-count"
}, Ii = ["disabled"], Mi = {
  key: 0,
  class: "mm-min__why",
  "data-test": "mm-clip-note"
}, zi = {
  key: 3,
  class: "ss-note danger",
  "data-test": "mm-clip-error"
}, Ai = {
  key: 1,
  class: "mm-min__empty"
}, ji = ["data-test"], Li = ["aria-expanded", "onClick"], Fi = {
  key: 0,
  class: "mm-topic__body"
}, Oi = { class: "mm-seg__body" }, Ui = { class: "mm-seg__who" }, Pi = { class: "mm-seg__name" }, Ri = {
  key: 0,
  class: "mm-mini"
}, qi = ["title", "data-test", "onClick"], Hi = { key: 2 }, Ki = {
  key: 3,
  class: "mm-mini brand"
}, Wi = ["title"], Gi = ["title"], xi = ["title", "data-test"], Yi = ["data-test"], Ji = { class: "ss-actions" }, Qi = ["disabled", "data-test", "onClick"], Xi = {
  key: 2,
  class: "mm-seg__text"
}, Zi = {
  key: 3,
  class: "mm-seg__return"
}, ec = ["placeholder", "data-test"], tc = ["disabled", "data-test", "onClick"], lc = {
  key: 0,
  class: "mm-seg__ops"
}, nc = ["data-test", "onClick"], ac = ["data-test", "onClick"], oc = ["data-test", "onClick"], sc = ["data-test", "onClick"], rc = ["data-test", "onClick"], ic = {
  class: "mm-min__empty",
  "data-test": "mm-speeches-empty"
}, cc = {
  key: 4,
  class: "mm-timeline"
}, dc = ["data-test"], mc = ["aria-expanded", "data-test", "onClick"], uc = ["data-test"], pc = ["data-test"], vc = { class: "mm-ctx__body" }, kc = { class: "mm-seg__who" }, gc = { class: "mm-seg__name" }, fc = ["title", "data-test", "onClick"], yc = { key: 1 }, Ec = { class: "mm-ctx__text" }, $c = ["checked", "aria-label", "data-test", "onChange"], Nc = { class: "mm-seg__body" }, Vc = { class: "mm-seg__who" }, hc = { class: "mm-seg__name" }, bc = {
  key: 0,
  class: "mm-mini"
}, _c = ["title", "data-test", "onClick"], Bc = { key: 2 }, wc = {
  key: 3,
  class: "mm-mini brand"
}, Sc = ["title"], Dc = ["title"], Cc = ["title", "data-test"], Tc = ["disabled", "title", "data-test", "onClick"], Ic = ["data-test"], Mc = { class: "ss-actions" }, zc = ["disabled", "data-test", "onClick"], Ac = {
  key: 2,
  class: "mm-seg__text"
}, jc = ["data-test"], Lc = {
  key: 4,
  class: "mm-seg__return"
}, Fc = ["placeholder", "data-test"], Oc = ["disabled", "data-test", "onClick"], Uc = {
  key: 1,
  class: "mm-seg__ops"
}, Pc = ["data-test", "onClick"], Rc = ["data-test", "onClick"], qc = ["data-test", "onClick"], Hc = ["data-test", "onClick"], Kc = ["data-test", "onClick"], Wc = {
  key: 5,
  class: "ss-note danger"
}, Gc = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesPanel",
  props: {
    detail: {},
    anchor: { default: "" },
    anchorSeq: { default: 0 },
    view: { default: "topics" }
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, r = s, p = we.useNotificationStore(), o = Ae.useDialog(), c = e.ref("all"), a = e.ref(/* @__PURE__ */ new Set()), d = e.ref(/* @__PURE__ */ new Set()), i = e.ref(""), y = e.ref(""), N = e.ref(""), g = e.ref(""), V = e.ref(""), D = e.ref(!1), E = e.ref(!1), u = e.ref(""), m = e.computed(() => n.detail.meeting), h = e.computed(() => ye.value?.me?.person?.id), C = e.computed(() => new Map(m.value.segments.map((v) => [v.id, v]))), M = e.computed(() => Vn(n.detail)), T = e.computed(() => [...m.value.segments].sort((v, k) => v.start - k.start)), w = e.computed(() => m.value.confirmations.find((v) => v.personId === h.value)), O = e.computed(() => m.value.segments.filter((v) => yt(n.detail, v.speakerLabel, h.value)).length), I = e.computed(() => Nn(n.detail, h.value, 2)), _ = e.computed(() => {
      const v = M.value.map((k, b) => ({ ...k, origIndex: b }));
      return c.value !== "mine" ? v : v.map((k) => {
        const b = k.segmentIds.filter((G) => ge(G));
        return { ...k, segmentIds: b, speakers: b.length ? [ce(b[0])] : [] };
      }).filter((k) => k.segmentIds.length > 0);
    }), f = e.computed(() => c.value === "mine" ? T.value.filter((v) => ge(v.id)) : T.value), $ = e.computed(() => H.picking && H.speakerFilter && c.value === "all" ? mi(f.value, (v) => ft(n.detail, v), H.speakerFilter) : f.value), z = e.computed(() => m.value.segments.filter((v) => v.originalText !== void 0 && v.originalText !== v.text).length), A = e.ref(!1), ee = e.computed(() => m.value.status === "pending_review" && n.detail.my.isHost && n.detail.projectStatus === "active"), X = e.computed(() => n.detail.my.isHost && n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(m.value.status)), Z = ["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"], L = e.computed(() => Z.includes(m.value.status)), ne = e.computed(() => L.value && n.detail.my.isHost && n.detail.projectStatus === "active"), W = e.computed(() => m.value.files.some((v) => (v.kind === "audio" || v.kind === "video") && !!v.path)), H = e.reactive(vi(() => n.detail, () => W.value)), x = e.computed(() => {
      if (c.value === "mine")
        return m.value.status === "pending_confirm" ? t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情，点「修改」编辑", { n: O.value }) : t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情", { n: O.value });
      const v = (m.value.topics || []).length, k = n.view === "speeches" ? t.t("按时间顺序 · 共 {n} 段", { n: m.value.segments.length }) : v ? t.t("AI 整理 · {n} 个议题", { n: v }) : t.t("AI 整理");
      return ee.value ? `${k} · ${t.t("悬停段落可修改、退回或改发言人")}` : m.value.status === "pending_confirm" && n.detail.my.isHost ? `${k} · ${t.t("悬停段落可补全文字或改发言人")}` : m.value.status === "pending_confirm" && w.value ? `${k} · ${t.t("悬停本人发言可补全、修改，或标「这段不是我」")}` : X.value ? `${k} · ${t.t("发言人认错了：悬停段落可改发言人")}` : ne.value ? `${k} · ${t.t("纪要已定稿；发现错字可悬停段落修改")}` : L.value ? `${k} · ${t.t("纪要已定稿")}` : k;
    });
    function te(v) {
      return C.value.get(v)?.speakerLabel || "";
    }
    function ce(v) {
      return ft(n.detail, te(v));
    }
    function J(v) {
      return En(n.detail, te(v));
    }
    const S = e.computed(() => n.detail.projectStatus === "active");
    function U(v) {
      return S.value && m.value.status === "pending_confirm" && !!w.value && ge(v);
    }
    function q(v) {
      const k = C.value.get(v)?.disputed;
      return !!k && k.by === h.value;
    }
    function de(v) {
      return X.value && !!C.value.get(v)?.disputed;
    }
    function pe(v) {
      return le(v) || me(v) || X.value || U(v) || de(v);
    }
    function ge(v) {
      return yt(n.detail, te(v), h.value);
    }
    function j(v) {
      return I.value.get(v) || [];
    }
    function F(v) {
      return d.value.has(v);
    }
    function P(v) {
      const k = new Set(d.value);
      k.has(v) ? k.delete(v) : k.add(v), d.value = k;
    }
    function le(v) {
      return ee.value || ne.value ? !0 : n.detail.projectStatus !== "active" ? !1 : m.value.status === "pending_assign" ? n.detail.my.isHost : m.value.status !== "pending_confirm" ? !1 : n.detail.my.isHost || ge(v);
    }
    function me(v) {
      if (!ee.value) return !1;
      const k = et(m.value, te(v));
      return !!k && m.value.confirmations.some((b) => b.personId === k);
    }
    function fe(v) {
      return {
        class: ["mm-seg", {
          own: ge(v),
          hoverable: pe(v),
          hl: n.anchor === v,
          picking: n.view === "speeches" && H.picking,
          picked: n.view === "speeches" && H.picked.has(v),
          editing: i.value === v || N.value === v || V.value === v,
          ignored: yn(m.value, te(v)),
          disputed: !!C.value.get(v)?.disputed
        }],
        "data-seg": v,
        "data-test": `mm-seg-${v}`
      };
    }
    function be(v) {
      return a.value.has(v);
    }
    function De(v) {
      const k = new Set(a.value);
      k.has(v) ? k.delete(v) : k.add(v), a.value = k;
    }
    const Ee = e.ref(""), $e = e.ref(""), Te = /* @__PURE__ */ new Map();
    let _e = null, Me = 0, K = !1;
    function Y() {
      Me++, _e?.pause(), Ee.value = "", $e.value = "";
    }
    function oe(v) {
      return $e.value === v ? "ri-loader-4-line spin" : Ee.value === v ? "ri-pause-fill" : "ri-play-fill";
    }
    async function ve(v) {
      if (Ee.value === v && _e) {
        Y();
        return;
      }
      Y();
      const k = Me;
      $e.value = v, u.value = "";
      try {
        const b = C.value.get(v), G = `${m.value.id}:${v}:${b ? `${b.start}:${b.end}` : ""}`;
        let re = Te.get(G);
        if (!re) {
          const ue = await se("meeting.segment.audio", { id: m.value.id, segmentId: v });
          if (K || k !== Me) return;
          if (re = ue?.dataUrl || "", !re) throw new Error(t.t("这段没有可播放的原声"));
          Te.size >= 30 && Te.delete(Te.keys().next().value), Te.set(G, re);
        }
        if (K || k !== Me) return;
        if (_e || (_e = new Audio(), _e.onended = () => {
          Ee.value = "";
        }), _e.src = re, await _e.play(), K || k !== Me) {
          _e.pause();
          return;
        }
        Ee.value = v;
      } catch (b) {
        !K && k === Me && (u.value = ie.errorMessage(b));
      } finally {
        !K && k === Me && ($e.value = "");
      }
    }
    e.onBeforeUnmount(() => {
      K = !0, Y(), _e = null;
    }), e.watch(
      [() => m.value.id, () => m.value.status, () => h.value || "", () => n.detail.my.isHost, () => w.value?.status || "", () => O.value > 0],
      ([v, , k], b) => {
        if (!b || b[0] !== v || b[2] !== k)
          d.value = /* @__PURE__ */ new Set(), i.value = "", N.value = "", V.value = "", b && b[0] !== v && Y();
        else if (i.value && !le(i.value) && (i.value = ""), N.value && !me(N.value) && (N.value = ""), V.value && !X.value && (V.value = ""), i.value || N.value || V.value) return;
        c.value = n.view === "speeches" && $n(n.detail, h.value) ? "mine" : "all";
      },
      { immediate: !0 }
    ), e.watch([() => _.value.map((v) => v.id).join("|"), c], () => {
      if (c.value === "mine") {
        a.value = new Set(_.value.map((b) => b.id));
        return;
      }
      const v = _.value[0]?.id, k = new Set([...a.value].filter((b) => _.value.some((G) => G.id === b)));
      !k.size && v && k.add(v), a.value = k;
    }, { immediate: !0 }), e.watch([() => n.anchor, () => n.anchorSeq], async () => {
      const v = n.anchor;
      if (!v || !C.value.has(v)) return;
      c.value === "mine" && !ge(v) && (c.value = "all");
      const k = _.value.find((re) => re.segmentIds.includes(v));
      k && !a.value.has(k.id) && (a.value = /* @__PURE__ */ new Set([...a.value, k.id])), await e.nextTick();
      const b = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(v) : v.replace(/["\\]/g, "\\$&");
      document.querySelector(`[data-seg="${b}"]`)?.scrollIntoView?.({ block: "center", behavior: "smooth" });
    }, { immediate: !0 });
    async function Ne() {
      if (!E.value) {
        E.value = !0, u.value = "";
        try {
          const v = await se("meeting.exportAudio", { id: m.value.id });
          v && p.success(t.t("已导出：{name}", { name: v.name }));
        } catch (v) {
          u.value = ie.errorMessage(v), p.error(ie.errorMessage(v));
        } finally {
          E.value = !1;
        }
      }
    }
    function ze(v) {
      i.value = "", N.value = "", V.value = v;
    }
    function Ye(v) {
      V.value = "", v && r("changed");
    }
    function Ve(v) {
      V.value = "", N.value = "", i.value = v, y.value = C.value.get(v)?.text || "";
    }
    function Oe(v) {
      i.value = "", V.value = "", N.value = v, g.value = "";
    }
    async function R(v) {
      const k = y.value.trim();
      if (!k || D.value) return;
      let b;
      const G = et(m.value, te(v)), re = k !== (C.value.get(v)?.text || "") && n.detail.my.isHost ? Qt(m.value, G, h.value) : null;
      if (re && G) {
        const ue = await Xt(n.detail.names[G]?.name || G, re, "text", m.value.status === "pending_review");
        if (ue === null) return;
        b = ue;
      }
      D.value = !0, u.value = "";
      try {
        await se("meeting.segment.edit", { id: m.value.id, segmentId: v, text: k, ...b === void 0 ? {} : { reconfirm: b } }), i.value = "", r("changed");
      } catch (ue) {
        u.value = ie.errorMessage(ue);
      } finally {
        D.value = !1;
      }
    }
    async function ae(v) {
      if (D.value) return;
      const k = q(v);
      let b = "";
      if (!k) {
        const G = await o.prompt({
          title: t.t("这段不是我说的"),
          message: t.t("这段不是你说的？会退回给主持人改发言人，处理前不算进你的确认。可以写一句说明（可不填）："),
          confirmLabel: t.t("退回主持人")
        });
        if (G === null) return;
        b = G.trim();
      }
      D.value = !0, u.value = "";
      try {
        await se("meeting.segment.dispute", { id: m.value.id, segmentId: v, ...k ? { withdraw: !0 } : { note: b } }), p.success(k ? t.t("已撤回") : t.t("已退回主持人处理")), r("changed");
      } catch (G) {
        u.value = ie.errorMessage(G);
      } finally {
        D.value = !1;
      }
    }
    async function B(v) {
      if (D.value) return;
      const k = et(m.value, te(v)), b = k && n.detail.names[k]?.name || "";
      if (await We(t.t("核实过了，这段就是 {name} 说的？{name} 需要重新确认本人发言。", { name: b }))) {
        D.value = !0, u.value = "";
        try {
          await se("meeting.segment.dispute.keep", { id: m.value.id, segmentId: v }), r("changed");
        } catch (G) {
          u.value = ie.errorMessage(G);
        } finally {
          D.value = !1;
        }
      }
    }
    async function Q(v) {
      const k = et(m.value, te(v));
      if (!k || D.value) return;
      const b = n.detail.names[k]?.name || "";
      if (await We(t.t("把这段退回给 {name} 重新确认？只有 {name} 需要重新确认。", { name: b }))) {
        D.value = !0, u.value = "";
        try {
          await se("meeting.review.return", { id: m.value.id, personId: k, note: g.value.trim() }), N.value = "", r("changed");
        } catch (G) {
          u.value = ie.errorMessage(G);
        } finally {
          D.value = !1;
        }
      }
    }
    return (v, k) => (e.openBlock(), e.createElementBlock("section", {
      class: e.normalizeClass(["mm-min", `is-${l.view}`]),
      "data-test": "mm-minutes",
      "data-view": l.view
    }, [
      e.createElementVNode("div", gi, [
        l.view === "speeches" && O.value > 0 ? (e.openBlock(), e.createElementBlock("div", fi, [
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: c.value === "mine" }),
            "aria-selected": c.value === "mine",
            "data-test": "mm-minutes-mine",
            onClick: k[0] || (k[0] = (b) => c.value = "mine")
          }, e.toDisplayString(v.$t("我的发言 {n}", { n: O.value })), 11, yi),
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: c.value === "all" }),
            "aria-selected": c.value === "all",
            "data-test": "mm-minutes-all",
            onClick: k[1] || (k[1] = (b) => c.value = "all")
          }, e.toDisplayString(v.$t("全部发言")), 11, Ei)
        ])) : e.createCommentVNode("v-if", !0),
        e.createElementVNode(
          "span",
          $i,
          e.toDisplayString(x.value),
          1
          /* TEXT */
        ),
        k[18] || (k[18] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createCommentVNode(" 发言确认：对照转写原文 + 按发言导出录音（原「转写原文」页签的功能） "),
        l.view === "speeches" && m.value.segments.length ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            z.value ? (e.openBlock(), e.createElementBlock("label", {
              key: 0,
              class: "mm-min__check",
              title: v.$t("改过的段下面显示转写时的原文")
            }, [
              e.withDirectives(e.createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": k[2] || (k[2] = (b) => A.value = b),
                  type: "checkbox",
                  "data-test": "mm-show-original"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [e.vModelCheckbox, A.value]
              ]),
              e.createTextVNode(
                e.toDisplayString(v.$t("对照转写原文（{n} 段改过）", { n: z.value })),
                1
                /* TEXT */
              )
            ], 8, Ni)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode(
              "label",
              {
                class: e.normalizeClass(["mm-min__check", { off: !W.value }])
              },
              [
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": k[3] || (k[3] = (b) => H.withText = b),
                  type: "checkbox",
                  disabled: !W.value,
                  "data-test": "mm-clip-with-text"
                }, null, 8, Vi), [
                  [e.vModelCheckbox, H.withText]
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
              class: e.normalizeClass(["ss-btn sm", { on: H.picking }]),
              disabled: !W.value,
              title: W.value ? "" : H.noAudioText,
              "data-test": "mm-clip-select-toggle",
              onClick: k[4] || (k[4] = (b) => H.togglePicking())
            }, [
              k[17] || (k[17] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-multiple-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(H.picking ? v.$t("退出选择") : v.$t("选择发言导出")),
                1
                /* TEXT */
              )
            ], 10, hi),
            W.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn sm",
              disabled: E.value,
              "data-test": "mm-minutes-export-audio",
              onClick: Ne
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(E.value ? "ri-loader-4-line spin" : "ri-download-2-line")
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
            ], 8, bi)) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0)
      ]),
      l.view === "speeches" && m.value.segments.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          W.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", _i, [
            k[19] || (k[19] = e.createElementVNode(
              "i",
              { class: "ri-information-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(H.noAudioText),
              1
              /* TEXT */
            )
          ])),
          H.picking ? (e.openBlock(), e.createElementBlock("div", Bi, [
            c.value === "all" ? e.withDirectives((e.openBlock(), e.createElementBlock("select", {
              key: 0,
              "onUpdate:modelValue": k[5] || (k[5] = (b) => H.speakerFilter = b),
              class: "mm-min__sel",
              "aria-label": v.$t("按发言人筛选"),
              "data-test": "mm-clip-speaker"
            }, [
              e.createElementVNode(
                "option",
                Si,
                e.toDisplayString(v.$t("全部发言人（{n} 段）", { n: H.transcript.length })),
                1
                /* TEXT */
              ),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(H.speakers, (b) => (e.openBlock(), e.createElementBlock("option", {
                  key: b.name,
                  value: b.name
                }, e.toDisplayString(v.$t("{name}（{n} 段）", { name: b.name, n: b.count })), 9, Di))),
                128
                /* KEYED_FRAGMENT */
              ))
            ], 8, wi)), [
              [e.vModelSelect, H.speakerFilter]
            ]) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm",
              disabled: !$.value.length,
              "data-test": "mm-clip-all",
              onClick: k[6] || (k[6] = (b) => H.selectAll($.value.map((G) => G.id)))
            }, e.toDisplayString(H.speakerFilter && c.value === "all" ? v.$t("全选 {name} 的 {n} 段", { name: H.speakerFilter, n: $.value.length }) : v.$t("全选 {n} 段", { n: $.value.length })), 9, Ci),
            e.createElementVNode(
              "span",
              Ti,
              e.toDisplayString(v.$t("已选 {n} 段 · 共 {t}", { n: H.selectedList.length, t: e.unref(Ue)(H.selectedSec) })),
              1
              /* TEXT */
            ),
            H.selectedList.length ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 1,
                type: "button",
                class: "ss-link",
                "data-test": "mm-clip-clear",
                onClick: k[7] || (k[7] = (b) => H.clearSelection())
              },
              e.toDisplayString(v.$t("清空选择")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0),
            k[20] || (k[20] = e.createElementVNode(
              "span",
              { class: "mm-grow" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !H.selectedList.length || !!H.busy || !W.value,
              "data-test": "mm-clip-export",
              onClick: k[8] || (k[8] = (b) => H.exportSelected())
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(H.busy === "many" ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(v.$t("导出所选 {n} 段", { n: H.selectedList.length })),
                1
                /* TEXT */
              )
            ], 8, Ii)
          ])) : e.createCommentVNode("v-if", !0),
          H.result ? (e.openBlock(), e.createElementBlock(
            "p",
            {
              key: 2,
              class: e.normalizeClass(["ss-note", H.result.note ? "warn" : "ok"]),
              "data-test": "mm-clip-result"
            },
            [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(H.result.note ? "ri-alert-line" : "ri-checkbox-circle-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(v.$t("已导出 {name}（{n} 段，时长 {t}）", { name: H.result.name, n: H.result.segments, t: e.unref(Ue)(H.result.durationSec) })),
                  1
                  /* TEXT */
                ),
                H.result.textName ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(v.$t("，文字：{name}", { name: H.result.textName })),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              H.result.note ? (e.openBlock(), e.createElementBlock(
                "small",
                Mi,
                e.toDisplayString(H.result.note),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ],
            2
            /* CLASS */
          )) : e.createCommentVNode("v-if", !0),
          H.error ? (e.openBlock(), e.createElementBlock("p", zi, [
            k[21] || (k[21] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(e.unref(Se)(H.error)),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      m.value.segments.length ? l.view === "topics" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 纪要内容：按议题（全部发言） "),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(_.value, (b) => (e.openBlock(), e.createElementBlock("div", {
              key: b.id,
              class: e.normalizeClass(["mm-topic", { open: be(b.id) }]),
              "data-test": `mm-topic-${b.id}`
            }, [
              e.createElementVNode("button", {
                type: "button",
                class: "mm-topic__head",
                "aria-expanded": be(b.id),
                onClick: (G) => De(b.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(be(b.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(b.id === "__rest" ? b.title : v.$t("议题{n} · {title}", { n: e.unref(dn)(b.origIndex), title: b.title })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("small", null, [
                  e.createTextVNode(
                    e.toDisplayString(v.$t("{n} 段", { n: b.segmentIds.length })),
                    1
                    /* TEXT */
                  ),
                  !be(b.id) && b.speakers.length ? (e.openBlock(), e.createElementBlock(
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
              ], 8, Li),
              be(b.id) ? (e.openBlock(), e.createElementBlock("div", Fi, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(b.segmentIds, (G) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: G },
                    [
                      C.value.get(G) ? (e.openBlock(), e.createElementBlock(
                        "div",
                        e.mergeProps({
                          key: 0,
                          ref_for: !0
                        }, fe(G)),
                        [
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(Be)(ce(G)).color })
                            },
                            e.toDisplayString(e.unref(Be)(ce(G)).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode("div", Oi, [
                            e.createElementVNode("div", Ui, [
                              e.createElementVNode(
                                "span",
                                Pi,
                                e.toDisplayString(ce(G)),
                                1
                                /* TEXT */
                              ),
                              J(G) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Ri,
                                e.toDisplayString(J(G)),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              W.value ? (e.openBlock(), e.createElementBlock("button", {
                                key: 1,
                                type: "button",
                                class: e.normalizeClass(["mm-play", { on: Ee.value === G }]),
                                title: Ee.value === G ? v.$t("暂停") : v.$t("播放这段原声"),
                                "data-test": `mm-seg-play-${G}`,
                                onClick: (re) => ve(G)
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(oe(G))
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createElementVNode(
                                  "time",
                                  null,
                                  e.toDisplayString(e.unref(Ue)(C.value.get(G).start)),
                                  1
                                  /* TEXT */
                                )
                              ], 10, qi)) : (e.openBlock(), e.createElementBlock(
                                "time",
                                Hi,
                                e.toDisplayString(e.unref(Ue)(C.value.get(G).start)),
                                1
                                /* TEXT */
                              )),
                              ge(G) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Ki,
                                e.toDisplayString(v.$t("本人")),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              C.value.get(G).originalText !== void 0 && C.value.get(G).originalText !== C.value.get(G).text ? (e.openBlock(), e.createElementBlock("span", {
                                key: 4,
                                class: "mm-mini",
                                title: v.$t("原文：{t}", { t: C.value.get(G).originalText || "" })
                              }, e.toDisplayString(v.$t("已修改")), 9, Wi)) : e.createCommentVNode("v-if", !0),
                              C.value.get(G).originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                                key: 5,
                                class: "mm-mini",
                                title: v.$t("识别时是 {l}", { l: C.value.get(G).originalSpeakerLabel })
                              }, e.toDisplayString(v.$t("已改发言人")), 9, Gi)) : e.createCommentVNode("v-if", !0),
                              C.value.get(G).disputed ? (e.openBlock(), e.createElementBlock("span", {
                                key: 6,
                                class: "mm-mini warn",
                                title: C.value.get(G).disputed.note || "",
                                "data-test": `mm-seg-disputed-${G}`
                              }, e.toDisplayString(v.$t("发言人说不是本人")), 9, xi)) : e.createCommentVNode("v-if", !0)
                            ]),
                            V.value === G && X.value ? (e.openBlock(), e.createBlock(vl, {
                              key: 0,
                              detail: l.detail,
                              "segment-id": G,
                              onDone: Ye
                            }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                            i.value === G && le(G) ? (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              { key: 1 },
                              [
                                e.withDirectives(e.createElementVNode("textarea", {
                                  "onUpdate:modelValue": k[9] || (k[9] = (re) => y.value = re),
                                  class: "mm-seg__edit",
                                  rows: "3",
                                  "data-test": `mm-seg-edit-${G}`
                                }, null, 8, Yi), [
                                  [e.vModelText, y.value]
                                ]),
                                e.createElementVNode("div", Ji, [
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "ss-btn sm primary",
                                    disabled: D.value || !y.value.trim(),
                                    "data-test": `mm-seg-save-${G}`,
                                    onClick: (re) => R(G)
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
                                      e.toDisplayString(v.$t("保存")),
                                      1
                                      /* TEXT */
                                    )
                                  ], 8, Qi),
                                  e.createElementVNode(
                                    "button",
                                    {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: k[10] || (k[10] = (re) => i.value = "")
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
                              Xi,
                              e.toDisplayString(C.value.get(G).text),
                              1
                              /* TEXT */
                            )),
                            N.value === G && me(G) ? (e.openBlock(), e.createElementBlock("div", Zi, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": k[11] || (k[11] = (re) => g.value = re),
                                type: "text",
                                placeholder: v.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                                "data-test": `mm-seg-return-note-${G}`
                              }, null, 8, ec), [
                                [e.vModelText, g.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm danger",
                                disabled: D.value,
                                "data-test": `mm-seg-return-ok-${G}`,
                                onClick: (re) => Q(G)
                              }, e.toDisplayString(v.$t("确认退回")), 9, tc),
                              e.createElementVNode(
                                "button",
                                {
                                  type: "button",
                                  class: "ss-link",
                                  onClick: k[12] || (k[12] = (re) => N.value = "")
                                },
                                e.toDisplayString(v.$t("取消")),
                                1
                                /* TEXT */
                              )
                            ])) : e.createCommentVNode("v-if", !0)
                          ]),
                          i.value !== G && N.value !== G && V.value !== G && pe(G) ? (e.openBlock(), e.createElementBlock("div", lc, [
                            de(G) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-keep-${G}`,
                              onClick: (re) => B(G)
                            }, [
                              k[22] || (k[22] = e.createElementVNode(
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
                            ], 8, nc)) : e.createCommentVNode("v-if", !0),
                            X.value ? (e.openBlock(), e.createElementBlock("button", {
                              key: 1,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-move-${G}`,
                              onClick: (re) => ze(G)
                            }, [
                              k[23] || (k[23] = e.createElementVNode(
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
                            ], 8, ac)) : e.createCommentVNode("v-if", !0),
                            le(G) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 2,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-modify-${G}`,
                              onClick: (re) => Ve(G)
                            }, [
                              k[24] || (k[24] = e.createElementVNode(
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
                            ], 8, oc)) : e.createCommentVNode("v-if", !0),
                            U(G) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 3,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-dispute-${G}`,
                              onClick: (re) => ae(G)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(q(G) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(q(G) ? v.$t("撤回「不是我」") : v.$t("这段不是我")),
                                1
                                /* TEXT */
                              )
                            ], 8, sc)) : e.createCommentVNode("v-if", !0),
                            me(G) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 4,
                              type: "button",
                              class: "mm-op danger",
                              "data-test": `mm-seg-return-${G}`,
                              onClick: (re) => Oe(G)
                            }, e.toDisplayString(v.$t("退回给发言人")), 9, rc)) : e.createCommentVNode("v-if", !0)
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
            ], 10, ji))),
            128
            /* KEYED_FRAGMENT */
          ))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : $.value.length ? (e.openBlock(), e.createElementBlock("div", cc, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList($.value, (b) => (e.openBlock(), e.createElementBlock(
            e.Fragment,
            {
              key: b.id
            },
            [
              c.value === "mine" && j(b.id).length ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-ctx",
                "data-test": `mm-ctx-${b.id}`
              }, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "mm-ctx__btn",
                  "aria-expanded": F(b.id),
                  "data-test": `mm-ctx-toggle-${b.id}`,
                  onClick: (G) => P(b.id)
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(F(b.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(F(b.id) ? v.$t("收起前情（{n} 条上文）", { n: j(b.id).length }) : v.$t("展开前情（{n} 条上文）", { n: j(b.id).length })),
                    1
                    /* TEXT */
                  )
                ], 8, mc),
                F(b.id) ? (e.openBlock(), e.createElementBlock("div", {
                  key: 0,
                  class: "mm-ctx__list",
                  "data-test": `mm-ctx-list-${b.id}`
                }, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(j(b.id), (G) => (e.openBlock(), e.createElementBlock("div", {
                      key: G.id,
                      class: "mm-ctx__item",
                      "data-test": `mm-ctx-seg-${G.id}`
                    }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: "mm-av xs",
                          style: e.normalizeStyle({ background: e.unref(Be)(ce(G.id)).color })
                        },
                        e.toDisplayString(e.unref(Be)(ce(G.id)).text),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode("div", vc, [
                        e.createElementVNode("div", kc, [
                          e.createElementVNode(
                            "span",
                            gc,
                            e.toDisplayString(ce(G.id)),
                            1
                            /* TEXT */
                          ),
                          W.value ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: e.normalizeClass(["mm-play", { on: Ee.value === G.id }]),
                            title: Ee.value === G.id ? v.$t("暂停") : v.$t("播放这段原声"),
                            "data-test": `mm-ctx-play-${G.id}`,
                            onClick: (re) => ve(G.id)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(oe(G.id))
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createElementVNode(
                              "time",
                              null,
                              e.toDisplayString(e.unref(Ue)(G.start)),
                              1
                              /* TEXT */
                            )
                          ], 10, fc)) : (e.openBlock(), e.createElementBlock(
                            "time",
                            yc,
                            e.toDisplayString(e.unref(Ue)(G.start)),
                            1
                            /* TEXT */
                          ))
                        ]),
                        e.createElementVNode(
                          "p",
                          Ec,
                          e.toDisplayString(G.text),
                          1
                          /* TEXT */
                        )
                      ])
                    ], 8, pc))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 8, uc)) : e.createCommentVNode("v-if", !0)
              ], 8, dc)) : e.createCommentVNode("v-if", !0),
              e.createElementVNode(
                "div",
                e.mergeProps({ ref_for: !0 }, fe(b.id)),
                [
                  H.picking ? (e.openBlock(), e.createElementBlock("input", {
                    key: 0,
                    type: "checkbox",
                    class: "mm-seg__pick",
                    checked: H.picked.has(b.id),
                    "aria-label": v.$t("选择这段发言"),
                    "data-test": `mm-clip-pick-${b.id}`,
                    onChange: (G) => H.togglePick(b.id)
                  }, null, 40, $c)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode(
                    "span",
                    {
                      class: "mm-av",
                      style: e.normalizeStyle({ background: e.unref(Be)(ce(b.id)).color })
                    },
                    e.toDisplayString(e.unref(Be)(ce(b.id)).text),
                    5
                    /* TEXT, STYLE */
                  ),
                  e.createElementVNode("div", Nc, [
                    e.createElementVNode("div", Vc, [
                      e.createElementVNode(
                        "span",
                        hc,
                        e.toDisplayString(ce(b.id)),
                        1
                        /* TEXT */
                      ),
                      J(b.id) ? (e.openBlock(), e.createElementBlock(
                        "span",
                        bc,
                        e.toDisplayString(J(b.id)),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      W.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 1,
                        type: "button",
                        class: e.normalizeClass(["mm-play", { on: Ee.value === b.id }]),
                        title: Ee.value === b.id ? v.$t("暂停") : v.$t("播放这段原声"),
                        "data-test": `mm-seg-play-${b.id}`,
                        onClick: (G) => ve(b.id)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(oe(b.id))
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createElementVNode(
                          "time",
                          null,
                          e.toDisplayString(e.unref(Ue)(b.start)),
                          1
                          /* TEXT */
                        )
                      ], 10, _c)) : (e.openBlock(), e.createElementBlock(
                        "time",
                        Bc,
                        e.toDisplayString(e.unref(Ue)(b.start)),
                        1
                        /* TEXT */
                      )),
                      ge(b.id) ? (e.openBlock(), e.createElementBlock(
                        "span",
                        wc,
                        e.toDisplayString(v.$t("本人")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      b.originalText !== void 0 && b.originalText !== b.text ? (e.openBlock(), e.createElementBlock("span", {
                        key: 4,
                        class: "mm-mini",
                        title: v.$t("原文：{t}", { t: b.originalText || "" })
                      }, e.toDisplayString(v.$t("已修改")), 9, Sc)) : e.createCommentVNode("v-if", !0),
                      b.originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                        key: 5,
                        class: "mm-mini",
                        title: v.$t("识别时是 {l}", { l: b.originalSpeakerLabel })
                      }, e.toDisplayString(v.$t("已改发言人")), 9, Dc)) : e.createCommentVNode("v-if", !0),
                      b.disputed ? (e.openBlock(), e.createElementBlock("span", {
                        key: 6,
                        class: "mm-mini warn",
                        title: b.disputed.note || "",
                        "data-test": `mm-seg-disputed-${b.id}`
                      }, e.toDisplayString(v.$t("发言人说不是本人")), 9, Cc)) : e.createCommentVNode("v-if", !0),
                      W.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 7,
                        type: "button",
                        class: "mm-clipone",
                        disabled: !!H.busy,
                        title: v.$t("导出这段时间的录音（{a} - {b}）", { a: e.unref(Ue)(b.start), b: e.unref(Ue)(b.end) }),
                        "data-test": `mm-clip-one-${b.id}`,
                        onClick: (G) => H.exportOne(b.id)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(H.busy === b.id ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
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
                      ], 8, Tc)) : e.createCommentVNode("v-if", !0)
                    ]),
                    V.value === b.id && X.value ? (e.openBlock(), e.createBlock(vl, {
                      key: 0,
                      detail: l.detail,
                      "segment-id": b.id,
                      onDone: Ye
                    }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                    i.value === b.id && le(b.id) ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.withDirectives(e.createElementVNode("textarea", {
                          "onUpdate:modelValue": k[13] || (k[13] = (G) => y.value = G),
                          class: "mm-seg__edit",
                          rows: "3",
                          "data-test": `mm-seg-edit-${b.id}`
                        }, null, 8, Ic), [
                          [e.vModelText, y.value]
                        ]),
                        e.createElementVNode("div", Mc, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: D.value || !y.value.trim(),
                            "data-test": `mm-seg-save-${b.id}`,
                            onClick: (G) => R(b.id)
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
                              e.toDisplayString(v.$t("保存")),
                              1
                              /* TEXT */
                            )
                          ], 8, zc),
                          e.createElementVNode(
                            "button",
                            {
                              type: "button",
                              class: "ss-link",
                              onClick: k[14] || (k[14] = (G) => i.value = "")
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
                      Ac,
                      e.toDisplayString(b.text),
                      1
                      /* TEXT */
                    )),
                    A.value && b.originalText !== void 0 && b.originalText !== b.text ? (e.openBlock(), e.createElementBlock("p", {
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
                    ], 8, jc)) : e.createCommentVNode("v-if", !0),
                    N.value === b.id && me(b.id) ? (e.openBlock(), e.createElementBlock("div", Lc, [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": k[15] || (k[15] = (G) => g.value = G),
                        type: "text",
                        placeholder: v.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                        "data-test": `mm-seg-return-note-${b.id}`
                      }, null, 8, Fc), [
                        [e.vModelText, g.value]
                      ]),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-btn sm danger",
                        disabled: D.value,
                        "data-test": `mm-seg-return-ok-${b.id}`,
                        onClick: (G) => Q(b.id)
                      }, e.toDisplayString(v.$t("确认退回")), 9, Oc),
                      e.createElementVNode(
                        "button",
                        {
                          type: "button",
                          class: "ss-link",
                          onClick: k[16] || (k[16] = (G) => N.value = "")
                        },
                        e.toDisplayString(v.$t("取消")),
                        1
                        /* TEXT */
                      )
                    ])) : e.createCommentVNode("v-if", !0)
                  ]),
                  i.value !== b.id && N.value !== b.id && V.value !== b.id && pe(b.id) ? (e.openBlock(), e.createElementBlock("div", Uc, [
                    de(b.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-keep-${b.id}`,
                      onClick: (G) => B(b.id)
                    }, [
                      k[25] || (k[25] = e.createElementVNode(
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
                    ], 8, Pc)) : e.createCommentVNode("v-if", !0),
                    X.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-move-${b.id}`,
                      onClick: (G) => ze(b.id)
                    }, [
                      k[26] || (k[26] = e.createElementVNode(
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
                    ], 8, Rc)) : e.createCommentVNode("v-if", !0),
                    le(b.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 2,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-modify-${b.id}`,
                      onClick: (G) => Ve(b.id)
                    }, [
                      k[27] || (k[27] = e.createElementVNode(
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
                    ], 8, qc)) : e.createCommentVNode("v-if", !0),
                    U(b.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 3,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-dispute-${b.id}`,
                      onClick: (G) => ae(b.id)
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
                    ], 8, Hc)) : e.createCommentVNode("v-if", !0),
                    me(b.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 4,
                      type: "button",
                      class: "mm-op danger",
                      "data-test": `mm-seg-return-${b.id}`,
                      onClick: (G) => Oe(b.id)
                    }, e.toDisplayString(v.$t("退回给发言人")), 9, Kc)) : e.createCommentVNode("v-if", !0)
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
            ic,
            e.toDisplayString(v.$t("{name} 没有发言", { name: H.speakerFilter })),
            1
            /* TEXT */
          )
        ],
        2112
        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        Ai,
        e.toDisplayString(v.$t("还没有纪要内容：上传会议文件、处理完成后在这里按议题整理")),
        1
        /* TEXT */
      )),
      u.value ? (e.openBlock(), e.createElementBlock("p", Wc, [
        k[28] || (k[28] = e.createElementVNode(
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
    ], 10, ki));
  }
}), yl = /* @__PURE__ */ ke(Gc, [["__scopeId", "data-v-53833adf"]]), Ot = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/markdown.ts"];
if (!Ot) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/markdown.ts");
Ot.default;
const el = /* @__PURE__ */ new Map(), El = /* @__PURE__ */ new Map();
function kt(l, s) {
  return JSON.stringify([l, s]);
}
function xc(l) {
  return el.get(l);
}
function Yc(l, s) {
  el.set(l, s);
}
function Pt(l) {
  el.delete(l);
}
function Jc(l) {
  let s = El.get(l);
  return s || (s = [], El.set(l, s)), s;
}
const Qc = ["data-layout"], Xc = {
  key: 0,
  class: "mm-pchat__log"
}, Zc = { class: "mm-pchat__loghead" }, ed = {
  key: 0,
  class: "mm-pchat__msg assistant intro",
  "data-test": "mm-plan-chat-intro"
}, td = ["data-test"], ld = { key: 0 }, nd = {
  key: 1,
  class: "mm-pchat__changes"
}, ad = {
  key: 2,
  class: "mm-pchat__skipped"
}, od = {
  key: 3,
  class: "mm-pchat__ask",
  "data-test": "mm-plan-chat-ask"
}, sd = {
  key: 4,
  class: "mm-pchat__ops"
}, rd = {
  key: 0,
  class: "mm-pchat__undone",
  "data-test": "mm-plan-chat-undone"
}, id = ["onClick"], cd = {
  key: 1,
  class: "mm-pchat__msg assistant typing",
  "data-test": "mm-plan-chat-busy"
}, dd = { class: "mm-pchat__hint" }, md = { class: "mm-pchat__chips" }, ud = ["onClick"], pd = ["placeholder", "aria-label", "disabled"], vd = ["disabled"], kd = {
  key: 2,
  class: "mm-pchat__chips"
}, gd = ["disabled", "onClick"], fd = /* @__PURE__ */ e.defineComponent({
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
    const n = l, r = e.computed(() => n.layout === "panel"), p = s, o = e.ref(Jc(n.meetingId)), c = e.ref(""), a = e.ref(!1), d = e.ref(!1), i = e.ref(null);
    let y = !0;
    e.onMounted(() => E()), e.onBeforeUnmount(() => {
      y = !1;
    });
    const N = e.computed(() => {
      const T = o.value.map((w, O) => ({ m: w, k: O }));
      return r.value || d.value ? T : T.slice(-2);
    }), g = e.ref(null);
    e.watch(r, () => {
      const T = !!g.value && document.activeElement === g.value;
      e.nextTick(() => {
        T && g.value?.focus();
      }), E();
    });
    const V = e.computed(() => {
      for (let T = o.value.length - 1; T >= 0; T--) if (o.value[T].applied && !o.value[T].undone) return T;
      return -1;
    }), D = e.computed(() => {
      const T = [t.t("所有任务的完成时间推迟一周")];
      return n.items.length && T.push(t.t("把第 1 项改到下周五完成")), n.items.length >= 2 && T.push(t.t("第 2 项的交付标准写具体一些")), T;
    });
    function E() {
      e.nextTick(() => {
        const T = i.value;
        T && (T.scrollTop = T.scrollHeight);
      });
    }
    function u() {
      d.value = !d.value, E();
    }
    function m(T) {
      T.key !== "Enter" || T.shiftKey || T.isComposing || T.keyCode === 229 || (T.preventDefault(), C(c.value));
    }
    function h(T) {
      return T.slice(-6).map((w) => ({
        role: w.role,
        text: [w.text, ...w.changes || [], ...w.skipped || [], w.ask || "", w.undone ? t.t("（这次修改后来被撤销了）") : ""].filter(Boolean).join(`
`)
      }));
    }
    async function C(T) {
      const w = String(T || "").trim();
      if (!w || a.value) return;
      const O = o.value, I = h(O), _ = kt(n.items, n.summary);
      O.push({ role: "user", text: w }), c.value = "", a.value = !0, E();
      let f;
      try {
        const $ = await se("meeting.plan.revise", { id: n.meetingId, instruction: w, items: n.items, summary: n.summary, history: I });
        $.ok && $.changes.length && !y ? f = { role: "assistant", text: t.t("回复到达时你已经离开了这一页，这次的结果没有套用，请再说一遍。") } : $.ok && $.changes.length && kt(n.items, n.summary) !== _ ? f = { role: "assistant", text: t.t("等回复的时候任务清单又改过了，这次的结果没有套用，请再说一遍。") } : $.ok && $.changes.length ? (p("apply", { items: $.items, summary: $.summary, changedIds: $.changedIds || [] }), f = { role: "assistant", text: t.t("已改好，填进了任务清单（还没保存）："), changes: $.changes, skipped: $.skipped, ...$.ask ? { ask: $.ask } : {}, applied: !0 }) : $.ok && $.skipped.length ? f = { role: "assistant", text: t.t("没有改动，这些没照办："), skipped: $.skipped, ...$.ask ? { ask: $.ask } : {} } : $.ok && $.ask ? f = { role: "assistant", text: "", ask: $.ask } : f = { role: "assistant", text: $.reply || t.t("这句话没改到任何内容") };
      } catch ($) {
        f = { role: "assistant", text: ie.errorMessage($) };
      }
      O.push(f), a.value = !1, E();
    }
    function M(T) {
      p("undo"), T.undone = !0;
    }
    return (T, w) => (e.openBlock(), e.createElementBlock("section", {
      class: e.normalizeClass(["mm-pchat", [`mm-pchat--${l.layout}`, { expanded: d.value }]]),
      "data-layout": l.layout,
      "data-test": "mm-plan-chat"
    }, [
      r.value || o.value.length || a.value ? (e.openBlock(), e.createElementBlock("div", Xc, [
        e.createElementVNode("div", Zc, [
          w[2] || (w[2] = e.createElementVNode(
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
            e.toDisplayString(T.$t("和 AI 对话改任务")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(T.$t("改动先填进任务清单，不会自动保存")),
            1
            /* TEXT */
          ),
          w[3] || (w[3] = e.createElementVNode(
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
            e.toDisplayString(d.value ? T.$t("收起") : T.$t("看全部 {n} 条", { n: o.value.length })),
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
            r.value ? (e.openBlock(), e.createElementBlock("div", ed, [
              e.createElementVNode(
                "p",
                null,
                e.toDisplayString(T.$t("可以直接说：「把第 2 项推迟一周」「第 1 项交给张晶晶」「加一项：质控部本周内出处罚公告」「删掉第 3 项」，拆分、合并、调顺序也行。改好后旁边的任务清单会跟着变并高亮，确认无误再保存或确认下发。")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(N.value, (O) => (e.openBlock(), e.createElementBlock("div", {
                key: O.k,
                class: e.normalizeClass(["mm-pchat__msg", [O.m.role, { undone: O.m.undone }]]),
                "data-test": `mm-plan-chat-msg-${O.k}`
              }, [
                O.m.text ? (e.openBlock(), e.createElementBlock(
                  "p",
                  ld,
                  e.toDisplayString(O.m.text),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                O.m.changes?.length ? (e.openBlock(), e.createElementBlock("ul", nd, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(O.m.changes, (I, _) => (e.openBlock(), e.createElementBlock(
                      "li",
                      { key: _ },
                      e.toDisplayString(I),
                      1
                      /* TEXT */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])) : e.createCommentVNode("v-if", !0),
                O.m.skipped?.length ? (e.openBlock(), e.createElementBlock("ul", ad, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(O.m.skipped, (I, _) => (e.openBlock(), e.createElementBlock(
                      "li",
                      { key: _ },
                      e.toDisplayString(I),
                      1
                      /* TEXT */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])) : e.createCommentVNode("v-if", !0),
                O.m.ask ? (e.openBlock(), e.createElementBlock(
                  "p",
                  od,
                  e.toDisplayString(O.m.ask),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                O.m.applied ? (e.openBlock(), e.createElementBlock("div", sd, [
                  O.m.undone ? (e.openBlock(), e.createElementBlock("span", rd, [
                    w[4] || (w[4] = e.createElementVNode(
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
                      e.toDisplayString(T.$t("已撤销")),
                      1
                      /* TEXT */
                    )
                  ])) : O.k === V.value && l.canUndo ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-link",
                    "data-test": "mm-plan-chat-undo",
                    onClick: (I) => M(O.m)
                  }, [
                    w[5] || (w[5] = e.createElementVNode(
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
                      e.toDisplayString(T.$t("撤销这次修改")),
                      1
                      /* TEXT */
                    )
                  ], 8, id)) : e.createCommentVNode("v-if", !0)
                ])) : e.createCommentVNode("v-if", !0)
              ], 10, td))),
              128
              /* KEYED_FRAGMENT */
            )),
            a.value ? (e.openBlock(), e.createElementBlock("div", cd, [
              w[6] || (w[6] = e.createElementVNode(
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
                e.toDisplayString(T.$t("正在改…")),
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
          e.createElementVNode("p", dd, [
            w[7] || (w[7] = e.createElementVNode(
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
              e.toDisplayString(T.$t("和 AI 对话改任务：改时间、换人、加一项、删一项、拆分、合并、调顺序，直接说就行。改好后填进任务清单，不会自动保存。")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", md, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(D.value, (O) => (e.openBlock(), e.createElementBlock("button", {
                key: O,
                type: "button",
                class: "mm-pchat__chip",
                onClick: (I) => C(O)
              }, e.toDisplayString(O), 9, ud))),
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
          onSubmit: w[1] || (w[1] = e.withModifiers((O) => C(c.value), ["prevent"]))
        },
        [
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": w[0] || (w[0] = (O) => c.value = O),
            rows: "1",
            placeholder: T.$t("说一句话改任务，例如：把第 2 项推迟一周，交给张晶晶"),
            "aria-label": T.$t("和 AI 对话改任务"),
            disabled: a.value,
            ref_key: "inputEl",
            ref: g,
            "data-test": "mm-plan-chat-input",
            onKeydown: m
          }, null, 40, pd), [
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
              e.toDisplayString(T.$t("发送")),
              1
              /* TEXT */
            )
          ], 8, vd)
        ],
        32
        /* NEED_HYDRATION */
      ),
      e.createCommentVNode(" 面板排版：快捷说法一直放在输入框下面 "),
      r.value ? (e.openBlock(), e.createElementBlock("div", kd, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(D.value, (O) => (e.openBlock(), e.createElementBlock("button", {
            key: O,
            type: "button",
            class: "mm-pchat__chip",
            disabled: a.value,
            onClick: (I) => C(O)
          }, e.toDisplayString(O), 9, gd))),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : e.createCommentVNode("v-if", !0)
    ], 10, Qc));
  }
}), yd = /* @__PURE__ */ ke(fd, [["__scopeId", "data-v-4f2ddcc5"]]), Ed = {
  class: "mm-plan",
  "data-test": "mm-plan"
}, $d = {
  key: 0,
  class: "mm-plan__empty"
}, Nd = { class: "mm-plan__head" }, Vd = { class: "ss-muted" }, hd = {
  key: 0,
  class: "ss-chip ok"
}, bd = {
  key: 0,
  class: "mm-plan__owner",
  "data-test": "mm-plan-owner"
}, _d = ["disabled"], Bd = {
  key: 1,
  class: "ss-note"
}, wd = {
  key: 2,
  class: "ss-note"
}, Sd = { class: "mm-plan__sumhead" }, Dd = ["innerHTML"], Cd = {
  key: 2,
  class: "ss-muted"
}, Td = { class: "mm-plan__sumhead" }, Id = { class: "ss-muted" }, Md = ["aria-label"], zd = ["aria-selected"], Ad = { class: "n" }, jd = ["aria-selected", "data-test", "onClick"], Ld = { class: "n" }, Fd = ["title"], Od = {
  key: 1,
  class: "mm-plan__none"
}, Ud = ["data-test"], Pd = { class: "mm-plan__dhead" }, Rd = {
  class: "mm-plan__dico",
  "aria-hidden": "true"
}, qd = { class: "ss-muted" }, Hd = {
  key: 0,
  class: "mm-plan__dlead"
}, Kd = ["data-test", "onClick"], Wd = { class: "ss-table-wrap" }, Gd = {
  key: 0,
  class: "c-ops"
}, xd = { key: 0 }, Yd = ["data-test"], Jd = { class: "num" }, Qd = { class: "wrap c-title" }, Xd = ["onUpdate:modelValue", "placeholder"], Zd = {
  key: 1,
  class: "mm-plan__title"
}, em = {
  key: 2,
  class: "mm-plan__from"
}, tm = { class: "mm-plan__to" }, lm = {
  key: 0,
  class: "mm-plan__warn"
}, nm = { key: 0 }, am = ["title"], om = { key: 2 }, sm = { class: "c-due" }, rm = ["onUpdate:modelValue", "aria-label", "data-test"], im = {
  key: 2,
  class: "mm-plan__warn"
}, cm = { class: "wrap c-std" }, dm = ["onUpdate:modelValue", "placeholder"], mm = { key: 1 }, um = {
  key: 0,
  class: "mm-plan__ops"
}, pm = ["onUpdate:modelValue", "aria-label", "title"], vm = { value: "" }, km = ["value"], gm = ["title", "onClick"], fm = {
  key: 0,
  class: "ss-note warn mm-plan__stale",
  "data-test": "mm-plan-stale"
}, ym = {
  key: 1,
  class: "mm-plan__problems"
}, Em = {
  key: 2,
  class: "ss-note danger mm-plan__err"
}, $m = { class: "ss-actions" }, Nm = {
  key: 0,
  class: "mm-plan__unsaved",
  "data-test": "mm-plan-unsaved"
}, Vm = ["disabled"], hm = ["disabled"], bm = ["disabled"], _m = {
  key: 2,
  class: "ss-note danger"
}, Bm = 880, wm = 1e3, Rt = 180, Sm = /* @__PURE__ */ e.defineComponent({
  __name: "PlanPanel",
  props: {
    detail: {},
    stickyTop: { default: 0 }
  },
  emits: ["changed", "split"],
  setup(l, { emit: s }) {
    const n = l, r = s, p = we.useNotificationStore(), o = e.ref({ depts: [], people: [] }), c = e.ref([]), a = e.ref(""), d = e.ref(!1), i = e.ref(!1), y = e.ref(!1), N = e.ref([]), g = e.ref(""), V = e.ref(""), D = Dt(Date.now()), E = e.computed(() => n.detail.meeting), u = e.computed(() => E.value.plan), m = e.computed(() => E.value.status === "plan_confirm" && n.detail.my.isPlanOwner), h = e.computed(() => n.detail.my.isHost && E.value.status === "pending_owner");
    function C(k) {
      return n.detail.names[k]?.name || o.value.people.find((b) => b.id === k)?.name || k;
    }
    function M(k) {
      return o.value.depts.find((b) => b.id === k)?.name || k || "-";
    }
    function T(k) {
      const b = n.detail.deptLeaders;
      if (b && k in b) {
        const ue = b[k];
        return ue ? { name: ue.name, remembered: !!ue.remembered } : null;
      }
      const G = o.value.depts.find((ue) => ue.id === k)?.leaderIds?.[0], re = G ? o.value.people.find((ue) => ue.id === G) : void 0;
      return re && !re.left ? { name: re.name, remembered: !1 } : null;
    }
    function w(k) {
      return T(k)?.name || "";
    }
    function O(k) {
      return k ? o.value.people.filter((b) => b.deptId === k && !b.left).map((b) => b.id) : [];
    }
    function I(k) {
      return k.assigneeId ? C(k.assigneeId) : w(k.deptId);
    }
    function _(k, b) {
      b ? k.assigneeId = b : delete k.assigneeId, d.value = !0;
    }
    function f(k) {
      return k ? E.value.decisions.findIndex((b) => b.id === k) + 1 : 0;
    }
    const $ = e.ref([]), z = e.ref(!1), A = e.computed(() => kt(u.value?.items || [], u.value?.summary || ""));
    let ee = "", X = 0;
    function Z() {
      c.value = (u.value?.items || []).map((k) => ({ ...k })), a.value = u.value?.summary || "", d.value = !1, i.value = !1, y.value = !1, $.value = [], z.value = !1, ee = A.value, Pt(E.value.id);
    }
    function L() {
      const k = xc(E.value.id);
      Z(), !(!k || !m.value) && (c.value = k.items.map((b) => ({ ...b })), a.value = k.summary, $.value = k.revs, ee = k.base, d.value = !0, z.value = k.base !== A.value);
    }
    L(), e.watch(A, (k) => {
      if (!d.value) {
        Z();
        return;
      }
      if (Date.now() < X) {
        X = 0, ee = k;
        return;
      }
      k !== ee && (z.value = !0);
    }), e.watch(m, (k) => {
      k || Z();
    }), e.watch([c, a, d], () => {
      d.value && m.value && Yc(E.value.id, { base: ee, items: c.value.map((k) => ({ ...k })), summary: a.value, revs: $.value });
    }, { deep: !0 });
    const ne = e.computed(() => {
      const k = u.value;
      return k ? k.ownerIds?.length ? k.ownerIds : k.ownerId ? [k.ownerId] : [] : [];
    }), W = e.computed(() => ne.value.map((k) => C(k)).filter(Boolean).join(t.t("、"))), H = e.computed(() => N.value.length === ne.value.length && N.value.every((k) => ne.value.includes(k)));
    e.watch(() => ne.value.join(","), () => {
      N.value = [...ne.value];
    }, { immediate: !0 });
    const x = e.computed(() => {
      const k = [];
      return c.value.length || k.push(t.t("至少保留一项任务")), c.value.forEach((b, G) => {
        const re = G + 1;
        b.deptId || k.push(t.t("第 {n} 项没有选责任部门", { n: re })), b.title.trim() || k.push(t.t("第 {n} 项没有填执行事项", { n: re })), /^\d{4}-\d{2}-\d{2}$/.test(b.due || "") || k.push(t.t("第 {n} 项没有设完成时间", { n: re })), b.deptId && !b.assigneeId && o.value.depts.length && !w(b.deptId) && k.push(t.t("第 {n} 项的部门没有负责人，请在「下发给」里选人", { n: re }));
      }), k;
    }), te = e.ref(/* @__PURE__ */ new Set()), ce = e.ref(!1);
    let J;
    const S = e.getCurrentInstance();
    function U(k, b) {
      te.value = new Set(k), ce.value = b, Ve.value && c.value.some((G) => te.value.has(G.id) && (G.deptId || "-") !== Ve.value) && (Ve.value = ""), J && clearTimeout(J), J = setTimeout(() => {
        te.value = /* @__PURE__ */ new Set(), ce.value = !1;
      }, 4e3), e.nextTick(() => {
        const re = S?.proxy?.$el?.querySelector?.(k.length ? "tr.flash" : ".mm-plan__summary.flash");
        re && q(re);
      });
    }
    function q(k) {
      if (!Y) {
        k.scrollIntoView?.({ block: "nearest" });
        return;
      }
      const b = k.getBoundingClientRect(), G = Y.getBoundingClientRect(), re = G.top + n.stickyTop + 12, ue = Math.min(G.bottom, window.innerHeight) - (F.value?.getBoundingClientRect().height ?? 0) - 12;
      b.top < re ? Y.scrollBy?.({ top: b.top - re, behavior: "smooth" }) : b.bottom > ue && Y.scrollBy?.({ top: b.bottom - ue, behavior: "smooth" });
    }
    function de(k) {
      const b = new Map(c.value.map((he) => [he.id, JSON.stringify(he)])), G = { items: c.value.map((he) => ({ ...he })), summary: a.value, dirty: d.value, afterKey: "" }, re = k.summary !== a.value;
      c.value = k.items.map((he) => ({ ...he })), a.value = k.summary, G.afterKey = kt(c.value, a.value), $.value.push(G), d.value = !0, y.value = !1, V.value = "";
      const ue = new Set(k.changedIds || []);
      for (const he of c.value) b.get(he.id) !== JSON.stringify(he) && ue.add(he.id);
      U([...ue], re);
    }
    const pe = e.computed(() => {
      const k = $.value[$.value.length - 1];
      return !!k && kt(c.value, a.value) === k.afterKey;
    });
    function ge() {
      if (!pe.value) return;
      const k = $.value.pop(), b = new Map(c.value.map((re) => [re.id, JSON.stringify(re)])), G = k.summary !== a.value;
      c.value = k.items.map((re) => ({ ...re })), a.value = k.summary, d.value = k.dirty, y.value = !1, V.value = "", d.value || Pt(E.value.id), U(c.value.filter((re) => b.get(re.id) !== JSON.stringify(re)).map((re) => re.id), G);
    }
    e.onBeforeUnmount(() => {
      J && clearTimeout(J);
    });
    const j = e.ref(null), F = e.ref(null), P = e.ref(null), le = e.ref(null), me = e.ref(0), fe = e.ref(0), be = e.ref(0), De = e.ref(0), Ee = e.ref(0), $e = e.computed(() => m.value && me.value >= Bm), Te = e.computed(() => m.value && fe.value > 0 && fe.value < wm);
    let _e = -1;
    const Me = e.computed(() => $e.value ? { "--mm-plan-side-top": `${be.value}px`, "--mm-plan-side-h": `${De.value}px`, "--mm-plan-work-min": `${Ee.value}px` } : void 0);
    e.watch($e, (k) => {
      r("split", k), k && (_e = -1);
    }, { immediate: !0 });
    let K = null, Y = null, oe = null;
    function ve() {
      const k = j.value;
      if (!k || !$e.value) return;
      const b = Y ? Y.getBoundingClientRect().top : 0, G = Math.min(Y ? Y.getBoundingClientRect().bottom : window.innerHeight, window.innerHeight) - 14, re = Math.round(n.stickyTop) + 10, ue = Math.max(k.getBoundingClientRect().top, b + re);
      be.value = re, De.value = Math.max(Rt, Math.floor(Math.min(G, Math.max(k.getBoundingClientRect().bottom, ue + Rt)) - ue)), Ee.value = Math.max(Rt, Math.floor(G - (b + re)));
    }
    function Ne() {
      const k = j.value;
      if (!k || !Y || !$e.value || _e >= 0 && Math.abs(Y.scrollTop - _e) > 1) return;
      const b = k.getBoundingClientRect().top - (Y.getBoundingClientRect().top + be.value);
      Math.abs(b) > 1 && (Y.scrollTop += b), _e = Y.scrollTop, ve();
    }
    function ze() {
      const k = S?.proxy?.$el;
      me.value = k?.clientWidth || 0, fe.value = le.value?.clientWidth || 0, ve();
    }
    e.onMounted(() => {
      const k = S?.proxy?.$el;
      k && (Y = Tt(k), !(typeof ResizeObserver > "u") && (K = new ResizeObserver(() => ze()), K.observe(k), Y && K.observe(Y), oe = Y ? Tt(Y) : null, Y?.addEventListener("scroll", ve, { passive: !0 }), oe?.addEventListener("scroll", ve, { passive: !0 }), window.addEventListener("resize", ze), ze(), e.nextTick(Ne)));
    }), e.watch([$e, u, m, () => n.stickyTop], () => {
      e.nextTick(() => {
        le.value && K && K.observe(le.value), ze(), e.nextTick(Ne);
      });
    }, { flush: "post" }), e.onBeforeUnmount(() => {
      K?.disconnect(), K = null, Y?.removeEventListener("scroll", ve), oe?.removeEventListener("scroll", ve), window.removeEventListener("resize", ze);
    });
    function Ye(k = "") {
      c.value.push({ id: `new-${Date.now().toString(36)}-${c.value.length}`, deptId: k, title: "", standard: "", due: "" }), d.value = !0;
    }
    const Ve = e.ref(""), Oe = e.computed(() => {
      const k = /* @__PURE__ */ new Map();
      c.value.forEach((G, re) => {
        const ue = G.deptId || "";
        let he = k.get(ue);
        if (!he) {
          const Je = ue ? T(ue) : null;
          he = {
            key: ue,
            name: ue ? M(ue) : t.t("未选部门"),
            lead: Je ? Je.remembered ? t.t("默认下发：{name}（上次选的）", { name: Je.name }) : t.t("默认下发：{name}", { name: Je.name }) : t.t("没有默认下发人，请逐项选人"),
            warn: !1,
            rows: []
          }, k.set(ue, he);
        }
        he.rows.push({ x: G, i: re }), (!G.deptId || !G.title.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(G.due || "") || !G.assigneeId && o.value.depts.length && !w(G.deptId)) && (he.warn = !0);
      });
      const b = [...k.values()];
      return [...b.filter((G) => G.key), ...b.filter((G) => !G.key)];
    }), R = e.computed(() => Ve.value ? Oe.value.filter((k) => (k.key || "-") === Ve.value) : Oe.value);
    e.watch(Oe, (k) => {
      Ve.value && !k.some((b) => (b.key || "-") === Ve.value) && (Ve.value = "");
    });
    function ae(k) {
      c.value.splice(k, 1), d.value = !0;
    }
    async function B() {
      if (!(!N.value.length || g.value)) {
        g.value = "owner", V.value = "";
        try {
          const k = [...N.value];
          await se("meeting.plan.owner", { id: E.value.id, ownerIds: k }), p.success(t.t("已指定 {name} 为任务负责人，已通知确认方案", { name: k.map((b) => C(b)).join(t.t("、")) })), r("changed");
        } catch (k) {
          V.value = ie.errorMessage(k);
        } finally {
          g.value = "";
        }
      }
    }
    async function Q(k = !1) {
      if (y.value = !0, x.value.length)
        return V.value = t.t("还有没填完的任务，先补齐再保存"), !1;
      g.value = "save", V.value = "";
      try {
        return await se("meeting.plan.save", { id: E.value.id, items: c.value.map((b) => ({ ...b, title: b.title.trim(), standard: b.standard.trim() })), summary: a.value }), d.value = !1, i.value = !1, $.value = [], z.value = !1, X = Date.now() + 5e3, Pt(E.value.id), k || p.success(t.t("方案已保存")), r("changed"), !0;
      } catch (b) {
        return V.value = ie.errorMessage(b), !1;
      } finally {
        g.value = "";
      }
    }
    async function v() {
      if (y.value = !0, x.value.length) {
        V.value = t.t("还有没填完的任务，先补齐再确认");
        return;
      }
      if (await We(t.t("确认后将生成 {n} 项任务，按「下发给」一栏下发，方案不能再改。确定？", { n: c.value.length })) && !(d.value && !await Q(!0))) {
        g.value = "confirm", V.value = "";
        try {
          await se("meeting.plan.confirm", { id: E.value.id }), p.success(t.t("方案已确认，任务已下发")), r("changed");
        } catch (k) {
          V.value = ie.errorMessage(k);
        } finally {
          g.value = "";
        }
      }
    }
    return e.onMounted(async () => {
      try {
        o.value = await Qe();
      } catch (k) {
        V.value = ie.errorMessage(k);
      }
    }), (k, b) => (e.openBlock(), e.createElementBlock("section", Ed, [
      u.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("header", Nd, [
            e.createElementVNode(
              "h4",
              null,
              e.toDisplayString(k.$t("AI 执行方案")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Vd,
              e.toDisplayString(k.$t("生成于 {t}", { t: e.unref(qe)(u.value.generatedAt) })),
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
                class: e.normalizeClass(["ss-chip", ne.value.length ? "brand" : "warn"]),
                "data-test": "mm-plan-owner-chip"
              },
              e.toDisplayString(ne.value.length ? k.$t("任务负责人：{name}", { name: W.value }) : k.$t("还没有指定任务负责人")),
              3
              /* TEXT, CLASS */
            ),
            u.value.confirmedAt ? (e.openBlock(), e.createElementBlock(
              "span",
              hd,
              e.toDisplayString(k.$t("{t} 已确认", { t: e.unref(qe)(u.value.confirmedAt) })),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createCommentVNode(" 主持人指定任务负责人：只在还没指定时出现；指定以后这一栏收起，负责人看右上角的标签（用户 2026-12-06：不要「更换任务负责人」这一栏） "),
          h.value ? (e.openBlock(), e.createElementBlock("div", bd, [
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
              e.toDisplayString(k.$t("指定任务负责人（可多选）：其中任何一位都能确认方案，确认后按部门下发给各部门负责人")),
              1
              /* TEXT */
            ),
            e.createVNode(mt, {
              values: N.value,
              "onUpdate:values": b[0] || (b[0] = (G) => N.value = G),
              multiple: "",
              max: 10,
              class: "mm-plan__owner-pick",
              people: o.value,
              "aria-label": k.$t("任务负责人"),
              "data-test": "mm-plan-owner-select"
            }, null, 8, ["values", "people", "aria-label"]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !N.value.length || H.value || !!g.value,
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
                e.toDisplayString(k.$t("指定")),
                1
                /* TEXT */
              )
            ], 8, _d)
          ])) : E.value.status === "pending_owner" ? (e.openBlock(), e.createElementBlock("p", Bd, [
            b[13] || (b[13] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(k.$t("等待主持人 {name} 指定任务负责人", { name: C(E.value.hostId) })),
              1
              /* TEXT */
            )
          ])) : E.value.status === "plan_confirm" && !l.detail.my.isPlanOwner ? (e.openBlock(), e.createElementBlock("p", wd, [
            b[14] || (b[14] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(k.$t("等待任务负责人 {name} 确认方案", { name: W.value })),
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
              ref: j,
              class: e.normalizeClass(["mm-plan__work", { split: $e.value }]),
              style: e.normalizeStyle(Me.value)
            },
            [
              m.value ? e.withDirectives((e.openBlock(), e.createElementBlock(
                "aside",
                {
                  key: 0,
                  ref_key: "sideEl",
                  ref: P,
                  class: "mm-plan__side",
                  "data-test": "mm-plan-side"
                },
                null,
                512
                /* NEED_PATCH */
              )), [
                [e.vShow, $e.value]
              ]) : e.createCommentVNode("v-if", !0),
              e.createElementVNode(
                "div",
                {
                  ref_key: "mainEl",
                  ref: le,
                  class: e.normalizeClass(["mm-plan__main", { compact: Te.value }])
                },
                [
                  e.createCommentVNode(" 方案概述 "),
                  e.createElementVNode(
                    "div",
                    {
                      class: e.normalizeClass(["mm-plan__summary", { flash: ce.value }]),
                      "data-test": "mm-plan-summary"
                    },
                    [
                      e.createElementVNode("div", Sd, [
                        e.createElementVNode(
                          "b",
                          null,
                          e.toDisplayString(k.$t("方案概述")),
                          1
                          /* TEXT */
                        ),
                        m.value && !i.value ? (e.openBlock(), e.createElementBlock(
                          "button",
                          {
                            key: 0,
                            type: "button",
                            class: "ss-link",
                            onClick: b[1] || (b[1] = (G) => i.value = !0)
                          },
                          e.toDisplayString(k.$t("编辑")),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      i.value ? e.withDirectives((e.openBlock(), e.createElementBlock(
                        "textarea",
                        {
                          key: 0,
                          "onUpdate:modelValue": b[2] || (b[2] = (G) => a.value = G),
                          rows: "6",
                          class: "mm-plan__textarea",
                          onInput: b[3] || (b[3] = (G) => d.value = !0)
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
                            innerHTML: e.unref(Ot.renderMarkdown)(a.value)
                          }, null, 8, Dd)
                        ],
                        2112
                        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                      )) : (e.openBlock(), e.createElementBlock(
                        "p",
                        Cd,
                        e.toDisplayString(k.$t("（没有概述）")),
                        1
                        /* TEXT */
                      ))
                    ],
                    2
                    /* CLASS */
                  ),
                  e.createCommentVNode(" 任务清单 "),
                  e.createElementVNode("div", Td, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(k.$t("任务清单 · {n} 项", { n: c.value.length })),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      Id,
                      e.toDisplayString(k.$t("每项一个责任部门；「下发给」默认是该部门在通讯录里的第一位负责人，部门没有负责人时默认是上次给这个部门选的人，可以改成任何人")),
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
                    "aria-label": k.$t("按部门查看"),
                    "data-test": "mm-plan-depts"
                  }, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "tab",
                      class: e.normalizeClass(["mm-plan__dtab", { on: !Ve.value }]),
                      "aria-selected": !Ve.value,
                      "data-test": "mm-plan-dtab-all",
                      onClick: b[4] || (b[4] = (G) => Ve.value = "")
                    }, [
                      e.createTextVNode(
                        e.toDisplayString(k.$t("全部")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "span",
                        Ad,
                        e.toDisplayString(c.value.length),
                        1
                        /* TEXT */
                      )
                    ], 10, zd),
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(Oe.value, (G) => (e.openBlock(), e.createElementBlock("button", {
                        key: G.key || "-",
                        type: "button",
                        role: "tab",
                        class: e.normalizeClass(["mm-plan__dtab", { on: Ve.value === (G.key || "-") }]),
                        "aria-selected": Ve.value === (G.key || "-"),
                        "data-test": `mm-plan-dtab-${G.key || "none"}`,
                        onClick: (re) => Ve.value = G.key || "-"
                      }, [
                        e.createTextVNode(
                          e.toDisplayString(G.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          Ld,
                          e.toDisplayString(G.rows.length),
                          1
                          /* TEXT */
                        ),
                        m.value && G.warn ? (e.openBlock(), e.createElementBlock("i", {
                          key: 0,
                          class: "dot",
                          title: k.$t("这个部门还有没填完的任务")
                        }, null, 8, Fd)) : e.createCommentVNode("v-if", !0)
                      ], 10, jd))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ], 8, Md)) : e.createCommentVNode("v-if", !0),
                  c.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Od,
                    e.toDisplayString(k.$t("AI 没有从决议里拆出任务")),
                    1
                    /* TEXT */
                  )),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(R.value, (G) => (e.openBlock(), e.createElementBlock("section", {
                      key: G.key || "-",
                      class: "mm-plan__dcard",
                      "data-test": `mm-plan-dept-${G.key || "none"}`
                    }, [
                      e.createElementVNode("header", Pd, [
                        e.createElementVNode(
                          "span",
                          Rd,
                          e.toDisplayString(G.name.slice(0, 1)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "b",
                          null,
                          e.toDisplayString(G.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          qd,
                          e.toDisplayString(k.$t("{n} 项", { n: G.rows.length })),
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
                        G.key ? (e.openBlock(), e.createElementBlock(
                          "span",
                          Hd,
                          e.toDisplayString(G.lead),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0),
                        m.value ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "ss-link",
                          "data-test": `mm-plan-add-${G.key || "none"}`,
                          onClick: (re) => Ye(G.key)
                        }, [
                          b[15] || (b[15] = e.createElementVNode(
                            "i",
                            { class: "ri-add-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(k.$t("加一项")),
                            1
                            /* TEXT */
                          )
                        ], 8, Kd)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("div", Wd, [
                        e.createElementVNode(
                          "table",
                          {
                            class: e.normalizeClass(["ss-table mm-plan__table", { edit: m.value }])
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
                              m.value ? (e.openBlock(), e.createElementBlock("col", Gd)) : e.createCommentVNode("v-if", !0)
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
                                  e.toDisplayString(k.$t("执行事项")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode(
                                  "th",
                                  null,
                                  e.toDisplayString(k.$t("下发给")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode(
                                  "th",
                                  null,
                                  e.toDisplayString(k.$t("完成时间")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode(
                                  "th",
                                  null,
                                  e.toDisplayString(k.$t("交付标准")),
                                  1
                                  /* TEXT */
                                ),
                                m.value ? (e.openBlock(), e.createElementBlock("th", xd)) : e.createCommentVNode("v-if", !0)
                              ])
                            ]),
                            e.createElementVNode("tbody", null, [
                              (e.openBlock(!0), e.createElementBlock(
                                e.Fragment,
                                null,
                                e.renderList(G.rows, (re) => (e.openBlock(), e.createElementBlock("tr", {
                                  key: re.x.id,
                                  class: e.normalizeClass({ flash: te.value.has(re.x.id) }),
                                  "data-test": `mm-plan-item-${re.i}`
                                }, [
                                  e.createElementVNode(
                                    "td",
                                    Jd,
                                    e.toDisplayString(re.i + 1),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode("td", Qd, [
                                    m.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                                      key: 0,
                                      "onUpdate:modelValue": (ue) => re.x.title = ue,
                                      type: "text",
                                      class: "wide",
                                      placeholder: k.$t("执行事项"),
                                      onInput: b[5] || (b[5] = (ue) => d.value = !0)
                                    }, null, 40, Xd)), [
                                      [e.vModelText, re.x.title]
                                    ]) : (e.openBlock(), e.createElementBlock(
                                      "span",
                                      Zd,
                                      e.toDisplayString(re.x.title),
                                      1
                                      /* TEXT */
                                    )),
                                    f(re.x.decisionId) ? (e.openBlock(), e.createElementBlock(
                                      "small",
                                      em,
                                      e.toDisplayString(k.$t("来自决议 {n}", { n: f(re.x.decisionId) })),
                                      1
                                      /* TEXT */
                                    )) : e.createCommentVNode("v-if", !0)
                                  ]),
                                  e.createElementVNode("td", tm, [
                                    m.value ? (e.openBlock(), e.createElementBlock(
                                      e.Fragment,
                                      { key: 0 },
                                      [
                                        e.createCommentVNode(" 不选 = 部门默认下发人（显示在占位里）；部门没设负责人或要交给别人时直接选人 "),
                                        e.createVNode(mt, {
                                          "model-value": re.x.assigneeId || "",
                                          people: o.value,
                                          pinned: O(re.x.deptId),
                                          "pinned-label": k.$t("本部门"),
                                          placeholder: T(re.x.deptId) ? T(re.x.deptId).remembered ? k.$t("默认：{name}（上次选的）", { name: T(re.x.deptId).name }) : k.$t("默认：{name}", { name: T(re.x.deptId).name }) : k.$t("选择下发给谁"),
                                          "aria-label": k.$t("下发给"),
                                          clearable: "",
                                          "data-test": `mm-plan-to-${re.i}`,
                                          "onUpdate:modelValue": (ue) => _(re.x, ue)
                                        }, null, 8, ["model-value", "people", "pinned", "pinned-label", "placeholder", "aria-label", "data-test", "onUpdate:modelValue"]),
                                        re.x.deptId && !re.x.assigneeId && !w(re.x.deptId) && o.value.depts.length ? (e.openBlock(), e.createElementBlock(
                                          "small",
                                          lm,
                                          e.toDisplayString(k.$t("部门没有负责人，请选人")),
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
                                        I(re.x) ? (e.openBlock(), e.createElementBlock(
                                          "span",
                                          nm,
                                          e.toDisplayString(I(re.x)),
                                          1
                                          /* TEXT */
                                        )) : re.x.deptId ? (e.openBlock(), e.createElementBlock("span", {
                                          key: 1,
                                          class: "mm-plan__warn",
                                          title: k.$t("企微通讯录里这个部门没有设置负责人，确认后无法下发")
                                        }, e.toDisplayString(k.$t("部门没有负责人")), 9, am)) : (e.openBlock(), e.createElementBlock("span", om, "-"))
                                      ],
                                      64
                                      /* STABLE_FRAGMENT */
                                    ))
                                  ]),
                                  e.createElementVNode("td", sm, [
                                    m.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                                      key: 0,
                                      "onUpdate:modelValue": (ue) => re.x.due = ue,
                                      type: "date",
                                      "aria-label": k.$t("完成时间"),
                                      "data-test": `mm-plan-due-${re.i}`,
                                      onChange: b[6] || (b[6] = (ue) => d.value = !0)
                                    }, null, 40, rm)), [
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
                                    m.value && re.x.due && re.x.due < e.unref(D) ? (e.openBlock(), e.createElementBlock(
                                      "small",
                                      im,
                                      e.toDisplayString(k.$t("早于今天")),
                                      1
                                      /* TEXT */
                                    )) : e.createCommentVNode("v-if", !0)
                                  ]),
                                  e.createElementVNode("td", cm, [
                                    m.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                                      key: 0,
                                      "onUpdate:modelValue": (ue) => re.x.standard = ue,
                                      type: "text",
                                      class: "wide",
                                      placeholder: k.$t("交付标准"),
                                      onInput: b[7] || (b[7] = (ue) => d.value = !0)
                                    }, null, 40, dm)), [
                                      [e.vModelText, re.x.standard]
                                    ]) : (e.openBlock(), e.createElementBlock(
                                      "span",
                                      mm,
                                      e.toDisplayString(re.x.standard || "-"),
                                      1
                                      /* TEXT */
                                    ))
                                  ]),
                                  m.value ? (e.openBlock(), e.createElementBlock("td", um, [
                                    e.createCommentVNode(" 换部门：这一项会挪到对应部门的卡片里 "),
                                    e.withDirectives(e.createElementVNode("select", {
                                      "onUpdate:modelValue": (ue) => re.x.deptId = ue,
                                      "aria-label": k.$t("责任部门"),
                                      title: k.$t("换部门"),
                                      onChange: b[8] || (b[8] = (ue) => d.value = !0)
                                    }, [
                                      e.createElementVNode(
                                        "option",
                                        vm,
                                        e.toDisplayString(k.$t("选择部门")),
                                        1
                                        /* TEXT */
                                      ),
                                      (e.openBlock(!0), e.createElementBlock(
                                        e.Fragment,
                                        null,
                                        e.renderList(o.value.depts, (ue) => (e.openBlock(), e.createElementBlock("option", {
                                          key: ue.id,
                                          value: ue.id
                                        }, e.toDisplayString(ue.name), 9, km))),
                                        128
                                        /* KEYED_FRAGMENT */
                                      ))
                                    ], 40, pm), [
                                      [e.vModelSelect, re.x.deptId]
                                    ]),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link mm-plan__del",
                                      title: k.$t("删除这项任务"),
                                      onClick: (ue) => ae(re.i)
                                    }, [...b[23] || (b[23] = [
                                      e.createElementVNode(
                                        "i",
                                        { class: "ri-delete-bin-line" },
                                        null,
                                        -1
                                        /* CACHED */
                                      )
                                    ])], 8, gm)
                                  ])) : e.createCommentVNode("v-if", !0)
                                ], 10, Yd))),
                                128
                                /* KEYED_FRAGMENT */
                              ))
                            ])
                          ],
                          2
                          /* CLASS */
                        )
                      ])
                    ], 8, Ud))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  e.createCommentVNode(" 底部停靠栏：保存 / 确认按钮停在可视区域底部；上下排时对话也在这里 "),
                  m.value ? (e.openBlock(), e.createElementBlock(
                    "div",
                    {
                      key: 2,
                      ref_key: "dockEl",
                      ref: F,
                      class: "mm-plan__dock",
                      "data-test": "mm-plan-dock"
                    },
                    [
                      z.value ? (e.openBlock(), e.createElementBlock("p", fm, [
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
                          e.toDisplayString(k.$t("方案刚被别的任务负责人改过并保存了。你这里还有没保存的修改，继续保存会盖掉对方的版本。")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "button",
                          {
                            type: "button",
                            class: "ss-link",
                            "data-test": "mm-plan-stale-reset",
                            onClick: Z
                          },
                          e.toDisplayString(k.$t("放弃我的修改，看最新的")),
                          1
                          /* TEXT */
                        )
                      ])) : e.createCommentVNode("v-if", !0),
                      (e.openBlock(), e.createBlock(e.Teleport, {
                        to: P.value,
                        disabled: !$e.value || !P.value
                      }, [
                        (e.openBlock(), e.createBlock(yd, {
                          key: E.value.id,
                          layout: $e.value ? "panel" : "dock",
                          "meeting-id": E.value.id,
                          items: c.value,
                          summary: a.value,
                          "can-undo": pe.value,
                          onApply: de,
                          onUndo: ge
                        }, null, 8, ["layout", "meeting-id", "items", "summary", "can-undo"]))
                      ], 8, ["to", "disabled"])),
                      x.value.length && y.value ? (e.openBlock(), e.createElementBlock("ul", ym, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(x.value, (G) => (e.openBlock(), e.createElementBlock(
                            "li",
                            { key: G },
                            e.toDisplayString(G),
                            1
                            /* TEXT */
                          ))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])) : e.createCommentVNode("v-if", !0),
                      V.value ? (e.openBlock(), e.createElementBlock("p", Em, [
                        b[25] || (b[25] = e.createElementVNode(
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
                      e.createElementVNode("div", $m, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-btn sm",
                          "data-test": "mm-plan-add",
                          onClick: b[9] || (b[9] = (G) => Ye(Ve.value && Ve.value !== "-" ? Ve.value : ""))
                        }, [
                          b[26] || (b[26] = e.createElementVNode(
                            "i",
                            { class: "ri-add-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(k.$t("添加任务")),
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
                        d.value ? (e.openBlock(), e.createElementBlock("span", Nm, [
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
                            e.toDisplayString(k.$t("有没保存的修改")),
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
                          onClick: Z
                        }, e.toDisplayString(k.$t("放弃修改")), 9, Vm)) : e.createCommentVNode("v-if", !0),
                        d.value ? (e.openBlock(), e.createElementBlock("button", {
                          key: 2,
                          type: "button",
                          class: "ss-btn sm",
                          disabled: !!g.value,
                          "data-test": "mm-plan-save",
                          onClick: b[10] || (b[10] = (G) => Q())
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
                            e.toDisplayString(k.$t("保存修改")),
                            1
                            /* TEXT */
                          )
                        ], 8, hm)) : e.createCommentVNode("v-if", !0),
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
                            e.toDisplayString(k.$t("确认方案并下发")),
                            1
                            /* TEXT */
                          )
                        ], 8, bm)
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
        e.toDisplayString(k.$t("纪要定稿后，主持人选择「生成任务」，AI 会在这里按决议事项生成执行方案和任务清单。")),
        1
        /* TEXT */
      )),
      V.value && !(u.value && m.value) ? (e.openBlock(), e.createElementBlock("p", _m, [
        b[29] || (b[29] = e.createElementVNode(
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
}), Dm = /* @__PURE__ */ ke(Sm, [["__scopeId", "data-v-7b3b6603"]]), Cm = {
  key: 0,
  class: "ss-note danger"
}, Tm = {
  key: 1,
  class: "ss-note"
}, Im = { class: "mm-dt__titlerow" }, Mm = { class: "mm-steps" }, zm = ["data-test"], Am = {
  key: 0,
  class: "mm-dt__procline"
}, jm = { class: "mm-dt__procbar" }, Lm = { class: "mm-dt__inforow" }, Fm = { class: "mm-dt__info" }, Om = { key: 0 }, Um = {
  class: "mm-dt__people",
  "data-test": "mm-meeting-attendees"
}, Pm = { class: "mm-dt__plabel" }, Rm = { key: 0 }, qm = ["aria-label"], Hm = ["title"], Km = ["title"], Wm = {
  key: 0,
  class: "ss-note warn"
}, Gm = { class: "mm-banner__icon" }, xm = { class: "mm-banner__text" }, Ym = { key: 0 }, Jm = {
  key: 0,
  class: "mm-banner__ops"
}, Qm = ["disabled", "data-test", "onClick"], Xm = {
  key: 0,
  class: "ri-loader-4-line spin"
}, Zm = {
  key: 3,
  class: "ss-note warn",
  "data-test": "mm-reprocess-restored"
}, eu = {
  key: 4,
  class: "ss-note warn",
  "data-test": "mm-dispute-note"
}, tu = {
  key: 5,
  class: "ss-note warn",
  "data-test": "mm-proxy-note"
}, lu = {
  key: 6,
  class: "ss-note",
  role: "status",
  "aria-live": "polite",
  "data-test": "mm-busy-note"
}, nu = {
  key: 7,
  class: "ss-note danger"
}, au = ["aria-selected", "data-test", "onClick"], ou = {
  key: 0,
  class: "mm-dt__extra"
}, su = { class: "mm-dt__grid" }, ru = { class: "mm-dt__main" }, iu = { class: "mm-dt__sub" }, cu = {
  key: 0,
  class: "ss-muted"
}, du = {
  key: 0,
  class: "mm-dt__empty"
}, mu = {
  key: 1,
  class: "ss-table-wrap"
}, uu = {
  class: "ss-table",
  "data-test": "mm-confirm-table"
}, pu = { class: "num" }, vu = ["data-test"], ku = { class: "mm-person" }, gu = {
  key: 0,
  class: "ss-chip warn mm-dt__left"
}, fu = { class: "num" }, yu = ["title"], Eu = {
  key: 1,
  class: "ss-chip ok"
}, $u = ["title"], Nu = {
  key: 3,
  class: "ss-chip warn"
}, Vu = {
  key: 4,
  class: "mm-dt__note"
}, hu = {
  key: 5,
  class: "mm-dt__note"
}, bu = {
  key: 6,
  class: "mm-dt__proxy"
}, _u = ["disabled", "data-test", "onClick"], Bu = ["disabled", "data-test", "onClick"], wu = {
  key: 2,
  class: "ss-muted"
}, Su = { class: "mm-dt__sub mm-dt__sub--gap" }, Du = {
  key: 3,
  class: "mm-dt__empty"
}, Cu = { class: "mm-dt__sub" }, Tu = ["disabled"], Iu = ["disabled"], Mu = ["disabled", "title"], zu = {
  key: 0,
  class: "mm-dt__empty"
}, Au = {
  key: 1,
  class: "ss-table-wrap"
}, ju = { class: "ss-table" }, Lu = { class: "num" }, Fu = { class: "num" }, Ou = ["disabled", "data-test", "onClick"], Uu = {
  key: 1,
  class: "ss-muted"
}, Pu = { class: "mm-dt__sub" }, Ru = {
  key: 0,
  class: "ss-muted"
}, qu = ["disabled"], Hu = {
  key: 2,
  class: "ss-note danger"
}, Ku = {
  key: 3,
  class: "mm-dt__empty"
}, Wu = {
  key: 4,
  class: "mm-log"
}, Gu = {
  key: 0,
  class: "mm-dt__empty"
}, xu = {
  key: 1,
  class: "mm-tasks",
  "data-test": "mm-meeting-tasks"
}, Yu = ["onClick"], Ju = { class: "mm-tasks__main" }, Qu = { class: "mm-tasks__bar" }, Xu = { class: "mm-tasks__pct" }, Zu = {
  key: 0,
  class: "ss-chip bad"
}, $l = 12, ep = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingDetail",
  props: {
    meetingId: {},
    focus: {}
  },
  emits: ["changed", "role", "wide"],
  setup(l, { expose: s, emit: n }) {
    const r = l, p = n, o = we.useNotificationStore(), c = Ae.useDialog(), a = e.ref(null), d = e.ref(""), i = e.ref(""), y = {
      generate: t.t("AI 正在按纪要拆解执行方案，通常要半分钟左右"),
      approve: t.t("正在定稿并通知参会人"),
      pick: t.t("正在上传文件"),
      reprocess: t.t("正在准备重新转写"),
      retry: t.t("正在重新开始处理"),
      exportAudio: t.t("正在导出录音")
    }, N = e.ref(0);
    let g = null;
    e.watch(i, (B) => {
      if (g && clearInterval(g), g = null, N.value = 0, !B) return;
      const Q = Date.now();
      g = setInterval(() => {
        N.value = Math.floor((Date.now() - Q) / 1e3);
      }, 1e3);
    });
    const V = e.computed(() => {
      const B = i.value ? y[i.value] : "";
      return B && N.value >= 2 ? t.t("{text}…已等 {n} 秒", { text: B, n: N.value }) : "";
    }), D = e.ref("minutes"), E = e.ref(""), u = e.ref(0), m = e.ref(null), h = e.ref(Date.now()), C = e.ref(0), M = e.computed(() => a.value?.meeting), T = e.computed(() => ye.value?.me?.person?.id), w = e.computed(() => ye.value?.settings?.confirmTimeoutHours ?? 24), O = e.computed(() => Xl(M.value.status)), I = e.computed(() => Ct[M.value.status] || "muted"), _ = e.computed(() => {
      const B = M.value.status;
      return B === "pending_confirm" && a.value?.confirm.total ? t.t("待确认 {a}/{b}", { a: a.value.confirm.done, b: a.value.confirm.total }) : Lt[B];
    }), f = e.computed(() => m.value?.stage || M.value.process?.stage || "extract"), $ = e.computed(() => Math.max(0, Math.min(100, Math.round(m.value?.progress ?? M.value.process?.progress ?? 0)))), z = e.computed(() => M.value.confirmations.find((B) => B.personId === T.value)), A = e.computed(() => M.value.files.some((B) => (B.kind === "audio" || B.kind === "video") && !!B.path)), ee = e.computed(() => !!a.value?.my.isHost && a.value.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review", "failed"].includes(M.value.status) && A.value), X = (B) => B && a.value?.names[B]?.name || "", Z = e.computed(() => {
      const B = [...new Set(M.value.files.map((Q) => Q.kind))].map((Q) => rl[Q]).join(" / ");
      return B ? `${Ht[M.value.source]} ${B}` : Ht[M.value.source];
    }), L = e.computed(() => {
      const B = M.value.attendeeIds;
      return [...B.filter((Q) => Q === M.value.hostId), ...B.filter((Q) => Q !== M.value.hostId)];
    }), ne = e.computed(() => L.value.length > $l ? L.value.slice(0, $l - 1) : L.value), W = e.computed(() => L.value.slice(ne.value.length)), H = e.computed(() => {
      const B = a.value?.confirm;
      return B?.total ? B.done >= B.total ? t.t("均已确认") : t.t("已确认 {a}/{b}", { a: B.done, b: B.total }) : "";
    });
    function x(B) {
      return !!a.value?.my.isHost && a.value.projectStatus === "active" && M.value.status === "pending_confirm" && B.status === "pending" && !!a.value.names[B.personId]?.left;
    }
    const te = e.computed(() => {
      const B = a.value;
      if (!B?.my.isHost || B.projectStatus !== "active" || B.meeting.status !== "pending_confirm") return "";
      const Q = B.meeting.confirmations.filter((v) => v.status === "pending" && B.names[v.personId]?.left).map((v) => X(v.personId));
      return Q.length ? t.t("{names} 已离职，确认不了本人发言：请在「发言确认」里代为确认或跳过", { names: Q.join(t.t("、")) }) : "";
    }), ce = e.computed(() => {
      const B = a.value, Q = B?.disputes || 0;
      return !Q || !B ? "" : B.my.isHost ? t.t("有 {n} 段被发言人标为「不是我」（标黄的段）：改发言人，或核实后点「确认就是本人」；处理完才能终审", { n: Q }) : t.t("有 {n} 段被发言人标为「不是我」，等主持人处理", { n: Q });
    }), J = e.computed(() => {
      const B = a.value?.meeting.process;
      return !B?.restoredAt || a.value?.meeting.status === "processing" ? "" : t.t("上次重新转写没有完成（{why}），已保留原来的结果", { why: Se(B.error, t.t("未知原因")) });
    });
    function S(B) {
      return M.value.segments.filter((Q) => et(M.value, Q.speakerLabel) === B).length;
    }
    function U(B) {
      return B.objection ? "warn" : B.status === "done" ? "ok" : B.status === "cancelled" ? "muted" : B.status === "to_accept" ? "brand" : "muted";
    }
    const q = e.computed(() => {
      if (!a.value) return [];
      const B = a.value.confirm, Q = [
        { key: "minutes", title: t.t("纪要内容") },
        { key: "confirm", title: t.t("发言确认"), extra: B?.total ? `${B.done}/${B.total}` : "" },
        { key: "files", title: t.t("文件与处理记录") }
      ];
      return (M.value.plan || ["pending_owner", "plan_confirm", "dispatched"].includes(M.value.status)) && Q.push({ key: "plan", title: t.t("执行方案") }), (M.value.status === "dispatched" || a.value?.tasks.length) && Q.push({ key: "tasks", title: t.t("关联任务"), extra: a.value?.tasks.length ? String(a.value.tasks.length) : "" }), Q;
    });
    e.watch(q, (B) => {
      B.length && !B.some((Q) => Q.key === D.value) && (D.value = "minutes");
    });
    const de = e.ref(!1), pe = e.computed(() => !!a.value && a.value.my.isHost && a.value.projectStatus === "active" && (a.value.meeting.status === "pending_confirm" || a.value.meeting.status === "pending_review"));
    e.watch(() => a.value?.meeting.status, (B, Q) => {
      !de.value || !Q || B === Q || (Q === "pending_assign" || !(B === "pending_confirm" || B === "pending_review")) && (de.value = !1);
    }), e.watch(() => r.meetingId, () => {
      de.value = !1;
    });
    const ge = e.computed(() => {
      const B = j.value;
      return !B || !pe.value ? B : { ...B, actions: [...B.actions, { key: "openSpeakers", label: t.t("更正发言人"), kind: "plain" }] };
    }), j = e.computed(() => {
      const B = a.value;
      if (!B) return null;
      const Q = B.meeting, v = B.my, k = X(Q.hostId), b = B.projectStatus !== "active", G = (ue, he, Je = "primary") => b ? [] : [{ key: ue, label: he, kind: Je }], re = (ue, he) => ({ tone: "muted", icon: "ri-time-line", title: ue, desc: he, actions: [] });
      switch (Q.status) {
        case "pending_upload":
          return v.isHost ? { tone: "warn", icon: "ri-upload-cloud-2-line", title: t.t("上传会议文件，开始转写和整理"), desc: t.t("录音、录屏、文字记录都支持；优先上传录音或录屏，能按声纹自动认出发言人"), actions: G("pick", t.t("选择文件")) } : re(t.t("等待主持人 {name} 上传会议文件", { name: k }));
        case "processing": {
          const ue = B.queue?.ahead || 0, he = v.isHost && B.can?.cancel ? G("cancel", t.t("取消处理"), "plain") : [];
          return Q.process?.queued || ue > 0 ? { tone: "muted", icon: "ri-time-line", title: t.t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, ue) }), desc: t.t("同一时间只处理一场会议，轮到了自动开始"), actions: he } : { tone: "brand", icon: "ri-loader-4-line spin", title: t.t("正在处理：{stage}", { stage: ct[f.value] }), desc: t.t("完成后自动通知每位发言人确认本人发言"), actions: he };
        }
        case "failed":
          return v.isHost ? { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败"), desc: Se(Q.process?.error), actions: G("retry", t.t("重试")) } : { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败，等待主持人 {name} 重试", { name: k }), desc: Se(Q.process?.error), actions: [] };
        case "pending_assign": {
          const ue = Q.speakers.filter((he) => !he.personId && !he.kind).length;
          return v.isHost ? { tone: "warn", icon: "ri-user-search-line", title: t.t("有 {n} 位发言人没认出来，请先指认", { n: ue }), desc: t.t("试听片段后从参会人里选人；客户、嘉宾标「外部人员」，杂音标「无效」；全部指认完自动进入发言确认"), actions: G("openSpeakers", t.t("指认发言人")) } : re(t.t("等待主持人 {name} 指认发言人", { name: k }));
        }
        case "pending_confirm": {
          const ue = B.confirm;
          if (z.value?.status === "pending") {
            const he = Q.segments.filter((ll) => v.myLabels.includes(ll.speakerLabel) || et(Q, ll.speakerLabel) === T.value).length, Je = z.value.returnedAt ? t.t("主持人退回了你的发言：{note}。改完后重新确认。", { note: z.value.returnNote || t.t("（没有写原因）") }) : "";
            return { tone: Je ? "warn" : "brand", icon: "ri-chat-check-line", title: t.t("请核对你的 {n} 段发言", { n: he }), desc: Je || t.t("在「发言确认」里核对，有误直接修改；没问题就点「确认我的发言」"), actions: G("confirm", t.t("确认我的发言")) };
          }
          return z.value?.status === "confirmed" ? { tone: "ok", icon: "ri-check-double-line", title: t.t("你已确认本人发言"), desc: t.t("其他发言人确认中（{a}/{b}），全部确认后进入主持人终审", { a: ue.done, b: ue.total }), actions: [] } : { tone: "brand", icon: "ri-chat-check-line", title: t.t("发言人确认中 {a}/{b}", { a: ue.done, b: ue.total }), desc: v.isHost ? t.t("全部确认后自动进入你的终审；超时未确认的系统自动催办") : t.t("全部确认后进入主持人终审"), actions: D.value === "confirm" ? [] : [{ key: "goConfirm", label: t.t("查看确认进度"), kind: "soft" }] };
        }
        case "pending_review":
          return v.isHost ? { tone: "brand", icon: "ri-check-line", title: t.t("{n} 位发言人已全部确认，等你终审", { n: B.confirm.total }), desc: t.t("可直接修改任意段落，或把某段退回给指定发言人（只有被退回的人需要重新确认）"), actions: G("approve", t.t("审核通过")) } : re(t.t("发言人已全部确认，等待主持人 {name} 终审", { name: k }));
        case "finalized":
          return v.isHost ? {
            tone: "ok",
            icon: "ri-file-shield-2-line",
            title: t.t("纪要已定稿，下一步：是否生成任务？"),
            desc: Q.decisions.length ? t.t("AI 识别出 {n} 项决议事项；选「生成任务」由 AI 拆成执行方案，再由你指定任务负责人", { n: Q.decisions.length }) : t.t("没有识别到决议事项，一般选「无需生成任务」结束会议"),
            actions: b ? [] : [{ key: "generate", label: t.t("生成任务"), kind: "primary" }, { key: "none", label: t.t("无需生成任务"), kind: "plain" }]
          } : re(t.t("纪要已定稿，等待主持人 {name} 选择是否生成任务", { name: k }));
        case "ended":
          return { tone: "muted", icon: "ri-flag-line", title: t.t("会议已结束（无需生成任务）"), desc: Q.finalizedAt ? t.t("纪要于 {t} 定稿", { t: qe(Q.finalizedAt) }) : "", actions: [] };
        case "pending_owner":
          return v.isHost ? { tone: "brand", icon: "ri-user-star-line", title: t.t("执行方案已生成，请指定任务负责人"), desc: t.t("任务负责人负责确认方案；确认后自动下发给各部门负责人"), actions: D.value === "plan" ? [] : G("goPlan", t.t("去指定")) } : re(t.t("执行方案已生成，等待主持人 {name} 指定任务负责人", { name: k }));
        case "plan_confirm":
          return v.isPlanOwner ? null : re(t.t("等待任务负责人 {name} 确认方案", { name: (Q.plan?.ownerIds?.length ? Q.plan.ownerIds : Q.plan?.ownerId ? [Q.plan.ownerId] : []).map((ue) => X(ue)).filter(Boolean).join(t.t("、")) }));
        case "dispatched":
          return { tone: "ok", icon: "ri-send-plane-line", title: t.t("已派发 {n} 项任务", { n: B.tasks.length || Q.taskIds.length }), desc: t.t("各部门负责人接收后开始执行，进度在「任务」里跟进"), actions: D.value === "tasks" ? [] : [{ key: "goTasks", label: t.t("查看关联任务"), kind: "soft" }] };
        default:
          return null;
      }
    });
    async function F() {
      const B = r.meetingId;
      try {
        const Q = await se("meeting.get", { id: B });
        if (B !== r.meetingId) return;
        a.value = Q, d.value = "", Q?.meeting?.status !== "processing" && (m.value = null);
      } catch (Q) {
        d.value = ie.errorMessage(Q);
      }
    }
    function P() {
      F(), p("changed");
    }
    let le = null;
    function me() {
      le && clearTimeout(le), le = setTimeout(() => {
        le = null, F();
      }, 300);
    }
    async function fe(B) {
      if (!(!a.value || i.value)) {
        i.value = "exportAudio", d.value = "";
        try {
          const Q = await se("meeting.exportAudio", { id: a.value.meeting.id, ...B ? { fileId: B } : {} });
          Q && o.success(t.t("已导出：{name}", { name: Q.name }));
        } catch (Q) {
          d.value = ie.errorMessage(Q), o.error(ie.errorMessage(Q));
        } finally {
          i.value = "";
        }
      }
    }
    async function be(B) {
      i.value = "approve", d.value = "", D.value = "minutes";
      try {
        const Q = await se("meeting.minutes.reorganize", { id: B });
        o.success(Q?.note || t.t("纪要已重新整理，请核对后再审核通过")), await F(), p("changed");
      } catch (Q) {
        d.value = ie.errorMessage(Q), o.error(ie.errorMessage(Q));
      } finally {
        i.value = "";
      }
    }
    async function De(B) {
      if (B === "goPlan") {
        D.value = "plan";
        return;
      }
      if (B === "goTasks") {
        D.value = "tasks";
        return;
      }
      if (B === "openSpeakers") {
        de.value = !0;
        return;
      }
      if (B === "goConfirm") {
        _e("confirm");
        return;
      }
      if (!a.value || i.value) return;
      const Q = a.value.meeting.id, v = a.value.my.confirmRev;
      if (B === "approve") {
        if (a.value.meeting.minutesStale) {
          const k = await Uo();
          if (k === null) return;
          if (k === "reorganize") {
            await be(Q);
            return;
          }
        } else if (!await We(t.t("审核通过后纪要锁定，不能再改，并通知全部参会人。确定通过？"))) return;
      }
      if (!(B === "none" && !await We(t.t("确定无需生成任务？会议将直接结束。"))) && !(B === "reprocess" && !await We(t.t("用当前的转写模型把这场会议重新转写一遍？成功后发言人识别、确认状态和对纪要的修改都会换成新结果、重新走确认；重转失败或取消会保留现在的结果。"))) && !(B === "cancel" && !await We(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。")))) {
        i.value = B, d.value = "";
        try {
          B === "pick" ? await se("meeting.pickFiles", { id: Q }) && o.success(t.t("文件已上传，开始处理")) : B === "retry" ? await se("meeting.retry", { id: Q }) : B === "reprocess" ? (await se("meeting.reprocess", { id: Q }), o.success(t.t("已开始重新转写"))) : B === "cancel" ? (await se("meeting.process.cancel", { id: Q }), o.success(t.t("已取消处理"))) : B === "confirm" ? (await se("meeting.confirm", { id: Q, ...typeof v == "number" ? { rev: v } : {} }), o.success(t.t("已确认你的发言"))) : B === "approve" ? (await se("meeting.review.approve", { id: Q }), o.success(t.t("纪要已定稿，已通知参会人"))) : B === "generate" ? (await se("meeting.decide", { id: Q, decision: "generate" }), o.success(t.t("执行方案已生成，下一步指定任务负责人")), D.value = "plan") : B === "none" && await se("meeting.decide", { id: Q, decision: "none" }), await F(), p("changed");
        } catch (k) {
          if (d.value = ie.errorMessage(k), o.error(ie.errorMessage(k)), B === "confirm") {
            const b = ie.errorMessage(k);
            F().then(() => {
              d.value = b;
            });
          }
        } finally {
          i.value = "";
        }
      }
    }
    async function Ee(B, Q) {
      if (!a.value || i.value) return;
      const v = X(B), k = await c.prompt({
        title: Q === "skip" ? t.t("跳过确认") : t.t("代为确认"),
        message: Q === "skip" ? t.t("跳过 {name} 的确认（已离职）？可以写一句原因（可不填）：", { name: v }) : t.t("代 {name}（已离职）确认发言？请先核对过他的发言。可以写一句说明（可不填）：", { name: v }),
        confirmLabel: Q === "skip" ? t.t("跳过") : t.t("代为确认")
      });
      if (k !== null) {
        i.value = "proxy", d.value = "";
        try {
          await se("meeting.confirm.proxy", { id: a.value.meeting.id, personId: B, mode: Q, note: k.trim() }), o.success(Q === "skip" ? t.t("已跳过 {name}", { name: v }) : t.t("已代 {name} 确认", { name: v })), await F(), p("changed");
        } catch (b) {
          d.value = ie.errorMessage(b);
        } finally {
          i.value = "";
        }
      }
    }
    let $e = !1, Te = !1;
    e.watch(() => r.focus?.seq, () => {
      const B = r.focus;
      if (!B) return;
      const Q = ["minutes", "confirm", "files", "plan", "tasks"], v = (b) => b === "transcript" ? "confirm" : b && Q.includes(b) ? b : null, k = v(B.tab) ?? v(B.anchor);
      k && (D.value = k, $e = !0), B.anchor && !v(B.anchor) && (D.value = "confirm", $e = !0, E.value = B.anchor, u.value = B.seq);
    }, { immediate: !0 }), e.watch(a, (B) => {
      !B || Te || (Te = !0, !$e && (D.value = B.meeting.status === "pending_confirm" && z.value?.status === "pending" ? "confirm" : "minutes"));
    }), e.watch(() => r.meetingId, () => {
      Te = !1, $e = !1;
    });
    function _e(B) {
      D.value = B, $e = !0;
    }
    const Me = e.computed(() => D.value === "plan" && !!a.value && a.value.meeting.status === "plan_confirm" && !!a.value.my.isPlanOwner);
    e.watch(Me, (B) => p("wide", B), { immediate: !0 });
    const K = e.ref(!1), Y = e.computed(() => Me.value && K.value), oe = e.ref(null), ve = e.ref(null), Ne = e.ref(0), ze = e.ref(0), Ye = e.computed(() => Ne.value ? { "--mm-dt-head-h": `${Ne.value}px` } : void 0);
    let Ve = null;
    function Oe() {
      Ne.value = Math.floor(oe.value?.getBoundingClientRect().height ?? 0), ze.value = Math.ceil(ve.value?.getBoundingClientRect().height ?? 0);
    }
    e.watch([oe, ve], ([B, Q]) => {
      Ve?.disconnect(), Ve = null, Oe(), !(typeof ResizeObserver > "u") && (Ve = new ResizeObserver(Oe), B && Ve.observe(B), Q && Ve.observe(Q));
    }, { flush: "post" }), e.onBeforeUnmount(() => {
      Ve?.disconnect(), Ve = null;
    }), e.watch(() => fn(a.value, T.value), (B) => {
      B && p("role", B);
    }, { immediate: !0 });
    let R = null;
    e.watch(() => a.value?.meeting.status === "processing", (B) => {
      B && !R && (R = setInterval(() => {
        h.value = Date.now();
      }, 1e3)), !B && R && (clearInterval(R), R = null);
    }, { immediate: !0 });
    let ae = null;
    return e.onMounted(() => {
      F(), ae = Ke((B) => {
        if (B?.type === "changed") {
          (B.scope === "all" || B.scope === "meeting" && (!B.id || B.id === r.meetingId)) && me();
          return;
        }
        B?.type !== "process" || B.meetingId !== r.meetingId || (m.value = { stage: B.stage, progress: B.progress, text: B.text, at: Date.now() }, h.value = Date.now(), (B.stage === "done" || a.value && a.value.meeting.status !== "processing") && F());
      });
    }), e.onBeforeUnmount(() => {
      ae?.(), le && clearTimeout(le), R && clearInterval(R), g && clearInterval(g);
    }), s({ refresh: F }), (B, Q) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        class: e.normalizeClass(["mm-dt", { "mm-dt--tabs-stuck": Y.value }]),
        style: e.normalizeStyle(Ye.value),
        "data-test": "mm-meeting-detail"
      },
      [
        d.value && !a.value ? (e.openBlock(), e.createElementBlock("p", Cm, [
          Q[9] || (Q[9] = e.createElementVNode(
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
              onClick: F
            },
            e.toDisplayString(B.$t("重试")),
            1
            /* TEXT */
          )
        ])) : a.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Tm, [
          Q[10] || (Q[10] = e.createElementVNode(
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
                ref: oe,
                class: "mm-dt__sticky",
                "data-test": "mm-meeting-steps"
              },
              [
                e.createElementVNode("div", Im, [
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
                      class: e.normalizeClass(["ss-chip", I.value]),
                      "data-test": "mm-meeting-status"
                    },
                    e.toDisplayString(_.value),
                    3
                    /* TEXT, CLASS */
                  ),
                  Q[12] || (Q[12] = e.createElementVNode(
                    "span",
                    { class: "mm-grow" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createElementVNode("ol", Mm, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(e.unref(bl), (v, k) => (e.openBlock(), e.createElementBlock("li", {
                        key: v.key,
                        class: e.normalizeClass({ done: k < O.value || M.value.status === "dispatched" && k === O.value, cur: k === O.value && M.value.status !== "dispatched", bad: k === O.value && M.value.status === "failed" }),
                        "data-test": `mm-step-${v.key}`
                      }, [
                        Q[11] || (Q[11] = e.createElementVNode(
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
                      ], 10, zm))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])
                ]),
                M.value.status === "processing" ? (e.openBlock(), e.createElementBlock("div", Am, [
                  e.createElementVNode("span", jm, [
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
                    e.toDisplayString(B.$t("处理中 · {stage} {p}%", { stage: e.unref(ct)[f.value], p: $.value })),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0)
              ],
              512
              /* NEED_PATCH */
            ),
            e.createElementVNode("div", Lm, [
              e.createElementVNode("p", Fm, [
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
                  e.toDisplayString(B.$t("主持人 {name}", { name: X(M.value.hostId) })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(Z.value),
                  1
                  /* TEXT */
                ),
                M.value.durationSec ? (e.openBlock(), e.createElementBlock(
                  "span",
                  Om,
                  e.toDisplayString(e.unref(on)(M.value.durationSec)),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createCommentVNode(" 参会人（2026-12-02 从右栏挪到基本信息这一行）：主持人排第一、带圈；多了收成「+N」 "),
              e.createElementVNode("div", Um, [
                e.createElementVNode("span", Pm, [
                  e.createTextVNode(
                    e.toDisplayString(B.$t("参会人 {n}", { n: M.value.attendeeIds.length })),
                    1
                    /* TEXT */
                  ),
                  H.value ? (e.openBlock(), e.createElementBlock(
                    "small",
                    Rm,
                    " · " + e.toDisplayString(H.value),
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
                    e.renderList(ne.value, (v) => (e.openBlock(), e.createElementBlock("span", {
                      key: v,
                      role: "listitem",
                      class: e.normalizeClass(["mm-av sm", { host: v === M.value.hostId }]),
                      style: e.normalizeStyle({ background: e.unref(Be)(X(v)).color }),
                      title: v === M.value.hostId ? B.$t("{name}（主持人）", { name: X(v) }) : X(v)
                    }, e.toDisplayString(e.unref(Be)(X(v)).text), 15, Hm))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  W.value.length ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    role: "listitem",
                    class: "mm-av sm more",
                    title: W.value.map((v) => X(v)).join(e.unref(t.t)("、")),
                    "data-test": "mm-meeting-attendees-more"
                  }, "+" + e.toDisplayString(W.value.length), 9, Km)) : e.createCommentVNode("v-if", !0)
                ], 8, qm)
              ])
            ]),
            a.value.projectStatus !== "active" ? (e.openBlock(), e.createElementBlock("p", Wm, [
              Q[13] || (Q[13] = e.createElementVNode(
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
            ge.value ? (e.openBlock(), e.createElementBlock(
              "div",
              {
                key: 1,
                class: e.normalizeClass(["mm-banner", ge.value.tone]),
                "data-test": "mm-meeting-banner"
              },
              [
                e.createElementVNode("span", Gm, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(ge.value.icon)
                    },
                    null,
                    2
                    /* CLASS */
                  )
                ]),
                e.createElementVNode("div", xm, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(ge.value.title),
                    1
                    /* TEXT */
                  ),
                  ge.value.desc ? (e.openBlock(), e.createElementBlock(
                    "small",
                    Ym,
                    e.toDisplayString(ge.value.desc),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ]),
                ge.value.actions.length ? (e.openBlock(), e.createElementBlock("div", Jm, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(ge.value.actions, (v) => (e.openBlock(), e.createElementBlock("button", {
                      key: v.key,
                      type: "button",
                      class: e.normalizeClass(["mm-btn", v.kind]),
                      disabled: !!i.value,
                      "data-test": `mm-action-${v.key}`,
                      onClick: (k) => De(v.key)
                    }, [
                      i.value === v.key ? (e.openBlock(), e.createElementBlock("i", Xm)) : e.createCommentVNode("v-if", !0),
                      e.createTextVNode(
                        e.toDisplayString(v.label),
                        1
                        /* TEXT */
                      )
                    ], 10, Qm))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])) : e.createCommentVNode("v-if", !0)
              ],
              2
              /* CLASS */
            )) : e.createCommentVNode("v-if", !0),
            e.createCommentVNode(" 指认 / 更正发言人：从提示条右侧按钮打开的弹窗（不再内嵌在纪要内容里） "),
            de.value ? (e.openBlock(), e.createBlock(Nr, {
              key: 2,
              detail: a.value,
              onChanged: P,
              onClose: Q[0] || (Q[0] = (v) => de.value = !1)
            }, null, 8, ["detail"])) : e.createCommentVNode("v-if", !0),
            J.value ? (e.openBlock(), e.createElementBlock("p", Zm, [
              Q[14] || (Q[14] = e.createElementVNode(
                "i",
                { class: "ri-history-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(J.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            ce.value ? (e.openBlock(), e.createElementBlock("p", eu, [
              Q[15] || (Q[15] = e.createElementVNode(
                "i",
                { class: "ri-user-unfollow-line" },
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
            te.value ? (e.openBlock(), e.createElementBlock("p", tu, [
              Q[16] || (Q[16] = e.createElementVNode(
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
              D.value !== "confirm" ? (e.openBlock(), e.createElementBlock(
                "button",
                {
                  key: 0,
                  type: "button",
                  class: "ss-link",
                  onClick: Q[1] || (Q[1] = (v) => _e("confirm"))
                },
                e.toDisplayString(B.$t("去处理")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])) : e.createCommentVNode("v-if", !0),
            V.value ? (e.openBlock(), e.createElementBlock("p", lu, [
              Q[17] || (Q[17] = e.createElementVNode(
                "i",
                { class: "ri-loader-4-line spin" },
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
            d.value ? (e.openBlock(), e.createElementBlock("p", nu, [
              Q[18] || (Q[18] = e.createElementVNode(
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
                ref: ve,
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
                    class: e.normalizeClass({ on: D.value === v.key }),
                    "aria-selected": D.value === v.key,
                    "data-test": `mm-dtab-${v.key}`,
                    onClick: (k) => _e(v.key)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(v.title),
                      1
                      /* TEXT */
                    ),
                    v.extra ? (e.openBlock(), e.createElementBlock(
                      "span",
                      ou,
                      e.toDisplayString(v.extra),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0)
                  ], 10, au))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ],
              512
              /* NEED_PATCH */
            ),
            e.createElementVNode("div", su, [
              e.createElementVNode("div", ru, [
                e.createCommentVNode(" 纪要内容 "),
                D.value === "minutes" ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    M.value.status === "pending_upload" || M.value.status === "processing" || M.value.status === "failed" ? (e.openBlock(), e.createBlock(ks, {
                      key: 0,
                      detail: a.value,
                      live: m.value,
                      now: h.value,
                      "wait-from": C.value,
                      onChanged: P,
                      onLog: Q[2] || (Q[2] = (v) => D.value = "files"),
                      onWait: Q[3] || (Q[3] = (v) => C.value = Date.now())
                    }, null, 8, ["detail", "live", "now", "wait-from"])) : e.createCommentVNode("v-if", !0),
                    e.createCommentVNode(" 纪要内容 = 决议 + 摘要 + 议题（2026-12-02 决议、摘要从右栏挪进来） "),
                    M.value.segments.length || !["pending_upload", "processing", "failed"].includes(M.value.status) ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.createVNode(Ur, {
                          detail: a.value,
                          wide: "",
                          onChanged: P
                        }, null, 8, ["detail"]),
                        e.createVNode(yl, {
                          view: "topics",
                          detail: a.value,
                          onChanged: P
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
                    e.createElementVNode("div", iu, [
                      e.createElementVNode(
                        "b",
                        null,
                        e.toDisplayString(B.$t("确认进度")),
                        1
                        /* TEXT */
                      ),
                      H.value ? (e.openBlock(), e.createElementBlock(
                        "span",
                        cu,
                        e.toDisplayString(H.value),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0)
                    ]),
                    M.value.confirmations.length ? (e.openBlock(), e.createElementBlock("div", mu, [
                      e.createElementVNode("table", uu, [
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
                              pu,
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
                                e.createElementVNode("span", ku, [
                                  e.createElementVNode(
                                    "span",
                                    {
                                      class: "mm-av sm",
                                      style: e.normalizeStyle({ background: e.unref(Be)(X(v.personId)).color })
                                    },
                                    e.toDisplayString(e.unref(Be)(X(v.personId)).text),
                                    5
                                    /* TEXT, STYLE */
                                  ),
                                  e.createTextVNode(
                                    e.toDisplayString(X(v.personId)),
                                    1
                                    /* TEXT */
                                  )
                                ]),
                                a.value.names[v.personId]?.left ? (e.openBlock(), e.createElementBlock(
                                  "span",
                                  gu,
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
                                fu,
                                e.toDisplayString(S(v.personId)),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("td", null, [
                                v.status === "confirmed" && v.proxy ? (e.openBlock(), e.createElementBlock("span", {
                                  key: 0,
                                  class: "ss-chip ok",
                                  title: B.$t("{name} 于 {t} 操作", { name: X(v.proxy.by), t: e.unref(qe)(v.proxy.at) })
                                }, e.toDisplayString(v.proxy.mode === "skip" ? B.$t("已跳过（离职）") : B.$t("主持人代确认")), 9, yu)) : v.status === "confirmed" ? (e.openBlock(), e.createElementBlock(
                                  "span",
                                  Eu,
                                  e.toDisplayString(B.$t("已确认")),
                                  1
                                  /* TEXT */
                                )) : v.returnedAt ? (e.openBlock(), e.createElementBlock("span", {
                                  key: 2,
                                  class: "ss-chip bad",
                                  title: v.returnNote || ""
                                }, e.toDisplayString(B.$t("被退回")), 9, $u)) : (e.openBlock(), e.createElementBlock(
                                  "span",
                                  Nu,
                                  e.toDisplayString(B.$t("未确认")),
                                  1
                                  /* TEXT */
                                )),
                                v.returnedAt && v.returnNote && v.status !== "confirmed" ? (e.openBlock(), e.createElementBlock(
                                  "small",
                                  Vu,
                                  e.toDisplayString(v.returnNote),
                                  1
                                  /* TEXT */
                                )) : e.createCommentVNode("v-if", !0),
                                v.proxy?.note ? (e.openBlock(), e.createElementBlock(
                                  "small",
                                  hu,
                                  e.toDisplayString(v.proxy.note),
                                  1
                                  /* TEXT */
                                )) : e.createCommentVNode("v-if", !0),
                                x(v) ? (e.openBlock(), e.createElementBlock("span", bu, [
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "ss-link",
                                    disabled: !!i.value,
                                    "data-test": `mm-proxy-confirm-${v.personId}`,
                                    onClick: (k) => Ee(v.personId, "confirm")
                                  }, e.toDisplayString(B.$t("代为确认")), 9, _u),
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "ss-link",
                                    disabled: !!i.value,
                                    "data-test": `mm-proxy-skip-${v.personId}`,
                                    onClick: (k) => Ee(v.personId, "skip")
                                  }, e.toDisplayString(B.$t("跳过")), 9, Bu)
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
                            ], 8, vu))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ])
                      ])
                    ])) : (e.openBlock(), e.createElementBlock(
                      "p",
                      du,
                      e.toDisplayString(B.$t("转写和发言人识别完成后，这里显示每位发言人的确认状态")),
                      1
                      /* TEXT */
                    )),
                    M.value.confirmations.length ? (e.openBlock(), e.createElementBlock(
                      "small",
                      wu,
                      e.toDisplayString(B.$t("超过 {h} 小时未确认，系统自动催办（只提醒，不改状态）；全员确认后自动进入主持人终审。", { h: w.value })),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0),
                    e.createElementVNode("div", Su, [
                      e.createElementVNode(
                        "b",
                        null,
                        e.toDisplayString(B.$t("发言")),
                        1
                        /* TEXT */
                      )
                    ]),
                    M.value.segments.length ? (e.openBlock(), e.createBlock(yl, {
                      key: 4,
                      view: "speeches",
                      detail: a.value,
                      anchor: E.value,
                      "anchor-seq": u.value,
                      onChanged: P
                    }, null, 8, ["detail", "anchor", "anchor-seq"])) : (e.openBlock(), e.createElementBlock(
                      "p",
                      Du,
                      e.toDisplayString(B.$t("还没有转写内容")),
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
                    e.createElementVNode("div", Cu, [
                      e.createElementVNode(
                        "b",
                        null,
                        e.toDisplayString(B.$t("上传的文件")),
                        1
                        /* TEXT */
                      ),
                      Q[19] || (Q[19] = e.createElementVNode(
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
                        onClick: Q[4] || (Q[4] = (v) => De("pick"))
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
                      ], 8, Tu)) : e.createCommentVNode("v-if", !0),
                      A.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 1,
                        type: "button",
                        class: "ss-btn sm",
                        disabled: !!i.value,
                        "data-test": "mm-files-export-audio",
                        onClick: Q[5] || (Q[5] = (v) => fe())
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
                      ], 8, Iu)) : e.createCommentVNode("v-if", !0),
                      ee.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 2,
                        type: "button",
                        class: "ss-btn sm",
                        disabled: !!i.value,
                        "data-test": "mm-reprocess",
                        title: B.$t("换了更准的转写模型后，用现在的模型把这场会议重新转写一遍"),
                        onClick: Q[6] || (Q[6] = (v) => De("reprocess"))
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
                      ], 8, Mu)) : e.createCommentVNode("v-if", !0)
                    ]),
                    M.value.files.length ? (e.openBlock(), e.createElementBlock("div", Au, [
                      e.createElementVNode("table", ju, [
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
                              Lu,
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
                                e.toDisplayString(e.unref(rl)[v.kind] || v.kind),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "td",
                                Fu,
                                e.toDisplayString(e.unref(an)(v.size)),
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
                                  onClick: (k) => fe(v.id)
                                }, e.toDisplayString(B.$t("导出")), 9, Ou)) : (e.openBlock(), e.createElementBlock("span", Uu, "-"))
                              ])
                            ]))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ])
                      ])
                    ])) : (e.openBlock(), e.createElementBlock(
                      "p",
                      zu,
                      e.toDisplayString(B.$t("还没有上传文件")),
                      1
                      /* TEXT */
                    )),
                    e.createElementVNode("div", Pu, [
                      e.createElementVNode(
                        "b",
                        null,
                        e.toDisplayString(B.$t("处理记录")),
                        1
                        /* TEXT */
                      ),
                      M.value.process ? (e.openBlock(), e.createElementBlock("span", Ru, [
                        e.createTextVNode(
                          e.toDisplayString(B.$t("{stage} · {p}%", { stage: e.unref(ct)[M.value.process.stage], p: Math.round(M.value.process.progress || 0) })),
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
                      Q[20] || (Q[20] = e.createElementVNode(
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
                        onClick: Q[7] || (Q[7] = (v) => De("retry"))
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
                      ], 8, qu)) : e.createCommentVNode("v-if", !0)
                    ]),
                    M.value.process?.error ? (e.openBlock(), e.createElementBlock("p", Hu, [
                      Q[21] || (Q[21] = e.createElementVNode(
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
                    M.value.process?.log?.length ? (e.openBlock(), e.createElementBlock("ol", Wu, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(M.value.process.log, (v, k) => (e.openBlock(), e.createElementBlock("li", { key: k }, [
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
                      Ku,
                      e.toDisplayString(B.$t("还没有处理记录")),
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
                    e.createVNode(Dm, {
                      detail: a.value,
                      "sticky-top": Ne.value + (Y.value ? ze.value : 0),
                      onSplit: Q[8] || (Q[8] = (v) => K.value = v),
                      onChanged: P
                    }, null, 8, ["detail", "sticky-top"])
                  ],
                  2112
                  /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                )) : D.value === "tasks" ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 4 },
                  [
                    e.createCommentVNode(" 关联任务 "),
                    a.value.tasks.length ? (e.openBlock(), e.createElementBlock("ul", xu, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(a.value.tasks, (v) => (e.openBlock(), e.createElementBlock("li", {
                          key: v.id,
                          onClick: (k) => e.unref(Ie)({ kind: "task", id: v.id })
                        }, [
                          e.createElementVNode("div", Ju, [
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
                          e.createElementVNode("span", Qu, [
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
                            Xu,
                            e.toDisplayString(Math.round(v.percent || 0)) + "%",
                            1
                            /* TEXT */
                          ),
                          v.overdue ? (e.openBlock(), e.createElementBlock(
                            "span",
                            Zu,
                            e.toDisplayString(B.$t("逾期 {n} 天", { n: v.overdueDays })),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          e.createElementVNode(
                            "span",
                            {
                              class: e.normalizeClass(["ss-chip", U(v)])
                            },
                            e.toDisplayString(e.unref(_l)(v.objection) || e.unref(dt)[v.status]),
                            3
                            /* TEXT, CLASS */
                          ),
                          Q[22] || (Q[22] = e.createElementVNode(
                            "i",
                            {
                              class: "ri-arrow-right-s-line",
                              "aria-hidden": "true"
                            },
                            null,
                            -1
                            /* CACHED */
                          ))
                        ], 8, Yu))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ])) : (e.openBlock(), e.createElementBlock(
                      "p",
                      Gu,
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
}), tp = /* @__PURE__ */ ke(ep, [["__scopeId", "data-v-308ebc74"]]), lp = ["aria-label"], np = { class: "mm-cd" }, ap = { class: "mm-cd__head" }, op = ["title"], sp = { class: "mm-cd__body" }, rp = {
  key: 0,
  class: "ss-note danger"
}, ip = {
  key: 1,
  class: "ss-note warn"
}, cp = { class: "ss-field" }, dp = { value: "" }, mp = ["value"], up = { class: "ss-field" }, pp = ["placeholder"], vp = { class: "mm-cd__row" }, kp = { class: "ss-field" }, gp = { class: "ss-field" }, fp = {
  class: "mm-cd__seg",
  role: "radiogroup"
}, yp = ["aria-checked", "data-test", "onClick"], Ep = { class: "ss-field" }, $p = { class: "ss-muted" }, Np = { class: "ss-field" }, Vp = { class: "ss-muted" }, hp = {
  key: 0,
  class: "mm-cd__chips"
}, bp = ["title", "onClick"], _p = { class: "mm-cd__picker" }, Bp = { class: "mm-cd__search" }, wp = ["placeholder"], Sp = { class: "mm-cd__groups" }, Dp = { class: "mm-cd__ghead" }, Cp = ["onClick"], Tp = ["data-test"], Ip = ["checked", "disabled", "onChange"], Mp = {
  key: 0,
  class: "mm-cd__none"
}, zp = { class: "ss-muted" }, Ap = {
  key: 2,
  class: "ss-note danger"
}, jp = { class: "mm-cd__foot" }, Lp = { class: "ss-muted" }, Fp = ["disabled"], Op = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingCreateDialog",
  props: {
    projectId: {}
  },
  emits: ["close", "created"],
  setup(l, { emit: s }) {
    const n = l, r = s, p = ["offline", "tencent", "zoom"], o = we.useNotificationStore(), c = e.ref([]), a = e.ref({ depts: [], people: [] }), d = e.ref(!1), i = e.ref(""), y = e.ref(""), N = e.ref(!1), g = e.ref(""), V = e.ref(/* @__PURE__ */ new Set());
    function D() {
      const f = /* @__PURE__ */ new Date();
      return f.setMinutes(0, 0, 0), f.setHours(f.getHours() + 1), f.getTime();
    }
    const E = e.reactive({
      projectId: n.projectId || "",
      title: "",
      time: ln(D()),
      source: "offline",
      hostId: ye.value?.me?.person?.id || ""
    }), u = e.computed(() => Sl(a.value, g.value)), m = e.computed(() => {
      const f = new Set(V.value);
      return E.hostId && f.add(E.hostId), a.value.people.filter(($) => f.has($.id));
    }), h = e.computed(() => m.value.length);
    function C(f) {
      if (f === E.hostId) return;
      const $ = new Set(V.value);
      $.has(f) ? $.delete(f) : $.add(f), V.value = $;
    }
    function M(f) {
      const $ = new Set(V.value), z = f.every((A) => $.has(A.id));
      for (const A of f)
        A.id !== E.hostId && (z ? $.delete(A.id) : $.add(A.id));
      V.value = $;
    }
    function T() {
      N.value || r("close");
    }
    const w = e.ref(!1);
    function O(f) {
      const $ = w.value && f.target === f.currentTarget;
      w.value = !1, $ && T();
    }
    function I(f) {
      f.key === "Escape" && !f.isComposing && f.keyCode !== 229 && T();
    }
    async function _() {
      if (N.value) return;
      y.value = "";
      const f = nn(E.time);
      if (!E.projectId) {
        y.value = t.t("请选择所属项目");
        return;
      }
      if (!E.title.trim()) {
        y.value = t.t("请填写会议主题");
        return;
      }
      if (!Number.isFinite(f)) {
        y.value = t.t("请填写会议时间");
        return;
      }
      if (!E.hostId) {
        y.value = t.t("请选择主持人");
        return;
      }
      const $ = [.../* @__PURE__ */ new Set([E.hostId, ...V.value])];
      if ($.length < 2) {
        y.value = t.t("请至少再选一位参会人");
        return;
      }
      N.value = !0;
      try {
        const z = await se("meeting.create", {
          projectId: E.projectId,
          title: E.title.trim(),
          time: f,
          source: E.source,
          hostId: E.hostId,
          attendeeIds: $
        });
        o.success(t.t("会议已创建，下一步上传会议文件")), r("created", z.id);
      } catch (z) {
        y.value = ie.errorMessage(z);
      } finally {
        N.value = !1;
      }
    }
    return e.onMounted(async () => {
      document.addEventListener("keydown", I);
      try {
        const [f, $] = await Promise.all([
          se("project.list", { status: "active" }),
          Qe()
        ]);
        c.value = (Array.isArray(f) ? f : []).filter((z) => !z.status || z.status === "active"), a.value = $, !E.projectId && c.value.length === 1 && (E.projectId = c.value[0].id);
      } catch (f) {
        i.value = ie.errorMessage(f);
      } finally {
        d.value = !0;
      }
    }), e.onBeforeUnmount(() => document.removeEventListener("keydown", I)), (f, $) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode("div", {
        class: "mm-dialog-overlay",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": f.$t("创建会议"),
        "data-test": "mm-create-dialog",
        onMousedown: $[5] || ($[5] = (z) => w.value = z.target === z.currentTarget),
        onMouseup: O
      }, [
        e.createElementVNode("section", np, [
          e.createElementVNode("header", ap, [
            e.createElementVNode(
              "h3",
              null,
              e.toDisplayString(f.$t("创建会议")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-cd__x",
              title: f.$t("关闭"),
              onClick: T
            }, [...$[6] || ($[6] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, op)
          ]),
          e.createElementVNode("div", sp, [
            i.value ? (e.openBlock(), e.createElementBlock("p", rp, [
              $[7] || ($[7] = e.createElementVNode(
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
            ])) : d.value && !c.value.length ? (e.openBlock(), e.createElementBlock("p", ip, [
              $[8] || ($[8] = e.createElementVNode(
                "i",
                { class: "ri-information-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(f.$t("没有进行中的项目：先在「项目」里新建项目（结项中、已归档的项目不能新建会议）。")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", cp, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(f.$t("所属项目")) + " ",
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
              e.withDirectives(e.createElementVNode(
                "select",
                {
                  "onUpdate:modelValue": $[0] || ($[0] = (z) => E.projectId = z),
                  "data-test": "mm-create-project"
                },
                [
                  e.createElementVNode(
                    "option",
                    dp,
                    e.toDisplayString(f.$t("选择项目")),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(c.value, (z) => (e.openBlock(), e.createElementBlock("option", {
                      key: z.id,
                      value: z.id
                    }, e.toDisplayString(z.name), 9, mp))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ],
                512
                /* NEED_PATCH */
              ), [
                [e.vModelSelect, E.projectId]
              ])
            ]),
            e.createElementVNode("label", up, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(f.$t("会议主题")) + " ",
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
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": $[1] || ($[1] = (z) => E.title = z),
                type: "text",
                maxlength: "80",
                placeholder: f.$t("例如：A2 量产导入第 5 次周例会"),
                "data-test": "mm-create-title"
              }, null, 8, pp), [
                [e.vModelText, E.title]
              ])
            ]),
            e.createElementVNode("div", vp, [
              e.createElementVNode("label", kp, [
                e.createElementVNode("span", null, [
                  e.createTextVNode(
                    e.toDisplayString(f.$t("会议时间")) + " ",
                    1
                    /* TEXT */
                  ),
                  $[11] || ($[11] = e.createElementVNode(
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
                    "onUpdate:modelValue": $[2] || ($[2] = (z) => E.time = z),
                    type: "datetime-local",
                    "data-test": "mm-create-time"
                  },
                  null,
                  512
                  /* NEED_PATCH */
                ), [
                  [e.vModelText, E.time]
                ])
              ]),
              e.createElementVNode("div", gp, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(f.$t("来源")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", fp, [
                  (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(p, (z) => e.createElementVNode("button", {
                      key: z,
                      type: "button",
                      role: "radio",
                      "aria-checked": E.source === z,
                      class: e.normalizeClass({ on: E.source === z }),
                      "data-test": `mm-create-source-${z}`,
                      onClick: (A) => E.source = z
                    }, e.toDisplayString(e.unref(Ht)[z]), 11, yp)),
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode("div", Ep, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(f.$t("主持人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  $p,
                  e.toDisplayString(f.$t("（默认是你，可以改；主持人负责上传、指认、终审）")),
                  1
                  /* TEXT */
                )
              ]),
              e.createVNode(mt, {
                modelValue: E.hostId,
                "onUpdate:modelValue": $[3] || ($[3] = (z) => E.hostId = z),
                people: a.value,
                "aria-label": f.$t("主持人"),
                "data-test": "mm-create-host"
              }, null, 8, ["modelValue", "people", "aria-label"])
            ]),
            e.createElementVNode("div", Np, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(f.$t("参会人")) + " ",
                  1
                  /* TEXT */
                ),
                $[12] || ($[12] = e.createElementVNode(
                  "b",
                  { class: "req" },
                  "*",
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "small",
                  Vp,
                  e.toDisplayString(f.$t("已选 {n} 人（主持人自动参会）", { n: h.value })),
                  1
                  /* TEXT */
                )
              ]),
              m.value.length ? (e.openBlock(), e.createElementBlock("div", hp, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(m.value, (z) => (e.openBlock(), e.createElementBlock("span", {
                    key: z.id,
                    class: "mm-cd__chip"
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(z.name) + " ",
                      1
                      /* TEXT */
                    ),
                    z.id !== E.hostId ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      title: f.$t("移除"),
                      onClick: (A) => C(z.id)
                    }, [...$[13] || ($[13] = [
                      e.createElementVNode(
                        "i",
                        { class: "ri-close-line" },
                        null,
                        -1
                        /* CACHED */
                      )
                    ])], 8, bp)) : e.createCommentVNode("v-if", !0)
                  ]))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", _p, [
                e.createElementVNode("label", Bp, [
                  $[14] || ($[14] = e.createElementVNode(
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
                    "onUpdate:modelValue": $[4] || ($[4] = (z) => g.value = z),
                    type: "search",
                    placeholder: f.$t("搜索姓名、职务"),
                    "data-test": "mm-create-search"
                  }, null, 8, wp), [
                    [e.vModelText, g.value]
                  ])
                ]),
                e.createElementVNode("div", Sp, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(u.value, (z) => (e.openBlock(), e.createElementBlock("div", {
                      key: z.id,
                      class: "mm-cd__group"
                    }, [
                      e.createElementVNode("div", Dp, [
                        e.createElementVNode(
                          "b",
                          null,
                          e.toDisplayString(z.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(z.people.length),
                          1
                          /* TEXT */
                        ),
                        $[15] || ($[15] = e.createElementVNode(
                          "span",
                          { class: "mm-grow" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          onClick: (A) => M(z.people)
                        }, e.toDisplayString(z.people.every((A) => V.value.has(A.id)) ? f.$t("取消全选") : f.$t("全选")), 9, Cp)
                      ]),
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(z.people, (A) => (e.openBlock(), e.createElementBlock("label", {
                          key: A.id,
                          class: "mm-cd__person",
                          "data-test": `mm-create-person-${A.id}`
                        }, [
                          e.createElementVNode("input", {
                            type: "checkbox",
                            checked: V.value.has(A.id) || A.id === E.hostId,
                            disabled: A.id === E.hostId,
                            onChange: (ee) => C(A.id)
                          }, null, 40, Ip),
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(Be)(A.name).color })
                            },
                            e.toDisplayString(e.unref(Be)(A.name).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(A.name),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(A.title || ""),
                            1
                            /* TEXT */
                          )
                        ], 8, Tp))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  d.value && !u.value.length ? (e.openBlock(), e.createElementBlock(
                    "p",
                    Mp,
                    e.toDisplayString(g.value.trim() ? f.$t("没有找到这个人") : f.$t("组织里还没有人员")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ]),
              e.createElementVNode("small", zp, [
                $[16] || ($[16] = e.createElementVNode(
                  "i",
                  { class: "ri-information-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  " " + e.toDisplayString(f.$t("找不到人员请联系管理员同步通讯录")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            y.value ? (e.openBlock(), e.createElementBlock("p", Ap, [
              $[17] || ($[17] = e.createElementVNode(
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
          e.createElementVNode("footer", jp, [
            e.createElementVNode(
              "span",
              Lp,
              e.toDisplayString(f.$t("创建后在会议详情里上传录音、录屏或文字记录")),
              1
              /* TEXT */
            ),
            $[18] || ($[18] = e.createElementVNode(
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
              e.toDisplayString(f.$t("取消")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: N.value,
              "data-test": "mm-create-submit",
              onClick: _
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(N.value ? "ri-loader-4-line spin" : "ri-add-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(f.$t("创建会议")),
                1
                /* TEXT */
              )
            ], 8, Fp)
          ])
        ])
      ], 40, lp)
    ]));
  }
}), Up = /* @__PURE__ */ ke(Op, [["__scopeId", "data-v-7ba6d1f1"]]), Pp = {
  class: "mm-meetings",
  "data-test": "mm-meetings"
}, Rp = { class: "mm-meetings__head" }, qp = { class: "mm-search" }, Hp = ["placeholder"], Kp = {
  key: 0,
  class: "ss-note danger"
}, Wp = ["title", "aria-label"], Gp = {
  class: "mm-mlist",
  "data-test": "mm-meeting-list-pane"
}, xp = { class: "mm-chips" }, Yp = ["data-test", "onClick"], Jp = {
  key: 1,
  class: "mm-mlist__state"
}, Qp = {
  key: 2,
  class: "mm-mlist__empty"
}, Xp = {
  key: 0,
  class: "mm-mlist__group"
}, Zp = ["data-test", "onClick", "onKeydown"], ev = { class: "mm-mcard__title" }, tv = { class: "mm-mcard__name" }, lv = ["title"], nv = ["disabled", "title", "aria-label", "data-test", "onClick"], av = { class: "mm-mcard__meta" }, ov = {
  key: 2,
  class: "mm-placeholder"
}, sv = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingsTab",
  emits: ["role"],
  setup(l, { expose: s, emit: n }) {
    const r = [
      { key: "all", title: t.t("全部") },
      { key: "todo", title: t.t("待我处理") },
      { key: "processing", title: t.t("处理中") },
      { key: "final", title: t.t("已定稿") }
    ], p = n, o = we.useNotificationStore(), c = e.ref("all"), a = e.ref(""), d = e.ref(!1), i = e.ref(""), y = e.ref(""), N = e.ref(!1), g = e.ref(Ut.value), V = e.ref(null), D = e.ref(null), E = e.reactive({ all: [], todo: [], processing: [], final: [] }), u = e.ref(null), { paneStyle: m } = Dl(u), h = e.computed(() => ({ all: E.all.length, todo: E.todo.length, processing: E.processing.length, final: E.final.length })), C = e.computed(() => E[c.value]), M = e.computed(() => [
      { key: "mine", title: t.t("需要我处理"), items: C.value.filter((L) => L.needsMe) },
      { key: "other", title: t.t("其他"), items: C.value.filter((L) => !L.needsMe) }
    ]);
    let T = 0, w = "";
    async function O() {
      const L = ++T;
      d.value = !0;
      try {
        const ne = a.value.trim(), W = await Promise.all(r.map((x) => se("meeting.list", { filter: x.key, ...ne ? { q: ne } : {} })));
        if (L !== T) return;
        r.forEach((x, te) => {
          E[x.key] = Array.isArray(W[te]) ? W[te] : [];
        }), y.value = "";
        const H = !E.all.some((x) => x.id === g.value) && !ne && g.value !== w;
        if (!g.value || H) {
          const x = E.all.find((te) => te.needsMe) || E.all[0];
          x ? _(x.id) : g.value = "";
        }
      } catch (ne) {
        L === T && (y.value = ie.errorMessage(ne));
      } finally {
        L === T && (d.value = !1);
      }
    }
    async function I() {
      await Promise.all([O(), D.value?.refresh?.()]);
    }
    function _(L) {
      L !== g.value && (V.value = null), g.value = L, Ut.value = L;
    }
    e.watch(g, (L) => {
      L || p("role", "");
    });
    const f = e.ref(!1), $ = e.ref(!1), z = e.computed(() => f.value && !$.value);
    e.watch(g, () => {
      f.value = !1, $.value = !1;
    }, { flush: "sync" });
    function A(L) {
      N.value = !1, c.value = "all", a.value = "", _(L), O();
    }
    async function ee(L) {
      if (i.value) return;
      const ne = L.taskCount ? t.t("确定删除会议「{title}」？该会议的文件、纪要以及关联的 {n} 项任务和通知都会一并删除，无法恢复。", { title: L.title, n: L.taskCount }) : t.t("确定删除会议「{title}」？该会议的文件、纪要和相关通知都会一并删除，无法恢复。", { title: L.title });
      if (await We(ne, { danger: !0, okText: t.t("删除") })) {
        i.value = L.id;
        try {
          await se("meeting.delete", { id: L.id }), g.value === L.id && (g.value = "", Ut.value = ""), w === L.id && (w = ""), o.success(t.t("已删除会议")), await Promise.all([O(), Ce().catch(() => {
          })]);
        } catch (W) {
          const H = ie.errorMessage(W);
          y.value = H, o.error(H);
        } finally {
          i.value = "";
        }
      }
    }
    function X() {
      const L = Fe.value;
      L.tab !== "meetings" || !L.link || L.link.kind !== "meeting" && L.link.kind !== "meeting_plan" || (E.all.some((ne) => ne.id === L.link.id) || (c.value = "all", a.value = ""), w = L.link.id, _(L.link.id), V.value = { tab: L.link.kind === "meeting_plan" ? "plan" : void 0, anchor: L.link.anchor, seq: L.seq });
    }
    e.watch(() => Fe.value.seq, X);
    let Z = null;
    return e.watch(a, () => {
      Z && clearTimeout(Z), Z = setTimeout(() => {
        Z = null, O();
      }, 250);
    }), e.onMounted(() => {
      X(), sl.value && (sl.value = !1, N.value = !0), O();
    }), e.onBeforeUnmount(() => {
      Z && clearTimeout(Z);
    }), s({ refresh: I }), (L, ne) => (e.openBlock(), e.createElementBlock("div", Pp, [
      e.createElementVNode("header", Rp, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(L.$t("会议")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(L.$t("上传会议文件后自动转写、识别发言人、整理纪要")),
          1
          /* TEXT */
        ),
        ne[10] || (ne[10] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", qp, [
          ne[8] || (ne[8] = e.createElementVNode(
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
            "onUpdate:modelValue": ne[0] || (ne[0] = (W) => a.value = W),
            type: "search",
            placeholder: L.$t("搜索会议、项目"),
            "data-test": "mm-meeting-search"
          }, null, 8, Hp), [
            [e.vModelText, a.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "mm-btn primary",
          "data-test": "mm-meeting-create",
          onClick: ne[1] || (ne[1] = (W) => N.value = !0)
        }, [
          ne[9] || (ne[9] = e.createElementVNode(
            "i",
            { class: "ri-add-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(L.$t("创建会议")),
            1
            /* TEXT */
          )
        ])
      ]),
      y.value ? (e.openBlock(), e.createElementBlock("p", Kp, [
        ne[11] || (ne[11] = e.createElementVNode(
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
            onClick: I
          },
          e.toDisplayString(L.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode(
        "div",
        {
          ref_key: "gridEl",
          ref: u,
          class: e.normalizeClass(["mm-meetings__grid", { "mm-meetings__grid--wide": z.value }]),
          style: e.normalizeStyle(e.unref(m))
        },
        [
          e.createCommentVNode(" 正在改执行方案时会议列表收成一条窄栏（给「左对话、右清单」腾宽度），点一下展开 "),
          z.value ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "mm-mrail",
            title: L.$t("展开会议列表"),
            "aria-label": L.$t("展开会议列表"),
            "data-test": "mm-meeting-list-expand",
            onClick: ne[2] || (ne[2] = (W) => $.value = !0)
          }, [
            ne[12] || (ne[12] = e.createElementVNode(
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
              e.toDisplayString(L.$t("会议列表")),
              1
              /* TEXT */
            )
          ], 8, Wp)) : e.createCommentVNode("v-if", !0),
          e.withDirectives(e.createElementVNode(
            "aside",
            Gp,
            [
              f.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "mm-mlist__fold",
                "data-test": "mm-meeting-list-fold",
                onClick: ne[3] || (ne[3] = (W) => $.value = !1)
              }, [
                ne[13] || (ne[13] = e.createElementVNode(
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
                  e.toDisplayString(L.$t("收起会议列表")),
                  1
                  /* TEXT */
                )
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", xp, [
                (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(r, (W) => e.createElementVNode("button", {
                    key: W.key,
                    type: "button",
                    class: e.normalizeClass(["mm-chip", { on: c.value === W.key }]),
                    "data-test": `mm-meeting-filter-${W.key}`,
                    onClick: (H) => c.value = W.key
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(W.title) + " ",
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(h.value[W.key]),
                      1
                      /* TEXT */
                    )
                  ], 10, Yp)),
                  64
                  /* STABLE_FRAGMENT */
                ))
              ]),
              d.value && !E.all.length ? (e.openBlock(), e.createElementBlock("p", Jp, [
                ne[14] || (ne[14] = e.createElementVNode(
                  "i",
                  { class: "ri-loader-4-line spin" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(L.$t("正在加载会议…")),
                  1
                  /* TEXT */
                )
              ])) : C.value.length ? (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                { key: 3 },
                e.renderList(M.value, (W) => (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  {
                    key: W.key
                  },
                  [
                    W.items.length ? (e.openBlock(), e.createElementBlock("div", Xp, [
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(W.title),
                        1
                        /* TEXT */
                      ),
                      ne[15] || (ne[15] = e.createElementVNode(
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
                      e.renderList(W.items, (H) => (e.openBlock(), e.createElementBlock("div", {
                        key: H.id,
                        role: "button",
                        tabindex: "0",
                        class: e.normalizeClass(["mm-mcard", { on: H.id === g.value }]),
                        "data-test": `mm-meeting-${H.id}`,
                        onClick: (x) => _(H.id),
                        onKeydown: [
                          e.withKeys(e.withModifiers((x) => _(H.id), ["self"]), ["enter"]),
                          e.withKeys(e.withModifiers((x) => _(H.id), ["self", "prevent"]), ["space"])
                        ]
                      }, [
                        e.createElementVNode("span", ev, [
                          e.createElementVNode(
                            "span",
                            tv,
                            e.toDisplayString(H.title),
                            1
                            /* TEXT */
                          ),
                          H.needsMe ? (e.openBlock(), e.createElementBlock("i", {
                            key: 0,
                            class: "mm-mcard__dot",
                            title: L.$t("需要我处理")
                          }, null, 8, lv)) : e.createCommentVNode("v-if", !0),
                          H.canDelete !== !1 ? (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "mm-mcard__del",
                            disabled: i.value === H.id,
                            title: L.$t("删除会议"),
                            "aria-label": L.$t("删除会议"),
                            "data-test": `mm-meeting-delete-${H.id}`,
                            onClick: e.withModifiers((x) => ee(H), ["stop"])
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(i.value === H.id ? "ri-loader-4-line spin" : "ri-delete-bin-line"),
                                "aria-hidden": "true"
                              },
                              null,
                              2
                              /* CLASS */
                            )
                          ], 8, nv)) : e.createCommentVNode("v-if", !0)
                        ]),
                        e.createElementVNode("span", av, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(H.projectName) + " · " + e.toDisplayString(e.unref(Bt)(H.time)),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "span",
                            {
                              class: e.normalizeClass(["mm-tag", e.unref(Ct)[H.status]])
                            },
                            e.toDisplayString(H.confirmText || e.unref(Lt)[H.status]),
                            3
                            /* TEXT, CLASS */
                          )
                        ])
                      ], 42, Zp))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                ))),
                128
                /* KEYED_FRAGMENT */
              )) : (e.openBlock(), e.createElementBlock("div", Qp, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(a.value.trim() ? L.$t("没有找到匹配的会议") : c.value === "all" ? L.$t("还没有参加过会议") : L.$t("这个筛选下没有会议")),
                  1
                  /* TEXT */
                ),
                c.value === "all" && !a.value.trim() ? (e.openBlock(), e.createElementBlock(
                  "button",
                  {
                    key: 0,
                    type: "button",
                    class: "ss-link",
                    onClick: ne[4] || (ne[4] = (W) => N.value = !0)
                  },
                  e.toDisplayString(L.$t("新建会议")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]))
            ],
            512
            /* NEED_PATCH */
          ), [
            [e.vShow, !z.value]
          ]),
          g.value ? (e.openBlock(), e.createBlock(tp, {
            key: g.value,
            ref_key: "detailRef",
            ref: D,
            class: "mm-meetings__detail",
            "meeting-id": g.value,
            focus: V.value,
            onWide: ne[5] || (ne[5] = (W) => f.value = W),
            onChanged: O,
            onRole: ne[6] || (ne[6] = (W) => p("role", W))
          }, null, 8, ["meeting-id", "focus"])) : (e.openBlock(), e.createElementBlock("section", ov, [
            ne[16] || (ne[16] = e.createElementVNode(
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
              e.toDisplayString(E.all.length ? L.$t("选择左侧的会议查看详情") : L.$t("新建一场会议，上传录音或文字记录后自动整理纪要")),
              1
              /* TEXT */
            )
          ]))
        ],
        6
        /* CLASS, STYLE */
      ),
      N.value ? (e.openBlock(), e.createBlock(Up, {
        key: 1,
        onClose: ne[7] || (ne[7] = (W) => N.value = !1),
        onCreated: A
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), rv = /* @__PURE__ */ ke(sv, [["__scopeId", "data-v-a41ffe33"]]), iv = ["title"], cv = { class: "mm-pc__name" }, dv = { class: "mm-pc__dept" }, mv = /* @__PURE__ */ e.defineComponent({
  __name: "PersonChip",
  props: {
    name: {},
    dept: {},
    plain: { type: Boolean }
  },
  setup(l) {
    const s = l, n = e.computed(() => Be(s.name));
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
        cv,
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
            dv,
            e.toDisplayString(l.dept),
            1
            /* TEXT */
          )
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 10, iv));
  }
}), ut = /* @__PURE__ */ ke(mv, [["__scopeId", "data-v-4f4c03f2"]]), uv = {
  class: "mm-tt__head",
  "data-test": "mm-tt-head"
}, pv = { key: 0 }, vv = {
  key: 0,
  class: "mm-tt__empty"
}, kv = { class: "mm-tt__title" }, gv = { key: 0 }, fv = { class: "mm-tt__prog" }, yv = {
  key: 0,
  class: "mm-tt__ops"
}, Ev = ["data-test", "onClick"], $v = /* @__PURE__ */ e.defineComponent({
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
    const n = l, r = s, p = e.computed(() => Gr(n.tasks));
    return (o, c) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        class: e.normalizeClass(["mm-tt", { ops: l.actions }])
      },
      [
        e.createCommentVNode(" 表头：各列可由调用方放筛选（任务页：任务名称 / 部门负责人 / 截止 / 状态） "),
        e.createElementVNode("div", uv, [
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
            pv,
            e.toDisplayString(o.$t("操作")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        p.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "p",
          vv,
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
              e.createElementVNode("span", kv, [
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
                e.createVNode(ut, {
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
                    e.toDisplayString(e.unref(Jt)(a.due)) + " ",
                    1
                    /* TEXT */
                  ),
                  a.overdue && a.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                    "small",
                    gv,
                    e.toDisplayString(o.$t("逾期 {n} 天", { n: a.overdueDays })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ],
                2
                /* CLASS */
              ),
              e.createElementVNode("span", fv, [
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
                  e.toDisplayString(e.unref(It)(a)),
                  3
                  /* TEXT, CLASS */
                )
              ]),
              l.actions ? (e.openBlock(), e.createElementBlock("span", yv, [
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
                ], 8, Ev)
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
}), Nv = /* @__PURE__ */ ke($v, [["__scopeId", "data-v-6cb6c005"]]), Vv = ["disabled", "aria-expanded", "aria-label", "title", "data-test"], hv = { class: "mm-fm__k" }, bv = { class: "mm-fm__v" }, _v = { class: "mm-fm__k" }, Bv = ["data-test"], wv = ["aria-label", "dir", "data-test"], Sv = {
  key: 0,
  class: "mm-fm-pop__search"
}, Dv = ["placeholder", "aria-label", "data-test"], Cv = ["aria-label"], Tv = { key: 0 }, Iv = ["aria-selected", "data-test"], Mv = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, zv = ["aria-selected", "title", "data-test", "onClick"], Av = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, jv = {
  key: 1,
  class: "mm-fm-pop__none"
}, Lv = 8, Nt = 6, nt = 8, Fv = /* @__PURE__ */ e.defineComponent({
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
    const r = l, p = n, o = e.ref(!1), c = e.ref(""), a = e.ref(null), d = e.ref(null), i = e.ref(null), y = e.ref("ltr"), N = e.computed(() => r.options ? r.options.find(($) => $.id === r.modelValue) : void 0), g = e.computed(() => r.active !== void 0 ? r.active : !!r.modelValue), V = e.computed(() => r.options ? r.modelValue ? N.value?.label ?? r.modelValue : r.allText || t.t("全部") : r.value || r.allText || t.t("全部")), D = e.computed(() => g.value ? t.t("{label}：{value}", { label: r.label, value: V.value }) : r.label), E = e.computed(() => {
      const $ = r.options ?? [], z = c.value.trim();
      return z ? $.filter((A) => Tl(A.label, z)) : $;
    }), u = e.computed(() => i.value ? { top: `${i.value.top}px`, left: `${i.value.left}px`, maxHeight: `${i.value.maxH}px` } : { visibility: "hidden", top: "0px", left: "0px" });
    function m() {
      const $ = a.value, z = d.value;
      if (!$ || !z) return;
      const A = $.getBoundingClientRect(), ee = window.innerWidth, X = window.innerHeight, Z = z.offsetWidth, L = z.scrollHeight;
      let W = y.value === "rtl" ? A.right - Z : A.left;
      W = Math.min(Math.max(nt, W), Math.max(nt, ee - Z - nt));
      const H = X - A.bottom - Nt - nt, x = A.top - Nt - nt, te = L > H && x > H, ce = Math.max(120, te ? x : H), J = te ? Math.max(nt, A.top - Nt - Math.min(L, ce)) : A.bottom + Nt;
      i.value = { top: Math.round(J), left: Math.round(W), maxH: Math.floor(ce) };
    }
    function h() {
      const $ = d.value;
      if (!$) return;
      $.querySelector('input, [aria-selected="true"], button, select, [tabindex]:not([tabindex="-1"])')?.focus({ preventScroll: !0 });
    }
    async function C() {
      o.value || r.disabled || (y.value = a.value?.closest("[dir]")?.getAttribute("dir") === "rtl" || getComputedStyle(a.value ?? document.body).direction === "rtl" ? "rtl" : "ltr", c.value = "", i.value = null, o.value = !0, p("open"), await e.nextTick(), m(), await e.nextTick(), h(), document.addEventListener("mousedown", w, !0), document.addEventListener("keydown", O, !0), window.addEventListener("resize", m), window.addEventListener("scroll", I, !0));
    }
    function M($ = !0) {
      o.value && (o.value = !1, i.value = null, document.removeEventListener("mousedown", w, !0), document.removeEventListener("keydown", O, !0), window.removeEventListener("resize", m), window.removeEventListener("scroll", I, !0), p("close"), $ && a.value?.focus({ preventScroll: !0 }));
    }
    function T() {
      o.value ? M() : C();
    }
    function w($) {
      const z = $.target;
      z && (d.value?.contains(z) || a.value?.contains(z)) || M(!1);
    }
    function O($) {
      $.key !== "Escape" || !o.value || ($.preventDefault(), $.stopPropagation(), M());
    }
    function I($) {
      const z = $.target;
      z && d.value?.contains(z) || m();
    }
    function _($) {
      p("update:modelValue", $), M();
    }
    function f($) {
      if ($.key === "Escape") {
        $.preventDefault(), $.stopPropagation(), M();
        return;
      }
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes($.key)) return;
      const z = [...d.value?.querySelectorAll('[role="option"]') ?? []];
      if (!z.length || $.target?.tagName === "INPUT" && ($.key === "Home" || $.key === "End")) return;
      $.preventDefault();
      const ee = z.indexOf(document.activeElement), X = $.key === "Home" ? 0 : $.key === "End" ? z.length - 1 : $.key === "ArrowDown" ? ee < 0 ? 0 : Math.min(z.length - 1, ee + 1) : ee <= 0 ? 0 : ee - 1;
      z[X]?.focus();
    }
    return e.watch([E, () => r.value], () => {
      o.value && e.nextTick(m);
    }), e.watch(() => r.disabled, ($) => {
      $ && M(!1);
    }), e.onBeforeUnmount(() => M(!1)), s({ close: M, show: C }), ($, z) => (e.openBlock(), e.createElementBlock(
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
          "aria-label": D.value,
          title: l.hint ? g.value ? `${l.hint}
${D.value}` : l.hint : D.value,
          "data-test": l.dataTest,
          onClick: T
        }, [
          l.variant === "chip" ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createElementVNode(
                "span",
                hv,
                e.toDisplayString(l.label),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                bv,
                e.toDisplayString(V.value),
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
                _v,
                e.toDisplayString(l.label),
                1
                /* TEXT */
              ),
              g.value ? (e.openBlock(), e.createElementBlock("span", {
                key: 0,
                class: "mm-fm__badge",
                "data-test": `${l.dataTest}-value`
              }, e.toDisplayString(V.value), 9, Bv)) : e.createCommentVNode("v-if", !0),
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
        ], 8, Vv),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          o.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            ref_key: "popEl",
            ref: d,
            class: "mm-fm-pop",
            role: "dialog",
            "aria-label": l.label,
            style: e.normalizeStyle(u.value),
            dir: y.value,
            "data-test": `${l.dataTest}-pop`,
            onKeydown: f
          }, [
            l.options ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                l.options.length > Lv ? (e.openBlock(), e.createElementBlock("label", Sv, [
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
                    "onUpdate:modelValue": z[0] || (z[0] = (A) => c.value = A),
                    type: "search",
                    placeholder: $.$t("搜索"),
                    "aria-label": $.$t("搜索"),
                    "data-test": `${l.dataTest}-search`
                  }, null, 8, Dv), [
                    [e.vModelText, c.value]
                  ])
                ])) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("ul", {
                  class: "mm-fm-pop__list",
                  role: "listbox",
                  "aria-label": l.label
                }, [
                  c.value.trim() ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("li", Tv, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "option",
                      class: e.normalizeClass(["mm-fm-pop__opt", { on: !l.modelValue }]),
                      "aria-selected": !l.modelValue,
                      "data-test": `${l.dataTest}-opt-all`,
                      onClick: z[1] || (z[1] = (A) => _(""))
                    }, [
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(l.allText || $.$t("全部")),
                        1
                        /* TEXT */
                      ),
                      l.modelValue ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("i", Mv))
                    ], 10, Iv)
                  ])),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(E.value, (A) => (e.openBlock(), e.createElementBlock("li", {
                      key: A.id
                    }, [
                      e.createElementVNode("button", {
                        type: "button",
                        role: "option",
                        class: e.normalizeClass(["mm-fm-pop__opt", { on: l.modelValue === A.id }]),
                        "aria-selected": l.modelValue === A.id,
                        title: A.label,
                        "data-test": `${l.dataTest}-opt-${A.id}`,
                        onClick: (ee) => _(A.id)
                      }, [
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(A.label),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(A.count),
                          1
                          /* TEXT */
                        ),
                        l.modelValue === A.id ? (e.openBlock(), e.createElementBlock("i", Av)) : e.createCommentVNode("v-if", !0)
                      ], 10, zv)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 8, Cv),
                c.value.trim() && !E.value.length ? (e.openBlock(), e.createElementBlock(
                  "p",
                  jv,
                  e.toDisplayString($.$t("没有匹配的选项")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.renderSlot($.$slots, "default", {
              key: 1,
              close: M
            }, void 0, !0)
          ], 44, wv)) : e.createCommentVNode("v-if", !0)
        ]))
      ],
      2
      /* CLASS */
    ));
  }
}), Xe = /* @__PURE__ */ ke(Fv, [["__scopeId", "data-v-76f85d7e"]]), Ov = {
  class: "mm-ob",
  "data-test": "mm-objection-panel"
}, Uv = {
  key: 0,
  class: "ss-note danger"
}, Pv = { class: "mm-ob__title" }, Rv = { class: "ss-chip" }, qv = { class: "mm-ob__sides" }, Hv = {
  class: "mm-ob__side raiser",
  "data-test": "mm-ob-raiser"
}, Kv = {
  key: 0,
  class: "strong"
}, Wv = {
  class: "mm-ob__side owner",
  "data-test": "mm-ob-owner"
}, Gv = {
  key: 0,
  class: "strong"
}, xv = {
  key: 1,
  class: "muted"
}, Yv = { key: 2 }, Jv = {
  key: 0,
  class: "mm-ob__box",
  "data-test": "mm-ob-review"
}, Qv = { class: "sub" }, Xv = { class: "mm-ob__btns" }, Zv = ["disabled"], ek = ["disabled"], tk = ["disabled"], lk = {
  key: 1,
  class: "mm-ob__box",
  "data-test": "mm-ob-reply"
}, nk = { class: "sub" }, ak = { class: "mm-ob__btns" }, ok = ["disabled"], sk = ["disabled"], rk = {
  key: 2,
  class: "mm-ob__box",
  "data-test": "mm-ob-arbitrate"
}, ik = { class: "sub" }, ck = { class: "mm-ob__btns" }, dk = ["disabled"], mk = ["disabled"], uk = ["disabled"], pk = {
  key: 3,
  class: "ss-note info"
}, vk = {
  key: 4,
  class: "mm-ob__form",
  "data-test": "mm-ob-form"
}, kk = { class: "ss-muted" }, gk = { class: "ss-field" }, fk = { class: "ss-field" }, yk = { class: "ss-field" }, Ek = { class: "ss-field" }, $k = ["placeholder"], Nk = { class: "ss-actions" }, Vk = ["disabled"], hk = {
  key: 2,
  class: "ss-empty"
}, bk = {
  key: 3,
  class: "mm-ob__hist"
}, _k = { class: "ss-chip" }, Bk = { class: "mm-ob__log" }, wk = {
  key: 0,
  class: "ss-muted"
}, Sk = {
  key: 1,
  class: "mm-tl",
  "data-test": "mm-ob-log"
}, Dk = /* @__PURE__ */ e.defineComponent({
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
    }, o = Ae.useDialog(), c = we.useNotificationStore(), a = e.ref(!1), d = e.ref(""), i = e.ref(""), y = e.ref(""), N = e.reactive({ title: "", standard: "", due: "" }), g = e.computed(() => lt(n.task) ? n.task.objection : null), V = e.computed(() => Gt(n.names, g.value?.raisedBy, n.task.assigneeName)), D = e.computed(() => {
      const I = g.value?.review;
      return I ? I.decision === "adopt" ? t.t("已采纳") : t.t("已驳回") : t.t("待复核");
    }), E = e.computed(() => !!(n.can.review || n.can.reply || n.can.escalate || n.can.arbitrate)), u = e.computed(() => {
      const I = g.value?.stage;
      return I === "review" ? t.t("等待任务负责人 {name} 复核", { name: n.task.ownerName }) : I === "dept_reply" ? t.t("任务负责人已驳回，等待部门负责人 {name} 接受驳回或提交裁决", { name: V.value }) : I === "arbitration" ? t.t("已提交裁决，等待项目负责人裁决") : "";
    }), m = e.computed(() => [...n.task.objectionHistory ?? []].sort((I, _) => (_.resolvedAt || _.raisedAt) - (I.resolvedAt || I.raisedAt))), h = e.computed(() => Xr(n.task.events));
    e.watch([() => n.task.id, () => g.value?.stage], () => {
      i.value = "", d.value = "";
    });
    function C(I) {
      Object.assign(N, ti(n.task)), y.value = "", i.value = I;
    }
    async function M(I, _, f) {
      a.value = !0, d.value = "";
      try {
        return await se(I, _), c.success(f), i.value = "", r("changed"), !0;
      } catch ($) {
        return d.value = ie.errorMessage($), !1;
      } finally {
        a.value = !1;
      }
    }
    async function T() {
      const I = n.task.id, _ = y.value.trim(), f = ei(N, n.task);
      switch (i.value) {
        case "review_adopt":
          await M("task.objection.review", { id: I, decision: "adopt", note: _, changes: f }, t.t("已采纳，任务回到待接收，等待部门负责人重新确认"));
          break;
        case "review_reject":
          await M("task.objection.review", { id: I, decision: "reject", note: _ }, t.t("已驳回，等待部门负责人回应"));
          break;
        case "arb_keep":
          await M("task.objection.arbitrate", { id: I, decision: "keep", note: _ }, t.t("已裁决：维持原方案"));
          break;
        case "arb_adjust":
          await M("task.objection.arbitrate", { id: I, decision: "adjust", note: _, changes: f }, t.t("已裁决：按异议调整"));
          break;
      }
    }
    async function w(I) {
      await o.confirm(I === "accept" ? { title: t.t("接受驳回"), message: t.t("接受后异议结束，任务回到发起前的状态，按原方案执行。") } : { title: t.t("提交裁决"), message: t.t("提交后由项目负责人裁决，裁决结果为最终结果。") }) && await M("task.objection.reply", { id: n.task.id, decision: I }, I === "accept" ? t.t("已接受驳回") : t.t("已提交项目负责人裁决"));
    }
    async function O(I) {
      const _ = await o.prompt({
        title: t.t("删除该任务"),
        message: t.t("删除后任务变为「已取消」（终态，结项时视同完成），并通知相关负责人。请写明原因："),
        placeholder: t.t("例如：该事项已并入其它任务"),
        confirmLabel: t.t("删除任务")
      });
      if (_ === null) return;
      const f = _.trim() || t.t("删除该任务");
      I === "review" ? await M("task.objection.review", { id: n.task.id, decision: "adopt", note: f, changes: { cancel: !0 } }, t.t("任务已删除")) : await M("task.objection.arbitrate", { id: n.task.id, decision: "adjust", note: f, changes: { cancel: !0 } }, t.t("任务已删除"));
    }
    return (I, _) => (e.openBlock(), e.createElementBlock("div", Ov, [
      d.value ? (e.openBlock(), e.createElementBlock("p", Uv, [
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
          e.createElementVNode("h4", Pv, [
            e.createTextVNode(
              e.toDisplayString(I.$t("当前分歧：{t}", { t: e.unref(Kt)[g.value.target] })) + " ",
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Rv,
              e.toDisplayString(g.value.kind === "change" ? I.$t("执行中申请变更") : I.$t("接收时提出异议")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", qv, [
            e.createElementVNode("article", Hv, [
              e.createElementVNode("header", null, [
                e.createElementVNode(
                  "i",
                  {
                    class: "av",
                    style: e.normalizeStyle({ background: e.unref(Be)(V.value).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(Be)(V.value).text),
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
                  e.toDisplayString(I.$t("部门负责人")),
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
              g.value.suggestion || g.value.suggestedDue ? (e.openBlock(), e.createElementBlock("p", Kv, [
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
                      e.toDisplayString(g.value.suggestion ? I.$t("，") : "") + e.toDisplayString(I.$t("建议截止调整为 {d}", { d: e.unref(Jt)(g.value.suggestedDue) })),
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
            e.createElementVNode("article", Wv, [
              e.createElementVNode("header", null, [
                e.createElementVNode(
                  "i",
                  {
                    class: "av",
                    style: e.normalizeStyle({ background: e.unref(Be)(l.task.ownerName).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(Be)(l.task.ownerName).text),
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
              g.value.review ? (e.openBlock(), e.createElementBlock(
                "p",
                Gv,
                e.toDisplayString(g.value.review.note || "—"),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "p",
                xv,
                e.toDisplayString(I.$t("还没有复核意见")),
                1
                /* TEXT */
              )),
              g.value.review ? (e.openBlock(), e.createElementBlock(
                "time",
                Yv,
                e.toDisplayString(e.unref(st)(g.value.review.at)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 任务负责人复核 "),
          l.can.review ? (e.openBlock(), e.createElementBlock("section", Jv, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(I.$t("你的复核")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              Qv,
              e.toDisplayString(I.$t("采纳后任务回到待接收，由部门负责人重新确认；驳回后由部门负责人决定接受驳回还是提交裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", Xv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: a.value,
                "data-test": "mm-ob-reject",
                onClick: _[0] || (_[0] = (f) => C("review_reject"))
              }, e.toDisplayString(I.$t("驳回并说明")), 9, Zv),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-adopt",
                onClick: _[1] || (_[1] = (f) => C("review_adopt"))
              }, e.toDisplayString(I.$t("采纳并调整")), 9, ek)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: a.value,
              "data-test": "mm-ob-delete-review",
              onClick: _[2] || (_[2] = (f) => O("review"))
            }, [
              e.createTextVNode(
                e.toDisplayString(I.$t("更多：删除该任务")) + " ",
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
            ], 8, tk)
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 部门负责人回应驳回 "),
          l.can.reply || l.can.escalate ? (e.openBlock(), e.createElementBlock("section", lk, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(I.$t("任务负责人驳回了你的异议")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              nk,
              e.toDisplayString(I.$t("接受驳回则回到发起前的状态按原方案执行；不接受可以提交项目负责人裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", ak, [
              l.can.reply ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn",
                disabled: a.value,
                "data-test": "mm-ob-accept-reject",
                onClick: _[3] || (_[3] = (f) => w("accept"))
              }, e.toDisplayString(I.$t("接受驳回")), 9, ok)) : e.createCommentVNode("v-if", !0),
              l.can.escalate ? (e.openBlock(), e.createElementBlock("button", {
                key: 1,
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-escalate",
                onClick: _[4] || (_[4] = (f) => w("escalate"))
              }, e.toDisplayString(I.$t("提交裁决")), 9, sk)) : e.createCommentVNode("v-if", !0)
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 项目负责人裁决 "),
          l.can.arbitrate ? (e.openBlock(), e.createElementBlock("section", rk, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(I.$t("你的裁决（最终结果）")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              ik,
              e.toDisplayString(I.$t("裁决后通知任务负责人和部门负责人，记入总结报告")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", ck, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: a.value,
                "data-test": "mm-ob-keep",
                onClick: _[5] || (_[5] = (f) => C("arb_keep"))
              }, e.toDisplayString(I.$t("维持原方案")), 9, dk),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-adjust",
                onClick: _[6] || (_[6] = (f) => C("arb_adjust"))
              }, e.toDisplayString(I.$t("按异议调整")), 9, mk)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: a.value,
              "data-test": "mm-ob-delete-arbitrate",
              onClick: _[7] || (_[7] = (f) => O("arbitrate"))
            }, [
              e.createTextVNode(
                e.toDisplayString(I.$t("更多：删除该任务")) + " ",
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
            ], 8, uk)
          ])) : e.createCommentVNode("v-if", !0),
          E.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", pk, [
            _[16] || (_[16] = e.createElementVNode(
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
          i.value ? (e.openBlock(), e.createElementBlock("section", vk, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(p[i.value]),
              1
              /* TEXT */
            ),
            i.value === "review_adopt" || i.value === "arb_adjust" ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  kk,
                  e.toDisplayString(I.$t("按异议改好任务内容；没改的项保持原样。")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("label", gk, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(I.$t("任务标题")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": _[8] || (_[8] = (f) => N.title = f),
                      type: "text",
                      "data-test": "mm-ob-title"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, N.title]
                  ])
                ]),
                e.createElementVNode("label", fk, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(I.$t("交付标准")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "textarea",
                    {
                      "onUpdate:modelValue": _[9] || (_[9] = (f) => N.standard = f),
                      rows: "2"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, N.standard]
                  ])
                ]),
                e.createElementVNode("label", yk, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(I.$t("截止日期")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": _[10] || (_[10] = (f) => N.due = f),
                      type: "date",
                      "data-test": "mm-ob-due"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, N.due]
                  ])
                ])
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", Ek, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(i.value === "review_reject" ? I.$t("驳回理由") : I.$t("说明（可选）")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": _[11] || (_[11] = (f) => y.value = f),
                rows: "3",
                placeholder: i.value === "review_reject" ? I.$t("写明为什么维持原方案，部门负责人会看到") : "",
                "data-test": "mm-ob-note"
              }, null, 8, $k), [
                [e.vModelText, y.value]
              ])
            ]),
            e.createElementVNode("div", Nk, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary sm",
                disabled: a.value || i.value === "review_reject" && !y.value.trim(),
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
                  e.toDisplayString(I.$t("确认")),
                  1
                  /* TEXT */
                )
              ], 8, Vk),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: _[12] || (_[12] = (f) => i.value = "")
                },
                e.toDisplayString(I.$t("取消")),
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
        hk,
        e.toDisplayString(I.$t("当前没有处理中的异议")),
        1
        /* TEXT */
      )),
      m.value.length ? (e.openBlock(), e.createElementBlock("section", bk, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(I.$t("以往的异议")),
          1
          /* TEXT */
        ),
        e.createElementVNode("ul", null, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(m.value, (f) => (e.openBlock(), e.createElementBlock("li", {
              key: f.id
            }, [
              e.createElementVNode(
                "span",
                _k,
                e.toDisplayString(f.kind === "change" ? I.$t("变更申请") : I.$t("异议")) + " · " + e.toDisplayString(e.unref(Kt)[f.target]),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(f.reason),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["ss-chip", f.outcome === "adopted" || f.outcome === "adjusted" ? "ok" : f.outcome === "cancelled" ? "bad" : ""])
                },
                e.toDisplayString(e.unref(Zr)(f.outcome)),
                3
                /* TEXT, CLASS */
              ),
              e.createElementVNode(
                "time",
                null,
                e.toDisplayString(e.unref(st)(f.resolvedAt || f.raisedAt)),
                1
                /* TEXT */
              )
            ]))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", Bk, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(I.$t("变更记录")),
          1
          /* TEXT */
        ),
        h.value.length ? (e.openBlock(), e.createElementBlock("ol", Sk, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(h.value, (f, $) => (e.openBlock(), e.createElementBlock("li", { key: $ }, [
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
                    e.toDisplayString(e.unref(Gt)(l.names, f.by, f.by)),
                    1
                    /* TEXT */
                  ),
                  e.createTextVNode(
                    " " + e.toDisplayString(e.unref(Qr)(f)),
                    1
                    /* TEXT */
                  ),
                  f.note ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(I.$t("：")) + e.toDisplayString(f.note),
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
                  e.toDisplayString(e.unref(st)(f.at)),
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
          wk,
          e.toDisplayString(I.$t("没有变更记录")),
          1
          /* TEXT */
        ))
      ])
    ]));
  }
}), Ck = /* @__PURE__ */ ke(Dk, [["__scopeId", "data-v-9d1f9a86"]]), Tk = ["aria-label"], Ik = ["aria-label"], Mk = {
  key: 0,
  class: "mm-td__loading"
}, zk = {
  key: 1,
  class: "ss-note danger"
}, Ak = { class: "mm-td__head" }, jk = { class: "mm-td__meta" }, Lk = {
  class: "mm-td__tabs",
  role: "tablist"
}, Fk = ["aria-selected", "data-test", "onClick"], Ok = ["aria-label"], Uk = { class: "mm-td__body" }, Pk = {
  key: 0,
  class: "mm-td__dl"
}, Rk = { class: "pre" }, qk = { class: "pre" }, Hk = { class: "mm-td__prog" }, Kk = { class: "mm-td__log" }, Wk = {
  key: 0,
  class: "ss-empty"
}, Gk = {
  key: 1,
  class: "mm-tl"
}, xk = {
  key: 0,
  class: "mm-tl__note"
}, Yk = {
  key: 3,
  class: "mm-td__form",
  "data-test": "mm-form-progress"
}, Jk = { class: "mm-td__range" }, Qk = { class: "mm-td__status" }, Xk = { class: "mm-tag brand" }, Zk = { class: "ss-field" }, eg = ["placeholder"], tg = { class: "ss-actions" }, lg = ["disabled"], ng = {
  key: 4,
  class: "mm-td__form",
  "data-test": "mm-form-assign"
}, ag = { class: "ss-muted" }, og = { class: "ss-field" }, sg = { class: "ss-field" }, rg = ["placeholder"], ig = { class: "ss-actions" }, cg = ["disabled"], dg = {
  key: 5,
  class: "mm-td__form",
  "data-test": "mm-form-complete"
}, mg = { class: "ss-muted" }, ug = { class: "ss-field" }, pg = ["placeholder"], vg = { class: "ss-actions" }, kg = ["disabled"], gg = {
  key: 6,
  class: "mm-td__form",
  "data-test": "mm-form-raise"
}, fg = { class: "ss-muted" }, yg = ["aria-label"], Eg = ["value"], $g = { class: "ss-field" }, Ng = ["placeholder"], Vg = { class: "ss-field" }, hg = ["placeholder"], bg = {
  key: 0,
  class: "ss-field"
}, _g = ["min"], Bg = { class: "ss-actions" }, wg = ["disabled"], Sg = {
  key: 0,
  class: "mm-td__foot"
}, Dg = ["disabled"], Cg = ["disabled"], Tg = ["disabled"], Ig = ["disabled"], Mg = ["disabled"], zg = ["disabled"], Ag = /* @__PURE__ */ e.defineComponent({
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
    ], o = we.useNotificationStore(), c = e.ref(null), a = e.ref(!1), d = e.ref(!1), i = e.ref(""), y = e.ref("detail"), N = e.ref(""), g = e.reactive({ to: "", note: "" }), V = e.ref(null), D = e.reactive({ percent: 0, note: "" }), E = e.ref(""), u = e.reactive({ target: "time", reason: "", suggestion: "", suggestedDue: "" }), m = e.computed(() => c.value?.task ?? null), h = e.computed(() => c.value?.can ?? {}), C = e.computed(() => !!m.value && lt(m.value)), M = e.computed(() => !!(h.value.accept || h.value.object || h.value.progress || h.value.complete || h.value.change || h.value.assign)), T = e.computed(() => [...m.value?.progressLog ?? []].sort((W, H) => H.at - W.at)), w = e.computed(() => h.value.object ? t.t("提出异议") : t.t("申请变更")), O = (W) => W === "done" ? "ok" : W === "in_progress" ? "brand" : W === "to_accept" ? "warn" : "";
    let I = 0, _ = !1;
    e.onBeforeUnmount(() => {
      _ = !0;
    });
    async function f(W) {
      const H = n.taskId;
      if (!H) return;
      const x = ++I;
      a.value = !0, i.value = "";
      try {
        const te = await se("task.get", { id: H });
        if (_ || x !== I || H !== n.taskId) return;
        c.value = te, r("role", ni(te.task, ye.value?.me.person?.id, te.project?.ownerId, te.can)), W && (y.value = li(te.task, te.can), N.value = "");
      } catch (te) {
        if (_ || x !== I) return;
        i.value = ie.errorMessage(te), W && (c.value = null);
      } finally {
        !_ && x === I && (a.value = !1);
      }
    }
    e.watch(() => n.taskId, () => {
      c.value = null, N.value = "", i.value = "", f(!0);
    }, { immediate: !0 }), e.watch(() => n.refreshSeq, () => {
      f(!1);
    });
    function $(W) {
      const H = m.value;
      H && (W === "progress" && Object.assign(D, { percent: Ge(H.percent), note: "" }), W === "complete" && (E.value = ""), W === "assign" && (Object.assign(g, { to: "", note: "" }), Qe().then((x) => {
        _ || (V.value = x);
      }).catch(() => {
      })), W === "raise" && Object.assign(u, { target: "time", reason: "", suggestion: "", suggestedDue: "" }), N.value = W);
    }
    async function z(W, H, x) {
      if (d.value) return;
      const te = n.taskId;
      d.value = !0, i.value = "";
      try {
        if (await se(W, H), _) return;
        o.success(x), N.value = "", n.taskId === te ? await A() : r("changed");
      } catch (ce) {
        !_ && n.taskId === te && (i.value = ie.errorMessage(ce));
      } finally {
        _ || (d.value = !1);
      }
    }
    async function A() {
      await f(!1), r("changed");
    }
    function ee() {
      return g.to ? z("task.assign", { id: n.taskId, assigneeId: g.to, note: g.note.trim() || void 0 }, t.t("已指派，对方会收到通知")) : Promise.resolve();
    }
    function X() {
      return z("task.accept", { id: n.taskId }, t.t("已接收任务"));
    }
    function Z() {
      const W = Math.max(0, Math.min(100, Math.round(Number(D.percent) || 0)));
      return z("task.progress", { id: n.taskId, percent: W, note: D.note.trim(), status: "in_progress" }, t.t("进度已更新"));
    }
    function L() {
      return z("task.complete", { id: n.taskId, note: E.value.trim() || void 0 }, t.t("已标记完成，已通知任务负责人"));
    }
    function ne() {
      const W = {
        id: n.taskId,
        target: u.target,
        reason: u.reason.trim(),
        suggestion: u.suggestion.trim()
      };
      return u.target === "time" && u.suggestedDue && (W.suggestedDue = u.suggestedDue), z("task.objection.raise", W, t.t("已提交，等待任务负责人复核")).then(() => {
        i.value || (y.value = "objection");
      });
    }
    return (W, H) => (e.openBlock(), e.createElementBlock("aside", {
      class: e.normalizeClass(["mm-td", { flat: l.inDialog }]),
      "aria-label": W.$t("任务详情"),
      "data-test": "mm-task-detail"
    }, [
      e.createElementVNode("button", {
        type: "button",
        class: "mm-td__close",
        "aria-label": W.$t("关闭"),
        "data-test": "mm-task-detail-close",
        onClick: H[0] || (H[0] = (x) => r("close"))
      }, [...H[22] || (H[22] = [
        e.createElementVNode(
          "i",
          { class: "ri-close-line" },
          null,
          -1
          /* CACHED */
        )
      ])], 8, Ik),
      a.value && !c.value ? (e.openBlock(), e.createElementBlock("p", Mk, [
        H[23] || (H[23] = e.createElementVNode(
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
      i.value ? (e.openBlock(), e.createElementBlock("p", zk, [
        H[24] || (H[24] = e.createElementVNode(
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
          e.createElementVNode("header", Ak, [
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["mm-tag", e.unref(Cl)(m.value)]),
                "data-test": "mm-task-status"
              },
              e.toDisplayString(e.unref(Wr)(m.value)),
              3
              /* TEXT, CLASS */
            ),
            e.createElementVNode(
              "h3",
              null,
              e.toDisplayString(m.value.title),
              1
              /* TEXT */
            ),
            e.createElementVNode("p", jk, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(m.value.deptName) + " · " + e.toDisplayString(m.value.assigneeName),
                1
                /* TEXT */
              ),
              H[25] || (H[25] = e.createElementVNode(
                "i",
                { "aria-hidden": "true" },
                "|",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(W.$t("任务负责人 {name}", { name: m.value.ownerName })),
                1
                /* TEXT */
              ),
              H[26] || (H[26] = e.createElementVNode(
                "i",
                { "aria-hidden": "true" },
                "|",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass({ bad: m.value.overdue })
                },
                [
                  e.createTextVNode(
                    e.toDisplayString(W.$t("截止 {d}", { d: e.unref(Jt)(m.value.due) })),
                    1
                    /* TEXT */
                  ),
                  C.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(W.$t("（处理期间照常计时）")),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0),
                  m.value.overdue && m.value.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createTextVNode(
                        " · " + e.toDisplayString(W.$t("逾期 {n} 天", { n: m.value.overdueDays })),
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
              e.renderList(p, (x) => e.createElementVNode("button", {
                key: x.key,
                type: "button",
                role: "tab",
                "aria-selected": y.value === x.key,
                class: e.normalizeClass({ on: y.value === x.key }),
                "data-test": `mm-td-tab-${x.key}`,
                onClick: (te) => y.value = x.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(x.title),
                  1
                  /* TEXT */
                ),
                x.key === "objection" && C.value ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  class: "mm-dot",
                  "aria-label": W.$t("有处理中的异议")
                }, null, 8, Ok)) : e.createCommentVNode("v-if", !0)
              ], 10, Fk)),
              64
              /* STABLE_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", Uk, [
            e.createCommentVNode(" 详情 "),
            y.value === "detail" ? (e.openBlock(), e.createElementBlock("dl", Pk, [
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(W.$t("来源会议")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: H[1] || (H[1] = (x) => e.unref(Ie)({ kind: "meeting", id: m.value.meetingId }))
                  },
                  e.toDisplayString(m.value.meetingTitle || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(W.$t("所属项目")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: H[2] || (H[2] = (x) => e.unref(Ie)({ kind: "project", id: m.value.projectId }))
                  },
                  e.toDisplayString(m.value.projectName || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(W.$t("责任部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createVNode(ut, {
                  name: m.value.assigneeName,
                  dept: m.value.deptName
                }, null, 8, ["name", "dept"])
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(W.$t("任务负责人")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createVNode(ut, {
                  name: m.value.ownerName
                }, null, 8, ["name"])
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(W.$t("执行事项")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                Rk,
                e.toDisplayString(m.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(W.$t("交付标准")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                qk,
                e.toDisplayString(m.value.standard || "—"),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(W.$t("完成时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                {
                  class: e.normalizeClass({ bad: m.value.overdue })
                },
                [
                  e.createTextVNode(
                    e.toDisplayString(m.value.due || "—"),
                    1
                    /* TEXT */
                  ),
                  m.value.overdue && m.value.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(W.$t("（逾期 {n} 天）", { n: m.value.overdueDays })),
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
                e.toDisplayString(W.$t("当前进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", Hk, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(["mm-bar", { bad: m.value.overdue }])
                  },
                  [
                    e.createElementVNode(
                      "b",
                      {
                        style: e.normalizeStyle({ width: `${e.unref(Ge)(m.value.percent)}%` })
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
                  e.toDisplayString(e.unref(Ge)(m.value.percent)) + "%",
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(W.$t("下发时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                null,
                e.toDisplayString(e.unref(xe)(m.value.createdAt)),
                1
                /* TEXT */
              ),
              m.value.acceptedAt ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  e.createElementVNode(
                    "dt",
                    null,
                    e.toDisplayString(W.$t("接收时间")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(xe)(m.value.acceptedAt)),
                    1
                    /* TEXT */
                  )
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0),
              m.value.doneAt ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 1 },
                [
                  e.createElementVNode(
                    "dt",
                    null,
                    e.toDisplayString(W.$t("完成于")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(xe)(m.value.doneAt)),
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
                e.createElementVNode("div", Kk, [
                  T.value.length ? (e.openBlock(), e.createElementBlock("ol", Gk, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(T.value, (x, te) => (e.openBlock(), e.createElementBlock("li", { key: te }, [
                        H[27] || (H[27] = e.createElementVNode(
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
                              e.toDisplayString(e.unref(Gt)(c.value.names, x.by, x.by)),
                              1
                              /* TEXT */
                            ),
                            e.createTextVNode(
                              " " + e.toDisplayString(W.$t("更新进度到 {n}%", { n: e.unref(Ge)(x.percent) })) + " · ",
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-tag sm", O(x.status)])
                              },
                              e.toDisplayString(e.unref(dt)[x.status]),
                              3
                              /* TEXT, CLASS */
                            )
                          ]),
                          x.note ? (e.openBlock(), e.createElementBlock(
                            "p",
                            xk,
                            e.toDisplayString(x.note),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          e.createElementVNode(
                            "time",
                            null,
                            e.toDisplayString(e.unref(st)(x.at)),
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
                    Wk,
                    e.toDisplayString(W.$t("还没有进度记录")),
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
                e.createVNode(Ck, {
                  task: m.value,
                  can: c.value.can,
                  names: c.value.names,
                  onChanged: A
                }, null, 8, ["task", "can", "names"])
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )),
            e.createCommentVNode(" 动作表单 "),
            N.value === "progress" ? (e.openBlock(), e.createElementBlock("section", Yk, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(W.$t("更新进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", Jk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(W.$t("完成百分比")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": H[3] || (H[3] = (x) => D.percent = x),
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
                    D.percent,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": H[4] || (H[4] = (x) => D.percent = x),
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
                    D.percent,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                H[28] || (H[28] = e.createElementVNode(
                  "em",
                  null,
                  "%",
                  -1
                  /* CACHED */
                ))
              ]),
              e.createElementVNode("p", Qk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(W.$t("状态")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  Xk,
                  e.toDisplayString(e.unref(dt).in_progress),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(m.value.status === "not_started" ? W.$t("第一次更新进度后，任务从「未开始」变为「进行中」；做完了用「标记完成」") : W.$t("做完了用「标记完成」")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("label", Zk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(W.$t("说明")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": H[5] || (H[5] = (x) => D.note = x),
                  rows: "3",
                  placeholder: W.$t("这周做了什么、遇到什么问题"),
                  "data-test": "mm-progress-note"
                }, null, 8, eg), [
                  [e.vModelText, D.note]
                ])
              ]),
              e.createElementVNode("div", tg, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: d.value,
                  "data-test": "mm-progress-submit",
                  onClick: Z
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
                    e.toDisplayString(W.$t("提交进度")),
                    1
                    /* TEXT */
                  )
                ], 8, lg),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: H[6] || (H[6] = (x) => N.value = "")
                  },
                  e.toDisplayString(W.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            N.value === "assign" ? (e.openBlock(), e.createElementBlock("section", ng, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(W.$t("指派给别人")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                ag,
                e.toDisplayString(W.$t("对方会收到「新任务待接收」的通知，接收后由对方更新进度；现在的进度和记录都保留。原来接收的人和任务负责人也会收到一条通知。")),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", og, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(W.$t("指派给")),
                  1
                  /* TEXT */
                ),
                e.createVNode(mt, {
                  modelValue: g.to,
                  "onUpdate:modelValue": H[7] || (H[7] = (x) => g.to = x),
                  people: V.value,
                  exclude: [m.value.assigneeId],
                  "aria-label": W.$t("指派给"),
                  "data-test": "mm-assign-select"
                }, null, 8, ["modelValue", "people", "exclude", "aria-label"])
              ]),
              e.createElementVNode("label", sg, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(W.$t("说明（可选）")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": H[8] || (H[8] = (x) => g.note = x),
                  rows: "2",
                  maxlength: "200",
                  placeholder: W.$t("为什么交给对方、需要注意什么"),
                  "data-test": "mm-assign-note"
                }, null, 8, rg), [
                  [e.vModelText, g.note]
                ])
              ]),
              e.createElementVNode("div", ig, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: d.value || !g.to,
                  "data-test": "mm-assign-submit",
                  onClick: ee
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(d.value ? "ri-loader-4-line spin" : "ri-user-shared-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(W.$t("确认指派")),
                    1
                    /* TEXT */
                  )
                ], 8, cg),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: H[9] || (H[9] = (x) => N.value = "")
                  },
                  e.toDisplayString(W.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            N.value === "complete" ? (e.openBlock(), e.createElementBlock("section", dg, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(W.$t("标记完成")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                mg,
                e.toDisplayString(W.$t("标记后通知任务负责人 {name}；完成后不能再改进度。", { name: m.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", ug, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(W.$t("完成说明（可选）")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": H[10] || (H[10] = (x) => E.value = x),
                  rows: "3",
                  placeholder: W.$t("交付物放在哪里、和交付标准的对照")
                }, null, 8, pg), [
                  [e.vModelText, E.value]
                ])
              ]),
              e.createElementVNode("div", vg, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: d.value,
                  "data-test": "mm-complete-submit",
                  onClick: L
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
                    e.toDisplayString(W.$t("确认完成")),
                    1
                    /* TEXT */
                  )
                ], 8, kg),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: H[11] || (H[11] = (x) => N.value = "")
                  },
                  e.toDisplayString(W.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            N.value === "raise" ? (e.openBlock(), e.createElementBlock("section", gg, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(w.value),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                fg,
                e.toDisplayString(W.$t("提交后由任务负责人 {name} 复核；处理期间任务照常计时，原截止日有效。", { name: m.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("div", {
                class: "mm-td__radios",
                role: "radiogroup",
                "aria-label": W.$t("分歧点")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(Kt), (x, te) => (e.openBlock(), e.createElementBlock(
                    "label",
                    {
                      key: te,
                      class: e.normalizeClass({ on: u.target === te })
                    },
                    [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": H[12] || (H[12] = (ce) => u.target = ce),
                        type: "radio",
                        value: te
                      }, null, 8, Eg), [
                        [e.vModelRadio, u.target]
                      ]),
                      e.createTextVNode(
                        e.toDisplayString(x),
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
              ], 8, yg),
              e.createElementVNode("label", $g, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(W.$t("原因")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": H[13] || (H[13] = (x) => u.reason = x),
                  rows: "3",
                  placeholder: W.$t("为什么按原方案做不了"),
                  "data-test": "mm-raise-reason"
                }, null, 8, Ng), [
                  [e.vModelText, u.reason]
                ])
              ]),
              e.createElementVNode("label", Vg, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(W.$t("建议")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": H[14] || (H[14] = (x) => u.suggestion = x),
                  rows: "2",
                  placeholder: W.$t("你建议怎么调整"),
                  "data-test": "mm-raise-suggestion"
                }, null, 8, hg), [
                  [e.vModelText, u.suggestion]
                ])
              ]),
              u.target === "time" ? (e.openBlock(), e.createElementBlock("label", bg, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(W.$t("建议的新截止日")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": H[15] || (H[15] = (x) => u.suggestedDue = x),
                  type: "date",
                  min: e.unref(Al)(),
                  "data-test": "mm-raise-due"
                }, null, 8, _g), [
                  [e.vModelText, u.suggestedDue]
                ])
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", Bg, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: d.value || !u.reason.trim() || !u.suggestion.trim(),
                  "data-test": "mm-raise-submit",
                  onClick: ne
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
                    e.toDisplayString(W.$t("提交")),
                    1
                    /* TEXT */
                  )
                ], 8, wg),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: H[16] || (H[16] = (x) => N.value = "")
                  },
                  e.toDisplayString(W.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          M.value && !N.value ? (e.openBlock(), e.createElementBlock("footer", Sg, [
            h.value.accept ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              disabled: d.value,
              "data-test": "mm-task-accept",
              onClick: X
            }, [
              H[29] || (H[29] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-circle-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(W.$t("接收任务")),
                1
                /* TEXT */
              )
            ], 8, Dg)) : e.createCommentVNode("v-if", !0),
            h.value.object ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: d.value,
              "data-test": "mm-task-object",
              onClick: H[17] || (H[17] = (x) => $("raise"))
            }, [
              H[30] || (H[30] = e.createElementVNode(
                "i",
                { class: "ri-question-answer-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(W.$t("提出异议")),
                1
                /* TEXT */
              )
            ], 8, Cg)) : e.createCommentVNode("v-if", !0),
            h.value.progress ? (e.openBlock(), e.createElementBlock("button", {
              key: 2,
              type: "button",
              class: "ss-btn primary",
              disabled: d.value,
              "data-test": "mm-task-progress",
              onClick: H[18] || (H[18] = (x) => $("progress"))
            }, [
              H[31] || (H[31] = e.createElementVNode(
                "i",
                { class: "ri-line-chart-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(W.$t("更新进度")),
                1
                /* TEXT */
              )
            ], 8, Tg)) : e.createCommentVNode("v-if", !0),
            h.value.complete ? (e.openBlock(), e.createElementBlock("button", {
              key: 3,
              type: "button",
              class: "ss-btn",
              disabled: d.value,
              "data-test": "mm-task-complete",
              onClick: H[19] || (H[19] = (x) => $("complete"))
            }, [
              H[32] || (H[32] = e.createElementVNode(
                "i",
                { class: "ri-check-double-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(W.$t("标记完成")),
                1
                /* TEXT */
              )
            ], 8, Ig)) : e.createCommentVNode("v-if", !0),
            h.value.change ? (e.openBlock(), e.createElementBlock("button", {
              key: 4,
              type: "button",
              class: "ss-btn ghost",
              disabled: d.value,
              "data-test": "mm-task-change",
              onClick: H[20] || (H[20] = (x) => $("raise"))
            }, [
              H[33] || (H[33] = e.createElementVNode(
                "i",
                { class: "ri-edit-2-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(W.$t("申请变更")),
                1
                /* TEXT */
              )
            ], 8, Mg)) : e.createCommentVNode("v-if", !0),
            h.value.assign ? (e.openBlock(), e.createElementBlock("button", {
              key: 5,
              type: "button",
              class: "ss-btn",
              disabled: d.value,
              "data-test": "mm-task-assign",
              onClick: H[21] || (H[21] = (x) => $("assign"))
            }, [
              H[34] || (H[34] = e.createElementVNode(
                "i",
                { class: "ri-user-shared-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(W.$t("指派")),
                1
                /* TEXT */
              )
            ], 8, zg)) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 10, Tk));
  }
}), jg = /* @__PURE__ */ ke(Ag, [["__scopeId", "data-v-51faeb24"]]), Lg = ["aria-label"], Fg = /* @__PURE__ */ e.defineComponent({
  __name: "TaskDetailDialog",
  props: {
    taskId: {},
    refreshSeq: { default: 0 }
  },
  emits: ["close", "changed", "role"],
  setup(l, { emit: s }) {
    const n = s, r = e.ref(null), p = e.ref(!1);
    let o = null;
    function c() {
      p.value && n("close"), p.value = !1;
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
          onMousedown: i[3] || (i[3] = e.withModifiers((y) => p.value = !0, ["self"])),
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
            e.createVNode(jg, {
              "task-id": l.taskId,
              "refresh-seq": l.refreshSeq,
              "in-dialog": "",
              onClose: i[0] || (i[0] = (y) => n("close")),
              onChanged: i[1] || (i[1] = (y) => n("changed")),
              onRole: i[2] || (i[2] = (y) => n("role", y))
            }, null, 8, ["task-id", "refresh-seq"])
          ], 8, Lg)
        ],
        32
        /* NEED_HYDRATION */
      )
    ]));
  }
}), Og = /* @__PURE__ */ ke(Fg, [["__scopeId", "data-v-669c4a70"]]), Ug = {
  class: "mm-tasks",
  "data-test": "mm-tasks-tab"
}, Pg = { class: "mm-pagehead" }, Rg = {
  key: 0,
  class: "ss-note danger"
}, qg = { class: "mm-tasks__card" }, Hg = { class: "mm-tasks__main" }, Kg = {
  class: "mm-tasks__bar",
  "data-test": "mm-tasks-filters"
}, Wg = ["aria-label"], Gg = ["aria-selected", "title", "data-test", "onClick"], xg = ["disabled", "aria-label", "title"], Yg = {
  key: 0,
  class: "mm-tasks__hint",
  "data-test": "mm-tasks-due-hidden"
}, Jg = { class: "mm-fm-pop__field" }, Qg = ["placeholder", "aria-label"], Xg = { class: "mm-fm-pop__foot" }, Zg = ["aria-label"], ef = ["aria-selected", "data-test", "onClick"], tf = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, lf = { class: "mm-fm-pop__cap" }, nf = ["aria-label"], af = ["max", "aria-label"], of = ["min", "aria-label"], sf = /* @__PURE__ */ e.defineComponent({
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
      { key: "any", label: t.t("不限"), days: 0 },
      { key: "last7", label: t.t("近 7 天"), days: 7 },
      { key: "last30", label: t.t("近 30 天"), days: 30 },
      { key: "next7", label: t.t("未来 7 天"), days: -7 },
      { key: "next30", label: t.t("未来 30 天"), days: -30 }
    ];
    function c(x) {
      const te = o.find((ce) => ce.key === x);
      return te ? te.key === "any" ? { dueFrom: "", dueTo: "" } : xr(te.days) : null;
    }
    function a() {
      return { projectId: "", meetingId: "", name: "", assigneeId: "", ownerId: "", status: "", ...c("any") };
    }
    const d = e.ref("all"), i = e.reactive(a()), y = e.ref([]), N = e.ref(""), g = e.ref(0), V = e.ref(!1), D = e.ref(!1), E = e.ref(""), u = n, m = e.computed(() => ({ projects: h.value, ...Yr(y.value, i) })), h = e.computed(() => {
      const x = /* @__PURE__ */ new Map();
      for (const te of y.value) {
        const ce = x.get(te.projectId) ?? { id: te.projectId, label: te.projectName || te.projectId, count: 0 };
        ce.count += 1, x.set(te.projectId, ce);
      }
      return [...x.values()];
    }), C = e.computed(() => Mt(y.value, i)), M = e.computed(() => !i.dueFrom && !i.dueTo ? 0 : Mt(y.value, i, ["due"]).length - C.value.length), T = e.computed({
      get() {
        const x = o.find((te) => {
          const ce = c(te.key);
          return ce.dueFrom === i.dueFrom && ce.dueTo === i.dueTo;
        });
        return x ? x.key : "custom";
      },
      set(x) {
        const te = c(x);
        te && Object.assign(i, te);
      }
    }), w = e.computed(() => {
      const x = o.find((J) => J.key === T.value);
      if (x) return x.label;
      const te = `${(/* @__PURE__ */ new Date()).getFullYear()}-`, ce = (J) => J.startsWith(te) ? J.slice(te.length) : J;
      return `${i.dueFrom ? ce(i.dueFrom) : "…"} ~ ${i.dueTo ? ce(i.dueTo) : "…"}`;
    }), O = e.computed(() => JSON.stringify(i) !== JSON.stringify(a())), I = e.computed(() => V.value && !D.value ? t.t("加载中…") : y.value.length ? t.t("没有符合筛选条件的任务") : p[d.value]);
    function _() {
      Object.assign(i, a());
    }
    e.watch(m, (x) => {
      i.projectId && !x.projects.some((te) => te.id === i.projectId) && (i.projectId = ""), i.meetingId && !x.meetings.some((te) => te.id === i.meetingId) && (i.meetingId = ""), i.assigneeId && !x.assignees.some((te) => te.id === i.assigneeId) && (i.assigneeId = ""), i.ownerId && !x.owners.some((te) => te.id === i.ownerId) && (i.ownerId = ""), i.status && !x.statuses.some((te) => te.id === i.status) && (i.status = "");
    });
    let f = 0;
    async function $() {
      const x = ++f;
      V.value = !0;
      try {
        const te = await se("task.list", { view: d.value });
        if (x !== f) return;
        y.value = Array.isArray(te) ? te : [], D.value = !0, E.value = "";
      } catch (te) {
        x === f && (E.value = ie.errorMessage(te));
      } finally {
        x === f && (V.value = !1);
      }
    }
    async function z() {
      g.value += 1, await $();
    }
    e.watch(d, () => {
      $();
    });
    function A(x) {
      St.value = x, u("role", x);
    }
    e.watch(N, (x) => {
      x || A("");
    });
    function ee() {
      const x = Fe.value;
      x.tab !== "tasks" || x.link?.kind !== "task" || (N.value = x.link.id);
    }
    e.watch(() => Fe.value.seq, ee);
    let X = null, Z = null, L = 0;
    function ne() {
      X && clearTimeout(X), X = setTimeout(() => {
        X = null, L = Date.now(), z();
      }, 250);
    }
    function W() {
      X || Date.now() - L < 800 || ne();
    }
    s({ refresh: W });
    let H = !1;
    return e.onMounted(async () => {
      ee(), L = Date.now(), await z(), !H && (Z = Ke((x) => {
        x.type !== "changed" || !["all", "task", "meeting", "project", "org"].includes(x.scope) || ne();
      }));
    }), e.onBeforeUnmount(() => {
      H = !0, Z?.(), Z = null, X && clearTimeout(X), St.value = "";
    }), (x, te) => (e.openBlock(), e.createElementBlock("div", Ug, [
      e.createElementVNode("header", Pg, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(x.$t("任务")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(x.$t("会议决议拆出的任务，在这里接收、跟进、处理异议")),
          1
          /* TEXT */
        )
      ]),
      E.value ? (e.openBlock(), e.createElementBlock("p", Rg, [
        te[13] || (te[13] = e.createElementVNode(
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
      e.createElementVNode("section", qg, [
        e.createElementVNode("div", Hg, [
          e.createCommentVNode(`
          筛选（2026-12-02 统一样式）：同一个筛选控件 FilterMenu。表格里有对应列的在表头筛（任务名称 / 部门负责人 / 截止 / 状态），
          没有对应列的放在顶部这一行（项目 / 会议 / 派发人）。
        `),
          e.createElementVNode("div", Kg, [
            e.createElementVNode("div", {
              class: "mm-seg",
              role: "tablist",
              "aria-label": x.$t("任务视图")
            }, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(r, (ce) => e.createElementVNode("button", {
                  key: ce.key,
                  type: "button",
                  role: "tab",
                  "aria-selected": d.value === ce.key,
                  class: e.normalizeClass({ on: d.value === ce.key }),
                  title: ce.hint,
                  "data-test": `mm-tasks-view-${ce.key}`,
                  onClick: (J) => d.value = ce.key
                }, e.toDisplayString(ce.title), 11, Gg)),
                64
                /* STABLE_FRAGMENT */
              ))
            ], 8, Wg),
            e.createVNode(Xe, {
              modelValue: i.projectId,
              "onUpdate:modelValue": te[0] || (te[0] = (ce) => i.projectId = ce),
              label: x.$t("项目"),
              options: m.value.projects,
              "data-test": "mm-tasks-project"
            }, null, 8, ["modelValue", "label", "options"]),
            e.createVNode(Xe, {
              modelValue: i.meetingId,
              "onUpdate:modelValue": te[1] || (te[1] = (ce) => i.meetingId = ce),
              label: x.$t("会议"),
              options: m.value.meetings,
              disabled: !m.value.meetings.length,
              "data-test": "mm-tasks-meeting"
            }, null, 8, ["modelValue", "label", "options", "disabled"]),
            e.createVNode(Xe, {
              modelValue: i.ownerId,
              "onUpdate:modelValue": te[2] || (te[2] = (ce) => i.ownerId = ce),
              label: x.$t("派发人"),
              options: m.value.owners,
              disabled: !m.value.owners.length,
              hint: x.$t("任务负责人（确认方案、把任务派发出去的人）"),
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
                e.toDisplayString(x.$t("重置")),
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
              disabled: V.value,
              "aria-label": x.$t("刷新"),
              title: x.$t("刷新"),
              onClick: z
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
            ], 8, xg)
          ]),
          M.value ? (e.openBlock(), e.createElementBlock("p", Yg, [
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
              e.toDisplayString(x.$t("另有 {n} 项任务的截止日期不在所选范围", { n: M.value })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "button",
              {
                type: "button",
                class: "ss-link",
                "data-test": "mm-tasks-due-clear",
                onClick: te[3] || (te[3] = (ce) => T.value = "any")
              },
              e.toDisplayString(x.$t("不限日期")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createVNode(Nv, {
            tasks: C.value,
            "selected-id": N.value,
            actions: "",
            "empty-text": I.value,
            onSelect: te[10] || (te[10] = (ce) => N.value = ce.id),
            onView: te[11] || (te[11] = (ce) => N.value = ce.id)
          }, {
            "head-title": e.withCtx(() => [
              e.createVNode(Xe, {
                variant: "head",
                label: x.$t("任务"),
                active: !!i.name.trim(),
                value: i.name.trim(),
                "data-test": "mm-tasks-name-filter"
              }, {
                default: e.withCtx(() => [
                  e.createElementVNode("label", Jg, [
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
                      "onUpdate:modelValue": te[4] || (te[4] = (ce) => i.name = ce),
                      type: "search",
                      placeholder: x.$t("任务名称（支持模糊匹配）"),
                      "aria-label": x.$t("任务名称"),
                      "data-test": "mm-tasks-name"
                    }, null, 8, Qg), [
                      [e.vModelText, i.name]
                    ])
                  ]),
                  e.createElementVNode("p", Xg, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(x.$t("连续片段、空格分开的几个词、按顺序出现的字都能找到")),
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
                        onClick: te[5] || (te[5] = (ce) => i.name = "")
                      },
                      e.toDisplayString(x.$t("清除")),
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
              e.createVNode(Xe, {
                modelValue: i.assigneeId,
                "onUpdate:modelValue": te[6] || (te[6] = (ce) => i.assigneeId = ce),
                variant: "head",
                label: x.$t("部门负责人"),
                options: m.value.assignees,
                hint: x.$t("部门负责人（接收并执行任务的人）"),
                "data-test": "mm-tasks-assignee"
              }, null, 8, ["modelValue", "label", "options", "hint"])
            ]),
            "head-due": e.withCtx(() => [
              e.createVNode(Xe, {
                variant: "head",
                label: x.$t("截止"),
                active: !!(i.dueFrom || i.dueTo),
                value: w.value,
                "data-test": "mm-tasks-due"
              }, {
                default: e.withCtx(({ close: ce }) => [
                  e.createElementVNode("ul", {
                    class: "mm-fm-pop__list",
                    role: "listbox",
                    "aria-label": x.$t("截止日期范围")
                  }, [
                    (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(o, (J) => e.createElementVNode("li", {
                        key: J.key
                      }, [
                        e.createElementVNode("button", {
                          type: "button",
                          role: "option",
                          class: e.normalizeClass(["mm-fm-pop__opt", { on: T.value === J.key }]),
                          "aria-selected": T.value === J.key,
                          "data-test": `mm-tasks-due-preset-${J.key}`,
                          onClick: (S) => {
                            T.value = J.key, ce();
                          }
                        }, [
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(J.label),
                            1
                            /* TEXT */
                          ),
                          T.value === J.key ? (e.openBlock(), e.createElementBlock("i", tf)) : e.createCommentVNode("v-if", !0)
                        ], 10, ef)
                      ])),
                      64
                      /* STABLE_FRAGMENT */
                    ))
                  ], 8, Zg),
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
                    lf,
                    e.toDisplayString(T.value === "custom" ? x.$t("自定义（已选）") : x.$t("自定义")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("div", {
                    class: "mm-fm-pop__range",
                    role: "group",
                    "aria-label": x.$t("截止日期范围")
                  }, [
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": te[7] || (te[7] = (J) => i.dueFrom = J),
                      type: "date",
                      max: i.dueTo || void 0,
                      "aria-label": x.$t("开始日期"),
                      "data-test": "mm-tasks-due-from"
                    }, null, 8, af), [
                      [e.vModelText, i.dueFrom]
                    ]),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(x.$t("至")),
                      1
                      /* TEXT */
                    ),
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": te[8] || (te[8] = (J) => i.dueTo = J),
                      type: "date",
                      min: i.dueFrom || void 0,
                      "aria-label": x.$t("结束日期"),
                      "data-test": "mm-tasks-due-to"
                    }, null, 8, of), [
                      [e.vModelText, i.dueTo]
                    ])
                  ], 8, nf)
                ]),
                _: 1
                /* STABLE */
              }, 8, ["label", "active", "value"])
            ]),
            "head-status": e.withCtx(() => [
              e.createVNode(Xe, {
                modelValue: i.status,
                "onUpdate:modelValue": te[9] || (te[9] = (ce) => i.status = ce),
                variant: "head",
                label: x.$t("状态"),
                options: m.value.statuses,
                "data-test": "mm-tasks-status"
              }, null, 8, ["modelValue", "label", "options"])
            ]),
            _: 1
            /* STABLE */
          }, 8, ["tasks", "selected-id", "empty-text"])
        ])
      ]),
      N.value ? (e.openBlock(), e.createBlock(Og, {
        key: N.value,
        "task-id": N.value,
        "refresh-seq": g.value,
        onClose: te[12] || (te[12] = (ce) => N.value = ""),
        onChanged: z,
        onRole: A
      }, null, 8, ["task-id", "refresh-seq"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), rf = /* @__PURE__ */ ke(sf, [["__scopeId", "data-v-f95668b4"]]), cf = { day: 30, week: 12, month: 4 }, df = 864e5;
function rt(l) {
  const s = new Date(l);
  return new Date(s.getFullYear(), s.getMonth(), s.getDate()).getTime();
}
function mf(l) {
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
  return Math.round((s - l) / df);
}
function uf(l) {
  return l.status === "done" ? "ok" : l.objection && l.objection.stage !== "resolved" ? "warn" : l.overdue ? "bad" : l.status === "to_accept" ? "muted" : "brand";
}
function pf(l, s) {
  const n = new Date(l);
  if (s === "month") return new Date(n.getFullYear(), n.getMonth(), 1).getTime();
  const r = (n.getDay() + 6) % 7;
  return Pe(rt(l), -r);
}
function vf(l, s) {
  const n = new Date(l);
  if (s === "month") return new Date(n.getFullYear(), n.getMonth() + 1, 1).getTime();
  const r = (7 - (n.getDay() + 6) % 7) % 7;
  return Pe(rt(l), r);
}
function Ul(l, s, n, r) {
  const p = rt(n), o = s.filter((E) => E.status !== "cancelled"), c = (E) => {
    const u = rt(E.createdAt || n), m = mf(E.due);
    let h = m !== null ? Pe(m, 1) : Math.max(Pe(p, 1), Pe(u, 1));
    h <= u && (h = Pe(u, 1));
    const C = E.status === "done" && E.doneAt ? rt(E.doneAt) : void 0, M = E.overdue && m !== null && E.status !== "done" && p >= h ? Pe(p, 1) : void 0;
    return { id: E.id, title: E.title, start: u, end: h, noDue: m === null, doneDay: C, lateUntil: M, percent: Math.max(0, Math.min(100, Math.round(E.percent || 0))), tone: uf(E), task: E };
  }, a = (E, u) => E.start - u.start || E.end - u.end || E.title.localeCompare(u.title), d = (E, u) => {
    const m = u.map(c).sort(a), h = [
      ...m.flatMap((C) => [C.start, C.end, ...C.lateUntil ? [C.lateUntil] : []]),
      ...E ? [E.day, Pe(E.day, 1)] : []
    ];
    return {
      meeting: E,
      tasks: m,
      span: m.length ? { start: Math.min(...h), end: Math.max(...h) } : null,
      done: u.filter((C) => C.status === "done").length,
      overdue: u.filter((C) => C.overdue && C.status !== "done").length
    };
  }, i = new Set(l.map((E) => E.id)), y = [...l].sort((E, u) => E.time - u.time || E.title.localeCompare(u.title)).map((E) => d({ ...E, day: rt(E.time) }, o.filter((u) => u.meetingId === E.id))), N = o.filter((E) => !i.has(E.meetingId));
  N.length && y.push(d(null, N));
  const g = [p, Pe(p, 1), ...y.flatMap((E) => [...E.span ? [E.span.start, E.span.end] : [], ...E.meeting ? [E.meeting.day] : []])], V = pf(Pe(Math.min(...g), -2), r), D = vf(Pe(Math.max(...g), 3), r);
  return { from: V, to: D, days: Ol(V, D), today: p, groups: y };
}
function kf(l, s, n) {
  const r = Ul(l, s, n, "day");
  return r.days <= 50 ? "day" : r.days <= 220 ? "week" : "month";
}
function gf(l, s) {
  const n = [];
  let r = l;
  for (; r < s; ) {
    const p = new Date(r), o = Math.min(new Date(p.getFullYear(), p.getMonth() + 1, 1).getTime(), s);
    n.push({ start: r, end: o, label: `${p.getFullYear()}-${String(p.getMonth() + 1).padStart(2, "0")}` }), r = o;
  }
  return n;
}
function ff(l, s, n) {
  if (n === "month") return [];
  const r = [];
  for (let p = l; p < s; p = Pe(p, n === "day" ? 1 : 7)) {
    const o = new Date(p);
    r.push(n === "day" ? { at: p, label: String(o.getDate()), weekend: o.getDay() === 0 || o.getDay() === 6 } : { at: p, label: `${o.getMonth() + 1}/${o.getDate()}` });
  }
  return r;
}
const yf = {
  class: "mm-gantt",
  "data-test": "mm-gantt"
}, Ef = { class: "mm-gantt__bar" }, $f = {
  class: "ss-muted",
  "data-test": "mm-gantt-summary"
}, Nf = ["aria-label"], Vf = ["aria-label"], hf = ["aria-selected", "data-test", "onClick"], bf = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-gantt-empty"
}, _f = { class: "mm-gantt__row head" }, Bf = { class: "mm-gantt__label head" }, wf = { class: "mm-gantt__track head" }, Sf = { class: "mm-gantt__months" }, Df = {
  key: 0,
  class: "mm-gantt__ticks"
}, Cf = { class: "mm-gantt__body" }, Tf = ["title"], If = ["data-test"], Mf = { class: "mm-gantt__label" }, zf = ["aria-expanded", "aria-label", "disabled", "onClick"], Af = ["title", "onClick"], jf = {
  key: 1,
  class: "mm-gantt__name static"
}, Lf = { class: "mm-gantt__track" }, Ff = ["title", "aria-label"], Of = ["data-test"], Uf = { class: "mm-gantt__label" }, Pf = ["title", "onClick"], Rf = { class: "mm-gantt__track" }, qf = ["title", "aria-label", "data-test", "onClick"], Hf = ["title", "data-test"], Kf = ["title"], Vt = 260, Wf = /* @__PURE__ */ e.defineComponent({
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
    ], r = () => s.now ?? Date.now(), p = e.ref(kf(s.meetings, s.tasks, r())), o = e.computed(() => Ul(s.meetings, s.tasks, r(), p.value)), c = e.computed(() => cf[p.value]), a = e.computed(() => o.value.days * c.value), d = e.computed(() => gf(o.value.from, o.value.to)), i = e.computed(() => ff(o.value.from, o.value.to, p.value)), y = (_) => Ol(o.value.from, _) * c.value, N = e.computed(() => s.tasks.filter((_) => _.status !== "cancelled")), g = e.computed(() => N.value.length), V = e.computed(() => N.value.filter((_) => _.status === "done").length), D = e.computed(() => N.value.filter((_) => _.overdue && _.status !== "done").length), E = e.reactive(/* @__PURE__ */ new Set()), u = (_) => _.meeting?.id || "__other", m = (_) => _.tasks.length > 0 && !E.has(u(_));
    function h(_) {
      const f = u(_);
      E.has(f) ? E.delete(f) : E.add(f);
    }
    function C(_) {
      return _ === "failed" ? "bad" : _ === "dispatched" || _ === "ended" ? "ok" : "brand";
    }
    function M(_) {
      return _.task.status === "done" ? It(_.task) : `${_.percent}% · ${It(_.task)}`;
    }
    function T(_) {
      const f = [
        _.title,
        t.t("负责人 {name}", { name: [_.task.assigneeName, _.task.deptName].filter(Boolean).join(" · ") }),
        t.t("下发 {d}", { d: Ze(_.task.createdAt) }) + " · " + (_.noDue ? t.t("没有截止日") : t.t("截止 {d}", { d: _.task.due })),
        `${M(_)}${_.task.overdue && _.task.status !== "done" ? ` · ${t.t("逾期 {n} 天", { n: _.task.overdueDays })}` : ""}`
      ];
      return _.doneDay !== void 0 && f.push(t.t("完成于 {d}", { d: Ze(_.task.doneAt) })), f.join(`
`);
    }
    const w = e.ref(null);
    function O(_ = !1) {
      const f = w.value;
      if (!f) return;
      const $ = typeof getComputedStyle == "function" && getComputedStyle(f).direction === "rtl", z = Math.max(0, y(o.value.today) - (f.clientWidth - Vt) / 3) * ($ ? -1 : 1);
      _ && typeof f.scrollTo == "function" ? f.scrollTo({ left: z, behavior: "smooth" }) : f.scrollLeft = z;
    }
    function I(_) {
      p.value = _, e.nextTick(() => O());
    }
    return e.onMounted(() => {
      e.nextTick(() => O());
    }), e.watch(w, (_) => {
      _ && e.nextTick(() => O());
    }), (_, f) => (e.openBlock(), e.createElementBlock("div", yf, [
      e.createElementVNode("div", Ef, [
        e.createElementVNode(
          "span",
          $f,
          e.toDisplayString(_.$t("{m} 场会议 · {t} 项任务（已完成 {d}，逾期 {o}）", { m: l.meetings.length, t: g.value, d: V.value, o: D.value })),
          1
          /* TEXT */
        ),
        f[9] || (f[9] = e.createElementVNode(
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
            f[1] || (f[1] = e.createElementVNode(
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
            f[2] || (f[2] = e.createElementVNode(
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
            f[3] || (f[3] = e.createElementVNode(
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
            f[4] || (f[4] = e.createElementVNode(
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
            f[5] || (f[5] = e.createElementVNode(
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
            f[6] || (f[6] = e.createElementVNode(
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
            f[7] || (f[7] = e.createElementVNode(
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
        ], 8, Nf),
        e.createElementVNode("div", {
          class: "mm-gantt__scale",
          role: "tablist",
          "aria-label": _.$t("时间刻度")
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
              onClick: (z) => I($.key)
            }, e.toDisplayString($.label), 11, hf)),
            64
            /* STABLE_FRAGMENT */
          ))
        ], 8, Vf),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-gantt-today",
          onClick: f[0] || (f[0] = ($) => O(!0))
        }, [
          f[8] || (f[8] = e.createElementVNode(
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
          ref: w,
          class: e.normalizeClass(["mm-gantt__frame", `scale-${p.value}`]),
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
              e.createElementVNode("div", _f, [
                e.createElementVNode(
                  "div",
                  Bf,
                  e.toDisplayString(_.$t("会议 / 任务")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", wf, [
                  e.createElementVNode("div", Sf, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(d.value, ($) => (e.openBlock(), e.createElementBlock(
                        "span",
                        {
                          key: $.start,
                          style: e.normalizeStyle({ insetInlineStart: `${y($.start)}px`, width: `${y($.end) - y($.start)}px` })
                        },
                        e.toDisplayString($.label),
                        5
                        /* TEXT, STYLE */
                      ))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ]),
                  i.value.length ? (e.openBlock(), e.createElementBlock("div", Df, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(i.value, ($) => (e.openBlock(), e.createElementBlock(
                        "span",
                        {
                          key: $.at,
                          class: e.normalizeClass({ we: $.weekend, today: $.at === o.value.today }),
                          style: e.normalizeStyle({ insetInlineStart: `${y($.at)}px`, width: `${p.value === "day" ? c.value : c.value * 7}px` })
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
              e.createElementVNode("div", Cf, [
                e.createElementVNode("div", {
                  class: "mm-gantt__today",
                  style: e.normalizeStyle({ insetInlineStart: `${Vt + y(o.value.today) + c.value / 2}px` }),
                  title: _.$t("今天"),
                  "aria-hidden": "true"
                }, null, 12, Tf),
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
                        e.createElementVNode("div", Mf, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "mm-gantt__fold",
                            "aria-expanded": m($),
                            "aria-label": m($) ? _.$t("收起") : _.$t("展开"),
                            disabled: !$.tasks.length,
                            onClick: (z) => h($)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(m($) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                              },
                              null,
                              2
                              /* CLASS */
                            )
                          ], 8, zf),
                          $.meeting ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: "mm-gantt__name",
                            title: _.$t("打开会议：{t}", { t: $.meeting.title }),
                            onClick: (z) => e.unref(Ie)({ kind: "meeting", id: $.meeting.id })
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
                                e.toDisplayString(e.unref(Ze)($.meeting.time)) + " · " + e.toDisplayString(e.unref(Lt)[$.meeting.status] || $.meeting.status),
                                1
                                /* TEXT */
                              ),
                              $.tasks.length ? (e.openBlock(), e.createElementBlock(
                                e.Fragment,
                                { key: 0 },
                                [
                                  e.createTextVNode(
                                    " · " + e.toDisplayString(_.$t("{d}/{n} 项完成", { d: $.done, n: $.tasks.length })),
                                    1
                                    /* TEXT */
                                  )
                                ],
                                64
                                /* STABLE_FRAGMENT */
                              )) : e.createCommentVNode("v-if", !0)
                            ])
                          ], 8, Af)) : (e.openBlock(), e.createElementBlock("span", jf, [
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
                              e.toDisplayString(_.$t("不属于上面任何一场会议")) + " · " + e.toDisplayString(_.$t("{d}/{n} 项完成", { d: $.done, n: $.tasks.length })),
                              1
                              /* TEXT */
                            )
                          ]))
                        ]),
                        e.createElementVNode("div", Lf, [
                          $.span ? (e.openBlock(), e.createElementBlock(
                            "i",
                            {
                              key: 0,
                              class: "mm-gantt__span",
                              style: e.normalizeStyle({ insetInlineStart: `${y($.span.start)}px`, width: `${y($.span.end) - y($.span.start)}px` }),
                              "aria-hidden": "true"
                            },
                            null,
                            4
                            /* STYLE */
                          )) : e.createCommentVNode("v-if", !0),
                          $.meeting ? (e.openBlock(), e.createElementBlock("i", {
                            key: 1,
                            class: e.normalizeClass(["mm-gantt__dia", C($.meeting.status)]),
                            style: e.normalizeStyle({ insetInlineStart: `${y($.meeting.day) + c.value / 2}px` }),
                            title: `${$.meeting.title} · ${e.unref(st)($.meeting.time)}`,
                            role: "img",
                            "aria-label": _.$t("{t}，{d} 开会", { t: $.meeting.title, d: e.unref(Ze)($.meeting.time) })
                          }, null, 14, Ff)) : e.createCommentVNode("v-if", !0)
                        ])
                      ], 8, If),
                      e.createCommentVNode(" 任务行 "),
                      m($) ? (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        e.renderList($.tasks, (z) => (e.openBlock(), e.createElementBlock("div", {
                          key: z.id,
                          class: "mm-gantt__row task",
                          "data-test": `mm-gantt-t-${z.id}`
                        }, [
                          e.createElementVNode("div", Uf, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "mm-gantt__name task",
                              title: _.$t("打开任务：{t}", { t: z.title }),
                              onClick: (A) => e.unref(Ie)({ kind: "task", id: z.id })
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
                            ], 8, Pf)
                          ]),
                          e.createElementVNode("div", Rf, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: e.normalizeClass(["mm-gantt__task", [z.tone, { nodue: z.noDue }]]),
                              style: e.normalizeStyle({ insetInlineStart: `${y(z.start)}px`, width: `${Math.max(c.value, y(z.end) - y(z.start))}px` }),
                              title: T(z),
                              "aria-label": T(z),
                              "data-test": `mm-gantt-bar-${z.id}`,
                              onClick: (A) => e.unref(Ie)({ kind: "task", id: z.id })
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
                            ], 14, qf),
                            z.lateUntil ? (e.openBlock(), e.createElementBlock("i", {
                              key: 0,
                              class: "mm-gantt__late",
                              style: e.normalizeStyle({ insetInlineStart: `${y(z.end)}px`, width: `${y(z.lateUntil) - y(z.end)}px` }),
                              title: _.$t("逾期 {n} 天", { n: z.task.overdueDays }),
                              "data-test": `mm-gantt-late-${z.id}`
                            }, null, 12, Hf)) : e.createCommentVNode("v-if", !0),
                            z.doneDay !== void 0 ? (e.openBlock(), e.createElementBlock("i", {
                              key: 1,
                              class: "mm-gantt__done",
                              style: e.normalizeStyle({ insetInlineStart: `${y(z.doneDay) + c.value / 2}px` }),
                              title: _.$t("完成于 {d}", { d: e.unref(Ze)(z.task.doneAt) }),
                              "aria-hidden": "true"
                            }, null, 12, Kf)) : e.createCommentVNode("v-if", !0),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-gantt__pct", z.tone]),
                                style: e.normalizeStyle({ insetInlineStart: `${Math.max(y(z.end), z.lateUntil ? y(z.lateUntil) : 0) + 6}px` })
                              },
                              e.toDisplayString(M(z)),
                              7
                              /* TEXT, CLASS, STYLE */
                            )
                          ])
                        ], 8, Of))),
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
        bf,
        e.toDisplayString(_.$t("这个项目还没有会议和任务")),
        1
        /* TEXT */
      ))
    ]));
  }
}), Gf = /* @__PURE__ */ ke(Wf, [["__scopeId", "data-v-1efd3c33"]]), xf = {
  class: "mm-rv",
  "data-test": "mm-report-view"
}, Yf = { class: "mm-rv__head" }, Jf = { class: "mm-rv__meta" }, Qf = { key: 0 }, Xf = { key: 1 }, Zf = {
  key: 2,
  class: "ok"
}, ey = ["aria-label"], ty = { key: 0 }, ly = { class: "mm-rv__hint" }, ny = ["innerHTML"], ay = /* @__PURE__ */ e.defineComponent({
  __name: "ReportView",
  props: {
    report: {},
    approverName: {}
  },
  setup(l) {
    const s = l, n = e.computed(() => s.report.stats ?? { total: 0, done: 0, cancelled: 0, overdue: 0, onTime: 0, late: 0, completionRate: 0 }), r = e.computed(() => Ot.renderMarkdown(s.report.markdown || ""));
    return (p, o) => (e.openBlock(), e.createElementBlock("article", xf, [
      e.createElementVNode("header", Yf, [
        e.createElementVNode("div", Jf, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(l.report.kind === "summary" ? p.$t("项目总结报告") : p.$t("进度汇总报告")),
            1
            /* TEXT */
          ),
          l.report.periodFrom && l.report.periodTo ? (e.openBlock(), e.createElementBlock(
            "span",
            Qf,
            e.toDisplayString(p.$t("统计区间 {a} ~ {b}", { a: e.unref(Wt)(l.report.periodFrom), b: e.unref(Wt)(l.report.periodTo) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(p.$t("生成于 {t}", { t: e.unref(xe)(l.report.generatedAt) })),
            1
            /* TEXT */
          ),
          l.report.editedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            Xf,
            e.toDisplayString(p.$t("修改于 {t}", { t: e.unref(xe)(l.report.editedAt) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          l.report.approvedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            Zf,
            e.toDisplayString(p.$t("{who} 于 {t} 审核通过", { who: l.approverName || "—", t: e.unref(xe)(l.report.approvedAt) })),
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
              e.toDisplayString(e.unref(Ge)(n.value.completionRate)) + "%",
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
          n.value.cancelled ? (e.openBlock(), e.createElementBlock("li", ty, [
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
        ], 8, ey),
        e.createElementVNode("p", ly, [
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
      }, null, 8, ny)
    ]));
  }
}), Pl = /* @__PURE__ */ ke(ay, [["__scopeId", "data-v-776da457"]]), oy = {
  class: "mm-prp",
  "data-test": "mm-project-reports"
}, sy = { class: "mm-prp__bar" }, ry = { class: "ss-muted" }, iy = ["disabled"], cy = {
  key: 0,
  class: "ss-note warn"
}, dy = {
  key: 1,
  class: "ss-note danger"
}, my = {
  key: 2,
  class: "ss-empty"
}, uy = { class: "mm-prp__stack" }, py = ["disabled", "aria-label"], vy = ["aria-label"], ky = ["tabindex", "aria-selected", "data-id", "data-test", "onClick"], gy = ["disabled", "aria-label"], fy = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectReports",
  props: {
    project: {},
    focusReportId: { default: "" },
    canGenerate: { type: Boolean, default: !1 }
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, r = s, p = we.useNotificationStore(), o = e.ref(!1), c = e.ref(""), a = e.ref(0), d = e.ref(""), i = e.ref(null);
    let y = null;
    const N = e.computed(() => {
      const I = [...n.project.weeklyReports ?? []];
      return i.value && !I.some((_) => _.id === i.value.id) && I.push(i.value), I.sort((_, f) => f.generatedAt - _.generatedAt);
    }), g = e.computed(() => N.value.find((I) => I.id === d.value) ?? N.value[0] ?? null), V = e.computed(() => ye.value?.settings.reportCycleDays ?? 7);
    e.watch([() => n.project.id, () => n.focusReportId], () => {
      d.value = n.focusReportId && N.value.some((I) => I.id === n.focusReportId) ? n.focusReportId : "";
    }, { immediate: !0 }), e.watch(() => n.project.id, () => {
      i.value = null, c.value = "";
    });
    const D = e.ref(null), E = e.reactive({ left: !1, right: !1 });
    function u() {
      const I = D.value;
      if (!I) {
        E.left = !1, E.right = !1;
        return;
      }
      const _ = I.scrollWidth - I.clientWidth, f = Math.abs(I.scrollLeft), $ = getComputedStyle(I).direction === "rtl", z = f <= 1, A = f >= _ - 1;
      E.left = _ > 1 && ($ ? !A : !z), E.right = _ > 1 && ($ ? !z : !A);
    }
    function m(I) {
      const _ = D.value;
      _ && _.scrollBy({ left: I * Math.max(160, _.clientWidth * 0.8), behavior: "smooth" });
    }
    function h(I) {
      const _ = D.value;
      !_ || _.scrollWidth <= _.clientWidth || Math.abs(I.deltaY) <= Math.abs(I.deltaX) || (_.scrollLeft += I.deltaY, I.preventDefault());
    }
    function C(I) {
      e.nextTick(() => {
        D.value?.querySelector(`[data-id="${CSS.escape(I)}"]`)?.scrollIntoView?.({ block: "nearest", inline: "nearest", behavior: "smooth" });
      });
    }
    function M(I) {
      d.value = I, C(I);
    }
    function T(I) {
      const _ = N.value;
      if (!_.length) return;
      const f = D.value ? getComputedStyle(D.value).direction === "rtl" : !1, $ = Math.max(0, _.findIndex((A) => A.id === g.value?.id));
      let z = $;
      if (I.key === "ArrowRight") z = f ? $ - 1 : $ + 1;
      else if (I.key === "ArrowLeft") z = f ? $ + 1 : $ - 1;
      else if (I.key === "Home") z = 0;
      else if (I.key === "End") z = _.length - 1;
      else return;
      I.preventDefault(), z = Math.max(0, Math.min(_.length - 1, z)), M(_[z].id), e.nextTick(() => D.value?.querySelector(`[data-id="${CSS.escape(_[z].id)}"]`)?.focus());
    }
    const w = typeof ResizeObserver < "u" ? new ResizeObserver(() => u()) : null;
    e.watch(D, (I, _) => {
      _ && w?.unobserve(_), I && w?.observe(I), u();
    }), e.onMounted(u), e.watch(() => N.value.length, () => {
      e.nextTick(u);
    }), e.watch(() => g.value?.id, (I) => {
      I && C(I);
    });
    async function O() {
      o.value = !0, c.value = "", a.value = 0;
      const I = Date.now();
      y = setInterval(() => {
        a.value = Math.floor((Date.now() - I) / 1e3);
      }, 1e3);
      try {
        const _ = await se("project.report.generate", { id: n.project.id });
        _?.id && (i.value = _, d.value = _.id), p.success(t.t("进度报告已生成")), r("changed");
      } catch (_) {
        c.value = ie.errorMessage(_);
      } finally {
        o.value = !1, y && clearInterval(y), y = null;
      }
    }
    return e.onBeforeUnmount(() => {
      y && clearInterval(y), w?.disconnect();
    }), (I, _) => (e.openBlock(), e.createElementBlock("div", oy, [
      e.createElementVNode("div", sy, [
        e.createElementVNode(
          "p",
          ry,
          e.toDisplayString(l.canGenerate ? I.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人；项目负责人也可以现在手动生成一份。", { n: V.value }) : I.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人。", { n: V.value })),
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
            e.toDisplayString(o.value ? I.$t("生成中… {s} 秒", { s: a.value }) : I.$t("生成一份进度报告")),
            1
            /* TEXT */
          )
        ], 8, iy)) : e.createCommentVNode("v-if", !0)
      ]),
      o.value && a.value > 60 ? (e.openBlock(), e.createElementBlock("p", cy, [
        _[3] || (_[3] = e.createElementVNode(
          "i",
          { class: "ri-time-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(I.$t("比平时慢，模型还在写叙述；数字已由系统算好，模型不可用时会用模板兜底。")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("p", dy, [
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
      N.value.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          e.createCommentVNode(" 上下结构（2026-12-02）：上面一行日期卡片，超出一行左右滚动选择；下面是选中的报告 "),
          e.createElementVNode("div", uy, [
            e.createElementVNode(
              "div",
              {
                class: e.normalizeClass(["mm-prp__strip", { overflow: E.left || E.right }])
              },
              [
                E.left || E.right ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "mm-prp__nav",
                  disabled: !E.left,
                  "aria-label": I.$t("向左滚动"),
                  "data-test": "mm-report-prev",
                  onClick: _[0] || (_[0] = (f) => m(-1))
                }, [..._[5] || (_[5] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-arrow-left-s-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])], 8, py)) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("ul", {
                  ref_key: "listEl",
                  ref: D,
                  class: "mm-prp__list",
                  role: "listbox",
                  "aria-orientation": "horizontal",
                  "aria-label": I.$t("进度报告列表"),
                  onScrollPassive: u,
                  onWheel: h,
                  onKeydown: T
                }, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(N.value, (f) => (e.openBlock(), e.createElementBlock("li", {
                      key: f.id
                    }, [
                      e.createElementVNode("button", {
                        type: "button",
                        role: "option",
                        tabindex: f.id === g.value?.id ? 0 : -1,
                        "aria-selected": f.id === g.value?.id,
                        class: e.normalizeClass({ on: f.id === g.value?.id }),
                        "data-id": f.id,
                        "data-test": `mm-report-${f.id}`,
                        onClick: ($) => M(f.id)
                      }, [
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(f.periodFrom && f.periodTo ? `${e.unref(Ze)(f.periodFrom)} ~ ${e.unref(Ze)(f.periodTo)}` : e.unref(xe)(f.generatedAt)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(I.$t("完成率 {p}% · 逾期 {n}", { p: e.unref(Ge)(f.stats?.completionRate), n: f.stats?.overdue ?? 0 })),
                          1
                          /* TEXT */
                        )
                      ], 10, ky)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 40, vy),
                E.left || E.right ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "mm-prp__nav",
                  disabled: !E.right,
                  "aria-label": I.$t("向右滚动"),
                  "data-test": "mm-report-next",
                  onClick: _[1] || (_[1] = (f) => m(1))
                }, [..._[6] || (_[6] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-arrow-right-s-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])], 8, gy)) : e.createCommentVNode("v-if", !0)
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
        my,
        e.toDisplayString(I.$t("还没有进度报告")),
        1
        /* TEXT */
      ))
    ]));
  }
}), yy = /* @__PURE__ */ ke(fy, [["__scopeId", "data-v-7124a69a"]]), Ey = {
  class: "mm-psm",
  "data-test": "mm-project-summary"
}, $y = {
  key: 0,
  class: "ss-note danger"
}, Ny = {
  key: 1,
  class: "ss-empty"
}, Vy = {
  key: 0,
  class: "mm-psm__wait",
  "data-test": "mm-summary-waiting"
}, hy = {
  key: 1,
  class: "mm-psm__wait failed",
  "data-test": "mm-summary-missing"
}, by = ["disabled"], _y = {
  key: 0,
  class: "ss-note info"
}, By = {
  key: 1,
  class: "mm-psm__bar"
}, wy = { class: "ss-muted" }, Sy = ["disabled"], Dy = ["disabled"], Cy = ["disabled"], Ty = { class: "ss-muted" }, Iy = ["disabled"], My = ["disabled"], zy = {
  key: 2,
  class: "ss-note info"
}, Ay = {
  key: 3,
  class: "ss-note ok"
}, jy = ["aria-label"], Ly = /* @__PURE__ */ e.defineComponent({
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
    const n = l, r = s, p = Ae.useDialog(), o = we.useNotificationStore(), c = e.ref(!1), a = e.ref(""), d = e.ref(""), i = e.ref(!1), y = e.ref(""), N = e.ref(Date.now());
    let g = null;
    const V = e.computed(() => n.project.summary ?? null), D = e.computed(() => n.members?.find((T) => T.id === V.value?.approvedBy)?.name || ""), E = e.computed(() => {
      const T = n.project.closeCheck?.at, w = T ? Math.max(0, Math.floor((N.value - T) / 1e3)) : 0;
      return T ? w > 300 ? t.t("已经 {m} 分钟了，比平时慢；可以点「重新生成」再试一次", { m: Math.floor(w / 60) }) : t.t("已用时 {s} 秒；生成完会自动显示在这里", { s: w }) : t.t("生成完会自动显示在这里");
    });
    e.watch(() => n.project.id, () => {
      i.value = !1, d.value = "";
    }), e.onMounted(() => {
      g = setInterval(() => {
        N.value = Date.now();
      }, 1e3);
    }), e.onBeforeUnmount(() => {
      g && clearInterval(g);
    });
    async function u(T, w, O, I) {
      c.value = !0, a.value = T, d.value = "";
      try {
        return await se(w, O), o.success(I), r("changed"), !0;
      } catch (_) {
        return d.value = ie.errorMessage(_), !1;
      } finally {
        c.value = !1, a.value = "";
      }
    }
    function m() {
      y.value = V.value?.markdown ?? "", i.value = !0;
    }
    async function h() {
      await u("save", "project.summary.save", { id: n.project.id, markdown: y.value }, t.t("总结报告已保存")) && (i.value = !1);
    }
    async function C(T) {
      T && !await p.confirm({
        title: t.t("重新生成总结报告"),
        message: V.value?.editedAt ? t.t("重新生成会覆盖你在线修改过的内容，确定吗？") : t.t("按当前项目数据重新生成一份总结报告？"),
        danger: !!V.value?.editedAt
      }) || await u("regen", "project.summary.regenerate", { id: n.project.id }, t.t("总结报告已重新生成"));
    }
    async function M() {
      await p.confirm({
        title: t.t("审核通过并归档"),
        message: t.t("归档后项目全部只读、不能重新激活，并通知全部项目成员。确定审核通过吗？"),
        confirmLabel: t.t("通过并归档")
      }) && await u("approve", "project.summary.approve", { id: n.project.id }, t.t("项目已归档"));
    }
    return (T, w) => (e.openBlock(), e.createElementBlock("div", Ey, [
      d.value ? (e.openBlock(), e.createElementBlock("p", $y, [
        w[4] || (w[4] = e.createElementVNode(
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
        Ny,
        e.toDisplayString(T.$t("项目还在进行中。项目负责人「发起结项」且检查通过后，AI 会在这里生成项目总结报告（概况、关键决策、任务按期 / 延期完成情况、变更与裁决记录），审核通过后归档。")),
        1
        /* TEXT */
      )) : V.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          l.generating ? (e.openBlock(), e.createElementBlock("p", _y, [
            w[8] || (w[8] = e.createElementVNode(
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
          l.project.status === "closing" && l.can.reviewSummary ? (e.openBlock(), e.createElementBlock("div", By, [
            i.value ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createElementVNode(
                  "p",
                  Ty,
                  e.toDisplayString(T.$t("直接改 Markdown 正文；统计数字以系统计算为准，不随正文修改。")),
                  1
                  /* TEXT */
                ),
                w[11] || (w[11] = e.createElementVNode(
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
                  onClick: w[2] || (w[2] = (O) => i.value = !1)
                }, e.toDisplayString(T.$t("取消")), 9, Iy),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: c.value || !y.value.trim(),
                  "data-test": "mm-summary-save",
                  onClick: h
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
                ], 8, My)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  wy,
                  e.toDisplayString(T.$t("看一遍总结，需要的话在线修改；审核通过后项目归档，全部只读，并通知项目成员。")),
                  1
                  /* TEXT */
                ),
                w[10] || (w[10] = e.createElementVNode(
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
                  onClick: m
                }, [
                  w[9] || (w[9] = e.createElementVNode(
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
                ], 8, Sy),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm",
                  disabled: c.value || l.generating,
                  "data-test": "mm-summary-regen",
                  onClick: w[1] || (w[1] = (O) => C(!0))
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
                ], 8, Dy),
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
                    e.toDisplayString(T.$t("审核通过并归档")),
                    1
                    /* TEXT */
                  )
                ], 8, Cy)
              ],
              64
              /* STABLE_FRAGMENT */
            ))
          ])) : l.project.status === "closing" ? (e.openBlock(), e.createElementBlock("p", zy, [
            w[12] || (w[12] = e.createElementVNode(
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
          ])) : l.project.status === "archived" ? (e.openBlock(), e.createElementBlock("p", Ay, [
            w[13] || (w[13] = e.createElementVNode(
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
          i.value ? e.withDirectives((e.openBlock(), e.createElementBlock("textarea", {
            key: 4,
            "onUpdate:modelValue": w[3] || (w[3] = (O) => y.value = O),
            class: "mm-psm__editor",
            rows: "24",
            "aria-label": T.$t("总结报告正文"),
            "data-test": "mm-summary-editor"
          }, null, 8, jy)), [
            [e.vModelText, y.value]
          ]) : (e.openBlock(), e.createBlock(Pl, {
            key: 5,
            report: V.value,
            "approver-name": D.value
          }, null, 8, ["report", "approver-name"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          l.generating || c.value && a.value === "regen" ? (e.openBlock(), e.createElementBlock("div", Vy, [
            w[5] || (w[5] = e.createElementVNode(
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
                e.toDisplayString(E.value),
                1
                /* TEXT */
              )
            ])
          ])) : (e.openBlock(), e.createElementBlock("div", hy, [
            w[7] || (w[7] = e.createElementVNode(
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
              onClick: w[0] || (w[0] = (O) => C(!1))
            }, [
              w[6] || (w[6] = e.createElementVNode(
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
            ], 8, by)) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      ))
    ]));
  }
}), Fy = /* @__PURE__ */ ke(Ly, [["__scopeId", "data-v-a7ff6e93"]]), Rl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/TModal.vue"];
if (!Rl) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/TModal.vue");
const jt = Rl.default, Oy = { class: "mm-pp" }, Uy = {
  key: 0,
  class: "mm-pp__chosen"
}, Py = ["aria-label", "onClick"], Ry = { key: 1 }, qy = { class: "mm-pp__search" }, Hy = ["placeholder"], Ky = ["aria-multiselectable"], Wy = { class: "mm-pp__dept" }, Gy = ["aria-selected", "disabled", "data-test", "onClick"], xy = { key: 0 }, Yy = {
  key: 1,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Jy = {
  key: 0,
  class: "mm-pp__empty"
}, Qy = /* @__PURE__ */ e.defineComponent({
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
      const g = n.modelValue;
      return Array.isArray(g) ? g : g ? [g] : [];
    }), c = (g) => o.value.includes(g), a = (g) => n.depts.find((V) => V.id === g)?.name || "", d = e.computed(() => n.people.filter((g) => !g.left)), i = e.computed(() => o.value.map((g) => n.people.find((V) => V.id === g)).filter((g) => !!g)), y = e.computed(() => {
      const g = [], V = /* @__PURE__ */ new Map();
      for (const D of d.value) {
        if (!Zt(D, a(D.deptId), p.value)) continue;
        const E = V.get(D.deptId) ?? [];
        E.push(D), V.set(D.deptId, E);
      }
      for (const D of n.depts) {
        const E = V.get(D.id);
        E?.length && g.push({ id: D.id, name: D.name, people: E }), V.delete(D.id);
      }
      for (const [D, E] of V) g.push({ id: D, name: a(D) || "—", people: E });
      return g;
    });
    function N(g) {
      if (!n.multiple) {
        r("update:modelValue", g);
        return;
      }
      if (c(g)) {
        if (n.locked?.includes(g)) return;
        r("update:modelValue", o.value.filter((V) => V !== g));
      } else
        r("update:modelValue", [...o.value, g]);
    }
    return (g, V) => (e.openBlock(), e.createElementBlock("div", Oy, [
      l.multiple && i.value.length ? (e.openBlock(), e.createElementBlock("div", Uy, [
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
                style: e.normalizeStyle({ background: e.unref(Be)(D.name).color }),
                "aria-hidden": "true"
              },
              e.toDisplayString(e.unref(Be)(D.name).text),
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
              Ry,
              e.toDisplayString(l.lockedHint || ""),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              "aria-label": g.$t("移除 {name}", { name: D.name }),
              onClick: (E) => N(D.id)
            }, [...V[1] || (V[1] = [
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
      e.createElementVNode("div", qy, [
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
          "onUpdate:modelValue": V[0] || (V[0] = (D) => p.value = D),
          type: "search",
          placeholder: g.$t("搜索姓名、部门")
        }, null, 8, Hy), [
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
          e.renderList(y.value, (D) => (e.openBlock(), e.createElementBlock("li", {
            key: D.id
          }, [
            e.createElementVNode(
              "p",
              Wy,
              e.toDisplayString(D.name),
              1
              /* TEXT */
            ),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(D.people, (E) => (e.openBlock(), e.createElementBlock("button", {
                key: E.id,
                type: "button",
                role: "option",
                class: e.normalizeClass(["mm-pp__opt", { on: c(E.id) }]),
                "aria-selected": c(E.id),
                disabled: l.locked?.includes(E.id) && c(E.id),
                "data-test": `mm-pp-${E.id}`,
                onClick: (u) => N(E.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    style: e.normalizeStyle({ background: e.unref(Be)(E.name).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(Be)(E.name).text),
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
                E.title ? (e.openBlock(), e.createElementBlock(
                  "small",
                  xy,
                  e.toDisplayString(E.title),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                c(E.id) ? (e.openBlock(), e.createElementBlock("b", Yy)) : e.createCommentVNode("v-if", !0)
              ], 10, Gy))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]))),
          128
          /* KEYED_FRAGMENT */
        )),
        y.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "li",
          Jy,
          e.toDisplayString(g.$t("没有匹配的人员")),
          1
          /* TEXT */
        ))
      ], 12, Ky)
    ]));
  }
}), tt = /* @__PURE__ */ ke(Qy, [["__scopeId", "data-v-60f28bb6"]]), Xy = {
  class: "mm-pmd",
  "data-test": "mm-project-members"
}, Zy = { class: "ss-muted" }, e1 = {
  key: 0,
  class: "ss-muted"
}, t1 = {
  key: 1,
  class: "ss-note danger",
  "data-test": "mm-pm-error"
}, l1 = ["disabled"], n1 = /* @__PURE__ */ e.defineComponent({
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
    const n = l, r = s, p = e.ref([]), o = e.ref([]), c = e.ref([]), a = e.ref(!1), d = e.ref(""), i = e.computed(() => c.value.length !== n.memberIds.length || c.value.some((g) => !n.memberIds.includes(g))), y = e.computed(() => n.memberIds.filter((g) => !c.value.includes(g)).map((g) => p.value.find((V) => V.id === g)?.name || n.members?.find((V) => V.id === g)?.name || g));
    e.watch(() => n.open, async (g) => {
      if (g) {
        c.value = [...n.memberIds], d.value = "";
        try {
          const V = await se("people.list"), D = (n.members ?? []).filter((E) => !(V?.people ?? []).some((u) => u.id === E.id)).map((E) => ({ ...E, left: !1 }));
          p.value = [...V?.people ?? [], ...D], o.value = V?.depts ?? [];
        } catch (V) {
          d.value = ie.errorMessage(V);
        }
      }
    }, { immediate: !0 });
    async function N() {
      a.value = !0, d.value = "";
      try {
        const g = [.../* @__PURE__ */ new Set([n.ownerId, ...c.value])], V = await se("project.members", { id: n.projectId, memberIds: g });
        r("saved", V);
      } catch (g) {
        d.value = ie.errorMessage(g);
      } finally {
        a.value = !1;
      }
    }
    return (g, V) => (e.openBlock(), e.createBlock(jt, {
      open: l.open,
      title: g.$t("编辑成员"),
      icon: "ri-team-line",
      size: "md",
      onClose: V[2] || (V[2] = (D) => r("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: V[1] || (V[1] = (D) => r("close"))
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
          onClick: N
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
        ], 8, l1)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", Xy, [
          e.createElementVNode(
            "p",
            Zy,
            e.toDisplayString(g.$t("项目负责人不能移除；成员还有未完成的待办或任务时也不能移除。")),
            1
            /* TEXT */
          ),
          e.createVNode(tt, {
            modelValue: c.value,
            "onUpdate:modelValue": V[0] || (V[0] = (D) => c.value = D),
            people: p.value,
            depts: o.value,
            locked: [l.ownerId],
            "locked-hint": g.$t("负责人"),
            "max-height": 300
          }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"]),
          y.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            e1,
            e.toDisplayString(g.$t("将移除：{names}", { names: y.value.join(g.$t("、")) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          d.value ? (e.openBlock(), e.createElementBlock("p", t1, [
            V[3] || (V[3] = e.createElementVNode(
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
}), a1 = /* @__PURE__ */ ke(n1, [["__scopeId", "data-v-a1802897"]]), o1 = {
  class: "mm-pd",
  "data-test": "mm-project-detail"
}, s1 = {
  key: 0,
  class: "mm-pd__loading"
}, r1 = {
  key: 1,
  class: "ss-note danger"
}, i1 = { class: "mm-pd__head" }, c1 = { class: "mm-pd__titlerow" }, d1 = ["title"], m1 = ["aria-label"], u1 = ["aria-current"], p1 = ["aria-label", "aria-expanded"], v1 = {
  key: 0,
  class: "mm-more__menu",
  role: "menu"
}, k1 = ["disabled"], g1 = ["disabled"], f1 = { class: "mm-pd__metarow" }, y1 = { class: "mm-pd__meta" }, E1 = ["aria-label"], $1 = ["title", "aria-label"], N1 = ["title"], V1 = {
  key: 0,
  class: "mm-pd__fail",
  "data-test": "mm-close-fail"
}, h1 = ["aria-label"], b1 = { class: "ss-muted" }, _1 = { class: "mm-block-list" }, B1 = { class: "t" }, w1 = ["onClick"], S1 = {
  class: "mm-pd__tabs",
  role: "tablist"
}, D1 = ["aria-selected", "data-test", "onClick"], C1 = { key: 0 }, Nl = 10, T1 = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectDetail",
  props: {
    projectId: {},
    refreshSeq: { default: 0 },
    focus: { default: null }
  },
  emits: ["changed", "role"],
  setup(l, { emit: s }) {
    const n = l, r = s, p = Ae.useDialog(), o = we.useNotificationStore(), c = e.ref(null), a = e.ref(!1), d = e.ref(!1), i = e.ref(""), y = e.ref("gantt"), N = e.ref(""), g = e.ref(null), V = e.ref(!1), D = e.ref(!1), E = e.ref(null), u = e.computed(() => c.value?.project ?? null), m = e.computed(() => u.value ? oi(u.value.status) : 0), h = e.computed(() => !!u.value && u.value.ownerId === ye.value?.me.person?.id), C = e.computed(() => [
      { key: "gantt", title: t.t("甘特图"), count: void 0 },
      { key: "reports", title: t.t("进度报告"), count: u.value?.weeklyReports?.length ?? 0 },
      { key: "summary", title: t.t("总结报告"), count: void 0 }
    ]), M = t.listSeparator(), T = e.computed(() => {
      const X = c.value?.members ?? [], Z = u.value?.ownerId;
      return [...X.filter((L) => L.id === Z), ...X.filter((L) => L.id !== Z)];
    }), w = e.computed(() => T.value.length > Nl ? T.value.slice(0, Nl - 1) : T.value), O = e.computed(() => T.value.slice(w.value.length));
    let I = 0, _ = !1;
    async function f() {
      const X = n.projectId;
      if (!X) return;
      const Z = ++I;
      a.value = !0;
      try {
        const L = await se("project.get", { id: X });
        if (_ || Z !== I || X !== n.projectId) return;
        c.value = L, r("role", ai(L.project, ye.value?.me.person?.id)), i.value = "";
      } catch (L) {
        !_ && Z === I && (i.value = ie.errorMessage(L));
      } finally {
        !_ && Z === I && (a.value = !1);
      }
    }
    e.watch(() => n.projectId, () => {
      c.value = null, g.value = null, V.value = !1, D.value = !1, N.value = "", y.value = "gantt", f();
    }, { immediate: !0 }), e.watch(() => n.refreshSeq, () => {
      f();
    }), e.watch(() => n.focus?.seq, () => {
      n.focus && (y.value = n.focus.tab, N.value = n.focus.reportId || "");
    }, { immediate: !0 });
    async function $() {
      if (!u.value || d.value) return;
      const X = u.value.id;
      if (!(!await p.confirm({
        title: t.t("发起结项"),
        message: t.t("先检查：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。通过后项目进入「结项中」，不能再新建会议和任务，也不能撤回；AI 随后生成总结报告交你审核。"),
        confirmLabel: t.t("检查并结项")
      }) || _ || n.projectId !== X)) {
        d.value = !0, i.value = "";
        try {
          const L = await se("project.close", { id: X });
          if (_) return;
          if (n.projectId !== X) {
            r("changed");
            return;
          }
          L?.ok ? (g.value = null, o.success(t.t("结项检查通过，项目进入结项中，AI 正在生成总结报告")), y.value = "summary") : g.value = ri(L?.items), await f(), r("changed");
        } catch (L) {
          !_ && n.projectId === X && (i.value = ie.errorMessage(L));
        } finally {
          _ || (d.value = !1);
        }
      }
    }
    async function z() {
      await f(), r("changed");
    }
    async function A() {
      D.value = !1, o.success(t.t("成员已更新")), await f(), r("changed");
    }
    function ee(X) {
      V.value && E.value && !E.value.contains(X.target) && (V.value = !1);
    }
    return e.onMounted(() => document.addEventListener("click", ee)), e.onBeforeUnmount(() => {
      _ = !0, document.removeEventListener("click", ee);
    }), (X, Z) => (e.openBlock(), e.createElementBlock("section", o1, [
      a.value && !c.value ? (e.openBlock(), e.createElementBlock("p", s1, [
        Z[5] || (Z[5] = e.createElementVNode(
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
      i.value ? (e.openBlock(), e.createElementBlock("p", r1, [
        Z[6] || (Z[6] = e.createElementVNode(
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
          e.createElementVNode("header", i1, [
            e.createElementVNode("div", c1, [
              e.createElementVNode("h3", {
                title: u.value.desc || void 0
              }, e.toDisplayString(u.value.name), 9, d1),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", e.unref(si)(u.value.status)]),
                  "data-test": "mm-project-status"
                },
                e.toDisplayString(e.unref(gt)[u.value.status]),
                3
                /* TEXT, CLASS */
              ),
              Z[11] || (Z[11] = e.createElementVNode(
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
                  e.renderList(e.unref(jl), (L, ne) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: L },
                    [
                      ne > 0 ? (e.openBlock(), e.createElementBlock(
                        "li",
                        {
                          key: 0,
                          class: e.normalizeClass(["mm-steps__line", { done: ne <= m.value }]),
                          "aria-hidden": "true"
                        },
                        null,
                        2
                        /* CLASS */
                      )) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode("li", {
                        class: e.normalizeClass(["mm-steps__step", { done: ne < m.value, on: ne === m.value }]),
                        "aria-current": ne === m.value ? "step" : void 0
                      }, [
                        Z[7] || (Z[7] = e.createElementVNode(
                          "i",
                          { "aria-hidden": "true" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(e.unref(gt)[L]),
                          1
                          /* TEXT */
                        )
                      ], 10, u1)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 8, m1),
              e.createElementVNode(
                "div",
                {
                  ref_key: "moreEl",
                  ref: E,
                  class: "mm-more"
                },
                [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "mm-more__btn",
                    "aria-label": X.$t("更多"),
                    "aria-expanded": V.value,
                    "data-test": "mm-project-more",
                    onClick: Z[0] || (Z[0] = e.withModifiers((L) => V.value = !V.value, ["stop"]))
                  }, [...Z[8] || (Z[8] = [
                    e.createElementVNode(
                      "i",
                      { class: "ri-more-fill" },
                      null,
                      -1
                      /* CACHED */
                    )
                  ])], 8, p1),
                  V.value ? (e.openBlock(), e.createElementBlock("div", v1, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      disabled: !c.value.can.editMembers,
                      "data-test": "mm-project-edit-members",
                      onClick: Z[1] || (Z[1] = (L) => {
                        V.value = !1, D.value = !0;
                      })
                    }, [
                      Z[9] || (Z[9] = e.createElementVNode(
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
                    ], 8, k1),
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      onClick: Z[2] || (Z[2] = (L) => {
                        V.value = !1, f();
                      })
                    }, [
                      Z[10] || (Z[10] = e.createElementVNode(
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
                  e.toDisplayString(X.$t("发起结项")),
                  1
                  /* TEXT */
                )
              ], 8, g1)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createCommentVNode(" 负责人 / 成员数 / 创建时间 + 成员头像（2026-12-02 从概览挪上来） "),
            e.createElementVNode("div", f1, [
              e.createElementVNode(
                "p",
                y1,
                e.toDisplayString(X.$t("负责人 {owner} · {n} 位成员 · {date} 创建", { owner: c.value.ownerName, n: c.value.members.length, date: e.unref(Wt)(u.value.createdAt) })),
                1
                /* TEXT */
              ),
              c.value.members.length ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-avs",
                role: "list",
                "aria-label": X.$t("成员"),
                "data-test": "mm-project-members"
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(w.value, (L) => (e.openBlock(), e.createElementBlock("i", {
                    key: L.id,
                    role: "listitem",
                    class: e.normalizeClass({ owner: L.id === u.value.ownerId }),
                    style: e.normalizeStyle({ background: e.unref(Be)(L.name).color }),
                    title: L.id === u.value.ownerId ? X.$t("{name}（负责人）", { name: L.name }) : L.name,
                    "aria-label": L.name
                  }, e.toDisplayString(e.unref(Be)(L.name).text), 15, $1))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                O.value.length ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  role: "listitem",
                  class: "more",
                  title: O.value.map((L) => L.name).join(e.unref(M)),
                  "data-test": "mm-project-members-more"
                }, "+" + e.toDisplayString(O.value.length), 9, N1)) : e.createCommentVNode("v-if", !0)
              ], 8, E1)) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 结项检查不通过：列出未完成事项 "),
          g.value ? (e.openBlock(), e.createElementBlock("section", V1, [
            e.createElementVNode("header", null, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(X.$t("结项检查未通过，还有 {n} 项未完成", { n: g.value.length })),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-x",
                "aria-label": X.$t("关闭"),
                onClick: Z[3] || (Z[3] = (L) => g.value = null)
              }, [...Z[12] || (Z[12] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-close-line" },
                  null,
                  -1
                  /* CACHED */
                )
              ])], 8, h1)
            ]),
            e.createElementVNode(
              "p",
              b1,
              e.toDisplayString(X.$t("结项要求：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("ul", _1, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(g.value, (L) => (e.openBlock(), e.createElementBlock("li", {
                  key: `${L.kind}-${L.id}`
                }, [
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["mm-tag", e.unref($t)(L, c.value.tasks, { canArbitrate: !!c.value.can.close }).tone])
                    },
                    e.toDisplayString(e.unref($t)(L, c.value.tasks, { canArbitrate: !!c.value.can.close }).chip),
                    3
                    /* TEXT, CLASS */
                  ),
                  e.createElementVNode("span", B1, [
                    e.createTextVNode(
                      e.toDisplayString(L.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "small",
                      null,
                      " · " + e.toDisplayString(L.reason),
                      1
                      /* TEXT */
                    )
                  ]),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    onClick: (ne) => e.unref(Ie)(e.unref($t)(L, c.value.tasks, { canArbitrate: !!c.value.can.close }).link)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(e.unref($t)(L, c.value.tasks, { canArbitrate: !!c.value.can.close }).action) + " ",
                      1
                      /* TEXT */
                    ),
                    Z[13] || (Z[13] = e.createElementVNode(
                      "i",
                      { class: "ri-arrow-right-s-line" },
                      null,
                      -1
                      /* CACHED */
                    ))
                  ], 8, w1)
                ]))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createElementVNode("nav", S1, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(C.value, (L) => (e.openBlock(), e.createElementBlock("button", {
                key: L.key,
                type: "button",
                role: "tab",
                "aria-selected": y.value === L.key,
                class: e.normalizeClass({ on: y.value === L.key }),
                "data-test": `mm-pd-tab-${L.key}`,
                onClick: (ne) => y.value = L.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(L.title),
                  1
                  /* TEXT */
                ),
                L.count !== void 0 ? (e.openBlock(), e.createElementBlock(
                  "em",
                  C1,
                  e.toDisplayString(L.count),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, D1))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          y.value === "gantt" ? (e.openBlock(), e.createBlock(Gf, {
            key: 1,
            meetings: c.value.meetings,
            tasks: c.value.tasks
          }, null, 8, ["meetings", "tasks"])) : y.value === "reports" ? (e.openBlock(), e.createBlock(yy, {
            key: 2,
            project: u.value,
            "focus-report-id": N.value,
            "can-generate": c.value.can.generateReport ?? u.value.status !== "archived",
            onChanged: z
          }, null, 8, ["project", "focus-report-id", "can-generate"])) : (e.openBlock(), e.createBlock(Fy, {
            key: 3,
            project: u.value,
            can: c.value.can,
            members: c.value.members,
            generating: !!c.value.summaryGenerating,
            "is-owner": h.value,
            onChanged: z
          }, null, 8, ["project", "can", "members", "generating", "is-owner"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      c.value && u.value ? (e.openBlock(), e.createBlock(a1, {
        key: 3,
        open: D.value,
        "project-id": u.value.id,
        "owner-id": u.value.ownerId,
        "member-ids": u.value.memberIds,
        members: c.value.members,
        onClose: Z[4] || (Z[4] = (L) => D.value = !1),
        onSaved: A
      }, null, 8, ["open", "project-id", "owner-id", "member-ids", "members"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), I1 = /* @__PURE__ */ ke(T1, [["__scopeId", "data-v-eaf6aae5"]]), M1 = { class: "ss-field" }, z1 = ["placeholder"], A1 = { class: "ss-field" }, j1 = ["placeholder"], L1 = { class: "mm-pcd__cols" }, F1 = { class: "mm-pcd__f" }, O1 = { class: "mm-pcd__f" }, U1 = { class: "ss-muted" }, P1 = {
  key: 0,
  class: "ss-note danger"
}, R1 = ["disabled"], q1 = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectCreateDialog",
  props: {
    open: { type: Boolean }
  },
  emits: ["close", "created"],
  setup(l, { emit: s }) {
    const n = l, r = s, p = e.ref([]), o = e.ref([]), c = e.ref(!1), a = e.ref(""), d = e.reactive({ name: "", desc: "", ownerId: "", memberIds: [] }), i = e.computed(() => [.../* @__PURE__ */ new Set([...d.ownerId ? [d.ownerId] : [], ...d.memberIds])]);
    e.watch(() => n.open, async (m) => {
      if (!m) return;
      const h = ye.value?.me.person?.id || "";
      Object.assign(d, { name: "", desc: "", ownerId: h, memberIds: h ? [h] : [] }), a.value = "";
      try {
        const C = await se("people.list");
        p.value = C?.people ?? [], o.value = C?.depts ?? [];
      } catch (C) {
        a.value = ie.errorMessage(C);
      }
    }, { immediate: !0 });
    const y = e.ref(null);
    let N = !1;
    function g(m) {
      N = !!y.value && m.target instanceof Node && y.value.contains(m.target);
    }
    function V(m) {
      N = m.isComposing || m.keyCode === 229;
    }
    function D() {
      N || r("close");
    }
    function E(m) {
      document.removeEventListener("mousedown", g, !0), document.removeEventListener("keydown", V, !0), N = !1, m && (document.addEventListener("mousedown", g, !0), document.addEventListener("keydown", V, !0));
    }
    e.watch(() => n.open, (m) => E(m), { immediate: !0 }), e.onBeforeUnmount(() => E(!1)), e.watch(() => d.ownerId, (m) => {
      m && !d.memberIds.includes(m) && (d.memberIds = [m, ...d.memberIds]);
    });
    async function u() {
      c.value = !0, a.value = "";
      try {
        const m = await se("project.create", { name: d.name.trim(), desc: d.desc.trim(), ownerId: d.ownerId, memberIds: i.value });
        r("created", m);
      } catch (m) {
        a.value = ie.errorMessage(m);
      } finally {
        c.value = !1;
      }
    }
    return (m, h) => (e.openBlock(), e.createBlock(jt, {
      open: l.open,
      title: m.$t("新建项目"),
      icon: "ri-folder-add-line",
      size: "lg",
      onClose: D
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: h[4] || (h[4] = (C) => r("close"))
          },
          e.toDisplayString(m.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: c.value || !d.name.trim() || !d.ownerId,
          "data-test": "mm-pc-submit",
          onClick: u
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
            e.toDisplayString(m.$t("创建项目")),
            1
            /* TEXT */
          )
        ], 8, R1)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode(
          "div",
          {
            ref_key: "formEl",
            ref: y,
            class: "mm-pcd",
            "data-test": "mm-project-create"
          },
          [
            e.createElementVNode("label", M1, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(m.$t("项目名称")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": h[0] || (h[0] = (C) => d.name = C),
                type: "text",
                maxlength: "60",
                placeholder: m.$t("如：A2 量产导入项目"),
                "data-test": "mm-pc-name"
              }, null, 8, z1), [
                [e.vModelText, d.name]
              ])
            ]),
            e.createElementVNode("label", A1, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(m.$t("项目说明")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": h[1] || (h[1] = (C) => d.desc = C),
                rows: "3",
                placeholder: m.$t("项目目标、范围、关键节点"),
                "data-test": "mm-pc-desc"
              }, null, 8, j1), [
                [e.vModelText, d.desc]
              ])
            ]),
            e.createElementVNode("div", L1, [
              e.createElementVNode("div", F1, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(m.$t("项目负责人")),
                  1
                  /* TEXT */
                ),
                e.createVNode(tt, {
                  modelValue: d.ownerId,
                  "onUpdate:modelValue": h[2] || (h[2] = (C) => d.ownerId = C),
                  people: p.value,
                  depts: o.value,
                  multiple: !1,
                  "max-height": 240
                }, null, 8, ["modelValue", "people", "depts"])
              ]),
              e.createElementVNode("div", O1, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(m.$t("项目成员（{n} 人）", { n: i.value.length })),
                  1
                  /* TEXT */
                ),
                e.createVNode(tt, {
                  modelValue: d.memberIds,
                  "onUpdate:modelValue": h[3] || (h[3] = (C) => d.memberIds = C),
                  people: p.value,
                  depts: o.value,
                  locked: d.ownerId ? [d.ownerId] : [],
                  "locked-hint": m.$t("负责人"),
                  "max-height": 240
                }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"])
              ])
            ]),
            e.createElementVNode(
              "p",
              U1,
              e.toDisplayString(m.$t("项目负责人自动成为成员；之后会议的主持人、参会人、任务负责人和接收任务的部门负责人也会自动加入。")),
              1
              /* TEXT */
            ),
            a.value ? (e.openBlock(), e.createElementBlock("p", P1, [
              h[5] || (h[5] = e.createElementVNode(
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
}), H1 = /* @__PURE__ */ ke(q1, [["__scopeId", "data-v-d84a7325"]]), K1 = {
  class: "mm-projects",
  "data-test": "mm-projects-tab"
}, W1 = { class: "mm-pagehead" }, G1 = { class: "mm-search" }, x1 = ["placeholder", "aria-label"], Y1 = { class: "mm-pagehead__right" }, J1 = ["aria-label"], Q1 = ["aria-selected", "data-test", "onClick"], X1 = {
  key: 0,
  class: "ss-note danger"
}, Z1 = { class: "mm-projects__grid" }, eE = { class: "mm-plist" }, tE = {
  key: 0,
  class: "mm-plist__empty"
}, lE = {
  key: 1,
  class: "mm-plist__empty"
}, nE = ["data-test", "onClick"], aE = { class: "mm-pcard__top" }, oE = {
  key: 0,
  class: "mm-pcard__over"
}, sE = { class: "mm-pcard__bot" }, rE = { class: "mm-bar" }, iE = { class: "owner" }, cE = { class: "mm-plist__foot" }, dE = { class: "mm-projects__detail" }, mE = {
  key: 1,
  class: "mm-projects__none"
}, uE = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectsTab",
  emits: ["role"],
  setup(l, { expose: s, emit: n }) {
    const r = ["active", "closing", "archived"], p = {
      active: t.t("没有进行中的项目"),
      closing: t.t("没有结项中的项目"),
      archived: t.t("没有已归档的项目")
    }, o = we.useNotificationStore(), c = e.ref([]), a = e.ref("active"), d = e.ref(""), i = e.ref(""), y = e.ref(0), N = e.ref(null), g = e.ref(!1), V = e.ref(!1), D = e.ref(""), E = n;
    function u(L) {
      St.value = L, E("role", L);
    }
    e.watch(i, (L) => {
      L || u("");
    });
    const m = e.computed(() => Object.fromEntries(r.map((L) => [L, c.value.filter((ne) => ne.status === L).length]))), h = e.computed(() => {
      const L = d.value.trim().toLowerCase();
      return c.value.filter((ne) => ne.status === a.value && (!L || `${ne.name} ${ne.ownerName}`.toLowerCase().includes(L)));
    }), C = (L) => typeof L.rate == "number" && Number.isFinite(L.rate) ? Ge(L.rate) : zl(L.done, L.total);
    async function M() {
      V.value = !0;
      try {
        const L = await se("project.list", {});
        c.value = Array.isArray(L) ? L : [], D.value = "", w();
      } catch (L) {
        D.value = ie.errorMessage(L);
      } finally {
        V.value = !1;
      }
    }
    let T = !0;
    function w() {
      const L = c.value.find((ne) => ne.id === i.value);
      if (L) {
        L.status !== a.value && (a.value = L.status);
        return;
      }
      if (!(i.value && N.value)) {
        if (T && !m.value[a.value]) {
          const ne = r.find((W) => m.value[W] > 0);
          ne && (a.value = ne);
        }
        T = !1, i.value = h.value[0]?.id ?? "";
      }
    }
    e.watch(a, () => {
      h.value.some((L) => L.id === i.value) || (i.value = h.value[0]?.id ?? "");
    });
    function O(L) {
      i.value = L, N.value = null;
    }
    async function I(L) {
      if (c.value.some((ne) => ne.id === L)) return L;
      for (const ne of c.value)
        try {
          const W = await se("project.get", { id: ne.id });
          if (W?.project?.weeklyReports?.some((H) => H.id === L) || W?.project?.summary?.id === L) return ne.id;
        } catch {
        }
      return "";
    }
    async function _() {
      const L = Fe.value;
      if (L.tab !== "projects") return;
      const ne = ii(L.link);
      if (!ne) return;
      let W = ne.projectId || "", H = ne.reportId;
      if (L.link?.kind === "report" && !L.link.anchor && (W = await I(L.link.id), W === L.link.id && (H = void 0)), !W) {
        o.warn(t.t("没找到要打开的项目或报告"));
        return;
      }
      const x = c.value.find((te) => te.id === W);
      x && (a.value = x.status), d.value = "", i.value = W, N.value = { tab: ne.tab, reportId: H, seq: L.seq };
    }
    e.watch(() => Fe.value.seq, () => {
      _();
    });
    async function f(L) {
      g.value = !1, o.success(t.t("项目已创建")), a.value = "active", d.value = "", await M(), L?.id && O(L.id);
    }
    let $ = null, z = null, A = 0;
    function ee() {
      $ && clearTimeout($), $ = setTimeout(() => {
        $ = null, A = Date.now(), M(), y.value += 1;
      }, 250);
    }
    function X() {
      $ || Date.now() - A < 800 || ee();
    }
    s({ refresh: X });
    let Z = !1;
    return e.onMounted(async () => {
      A = Date.now(), await M(), !Z && (await _(), !Z && (z = Ke((L) => {
        L.type !== "changed" || !["all", "project", "task", "meeting", "org"].includes(L.scope) || ee();
      })));
    }), e.onBeforeUnmount(() => {
      Z = !0, z?.(), z = null, $ && clearTimeout($), St.value = "";
    }), (L, ne) => (e.openBlock(), e.createElementBlock("div", K1, [
      e.createCommentVNode(" 顶栏（2026-12-02）：去掉「项目」标题；搜索对齐左侧项目列表，状态筛选对齐右侧详情 "),
      e.createElementVNode("header", W1, [
        e.createElementVNode("label", G1, [
          ne[4] || (ne[4] = e.createElementVNode(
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
            "onUpdate:modelValue": ne[0] || (ne[0] = (W) => d.value = W),
            type: "search",
            placeholder: L.$t("搜索项目"),
            "aria-label": L.$t("搜索项目"),
            "data-test": "mm-projects-search"
          }, null, 8, x1), [
            [e.vModelText, d.value]
          ])
        ]),
        e.createElementVNode("div", Y1, [
          e.createElementVNode("div", {
            class: "mm-plist__filters",
            role: "tablist",
            "aria-label": L.$t("项目状态")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(r, (W) => e.createElementVNode("button", {
                key: W,
                type: "button",
                role: "tab",
                "aria-selected": a.value === W,
                class: e.normalizeClass({ on: a.value === W }),
                "data-test": `mm-projects-filter-${W}`,
                onClick: (H) => a.value = W
              }, [
                e.createTextVNode(
                  e.toDisplayString(e.unref(gt)[W]) + " ",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(m.value[W]),
                  1
                  /* TEXT */
                )
              ], 10, Q1)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, J1),
          ne[6] || (ne[6] = e.createElementVNode(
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
            onClick: ne[1] || (ne[1] = (W) => g.value = !0)
          }, [
            ne[5] || (ne[5] = e.createElementVNode(
              "i",
              { class: "ri-add-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(L.$t("新建项目")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ])
      ]),
      D.value ? (e.openBlock(), e.createElementBlock("p", X1, [
        ne[7] || (ne[7] = e.createElementVNode(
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
      e.createElementVNode("div", Z1, [
        e.createElementVNode("aside", eE, [
          V.value && !c.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            tE,
            e.toDisplayString(L.$t("加载中…")),
            1
            /* TEXT */
          )) : h.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            lE,
            e.toDisplayString(d.value ? L.$t("没有匹配的项目") : p[a.value]),
            1
            /* TEXT */
          )),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(h.value, (W) => (e.openBlock(), e.createElementBlock("button", {
              key: W.id,
              type: "button",
              class: e.normalizeClass(["mm-pcard", { on: W.id === i.value }]),
              "data-test": `mm-project-card-${W.id}`,
              onClick: (H) => O(W.id)
            }, [
              e.createElementVNode("span", aE, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(W.name),
                  1
                  /* TEXT */
                ),
                W.overdue > 0 ? (e.openBlock(), e.createElementBlock(
                  "span",
                  oE,
                  e.toDisplayString(L.$t("逾期 {n}", { n: W.overdue })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("span", sE, [
                e.createElementVNode("i", rE, [
                  e.createElementVNode(
                    "b",
                    {
                      style: e.normalizeStyle({ width: `${C(W)}%` })
                    },
                    null,
                    4
                    /* STYLE */
                  )
                ]),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(C(W)) + "%",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  iE,
                  e.toDisplayString(W.ownerName),
                  1
                  /* TEXT */
                )
              ])
            ], 10, nE))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode(
            "p",
            cE,
            e.toDisplayString(L.$t("只显示你参与的项目")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", dE, [
          i.value ? (e.openBlock(), e.createBlock(I1, {
            key: 0,
            "project-id": i.value,
            "refresh-seq": y.value,
            focus: N.value,
            onChanged: M,
            onRole: u
          }, null, 8, ["project-id", "refresh-seq", "focus"])) : (e.openBlock(), e.createElementBlock("div", mE, [
            ne[9] || (ne[9] = e.createElementVNode(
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
              e.toDisplayString(c.value.length ? L.$t("选择左侧的一个项目查看详情") : L.$t("还没有你参与的项目")),
              1
              /* TEXT */
            ),
            !c.value.length && e.unref(ye)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              onClick: ne[2] || (ne[2] = (W) => g.value = !0)
            }, [
              ne[8] || (ne[8] = e.createElementVNode(
                "i",
                { class: "ri-add-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(L.$t("新建项目")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]))
        ])
      ]),
      e.createVNode(H1, {
        open: g.value,
        onClose: ne[3] || (ne[3] = (W) => g.value = !1),
        onCreated: f
      }, null, 8, ["open"])
    ]));
  }
}), pE = /* @__PURE__ */ ke(uE, [["__scopeId", "data-v-952ccf24"]]), vE = {
  class: "mm-rec",
  "data-test": "mm-rec"
}, kE = { class: "mm-rec__tip" }, gE = {
  class: "mm-rec__script",
  "data-test": "mm-rec-script"
}, fE = { class: "mm-rec__bar" }, yE = ["disabled"], EE = {
  key: 0,
  class: "mm-rec__dot"
}, $E = { class: "mm-rec__meter" }, NE = {
  key: 0,
  class: "ss-note warn"
}, VE = ["src"], hE = {
  key: 2,
  class: "ss-note danger",
  "data-test": "mm-rec-error"
}, Vl = 10, bE = 15, _E = /* @__PURE__ */ e.defineComponent({
  __name: "VoiceRecorder",
  props: {
    script: {},
    disabled: { type: Boolean }
  },
  emits: ["recorded", "reset"],
  setup(l, { emit: s }) {
    const n = s, r = e.ref("idle"), p = e.ref(0), o = e.ref(0), c = e.ref(""), a = e.ref(""), d = e.ref(!1);
    let i = !1, y = null, N = null, g = [], V = null, D = 0, E = null, u = 0;
    function m() {
      V && (clearInterval(V), V = null), D && (cancelAnimationFrame(D), D = 0);
      try {
        y?.getTracks().forEach((w) => w.stop());
      } catch {
      }
      y = null;
      try {
        E?.close();
      } catch {
      }
      E = null, o.value = 0;
    }
    function h() {
      for (const w of ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"])
        try {
          if (typeof MediaRecorder < "u" && MediaRecorder.isTypeSupported(w)) return w;
        } catch {
        }
      return "";
    }
    async function C() {
      if (d.value || r.value === "recording") return;
      d.value = !0, c.value = "", a.value && (URL.revokeObjectURL(a.value), a.value = ""), n("reset");
      let w;
      try {
        w = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !0, noiseSuppression: !1, autoGainControl: !0 } });
      } catch (I) {
        if (d.value = !1, i) return;
        c.value = I?.name === "NotAllowedError" ? t.t("没有麦克风权限：请在系统设置 → 隐私与安全性 → 麦克风里允许本应用，或改用「导入录音文件」") : t.t("打不开麦克风：{p0}", { p0: I?.message || "-" }), m();
        return;
      }
      if (d.value = !1, i) {
        try {
          w.getTracks().forEach((I) => I.stop());
        } catch {
        }
        return;
      }
      y = w;
      const O = h();
      try {
        N = O ? new MediaRecorder(y, { mimeType: O }) : new MediaRecorder(y);
      } catch (I) {
        c.value = t.t("这台电脑不支持录音：{p0}", { p0: I?.message || "-" }), m();
        return;
      }
      g = [], N.ondataavailable = (I) => {
        I.data && I.data.size && g.push(I.data);
      }, N.onstop = () => void T(N?.mimeType || O);
      try {
        E = new AudioContext();
        const I = E.createAnalyser();
        I.fftSize = 1024, E.createMediaStreamSource(y).connect(I);
        const _ = new Uint8Array(I.fftSize), f = () => {
          I.getByteTimeDomainData(_);
          let $ = 0;
          for (const z of _) $ = Math.max($, Math.abs(z - 128));
          o.value = Math.min(100, Math.round($ / 128 * 140)), D = requestAnimationFrame(f);
        };
        f();
      } catch {
      }
      u = Date.now(), p.value = 0, r.value = "recording", N.start(250), V = setInterval(() => {
        p.value = Math.floor((Date.now() - u) / 1e3), p.value >= bE && M();
      }, 200);
    }
    function M() {
      N && N.state !== "inactive" && N.stop(), V && (clearInterval(V), V = null);
    }
    async function T(w) {
      const O = Math.round((Date.now() - u) / 100) / 10;
      m(), r.value = "done", p.value = Math.round(O);
      const I = new Blob(g, { type: w || "audio/webm" });
      if (!I.size) {
        c.value = t.t("没有录到声音，请重录");
        return;
      }
      a.value = URL.createObjectURL(I);
      const _ = new Uint8Array(await I.arrayBuffer());
      let f = "";
      for (let z = 0; z < _.length; z += 32768) f += String.fromCharCode(..._.subarray(z, z + 32768));
      const $ = /ogg/.test(w) ? "ogg" : /mp4/.test(w) ? "m4a" : "webm";
      n("recorded", { data: btoa(f), ext: $, seconds: O });
    }
    return e.onBeforeUnmount(() => {
      i = !0;
      try {
        N && N.state !== "inactive" && N.stop();
      } catch {
      }
      m(), a.value && URL.revokeObjectURL(a.value);
    }), (w, O) => (e.openBlock(), e.createElementBlock("div", vE, [
      e.createElementVNode(
        "p",
        kE,
        e.toDisplayString(w.$t("请在安静的地方，用平时开会说话的音量和语速，朗读下面这段话：")),
        1
        /* TEXT */
      ),
      e.createElementVNode(
        "blockquote",
        gE,
        e.toDisplayString(l.script),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", fE, [
        r.value !== "recording" ? (e.openBlock(), e.createElementBlock("button", {
          key: 0,
          type: "button",
          class: e.normalizeClass(["ss-btn", r.value === "idle" ? "primary" : ""]),
          disabled: l.disabled || d.value,
          "data-test": "mm-rec-start",
          onClick: C
        }, [
          O[0] || (O[0] = e.createElementVNode(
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
        ], 10, yE)) : (e.openBlock(), e.createElementBlock("button", {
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
            e.toDisplayString(w.$t("停止录音")),
            1
            /* TEXT */
          )
        ])),
        e.createElementVNode(
          "span",
          {
            class: e.normalizeClass(["mm-rec__time", { live: r.value === "recording", short: p.value > 0 && p.value < Vl && r.value !== "recording" }])
          },
          [
            r.value === "recording" ? (e.openBlock(), e.createElementBlock("i", EE)) : e.createCommentVNode("v-if", !0),
            e.createTextVNode(
              e.toDisplayString(w.$t("{s} 秒", { s: p.value })),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        ),
        e.createElementVNode("i", $E, [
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
      r.value === "done" && p.value < Vl ? (e.openBlock(), e.createElementBlock("p", NE, [
        O[2] || (O[2] = e.createElementVNode(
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
      }, null, 8, VE)) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("p", hE, [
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
}), ql = /* @__PURE__ */ ke(_E, [["__scopeId", "data-v-ef0b9931"]]), BE = {
  class: "mm-sv",
  "data-test": "mm-voiceprint"
}, wE = { class: "mm-sp__head" }, SE = { class: "ss-actions" }, DE = ["disabled"], CE = ["disabled", "title"], TE = {
  key: 0,
  class: "ss-note warn"
}, IE = { class: "ss-muted mm-sv__tip" }, ME = {
  key: 2,
  class: "ss-note danger"
}, zE = {
  key: 3,
  class: "mm-sv__picked",
  "data-test": "mm-vp-picked"
}, AE = {
  class: "mm-sv__cov",
  "data-test": "mm-vp-coverage"
}, jE = { class: "mm-sv__num" }, LE = { class: "mm-sv__bar" }, FE = { class: "mm-bar" }, OE = { class: "mm-sv__tools" }, UE = {
  class: "mm-subtabs",
  role: "tablist"
}, PE = ["aria-selected", "data-test", "onClick"], RE = { class: "mm-search" }, qE = ["placeholder", "aria-label"], HE = { class: "ss-table-wrap" }, KE = { class: "ss-table mm-sv__table" }, WE = { class: "mm-sv__ck" }, GE = ["checked", "disabled", "aria-label", "title"], xE = { class: "num" }, YE = { key: 0 }, JE = {
  colspan: "7",
  class: "mm-sv__empty"
}, QE = ["data-test"], XE = { class: "mm-sv__ck" }, ZE = ["checked", "disabled", "aria-label", "title", "data-test", "onChange"], e$ = ["data-test"], t$ = { class: "mm-sv__st" }, l$ = ["title"], n$ = ["title", "data-test"], a$ = ["title", "data-test"], o$ = { class: "mono" }, s$ = ["data-test"], r$ = { class: "mono" }, i$ = { class: "num" }, c$ = ["disabled", "data-test", "onClick"], d$ = ["disabled", "onClick"], m$ = ["disabled", "data-test", "onClick"], u$ = ["disabled", "data-test", "title", "onClick"], p$ = ["disabled", "data-test", "onClick"], v$ = ["disabled", "data-test", "onClick"], k$ = ["disabled", "data-test", "onClick"], g$ = ["disabled", "data-test", "onClick"], f$ = ["disabled", "data-test", "onClick"], y$ = ["onClick"], E$ = { class: "mm-sv__foot" }, $$ = ["aria-label"], N$ = ["disabled", "aria-label"], V$ = ["aria-current", "onClick"], h$ = ["disabled", "aria-label"], b$ = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-import-dialog"
}, _$ = { class: "mm-sv__f" }, B$ = { class: "mm-sv__f" }, w$ = {
  key: 0,
  class: "ss-muted"
}, S$ = { class: "mm-sv__consent" }, D$ = {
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
}, O$ = ["disabled"], U$ = 8, P$ = /* @__PURE__ */ e.defineComponent({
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
    ], n = l, r = Ae.useDialog(), p = we.useNotificationStore(), o = e.ref([]), c = e.ref(!1), a = e.ref(!1), d = e.ref(""), i = e.ref({}), y = e.ref(null), N = e.ref("all"), g = e.ref(""), V = e.ref(1), D = e.ref(!1), E = e.reactive({ personId: "", path: "", consent: !1 }), u = e.ref(""), m = e.ref(null), h = e.ref(!1), C = e.reactive({ personId: "", consent: !1, recorded: null }), M = e.ref(""), T = e.computed(() => !!ye.value?.pushChannel || !!ye.value?.wecomConnected), w = e.computed(() => ye.value?.me.person?.id || ""), O = e.computed(() => !!ye.value?.me.isAdmin);
    function I(K) {
      const Y = K.collectedBy && K.collectedBy !== K.person.id ? t.t("{name} 代为采集", { name: K.collectedByName || K.collectedBy }) : t.t("本人采集");
      return t.t("{who}授权 · {by}", { who: K.consentBy && K.consentBy !== K.person.id ? K.consentByName || K.consentBy : t.t("本人"), by: Y });
    }
    function _(K) {
      const Y = K.quality;
      return Y ? t.t("有效语音 {s} 秒 · 信噪比 {snr} dB · 音量 {lv} dB", { s: Y.speechSec, snr: Y.snrDb, lv: Y.levelDb }) : "";
    }
    function f(K) {
      return (K.samples || []).map((Y) => t.t("{title}（{s} 秒）", { title: Y.meetingTitle || Y.meetingId, s: Y.seconds })).join(`
`);
    }
    const $ = e.computed(() => ye.value?.pushChannel === "webhook"), z = e.computed(() => o.value.filter((K) => K.status === "collected").length), A = e.computed(() => zl(z.value, o.value.length)), ee = (K) => K === "all" ? o.value.length : o.value.filter((Y) => Y.status === K).length, X = e.computed(() => o.value.filter((K) => N.value === "all" || K.status === N.value).filter((K) => Zt(K.person, K.deptName, g.value)).sort((K, Y) => K.status === Y.status ? (Y.enrolledAt || 0) - (K.enrolledAt || 0) : K.status === "missing" ? -1 : 1)), Z = e.computed(() => Ll(X.value, V.value, U$)), L = e.ref(/* @__PURE__ */ new Set()), ne = e.ref(null), W = e.computed(() => L.value.size > 0), H = e.computed(() => X.value.filter((K) => !K.left).map((K) => K.person.id)), x = e.computed(() => Fl(L.value, H.value));
    e.watch([x, ne], ([K, Y]) => {
      Y && (Y.indeterminate = K === "some");
    }, { immediate: !0 });
    const te = e.computed(() => fl(o.value, L.value)), ce = e.computed(() => o.value.filter((K) => !K.left && K.status === "missing").length), J = e.computed(() => W.value ? t.t("复制所选 {n} 人的链接", { n: te.value.rows.length }) : ce.value ? t.t("复制采集链接（未采集 {n} 人）", { n: ce.value }) : t.t("复制采集链接")), S = e.computed(() => W.value ? $.value ? t.t("发到企微群（所选 {n} 人）", { n: te.value.rows.length }) : t.t("推送给所选 {n} 人", { n: te.value.rows.length }) : $.value ? t.t("发送到企微群（未采集 {n} 人）", { n: ce.value }) : t.t("推送到企微（未采集 {n} 人）", { n: ce.value }));
    function U(K) {
      if (K.left) return;
      const Y = new Set(L.value);
      Y.has(K.person.id) ? Y.delete(K.person.id) : Y.add(K.person.id), L.value = Y;
    }
    function q() {
      L.value = ci(L.value, H.value);
    }
    function de() {
      L.value = /* @__PURE__ */ new Set();
    }
    async function pe() {
      c.value = !0;
      try {
        const K = await se("voiceprint.list");
        if (o.value = Array.isArray(K) ? K : [], L.value.size) {
          const Y = new Set(o.value.filter((ve) => !ve.left).map((ve) => ve.person.id)), oe = new Set([...L.value].filter((ve) => Y.has(ve)));
          oe.size !== L.value.size && (L.value = oe);
        }
        d.value = "";
      } catch (K) {
        d.value = ie.errorMessage(K);
      } finally {
        c.value = !1;
      }
    }
    e.watch(() => n.refreshSeq, () => {
      pe();
    }, { immediate: !0 }), e.watch(() => C.personId, () => {
      C.consent = !1;
    });
    const ge = (K) => o.value.find((Y) => Y.person.id === K)?.person.name || n.people.find((Y) => Y.id === K)?.name || K, j = e.computed(() => {
      const K = o.value.find((ve) => ve.person.id === C.personId), Y = K?.person || n.people.find((ve) => ve.id === C.personId), oe = K?.deptName || n.depts.find((ve) => ve.id === Y?.deptId)?.name || "";
      return t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
        dept: oe,
        name: Y?.name || ""
      });
    });
    async function F() {
      const K = await se("voiceprint.link"), Y = {};
      if (K && typeof K == "object" && Array.isArray(K.links))
        for (const Ne of K.links) Ne?.personId && Ne.url && (Y[Ne.personId] = Ne.url);
      const oe = ye.value?.me.person?.id, ve = zt(K);
      if (oe && ve && !Y[oe] && (Y[oe] = ve), !Object.keys(Y).length) throw new Error(t.t("没拿到采集链接，请先在「手机端」开启手机页服务"));
      return i.value = Y, Y;
    }
    async function P() {
      a.value = !0, d.value = "";
      try {
        const K = await F(), Y = fl(o.value, L.value, { fallbackAll: !0 }), oe = Y.rows.filter((Ne) => K[Ne.person.id]);
        if (!oe.length) throw new Error(t.t("没拿到所选员工的采集链接"));
        const ve = oe.map((Ne) => `${Ne.person.name}${Ne.deptName ? ` · ${Ne.deptName}` : ""}${t.t("：")}${K[Ne.person.id]}`).join(`
`);
        await At(ve) ? p.success(Y.mode === "picked" ? t.t("已复制所选 {n} 人的采集链接（每人一条，请分别发给本人）", { n: oe.length }) : Y.mode === "missing" ? t.t("已复制 {n} 位未采集员工的采集链接（每人一条，请分别发给本人）", { n: oe.length }) : t.t("已复制 {n} 人的采集链接", { n: oe.length })) : d.value = t.t("复制失败，请重试");
      } catch (K) {
        d.value = ie.errorMessage(K);
      } finally {
        a.value = !1;
      }
    }
    async function le(K) {
      a.value = !0, d.value = "";
      try {
        const oe = (i.value[K.person.id] ? i.value : await F())[K.person.id];
        if (!oe) throw new Error(t.t("没拿到 {name} 的采集链接", { name: K.person.name }));
        await At(oe) && p.success(t.t("已复制 {name} 的采集链接", { name: K.person.name }));
      } catch (Y) {
        d.value = ie.errorMessage(Y);
      } finally {
        a.value = !1;
      }
    }
    async function me() {
      const K = te.value, Y = K.mode === "picked", oe = Y && K.collected ? t.t("其中 {k} 人已采集过声纹，会收到重新采集邀请。", { k: K.collected }) : "";
      if (await r.confirm({
        title: $.value ? t.t("发送到企微群") : t.t("推送到企微"),
        message: Y ? ($.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒所选的 {n} 人？", { n: K.rows.length }) : t.t("给所选的 {n} 人逐个推送声纹采集卡片？", { n: K.rows.length })) + oe : $.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒还没采集的人（已采集的不打扰）？") : t.t("给还没采集的人逐个推送声纹采集卡片（已采集的不打扰）？")
      })) {
        a.value = !0, d.value = "", y.value = null;
        try {
          const Ne = await se(
            "voiceprint.send",
            Y ? { personIds: K.rows.map((ze) => ze.person.id) } : void 0
          );
          y.value = { sent: Number(Ne?.sent) || 0, failed: Array.isArray(Ne?.failed) ? Ne.failed : [] }, Ne?.skipped ? p.success(t.t("所有人都已采集过声纹，不用再发")) : y.value.failed.length || p.success(Ne?.group ? t.t("采集邀请已发到企微群") : t.t("采集卡片已推送到企微"));
        } catch (Ne) {
          d.value = ie.errorMessage(Ne);
        } finally {
          a.value = !1;
        }
      }
    }
    async function fe(K) {
      if (await r.confirm({
        title: t.t("删除声纹（撤回授权）"),
        message: t.t("删除 {name} 的声纹样本和授权记录？之后的会议里不再能自动识别 TA，需要重新授权采集。", { name: K.person.name }),
        danger: !0,
        confirmLabel: t.t("删除")
      })) {
        a.value = !0, d.value = "";
        try {
          await se("voiceprint.delete", { personId: K.person.id }), p.success(t.t("已删除并撤回授权")), await pe();
        } catch (oe) {
          d.value = ie.errorMessage(oe);
        } finally {
          a.value = !1;
        }
      }
    }
    async function be(K) {
      if (await r.confirm({
        title: t.t("删除补充样本"),
        message: t.t("删除 {name} 从会议里补充的 {n} 条声纹样本？注册时录的声纹不受影响。", { name: K.person.name, n: K.extraCount || 0 }),
        confirmLabel: t.t("删除"),
        danger: !0
      })) {
        a.value = !0, d.value = "";
        try {
          await se("voiceprint.samples.clear", { personId: K.person.id }), p.success(t.t("已删除补充样本")), await pe();
        } catch (oe) {
          d.value = ie.errorMessage(oe);
        } finally {
          a.value = !1;
        }
      }
    }
    async function De(K) {
      const Y = !K.autoLearn;
      if (!(!Y && !await r.confirm({
        title: t.t("关闭会议补充"),
        message: t.t("关闭后不再从会议里补充样本，已补充的 {n} 条样本会一并删除；注册时录的声纹不受影响。", { n: K.extraCount || 0 }),
        confirmLabel: t.t("关闭并删除样本"),
        danger: !0
      }))) {
        a.value = !0, d.value = "";
        try {
          await se("voiceprint.autoLearn.set", { enabled: Y, ...K.person.id !== w.value ? { personId: K.person.id } : {} }), p.success(Y ? t.t("已开启：之后确认会议发言时会自动补充声纹") : t.t("已关闭并删除会议补充样本")), await pe();
        } catch (oe) {
          d.value = ie.errorMessage(oe);
        } finally {
          a.value = !1;
        }
      }
    }
    function Ee(K) {
      Object.assign(E, { personId: K, path: "", consent: !1 }), u.value = "", m.value && (m.value.value = ""), D.value = !0;
    }
    function $e(K) {
      const Y = K.target.files?.[0];
      E.path = pi(Y), u.value = Y && !E.path ? t.t("读不到这个文件的本机路径，请选择电脑上的录音文件") : "";
    }
    async function Te() {
      a.value = !0, u.value = "";
      try {
        await se("voiceprint.enroll", { personId: E.personId, path: E.path, consent: !0 }), D.value = !1, p.success(t.t("声纹已采集")), await pe();
      } catch (K) {
        u.value = ie.errorMessage(K);
      } finally {
        a.value = !1;
      }
    }
    function _e(K) {
      Object.assign(C, { personId: K, consent: !1, recorded: null }), M.value = "", h.value = !0;
    }
    async function Me() {
      if (!(!C.recorded || !C.personId)) {
        a.value = !0, M.value = "";
        try {
          const K = await se("voiceprint.enrollData", {
            personId: C.personId,
            consent: !0,
            data: C.recorded.data,
            ext: C.recorded.ext
          });
          h.value = !1, p.success(K?.seconds ? t.t("声纹已采集（{s} 秒）", { s: K.seconds }) : t.t("声纹已采集")), await pe();
        } catch (K) {
          M.value = ie.errorMessage(K);
        } finally {
          a.value = !1;
        }
      }
    }
    return (K, Y) => (e.openBlock(), e.createElementBlock("div", BE, [
      e.createElementVNode("header", wE, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(K.$t("声纹库")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(K.$t("员工在企微里打开采集链接，授权同意后录 10～15 秒，用于会议发言人识别（只在本场参会人中比对）")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", SE, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: a.value || W.value && !te.value.rows.length,
            "data-test": "mm-vp-copy",
            onClick: P
          }, [
            Y[16] || (Y[16] = e.createElementVNode(
              "i",
              { class: "ri-link" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(J.value),
              1
              /* TEXT */
            )
          ], 8, DE),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !T.value || W.value && !te.value.rows.length,
            title: T.value ? "" : K.$t("未连接企微"),
            "data-test": "mm-vp-send",
            onClick: me
          }, [
            Y[17] || (Y[17] = e.createElementVNode(
              "i",
              { class: "ri-send-plane-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(S.value),
              1
              /* TEXT */
            )
          ], 8, CE)
        ])
      ]),
      T.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", TE, [
        Y[18] || (Y[18] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(K.$t("未连接企微：先在「消息推送」里配置企微自建应用或群机器人才能推送；也可以复制采集链接自己发。采集链接要先在「手机端」开启手机页服务。")),
          1
          /* TEXT */
        )
      ])),
      e.createElementVNode(
        "p",
        IE,
        e.toDisplayString(K.$t("每人的采集链接都带本人令牌（等同免登），只能本人打开录自己的声纹；复制时按人一条一行。")),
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
            " " + e.toDisplayString(K.$t("已推送 {a} 人", { a: y.value.sent })),
            1
            /* TEXT */
          ),
          y.value.failed.length ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(K.$t("，{b} 人失败：{names}", { b: y.value.failed.length, names: y.value.failed.slice(0, 6).map((oe) => K.$t("{p0}（{p1}）", { p0: ge(oe.personId), p1: e.unref(Se)(oe.error, K.$t("发送失败")) })).join(K.$t("；")) })),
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
      d.value ? (e.openBlock(), e.createElementBlock("p", ME, [
        Y[19] || (Y[19] = e.createElementVNode(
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
      W.value ? (e.openBlock(), e.createElementBlock("div", zE, [
        Y[20] || (Y[20] = e.createElementVNode(
          "i",
          { class: "ri-checkbox-multiple-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("span", null, [
          e.createTextVNode(
            e.toDisplayString(K.$t("已选 {n} 人", { n: te.value.rows.length })),
            1
            /* TEXT */
          ),
          te.value.collected ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(K.$t("（其中 {k} 人已采集，会收到重新采集邀请）", { k: te.value.collected })),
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
            onClick: de
          },
          e.toDisplayString(K.$t("清空选择")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", AE, [
        e.createElementVNode("div", jE, [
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
            "/ " + e.toDisplayString(K.$t("{n} 人", { n: o.value.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(K.$t("已采集")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", LE, [
          e.createElementVNode("i", FE, [
            e.createElementVNode(
              "b",
              {
                style: e.normalizeStyle({ width: `${A.value}%` })
              },
              null,
              4
              /* STYLE */
            )
          ]),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(K.$t("覆盖率 {p}% · 还有 {n} 人未采集", { p: A.value, n: o.value.length - z.value })),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", OE, [
        e.createElementVNode("nav", UE, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(s, (oe) => e.createElementVNode("button", {
              key: oe.key,
              type: "button",
              role: "tab",
              "aria-selected": N.value === oe.key,
              class: e.normalizeClass({ on: N.value === oe.key }),
              "data-test": `mm-vp-filter-${oe.key}`,
              onClick: (ve) => {
                N.value = oe.key, V.value = 1;
              }
            }, [
              e.createTextVNode(
                e.toDisplayString(oe.title) + " ",
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "em",
                null,
                e.toDisplayString(ee(oe.key)),
                1
                /* TEXT */
              )
            ], 10, PE)),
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
        e.createElementVNode("label", RE, [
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
            "onUpdate:modelValue": Y[0] || (Y[0] = (oe) => g.value = oe),
            type: "search",
            placeholder: K.$t("搜索员工"),
            "aria-label": K.$t("搜索员工"),
            onInput: Y[1] || (Y[1] = (oe) => V.value = 1)
          }, null, 40, qE), [
            [e.vModelText, g.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-record",
          onClick: Y[2] || (Y[2] = (oe) => _e(""))
        }, [
          Y[23] || (Y[23] = e.createElementVNode(
            "i",
            { class: "ri-mic-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(K.$t("现场录音")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-import",
          onClick: Y[3] || (Y[3] = (oe) => Ee(""))
        }, [
          Y[24] || (Y[24] = e.createElementVNode(
            "i",
            { class: "ri-upload-2-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(K.$t("导入录音代为采集")),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", HE, [
        e.createElementVNode("table", KE, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode("th", WE, [
                e.createElementVNode("input", {
                  ref_key: "allEl",
                  ref: ne,
                  type: "checkbox",
                  checked: x.value === "all",
                  disabled: !H.value.length,
                  "aria-label": K.$t("全选当前筛选结果"),
                  title: K.$t("全选当前筛选结果（共 {n} 人，跨分页）", { n: H.value.length }),
                  "data-test": "mm-vp-pick-all",
                  onChange: q
                }, null, 40, GE)
              ]),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(K.$t("员工")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(K.$t("部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(K.$t("状态")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(K.$t("授权时间（个保法单独同意）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(K.$t("采集时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                xE,
                e.toDisplayString(K.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            Z.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", YE, [
              e.createElementVNode(
                "td",
                JE,
                e.toDisplayString(c.value ? K.$t("加载中…") : K.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(Z.value.rows, (oe) => (e.openBlock(), e.createElementBlock("tr", {
                key: oe.person.id,
                class: e.normalizeClass({ picked: L.value.has(oe.person.id) }),
                "data-test": `mm-vp-row-${oe.person.id}`
              }, [
                e.createElementVNode("td", XE, [
                  e.createElementVNode("input", {
                    type: "checkbox",
                    checked: L.value.has(oe.person.id),
                    disabled: !!oe.left,
                    "aria-label": K.$t("选择 {name}", { name: oe.person.name }),
                    title: oe.left ? K.$t("已离职，不能发送") : "",
                    "data-test": `mm-vp-pick-${oe.person.id}`,
                    onChange: (ve) => U(oe)
                  }, null, 40, ZE)
                ]),
                e.createElementVNode("td", null, [
                  e.createVNode(ut, {
                    name: oe.person.name
                  }, null, 8, ["name"]),
                  oe.left ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sv__left",
                    "data-test": `mm-vp-left-${oe.person.id}`
                  }, e.toDisplayString(K.$t("已离职")), 9, e$)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(oe.deptName || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", null, [
                  e.createElementVNode("span", t$, [
                    e.createElementVNode("span", {
                      class: e.normalizeClass(["ss-chip", oe.status === "collected" ? "ok" : "warn"]),
                      title: _(oe)
                    }, e.toDisplayString(oe.status === "collected" ? K.$t("已采集") : K.$t("未采集")), 11, l$),
                    oe.needsUpdate ? (e.openBlock(), e.createElementBlock("span", {
                      key: 0,
                      class: "ss-chip warn",
                      title: K.$t("这份声纹是旧模型采的。本机已装更准的声纹模型，请本人用采集链接重录一次（只要有一位参会人还是旧声纹，整场就只能用旧模型认人）"),
                      "data-test": `mm-vp-old-${oe.person.id}`
                    }, e.toDisplayString(K.$t("建议重录")), 9, n$)) : e.createCommentVNode("v-if", !0),
                    oe.autoLearn ? (e.openBlock(), e.createElementBlock("span", {
                      key: 1,
                      class: "mm-sv__learn",
                      title: K.$t("确认会议发言后，用本人的发言自动补充声纹"),
                      "data-test": `mm-vp-learn-${oe.person.id}`
                    }, [
                      Y[26] || (Y[26] = e.createElementVNode(
                        "i",
                        { class: "ri-loop-right-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(oe.extraCount ? K.$t("会议补充 {n} 条", { n: oe.extraCount }) : K.$t("会议补充已开")),
                        1
                        /* TEXT */
                      )
                    ], 8, a$)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("td", o$, [
                  e.createTextVNode(
                    e.toDisplayString(oe.consentAt ? e.unref(xe)(oe.consentAt, !0) : "—") + " ",
                    1
                    /* TEXT */
                  ),
                  oe.consentAt ? (e.openBlock(), e.createElementBlock("small", {
                    key: 0,
                    class: "mm-sv__who",
                    "data-test": `mm-vp-who-${oe.person.id}`
                  }, e.toDisplayString(I(oe)), 9, s$)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  r$,
                  e.toDisplayString(oe.enrolledAt ? e.unref(xe)(oe.enrolledAt) : "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", i$, [
                  oe.status === "collected" && oe.left ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link danger",
                    disabled: a.value,
                    "data-test": `mm-vp-del-${oe.person.id}`,
                    onClick: (ve) => fe(oe)
                  }, e.toDisplayString(K.$t("删除（已离职）")), 9, c$)) : oe.status === "collected" ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      oe.person.id === w.value ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": "mm-vp-learn-toggle",
                            onClick: (ve) => De(oe)
                          }, e.toDisplayString(oe.autoLearn ? K.$t("关闭会议补充") : K.$t("开启会议补充")), 9, d$),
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
                      )) : O.value && oe.autoLearn ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": `mm-vp-learn-off-${oe.person.id}`,
                            onClick: (ve) => De(oe)
                          }, e.toDisplayString(K.$t("关闭会议补充")), 9, m$),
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
                      oe.extraCount && (oe.person.id === w.value || O.value) ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": `mm-vp-samples-clear-${oe.person.id}`,
                            title: f(oe),
                            onClick: (ve) => be(oe)
                          }, e.toDisplayString(K.$t("删除补充样本")), 9, u$),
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
                      oe.needsUpdate ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 3 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": `mm-vp-copy-${oe.person.id}`,
                            onClick: (ve) => le(oe)
                          }, e.toDisplayString(K.$t("复制重录链接")), 9, p$),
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
                        "data-test": `mm-vp-rec-${oe.person.id}`,
                        onClick: (ve) => _e(oe.person.id)
                      }, e.toDisplayString(K.$t("现场重录")), 9, v$),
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
                        "data-test": `mm-vp-del-${oe.person.id}`,
                        onClick: (ve) => fe(oe)
                      }, e.toDisplayString(K.$t("删除（撤回授权）")), 9, k$)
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
                        "data-test": `mm-vp-rec-${oe.person.id}`,
                        onClick: (ve) => _e(oe.person.id)
                      }, e.toDisplayString(K.$t("现场录音")), 9, g$),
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
                        "data-test": `mm-vp-copy-${oe.person.id}`,
                        onClick: (ve) => le(oe)
                      }, e.toDisplayString(K.$t("复制链接")), 9, f$),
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
                        onClick: (ve) => Ee(oe.person.id)
                      }, e.toDisplayString(K.$t("代为采集")), 9, y$)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ], 10, QE))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ]),
      e.createElementVNode("footer", E$, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(K.$t("共 {n} 人", { n: X.value.length })),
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
        Z.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": K.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: Z.value.page <= 1,
            "aria-label": K.$t("上一页"),
            onClick: Y[4] || (Y[4] = (oe) => V.value = Z.value.page - 1)
          }, [...Y[34] || (Y[34] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, N$),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(Z.value.pages, (oe) => (e.openBlock(), e.createElementBlock("button", {
              key: oe,
              type: "button",
              class: e.normalizeClass({ on: oe === Z.value.page }),
              "aria-current": oe === Z.value.page ? "page" : void 0,
              onClick: (ve) => V.value = oe
            }, e.toDisplayString(oe), 11, V$))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: Z.value.page >= Z.value.pages,
            "aria-label": K.$t("下一页"),
            onClick: Y[5] || (Y[5] = (oe) => V.value = Z.value.page + 1)
          }, [...Y[35] || (Y[35] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, h$)
        ], 8, $$)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createVNode(jt, {
        open: D.value,
        title: K.$t("导入录音代为采集"),
        icon: "ri-mic-line",
        size: "md",
        description: K.$t("管理员代员工导入一段 10～15 秒、只有本人说话的清晰录音。必须先取得本人对采集声纹的单独同意。"),
        onClose: Y[9] || (Y[9] = (oe) => D.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: Y[8] || (Y[8] = (oe) => D.value = !1)
            },
            e.toDisplayString(K.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !E.personId || !E.path || !E.consent,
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
              e.toDisplayString(K.$t("校验并采集")),
              1
              /* TEXT */
            )
          ], 8, C$)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", b$, [
            e.createElementVNode("div", _$, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(K.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(tt, {
                modelValue: E.personId,
                "onUpdate:modelValue": Y[6] || (Y[6] = (oe) => E.personId = oe),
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
                e.toDisplayString(K.$t("录音文件")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "input",
                {
                  ref_key: "fileEl",
                  ref: m,
                  type: "file",
                  accept: ".mp3,.m4a,.wav,.aac,.amr,.flac,.ogg,.opus,.wma,.webm,.caf,.aiff,audio/*",
                  "data-test": "mm-vp-file",
                  onChange: $e
                },
                null,
                544
                /* NEED_HYDRATION, NEED_PATCH */
              ),
              E.path ? (e.openBlock(), e.createElementBlock(
                "small",
                w$,
                e.toDisplayString(E.path),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("label", S$, [
              e.withDirectives(e.createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": Y[7] || (Y[7] = (oe) => E.consent = oe),
                  type: "checkbox",
                  "data-test": "mm-vp-consent"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [e.vModelCheckbox, E.consent]
              ]),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(K.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )
            ]),
            u.value ? (e.openBlock(), e.createElementBlock("p", D$, [
              Y[37] || (Y[37] = e.createElementVNode(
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
      e.createVNode(jt, {
        open: h.value,
        title: K.$t("现场录音采集声纹"),
        icon: "ri-mic-line",
        size: "md",
        description: K.$t("直接用本机麦克风录 10～15 秒声音；请由被采集人本人朗读并授权同意。"),
        onClose: Y[15] || (Y[15] = (oe) => h.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: Y[14] || (Y[14] = (oe) => h.value = !1)
            },
            e.toDisplayString(K.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !C.personId || !C.recorded || !C.consent,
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
              e.toDisplayString(K.$t("提交声纹")),
              1
              /* TEXT */
            )
          ], 8, O$)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", T$, [
            e.createElementVNode("div", I$, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(K.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(tt, {
                modelValue: C.personId,
                "onUpdate:modelValue": Y[10] || (Y[10] = (oe) => C.personId = oe),
                people: l.people,
                depts: l.depts,
                multiple: !1,
                "max-height": 180
              }, null, 8, ["modelValue", "people", "depts"]),
              C.personId ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                "small",
                M$,
                e.toDisplayString(K.$t("先选被采集的是谁：不会默认成你自己，免得把别人的声音记到你名下")),
                1
                /* TEXT */
              ))
            ]),
            h.value ? (e.openBlock(), e.createBlock(ql, {
              key: 0,
              script: j.value,
              disabled: a.value,
              onRecorded: Y[11] || (Y[11] = (oe) => C.recorded = oe),
              onReset: Y[12] || (Y[12] = (oe) => C.recorded = null)
            }, null, 8, ["script", "disabled"])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", z$, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": Y[13] || (Y[13] = (oe) => C.consent = oe),
                type: "checkbox",
                disabled: !C.personId,
                "data-test": "mm-vp-rec-consent"
              }, null, 8, A$), [
                [e.vModelCheckbox, C.consent]
              ]),
              C.personId ? (e.openBlock(), e.createElementBlock(
                "span",
                L$,
                e.toDisplayString(C.personId === w.value ? K.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。") : K.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "span",
                j$,
                e.toDisplayString(K.$t("选好员工后在这里确认授权")),
                1
                /* TEXT */
              ))
            ]),
            M.value ? (e.openBlock(), e.createElementBlock("p", F$, [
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
}), R$ = /* @__PURE__ */ ke(P$, [["__scopeId", "data-v-69ad4877"]]), q$ = {
  class: "mm-so",
  "data-test": "mm-org"
}, H$ = { class: "mm-sp__head" }, K$ = { class: "ss-actions" }, W$ = ["disabled"], G$ = ["disabled"], x$ = {
  key: 0,
  class: "ss-note warn"
}, Y$ = {
  key: 1,
  class: "ss-note warn",
  "data-test": "mm-org-warnings"
}, J$ = {
  key: 2,
  class: "ss-note danger"
}, Q$ = {
  key: 3,
  class: "mm-so__last",
  "data-test": "mm-org-last"
}, X$ = { class: "mm-so__lasthead" }, Z$ = {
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
}, vN = ["data-test"], kN = ["placeholder"], gN = ["placeholder"], fN = { class: "mm-so__ops" }, yN = ["disabled", "onClick"], EN = ["title"], $N = { class: "mono" }, NN = { class: "mm-so__ops" }, VN = ["data-test", "onClick"], hN = /* @__PURE__ */ e.defineComponent({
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
    ], r = l, p = s, o = we.useNotificationStore(), c = e.ref(!1), a = e.ref(""), d = e.ref(null), i = e.ref(""), y = e.ref(""), N = e.computed(() => !!ye.value?.wecomConnected), g = (f) => ye.value?.org.source !== "demo" || !!f.wecomIdManual, V = (f) => f.mobile || f.wecomUserId && g(f) ? t.t("群消息能提醒到本人") : t.t("没有手机号和企微账号：群消息里只写姓名"), D = e.ref(""), E = e.reactive({ mobile: "", wecomUserId: "" });
    function u(f) {
      D.value = f.id, E.mobile = f.mobile || "", E.wecomUserId = f.wecomUserId && g(f) ? f.wecomUserId : "";
    }
    async function m(f) {
      c.value = !0, a.value = "";
      try {
        const $ = { personId: f.id, mobile: E.mobile.trim() };
        (E.wecomUserId.trim() || g(f)) && ($.wecomUserId = E.wecomUserId.trim()), await se("org.person.contact", $), D.value = "", o.success(t.t("已保存")), p("changed");
      } catch ($) {
        a.value = ie.errorMessage($);
      } finally {
        c.value = !1;
      }
    }
    async function h() {
      c.value = !0, a.value = "";
      try {
        const f = await se("org.importFile");
        if (!f) return;
        d.value = f, o.success(t.t("导入完成：新增 {a}、变更 {b}、离职 {c}", { a: f.added.length, b: f.changed.length, c: f.left.length })), p("changed");
      } catch (f) {
        a.value = ie.errorMessage(f);
      } finally {
        c.value = !1;
      }
    }
    const C = e.computed(() => d.value ?? ye.value?.org.lastSync ?? null), M = e.computed(() => r.people.filter((f) => f.deptId === y.value && !f.left)), T = (f) => r.people.find(($) => $.id === f)?.name || f, w = (f) => r.people.filter(($) => $.deptId === f && !$.left).length, O = (f) => f.leaderIds.map(T).join(t.t("、")), I = (f) => {
      const $ = r.depts.find((z) => z.id === y.value);
      return $ ? $.leaderIds.indexOf(f) + 1 : 0;
    };
    e.watch(() => r.depts, (f) => {
      f.some(($) => $.id === y.value) || (y.value = f[0]?.id ?? "");
    }, { immediate: !0 });
    async function _() {
      c.value = !0, a.value = "";
      try {
        const f = await se("org.sync");
        d.value = f, f?.error ? a.value = Se(f.error, t.t("同步出错")) : o.success(t.t("同步完成：新增 {a}、变更 {b}、离职 {c}", { a: f?.added?.length ?? 0, b: f?.changed?.length ?? 0, c: f?.left?.length ?? 0 })), p("changed");
      } catch (f) {
        a.value = ie.errorMessage(f);
      } finally {
        c.value = !1;
      }
    }
    return (f, $) => (e.openBlock(), e.createElementBlock("div", q$, [
      e.createElementVNode("header", H$, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(f.$t("通讯录同步")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(f.$t("人员只来自企微通讯录：部门、部门负责人（任务下发给第一位）、成员、职务、直属上级。系统内不维护人员信息；离职人员保留历史数据，不能再被选。")),
            1
            /* TEXT */
          ),
          e.createElementVNode("p", null, [
            e.createTextVNode(
              e.toDisplayString(f.$t("没有企微自建应用时，可以导入企微管理后台导出的通讯录表格（通讯录 → 批量导入/导出 → 导出成员）。群消息按手机号或企微账号提醒本人，表里没有的可以在下面逐个填。")) + " ",
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link",
              "data-test": "mm-org-link-contacts",
              onClick: $[0] || ($[0] = (z) => e.unref(je)(e.unref(He).contacts))
            }, [
              e.createTextVNode(
                e.toDisplayString(f.$t("去企微后台导出")) + " ",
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
        e.createElementVNode("div", K$, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: c.value,
            "data-test": "mm-org-import",
            onClick: h
          }, [
            $[5] || ($[5] = e.createElementVNode(
              "i",
              { class: "ri-file-excel-2-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(f.$t("导入通讯录表格")),
              1
              /* TEXT */
            )
          ], 8, W$),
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
              e.toDisplayString(f.$t("立即同步")),
              1
              /* TEXT */
            )
          ], 8, G$)
        ])
      ]),
      N.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", x$, [
        $[6] || ($[6] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(f.$t("未连接企微：「立即同步」会载入演示组织。到「消息推送」里填好 CorpID / AgentID / Secret 后再同步，就是真实通讯录。")),
          1
          /* TEXT */
        )
      ])),
      C.value?.warnings?.length ? (e.openBlock(), e.createElementBlock("div", Y$, [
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
            e.renderList(C.value.warnings, (z, A) => (e.openBlock(), e.createElementBlock(
              "p",
              { key: A },
              e.toDisplayString(z),
              1
              /* TEXT */
            ))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      a.value ? (e.openBlock(), e.createElementBlock("p", J$, [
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
      C.value ? (e.openBlock(), e.createElementBlock("section", Q$, [
        e.createElementVNode("div", X$, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(f.$t("上次同步")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(e.unref(xe)(C.value.at)),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(f.$t("操作人 {name}", { name: T(C.value.by) })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            {
              class: e.normalizeClass(["ss-chip", C.value.source === "demo" ? "brand" : "ok"])
            },
            e.toDisplayString(C.value.source === "wecom" ? f.$t("企微通讯录") : C.value.source === "import" ? f.$t("导入的通讯录") : f.$t("演示组织")),
            3
            /* TEXT, CLASS */
          ),
          C.value.error ? (e.openBlock(), e.createElementBlock(
            "span",
            Z$,
            e.toDisplayString(f.$t("同步出错")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        C.value.error ? (e.openBlock(), e.createElementBlock(
          "p",
          eN,
          e.toDisplayString(e.unref(Se)(C.value.error, f.$t("同步出错"))),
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
                  disabled: !C.value[z.key].length,
                  "aria-expanded": i.value === z.key,
                  onClick: (A) => i.value = i.value === z.key ? "" : z.key
                }, [
                  e.createElementVNode(
                    "b",
                    null,
                    e.toDisplayString(C.value[z.key].length),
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
        i.value && C.value[i.value].length ? (e.openBlock(), e.createElementBlock(
          "p",
          nN,
          e.toDisplayString(C.value[i.value].map(T).join(f.$t("、"))),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        aN,
        e.toDisplayString(f.$t("还没有同步过")),
        1
        /* TEXT */
      )),
      e.createElementVNode("div", oN, [
        e.createElementVNode("nav", {
          class: "mm-so__depts",
          "aria-label": f.$t("部门")
        }, [
          e.createElementVNode(
            "p",
            rN,
            e.toDisplayString(f.$t("部门（{n}）", { n: l.depts.length })),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(l.depts, (z) => (e.openBlock(), e.createElementBlock("button", {
              key: z.id,
              type: "button",
              class: e.normalizeClass({ on: y.value === z.id }),
              "data-test": `mm-org-dept-${z.id}`,
              onClick: (A) => y.value = z.id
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
                e.toDisplayString(f.$t("{n} 人", { n: w(z.id) })) + " · " + e.toDisplayString(f.$t("负责人 {names}", { names: O(z) || "—" })),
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
            e.toDisplayString(f.$t("还没有部门")),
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
                  e.toDisplayString(f.$t("姓名")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(f.$t("职务")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(f.$t("直属上级")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(f.$t("部门负责人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(f.$t("企微账号")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(f.$t("手机号")),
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
              M.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", uN, [
                e.createElementVNode(
                  "td",
                  pN,
                  e.toDisplayString(f.$t("这个部门没有成员")),
                  1
                  /* TEXT */
                )
              ])),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(M.value, (z) => (e.openBlock(), e.createElementBlock("tr", {
                  key: z.id,
                  "data-test": `mm-org-row-${z.id}`
                }, [
                  e.createElementVNode("td", null, [
                    e.createVNode(ut, {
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
                    e.toDisplayString(z.leaderId ? T(z.leaderId) : "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("td", null, [
                    I(z.id) > 0 ? (e.openBlock(), e.createElementBlock(
                      "span",
                      {
                        key: 0,
                        class: e.normalizeClass(["ss-chip", I(z.id) === 1 ? "brand" : ""])
                      },
                      e.toDisplayString(I(z.id) === 1 ? f.$t("第一负责人") : f.$t("负责人 {n}", { n: I(z.id) })),
                      3
                      /* TEXT, CLASS */
                    )) : e.createCommentVNode("v-if", !0)
                  ]),
                  D.value === z.id ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": $[1] || ($[1] = (A) => E.wecomUserId = A),
                          class: "mm-so__in mono",
                          placeholder: f.$t("企微账号"),
                          spellcheck: "false",
                          "data-test": "mm-org-edit-uid"
                        }, null, 8, kN), [
                          [e.vModelText, E.wecomUserId]
                        ])
                      ]),
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": $[2] || ($[2] = (A) => E.mobile = A),
                          class: "mm-so__in mono",
                          type: "tel",
                          placeholder: f.$t("手机号"),
                          "data-test": "mm-org-edit-mobile"
                        }, null, 8, gN), [
                          [e.vModelText, E.mobile]
                        ])
                      ]),
                      e.createElementVNode("td", fN, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          disabled: c.value,
                          "data-test": "mm-org-edit-save",
                          onClick: (A) => m(z)
                        }, e.toDisplayString(f.$t("保存")), 9, yN),
                        e.createElementVNode(
                          "button",
                          {
                            type: "button",
                            class: "ss-link",
                            onClick: $[3] || ($[3] = (A) => D.value = "")
                          },
                          e.toDisplayString(f.$t("取消")),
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
                        title: V(z)
                      }, e.toDisplayString(z.wecomUserId && g(z) ? z.wecomUserId : "—"), 9, EN),
                      e.createElementVNode(
                        "td",
                        $N,
                        e.toDisplayString(z.mobile || "—"),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", NN, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          "data-test": `mm-org-edit-${z.id}`,
                          onClick: (A) => u(z)
                        }, e.toDisplayString(f.$t("编辑")), 9, VN)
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
}), bN = /* @__PURE__ */ ke(hN, [["__scopeId", "data-v-2128e70b"]]), _N = {
  class: "mm-sr",
  "data-test": "mm-roles"
}, BN = { class: "mm-sp__head" }, wN = {
  key: 0,
  class: "ss-note danger"
}, SN = { class: "mm-sr__cols" }, DN = { class: "mm-sr__card" }, CN = { class: "ss-muted" }, TN = { class: "mm-sr__card" }, IN = { class: "ss-muted" }, MN = {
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
  setup(l, { emit: s }) {
    const n = l, r = s, p = Ae.useDialog(), o = we.useNotificationStore(), c = e.ref(!1), a = e.ref(""), d = e.reactive({ adminIds: [], projectCreatorIds: [] }), i = (u, m) => u.length === m.length && u.every((h) => m.includes(h)), y = e.computed(() => !i(d.adminIds, n.settings.adminIds) || !i(d.projectCreatorIds, n.settings.projectCreatorIds)), N = e.computed(() => ye.value?.me.person?.id || ""), g = e.computed(() => !!N.value && n.settings.adminIds.includes(N.value) && !d.adminIds.includes(N.value));
    let V = { adminIds: [...n.settings.adminIds], projectCreatorIds: [...n.settings.projectCreatorIds] };
    function D() {
      V = { adminIds: [...n.settings.adminIds], projectCreatorIds: [...n.settings.projectCreatorIds] }, d.adminIds = [...V.adminIds], d.projectCreatorIds = [...V.projectCreatorIds];
    }
    D(), e.watch(() => n.settings, (u) => {
      const m = { adminIds: [...u.adminIds], projectCreatorIds: [...u.projectCreatorIds] };
      for (const h of ["adminIds", "projectCreatorIds"]) i(d[h], V[h]) && (d[h] = [...m[h]]);
      V = m;
    });
    async function E() {
      if (!(g.value && !await p.confirm({ title: t.t("去掉自己的管理员"), message: t.t("保存后你将无法再进入系统设置，确定吗？"), danger: !0 }))) {
        c.value = !0, a.value = "";
        try {
          const u = await se("settings.save", { patch: { adminIds: d.adminIds, projectCreatorIds: d.projectCreatorIds } });
          V = { adminIds: [...d.adminIds], projectCreatorIds: [...d.projectCreatorIds] }, o.success(t.t("角色权限已保存")), r("saved", u);
        } catch (u) {
          a.value = ie.errorMessage(u);
        } finally {
          c.value = !1;
        }
      }
    }
    return (u, m) => (e.openBlock(), e.createElementBlock("div", _N, [
      e.createElementVNode("header", BN, [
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
      a.value ? (e.openBlock(), e.createElementBlock("p", wN, [
        m[2] || (m[2] = e.createElementVNode(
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
      e.createElementVNode("div", SN, [
        e.createElementVNode("section", DN, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(u.$t("管理员（{n}）", { n: d.adminIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            CN,
            e.toDisplayString(u.$t("管理员可以进入系统设置、代办与演示时切换当前身份，也可以新建项目。至少保留一位。")),
            1
            /* TEXT */
          ),
          e.createVNode(tt, {
            modelValue: d.adminIds,
            "onUpdate:modelValue": m[0] || (m[0] = (h) => d.adminIds = h),
            people: l.people,
            depts: l.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ]),
        e.createElementVNode("section", TN, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(u.$t("可新建项目的人（{n}）", { n: d.projectCreatorIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            IN,
            e.toDisplayString(u.$t("除管理员外，还有谁可以新建项目；建项目时指定的项目负责人不需要在这里。")),
            1
            /* TEXT */
          ),
          e.createVNode(tt, {
            modelValue: d.projectCreatorIds,
            "onUpdate:modelValue": m[1] || (m[1] = (h) => d.projectCreatorIds = h),
            people: l.people,
            depts: l.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ])
      ]),
      g.value ? (e.openBlock(), e.createElementBlock("p", MN, [
        m[3] || (m[3] = e.createElementVNode(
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
      e.createElementVNode("div", zN, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: c.value || !y.value || !d.adminIds.length,
          "data-test": "mm-roles-save",
          onClick: E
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
        ], 8, AN),
        y.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: D
          },
          e.toDisplayString(u.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), LN = /* @__PURE__ */ ke(jN, [["__scopeId", "data-v-5a57acc8"]]), FN = {
  class: "mm-asr",
  "data-test": "mm-asr"
}, ON = ["aria-label"], UN = ["aria-checked"], PN = ["aria-checked"], RN = {
  key: 0,
  class: "ss-muted"
}, qN = { class: "mm-asr__tag" }, HN = {
  key: 0,
  class: "ss-chip ok",
  "data-test": "mm-asr-best-ready"
}, KN = { class: "mm-asr__facts" }, WN = {
  key: 0,
  class: "ss-note warn mm-asr__why"
}, GN = { class: "mm-asr__act" }, xN = ["disabled"], YN = { key: 0 }, JN = ["disabled"], QN = {
  class: "mm-asr__more",
  "data-test": "mm-asr-more"
}, XN = { class: "ss-table-wrap" }, ZN = { class: "ss-table mm-asr__table" }, eV = { class: "num" }, tV = { class: "num" }, lV = { class: "num" }, nV = { class: "num" }, aV = { class: "num" }, oV = ["data-test"], sV = { class: "num" }, rV = { class: "num" }, iV = { class: "num" }, cV = { class: "num" }, dV = { class: "num" }, mV = { class: "mm-asr__cell-act" }, uV = { class: "ss-chip ok" }, pV = ["disabled", "data-test", "onClick"], vV = ["disabled", "data-test", "onClick"], kV = {
  key: 2,
  class: "ss-muted"
}, gV = { class: "ss-muted mm-asr__src" }, fV = { class: "ss-field mm-asr__pref" }, yV = { value: "auto" }, EV = {
  key: 2,
  class: "mm-asr__cloud",
  "data-test": "mm-asr-cloud"
}, $V = { class: "ss-field" }, NV = { value: "dashscope" }, VV = { value: "siliconflow" }, hV = { value: "custom" }, bV = { class: "ss-field" }, _V = { class: "ss-field" }, BV = { id: "mm-asr-models" }, wV = ["value"], SV = { class: "ss-field" }, DV = {
  key: 0,
  class: "mm-asr__set"
}, CV = { class: "mm-asr__secret" }, TV = ["type", "placeholder"], IV = ["title"], MV = { class: "ss-note info" }, zV = { class: "mm-asr__act" }, AV = ["disabled"], jV = ["disabled"], LV = ["disabled"], FV = {
  key: 3,
  class: "mm-asr__bar",
  "data-test": "mm-asr-bar"
}, OV = {
  key: 4,
  class: "ss-muted mono mm-asr__log",
  "data-test": "mm-asr-log"
}, UV = {
  key: 5,
  class: "ss-note danger",
  "data-test": "mm-asr-error"
}, PV = /* @__PURE__ */ e.defineComponent({
  __name: "AsrModelPicker",
  emits: ["changed"],
  setup(l, { expose: s, emit: n }) {
    const r = n, p = we.useNotificationStore(), o = e.ref(null), c = e.ref(!1), a = e.ref(!1), d = e.ref(""), i = e.ref(""), y = e.ref(""), N = e.ref(""), g = e.ref(null), V = /* @__PURE__ */ new Set(["asr-meeting-sensevoice", "asr-meeting-firered2"]), D = e.ref("local"), E = e.ref("auto"), u = e.reactive({ provider: "dashscope", baseUrl: "", model: "", apiKey: "" }), m = e.ref(!1), h = e.ref(""), C = e.ref(!1), M = e.computed(() => o.value?.asr.presets ?? []), T = e.computed(() => M.value.find((j) => j.id === u.provider)), w = e.computed(() => T.value?.models ?? []), O = e.computed(() => T.value?.keyUrl || ""), I = e.computed(() => !!o.value?.models.asrReady), _ = e.computed(() => o.value?.recommend.engine === "firered" ? { title: t.t("FireRedASR2（最准）+ SenseVoice 兜底"), desc: t.t("实测最准的本机模型：普通话、各地口音、吴语 / 上海话 / 闽南语 / 粤语和专业名词都明显好于以前的 Whisper。嘈杂片段自动换 SenseVoice 的结果，不会出乱码。") } : { title: t.t("SenseVoice（快速）"), desc: t.t("又快又小：普通话、口音和粤语都认，带标点，比以前的 Whisper 准一倍，1 小时录音一两分钟转完。") }), f = e.computed(() => {
      const j = o.value?.recommend, F = o.value?.hardware;
      if (!j?.downgradeReason || !F) return "";
      const P = j.downgradeReason === "memory" ? t.t("内存 {n} GB", { n: F.memGb }) : j.downgradeReason === "cores" ? t.t("处理器 {n} 核", { n: F.cores }) : t.t("磁盘只剩 {n} GB", { n: F.freeDiskGb ?? 0 });
      return t.t("最准的 FireRedASR2 需要 16 GB 以上内存、8 核以上处理器和约 1.5 GB 磁盘，这台电脑{why}，所以推荐 SenseVoice。", { why: P });
    }), $ = e.computed(() => {
      const j = o.value;
      if (!j) return [];
      const F = j.estimates;
      return [
        { key: "firered", name: "FireRedASR2", note: t.t("最准，含方言"), room: "12.5%", phone: "10.6%", wu: "18.5%", time: F ? t.t("约 {n} 分钟", { n: F.firered }) : "—", size: "1.2 GB", ready: !!j.models.fireRed, installId: "asr-meeting-firered2" },
        { key: "sensevoice", name: "SenseVoice", note: t.t("快、小，也做兜底"), room: "14.3%", phone: "20.3%", wu: "34.5%", time: F ? t.t("约 {n} 分钟", { n: F.sensevoice }) : "—", size: "228 MB", ready: !!j.models.senseVoice, installId: "asr-meeting-sensevoice" },
        { key: "whisper", name: "Whisper large-v3", note: t.t("只在阿拉伯语等其他语种时用"), room: "31.7%", phone: "34.5%", wu: "77.7%", time: t.t("约 16 分钟"), size: "2.9 GB", ready: j.models.asrModel === "large-v3", installId: "" }
      ];
    });
    function z(j) {
      const F = j.asr.cloud, P = F?.provider ?? "dashscope", le = j.asr.presets.find((me) => me.id === P);
      return { mode: j.asr.mode, localModel: j.asr.localModel, cloud: { provider: P, baseUrl: F?.baseUrl ?? le?.baseUrl ?? "", model: F?.model ?? le?.models[0] ?? "", apiKey: "" } };
    }
    function A(j) {
      const F = z(j);
      D.value = F.mode, E.value = F.localModel, Object.assign(u, F.cloud);
    }
    function ee(j) {
      const F = z(j);
      return D.value !== F.mode || E.value !== F.localModel || u.provider !== F.cloud.provider || u.baseUrl !== F.cloud.baseUrl || u.model !== F.cloud.model || u.apiKey !== "";
    }
    function X(j) {
      if (!j) return;
      const F = j.activeId && V.has(j.activeId) ? j.activeId : (j.queue || []).find((le) => V.has(le)) || "", P = !!y.value;
      y.value = F, F ? (N.value = j.line || t.t("正在下载…"), g.value = typeof j.percent == "number" ? j.percent : null, i.value = "") : (g.value = null, j.error ? (i.value = Se(j.error, t.t("下载失败")), N.value = "") : P && (N.value = j.line || t.t("下载完成")));
    }
    async function Z() {
      c.value = !0;
      try {
        const j = o.value, F = await se("setup.status"), P = !!j && ee(j);
        o.value = F, F && (P || A(F), X(F.modelDownload)), F?.modelDownload?.error || (i.value = "");
      } catch (j) {
        i.value = ie.errorMessage(j);
      } finally {
        c.value = !1;
      }
    }
    async function L(j, F) {
      a.value = !0, d.value = j, i.value = "";
      try {
        await F();
      } catch (P) {
        i.value = ie.errorMessage(P);
      } finally {
        a.value = !1, d.value = "";
      }
    }
    function ne(j) {
      if (h.value = "", j === "cloud") {
        D.value = "cloud";
        return;
      }
      D.value = "local", o.value?.asr.mode !== "local" && W();
    }
    function W() {
      return L("mode", async () => {
        const j = await se("asr.mode.save", { mode: D.value === "cloud" ? "cloud" : "local", localModel: E.value });
        o.value && j && (o.value.asr = j), r("changed");
      });
    }
    function H() {
      const j = T.value;
      u.baseUrl = j?.baseUrl ?? "", u.model = j?.models[0] ?? "", h.value = "";
    }
    function x() {
      return { provider: u.provider, baseUrl: u.baseUrl.trim(), model: u.model.trim(), apiKey: u.apiKey.trim() };
    }
    function te() {
      return h.value = "", L("test", async () => {
        const j = await se("asr.cloud.test", x());
        C.value = !!j?.ok, h.value = j?.ok ? t.t("连接正常（{n} 毫秒），地址、模型和 API Key 都对", { n: j.ms ?? 0 }) : Se(j?.error, t.t("连接失败"));
      });
    }
    function ce() {
      return L("save", async () => {
        await se("asr.cloud.save", x());
        const j = await se("asr.mode.save", { mode: "cloud", localModel: E.value });
        o.value && j && (o.value.asr = j), u.apiKey = "", m.value = !1, p.success(t.t("已改为在线接口转写")), r("changed");
      });
    }
    async function J() {
      if (await We(t.t("清除在线接口和保存的 API Key？会议转写会改回本机模型。"), { danger: !0 }))
        return L("clear", async () => {
          const j = await se("asr.cloud.save", { clear: !0 });
          o.value && j && (o.value.asr = j, A(o.value)), r("changed");
        });
    }
    async function S() {
      if (m.value) {
        m.value = !1;
        return;
      }
      if (!u.apiKey && o.value?.asr.cloud?.hasKey)
        try {
          u.apiKey = (await se("asr.cloud.reveal"))?.apiKey || "";
        } catch (j) {
          i.value = ie.errorMessage(j);
          return;
        }
      m.value = !0;
    }
    function U() {
      je(O.value);
    }
    const q = () => window.electronAPI?.pyExt;
    async function de(j, F = !1) {
      const P = F ? [...j] : j.filter((me) => !(me === "asr-meeting-firered2" && o.value?.models.fireRed) && !(me === "asr-meeting-sensevoice" && o.value?.models.senseVoice));
      if (!P.length) {
        N.value = t.t("下载完成"), r("changed");
        return;
      }
      i.value = "", y.value = P[0], g.value = 0, N.value = t.t("开始下载…");
      try {
        const me = await se("model.download.start", { ids: P, ...F ? { force: !0 } : {} });
        X(me);
        return;
      } catch (me) {
        if (!/未知操作|unexpected action/i.test(ht(me))) {
          y.value = "", g.value = null, i.value = ie.errorMessage(me);
          return;
        }
      }
      const le = q();
      if (!le?.install) {
        y.value = "", g.value = null, i.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        for (const me of P) {
          y.value = me, N.value = t.t("开始下载…"), F && le.remove && await le.remove(me);
          const fe = await le.install(me);
          if (!fe?.ok) {
            i.value = Se(fe?.error, t.t("下载失败"));
            break;
          }
          await Z();
        }
        i.value || (N.value = t.t("下载完成")), r("changed");
      } catch (me) {
        i.value = ie.errorMessage(me);
      } finally {
        y.value = "", g.value = null;
      }
    }
    let pe = null, ge = null;
    return e.onMounted(() => {
      Z(), ge = Ke((F) => {
        if (F.type !== "model_download") return;
        const P = y.value;
        X(F.status), P && !y.value && Z().then(() => r("changed"));
      });
      const j = q();
      j?.onInstallProgress && (pe = j.onInstallProgress((F) => {
        F?.id && F.id === y.value && F.line && (N.value = String(F.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        pe?.();
      } catch {
      }
      try {
        ge?.();
      } catch {
      }
    }), s({ reload: Z }), (j, F) => (e.openBlock(), e.createElementBlock("section", FN, [
      e.createElementVNode("div", {
        class: "mm-asr__modes",
        role: "radiogroup",
        "aria-label": j.$t("转写方式")
      }, [
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": D.value !== "cloud",
          class: e.normalizeClass({ on: D.value !== "cloud" }),
          "data-test": "mm-asr-mode-local",
          onClick: F[0] || (F[0] = (P) => ne("local"))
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
        ], 10, UN),
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": D.value === "cloud",
          class: e.normalizeClass({ on: D.value === "cloud" }),
          "data-test": "mm-asr-mode-cloud",
          onClick: F[1] || (F[1] = (P) => ne("cloud"))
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
        ], 10, PN)
      ], 8, ON),
      c.value && !o.value ? (e.openBlock(), e.createElementBlock("p", RN, [
        F[12] || (F[12] = e.createElementVNode(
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
      ])) : o.value && D.value !== "cloud" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode(
            "article",
            {
              class: e.normalizeClass(["mm-asr__best", { ready: I.value }]),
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
                    e.toDisplayString(j.$t("为这台电脑推荐")),
                    1
                    /* TEXT */
                  )
                ]),
                I.value ? (e.openBlock(), e.createElementBlock(
                  "span",
                  HN,
                  e.toDisplayString(j.$t("已就绪")),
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
                    e.toDisplayString(j.$t("约 {n} MB", { n: o.value.recommend.sizeMb })),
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
                    e.toDisplayString(j.$t("1 小时录音约 {n} 分钟", { n: o.value.recommend.estMinPerHour })),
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
                    e.toDisplayString(j.$t("全程在本机")),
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
                  e.toDisplayString(f.value),
                  1
                  /* TEXT */
                )
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", GN, [
                I.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "ss-btn sm",
                  disabled: !!y.value,
                  "data-test": "mm-asr-best-reinstall",
                  onClick: F[3] || (F[3] = (P) => de(o.value.recommend.installIds, !0))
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
                    e.toDisplayString(j.$t("重新下载")),
                    1
                    /* TEXT */
                  )
                ], 8, JN)) : (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn primary",
                      disabled: !!y.value,
                      "data-test": "mm-asr-best-install",
                      onClick: F[2] || (F[2] = (P) => de(o.value.recommend.installIds))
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
                        e.toDisplayString(j.$t("一键下载")),
                        1
                        /* TEXT */
                      )
                    ], 8, xN),
                    o.value.recommend.installIds.length > 1 ? (e.openBlock(), e.createElementBlock(
                      "small",
                      YN,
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
          e.createElementVNode("details", QN, [
            e.createElementVNode(
              "summary",
              null,
              e.toDisplayString(j.$t("全部本机模型与实测对比")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", XN, [
              e.createElementVNode("table", ZN, [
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
                      eV,
                      e.toDisplayString(j.$t("会议室录音")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      tV,
                      e.toDisplayString(j.$t("电话音质")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      lV,
                      e.toDisplayString(j.$t("吴语方言")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      nV,
                      e.toDisplayString(j.$t("1 小时耗时")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      aV,
                      e.toDisplayString(j.$t("体积")),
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
                    e.renderList($.value, (P) => (e.openBlock(), e.createElementBlock("tr", {
                      key: P.key,
                      "data-test": `mm-asr-row-${P.key}`
                    }, [
                      e.createElementVNode("td", null, [
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(P.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(P.note),
                          1
                          /* TEXT */
                        )
                      ]),
                      e.createElementVNode(
                        "td",
                        sV,
                        e.toDisplayString(P.room),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        rV,
                        e.toDisplayString(P.phone),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        iV,
                        e.toDisplayString(P.wu),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        cV,
                        e.toDisplayString(P.time),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        dV,
                        e.toDisplayString(P.size),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", mV, [
                        P.ready ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createElementVNode(
                              "span",
                              uV,
                              e.toDisplayString(j.$t("已下载")),
                              1
                              /* TEXT */
                            ),
                            P.installId ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "ss-btn sm",
                              disabled: !!y.value,
                              "data-test": `mm-asr-reinstall-${P.key}`,
                              onClick: (le) => de([P.installId], !0)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(y.value === P.installId ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                            ], 8, pV)) : e.createCommentVNode("v-if", !0)
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : P.installId ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "ss-btn sm",
                          disabled: !!y.value,
                          "data-test": `mm-asr-install-${P.key}`,
                          onClick: (le) => de([P.installId])
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(y.value === P.installId ? "ri-loader-4-line spin" : "ri-download-2-line")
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
                        ], 8, vV)) : (e.openBlock(), e.createElementBlock(
                          "small",
                          kV,
                          e.toDisplayString(j.$t("在 设置 → 语音 下载")),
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
              e.toDisplayString(j.$t("表中是字错率（越低越准），用同一批带标准答案的录音在本机实测；耗时按这台电脑的配置估算。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("label", fV, [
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
                  "onUpdate:modelValue": F[4] || (F[4] = (P) => E.value = P),
                  "data-test": "mm-asr-pref",
                  onChange: F[5] || (F[5] = (P) => W())
                },
                [
                  e.createElementVNode(
                    "option",
                    yV,
                    e.toDisplayString(j.$t("自动（推荐）：装了 FireRedASR2 用它，否则 SenseVoice")),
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
                [e.vModelSelect, E.value]
              ])
            ])
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : o.value && D.value === "cloud" ? (e.openBlock(), e.createElementBlock("div", EV, [
        e.createElementVNode("label", $V, [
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
              "onUpdate:modelValue": F[6] || (F[6] = (P) => u.provider = P),
              "data-test": "mm-asr-cloud-provider",
              onChange: H
            },
            [
              e.createElementVNode(
                "option",
                NV,
                e.toDisplayString(j.$t("阿里云百炼 · Qwen3-ASR-Flash（方言好）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "option",
                VV,
                e.toDisplayString(j.$t("硅基流动 · SenseVoice / TeleSpeech 方言")),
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
                hV,
                e.toDisplayString(j.$t("其他（OpenAI 兼容接口）")),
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
        e.createElementVNode("label", bV, [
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
              "onUpdate:modelValue": F[7] || (F[7] = (P) => u.baseUrl = P),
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
        e.createElementVNode("label", _V, [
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
              "onUpdate:modelValue": F[8] || (F[8] = (P) => u.model = P),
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
          e.createElementVNode("datalist", BV, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(w.value, (P) => (e.openBlock(), e.createElementBlock("option", {
                key: P,
                value: P
              }, null, 8, wV))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ]),
        e.createElementVNode("label", SV, [
          e.createElementVNode("span", null, [
            F[23] || (F[23] = e.createTextVNode(
              "API Key ",
              -1
              /* CACHED */
            )),
            o.value.asr.cloud?.hasKey ? (e.openBlock(), e.createElementBlock(
              "em",
              DV,
              e.toDisplayString(j.$t("已保存")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("span", CV, [
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": F[9] || (F[9] = (P) => u.apiKey = P),
              type: m.value ? "text" : "password",
              autocomplete: "new-password",
              spellcheck: "false",
              placeholder: o.value.asr.cloud?.hasKey ? j.$t("已保存，点右边的眼睛查看") : j.$t("粘贴 API Key"),
              "data-test": "mm-asr-cloud-key"
            }, null, 8, TV), [
              [e.vModelDynamic, u.apiKey]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-asr__eye",
              title: m.value ? j.$t("隐藏") : j.$t("查看"),
              "data-test": "mm-asr-cloud-eye",
              onClick: S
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
            ], 8, IV)
          ]),
          O.value ? (e.openBlock(), e.createElementBlock(
            "a",
            {
              key: 0,
              class: "ss-link mm-asr__keylink",
              href: "#",
              onClick: e.withModifiers(U, ["prevent"])
            },
            e.toDisplayString(j.$t("去哪拿 API Key")),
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
            e.toDisplayString(j.$t("选在线接口后，会议录音会按片段（每段不超过 20 秒）上传到这个服务转写，按服务商的价格计费；认人（声纹）仍在本机。API Key 只加密保存在这台电脑。")),
            1
            /* TEXT */
          )
        ]),
        h.value ? (e.openBlock(), e.createElementBlock(
          "p",
          {
            key: 0,
            class: e.normalizeClass(["ss-note", C.value ? "ok" : "danger"]),
            "data-test": "mm-asr-cloud-test-msg"
          },
          [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(C.value ? "ri-checkbox-circle-line" : "ri-error-warning-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(h.value),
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
              e.toDisplayString(j.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, AV),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !u.model.trim() || !(u.apiKey.trim() || o.value.asr.cloud?.hasKey),
            "data-test": "mm-asr-cloud-save",
            onClick: ce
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
              e.toDisplayString(j.$t("保存并使用")),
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
            onClick: J
          }, e.toDisplayString(j.$t("清除在线接口")), 9, LV)) : e.createCommentVNode("v-if", !0)
        ])
      ])) : e.createCommentVNode("v-if", !0),
      y.value && g.value !== null ? (e.openBlock(), e.createElementBlock("div", FV, [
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
      N.value ? (e.openBlock(), e.createElementBlock(
        "p",
        OV,
        e.toDisplayString(N.value),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0),
      i.value ? (e.openBlock(), e.createElementBlock("p", UV, [
        F[25] || (F[25] = e.createElementVNode(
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
}), Hl = /* @__PURE__ */ ke(PV, [["__scopeId", "data-v-5526f7d1"]]), RV = {
  class: "mm-sa",
  "data-test": "mm-ai"
}, qV = { class: "mm-sp__head" }, HV = {
  key: 0,
  class: "ss-note danger"
}, KV = { class: "mm-sa__block" }, WV = { class: "ss-muted" }, GV = { class: "ss-field" }, xV = ["placeholder"], YV = { class: "ss-muted" }, JV = {
  key: 0,
  class: "mm-sa__hw",
  "data-test": "mm-ai-hotword"
}, QV = {
  class: "ss-chip ok",
  "data-test": "mm-ai-hotword-ready"
}, XV = { class: "ss-muted" }, ZV = { class: "ss-chip warn" }, eh = { class: "ss-muted" }, th = ["disabled"], lh = {
  key: 2,
  class: "mm-sa__hwbar"
}, nh = {
  key: 3,
  class: "ss-muted mono",
  "data-test": "mm-ai-hotword-log"
}, ah = {
  key: 4,
  class: "ss-note danger"
}, oh = { class: "mm-sa__block" }, sh = { class: "mm-sa__range" }, rh = { class: "ss-muted" }, ih = { class: "mm-sa__block" }, ch = { class: "ss-field" }, dh = ["placeholder"], mh = { class: "ss-field" }, uh = ["placeholder"], ph = { class: "ss-field" }, vh = ["placeholder"], kh = { class: "ss-actions" }, gh = ["disabled"], fh = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsAi",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(l, { emit: s }) {
    const n = l, r = s, p = we.useNotificationStore(), o = e.ref(!1), c = e.ref(""), a = e.reactive({ voiceprintThreshold: 0.55, glossary: "", planPrompt: "", summaryPrompt: "", organizePrompt: "" });
    function d(h) {
      const C = h.ai ?? { voiceprintThreshold: 0.55 };
      return {
        voiceprintThreshold: Number.isFinite(C.voiceprintThreshold) ? C.voiceprintThreshold : 0.55,
        glossary: C.glossary ?? "",
        planPrompt: C.planPrompt ?? "",
        summaryPrompt: C.summaryPrompt ?? "",
        organizePrompt: C.organizePrompt ?? ""
      };
    }
    const i = e.reactive({ loaded: !1, ready: !1, id: "asr-meeting-seaco-hotword", sizeMb: 337, installing: !1, pct: null, line: "", error: "" });
    function y(h) {
      if (!h) return !1;
      const C = h.activeId === i.id || (h.queue || []).includes(i.id), M = i.installing;
      return i.installing = C, C ? (i.line = h.line || t.t("正在下载…"), i.pct = typeof h.percent == "number" ? h.percent : null, i.error = "") : M && (i.pct = null, h.error ? (i.error = Se(h.error, t.t("下载失败")), i.line = "") : i.line = h.line || t.t("下载完成")), M && !C;
    }
    async function N() {
      try {
        const h = await se("setup.status");
        i.ready = !!h?.models?.hotword, h?.recommend?.hotwordInstallId && (i.id = h.recommend.hotwordInstallId), h?.recommend?.hotwordSizeMb && (i.sizeMb = h.recommend.hotwordSizeMb), y(h?.modelDownload), i.loaded = !0;
      } catch {
        i.loaded = !1;
      }
    }
    async function g() {
      i.error = "", i.installing = !0, i.pct = 0, i.line = t.t("开始下载…");
      try {
        y(await se("model.download.start", { ids: [i.id] }));
      } catch (h) {
        i.installing = !1, i.error = ie.errorMessage(h);
      }
    }
    let V = null;
    e.onMounted(() => {
      N(), V = Ke((h) => {
        h.type === "model_download" && y(h.status) && N();
      });
    }), e.onBeforeUnmount(() => {
      try {
        V?.();
      } catch {
      }
    });
    const D = e.computed(() => JSON.stringify(d(n.settings)) !== JSON.stringify({ ...a, voiceprintThreshold: Number(a.voiceprintThreshold) }));
    let E = d(n.settings);
    function u() {
      E = d(n.settings), Object.assign(a, E);
    }
    u(), e.watch(() => n.settings, (h) => {
      const C = d(h);
      for (const M of ["glossary", "planPrompt", "summaryPrompt", "organizePrompt"]) a[M] === E[M] && (a[M] = C[M]);
      Number(a.voiceprintThreshold) === E.voiceprintThreshold && (a.voiceprintThreshold = C.voiceprintThreshold), E = C;
    });
    async function m() {
      o.value = !0, c.value = "";
      try {
        const h = Math.max(0, Math.min(1, Number(a.voiceprintThreshold) || 0.55)), C = {
          voiceprintThreshold: Math.round(h * 100) / 100,
          glossary: a.glossary.trim(),
          // 空串 = 用内置（不用 undefined：JSON 往返会丢字段，主进程深合并时清不掉旧提示词）
          planPrompt: a.planPrompt.trim(),
          summaryPrompt: a.summaryPrompt.trim(),
          organizePrompt: a.organizePrompt.trim()
        }, M = await se("settings.save", { patch: { ai: C } });
        p.success(t.t("AI 能力配置已保存")), E = { ...a, voiceprintThreshold: Number(a.voiceprintThreshold) }, r("saved", M);
      } catch (h) {
        c.value = ie.errorMessage(h);
      } finally {
        o.value = !1;
      }
    }
    return (h, C) => (e.openBlock(), e.createElementBlock("div", RV, [
      e.createElementVNode("header", qV, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(h.$t("AI 能力配置")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(h.$t("转写、声纹识别、执行方案和总结报告用到的 AI。文字类 AI 用你在应用里选的模型；模型不可用时都有确定性兜底，流程不会断。报告里的数字由系统计算，模型只写叙述。")),
            1
            /* TEXT */
          )
        ])
      ]),
      c.value ? (e.openBlock(), e.createElementBlock("p", HV, [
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
      e.createElementVNode("section", KV, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(h.$t("转写")),
          1
          /* TEXT */
        ),
        e.createVNode(Hl),
        e.createElementVNode(
          "p",
          WV,
          e.toDisplayString(h.$t("录音和录屏都按停顿切片后逐段转写；文字记录（txt / docx / srt / vtt 等）跳过转写。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", GV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(h.$t("转写术语表（热词）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": C[0] || (C[0] = (M) => a.glossary = M),
            rows: "4",
            "data-test": "mm-ai-glossary",
            placeholder: h.$t("一行一个，例如：漏扫率、错分率、签收率、D仓、中班")
          }, null, 8, xV), [
            [e.vModelText, a.glossary]
          ])
        ]),
        e.createElementVNode(
          "p",
          YV,
          e.toDisplayString(h.$t("公司自己的指标名、仓号、班次、产品名、客户名等。语音识别常把这类词听成读音相近的别的词（「漏扫率」听成「漏水率」）：下好热词增强模型后，转写时就按这张表识别；连上大模型时，校对还会再按它改一遍。")),
          1
          /* TEXT */
        ),
        i.loaded ? (e.openBlock(), e.createElementBlock("div", JV, [
          i.ready ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createElementVNode("span", QV, [
                C[6] || (C[6] = e.createElementVNode(
                  "i",
                  { class: "ri-check-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(h.$t("热词增强模型已就绪")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "small",
                XV,
                e.toDisplayString(h.$t("转写时按术语表识别行业词，不用等大模型校对；术语表为空时不起作用。")),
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
                ZV,
                e.toDisplayString(h.$t("热词增强模型未下载")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                eh,
                e.toDisplayString(h.$t("下载后（约 {n} MB），本机转写时就按术语表识别行业词，比只靠大模型校对准；录音不出这台电脑。", { n: i.sizeMb })),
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
                  e.toDisplayString(i.installing ? h.$t("正在下载…") : h.$t("下载")),
                  1
                  /* TEXT */
                )
              ], 8, th)
            ],
            64
            /* STABLE_FRAGMENT */
          )),
          i.installing && i.pct !== null ? (e.openBlock(), e.createElementBlock("div", lh, [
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
            nh,
            e.toDisplayString(i.line),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          i.error ? (e.openBlock(), e.createElementBlock("p", ah, [
            C[7] || (C[7] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(e.unref(Se)(i.error, h.$t("下载失败"))),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ])) : e.createCommentVNode("v-if", !0)
      ]),
      e.createElementVNode("section", oh, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(h.$t("声纹识别")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", sh, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(h.$t("相似度下限")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": C[1] || (C[1] = (M) => a.voiceprintThreshold = M),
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
          rh,
          e.toDisplayString(h.$t("只和本场参会人的声纹比对；低于下限的发言人留给主持人试听后指认。调高更严（指认更多），调低更松（可能认错）。默认 0.55。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("section", ih, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(h.$t("提示词")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(h.$t("留空 = 用内置提示词")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", ch, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(h.$t("纪要整理（按议题 / 时间线整理、识别决议、3 行摘要）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": C[2] || (C[2] = (M) => a.organizePrompt = M),
            rows: "4",
            placeholder: h.$t("留空使用内置")
          }, null, 8, dh), [
            [e.vModelText, a.organizePrompt]
          ])
        ]),
        e.createElementVNode("label", mh, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(h.$t("执行方案（从决议拆任务：每项一个责任部门、执行事项、交付标准、建议完成时间）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": C[3] || (C[3] = (M) => a.planPrompt = M),
            rows: "4",
            placeholder: h.$t("留空使用内置")
          }, null, 8, uh), [
            [e.vModelText, a.planPrompt]
          ])
        ]),
        e.createElementVNode("label", ph, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(h.$t("项目总结（概况、关键决策、任务完成情况、变更与裁决记录）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": C[4] || (C[4] = (M) => a.summaryPrompt = M),
            rows: "4",
            placeholder: h.$t("留空使用内置")
          }, null, 8, vh), [
            [e.vModelText, a.summaryPrompt]
          ])
        ])
      ]),
      e.createElementVNode("div", kh, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: o.value || !D.value,
          "data-test": "mm-ai-save",
          onClick: m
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
            e.toDisplayString(h.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, gh),
        D.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: u
          },
          e.toDisplayString(h.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), yh = /* @__PURE__ */ ke(fh, [["__scopeId", "data-v-056c36d4"]]), Eh = { class: "mm-pf__head" }, $h = ["disabled", "title"], Nh = { class: "ss-muted" }, Vh = {
  key: 1,
  class: "ss-note danger"
}, hh = {
  key: 2,
  class: "mm-pf__empty"
}, bh = {
  key: 3,
  class: "ss-table-wrap"
}, _h = { class: "ss-table" }, Bh = { class: "num" }, wh = ["data-test"], Sh = { class: "nowrap" }, Dh = { class: "nowrap" }, Ch = { class: "mm-pf__err" }, Th = { class: "num" }, Ih = ["disabled", "data-test", "onClick"], Mh = {
  key: 4,
  class: "ss-muted"
}, zh = /* @__PURE__ */ e.defineComponent({
  __name: "PushFailedList",
  setup(l) {
    const s = e.ref([]), n = e.ref(0), r = e.ref(!1), p = e.ref(null);
    function o() {
      bt.value === "push-failed" && (bt.value = "", e.nextTick(() => p.value?.scrollIntoView?.({ block: "start", behavior: "smooth" })));
    }
    const c = e.ref(""), a = e.ref(""), d = e.ref(null), i = e.computed(() => !!ye.value?.pushChannel || !!ye.value?.wecomConnected);
    async function y() {
      try {
        const V = await se("notice.push.failed");
        s.value = V?.items ?? [], n.value = V?.total ?? 0, a.value = "";
      } catch (V) {
        a.value = ie.errorMessage(V);
      } finally {
        r.value = !0, o();
      }
    }
    async function N(V) {
      c.value = V || "all", a.value = "", d.value = null;
      try {
        d.value = await se("notice.push.retry", V ? { ids: [V] } : { all: !0 }), await Promise.all([y(), Ce().catch(() => null)]);
      } catch (D) {
        a.value = ie.errorMessage(D);
      } finally {
        c.value = "";
      }
    }
    e.watch(bt, () => {
      r.value && o();
    });
    let g = null;
    return e.onMounted(() => {
      y(), g = Ke((V) => {
        V.type === "changed" && V.scope === "notice" && !c.value && y();
      });
    }), e.onBeforeUnmount(() => g?.()), (V, D) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        ref_key: "rootEl",
        ref: p,
        class: "mm-pf",
        "data-test": "mm-push-failed"
      },
      [
        e.createElementVNode("div", Eh, [
          e.createElementVNode("h4", null, [
            e.createTextVNode(
              e.toDisplayString(V.$t("推送失败记录")) + " ",
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(V.$t("{n} 条", { n: n.value })),
              1
              /* TEXT */
            )
          ]),
          D[1] || (D[1] = e.createElementVNode(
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
            disabled: !!c.value || !i.value,
            title: i.value ? "" : V.$t("先配置并连接企业微信"),
            "data-test": "mm-push-retry-all",
            onClick: D[0] || (D[0] = (E) => N())
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(c.value === "all" ? "ri-loader-4-line spin" : "ri-send-plane-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(V.$t("全部重发")),
              1
              /* TEXT */
            )
          ], 8, $h)) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode(
          "p",
          Nh,
          e.toDisplayString(V.$t("企微卡片没发出去的通知（系统内消息中心照常有）。常见原因：手机页服务没开、接收人不在企微应用可见范围。处理好原因后再重发。")),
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
              e.toDisplayString(V.$t("重发成功 {a} 条，仍失败 {b} 条", { a: d.value.sent, b: d.value.failed })),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        a.value ? (e.openBlock(), e.createElementBlock("p", Vh, [
          D[2] || (D[2] = e.createElementVNode(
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
        !s.value.length && r.value ? (e.openBlock(), e.createElementBlock(
          "p",
          hh,
          e.toDisplayString(V.$t("没有发送失败的通知")),
          1
          /* TEXT */
        )) : s.value.length ? (e.openBlock(), e.createElementBlock("div", bh, [
          e.createElementVNode("table", _h, [
            e.createElementVNode("thead", null, [
              e.createElementVNode("tr", null, [
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(V.$t("时间")),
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
                  e.toDisplayString(V.$t("通知")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(V.$t("失败原因")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  Bh,
                  e.toDisplayString(V.$t("操作")),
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
                    Sh,
                    e.toDisplayString(e.unref(qe)(E.at)),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    Dh,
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
                    Ch,
                    e.toDisplayString(e.unref(Se)(E.error, V.$t("发送失败"))),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("td", Th, [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-link",
                      disabled: !!c.value || !i.value,
                      "data-test": `mm-push-retry-${E.id}`,
                      onClick: (u) => N(E.id)
                    }, e.toDisplayString(c.value === E.id ? V.$t("发送中…") : V.$t("重发")), 9, Ih)
                  ])
                ], 8, wh))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])
        ])) : e.createCommentVNode("v-if", !0),
        n.value > s.value.length ? (e.openBlock(), e.createElementBlock(
          "small",
          Mh,
          e.toDisplayString(V.$t("只列出最近 {n} 条", { n: s.value.length })),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ],
      512
      /* NEED_PATCH */
    ));
  }
}), Ah = /* @__PURE__ */ ke(zh, [["__scopeId", "data-v-eedbc8bb"]]), jh = {
  class: "mm-sw",
  "data-test": "mm-wecom"
}, Lh = { class: "mm-sp__head" }, Fh = {
  key: 0,
  class: "ss-note danger"
}, Oh = { class: "mm-sw__form" }, Uh = { class: "ss-grid" }, Ph = { class: "ss-field" }, Rh = { class: "ss-field" }, qh = { class: "ss-field" }, Hh = {
  key: 0,
  class: "mm-sw__set"
}, Kh = { class: "mm-sw__secret" }, Wh = ["type", "placeholder"], Gh = ["title", "disabled"], xh = { class: "ss-field" }, Yh = ["placeholder"], Jh = { class: "ss-muted" }, Qh = { class: "ss-actions" }, Xh = ["disabled"], Zh = ["disabled"], eb = {
  class: "mm-sw__form",
  "data-test": "mm-webhook"
}, tb = { class: "mm-sw__h" }, lb = { class: "mm-sw__steps" }, nb = { class: "ss-field" }, ab = {
  key: 0,
  class: "mm-sw__set",
  "data-test": "mm-webhook-set"
}, ob = ["placeholder"], sb = { class: "ss-muted" }, rb = { class: "ss-actions" }, ib = ["disabled"], cb = ["disabled"], db = ["disabled"], mb = { class: "mm-sw__events" }, ub = { class: "ss-table-wrap" }, pb = { class: "ss-table" }, vb = { class: "num" }, kb = { class: "wrap" }, gb = { class: "wrap" }, fb = { class: "ss-muted" }, yb = /* @__PURE__ */ e.defineComponent({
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
    ], c = Ae.useDialog(), a = we.useNotificationStore(), d = e.ref(!1), i = e.ref(""), y = e.ref(""), N = e.ref(null), g = e.reactive({ corpId: "", agentId: "", secret: "", cardBaseUrl: "" }), V = e.computed(() => !!ye.value?.wecomConnected), D = e.computed(() => ye.value?.pushChannel ?? (V.value ? "app" : null)), E = e.ref(""), u = e.ref(!1);
    async function m() {
      if (!u.value && !g.secret && n.settings.wecom.hasSecret)
        try {
          const A = await se("wecom.secret.reveal");
          g.secret = A?.secret || "";
        } catch (A) {
          y.value = ie.errorMessage(A);
          return;
        }
      u.value = !u.value;
    }
    const h = e.ref(null), C = e.computed(() => !g.corpId.trim() && !g.agentId.trim()), M = e.computed(() => C.value ? !!(n.settings.wecom.corpId || n.settings.wecom.agentId || n.settings.wecom.hasSecret) : !!g.corpId.trim() && !!g.agentId.trim() && (n.settings.wecom.hasSecret || !!g.secret)), T = (A) => ({ corpId: A?.corpId ?? "", agentId: A?.agentId ?? "", cardBaseUrl: A?.cardBaseUrl ?? "" });
    let w = T(n.settings.wecom);
    Object.assign(g, w), e.watch(() => n.settings.wecom, (A) => {
      const ee = T(A);
      for (const X of ["corpId", "agentId", "cardBaseUrl"]) g[X] === w[X] && (g[X] = ee[X]);
      w = ee;
    });
    async function O() {
      if (!(C.value && !await c.confirm({
        title: t.t("断开企微"),
        message: t.t("清空企微配置后，通讯录不再从企微同步，通知只进系统内消息中心。确定吗？"),
        danger: !0
      }))) {
        d.value = !0, i.value = "save", y.value = "", N.value = null;
        try {
          const A = { corpId: g.corpId.trim(), agentId: g.agentId.trim(), cardBaseUrl: g.cardBaseUrl.trim() };
          g.secret && (A.secret = g.secret), await se("wecom.save", A), w = { corpId: g.corpId, agentId: g.agentId, cardBaseUrl: g.cardBaseUrl }, C.value && (g.secret = "", u.value = !1), a.success(C.value ? t.t("已断开企微") : t.t("企微配置已保存")), r("saved"), await Ce().catch(() => null);
        } catch (A) {
          y.value = ie.errorMessage(A);
        } finally {
          d.value = !1, i.value = "";
        }
      }
    }
    async function I(A, ee) {
      d.value = !0, i.value = A, y.value = "", h.value = null;
      try {
        await ee();
      } catch (X) {
        h.value = { ok: !1, error: ie.errorMessage(X) };
      } finally {
        d.value = !1, i.value = "";
      }
    }
    function _() {
      return I("hook", async () => {
        await se("wecom.webhook.save", { url: E.value.trim() }), E.value = "", a.success(t.t("群机器人已保存")), r("saved"), await Ce().catch(() => null);
      });
    }
    function f() {
      return I("hookTest", async () => {
        const A = await se("wecom.webhook.test");
        h.value = { ok: !!A?.ok, error: A?.error };
      });
    }
    async function $() {
      await c.confirm({ title: t.t("移除群机器人"), message: t.t("移除后通知不再发到企微群（自建应用照常）。确定吗？"), danger: !0 }) && await I("hook", async () => {
        await se("wecom.webhook.save", { url: "" }), a.success(t.t("已移除群机器人")), r("saved"), await Ce().catch(() => null);
      });
    }
    async function z() {
      d.value = !0, i.value = "test", y.value = "", N.value = null;
      try {
        const A = await se("wecom.test");
        N.value = { ok: !!A?.ok, error: A?.error }, await Ce().catch(() => null);
      } catch (A) {
        N.value = { ok: !1, error: ie.errorMessage(A) };
      } finally {
        d.value = !1, i.value = "";
      }
    }
    return (A, ee) => (e.openBlock(), e.createElementBlock("div", jh, [
      e.createElementVNode("header", Lh, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(A.$t("消息推送")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(A.$t("配置企业微信自建应用后，通讯录真实同步、14 类通知以卡片推到企微；没配置时用演示组织，通知只进系统内消息中心。卡片只放标题、摘要和按钮，长文在系统内看。")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(A.$t("配不了自建应用（要 CorpID、Secret 和企业可信 IP）时，可以只配一个「企微群机器人」：通知发到一个企微群里并点名提醒相关的人，见下方。")),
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
          e.toDisplayString(D.value === "app" ? A.$t("企微已连接") : D.value === "webhook" ? A.$t("群机器人已连接") : A.$t("未连接企微")),
          3
          /* TEXT, CLASS */
        )
      ]),
      y.value ? (e.openBlock(), e.createElementBlock("p", Fh, [
        ee[8] || (ee[8] = e.createElementVNode(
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
      N.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 1,
          class: e.normalizeClass(["ss-note", N.value.ok ? "ok" : "danger"]),
          "data-test": "mm-wecom-test-result"
        },
        [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(N.value.ok ? "ri-checkbox-circle-line" : "ri-error-warning-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(N.value.ok ? A.$t("连接正常") : e.unref(Se)(N.value.error, A.$t("连接失败"))),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", Oh, [
        e.createElementVNode("div", Uh, [
          e.createElementVNode("label", Ph, [
            ee[9] || (ee[9] = e.createElementVNode(
              "span",
              null,
              "CorpID",
              -1
              /* CACHED */
            )),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": ee[0] || (ee[0] = (X) => g.corpId = X),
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
          e.createElementVNode("label", Rh, [
            ee[10] || (ee[10] = e.createElementVNode(
              "span",
              null,
              "AgentID",
              -1
              /* CACHED */
            )),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": ee[1] || (ee[1] = (X) => g.agentId = X),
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
          e.createElementVNode("label", qh, [
            e.createElementVNode("span", null, [
              ee[11] || (ee[11] = e.createTextVNode(
                "Secret ",
                -1
                /* CACHED */
              )),
              l.settings.wecom.hasSecret ? (e.openBlock(), e.createElementBlock(
                "em",
                Hh,
                e.toDisplayString(A.$t("已配置")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("span", Kh, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": ee[2] || (ee[2] = (X) => g.secret = X),
                type: u.value ? "text" : "password",
                autocomplete: "new-password",
                spellcheck: "false",
                placeholder: l.settings.wecom.hasSecret ? A.$t("已保存，点右边的眼睛查看") : A.$t("应用的 Secret"),
                "data-test": "mm-wecom-secret"
              }, null, 8, Wh), [
                [e.vModelDynamic, g.secret]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-sw__eye",
                title: u.value ? A.$t("隐藏") : A.$t("查看"),
                disabled: d.value,
                "data-test": "mm-wecom-secret-eye",
                onClick: m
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
              ], 8, Gh)
            ])
          ])
        ]),
        e.createElementVNode("label", xh, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(A.$t("卡片跳转地址前缀")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": ee[3] || (ee[3] = (X) => g.cardBaseUrl = X),
            type: "url",
            placeholder: A.$t("留空 = 用手机页服务的局域网地址，如 http://192.168.1.10:8260"),
            spellcheck: "false",
            "data-test": "mm-wecom-base"
          }, null, 8, Yh), [
            [e.vModelText, g.cardBaseUrl]
          ])
        ]),
        e.createElementVNode(
          "p",
          Jh,
          e.toDisplayString(A.$t("Secret 只保存在本机（系统加密存储），不会显示出来。卡片按钮会跳到「前缀 + 每人专属链接」，员工手机要能访问这个地址（同一局域网或可信域名）。CorpID 和 AgentID 都清空后保存 = 断开企微。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("div", Qh, [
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
              e.toDisplayString(A.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, Xh),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: d.value || !l.settings.wecom.hasSecret && !V.value,
            "data-test": "mm-wecom-test",
            onClick: z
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
              e.toDisplayString(A.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, Zh),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-profile",
            onClick: ee[4] || (ee[4] = (X) => e.unref(je)(e.unref(He).profile))
          }, [
            e.createTextVNode(
              e.toDisplayString(A.$t("打开企微·我的企业")) + " ",
              1
              /* TEXT */
            ),
            ee[12] || (ee[12] = e.createElementVNode(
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
            onClick: ee[5] || (ee[5] = (X) => e.unref(je)(e.unref(He).apps))
          }, [
            e.createTextVNode(
              e.toDisplayString(A.$t("打开企微·应用管理")) + " ",
              1
              /* TEXT */
            ),
            ee[13] || (ee[13] = e.createElementVNode(
              "i",
              { class: "ri-external-link-line" },
              null,
              -1
              /* CACHED */
            ))
          ])
        ])
      ]),
      e.createElementVNode("section", eb, [
        e.createElementVNode("h4", tb, [
          e.createTextVNode(
            e.toDisplayString(A.$t("企微群机器人")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(A.$t("没有自建应用时用：通知发到一个企微群里，并点名提醒要处理的人")),
            1
            /* TEXT */
          ),
          ee[15] || (ee[15] = e.createTextVNode()),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-webhook-doc",
            onClick: ee[6] || (ee[6] = (X) => e.unref(je)(e.unref(He).webhookDoc))
          }, [
            e.createTextVNode(
              e.toDisplayString(A.$t("查看企微官方说明")) + " ",
              1
              /* TEXT */
            ),
            ee[14] || (ee[14] = e.createElementVNode(
              "i",
              { class: "ri-external-link-line" },
              null,
              -1
              /* CACHED */
            ))
          ])
        ]),
        e.createElementVNode("ol", lb, [
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(A.$t("在企业微信里打开要接收通知的内部群，点右上角「…」")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(A.$t("选「消息推送」（旧版叫「群机器人」）→「添加」→ 新建一个，名字可以叫「会议助手」")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(A.$t("复制生成的 Webhook 地址，粘贴到下面保存，再点「测试发送」看群里有没有收到")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", nb, [
          e.createElementVNode("span", null, [
            e.createTextVNode(
              e.toDisplayString(A.$t("Webhook 地址")) + " ",
              1
              /* TEXT */
            ),
            l.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock(
              "em",
              ab,
              e.toDisplayString(A.$t("已配置")) + " " + e.toDisplayString(l.settings.wecom.webhookMasked),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": ee[7] || (ee[7] = (X) => E.value = X),
            type: "password",
            autocomplete: "off",
            spellcheck: "false",
            placeholder: l.settings.wecom.hasWebhook ? A.$t("已配置，要换地址再粘贴") : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
            "data-test": "mm-webhook-url"
          }, null, 8, ob), [
            [e.vModelText, E.value]
          ])
        ]),
        e.createElementVNode(
          "p",
          sb,
          e.toDisplayString(A.$t("地址里的 key 等于发消息的凭据，只保存在本机（系统加密存储），不会显示出来。配了自建应用时通知发给个人，群机器人不再发。群消息里的按钮不带个人令牌：手机上打开过自己专属链接的人点了能直接进入。每个机器人每分钟最多发 20 条，同一事件的几个人合成一条。")),
          1
          /* TEXT */
        ),
        h.value ? (e.openBlock(), e.createElementBlock(
          "p",
          {
            key: 0,
            class: e.normalizeClass(["ss-note", h.value.ok ? "ok" : "danger"]),
            "data-test": "mm-webhook-result"
          },
          [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(h.value.ok ? "ri-checkbox-circle-line" : "ri-error-warning-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(h.value.ok ? A.$t("已发到群里，请到企微群里看一眼") : e.unref(Se)(h.value.error, A.$t("发送失败"))),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", rb, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: d.value || !E.value.trim(),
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
              e.toDisplayString(A.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, ib),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: d.value || !l.settings.wecom.hasWebhook,
            "data-test": "mm-webhook-test",
            onClick: f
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
              e.toDisplayString(A.$t("测试发送")),
              1
              /* TEXT */
            )
          ], 8, cb),
          l.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-btn",
            disabled: d.value,
            "data-test": "mm-webhook-remove",
            onClick: $
          }, [
            ee[16] || (ee[16] = e.createElementVNode(
              "i",
              { class: "ri-delete-bin-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(A.$t("移除")),
              1
              /* TEXT */
            )
          ], 8, db)) : e.createCommentVNode("v-if", !0)
        ])
      ]),
      e.createVNode(Ah),
      e.createElementVNode("section", mb, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(A.$t("14 类通知")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(A.$t("只发提醒，不改任何状态")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", ub, [
          e.createElementVNode("table", pb, [
            e.createElementVNode("thead", null, [
              e.createElementVNode("tr", null, [
                ee[17] || (ee[17] = e.createElementVNode(
                  "th",
                  null,
                  "#",
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(A.$t("事件")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(A.$t("接收人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(A.$t("卡片内容")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createElementVNode("tbody", null, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(o, (X, Z) => e.createElementVNode("tr", { key: Z }, [
                  e.createElementVNode(
                    "td",
                    vb,
                    e.toDisplayString(Z + 1),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(X.event),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    kb,
                    e.toDisplayString(X.to),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    gb,
                    e.toDisplayString(X.card),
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
          e.toDisplayString(A.$t("提醒周期（发言确认超时、到期提前、进度跟踪、周报）在「参数设置」里改。")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), Eb = /* @__PURE__ */ ke(yb, [["__scopeId", "data-v-1132ed38"]]), $b = {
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
}, Vb = { class: "mm-sp__head" }, hb = {
  key: 0,
  class: "ss-note danger"
}, bb = { class: "mm-spa__list" }, _b = { class: "mm-spa__num" }, Bb = ["onUpdate:modelValue", "min", "max", "aria-label", "data-test"], wb = {
  key: 1,
  class: "ss-note warn"
}, Sb = { class: "ss-actions" }, Db = ["disabled"], Cb = /* @__PURE__ */ e.defineComponent({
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
    ], r = l, p = s, o = we.useNotificationStore(), c = e.ref(!1), a = e.ref(""), d = e.reactive({ confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7 }), i = e.computed(() => n.some((u) => Number(d[u.key]) !== r.settings[u.key])), y = e.computed(() => {
      for (const u of n) {
        const m = Number(d[u.key]);
        if (!Number.isInteger(m) || m < u.min || m > u.max) return t.t("「{t}」要填 {a}～{b} 之间的整数", { t: u.title, a: u.min, b: u.max });
      }
      return "";
    }), N = (u) => ({ confirmTimeoutHours: u.confirmTimeoutHours, dueRemindDays: u.dueRemindDays, trackCycleDays: u.trackCycleDays, reportCycleDays: u.reportCycleDays });
    let g = N(r.settings);
    function V() {
      g = N(r.settings), Object.assign(d, g);
    }
    function D() {
      for (const u of n) d[u.key] = $b[u.key];
    }
    V(), e.watch(() => r.settings, (u) => {
      const m = N(u);
      for (const h of n) d[h.key] === g[h.key] && (d[h.key] = m[h.key]);
      g = m;
    });
    async function E() {
      c.value = !0, a.value = "";
      try {
        const u = Object.fromEntries(n.map((h) => [h.key, Number(d[h.key])])), m = await se("settings.save", { patch: u });
        g = { ...d }, o.success(t.t("参数已保存")), p("saved", m);
      } catch (u) {
        a.value = ie.errorMessage(u);
      } finally {
        c.value = !1;
      }
    }
    return (u, m) => (e.openBlock(), e.createElementBlock("div", Nb, [
      e.createElementVNode("header", Vb, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(u.$t("参数设置")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(u.$t("催办与提醒周期。提醒只推消息，不改任何状态；逾期是任务上的标记，不是状态。")),
            1
            /* TEXT */
          )
        ])
      ]),
      a.value ? (e.openBlock(), e.createElementBlock("p", hb, [
        m[0] || (m[0] = e.createElementVNode(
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
          e.renderList(n, (h) => e.createElementVNode("li", {
            key: h.key
          }, [
            e.createElementVNode("div", null, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(h.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(h.hint),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("label", _b, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": (C) => d[h.key] = C,
                type: "number",
                min: h.min,
                max: h.max,
                step: "1",
                "aria-label": h.title,
                "data-test": `mm-param-${h.key}`
              }, null, 8, Bb), [
                [
                  e.vModelText,
                  d[h.key],
                  void 0,
                  { number: !0 }
                ]
              ]),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(h.unit),
                1
                /* TEXT */
              )
            ])
          ])),
          64
          /* STABLE_FRAGMENT */
        ))
      ]),
      y.value ? (e.openBlock(), e.createElementBlock("p", wb, [
        m[1] || (m[1] = e.createElementVNode(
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
      e.createElementVNode("div", Sb, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: c.value || !i.value || !!y.value,
          "data-test": "mm-params-save",
          onClick: E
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
        ], 8, Db),
        i.value ? (e.openBlock(), e.createElementBlock(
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
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-link",
            onClick: D
          },
          e.toDisplayString(u.$t("恢复默认")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), Tb = /* @__PURE__ */ ke(Cb, [["__scopeId", "data-v-75918ce0"]]), Kl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:qrcode"];
if (!Kl) throw new Error("宿主模块未就绪：npm:qrcode");
const Wl = Kl.default, Ib = {
  class: "mm-sm",
  "data-test": "mm-mobile-settings"
}, Mb = { class: "mm-sp__head" }, zb = {
  key: 0,
  class: "ss-note danger"
}, Ab = { class: "mm-sm__svc" }, jb = { class: "mm-sm__addr" }, Lb = {
  key: 0,
  class: "mono"
}, Fb = {
  key: 1,
  class: "muted"
}, Ob = { class: "ss-muted" }, Ub = { class: "mm-sm__tools" }, Pb = { class: "mm-sm__qr" }, Rb = { class: "mm-search" }, qb = ["placeholder", "aria-label"], Hb = { class: "ss-table-wrap" }, Kb = { class: "ss-table" }, Wb = { class: "num" }, Gb = { key: 0 }, xb = {
  colspan: "4",
  class: "mm-sm__empty"
}, Yb = { class: "mm-sm__link" }, Jb = { class: "mono" }, Qb = ["src", "alt"], Xb = {
  key: 1,
  class: "ss-muted"
}, Zb = { class: "num" }, e_ = ["disabled", "title", "data-test", "onClick"], t_ = ["disabled", "data-test", "onClick"], l_ = { class: "mm-sm__foot" }, n_ = ["aria-label"], a_ = ["disabled", "aria-label"], o_ = ["onClick"], s_ = ["disabled", "aria-label"], r_ = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsMobile",
  props: {
    people: {},
    depts: {}
  },
  setup(l) {
    const s = l, n = Ae.useDialog(), r = we.useNotificationStore(), p = e.ref({ running: !!ye.value?.mobile.running, url: ye.value?.mobile.url }), o = e.ref(""), c = e.ref(""), a = e.ref(""), d = e.ref(1), i = e.ref(!1), y = e.reactive({}), N = e.reactive({}), g = (M) => s.depts.find((T) => T.id === M)?.name || "", V = e.computed(() => s.people.filter((M) => !M.left && Zt(M, g(M.deptId), a.value))), D = e.computed(() => Ll(V.value, d.value, 10));
    e.watch(a, () => {
      d.value = 1;
    });
    async function E() {
      try {
        const M = await se("mobile.status");
        M && (p.value = { running: !!M.running, url: M.url });
      } catch (M) {
        c.value = ie.errorMessage(M);
      }
    }
    async function u(M) {
      !y[M] || N[M] || (N[M] = await Wl.toDataURL(y[M], { margin: 1, width: 240 }).catch(() => ""));
    }
    async function m(M) {
      o.value = M.id, c.value = "";
      try {
        if (!y[M.id]) {
          const T = zt(await se("mobile.link", { personId: M.id }));
          if (!T) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          y[M.id] = T;
        }
        i.value && await u(M.id), await At(y[M.id]) && r.success(t.t("已复制 {name} 的专属链接", { name: M.name }));
      } catch (T) {
        c.value = ie.errorMessage(T);
      } finally {
        o.value = "";
      }
    }
    async function h(M) {
      if (await n.confirm({
        title: t.t("重置专属链接"),
        message: t.t("重置后 {name} 的旧链接立即失效（包括已发出的企微卡片按钮），需要把新链接重新发给本人。确定吗？", { name: M.name }),
        danger: !0,
        confirmLabel: t.t("重置")
      })) {
        o.value = M.id, c.value = "";
        try {
          const w = zt(await se("mobile.link", { personId: M.id, reset: !0 }));
          if (!w) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          y[M.id] = w, delete N[M.id], i.value && await u(M.id), r.success(t.t("已重置 {name} 的专属链接", { name: M.name }));
        } catch (w) {
          c.value = ie.errorMessage(w);
        } finally {
          o.value = "";
        }
      }
    }
    e.watch(i, (M) => {
      M && Object.keys(y).forEach((T) => {
        u(T);
      });
    });
    let C = null;
    return e.onMounted(() => {
      E(), C = Ke((M) => {
        M.type === "mobile" && (p.value = { running: M.running, url: M.url }, M.running || (Object.keys(y).forEach((T) => delete y[T]), Object.keys(N).forEach((T) => delete N[T])));
      });
    }), e.onBeforeUnmount(() => C?.()), (M, T) => (e.openBlock(), e.createElementBlock("div", Ib, [
      e.createElementVNode("header", Mb, [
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
            class: e.normalizeClass(["ss-chip", p.value.running ? "ok" : ""]),
            "data-test": "mm-mobile-settings-state"
          },
          e.toDisplayString(p.value.running ? M.$t("运行中") : M.$t("未开启")),
          3
          /* TEXT, CLASS */
        )
      ]),
      c.value ? (e.openBlock(), e.createElementBlock("p", zb, [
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
        e.createElementVNode("div", jb, [
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(M.$t("局域网地址")),
            1
            /* TEXT */
          ),
          p.value.running && p.value.url ? (e.openBlock(), e.createElementBlock(
            "b",
            Lb,
            e.toDisplayString(p.value.url),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock(
            "b",
            Fb,
            e.toDisplayString(M.$t("服务未开启")),
            1
            /* TEXT */
          ))
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn",
          "data-test": "mm-mobile-goto-home",
          onClick: T[0] || (T[0] = (w) => e.unref(it)("home"))
        }, [
          T[6] || (T[6] = e.createElementVNode(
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
        Ob,
        e.toDisplayString(M.$t("专属链接只发给本人，泄露了可以让管理员重置。")),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", Ub, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(M.$t("每人专属链接")),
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
        e.createElementVNode("label", Pb, [
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": T[1] || (T[1] = (w) => i.value = w),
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
        e.createElementVNode("label", Rb, [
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
            "onUpdate:modelValue": T[2] || (T[2] = (w) => a.value = w),
            type: "search",
            placeholder: M.$t("搜索员工"),
            "aria-label": M.$t("搜索员工")
          }, null, 8, qb), [
            [e.vModelText, a.value]
          ])
        ])
      ]),
      e.createElementVNode("div", Hb, [
        e.createElementVNode("table", Kb, [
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
                Wb,
                e.toDisplayString(M.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            D.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", Gb, [
              e.createElementVNode(
                "td",
                xb,
                e.toDisplayString(M.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(D.value.rows, (w) => (e.openBlock(), e.createElementBlock("tr", {
                key: w.id
              }, [
                e.createElementVNode("td", null, [
                  e.createVNode(ut, {
                    name: w.name
                  }, null, 8, ["name"])
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(g(w.deptId) || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", Yb, [
                  y[w.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode(
                        "span",
                        Jb,
                        e.toDisplayString(y[w.id]),
                        1
                        /* TEXT */
                      ),
                      i.value && N[w.id] ? (e.openBlock(), e.createElementBlock("img", {
                        key: 0,
                        src: N[w.id],
                        alt: M.$t("{name} 的专属链接二维码", { name: w.name }),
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
                    disabled: !p.value.running || o.value === w.id,
                    title: p.value.running ? "" : M.$t("先开启手机页服务"),
                    "data-test": `mm-mobile-link-${w.id}`,
                    onClick: (O) => m(w)
                  }, e.toDisplayString(y[w.id] ? M.$t("复制链接") : M.$t("生成并复制")), 9, e_),
                  y[w.id] ? (e.openBlock(), e.createElementBlock(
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
                        disabled: o.value === w.id,
                        "data-test": `mm-mobile-reset-${w.id}`,
                        onClick: (O) => h(w)
                      }, e.toDisplayString(M.$t("重置")), 9, t_)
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
      e.createElementVNode("footer", l_, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(M.$t("共 {n} 人", { n: V.value.length })),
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
        D.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": M.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: D.value.page <= 1,
            "aria-label": M.$t("上一页"),
            onClick: T[3] || (T[3] = (w) => d.value = D.value.page - 1)
          }, [...T[10] || (T[10] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, a_),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(D.value.pages, (w) => (e.openBlock(), e.createElementBlock("button", {
              key: w,
              type: "button",
              class: e.normalizeClass({ on: w === D.value.page }),
              onClick: (O) => d.value = w
            }, e.toDisplayString(w), 11, o_))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: D.value.page >= D.value.pages,
            "aria-label": M.$t("下一页"),
            onClick: T[4] || (T[4] = (w) => d.value = D.value.page + 1)
          }, [...T[11] || (T[11] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, s_)
        ], 8, n_)) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), i_ = /* @__PURE__ */ ke(r_, [["__scopeId", "data-v-cee4d1a1"]]), c_ = {
  class: "mm-sd",
  "data-test": "mm-demo"
}, d_ = { class: "mm-sp__head" }, m_ = {
  key: 0,
  class: "ss-note danger"
}, u_ = { class: "ss-note warn" }, p_ = { class: "mm-sd__cards" }, v_ = { class: "mm-sd__card" }, k_ = ["disabled"], g_ = { class: "mm-sd__card" }, f_ = ["disabled"], y_ = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsDemo",
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = s, r = Ae.useDialog(), p = we.useNotificationStore(), o = e.ref(!1), c = e.ref(""), a = e.ref("");
    async function d(N, g) {
      o.value = !0, c.value = N, a.value = "";
      try {
        if (N === "clear")
          await se("demo.clear");
        else {
          const V = await se("demo.load");
          if (V && V.ok === !1 && V.needConfirm) {
            const D = V.needConfirm;
            if (!await r.confirm({
              title: t.t("现有的正式数据会被替换"),
              message: t.t("工作台里已有正式数据：组织 {people} 人、项目 {projects} 个、会议 {meetings} 场（含上传的文件）、任务 {tasks} 项、声纹 {voiceprints} 份。载入演示数据会把它们全部换成演示数据，不在演示组织里的管理员、声纹和手机链接也会清掉，不能撤销。确定载入吗？", { people: D.people, projects: D.projects, meetings: D.meetings, tasks: D.tasks, voiceprints: D.voiceprints }),
              confirmLabel: t.t("全部替换并载入"),
              danger: !0
            })) return;
            await se("demo.load", { replace: !0 });
          }
        }
        await Ce().catch(() => null), p.success(g), n("changed");
      } catch (V) {
        a.value = ie.errorMessage(V);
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
    async function y() {
      await r.confirm({
        title: t.t("清空数据"),
        message: t.t("删除全部项目、会议（含上传的文件）、任务和通知，不能撤销；组织、声纹与系统设置保留。确定清空吗？"),
        confirmLabel: t.t("清空"),
        danger: !0
      }) && await d("clear", t.t("数据已清空"));
    }
    return (N, g) => (e.openBlock(), e.createElementBlock("div", c_, [
      e.createElementVNode("header", d_, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(N.$t("演示数据")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(N.$t("一键载入演示组织（20 人、6 个部门）和 3 个项目，以及若干会议、任务、异议，与原型同名，用来演示完整闭环或培训；也可以一键清空。")),
            1
            /* TEXT */
          )
        ])
      ]),
      a.value ? (e.openBlock(), e.createElementBlock("p", m_, [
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
      e.createElementVNode("p", u_, [
        g[1] || (g[1] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(N.$t("演示数据和正式数据在同一个工作台里。正式使用前请先清空演示数据；清空不能撤销。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("div", p_, [
        e.createElementVNode("section", v_, [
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
              e.toDisplayString(N.$t("载入演示数据")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(N.$t("载入后右上角「当前身份」可以切到任意演示人员，看每个角色的按钮")),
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
              e.toDisplayString(N.$t("载入")),
              1
              /* TEXT */
            )
          ], 8, k_)
        ]),
        e.createElementVNode("section", g_, [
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
              e.toDisplayString(N.$t("清空数据")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(N.$t("删除全部项目、会议（含上传的文件）、任务和通知；组织、声纹与系统设置保留")),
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
                class: e.normalizeClass(o.value && c.value === "clear" ? "ri-loader-4-line spin" : "ri-delete-bin-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(N.$t("清空")),
              1
              /* TEXT */
            )
          ], 8, f_)
        ])
      ])
    ]));
  }
}), E_ = /* @__PURE__ */ ke(y_, [["__scopeId", "data-v-79c9dbd1"]]), $_ = {
  class: "mm-settings",
  "data-test": "mm-settings-tab"
}, N_ = { class: "mm-pagehead" }, V_ = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-settings-denied"
}, h_ = ["aria-label"], b_ = ["aria-current", "data-test", "onClick"], __ = {
  key: 0,
  class: "ss-note danger"
}, B_ = {
  key: 1,
  class: "ss-muted"
}, w_ = /* @__PURE__ */ e.defineComponent({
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
    ], r = e.ref("voiceprint"), p = e.ref(null), o = e.ref(null), { paneStyle: c } = Dl(p);
    e.watch(r, () => {
      o.value && (o.value.scrollTop = 0);
    }), e.watch(qt, (T) => {
      T && n.some((w) => w.key === T) && (r.value = T), T && (qt.value = "");
    }, { immediate: !0 });
    const a = e.ref(null), d = e.ref([]), i = e.ref([]), y = e.ref(0), N = e.ref(""), g = e.computed(() => !!ye.value?.me.isAdmin);
    async function V() {
      try {
        a.value = await se("settings.get"), N.value = "";
      } catch (T) {
        N.value = ie.errorMessage(T);
      }
    }
    async function D() {
      try {
        const T = await se("people.list");
        d.value = T?.people ?? [], i.value = T?.depts ?? [];
      } catch (T) {
        N.value = ie.errorMessage(T);
      }
    }
    let E = 0;
    async function u() {
      E = Date.now(), y.value += 1, await Promise.all([V(), D(), Ce().catch(() => null)]);
    }
    async function m(T) {
      T && typeof T == "object" && "adminIds" in T ? a.value = T : await V(), await Ce().catch(() => null);
    }
    let h = null, C = null;
    e.onMounted(() => {
      g.value && u(), C = Ke((T) => {
        T.type !== "changed" || !["all", "org", "settings"].includes(T.scope) || (h && clearTimeout(h), h = setTimeout(() => {
          h = null, g.value && u();
        }, 300));
      });
    }), e.watch(g, (T) => {
      T && !a.value && u();
    });
    function M() {
      h || !g.value || Date.now() - E < 800 || (h = setTimeout(() => {
        h = null, u();
      }, 300));
    }
    return s({ refresh: M }), e.onBeforeUnmount(() => {
      C?.(), h && clearTimeout(h);
    }), (T, w) => (e.openBlock(), e.createElementBlock("div", $_, [
      e.createElementVNode("header", N_, [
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
              ref: p,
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
                  e.renderList(n, (O) => e.createElementVNode("button", {
                    key: O.key,
                    type: "button",
                    class: e.normalizeClass({ on: r.value === O.key }),
                    "aria-current": r.value === O.key ? "page" : void 0,
                    "data-test": `mm-settings-menu-${O.key}`,
                    onClick: (I) => r.value = O.key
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
                  ], 10, b_)),
                  64
                  /* STABLE_FRAGMENT */
                ))
              ], 8, h_),
              e.createElementVNode(
                "section",
                {
                  ref_key: "panelEl",
                  ref: o,
                  class: "mm-settings__panel",
                  "data-test": "mm-settings-panel"
                },
                [
                  N.value ? (e.openBlock(), e.createElementBlock("p", __, [
                    w[0] || (w[0] = e.createElementVNode(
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
                  !a.value && !N.value ? (e.openBlock(), e.createElementBlock(
                    "p",
                    B_,
                    e.toDisplayString(T.$t("加载中…")),
                    1
                    /* TEXT */
                  )) : a.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 2 },
                    [
                      r.value === "voiceprint" ? (e.openBlock(), e.createBlock(R$, {
                        key: 0,
                        people: d.value,
                        depts: i.value,
                        "refresh-seq": y.value
                      }, null, 8, ["people", "depts", "refresh-seq"])) : r.value === "org" ? (e.openBlock(), e.createBlock(bN, {
                        key: 1,
                        people: d.value,
                        depts: i.value,
                        onChanged: u
                      }, null, 8, ["people", "depts"])) : r.value === "roles" ? (e.openBlock(), e.createBlock(LN, {
                        key: 2,
                        settings: a.value,
                        people: d.value,
                        depts: i.value,
                        onSaved: m
                      }, null, 8, ["settings", "people", "depts"])) : r.value === "ai" ? (e.openBlock(), e.createBlock(yh, {
                        key: 3,
                        settings: a.value,
                        onSaved: m
                      }, null, 8, ["settings"])) : r.value === "wecom" ? (e.openBlock(), e.createBlock(Eb, {
                        key: 4,
                        settings: a.value,
                        onSaved: m
                      }, null, 8, ["settings"])) : r.value === "params" ? (e.openBlock(), e.createBlock(Tb, {
                        key: 5,
                        settings: a.value,
                        onSaved: m
                      }, null, 8, ["settings"])) : r.value === "mobile" ? (e.openBlock(), e.createBlock(i_, {
                        key: 6,
                        people: d.value,
                        depts: i.value
                      }, null, 8, ["people", "depts"])) : (e.openBlock(), e.createBlock(E_, {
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
        V_,
        e.toDisplayString(T.$t("只有管理员可以查看和修改系统设置。如需调整，请联系管理员。")),
        1
        /* TEXT */
      ))
    ]));
  }
}), S_ = /* @__PURE__ */ ke(w_, [["__scopeId", "data-v-bdf827d5"]]), D_ = { class: "mm-mob__bar" }, C_ = { class: "mm-mob__visual" }, T_ = ["title"], I_ = ["src", "alt"], M_ = {
  key: 1,
  class: "mm-mob__qr-ph"
}, z_ = {
  key: 1,
  class: "mm-mob__idle-ico",
  "aria-hidden": "true"
}, A_ = { class: "mm-mob__info" }, j_ = { class: "mm-mob__top" }, L_ = { class: "mm-mob__title" }, F_ = { class: "mm-mob__pill" }, O_ = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, U_ = {
  key: 1,
  class: "muted"
}, P_ = {
  key: 0,
  class: "mm-mob__pill info",
  "data-test": "mm-mobile-public"
}, R_ = {
  key: 0,
  class: "mm-mob__desc"
}, q_ = { class: "mm-mob__note" }, H_ = { class: "mm-mob__ops" }, K_ = ["disabled"], W_ = ["disabled"], G_ = {
  key: 0,
  class: "ss-note danger mm-mob__strip"
}, x_ = {
  key: 1,
  class: "ss-note warn mm-mob__lan mm-mob__strip",
  "data-test": "mm-mobile-lan"
}, Y_ = { class: "mm-card__head" }, J_ = ["disabled"], Q_ = ["disabled"], X_ = {
  key: 0,
  class: "ss-note danger"
}, Z_ = { class: "mm-mob__addr" }, eB = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, tB = {
  key: 1,
  class: "muted"
}, lB = {
  key: 1,
  class: "mm-mob__qr"
}, nB = ["src", "alt"], aB = {
  key: 1,
  class: "mm-mob__qr-ph"
}, oB = { class: "mm-mob__qr-text" }, sB = { class: "mm-mob__qr-acts" }, rB = {
  key: 2,
  class: "ss-note warn mm-mob__lan",
  "data-test": "mm-mobile-lan"
}, iB = {
  key: 3,
  class: "ss-note info",
  "data-test": "mm-mobile-public"
}, cB = { class: "mm-mob__note" }, dB = { class: "mm-mob-modal__box" }, mB = { class: "mm-mob-modal__head" }, uB = ["src", "alt"], pB = {
  key: 0,
  class: "mono"
}, vB = /* @__PURE__ */ e.defineComponent({
  __name: "MobileAccessCard",
  props: {
    compact: { type: Boolean }
  },
  setup(l) {
    const s = we.useNotificationStore(), n = e.ref({ ...ye.value?.mobile ?? {}, running: !!ye.value?.mobile.running }), r = e.ref(!1), p = e.ref(""), o = e.ref(""), c = e.ref(""), a = e.ref(!1), d = e.computed(() => ye.value?.me?.person ?? null), i = e.computed(() => !!ye.value?.me?.isAdmin);
    async function y() {
      if (o.value = "", c.value = "", a.value = !1, !(!n.value.running || !d.value))
        try {
          const u = zt(await se("mobile.link", {}));
          if (!u) return;
          o.value = u, c.value = await Wl.toDataURL(u, { margin: 1, width: 264 }).catch(() => "");
        } catch (u) {
          p.value = ie.errorMessage(u);
        }
    }
    async function N() {
      try {
        const u = await se("mobile.status");
        u && (n.value = { ...u, running: !!u.running });
      } catch (u) {
        p.value = ie.errorMessage(u);
      }
    }
    async function g(u) {
      r.value = !0, p.value = "";
      try {
        const m = await se(u ? "mobile.start" : "mobile.stop");
        m && typeof m == "object" && "running" in m ? n.value = { ...m, running: !!m.running } : await N(), s.success(u ? t.t("手机页服务已开启") : t.t("手机页服务已停止"));
      } catch (m) {
        p.value = ie.errorMessage(m);
      } finally {
        r.value = !1;
      }
    }
    async function V() {
      o.value && await At(o.value) && s.success(t.t("已复制专属链接"));
    }
    function D(u) {
      u.key === "Escape" && a.value && (a.value = !1);
    }
    e.watch([() => n.value.running, () => n.value.url, () => d.value?.id], () => {
      y();
    });
    let E = null;
    return e.onMounted(() => {
      N().then(y), E = Ke((u) => {
        u.type === "mobile" && (n.value = { ...n.value, running: u.running, url: u.url }, ye.value && (ye.value.mobile = { ...ye.value.mobile, running: u.running, url: u.url }), N());
      }), document.addEventListener("keydown", D);
    }), e.onBeforeUnmount(() => {
      E?.(), document.removeEventListener("keydown", D);
    }), (u, m) => (e.openBlock(), e.createElementBlock(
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
            e.createElementVNode("div", D_, [
              e.createElementVNode("div", C_, [
                n.value.running ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    c.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-mob__qr-btn",
                      title: u.$t("用手机扫码打开"),
                      onClick: m[0] || (m[0] = (h) => a.value = !0)
                    }, [
                      e.createElementVNode("img", {
                        src: c.value,
                        alt: u.$t("我的手机端专属链接二维码"),
                        width: "84",
                        height: "84",
                        "data-test": "mm-mobile-qr"
                      }, null, 8, I_),
                      m[9] || (m[9] = e.createElementVNode(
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
                    ], 8, T_)) : (e.openBlock(), e.createElementBlock("span", M_, [...m[10] || (m[10] = [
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
                )) : (e.openBlock(), e.createElementBlock("span", z_, [...m[11] || (m[11] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-smartphone-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])]))
              ]),
              e.createElementVNode("div", A_, [
                e.createElementVNode("div", j_, [
                  e.createElementVNode("span", L_, [
                    m[12] || (m[12] = e.createElementVNode(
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
                  e.createElementVNode("span", F_, [
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(u.$t("局域网地址")),
                      1
                      /* TEXT */
                    ),
                    n.value.running && n.value.url ? (e.openBlock(), e.createElementBlock(
                      "b",
                      O_,
                      e.toDisplayString(n.value.url),
                      1
                      /* TEXT */
                    )) : (e.openBlock(), e.createElementBlock(
                      "b",
                      U_,
                      e.toDisplayString(i.value ? u.$t("服务未开启") : u.$t("服务未开启，请管理员点右上角「手机端」开启")),
                      1
                      /* TEXT */
                    ))
                  ]),
                  n.value.publicBase && !(n.value.running && n.value.lanOnly) ? (e.openBlock(), e.createElementBlock("span", P_, [
                    m[13] || (m[13] = e.createElementVNode(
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
                n.value.running ? (e.openBlock(), e.createElementBlock("p", R_, [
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
                  q_,
                  e.toDisplayString(u.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("div", H_, [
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
                      m[14] || (m[14] = e.createElementVNode(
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
                      onClick: m[1] || (m[1] = (h) => e.unref(je)(o.value))
                    }, [
                      m[15] || (m[15] = e.createElementVNode(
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
                      onClick: m[3] || (m[3] = (h) => g(!1))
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
                    ], 8, W_)) : (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn primary sm",
                      disabled: r.value,
                      "data-test": "mm-mobile-start",
                      onClick: m[2] || (m[2] = (h) => g(!0))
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
                    ], 8, K_))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ]),
            p.value ? (e.openBlock(), e.createElementBlock("p", G_, [
              m[16] || (m[16] = e.createElementVNode(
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
            n.value.running && n.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", x_, [
              m[17] || (m[17] = e.createElementVNode(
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
                      e.toDisplayString(u.$t("要在外面也能打开，需要一个外网能访问到这台电脑的地址，填到 系统设置 → 消息推送 →「卡片跳转地址前缀」。")),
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
            e.createElementVNode("header", Y_, [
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
              m[18] || (m[18] = e.createElementVNode(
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
                    onClick: m[5] || (m[5] = (h) => g(!1))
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
                  ], 8, Q_)) : (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn primary sm",
                    disabled: r.value,
                    "data-test": "mm-mobile-start",
                    onClick: m[4] || (m[4] = (h) => g(!0))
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
                  ], 8, J_))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            p.value ? (e.openBlock(), e.createElementBlock("p", X_, [
              m[19] || (m[19] = e.createElementVNode(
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
            e.createElementVNode("div", Z_, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(u.$t("局域网地址")),
                1
                /* TEXT */
              ),
              n.value.running && n.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                eB,
                e.toDisplayString(n.value.url),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "b",
                tB,
                e.toDisplayString(i.value ? u.$t("服务未开启") : u.$t("服务未开启，请管理员点右上角「手机端」开启")),
                1
                /* TEXT */
              ))
            ]),
            n.value.running ? (e.openBlock(), e.createElementBlock("div", lB, [
              c.value ? (e.openBlock(), e.createElementBlock("img", {
                key: 0,
                src: c.value,
                alt: u.$t("我的手机端专属链接二维码"),
                width: "132",
                height: "132",
                "data-test": "mm-mobile-qr"
              }, null, 8, nB)) : (e.openBlock(), e.createElementBlock("span", aB, [...m[20] || (m[20] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-loader-4-line spin" },
                  null,
                  -1
                  /* CACHED */
                )
              ])])),
              e.createElementVNode("div", oB, [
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
                e.createElementVNode("div", sB, [
                  o.value ? (e.openBlock(), e.createElementBlock(
                    "button",
                    {
                      key: 0,
                      type: "button",
                      class: "ss-link",
                      "data-test": "mm-mobile-copy",
                      onClick: V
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
                    onClick: m[6] || (m[6] = (h) => e.unref(je)(o.value))
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(u.$t("在浏览器打开")) + " ",
                      1
                      /* TEXT */
                    ),
                    m[21] || (m[21] = e.createElementVNode(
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
            n.value.running && n.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", rB, [
              m[22] || (m[22] = e.createElementVNode(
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
                      e.toDisplayString(u.$t("要在外面也能打开，需要一个外网能访问到这台电脑的地址，填到 系统设置 → 消息推送 →「卡片跳转地址前缀」。")),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ])) : n.value.publicBase ? (e.openBlock(), e.createElementBlock("p", iB, [
              m[23] || (m[23] = e.createElementVNode(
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
              cB,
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
            onClick: m[8] || (m[8] = e.withModifiers((h) => a.value = !1, ["self"]))
          }, [
            e.createElementVNode("div", dB, [
              e.createElementVNode("div", mB, [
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
                  onClick: m[7] || (m[7] = (h) => a.value = !1)
                }, [...m[24] || (m[24] = [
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
              }, null, 8, uB),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(d.value ? u.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: d.value.name }) : ""),
                1
                /* TEXT */
              ),
              n.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                pB,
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
}), Gl = /* @__PURE__ */ ke(vB, [["__scopeId", "data-v-05f0284f"]]), kB = ["aria-label"], gB = { class: "mm-sw2" }, fB = { class: "mm-sw2__head" }, yB = { class: "mm-sw2__title" }, EB = {
  class: "mm-sw2__progress",
  "data-test": "mm-setup-progress"
}, $B = { class: "mm-bar" }, NB = { class: "mm-sw2__body" }, VB = ["aria-label"], hB = ["data-test", "onClick"], bB = { class: "mm-sw2__num" }, _B = {
  key: 0,
  class: "ri-check-line"
}, BB = { class: "mm-sw2__stxt" }, wB = { class: "mm-sw2__panel" }, SB = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-identity"
}, DB = { class: "ss-muted" }, CB = ["placeholder"], TB = { class: "mm-sw2__people" }, IB = ["disabled", "data-test", "onClick"], MB = {
  key: 0,
  class: "ss-muted"
}, zB = {
  key: 0,
  class: "ss-note danger"
}, AB = {
  key: 0,
  class: "ss-note danger"
}, jB = {
  key: 1,
  class: "ss-note"
}, LB = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-models"
}, FB = { class: "ss-muted" }, OB = {
  class: "mm-sw2__hw",
  "data-test": "mm-setup-hw"
}, UB = { class: "mm-sw2__items" }, PB = {
  class: "ss-chip ok",
  "data-test": "mm-setup-spk-ok"
}, RB = ["disabled"], qB = ["disabled"], HB = {
  class: "ss-chip ok",
  "data-test": "mm-setup-ovl-ok"
}, KB = ["disabled"], WB = ["disabled"], GB = {
  key: 0,
  class: "ss-muted mono mm-sw2__log",
  "data-test": "mm-setup-install-log"
}, xB = {
  key: 1,
  class: "ss-note danger"
}, YB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-org"
}, JB = { class: "ss-muted" }, QB = {
  class: "ss-note info",
  "data-test": "mm-setup-org-now"
}, XB = { class: "mm-sw2__opts" }, ZB = ["disabled"], ew = { class: "mm-sw2__row" }, tw = ["disabled"], lw = { class: "mm-sw2__links" }, nw = { class: "mm-sw2__form" }, aw = { class: "mm-sw2__secret" }, ow = ["type", "placeholder"], sw = ["title", "disabled"], rw = ["disabled"], iw = {
  class: "mm-sw2__guide",
  "data-test": "mm-setup-app-guide"
}, cw = { class: "mm-sw2__ol" }, dw = {
  key: 0,
  class: "ss-note warn mm-sw2__ip",
  "data-test": "mm-setup-egress-ip"
}, mw = { class: "mono" }, uw = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-push"
}, pw = { class: "ss-muted" }, vw = { class: "mm-sw2__box" }, kw = { class: "mm-sw2__boxhead" }, gw = { class: "mm-sw2__ol" }, fw = { class: "mm-sw2__row" }, yw = ["placeholder"], Ew = ["disabled"], $w = ["disabled"], Nw = { class: "mm-sw2__box" }, Vw = {
  class: "ss-muted",
  "data-test": "mm-setup-mentionable"
}, hw = { class: "mm-sw2__row" }, bw = { class: "mm-sw2__who" }, _w = ["placeholder"], Bw = ["disabled"], ww = { class: "ss-muted" }, Sw = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-mobile-step"
}, Dw = { class: "ss-muted" }, Cw = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-voice"
}, Tw = { class: "ss-muted" }, Iw = {
  key: 0,
  class: "ss-note warn"
}, Mw = { class: "mm-sw2__consent" }, zw = { class: "mm-sw2__row" }, Aw = ["disabled"], jw = ["disabled"], Lw = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-ai"
}, Fw = { class: "ss-muted" }, Ow = ["disabled"], Uw = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-finish"
}, Pw = { class: "mm-sw2__sum" }, Rw = ["onClick"], qw = { class: "ss-muted" }, Hw = {
  key: 7,
  class: "ss-note danger",
  "data-test": "mm-setup-error"
}, Kw = { class: "mm-sw2__foot" }, Ww = ["disabled"], Gw = ["disabled"], xw = /* @__PURE__ */ e.defineComponent({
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
    ], r = [...n.map((R) => R.key), "finish"], p = s, o = e.ref(null), c = e.ref("models"), a = e.computed(() => r.indexOf(c.value)), d = e.reactive(/* @__PURE__ */ new Set()), i = e.ref(""), y = e.ref(""), N = e.ref(!1), g = e.ref(""), V = e.ref(""), D = e.ref(""), E = e.ref(null), u = e.reactive({ corpId: "", agentId: "", secret: "" }), m = e.ref(""), h = e.ref(null), C = e.ref(""), M = e.ref(!1), T = e.ref(null), w = e.ref(null), O = e.ref(null), I = e.ref(!1), _ = e.ref(!1), f = e.ref(!1), $ = e.ref([]), z = e.ref([]), A = e.ref(""), ee = e.computed(() => {
      const R = A.value.trim(), ae = R ? $.value.filter((v) => v.name.includes(R)) : $.value, B = [];
      for (const v of z.value) {
        const k = ae.filter((b) => b.deptId === v.id);
        k.length && B.push({ id: v.id, name: v.name, people: k });
      }
      const Q = ae.filter((v) => !z.value.some((k) => k.id === v.deptId));
      return Q.length && B.push({ id: "_", name: t.t("其他"), people: Q }), B;
    });
    function X(R) {
      const ae = /(\d{1,3}(?:\.\d{1,3}){3})/.exec(R)?.[1] ?? "";
      if (!ae) return "";
      const B = t.t("本机出口 IP（{p0}）不在企业可信 IP 中：请在企业微信管理后台「应用管理 → 本应用 → 企业可信 IP」里加上它，约 1 分钟后生效", { p0: ae });
      return R.includes(B) || /60020|可信 IP/.test(R) ? ae : "";
    }
    const Z = e.ref({ shown: "", source: "" }), L = e.computed(() => y.value ? (Z.value.shown === y.value ? X(Z.value.source) : "") || X(y.value) : "");
    async function ne() {
      try {
        await navigator.clipboard.writeText(L.value);
      } catch {
      }
    }
    const W = /当前身份无效|请先选择身份|identity is invalid|select an identity/i;
    let H = null;
    async function x() {
      try {
        o.value = await se("setup.status"), i.value = "", f.value = !1;
        const R = o.value.me;
        (!H || H.id !== R.id || C.value.trim() === H.mobile) && (C.value = R.mobile || ""), H = { id: R.id, mobile: R.mobile || "" }, !u.corpId && o.value.wecom?.corpId && (u.corpId = o.value.wecom.corpId), !u.agentId && o.value.wecom?.agentId && (u.agentId = o.value.wecom.agentId), Te(o.value.modelDownload);
      } catch (R) {
        const ae = ht(R);
        W.test(ae) || ae.includes(t.t("当前身份无效，请先选择身份")) ? await te() : i.value = ie.errorMessage(R);
      }
    }
    async function te() {
      try {
        const R = await se("people.list");
        z.value = R?.depts ?? [], $.value = R?.people ?? [];
      } catch {
      }
      A.value = "", f.value = !0;
    }
    function ce(R) {
      return le("identity", async () => {
        await se("identity.set", { personId: R }), _t(), await Ce().catch(() => null), f.value = !1, await x();
      });
    }
    async function J() {
      if (!_.value && !u.secret && o.value?.wecom?.hasSecret)
        try {
          const R = await se("wecom.secret.reveal");
          u.secret = R?.secret || "";
        } catch (R) {
          y.value = ie.errorMessage(R);
          return;
        }
      _.value = !_.value;
    }
    function S(R) {
      const ae = o.value;
      if (!ae) return !1;
      switch (R) {
        case "models":
          return (ae.models.asrReady || ae.asr?.mode === "cloud" && !!ae.asr.cloud?.hasKey) && ae.models.speaker && ae.models.python && ae.models.ffmpeg;
        case "org":
          return ae.org.people > 0 && (ae.org.source !== "demo" || I.value);
        case "push":
          return !!ae.push.channel;
        case "mobile":
          return ae.mobile.running;
        case "voice":
          return ae.me.voiceprint;
        case "ai":
          return !!O.value?.ok;
      }
    }
    function U(R) {
      return R === "finish" ? "todo" : S(R) ? "done" : d.has(R) ? "skipped" : "todo";
    }
    const q = e.computed(() => n.filter((R) => S(R.key)).length);
    function de(R) {
      const ae = o.value;
      if (!ae) return "";
      switch (R) {
        case "models": {
          const B = ae.asr?.mode === "cloud" ? t.t("在线接口") : ae.recommend.engine === "firered" ? "FireRedASR2" : "SenseVoice";
          return S(R) ? t.t("{m} 和声纹模型已就绪", { m: B }) : t.t("推荐 {m}", { m: B });
        }
        case "org":
          return t.t("{src} · {n} 人", { src: pe.value, n: ae.org.people });
        case "push":
          return ae.push.channel === "app" ? t.t("企微自建应用") : ae.push.channel === "webhook" ? t.t("企微群机器人") : t.t("只进消息中心");
        case "mobile":
          return ae.mobile.running ? t.t("运行中") : t.t("未开启");
        case "voice":
          return ae.me.voiceprint ? t.t("已采集") : t.t("未采集");
        case "ai":
          return O.value ? O.value.ok ? t.t("可用") : t.t("没连上") : t.t("未测试");
      }
    }
    const pe = e.computed(() => {
      const R = o.value?.org.source;
      return R === "wecom" ? t.t("企微通讯录") : R === "import" ? t.t("导入的通讯录") : R === "demo" ? t.t("演示组织") : t.t("还没有组织");
    }), ge = e.computed(() => ({ good: t.t("配置很好"), ok: t.t("够用"), weak: t.t("偏弱") })[o.value?.recommend.tier || "ok"]), j = e.computed(() => ({ good: "ok", ok: "brand", weak: "warn" })[o.value?.recommend.tier || "ok"]), F = e.computed(() => t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
      dept: o.value?.me.deptName || "",
      name: o.value?.me.name || ""
    }));
    let P = 0;
    async function le(R, ae) {
      P++, N.value = !0, g.value = R, y.value = "";
      try {
        await ae();
      } catch (B) {
        const Q = ie.errorMessage(B);
        Z.value = { shown: Q, source: ht(B) }, y.value = Q;
      } finally {
        P = Math.max(0, P - 1), N.value = P > 0, P || (g.value = "");
      }
    }
    function me(R) {
      R && (c.value = R, y.value = "");
    }
    function fe() {
      c.value !== "finish" && d.add(c.value), me(r[a.value + 1]);
    }
    e.watch(c, (R) => {
      R === "mobile" && o.value && !o.value.mobile.running && le("mobile", async () => {
        await se("mobile.start"), await x(), await Ce().catch(() => null);
      });
    });
    const be = () => window.electronAPI?.pyExt;
    let De = null, Ee = null;
    const $e = e.computed(() => o.value?.recommend.overlapInstallId || "speaker-overlap-seg3");
    function Te(R) {
      if (!R) return;
      const ae = [o.value?.recommend.speakerInstallId || "speaker-campplus", $e.value], B = ae.find((v) => R.activeId === v) || ae.find((v) => (R.queue || []).includes(v)) || "", Q = !!V.value;
      V.value = B, B ? (D.value = R.activeId === B ? R.line || t.t("正在下载…") : t.t("已排队，等待前一个模型完成…"), y.value = "") : Q && (R.error ? (y.value = Se(R.error, t.t("下载失败")), D.value = "") : D.value = R.line || t.t("下载完成"));
    }
    async function _e(R, ae = !1) {
      V.value = R, D.value = t.t("开始下载…"), y.value = "";
      try {
        const Q = await se("model.download.start", { ids: [R], ...ae ? { force: !0 } : {} });
        Te(Q);
        return;
      } catch (Q) {
        if (!/未知操作|unexpected action/i.test(ht(Q))) {
          V.value = "", y.value = ie.errorMessage(Q);
          return;
        }
      }
      const B = be();
      if (!B?.install) {
        V.value = "", y.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        ae && B.remove && await B.remove(R);
        const Q = await B.install(R);
        Q?.ok ? D.value = t.t("下载完成") : y.value = Se(Q?.error, t.t("下载失败")), await x();
      } catch (Q) {
        y.value = ie.errorMessage(Q);
      } finally {
        V.value = "";
      }
    }
    function Me() {
      return le("demo", async () => {
        const R = o.value?.org.source !== "demo" ? await se("org.sync", { source: "demo" }) : null;
        if (R?.error) throw new Error(R.error);
        I.value = !0, await Ce().catch(() => null), R?.needIdentity ? await te() : await x();
      });
    }
    function K() {
      return le("import", async () => {
        const R = await se("org.importFile");
        R && (E.value = R, await Ce().catch(() => null), R.needIdentity ? await te() : await x());
      });
    }
    function Y() {
      return le("app", async () => {
        const R = { corpId: u.corpId.trim(), agentId: u.agentId.trim() };
        u.secret && (R.secret = u.secret), await se("wecom.save", R);
        const ae = await se("org.sync");
        if (ae?.error) throw new Error(ae.error);
        await Ce().catch(() => null), ae?.needIdentity ? await te() : await x();
      });
    }
    function oe() {
      return le("hook", async () => {
        h.value = null, await se("wecom.webhook.save", { url: m.value.trim() }), m.value = "", await x(), await Ce().catch(() => null);
      });
    }
    function ve() {
      return le("hookTest", async () => {
        const R = await se("wecom.webhook.test");
        h.value = { ok: !!R?.ok, error: R?.error };
      });
    }
    function Ne() {
      return le("mobileNo", async () => {
        o.value && (await se("org.person.contact", { personId: o.value.me.id, mobile: C.value.trim() }), H = { id: o.value.me.id, mobile: C.value.trim() }, await x());
      });
    }
    function ze() {
      return le("voice", async () => {
        if (!(!T.value || !o.value)) {
          w.value = null;
          try {
            const R = await se("voiceprint.enrollData", { personId: o.value.me.id, consent: !0, data: T.value.data, ext: T.value.ext });
            w.value = { ok: !0, seconds: R?.seconds };
          } catch (R) {
            w.value = { ok: !1, error: ie.errorMessage(R) };
          }
          await x();
        }
      });
    }
    function Ye() {
      return le("voice", async () => {
        if (o.value) {
          w.value = null;
          try {
            const R = await se("voiceprint.import", { personId: o.value.me.id, consent: !0 });
            R && (w.value = { ok: !0, seconds: R.seconds });
          } catch (R) {
            w.value = { ok: !1, error: ie.errorMessage(R) };
          }
          await x();
        }
      });
    }
    function Ve() {
      return le("llm", async () => {
        O.value = await se("setup.llmTest");
      });
    }
    function Oe() {
      return le("finish", async () => {
        await se("setup.finish"), await Ce().catch(() => null), p("done");
      });
    }
    return e.onMounted(() => {
      x(), Ee = Ke((ae) => {
        if (ae.type !== "model_download") return;
        const B = V.value;
        Te(ae.status), B && !V.value && x();
      });
      const R = be();
      R?.onInstallProgress && (De = R.onInstallProgress((ae) => {
        ae?.id && ae.id === V.value && ae.line && (D.value = String(ae.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        De?.();
      } catch {
      }
      try {
        Ee?.();
      } catch {
      }
    }), (R, ae) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-setup-overlay",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": R.$t("配置引导"),
      "data-test": "mm-setup"
    }, [
      e.createElementVNode("div", gB, [
        e.createElementVNode("header", fB, [
          e.createElementVNode("div", yB, [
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
              onClick: ae[0] || (ae[0] = (B) => p("close"))
            },
            e.toDisplayString(R.$t("稍后再说")),
            1
            /* TEXT */
          )
        ]),
        e.createCommentVNode(" 进度条固定在顶部，内容区自己滚 "),
        e.createElementVNode("div", EB, [
          e.createElementVNode("i", $B, [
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
        e.createElementVNode("div", NB, [
          e.createElementVNode("nav", {
            class: "mm-sw2__steps",
            "aria-label": R.$t("步骤")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(n, (B, Q) => e.createElementVNode("button", {
                key: B.key,
                type: "button",
                class: e.normalizeClass({ on: c.value === B.key, ok: U(B.key) === "done", skip: U(B.key) === "skipped" }),
                "data-test": `mm-setup-step-${B.key}`,
                onClick: (v) => me(B.key)
              }, [
                e.createElementVNode("span", bB, [
                  U(B.key) === "done" ? (e.openBlock(), e.createElementBlock("i", _B)) : (e.openBlock(), e.createElementBlock(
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
                e.createElementVNode("span", BB, [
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
                    e.toDisplayString(de(B.key)),
                    1
                    /* TEXT */
                  )
                ])
              ], 10, hB)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, VB),
          e.createElementVNode("section", wB, [
            e.createCommentVNode(" 通讯录换成新的（企微同步 / 导入）后，原来的身份不在里面了：直接在这里选「你是谁」，选中的人成为管理员 "),
            f.value ? (e.openBlock(), e.createElementBlock("div", SB, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(R.$t("通讯录已更新，你是哪一位？")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                DB,
                e.toDisplayString(R.$t("组织已经换成新的通讯录（{n} 人），原来的演示身份不在里面了。选你自己，之后按你的身份继续配置；你会成为泰途会议智能管理的管理员。", { n: $.value.length })),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": ae[1] || (ae[1] = (B) => A.value = B),
                class: "mm-sw2__search",
                type: "search",
                placeholder: R.$t("搜索姓名"),
                "data-test": "mm-setup-identity-search"
              }, null, 8, CB), [
                [e.vModelText, A.value]
              ]),
              e.createElementVNode("div", TB, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(ee.value, (B) => (e.openBlock(), e.createElementBlock(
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
                        e.renderList(B.people, (Q) => (e.openBlock(), e.createElementBlock("button", {
                          key: Q.id,
                          type: "button",
                          class: "mm-sw2__person",
                          disabled: N.value,
                          "data-test": `mm-setup-me-${Q.id}`,
                          onClick: (v) => ce(Q.id)
                        }, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(Q.name),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(Q.title || ""),
                            1
                            /* TEXT */
                          )
                        ], 8, IB))),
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
                ee.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                  "p",
                  MB,
                  e.toDisplayString(R.$t("没有找到这个人")),
                  1
                  /* TEXT */
                ))
              ]),
              y.value ? (e.openBlock(), e.createElementBlock("p", zB, [
                ae[23] || (ae[23] = e.createElementVNode(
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
                i.value ? (e.openBlock(), e.createElementBlock("p", AB, [
                  ae[24] || (ae[24] = e.createElementVNode(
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
                !o.value && !i.value ? (e.openBlock(), e.createElementBlock("p", jB, [
                  ae[25] || (ae[25] = e.createElementVNode(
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
                    c.value === "models" ? (e.openBlock(), e.createElementBlock("div", LB, [
                      e.createElementVNode(
                        "h3",
                        null,
                        e.toDisplayString(R.$t("电脑配置与语音模型")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "p",
                        FB,
                        e.toDisplayString(R.$t("按这台电脑的配置推荐跑得动的最准的转写模型（录音不出电脑）；也可以改填自己的在线语音识别接口。认人（声纹）始终在本机。")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("div", OB, [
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
                                class: e.normalizeClass(["ss-chip", j.value])
                              },
                              e.toDisplayString(ge.value),
                              3
                              /* TEXT, CLASS */
                            )
                          ])
                        ])
                      ]),
                      e.createVNode(Hl, {
                        "data-test": "mm-setup-asr",
                        onChanged: x
                      }),
                      e.createElementVNode("ul", UB, [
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
                                PB,
                                e.toDisplayString(R.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!V.value,
                                "data-test": "mm-setup-spk-reinstall",
                                onClick: ae[2] || (ae[2] = (B) => _e(o.value.recommend.speakerInstallId, !0))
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
                                  e.toDisplayString(R.$t("重新下载")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, RB)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn primary sm",
                            disabled: !!V.value,
                            "data-test": "mm-setup-spk-install",
                            onClick: ae[3] || (ae[3] = (B) => _e(o.value.recommend.speakerInstallId))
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
                              e.toDisplayString(R.$t("下载")),
                              1
                              /* TEXT */
                            )
                          ], 8, qB))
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
                                HB,
                                e.toDisplayString(R.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!V.value,
                                "data-test": "mm-setup-ovl-reinstall",
                                onClick: ae[4] || (ae[4] = (B) => _e($e.value, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(V.value === $e.value ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                              ], 8, KB)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn sm",
                            disabled: !!V.value,
                            "data-test": "mm-setup-ovl-install",
                            onClick: ae[5] || (ae[5] = (B) => _e($e.value))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(V.value === $e.value ? "ri-loader-4-line spin" : "ri-download-2-line")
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
                          ], 8, WB))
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
                      D.value ? (e.openBlock(), e.createElementBlock(
                        "p",
                        GB,
                        e.toDisplayString(D.value),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      o.value.models.python && o.value.models.ffmpeg ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", xB, [
                        ae[26] || (ae[26] = e.createElementVNode(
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
                        e.createElementVNode("div", YB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(R.$t("组织架构")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            JB,
                            e.toDisplayString(R.$t("任务按部门派给部门负责人，发言人只在本场参会人里认，都要先有组织架构。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("p", QB, [
                            ae[27] || (ae[27] = e.createElementVNode(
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
                          e.createElementVNode("div", XB, [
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
                                disabled: N.value,
                                "data-test": "mm-setup-org-demo",
                                onClick: Me
                              }, e.toDisplayString(o.value.org.source === "demo" ? R.$t("就用演示组织") : R.$t("换回演示组织")), 9, ZB)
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
                              e.createElementVNode("div", ew, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-btn primary sm",
                                  disabled: N.value,
                                  "data-test": "mm-setup-org-import",
                                  onClick: K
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
                                ], 8, tw),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-contacts",
                                  onClick: ae[6] || (ae[6] = (B) => e.unref(je)(e.unref(He).contacts))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(R.$t("去企微后台导出")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  ae[28] || (ae[28] = e.createElementVNode(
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
                              e.createElementVNode("div", lw, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-profile",
                                  onClick: ae[7] || (ae[7] = (B) => e.unref(je)(e.unref(He).profile))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(R.$t("打开企微·我的企业（查 CorpID）")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  ae[29] || (ae[29] = e.createElementVNode(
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
                                  onClick: ae[8] || (ae[8] = (B) => e.unref(je)(e.unref(He).apps))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(R.$t("打开企微·应用管理")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  ae[30] || (ae[30] = e.createElementVNode(
                                    "i",
                                    { class: "ri-external-link-line" },
                                    null,
                                    -1
                                    /* CACHED */
                                  ))
                                ])
                              ]),
                              e.createElementVNode("div", nw, [
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": ae[9] || (ae[9] = (B) => u.corpId = B),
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
                                    "onUpdate:modelValue": ae[10] || (ae[10] = (B) => u.agentId = B),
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
                                e.createElementVNode("span", aw, [
                                  e.withDirectives(e.createElementVNode("input", {
                                    "onUpdate:modelValue": ae[11] || (ae[11] = (B) => u.secret = B),
                                    type: _.value ? "text" : "password",
                                    placeholder: o.value.wecom?.hasSecret ? R.$t("已保存，点右边的眼睛查看") : "Secret",
                                    autocomplete: "new-password",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-secret"
                                  }, null, 8, ow), [
                                    [e.vModelDynamic, u.secret]
                                  ]),
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "mm-sw2__eye",
                                    title: _.value ? R.$t("隐藏") : R.$t("查看"),
                                    disabled: N.value,
                                    "data-test": "mm-setup-secret-eye",
                                    onClick: J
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
                                  ], 8, sw)
                                ])
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: N.value || !u.corpId.trim() || !u.agentId.trim() || !u.secret && !o.value.push.appConfigured,
                                "data-test": "mm-setup-app-sync",
                                onClick: Y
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
                              ], 8, rw),
                              e.createElementVNode("details", iw, [
                                e.createElementVNode(
                                  "summary",
                                  null,
                                  e.toDisplayString(R.$t("第一次接入：在企业微信管理后台做这几步")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode("ol", cw, [
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(R.$t("应用管理 → 自建 → 创建应用；可见范围选全公司（应用只能读到可见范围里的部门和成员）")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: ae[12] || (ae[12] = (B) => e.unref(je)(e.unref(He).apps))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(R.$t("去打开")) + " ",
                                        1
                                        /* TEXT */
                                      ),
                                      ae[31] || (ae[31] = e.createElementVNode(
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
                                      onClick: ae[13] || (ae[13] = (B) => e.unref(je)(e.unref(He).profile))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(R.$t("去打开")) + " ",
                                        1
                                        /* TEXT */
                                      ),
                                      ae[32] || (ae[32] = e.createElementVNode(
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
                          L.value ? (e.openBlock(), e.createElementBlock("p", dw, [
                            ae[34] || (ae[34] = e.createElementVNode(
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
                                mw,
                                e.toDisplayString(L.value),
                                1
                                /* TEXT */
                              )
                            ]),
                            e.createElementVNode(
                              "button",
                              {
                                type: "button",
                                class: "ss-btn sm",
                                onClick: ne
                              },
                              e.toDisplayString(R.$t("复制")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              "data-test": "mm-setup-ip-open",
                              onClick: ae[14] || (ae[14] = (B) => e.unref(je)(e.unref(He).apps))
                            }, [
                              e.createTextVNode(
                                e.toDisplayString(R.$t("去应用管理填写")) + " ",
                                1
                                /* TEXT */
                              ),
                              ae[33] || (ae[33] = e.createElementVNode(
                                "i",
                                { class: "ri-external-link-line" },
                                null,
                                -1
                                /* CACHED */
                              ))
                            ])
                          ])) : e.createCommentVNode("v-if", !0),
                          E.value ? (e.openBlock(), e.createElementBlock(
                            "div",
                            {
                              key: 1,
                              class: e.normalizeClass(["ss-note", E.value.warnings?.length ? "warn" : "ok"]),
                              "data-test": "mm-setup-import-result"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(E.value.warnings?.length ? "ri-alert-line" : "ri-checkbox-circle-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createElementVNode("div", null, [
                                e.createElementVNode(
                                  "p",
                                  null,
                                  e.toDisplayString(R.$t("已导入 {n} 人、{d} 个部门（新增 {a}，变更 {c}，不在表里的 {l} 人标为离职）", { n: E.value.people, d: E.value.depts, a: E.value.added.length, c: E.value.changed.length, l: E.value.left.length })),
                                  1
                                  /* TEXT */
                                ),
                                (e.openBlock(!0), e.createElementBlock(
                                  e.Fragment,
                                  null,
                                  e.renderList(E.value.warnings || [], (B, Q) => (e.openBlock(), e.createElementBlock(
                                    "p",
                                    { key: Q },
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
                        e.createElementVNode("div", uw, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(R.$t("通知推送")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            pw,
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
                          e.createElementVNode("article", vw, [
                            e.createElementVNode("div", kw, [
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
                                onClick: ae[15] || (ae[15] = (B) => e.unref(je)(e.unref(He).webhookDoc))
                              }, [
                                e.createTextVNode(
                                  e.toDisplayString(R.$t("查看企微官方说明")) + " ",
                                  1
                                  /* TEXT */
                                ),
                                ae[35] || (ae[35] = e.createElementVNode(
                                  "i",
                                  { class: "ri-external-link-line" },
                                  null,
                                  -1
                                  /* CACHED */
                                ))
                              ])
                            ]),
                            e.createElementVNode("ol", gw, [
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
                            e.createElementVNode("div", fw, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": ae[16] || (ae[16] = (B) => m.value = B),
                                type: "password",
                                spellcheck: "false",
                                autocomplete: "off",
                                placeholder: o.value.push.hasWebhook ? R.$t("已配置 {m}，要换地址再粘贴", { m: o.value.push.webhookMasked }) : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
                                "data-test": "mm-setup-hook"
                              }, null, 8, yw), [
                                [e.vModelText, m.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn primary sm",
                                disabled: N.value || !m.value.trim(),
                                "data-test": "mm-setup-hook-save",
                                onClick: oe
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
                              ], 8, Ew),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: N.value || !o.value.push.hasWebhook,
                                "data-test": "mm-setup-hook-test",
                                onClick: ve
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
                              ], 8, $w)
                            ]),
                            h.value ? (e.openBlock(), e.createElementBlock(
                              "p",
                              {
                                key: 0,
                                class: e.normalizeClass(["ss-note", h.value.ok ? "ok" : "danger"]),
                                "data-test": "mm-setup-hook-result"
                              },
                              e.toDisplayString(h.value.ok ? R.$t("已发到群里，请到企微群里看一眼") : e.unref(Se)(h.value.error, R.$t("发送失败"))),
                              3
                              /* TEXT, CLASS */
                            )) : e.createCommentVNode("v-if", !0)
                          ]),
                          e.createElementVNode("article", Nw, [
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
                              Vw,
                              e.toDisplayString(R.$t("现在能提醒到本人的：{a} / {b} 人", { a: o.value.org.mentionable, b: o.value.org.people })),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("div", hw, [
                              e.createElementVNode(
                                "span",
                                bw,
                                e.toDisplayString(o.value.me.name),
                                1
                                /* TEXT */
                              ),
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": ae[17] || (ae[17] = (B) => C.value = B),
                                type: "tel",
                                placeholder: R.$t("你的手机号"),
                                "data-test": "mm-setup-mobile"
                              }, null, 8, _w), [
                                [e.vModelText, C.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: N.value || C.value.trim() === (o.value.me.mobile || ""),
                                "data-test": "mm-setup-mobile-save",
                                onClick: Ne
                              }, e.toDisplayString(R.$t("保存")), 9, Bw)
                            ]),
                            e.createElementVNode(
                              "p",
                              ww,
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
                        e.createElementVNode("div", Sw, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(R.$t("手机端")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            Dw,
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
                        e.createElementVNode("div", Cw, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(R.$t("采集你的声纹")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            Tw,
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
                          o.value.models.speaker ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Iw, [
                            ae[36] || (ae[36] = e.createElementVNode(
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
                          e.createElementVNode("label", Mw, [
                            e.withDirectives(e.createElementVNode(
                              "input",
                              {
                                "onUpdate:modelValue": ae[18] || (ae[18] = (B) => M.value = B),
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
                            script: F.value,
                            disabled: N.value || !o.value.models.speaker,
                            onRecorded: ae[19] || (ae[19] = (B) => T.value = B),
                            onReset: ae[20] || (ae[20] = (B) => T.value = null)
                          }, null, 8, ["script", "disabled"]),
                          e.createElementVNode("div", zw, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-btn primary",
                              disabled: N.value || !M.value || !T.value || !o.value.models.speaker,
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
                            ], 8, Aw),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              disabled: N.value || !M.value || !o.value.models.speaker,
                              "data-test": "mm-setup-voice-import",
                              onClick: Ye
                            }, e.toDisplayString(R.$t("改用已有的录音文件")), 9, jw)
                          ]),
                          w.value ? (e.openBlock(), e.createElementBlock(
                            "p",
                            {
                              key: 1,
                              class: e.normalizeClass(["ss-note", w.value.ok ? "ok" : "danger"]),
                              "data-test": "mm-setup-voice-result"
                            },
                            e.toDisplayString(w.value.ok ? R.$t("声纹已采集（{s} 秒）", { s: w.value.seconds }) : e.unref(Se)(w.value.error, R.$t("声纹采集失败"))),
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
                        e.createElementVNode("div", Lw, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(R.$t("大模型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            Fw,
                            e.toDisplayString(R.$t("整理议题和决议、生成执行方案、写周报和项目总结，用的是应用里当前选的大模型（会议转写和声纹不用它，只在本机）。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn primary",
                            disabled: N.value,
                            "data-test": "mm-setup-llm-test",
                            onClick: Ve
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
                          ], 8, Ow),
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
                        e.createElementVNode("div", Uw, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(R.$t("配置完成情况")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("ul", Pw, [
                            (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(n, (B) => e.createElementVNode(
                                "li",
                                {
                                  key: B.key,
                                  class: e.normalizeClass(U(B.key))
                                },
                                [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(U(B.key) === "done" ? "ri-checkbox-circle-fill" : "ri-error-warning-line")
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
                                    e.toDisplayString(de(B.key)),
                                    1
                                    /* TEXT */
                                  ),
                                  U(B.key) !== "done" ? (e.openBlock(), e.createElementBlock("button", {
                                    key: 0,
                                    type: "button",
                                    class: "ss-link",
                                    onClick: (Q) => me(B.key)
                                  }, e.toDisplayString(R.$t("去配置")), 9, Rw)) : e.createCommentVNode("v-if", !0)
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
                            qw,
                            e.toDisplayString(R.$t("没配好的也可以先用，之后点右上角「配置引导」继续。")),
                            1
                            /* TEXT */
                          )
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : e.createCommentVNode("v-if", !0),
                    y.value ? (e.openBlock(), e.createElementBlock("p", Hw, [
                      ae[37] || (ae[37] = e.createElementVNode(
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
        e.createElementVNode("footer", Kw, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: a.value <= 0,
            "data-test": "mm-setup-prev",
            onClick: ae[21] || (ae[21] = (B) => me(r[a.value - 1]))
          }, e.toDisplayString(R.$t("上一步")), 9, Ww),
          ae[38] || (ae[38] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          c.value !== "finish" && U(c.value) !== "done" ? (e.openBlock(), e.createElementBlock(
            "button",
            {
              key: 0,
              type: "button",
              class: "ss-link",
              "data-test": "mm-setup-skip",
              onClick: fe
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
              onClick: ae[22] || (ae[22] = (B) => me(r[a.value + 1]))
            },
            e.toDisplayString(R.$t("下一步")),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn primary",
            disabled: N.value,
            "data-test": "mm-setup-done",
            onClick: Oe
          }, e.toDisplayString(R.$t("完成")), 9, Gw))
        ])
      ])
    ], 8, kB));
  }
}), Yw = /* @__PURE__ */ ke(xw, [["__scopeId", "data-v-c9584488"]]), Jw = {
  class: "mm-wb",
  "data-test": "mm-workbench"
}, Qw = { class: "mm-head" }, Xw = { class: "mm-head__top" }, Zw = { class: "mm-head__sub" }, eS = ["title"], tS = ["title"], lS = ["aria-expanded", "title"], nS = ["aria-label"], aS = ["disabled", "title"], oS = {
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
}, fS = ["aria-selected", "data-test", "onClick"], yS = {
  key: 0,
  class: "mm-badge"
}, ES = {
  key: 0,
  class: "ss-note danger"
}, $S = {
  key: 1,
  class: "ss-note"
}, NS = {
  key: 0,
  class: "ss-note info mm-setup",
  "data-test": "mm-no-org"
}, VS = ["disabled"], hS = {
  key: 1,
  class: "ss-note warn"
}, bS = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingMgmtWorkbenchView",
  setup(l) {
    const s = [
      { key: "home", title: t.t("首页") },
      { key: "meetings", title: t.t("会议") },
      { key: "tasks", title: t.t("任务") },
      { key: "projects", title: t.t("项目") },
      { key: "settings", title: t.t("系统设置") }
    ], n = we.useNotificationStore(), r = ye, p = e.computed(() => r.value?.me ?? null), o = e.computed(() => p.value?.isAdmin && r.value?.pushFailed || 0), c = e.computed(() => Fe.value.tab), a = e.ref(""), d = e.ref(!1), i = e.ref(0), y = e.ref(null), N = e.reactive({}), g = e.ref(!1), V = e.computed(() => !!p.value?.isAdmin || (r.value?.settings.adminIds.length ?? 0) === 0), D = e.computed(() => !!r.value && (r.value.canSwitchIdentity ?? (V.value || !!at.value))), E = e.computed(() => s.filter((P) => P.key !== "settings" || !!p.value?.isAdmin)), u = e.computed(() => `${p.value?.person?.id || "none"}:${i.value}`);
    function m(P) {
      const le = r.value?.badges;
      return le ? P === "home" ? le.home : P === "meetings" ? le.meetings : P === "tasks" ? le.tasks : 0 : 0;
    }
    function h(P, le) {
      N[P] = typeof le == "string" ? le : "";
    }
    const C = e.computed(() => {
      if (c.value === "settings") return t.t("管理员");
      const P = N[c.value];
      return P || (p.value?.isAdmin ? t.t("管理员") : t.t("项目成员"));
    }), M = e.ref(null), T = e.ref(!1), w = e.ref(""), O = e.ref(!1), I = e.ref(""), _ = e.ref(!1), f = e.ref({ depts: [], people: [] }), $ = e.computed(() => Sl(f.value, w.value)), z = e.computed(() => f.value.people.find((P) => P.id === at.value)?.name || ""), A = (P) => (r.value?.settings.adminIds || []).includes(P);
    async function ee() {
      if (D.value) {
        T.value = !0, w.value = "", O.value = !0, I.value = "";
        try {
          f.value = await Qe();
        } catch (P) {
          I.value = ie.errorMessage(P);
        } finally {
          O.value = !1;
        }
      }
    }
    function X() {
      if (T.value) {
        T.value = !1;
        return;
      }
      ee();
    }
    async function Z(P) {
      if (!_.value) {
        if (P === p.value?.person?.id) {
          T.value = !1;
          return;
        }
        _.value = !0;
        try {
          await se("identity.set", { personId: P }), await Ce(), T.value = !1;
          const le = p.value?.person?.name || "";
          n.success(t.t("当前身份已切换为 {name}", { name: le }));
        } catch (le) {
          I.value = ie.errorMessage(le), n.error(ie.errorMessage(le));
        } finally {
          _.value = !1;
        }
      }
    }
    const L = e.ref(null), ne = e.ref(!1);
    function W(P) {
      P.key === "Escape" && ne.value && (ne.value = !1);
    }
    function H(P) {
      if (ne.value && P.target instanceof Element && !L.value?.contains(P.target) && !P.target.closest(".mm-mob-modal") && (ne.value = !1), !T.value) return;
      const le = M.value;
      le && P.target instanceof Node && le.contains(P.target) || (T.value = !1);
    }
    async function x() {
      a.value = "";
      try {
        await Ce();
      } catch (P) {
        a.value = ie.errorMessage(P);
      }
    }
    async function te() {
      if (!d.value) {
        d.value = !0;
        try {
          await se("demo.load"), _t(), await Ce(), i.value += 1, n.success(t.t("演示数据已载入"));
        } catch (P) {
          n.error(ie.errorMessage(P));
        } finally {
          d.value = !1;
        }
      }
    }
    let ce = null;
    function J() {
      ce || (ce = setTimeout(() => {
        ce = null, Ce().catch(() => {
        });
        try {
          y.value?.refresh?.();
        } catch {
        }
      }, 300));
    }
    const S = e.computed(() => !!r.value && !p.value?.person && r.value.org.peopleCount > 0 && !!r.value.canSwitchIdentity);
    e.watch(() => r.value?.setupPending, (P) => {
      P && !al.value && (al.value = !0, g.value = !0);
    }, { immediate: !0 }), e.watch(S, (P) => {
      P && (g.value = !0);
    }, { immediate: !0 });
    function U() {
      g.value = !1, _t(), i.value += 1, n.success(t.t("配置已保存，可以开始使用了"));
    }
    e.watch(() => p.value, (P) => {
      P?.isAdmin && P.person?.id && tn(P.person.id);
    }, { immediate: !0 }), e.watch(() => p.value?.person?.id, () => {
      for (const P of Object.keys(N)) delete N[P];
    }), e.watch([c, () => p.value?.isAdmin, r], () => {
      r.value && c.value === "settings" && !p.value?.isAdmin && it("home");
    });
    const q = wt.useRoute(), de = wt.useRouter(), pe = q?.path || "";
    function ge() {
      (q?.path || "") !== pe && (Fe.value.tab !== "home" || Fe.value.link) && it("home");
    }
    function j() {
      const P = q?.query || {}, le = Ql(P.mmOpen);
      if (!le) return;
      Ie(le);
      const me = {};
      for (const [fe, be] of Object.entries(P)) fe !== "mmOpen" && fe !== "mmN" && (me[fe] = be);
      try {
        Promise.resolve(de?.replace?.({ path: q.path, query: me })).catch(() => {
        });
      } catch {
      }
    }
    e.watch(() => [q?.query?.mmOpen, q?.query?.mmN], j, { immediate: !0 });
    let F = null;
    return e.onMounted(() => {
      x(), F = Ke((P) => {
        P && (P.type === "changed" ? ((P.scope === "org" || P.scope === "all") && _t(), J()) : P.type === "mobile" && r.value && (r.value = { ...r.value, mobile: { running: P.running, url: P.url } }));
      }), document.addEventListener("mousedown", H), document.addEventListener("keydown", W);
    }), e.onBeforeUnmount(() => {
      F?.(), ce && clearTimeout(ce), document.removeEventListener("mousedown", H), document.removeEventListener("keydown", W);
    }), e.onUnmounted(ge), (P, le) => (e.openBlock(), e.createElementBlock("div", Jw, [
      e.createElementVNode("section", Qw, [
        e.createElementVNode("div", Xw, [
          e.createVNode(Yl),
          le[15] || (le[15] = e.createElementVNode(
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
            e.toDisplayString(P.$t("泰途会议智能管理")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            Zw,
            e.toDisplayString(P.$t("会议 → 纪要 → 任务 → 跟进 → 归档，全流程闭环")),
            1
            /* TEXT */
          ),
          le[16] || (le[16] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          e.unref(r) ? (e.openBlock(), e.createElementBlock("span", {
            key: 0,
            class: e.normalizeClass(["mm-wecom", { on: e.unref(r).wecomConnected || e.unref(r).pushChannel === "webhook" }]),
            title: e.unref(r).wecomConnected ? P.$t("通讯录与消息卡片走企业微信") : e.unref(r).pushChannel === "webhook" ? P.$t("通知发到企微群（群机器人）") : P.$t("没有配置企业微信：通知只进系统内消息中心"),
            "data-test": "mm-wecom"
          }, e.toDisplayString(e.unref(r).wecomConnected ? P.$t("企微已连接") : e.unref(r).pushChannel === "webhook" ? P.$t("群机器人已连接") : P.$t("未连接企微")), 11, eS)) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(` 有企微通知没发出去（只有管理员有数）：哪个页签都看得到，点开直接到「系统设置 → 消息推送 → 推送失败记录」去重发。
             首页不放横幅（2.0.15 定的）；但那次以后就没有任何入口提示「有通知卡住了」，用户找不到重发的地方（2026-12-07） `),
          o.value ? (e.openBlock(), e.createElementBlock("button", {
            key: 1,
            type: "button",
            class: "mm-pushfail",
            title: P.$t("这些通知的企微卡片没发出去（系统内消息照常有），点开查看原因并重发"),
            "data-test": "mm-push-failed-entry",
            onClick: le[0] || (le[0] = (me) => e.unref(Jl)("wecom", "push-failed"))
          }, [
            le[10] || (le[10] = e.createElementVNode(
              "i",
              {
                class: "ri-error-warning-line",
                "aria-hidden": "true"
              },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(P.$t("{n} 条通知没发出去", { n: o.value })),
              1
              /* TEXT */
            )
          ], 8, tS)) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 手机端：原来在首页底部的横条，收进这个按钮（点开是同一张卡：服务开关、地址、本人专属二维码） "),
          e.unref(r) ? (e.openBlock(), e.createElementBlock(
            "div",
            {
              key: 2,
              ref_key: "mobRoot",
              ref: L,
              class: "mm-mobbtn"
            },
            [
              e.createElementVNode("button", {
                type: "button",
                class: e.normalizeClass(["ss-btn sm", { on: ne.value }]),
                "aria-expanded": ne.value,
                title: e.unref(r).mobile?.running ? P.$t("手机页服务运行中，点开扫码") : P.$t("手机页服务未开启"),
                "data-test": "mm-mobile-toggle",
                onClick: le[1] || (le[1] = (me) => ne.value = !ne.value)
              }, [
                le[11] || (le[11] = e.createElementVNode(
                  "i",
                  { class: "ri-smartphone-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(P.$t("手机端")),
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
              ], 10, lS),
              ne.value ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-mobbtn__panel",
                role: "dialog",
                "aria-label": P.$t("手机端"),
                "data-test": "mm-mobile-panel"
              }, [
                e.createVNode(Gl)
              ], 8, nS)) : e.createCommentVNode("v-if", !0)
            ],
            512
            /* NEED_PATCH */
          )) : e.createCommentVNode("v-if", !0),
          e.unref(r) && (p.value?.isAdmin || S.value) ? (e.openBlock(), e.createElementBlock("button", {
            key: 3,
            type: "button",
            class: "ss-btn sm",
            "data-test": "mm-setup-open",
            onClick: le[2] || (le[2] = (me) => g.value = !0)
          }, [
            le[12] || (le[12] = e.createElementVNode(
              "i",
              { class: "ri-settings-4-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(P.$t("配置引导")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createElementVNode(
            "div",
            {
              ref_key: "idRoot",
              ref: M,
              class: "mm-id"
            },
            [
              e.createElementVNode("button", {
                type: "button",
                class: e.normalizeClass(["mm-id__pill", { switchable: D.value }]),
                disabled: !e.unref(r),
                title: D.value ? P.$t("切换当前身份") : P.$t("只有管理员可以切换身份"),
                "data-test": "mm-identity",
                onClick: X
              }, [
                p.value?.person ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(C.value) + " · " + e.toDisplayString(p.value.person.name),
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
                      e.toDisplayString(P.$t("选择身份")),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )),
                D.value ? (e.openBlock(), e.createElementBlock("i", oS)) : e.createCommentVNode("v-if", !0)
              ], 10, aS),
              T.value ? (e.openBlock(), e.createElementBlock("div", sS, [
                e.createElementVNode(
                  "p",
                  rS,
                  e.toDisplayString(P.$t("切换后按这个人的角色显示按钮（管理员代办、演示用）")),
                  1
                  /* TEXT */
                ),
                e.unref(at) && e.unref(at) !== p.value?.person?.id && z.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "mm-id__back",
                  onClick: le[3] || (le[3] = (me) => Z(e.unref(at)))
                }, [
                  le[13] || (le[13] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-go-back-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(P.$t("回到 {name}（管理员）", { name: z.value })),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": le[4] || (le[4] = (me) => w.value = me),
                  class: "mm-id__search",
                  type: "search",
                  placeholder: P.$t("搜索姓名")
                }, null, 8, iS), [
                  [e.vModelText, w.value]
                ]),
                O.value ? (e.openBlock(), e.createElementBlock("p", cS, [
                  le[14] || (le[14] = e.createElementVNode(
                    "i",
                    { class: "ri-loader-4-line spin" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(P.$t("正在加载人员…")),
                    1
                    /* TEXT */
                  )
                ])) : I.value ? (e.openBlock(), e.createElementBlock(
                  "p",
                  dS,
                  e.toDisplayString(I.value),
                  1
                  /* TEXT */
                )) : (e.openBlock(), e.createElementBlock("div", mS, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList($.value, (me) => (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      {
                        key: me.id
                      },
                      [
                        e.createElementVNode(
                          "h5",
                          null,
                          e.toDisplayString(me.name),
                          1
                          /* TEXT */
                        ),
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(me.people, (fe) => (e.openBlock(), e.createElementBlock("button", {
                            key: fe.id,
                            type: "button",
                            class: e.normalizeClass(["mm-id__row", { on: fe.id === p.value?.person?.id }]),
                            disabled: _.value,
                            "data-test": `mm-identity-${fe.id}`,
                            onClick: (be) => Z(fe.id)
                          }, [
                            e.createElementVNode(
                              "span",
                              {
                                class: "mm-av",
                                style: e.normalizeStyle({ background: e.unref(Be)(fe.name).color })
                              },
                              e.toDisplayString(e.unref(Be)(fe.name).text),
                              5
                              /* TEXT, STYLE */
                            ),
                            e.createElementVNode(
                              "span",
                              pS,
                              e.toDisplayString(fe.name),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(fe.title || ""),
                              1
                              /* TEXT */
                            ),
                            A(fe.id) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              vS,
                              e.toDisplayString(P.$t("管理员")),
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
                  $.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                    "p",
                    kS,
                    e.toDisplayString(P.$t("找不到人员请联系管理员同步通讯录")),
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
            e.renderList(E.value, (me) => (e.openBlock(), e.createElementBlock("button", {
              key: me.key,
              type: "button",
              role: "tab",
              class: e.normalizeClass(["mm-tab", { active: c.value === me.key }]),
              "aria-selected": c.value === me.key,
              "data-test": `mm-tab-${me.key}`,
              onClick: (fe) => e.unref(it)(me.key)
            }, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(me.title),
                1
                /* TEXT */
              ),
              m(me.key) ? (e.openBlock(), e.createElementBlock(
                "em",
                yS,
                e.toDisplayString(m(me.key)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ], 10, fS))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      a.value && !e.unref(r) ? (e.openBlock(), e.createElementBlock("p", ES, [
        le[17] || (le[17] = e.createElementVNode(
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
            onClick: x
          },
          e.toDisplayString(P.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.unref(r) ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.unref(r).org.peopleCount === 0 ? (e.openBlock(), e.createElementBlock("p", NS, [
            le[19] || (le[19] = e.createElementVNode(
              "i",
              { class: "ri-team-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(V.value ? P.$t("还没有组织人员：可在「系统设置 → 通讯录同步」同步企业微信通讯录，也可以先载入演示数据走一遍全流程。") : P.$t("还没有组织人员，请联系管理员同步通讯录。")),
              1
              /* TEXT */
            ),
            V.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn sm primary",
              disabled: d.value,
              "data-test": "mm-demo-load",
              onClick: te
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(d.value ? "ri-loader-4-line spin" : "ri-magic-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(P.$t("载入演示数据")),
                1
                /* TEXT */
              )
            ], 8, VS)) : e.createCommentVNode("v-if", !0)
          ])) : p.value?.person ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", hS, [
            le[20] || (le[20] = e.createElementVNode(
              "i",
              { class: "ri-user-search-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(P.$t("还没有选择当前身份：点右上角选择你是谁，按钮按你的角色显示。")),
              1
              /* TEXT */
            ),
            D.value ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-btn sm",
                onClick: ee
              },
              e.toDisplayString(P.$t("选择身份")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])),
          (e.openBlock(), e.createElementBlock("div", {
            key: u.value,
            class: "mm-body"
          }, [
            p.value?.person ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                c.value === "home" ? (e.openBlock(), e.createBlock(
                  Oo,
                  {
                    key: 0,
                    ref_key: "tabRef",
                    ref: y,
                    onRole: le[5] || (le[5] = (me) => h("home", me))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : c.value === "meetings" ? (e.openBlock(), e.createBlock(
                  rv,
                  {
                    key: 1,
                    ref_key: "tabRef",
                    ref: y,
                    onRole: le[6] || (le[6] = (me) => h("meetings", me))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : c.value === "tasks" ? (e.openBlock(), e.createBlock(
                  rf,
                  {
                    key: 2,
                    ref_key: "tabRef",
                    ref: y,
                    onRole: le[7] || (le[7] = (me) => h("tasks", me))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : c.value === "projects" ? (e.openBlock(), e.createBlock(
                  pE,
                  {
                    key: 3,
                    ref_key: "tabRef",
                    ref: y,
                    onRole: le[8] || (le[8] = (me) => h("projects", me))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : e.createCommentVNode("v-if", !0)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.createCommentVNode("v-if", !0),
            c.value === "settings" ? (e.openBlock(), e.createBlock(
              S_,
              {
                key: 1,
                ref_key: "tabRef",
                ref: y
              },
              null,
              512
              /* NEED_PATCH */
            )) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock("p", $S, [
        le[18] || (le[18] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(P.$t("正在加载工作台…")),
          1
          /* TEXT */
        )
      ])),
      g.value ? (e.openBlock(), e.createBlock(Yw, {
        key: 3,
        onClose: le[9] || (le[9] = (me) => g.value = !1),
        onDone: U
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), BS = /* @__PURE__ */ ke(bS, [["__scopeId", "data-v-fa720ecc"]]), tl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:pinyin-pro"];
if (!tl) throw new Error("宿主模块未就绪：npm:pinyin-pro");
tl.default;
const _S = /* @__PURE__ */ xl({
  __proto__: null
}, [tl]);
export {
  BS as default
};
