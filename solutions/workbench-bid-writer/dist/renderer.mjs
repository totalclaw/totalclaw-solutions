const e = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue"];
if (!e) throw new Error("宿主模块未就绪：npm:vue");
e.default;
const Ye = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue-router"];
if (!Ye) throw new Error("宿主模块未就绪：npm:vue-router");
Ye.default;
const xt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/PageBackButton.vue"];
if (!xt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/PageBackButton.vue");
const jn = xt.default;
let St = 0;
const Be = e.reactive({});
function An(i) {
  St += 1;
  const l = `stg${St}`;
  return Be[l] = { active: i }, l;
}
function Ln(i) {
  delete Be[i];
}
function _t(i, l) {
  const c = Be[i];
  c && l && (c.active = l);
}
function zn(i) {
  for (let l = i?.parentElement ?? null; l; l = l.parentElement) {
    const c = l.querySelector(":scope [data-step-tabs]");
    if (c && !i.contains(c)) return c.getAttribute("data-step-tabs") || "";
  }
  return "";
}
const _e = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/composables/useStepWatchdog.ts"];
if (!_e) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/composables/useStepWatchdog.ts");
_e.default;
const s = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/i18n.ts"];
if (!s) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/i18n.ts");
s.default;
const xn = ["aria-label", "data-step-tabs"], In = { class: "bw-progress__meta" }, Un = {
  key: 1,
  class: "bw-progress__live ok"
}, Mn = {
  key: 2,
  class: "bw-progress__live bad"
}, Kn = {
  class: "bw-tabs",
  role: "tablist"
}, Rn = ["aria-selected", "onClick"], On = { class: "n" }, Fn = {
  key: 0,
  class: "ri-check-line"
}, Pn = { class: "tx" }, qn = { key: 0 }, Wn = 240, Gn = /* @__PURE__ */ e.defineComponent({
  __name: "BwProgress",
  props: {
    metas: {},
    runtime: {},
    currentKey: {},
    live: {}
  },
  emits: ["jump"],
  setup(i, { emit: l }) {
    const c = i, d = l, a = e.computed(() => Math.max(0, c.metas.findIndex((m) => m.key === c.currentKey))), g = e.computed(() => c.metas.filter((m) => c.runtime[m.key]?.state === "done").length), T = e.computed(() => {
      const m = c.metas.find((N) => c.runtime[N.key]?.state === "running");
      return m ? c.runtime[m.key] : null;
    }), h = e.computed(() => !!T.value), k = e.computed(() => c.metas.findIndex((m) => c.runtime[m.key]?.state === "failed")), V = _e.useStepWatchdog({
      running: () => h.value,
      startedAt: () => T.value?.startedAt,
      estimateMs: () => Wn * 1e3,
      kind: "llm"
    });
    e.watch(() => c.live, (m) => {
      m && h.value && V.heartbeat();
    }, { deep: !0 });
    const $ = e.computed(() => c.metas.map((m, N) => {
      const y = c.runtime[m.key]?.state;
      return {
        id: N + 1,
        label: m.title,
        done: y === "done",
        running: y === "running",
        failed: y === "failed",
        sub: y === "running" ? V.suspect.value ? s.t("可能已超时") : s.t("进行中") : y === "failed" ? s.t("失败") : void 0
      };
    })), f = e.ref(a.value + 1), b = An(c.metas[a.value]?.key || "");
    e.onBeforeUnmount(() => Ln(b)), e.watch(a, (m) => {
      f.value = m + 1, _t(b, c.metas[m]?.key || "");
    });
    function w(m) {
      f.value = m, _t(b, c.metas[m - 1]?.key || "");
      const N = c.metas[m - 1]?.key;
      N && d("jump", N);
    }
    const E = e.computed(() => {
      const m = V.elapsedSec.value, N = m >= 3 ? ` · ${_e.formatStepDuration(m)}` : "";
      return V.suspect.value ? `${N} · ${s.t("可能已超时")}` : N;
    });
    return (m, N) => (e.openBlock(), e.createElementBlock("nav", {
      class: e.normalizeClass(["bw-progress", { busy: h.value }]),
      "aria-label": m.$t("流程进度"),
      "data-step-tabs": e.unref(b)
    }, [
      e.createElementVNode("div", In, [
        e.createElementVNode(
          "strong",
          null,
          e.toDisplayString(m.$t("标书制作进度")),
          1
          /* TEXT */
        ),
        h.value ? (e.openBlock(), e.createElementBlock(
          "em",
          {
            key: 0,
            class: e.normalizeClass(["bw-progress__live", { suspect: e.unref(V).suspect.value }])
          },
          [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(e.unref(V).suspect.value ? "ri-timer-flash-line" : "ri-loader-4-line bw-spin")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(i.live?.message || m.$t("进行中")) + e.toDisplayString(E.value),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : g.value === i.metas.length ? (e.openBlock(), e.createElementBlock("em", Un, [
          N[0] || (N[0] = e.createElementVNode(
            "i",
            { class: "ri-check-double-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(m.$t("全部完成")),
            1
            /* TEXT */
          )
        ])) : k.value >= 0 ? (e.openBlock(), e.createElementBlock("em", Mn, [
          N[1] || (N[1] = e.createElementVNode(
            "i",
            { class: "ri-error-warning-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(m.$t("第 {n} 步失败", { n: k.value + 1 })),
            1
            /* TEXT */
          )
        ])) : e.createCommentVNode("v-if", !0)
      ]),
      e.createCommentVNode(` 步骤页签（2026-12-14 用户要求）：选中那一页左、右、顶三边高亮，不要底部下划线；
         原来共享步骤条下面那行「进度条 · 第 n/6 步 · 上一步 / 下一步」去掉 —— 点页签就能切，那行是重复的 `),
      e.createElementVNode("div", Kn, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList($.value, (y) => (e.openBlock(), e.createElementBlock("button", {
            key: y.id,
            type: "button",
            role: "tab",
            class: e.normalizeClass(["bw-tab", { on: f.value === y.id, done: y.done, running: y.running, failed: y.failed }]),
            "aria-selected": f.value === y.id,
            onClick: (j) => w(y.id)
          }, [
            e.createElementVNode("span", On, [
              y.done ? (e.openBlock(), e.createElementBlock("i", Fn)) : (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 1 },
                [
                  e.createTextVNode(
                    e.toDisplayString(y.id),
                    1
                    /* TEXT */
                  )
                ],
                64
                /* STABLE_FRAGMENT */
              ))
            ]),
            e.createElementVNode("span", Pn, [
              e.createTextVNode(
                e.toDisplayString(y.label),
                1
                /* TEXT */
              ),
              y.sub ? (e.openBlock(), e.createElementBlock(
                "small",
                qn,
                e.toDisplayString(y.sub),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])
          ], 10, Rn))),
          128
          /* KEYED_FRAGMENT */
        ))
      ])
    ], 10, xn));
  }
}), Ce = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/stores/notification.ts"];
if (!Ce) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/stores/notification.ts");
Ce.default;
const Qe = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/ipcPlain.ts"];
if (!Qe) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/ipcPlain.ts");
Qe.default;
const et = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/humanize.ts"];
if (!et) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/humanize.ts");
et.default;
const ve = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts"];
if (!ve) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts");
ve.default;
function $t() {
  return s.t("未命名投标项目");
}
function He(i) {
  const l = String(i || "").replace(/\.(pdf|docx?|wps|txt|html?)$/i, "").replace(/\s+/g, " ").trim();
  if (!l) return "";
  let c = l.replace(/[（(]\s*(第[一二三四五六七八九十\d]+次|二次|重新招标|重招|更正|变更)\s*[)）]\s*$/u, "").replace(/(的)?(公开招标|邀请招标|竞争性磋商|竞争性谈判|单一来源(采购)?|询价|比选|竞价|招标|采购|磋商|谈判)?(资格预审)?(公告|公示|文件)\s*$/u, "").replace(/[（(]\s*(第[一二三四五六七八九十\d]+次|二次|重新招标|重招)\s*[)）]\s*$/u, "").replace(/[-—_·:：\s]+$/u, "").trim();
  return c.length < 4 && (c = l), c.slice(0, 80);
}
function Hn() {
  return [
    // 2026-12-14 先找公告再建项目：项目名称、采购人、截止时间都在公告里，先有公告才知道这一标叫什么、
    // 值不值得投；投标目标也要对着公告里的评分办法写。所以第 1 步找公告，第 2 步才定项目与目标。
    { key: "notice", title: s.t("找招标公告"), hint: s.t("选投标网站按关键词检索，或粘贴公告网址 / 上传招标文件；抽成逐条要求，项目名称自动带出"), icon: "ri-search-eye-line" },
    { key: "project", title: s.t("项目与投标目标"), hint: s.t("项目名称按公告带出可改；补投标人，写你想靠什么赢下这一标"), icon: "ri-flag-line" },
    { key: "template", title: s.t("标书模板"), hint: s.t("上传模板解析章节；不上传就从知识库里找，或用内置标准大纲"), icon: "ri-file-copy-2-line" },
    { key: "company", title: s.t("公司资料与资格自检"), hint: s.t("从知识库取公司信息，逐条核对资格门槛"), icon: "ri-building-2-line" },
    { key: "compose", title: s.t("逐章成文"), hint: s.t("按大纲一章一章写，每章可单独重写与编辑"), icon: "ri-quill-pen-line" },
    { key: "review", title: s.t("自检与导出"), hint: s.t("废标风险自检；通过后导出 Word / PDF 正式件"), icon: "ri-shield-check-line" }
  ];
}
let Je = null, Xe = null, Bt = null;
function B() {
  const i = window.electronAPI?.workbenches?.bidWriter;
  if (!i) return i;
  if (Je && Bt === i) return Je;
  const l = {};
  for (const c of Object.keys(i)) {
    const d = i[c];
    if (typeof d != "function" || c === "onEvent") {
      l[c] = d;
      continue;
    }
    l[c] = (...a) => {
      const g = a.map((h) => Qe.toPlain(h)), T = g[0];
      return Xe && T && typeof T == "object" && T.projectId && !T.cancel ? Xe().then(() => d(...g)) : d(...g);
    };
  }
  return Je = l, Bt = i, l;
}
function _(i, l) {
  return i ? et.humanizeErrorMessage(i, l || s.t("操作失败，请稍后重试")) : l || s.t("未知错误");
}
function Ct(i, l) {
  const c = Date.now();
  return {
    id: `bid_${c.toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name: i || s.t("未命名投标项目"),
    createdAt: c,
    updatedAt: c,
    lang: "zh-CN",
    goal: "",
    strategies: [],
    bidder: l,
    siteUrl: "",
    notice: { requirements: [] },
    template: null,
    sections: [],
    company: [],
    qualifications: [],
    compliance: [],
    exports: [],
    stepState: {}
  };
}
const z = Hn(), G = e.reactive(
  Object.fromEntries(z.map((i) => [i.key, { state: "todo" }]))
), ue = e.ref("notice"), S = e.ref({ version: 1, projects: [], currentId: "" }), Dt = e.ref(!1), O = e.ref(""), Q = e.ref(""), me = e.ref(""), Ee = e.ref(
  { docCount: 0, builtCount: 0, factCount: 0 }
), Tt = e.ref(!1), Jn = e.ref(null);
let F = null;
function Zn() {
  const i = e.computed(
    () => S.value.projects.find((p) => p.id === S.value.currentId) || null
  );
  function l(p, v) {
    Object.assign(G[p], v);
  }
  function c(p) {
    l(p, { state: "running", error: void 0, startedAt: Date.now() }), ue.value = p, ne(p);
  }
  function d(p, v) {
    l(p, { state: "done", summary: v, error: void 0 });
    const C = z.findIndex((x) => x.key === p);
    z[C + 1] && (ue.value = z[C + 1].key), k();
  }
  function a(p, v) {
    l(p, { state: "failed", error: _(v) }), ue.value = p, ne(p), k();
  }
  function g(p) {
    l(p, { state: "todo", error: void 0, summary: void 0 });
  }
  function T(p) {
    const v = z.findIndex((C) => C.key === p);
    z.slice(v + 1).forEach((C) => {
      G[C.key].state !== "todo" && g(C.key);
    });
  }
  function h() {
    return z.some((p) => G[p.key].state === "running");
  }
  function k() {
    const p = i.value;
    p && (p.stepState = Object.fromEntries(z.map((v) => [v.key, { ...G[v.key] }])), E());
  }
  function V() {
    const p = i.value;
    for (const v of z) {
      const C = p?.stepState?.[v.key];
      Object.assign(G[v.key], C ? { state: C.state === "running" ? "todo" : C.state, summary: C.summary, error: C.error, startedAt: void 0 } : { state: "todo", summary: void 0, error: void 0, startedAt: void 0 });
    }
    ue.value = z.find((v) => G[v.key].state !== "done")?.key || "review";
  }
  async function $() {
    const p = B();
    if (!p?.stateGet) throw new Error(s.t("当前环境不支持标书工作台"));
    const v = await p.stateGet();
    if (S.value = v?.state?.projects ? v.state : { version: 1, projects: [], currentId: "" }, Dt.value = !!v?.llmReady, O.value = String(v?.defaultBidder || ""), Q.value = String(v?.docRoot || ""), me.value = String(v?.defaultDocRoot || ""), Ee.value = v?.knowledge || { docCount: 0, builtCount: 0, factCount: 0 }, S.value.projects.length)
      S.value.projects.some((x) => x.id === S.value.currentId) || (S.value.currentId = S.value.projects[0].id);
    else {
      const x = Ct(s.t("未命名投标项目"), O.value);
      S.value.projects.push(x), S.value.currentId = x.id, E();
    }
    const C = S.value.projects.find((x) => x.id === S.value.currentId);
    C && !String(C.bidder || "").trim() && O.value && (C.bidder = O.value, E()), Tt.value = !0, V();
  }
  async function f() {
    const v = await B().stateGet();
    return O.value = String(v?.defaultBidder || ""), Ee.value = v?.knowledge || { docCount: 0, builtCount: 0, factCount: 0 }, Q.value = String(v?.docRoot || Q.value), me.value = String(v?.defaultDocRoot || me.value), { companyName: O.value, ...Ee.value };
  }
  async function b() {
    const v = await B().pickRoot();
    return v?.docRoot && (Q.value = String(v.docRoot)), v?.defaultDocRoot && (me.value = String(v.defaultDocRoot)), { ok: !!v?.ok, error: v?.error };
  }
  async function w() {
    const v = await B().setRoot({ path: "" });
    v?.docRoot && (Q.value = String(v.docRoot));
  }
  function E() {
    const p = i.value;
    p && (p.updatedAt = Date.now()), F && window.clearTimeout(F), F = window.setTimeout(() => {
      F = null, m().catch((v) => Ce.useNotificationStore().error(_(v)));
    }, 600);
  }
  Xe = () => F ? m() : Promise.resolve();
  async function m() {
    F && (window.clearTimeout(F), F = null);
    const p = B();
    if (!p?.stateSave) throw new Error(s.t("标书保存接口不可用"));
    const v = await p.stateSave({ state: S.value });
    if (!v?.ok) throw new Error(v?.error || s.t("标书保存失败"));
  }
  function N(p) {
    const v = Ct(p, O.value);
    S.value.projects.unshift(v), S.value.currentId = v.id, V(), E();
  }
  function y(p) {
    S.value.currentId = p, V(), E();
  }
  function j(p) {
    S.value.projects = S.value.projects.filter((v) => v.id !== p), S.value.projects.length ? S.value.currentId === p && y(S.value.projects[0].id) : N(s.t("未命名投标项目")), E();
  }
  return {
    metas: z,
    runtime: G,
    currentKey: ue,
    state: S,
    project: i,
    llmReady: Dt,
    defaultBidder: O,
    loaded: Tt,
    live: Jn,
    docRoot: Q,
    defaultDocRoot: me,
    knowledge: Ee,
    start: c,
    done: d,
    fail: a,
    reset: g,
    resetAfter: T,
    isRunning: h,
    persistStepState: k,
    restoreStepState: V,
    load: $,
    save: E,
    saveNow: m,
    createProject: N,
    switchProject: y,
    removeProject: j,
    refreshKnowledge: f,
    pickDocRoot: b,
    resetDocRoot: w
  };
}
async function ne(i) {
  await e.nextTick();
  const l = document.querySelector(`[data-bw-step="${i}"]`);
  if (l)
    try {
      l.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch {
      l.scrollIntoView();
    }
}
function Xn(i) {
  const l = B();
  return l?.onEvent ? l.onEvent(i) || (() => {
  }) : () => {
  };
}
function jt(i) {
  switch (i) {
    case "qualification":
      return s.t("资格要求");
    case "scoring":
      return s.t("评分办法");
    case "deliverable":
      return s.t("必交材料");
    case "technical":
      return s.t("技术需求");
    case "commercial":
      return s.t("商务条款");
    case "format":
      return s.t("格式要求");
    default:
      return i;
  }
}
function Yn(i) {
  switch (i) {
    case "blocker":
      return s.t("阻断");
    case "warning":
      return s.t("提醒");
    default:
      return s.t("通过");
  }
}
function Qn(i) {
  switch (i) {
    case "running":
      return s.t("生成中");
    case "done":
      return s.t("已完成");
    case "failed":
      return s.t("失败");
    default:
      return s.t("待生成");
  }
}
function At(i) {
  if (!i) return "";
  const l = new Date(i), c = (d) => String(d).padStart(2, "0");
  return `${l.getFullYear()}-${c(l.getMonth() + 1)}-${c(l.getDate())} ${c(l.getHours())}:${c(l.getMinutes())}`;
}
function eo() {
  return [
    { key: "price", label: s.t("价格有竞争力") },
    { key: "tech", label: s.t("技术方案领先") },
    { key: "delivery", label: s.t("工期与交付保障") },
    { key: "service", label: s.t("服务响应与售后") },
    { key: "record", label: s.t("同类项目业绩") },
    { key: "compliance", label: s.t("资质与合规齐全") },
    { key: "local", label: s.t("本地化与属地服务") }
  ];
}
async function Ze(i, l) {
  const c = window.electronAPI?.browserTabs;
  if (!c?.create) return !1;
  const d = String(i || "").trim();
  if (!d) return !1;
  const a = /^https?:\/\//i.test(d) ? d : `https://${d}`, g = await c.create({ url: a, contextId: l, source: "agent", activate: !0 });
  if (g?.id && c.setAutomationPaused)
    try {
      await c.setAutomationPaused(g.id, !0);
    } catch {
    }
  try {
    await c.setVisible?.(!0);
  } catch {
  }
  return !0;
}
const to = ["data-bw-step"], no = { class: "bw-step__head" }, oo = { class: "bw-step__no" }, lo = {
  key: 0,
  class: "ri-check-line"
}, ao = {
  key: 1,
  class: "ri-loader-4-line bw-spin"
}, so = {
  key: 2,
  class: "ri-close-line"
}, ro = { class: "bw-step__title" }, io = { class: "bw-step__tools" }, co = {
  key: 0,
  class: "bw-step__msg bad"
}, uo = {
  key: 1,
  class: "bw-step__msg ok"
}, mo = {
  key: 2,
  class: "bw-step__body"
}, ee = /* @__PURE__ */ e.defineComponent({
  __name: "BwStep",
  props: {
    stepKey: {},
    index: {},
    title: {},
    hint: {},
    icon: {},
    runtime: {},
    isCurrent: { type: Boolean }
  },
  setup(i) {
    const l = i, c = e.ref(null), d = e.ref(""), a = e.ref(!1);
    e.onMounted(() => {
      d.value = zn(c.value), a.value = !0;
    });
    const g = e.computed(() => {
      if (!a.value) return !1;
      const h = d.value ? Be[d.value] : null;
      return !h || !h.active || h.active === l.stepKey;
    }), T = e.ref(!1);
    return e.watch(g, (h) => {
      h && (T.value = !0);
    }), (h, k) => e.withDirectives((e.openBlock(), e.createElementBlock("article", {
      ref_key: "root",
      ref: c,
      class: e.normalizeClass(["bw-step", [`is-${i.runtime.state}`, { current: i.isCurrent }]]),
      "data-bw-step": i.stepKey
    }, [
      e.createElementVNode("header", no, [
        e.createElementVNode("span", oo, [
          i.runtime.state === "done" ? (e.openBlock(), e.createElementBlock("i", lo)) : i.runtime.state === "running" ? (e.openBlock(), e.createElementBlock("i", ao)) : i.runtime.state === "failed" ? (e.openBlock(), e.createElementBlock("i", so)) : (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 3 },
            [
              e.createTextVNode(
                e.toDisplayString(i.index + 1),
                1
                /* TEXT */
              )
            ],
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        e.createElementVNode("div", ro, [
          e.createElementVNode("strong", null, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(i.icon)
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(h.$t("第 {n} 步", { n: i.index + 1 })) + " · " + e.toDisplayString(i.title),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(i.hint),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", io, [
          e.renderSlot(h.$slots, "tools")
        ]),
        e.createElementVNode(
          "em",
          {
            class: e.normalizeClass(["bw-step__state", i.runtime.state])
          },
          [
            i.runtime.state === "todo" ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createTextVNode(
                  e.toDisplayString(h.$t("待执行")),
                  1
                  /* TEXT */
                )
              ],
              64
              /* STABLE_FRAGMENT */
            )) : i.runtime.state === "running" ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createTextVNode(
                  e.toDisplayString(h.$t("进行中")),
                  1
                  /* TEXT */
                )
              ],
              64
              /* STABLE_FRAGMENT */
            )) : i.runtime.state === "done" ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 2 },
              [
                e.createTextVNode(
                  e.toDisplayString(h.$t("完成")),
                  1
                  /* TEXT */
                )
              ],
              64
              /* STABLE_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 3 },
              [
                e.createTextVNode(
                  e.toDisplayString(h.$t("失败")),
                  1
                  /* TEXT */
                )
              ],
              64
              /* STABLE_FRAGMENT */
            ))
          ],
          2
          /* CLASS */
        )
      ]),
      i.runtime.state === "failed" && i.runtime.error ? (e.openBlock(), e.createElementBlock("p", co, [
        k[0] || (k[0] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(e.unref(_)(i.runtime.error)),
          1
          /* TEXT */
        )
      ])) : i.runtime.state === "done" && i.runtime.summary ? (e.openBlock(), e.createElementBlock("p", uo, [
        k[1] || (k[1] = e.createElementVNode(
          "i",
          { class: "ri-checkbox-circle-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(i.runtime.summary),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      T.value ? (e.openBlock(), e.createElementBlock("div", mo, [
        e.renderSlot(h.$slots, "default")
      ])) : e.createCommentVNode("v-if", !0)
    ], 10, to)), [
      [e.vShow, g.value]
    ]);
  }
}), It = /【待补充[:：]/, po = /【/;
function vo() {
  return new RegExp(`${It.source}([^】]{1,60})】`, "g");
}
function Ut(i) {
  const l = i.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:${It.source}|${po.source})${l}】`, "g");
}
function Lt(i) {
  const l = [];
  for (const c of String(i || "").matchAll(vo())) l.push(c[1].trim());
  return [...new Set(l)];
}
const go = [
  [/^(投标)?(总)?报价(总额)?(（小写）|小写)?$|^报价金额$/, () => s.t("投标总报价")],
  [/大写/, () => s.t("投标总报价（大写）")],
  [/^(总)?工期(日历天|天数)?$|^工期或服务期$|^服务期(限)?$/, () => s.t("工期")],
  [/^质保(期)?(年限)?$|^保修期$/, () => s.t("质保年限")],
  [/采购人|招标人/, () => s.t("采购人全称")],
  [/授权代表.*身份证/, () => s.t("授权代表身份证号")],
  [/授权代表.*姓名|^授权代表$/, () => s.t("授权代表姓名")],
  [/项目经理/, () => s.t("项目经理姓名及职称证书")],
  [/技术负责人/, () => s.t("技术负责人姓名")],
  [/软著|高企/, () => s.t("软著 / 高企证书")],
  [/体系认证|ISO|CMMI/i, () => s.t("体系认证（含证书号）")],
  [/行业资质|资质及等级|资质等级/, () => s.t("行业资质及等级")]
];
function fo(i) {
  const l = String(i || "").trim();
  return go.find(([c]) => c.test(l))?.[1]() || l;
}
const bo = {
  key: 0,
  class: "bw-panel bw-gaps"
}, wo = { class: "bw-panel__head" }, yo = { class: "bw-muted" }, ko = ["title"], ho = ["disabled"], No = { class: "bw-panel__body" }, Vo = { class: "bw-table" }, Eo = {
  key: 0,
  class: "bw-muted"
}, So = {
  key: 1,
  class: "bw-gap__ctx"
}, _o = ["onUpdate:modelValue", "placeholder"], $o = {
  key: 0,
  class: "bw-muted bw-gap__eg"
}, Bo = { class: "bw-muted" }, Co = /* @__PURE__ */ e.defineComponent({
  __name: "BwGapForm",
  props: {
    sections: {},
    busy: { type: Boolean },
    remember: { type: Boolean }
  },
  emits: ["apply", "update:remember"],
  setup(i, { emit: l }) {
    const c = i, d = l, a = e.reactive({}), g = e.computed({
      get: () => c.remember !== !1,
      set: (f) => d("update:remember", f)
    }), T = [
      [/总报价|投标报价|报价总|合同金额/, () => s.t("286.50 万元")],
      [/大写/, () => s.t("贰佰捌拾陆万伍仟元整")],
      [/单价/, () => s.t("12,800 元")],
      [/合价|小计|合计/, () => s.t("128,000 元")],
      [/工期|服务期|日历天/, () => s.t("125 日历天")],
      [/质保|保修/, () => s.t("3 年")],
      [/比例/, () => s.t("80%")],
      [/人数|人员数量/, () => s.t("12 人")],
      [/分钟/, () => s.t("15 分钟")],
      [/小时/, () => s.t("4 小时")],
      [/身份证/, () => s.t("110108198603121234")],
      [/职称|证书编号|资格/, () => s.t("高级工程师 / 证书编号 0319004201800321")],
      [/体系认证/, () => s.t("ISO9001:2015（证书号 00123Q30456R0M）")],
      [/资质/, () => s.t("信息系统集成及服务资质二级")],
      [/姓名/, () => s.t("张某某")],
      [/采购人|招标人/, () => s.t("某某市大数据管理局")],
      [/项目名称/, () => s.t("智慧园区平台建设项目")],
      [/完成时间|签订时间|日期/, () => s.t("2024 年 11 月")],
      [/条款号|章节/, () => s.t("第三章 3.2 条")]
    ];
    function h(f) {
      return T.find(([b]) => b.test(f))?.[1]();
    }
    const k = e.computed(() => {
      const f = /* @__PURE__ */ new Map();
      for (const b of c.sections) {
        const w = String(b.content || "");
        for (const E of b.placeholders || []) {
          const m = String(E || "").trim();
          if (!m) continue;
          const N = fo(m), y = f.get(N) || { label: N, raw: [], count: 0, sections: [], example: h(N) };
          if (y.count += 1, y.raw.includes(m) || y.raw.push(m), y.sections.includes(b.title) || y.sections.push(b.title), !y.context && w) {
            const j = Ut(m).exec(w);
            if (j) {
              const p = j.index;
              y.context = {
                before: w.slice(Math.max(0, p - 34), p).replace(/\s+/g, " "),
                after: w.slice(p + j[0].length, p + j[0].length + 34).replace(/\s+/g, " ")
              };
            }
          }
          f.set(N, y);
        }
      }
      return [...f.values()].sort((b, w) => w.count - b.count || b.label.localeCompare(w.label, "zh-CN"));
    }), V = e.computed(() => k.value.filter((f) => String(a[f.label] || "").trim()).length);
    e.watch(k, (f) => {
      const b = new Set(f.map((w) => w.label));
      for (const w of Object.keys(a)) b.has(w) || delete a[w];
    });
    function $() {
      const f = {};
      for (const b of k.value) {
        const w = String(a[b.label] || "").trim();
        if (w)
          for (const E of b.raw) f[E] = w;
      }
      Object.keys(f).length && d("apply", f, g.value);
    }
    return (f, b) => k.value.length ? (e.openBlock(), e.createElementBlock("section", bo, [
      e.createElementVNode("header", wo, [
        e.createElementVNode("strong", null, [
          b[1] || (b[1] = e.createElementVNode(
            "i",
            { class: "ri-edit-box-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(f.$t("需要你填写的信息（{n} 项）", { n: k.value.length })),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode(
          "span",
          yo,
          e.toDisplayString(f.$t("正文里这些地方 AI 没有依据，不能编 —— 填完点「回填到正文」，占位会被替换掉。")),
          1
          /* TEXT */
        ),
        b[2] || (b[2] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("button", {
          type: "button",
          class: e.normalizeClass(["bw-chip", { on: g.value }]),
          title: f.$t("与页面顶部「我手填的信息」是同一个开关"),
          onClick: b[0] || (b[0] = (w) => g.value = !g.value)
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(g.value ? "ri-toggle-fill" : "ri-toggle-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            " " + e.toDisplayString(g.value ? f.$t("存入知识图谱（以后自动带出）") : f.$t("仅本次有效（不进知识图谱）")),
            1
            /* TEXT */
          )
        ], 10, ko),
        e.createElementVNode("button", {
          type: "button",
          class: "bw-btn sm primary",
          disabled: !V.value || i.busy,
          onClick: $
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(i.busy ? "ri-loader-4-line bw-spin" : "ri-check-double-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            " " + e.toDisplayString(f.$t("回填到正文（{n} 项）", { n: V.value })),
            1
            /* TEXT */
          )
        ], 8, ho)
      ]),
      e.createElementVNode("div", No, [
        e.createElementVNode("table", Vo, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(f.$t("需要填的信息")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(f.$t("你的填写")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(f.$t("出现位置")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(k.value, (w) => (e.openBlock(), e.createElementBlock("tr", {
                key: w.label
              }, [
                e.createElementVNode("td", null, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(w.label),
                    1
                    /* TEXT */
                  ),
                  w.count > 1 ? (e.openBlock(), e.createElementBlock(
                    "span",
                    Eo,
                    e.toDisplayString(f.$t("（{n} 处）", { n: w.count })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  e.createCommentVNode(" 只给一个字段名（「单价」「比例」「体系认证」）用户不知道填什么，把正文原句摆出来 "),
                  w.context ? (e.openBlock(), e.createElementBlock("div", So, [
                    e.createTextVNode(
                      " …" + e.toDisplayString(w.context.before),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "mark",
                      null,
                      e.toDisplayString(f.$t("【{p0}】", { p0: w.label })),
                      1
                      /* TEXT */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(w.context.after) + "… ",
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("td", null, [
                  e.withDirectives(e.createElementVNode("input", {
                    "onUpdate:modelValue": (E) => a[w.label] = E,
                    type: "text",
                    placeholder: w.example || f.$t("按招标文件或公司实际情况填写"),
                    onKeyup: e.withKeys($, ["enter"])
                  }, null, 40, _o), [
                    [e.vModelText, a[w.label]]
                  ]),
                  w.example ? (e.openBlock(), e.createElementBlock(
                    "div",
                    $o,
                    e.toDisplayString(f.$t("例：{e}", { e: w.example })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("td", Bo, [
                  e.createTextVNode(
                    e.toDisplayString(w.sections.slice(0, 2).join(f.$t("、"))),
                    1
                    /* TEXT */
                  ),
                  w.sections.length > 2 ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode("…")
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
      ])
    ])) : e.createCommentVNode("v-if", !0);
  }
}), Do = (i, l) => {
  const c = i.__vccOpts || i;
  for (const [d, a] of l)
    c[d] = a;
  return c;
}, zt = /* @__PURE__ */ Do(Co, [["__scopeId", "data-v-205a9d12"]]), pe = "__custom__", To = [
  ["中国政府采购网", "http://www.ccgp.gov.cn/"],
  ["全国公共资源交易平台", "http://www.ggzy.gov.cn/"],
  ["中国招标投标公共服务平台", "https://www.cebpubservice.com/"]
], jo = [
  ["中央国家机关政府采购中心", "https://www.zycg.gov.cn/"],
  ["中直机关采购中心", "https://www.zzcg.gov.cn/"],
  ["国家税务总局集中采购中心", "https://swcg.chinatax.gov.cn/"],
  ["海关总署采购中心", "http://hgcg.customs.gov.cn/"],
  ["中国人民银行集中采购中心", "https://jzcg.pbc.gov.cn/"]
], Ao = [
  ["北京", "http://www.ccgp-beijing.gov.cn/", "http://ggzyfw.beijing.gov.cn/"],
  ["天津", "http://www.ccgp-tianjin.gov.cn/", "http://ggzy.zwfwb.tj.gov.cn/"],
  ["河北", "http://www.ccgp-hebei.gov.cn/", "https://szj.hebei.gov.cn/hbggfwpt/"],
  ["山西", "http://www.ccgp-shanxi.gov.cn/", "http://prec.sxzwfw.gov.cn/"],
  ["内蒙古", "http://www.ccgp-neimenggu.gov.cn/", "http://ggzyjy.nmg.gov.cn/"],
  ["辽宁", "http://www.ccgp-liaoning.gov.cn/", "http://www.lnggzy.gov.cn/"],
  ["吉林", "http://www.ccgp-jilin.gov.cn/", "http://www.jl.gov.cn/ggzy/"],
  ["黑龙江", "http://www.ccgp-heilongj.gov.cn/", "https://ggzyjyw.hlj.gov.cn/"],
  ["上海", "http://www.ccgp-shanghai.gov.cn/", "http://www.shggzy.com/"],
  ["江苏", "http://www.ccgp-jiangsu.gov.cn/", "http://jsggzy.jszwfw.gov.cn/"],
  ["浙江", "http://www.ccgp-zhejiang.gov.cn/", "https://ggzy.zj.gov.cn/"],
  ["安徽", "http://www.ccgp-anhui.gov.cn/", "http://ggzy.ah.gov.cn/"],
  ["福建", "http://www.ccgp-fujian.gov.cn/", "https://ggzyfw.fujian.gov.cn/"],
  ["江西", "https://ccgp-jiangxi.gov.cn/", "https://www.jxsggzy.cn/"],
  ["山东", "http://www.ccgp-shandong.gov.cn/", "https://ggzyjy.shandong.gov.cn/"],
  ["河南", "http://www.ccgp-henan.gov.cn/", "http://ggzy.fgw.henan.gov.cn/"],
  ["湖北", "http://www.ccgp-hubei.gov.cn/", "http://www.hbggzyfwpt.cn/"],
  ["湖南", "http://www.ccgp-hunan.gov.cn/", "http://www.hnsggzy.com/"],
  ["广东", "https://www.ccgp-guangdong.gov.cn/", "https://ygp.gdzwfw.gov.cn/"],
  ["广西", "http://www.ccgp-guangxi.gov.cn/", "http://ggzy.jgswj.gxzf.gov.cn/gxggzy/"],
  ["海南", "https://ccgp-hainan.gov.cn/", "https://ggzy.hainan.gov.cn/"],
  ["重庆", "http://www.ccgp-chongqing.gov.cn/", "http://www.cqggzy.com/"],
  ["四川", "http://www.ccgp-sichuan.gov.cn/", "http://ggzyjy.sc.gov.cn/"],
  ["贵州", "http://www.ccgp-guizhou.gov.cn/", "http://ggzy.guizhou.gov.cn/"],
  ["云南", "http://www.ccgp-yunnan.gov.cn/", "https://ggzy.yn.gov.cn/"],
  ["西藏", "http://www.ccgp-xizang.gov.cn/", "http://ggzy.xizang.gov.cn/"],
  ["陕西", "http://www.ccgp-shaanxi.gov.cn/", "http://www.sxggzyjy.cn/"],
  ["甘肃", "http://www.ccgp-gansu.gov.cn/", "https://ggzyjy.gansu.gov.cn/"],
  ["青海", "http://www.ccgp-qinghai.gov.cn/", "http://www.qhggzyjy.gov.cn/ggzy/"],
  ["宁夏", "http://www.ccgp-ningxia.gov.cn/", "https://ggzyjy.fzggw.nx.gov.cn/"],
  ["新疆", "http://www.ccgp-xinjiang.gov.cn/", "https://ggzy.xinjiang.gov.cn/"],
  ["新疆生产建设兵团", "http://ccgp-bingtuan.gov.cn/", "http://ggzy.xjbt.gov.cn/"]
], Lo = [
  ["深圳", "http://ccgp-shenzhen.gov.cn/"],
  ["大连", "http://www.ccgp-dalian.gov.cn/"],
  ["青岛", "http://www.ccgp-qingdao.gov.cn/qdsite/"],
  ["宁波", "https://www.ccgp-ningbo.gov.cn/"],
  ["厦门", "http://ccgp-xiamen.gov.cn/"]
];
function Mt() {
  const i = (c) => s.t("{region}政府采购网", { region: c }), l = (c) => s.t("{region}公共资源交易平台", { region: c });
  return [
    { id: "national", label: s.t("全国平台"), sites: To.map(([c, d]) => ({ group: "national", name: c, url: d })) },
    { id: "central", label: s.t("中央单位采购"), sites: jo.map(([c, d]) => ({ group: "central", name: c, url: d })) },
    ...Ao.map(([c, d, a]) => ({
      id: c,
      label: c,
      sites: [
        { group: c, name: i(c), url: d },
        { group: c, name: l(c), url: a }
      ]
    })),
    {
      id: "cities",
      label: s.t("计划单列市"),
      sites: Lo.map(([c, d]) => ({ group: "cities", name: i(c), url: d }))
    }
  ];
}
function zo() {
  return Mt().flatMap((i) => i.sites);
}
function $e(i) {
  const l = String(i || "").trim();
  if (!l) return "";
  try {
    return new URL(/^https?:\/\//i.test(l) ? l : `https://${l}`).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}
function Se(i) {
  const l = $e(i);
  return l && zo().find((c) => $e(c.url) === l) || null;
}
function xo(i) {
  const l = String(i || "").trim();
  if (!l) return "";
  const c = /^https?:\/\//i.test(l) ? l : `https://${l}`;
  try {
    const d = new URL(c);
    return d.hostname.includes(".") ? d.toString() : "";
  } catch {
    return "";
  }
}
const Io = { class: "bw-workbench" }, Uo = { class: "bw-hero" }, Mo = { class: "bw-hero__copy" }, Ko = { class: "bw-hero__eyebrow" }, Ro = { class: "bw-hero__sub" }, Oo = ["aria-label"], Fo = { class: "bw-setup__row" }, Po = { class: "bw-setup__label" }, qo = { class: "bw-setup__ctrl" }, Wo = ["value", "disabled"], Go = ["value"], Ho = ["disabled"], Jo = ["disabled"], Zo = ["aria-expanded"], Xo = ["aria-label"], Yo = { class: "bw-setup__row" }, Qo = { class: "bw-setup__label" }, el = { class: "bw-setup__ctrl" }, tl = ["title"], nl = { class: "bw-path__text" }, ol = ["disabled"], ll = ["disabled"], al = ["disabled"], sl = { class: "bw-setup__hint" }, rl = { class: "bw-setup__row" }, il = { class: "bw-setup__label" }, cl = { class: "bw-setup__ctrl" }, dl = ["aria-checked", "title"], ul = { class: "bw-setup__hint" }, ml = {
  key: 0,
  class: "bw-setup__meta"
}, pl = {
  key: 0,
  class: "bw-note warn"
}, vl = {
  key: 1,
  class: "bw-steps"
}, gl = {
  key: 0,
  class: "bw-chip static ok"
}, fl = { class: "bw-form" }, bl = { class: "bw-field wide" }, wl = { class: "bw-field__head" }, yl = { class: "bw-inline" }, kl = ["value"], hl = { value: "" }, Nl = ["label"], Vl = ["value"], El = ["label"], Sl = ["value"], _l = ["disabled", "title"], $l = {
  key: 0,
  class: "bw-field wide"
}, Bl = { class: "bw-field wide" }, Cl = { class: "bw-field__head" }, Dl = {
  key: 0,
  class: "bw-muted"
}, Tl = { class: "bw-inline" }, jl = ["placeholder"], Al = ["disabled"], Ll = { class: "bw-alt-entry" }, zl = { class: "bw-muted" }, xl = ["disabled"], Il = ["disabled"], Ul = {
  key: 0,
  class: "bw-searchlog"
}, Ml = { class: "bw-searchlog__head" }, Kl = ["disabled"], Rl = ["aria-label"], Ol = {
  key: 1,
  class: "bw-hitbox"
}, Fl = { class: "bw-hitbox__head" }, Pl = { class: "bw-hitbox__title" }, ql = { key: 0 }, Wl = { key: 1 }, Gl = { class: "bw-hitbox__stat ok" }, Hl = { class: "bw-hitbox__stat" }, Jl = ["title"], Zl = ["title"], Xl = { class: "bw-hitbox__tools" }, Yl = { class: "bw-check" }, Ql = ["aria-label"], ea = ["onClick"], ta = ["checked", "aria-label", "onChange"], na = { class: "bw-hit__main" }, oa = { class: "bw-hit__title" }, la = { class: "bw-hit__no" }, aa = { class: "bw-hit__meta" }, sa = { class: "bw-hit__src" }, ra = { key: 0 }, ia = {
  key: 1,
  class: "bw-tag ok"
}, ca = {
  key: 2,
  class: "bw-tag"
}, da = {
  key: 3,
  class: "bw-tag"
}, ua = ["title"], ma = {
  key: 5,
  class: "bw-tag brand"
}, pa = {
  key: 0,
  class: "bw-hit__snippet"
}, va = { class: "bw-hit__actions" }, ga = ["title", "onClick"], fa = ["disabled", "title"], ba = ["disabled", "onClick"], wa = {
  key: 0,
  class: "bw-note"
}, ya = ["aria-label"], ka = ["disabled", "aria-label"], ha = {
  key: 0,
  class: "bw-pager__gap"
}, Na = ["aria-current", "onClick"], Va = ["disabled", "aria-label"], Ea = { class: "bw-pager__info" }, Sa = {
  key: 2,
  class: "bw-note warn"
}, _a = { class: "bw-field wide" }, $a = ["placeholder"], Ba = {
  key: 0,
  class: "bw-note warn"
}, Ca = {
  key: 1,
  class: "bw-note warn"
}, Da = ["disabled"], Ta = {
  key: 2,
  class: "bw-panel"
}, ja = { class: "bw-panel__head" }, Aa = ["href"], La = { class: "bw-panel__body" }, za = { class: "bw-form" }, xa = { class: "bw-field" }, Ia = { class: "bw-field" }, Ua = { class: "bw-field" }, Ma = { class: "bw-field" }, Ka = { class: "bw-field" }, Ra = { class: "bw-field" }, Oa = { class: "bw-field" }, Fa = { class: "bw-field" }, Pa = {
  key: 3,
  class: "bw-panel"
}, qa = { class: "bw-panel__head" }, Wa = { class: "bw-panel__body" }, Ga = { class: "bw-muted" }, Ha = ["href"], Ja = { class: "bw-note" }, Za = {
  key: 4,
  class: "bw-panel"
}, Xa = { class: "bw-panel__head" }, Ya = { class: "bw-panel__body" }, Qa = { class: "bw-table" }, es = { class: "num" }, ts = ["onUpdate:modelValue"], ns = ["value"], os = ["onUpdate:modelValue"], ls = { class: "num" }, as = { class: "num" }, ss = ["onClick"], rs = {
  key: 0,
  class: "bw-note info"
}, is = {
  key: 1,
  class: "bw-note warn"
}, cs = { class: "bw-form" }, ds = { class: "bw-field" }, us = {
  key: 0,
  class: "bw-field__tag"
}, ms = ["placeholder"], ps = { class: "bw-field" }, vs = { class: "bw-inline" }, gs = ["placeholder"], fs = ["disabled", "title"], bs = { class: "bw-field" }, ws = { value: "zh-CN" }, ys = { class: "bw-field wide" }, ks = { class: "bw-field__head" }, hs = {
  key: 0,
  class: "bw-muted"
}, Ns = {
  key: 1,
  class: "bw-muted"
}, Vs = ["disabled"], Es = ["placeholder"], Ss = {
  key: 2,
  class: "bw-note warn"
}, _s = { class: "bw-chips" }, $s = ["disabled", "onClick"], Bs = { class: "bw-note" }, Cs = { class: "bw-hero__actions" }, Ds = ["disabled"], Ts = {
  key: 0,
  class: "bw-chip static ok"
}, js = { class: "bw-hero__actions" }, As = ["disabled"], Ls = ["disabled"], zs = ["disabled"], xs = { class: "bw-note" }, Is = {
  key: 0,
  class: "bw-panel"
}, Us = { class: "bw-panel__head" }, Ms = { class: "bw-panel__body" }, Ks = { class: "bw-table" }, Rs = { class: "bw-muted" }, Os = { class: "num" }, Fs = ["disabled", "onClick"], Ps = {
  key: 1,
  class: "bw-note info"
}, qs = {
  key: 2,
  class: "bw-panel"
}, Ws = { class: "bw-panel__head" }, Gs = ["disabled"], Hs = { class: "bw-panel__body" }, Js = { class: "bw-sections" }, Zs = { class: "bw-section__head" }, Xs = ["onUpdate:modelValue"], Ys = { value: 1 }, Qs = { value: 2 }, er = { value: 3 }, tr = ["onUpdate:modelValue"], nr = { class: "bw-chip static" }, or = ["onUpdate:modelValue"], lr = ["disabled", "onClick"], ar = ["disabled", "onClick"], sr = ["onClick"], rr = {
  key: 0,
  class: "bw-section__body"
}, ir = { class: "bw-note" }, cr = { class: "bw-hero__actions" }, dr = ["disabled"], ur = ["disabled", "title"], mr = {
  key: 0,
  class: "bw-panel"
}, pr = { class: "bw-panel__head" }, vr = { class: "bw-panel__body" }, gr = { class: "bw-table" }, fr = { class: "num" }, br = ["onUpdate:modelValue", "onChange"], wr = { class: "num bw-muted" }, yr = {
  key: 1,
  class: "bw-note"
}, kr = ["disabled"], hr = {
  key: 2,
  class: "bw-panel"
}, Nr = { class: "bw-panel__head" }, Vr = {
  key: 0,
  class: "bw-chip static bad"
}, Er = {
  key: 1,
  class: "bw-chip static warn"
}, Sr = { class: "bw-panel__body" }, _r = { class: "bw-table" }, $r = { class: "num" }, Br = ["onUpdate:modelValue"], Cr = { value: "met" }, Dr = { value: "unmet" }, Tr = { value: "unknown" }, jr = { class: "bw-muted" }, Ar = { class: "bw-note" }, Lr = {
  key: 3,
  class: "bw-panel"
}, zr = { class: "bw-panel__head" }, xr = { class: "bw-panel__body" }, Ir = { class: "bw-muted" }, Ur = { class: "bw-chip static" }, Mr = {
  key: 0,
  class: "bw-chip static warn"
}, Kr = { class: "bw-hero__actions" }, Rr = ["disabled"], Or = ["disabled"], Fr = {
  key: 0,
  class: "bw-muted"
}, Pr = {
  key: 0,
  class: "bw-note warn"
}, qr = { class: "bw-sections" }, Wr = { class: "bw-section__head" }, Gr = {
  key: 0,
  class: "bw-muted"
}, Hr = {
  key: 1,
  class: "bw-chip static"
}, Jr = ["disabled", "onClick"], Zr = ["onClick"], Xr = {
  key: 0,
  class: "bw-note bad",
  style: { padding: "0 10px 8px" }
}, Yr = {
  key: 1,
  class: "bw-section__body"
}, Qr = {
  key: 0,
  class: "bw-note"
}, ei = { class: "bw-field" }, ti = ["onUpdate:modelValue", "placeholder"], ni = ["onUpdate:modelValue", "placeholder", "onChange"], oi = {
  key: 1,
  class: "bw-chips"
}, li = { class: "bw-hero__actions" }, ai = ["disabled"], si = ["disabled"], ri = ["disabled", "title"], ii = {
  key: 0,
  class: "bw-panel"
}, ci = { class: "bw-panel__head" }, di = {
  key: 0,
  class: "bw-muted"
}, ui = { class: "bw-panel__body" }, mi = { class: "bw-table" }, pi = { class: "num" }, vi = { class: "bw-muted" }, gi = { class: "num" }, fi = ["onClick"], bi = ["title", "onClick"], wi = ["onClick"], yi = {
  key: 1,
  class: "bw-panel"
}, ki = { class: "bw-panel__head" }, hi = { class: "bw-panel__body" }, Ni = { class: "bw-table" }, Vi = { class: "bw-mono" }, Ei = { class: "num" }, Si = { class: "num bw-muted" }, _i = { class: "num" }, $i = ["onClick"], Bi = ["onClick"], te = 5, Ci = /* @__PURE__ */ e.defineComponent({
  __name: "BidWriterWorkbenchView",
  setup(i) {
    const l = Zn(), c = Ye.useRouter(), d = Ce.useNotificationStore(), a = l.project, g = e.computed(() => l.isRunning()), T = eo(), h = ["qualification", "scoring", "deliverable", "technical", "commercial", "format"], k = e.ref(""), V = e.ref([]), $ = e.ref(""), f = e.ref(""), b = e.ref([]), w = e.ref(""), E = e.ref(""), m = e.ref(!1), N = Mt(), y = e.ref(!1), j = e.ref(""), p = e.computed(() => {
      const n = a.value?.targetSite || "";
      return y.value ? pe : n ? Se(n)?.url || pe : "";
    });
    function v(n) {
      const t = a.value;
      if (!t) return;
      const o = n.target.value;
      if (o === pe) {
        y.value = !0, j.value = t.targetSite && !Se(t.targetSite) ? t.targetSite : "";
        return;
      }
      y.value = !1, t.targetSite = o, l.save();
    }
    function C() {
      const n = a.value;
      if (!n) return;
      const t = j.value.trim();
      if (!t) {
        n.targetSite = "", l.save();
        return;
      }
      const o = xo(t);
      if (!o) {
        d.error(s.t("这不像一个网址，请填完整，例如 https://zfcg.example.gov.cn"));
        return;
      }
      const r = Se(o);
      n.targetSite = r ? r.url : o, j.value = r ? "" : o, y.value = !r, l.save();
    }
    function x() {
      const n = a.value?.targetSite;
      n && Ze(n, `bid-writer-${$e(n) || "site"}`);
    }
    function ge() {
      y.value = !!(a.value?.targetSite && !Se(a.value.targetSite)), j.value = y.value ? String(a.value?.targetSite || "") : "";
    }
    const oe = e.ref([]), De = e.ref(""), Te = e.ref([]), le = e.reactive(/* @__PURE__ */ new Set()), je = e.reactive({}), fe = e.ref(!1), Ae = e.ref(""), be = e.ref(!1), ae = e.ref(!1), se = e.ref(!1), we = e.ref(!1);
    let P = null;
    const q = e.computed(() => a.value?.rememberGaps !== !1);
    function Le(n) {
      const t = a.value;
      t && (t.rememberGaps = n, l.save());
    }
    const H = e.ref(!1), J = e.ref(!1), M = e.ref(!1);
    let K = null, ze = !1, xe = null;
    const Z = e.computed(() => a.value?.notice?.requirements || []), Kt = e.computed(() => {
      const n = a.value, t = He(n?.notice?.title);
      return !!(n && t && n.name === t);
    }), tt = e.computed(() => {
      const n = a.value?.notice;
      return !n || !(n.requirements?.length || n.buyer || n.bidDeadline) ? "" : [
        n.title || "",
        n.buyer ? s.t("采购人 {v}", { v: n.buyer }) : "",
        n.projectCode ? s.t("编号 {v}", { v: n.projectCode }) : "",
        n.bidDeadline ? s.t("截止 {v}", { v: n.bidDeadline }) : "",
        s.t("{n} 条要求", { n: n.requirements?.length || 0 })
      ].filter(Boolean).join(" · ");
    }), Rt = e.computed(() => {
      const n = a.value?.notice;
      if (!n) return !1;
      const t = /(提供|发送|查询|缴纳|上传|购买|获取|递交|参加)/.test(n.buyer || ""), o = !!n.budget && !/(元|万|亿)/.test(n.budget || ""), r = !!n.bidDeadline && !/\d{4}\s*[年\-/.]|\d{1,2}\s*[:：时]/.test(n.bidDeadline || "");
      return t || o || r;
    }), Ot = e.computed(() => {
      const n = a.value?.notice;
      return !!(n && (n.buyer || n.projectCode || n.budget || n.bidDeadline || n.text));
    }), Ft = e.computed(() => h.map((n) => ({ key: n, label: jt(n), count: Z.value.filter((t) => t.kind === n).length })).filter((n) => n.count > 0)), re = e.computed(() => (a.value?.company || []).filter((n) => n.from === "manual" && String(n.value || "").trim()).length), Ie = e.computed(() => (a.value?.company || []).filter((n) => !String(n.value || "").trim()).length), nt = e.computed(() => (a.value?.qualifications || []).filter((n) => n.verdict === "unmet").length), ot = e.computed(() => (a.value?.qualifications || []).filter((n) => n.verdict === "unknown").length), Ue = e.computed(() => (a.value?.sections || []).filter((n) => String(n.content || "").trim()).length), lt = e.computed(() => (a.value?.sections || []).reduce((n, t) => n + (t.placeholders?.length || 0), 0)), Me = e.computed(() => !!a.value?.sections.length && l.llmReady.value), at = e.computed(() => Ue.value > 0), ye = e.computed(() => (a.value?.compliance || []).some((n) => n.level === "blocker"));
    function Pt(n) {
      return String(n || "").split(/[\\/]/).pop() || n;
    }
    const I = e.ref(!1), Ke = e.ref(null);
    function st(n) {
      I.value && Ke.value && !Ke.value.contains(n.target) && (I.value = !1);
    }
    function rt(n) {
      n.key === "Escape" && I.value && (I.value = !1);
    }
    document.addEventListener("mousedown", st), document.addEventListener("keydown", rt);
    const qt = e.computed(() => !!(l.docRoot.value && l.defaultDocRoot.value && l.docRoot.value !== l.defaultDocRoot.value)), Wt = e.computed(() => {
      const n = a.value?.exports?.[0]?.path;
      return n || "";
    }), Re = e.computed(() => {
      const n = l.knowledge.value;
      return l.defaultBidder.value ? "" : n.docCount ? n.builtCount ? n.factCount ? n.nearestName ? s.t("知识库里有{label}「{value}」，但没有公司全称。投标人必须写营业执照上的名称，到知识库补一条「公司名称」即可自动带出。", {
        label: n.nearestName.label,
        value: n.nearestName.value
      }) : s.t("知识库里有 {n} 条事实，但没认出公司名称：到知识库把「公司名称」这条补上即可自动带出。", { n: n.factCount }) : s.t("知识库图谱已形成但没抽出公司事实：确认导入的资料里有「公司名称 / 统一社会信用代码」这类标签，或到知识库手工补一条。") : s.t("知识库里有 {n} 份文档，但都还没形成知识图谱 —— 形成之后才能抽出公司事实。", { n: n.docCount }) : s.t("知识库里还没有文档：把营业执照、资质证书、公司简介导进去并「形成知识图谱」，投标人、信用代码、资质业绩就能自动带出来。");
    });
    let ke = !1;
    e.onMounted(async () => {
      try {
        if (await l.load(), ke) return;
        k.value = String(a.value?.notice?.text || ""), ge(), Pe(), V.value = a.value?.notice?.warnings || [], M.value = !!String(a.value?.goal || "").trim();
      } catch (n) {
        ke || d.error(_(n));
      }
      ke || (xe = Xn((n) => {
        if (m.value && n.stage === "fetch" && n.projectId === a.value?.id) {
          n.message && (U.value = [...U.value, n.message].slice(-400));
          const t = n.hits;
          Array.isArray(t) && (b.value = t, Fe());
        }
        l.live.value = { message: n.message, done: n.done, total: n.total }, n.done >= n.total && window.setTimeout(() => {
          l.isRunning() || (l.live.value = null);
        }, 800);
      }));
    }), e.onBeforeUnmount(() => {
      ke = !0, document.removeEventListener("mousedown", st), document.removeEventListener("keydown", rt), K && (window.clearTimeout(K), K = null), P && (window.clearTimeout(P), P = null);
      try {
        xe?.(), xe = null;
      } catch {
      }
      l.saveNow().catch((n) => d.error(_(n)));
    });
    async function Gt() {
      try {
        const n = await l.pickDocRoot();
        n.error ? d.error(_(n.error, s.t("保存失败"))) : n.ok && d.success(s.t("以后导出的标书会放到：{p}", { p: l.docRoot.value }));
      } catch (n) {
        d.error(_(n));
      }
    }
    async function Ht() {
      try {
        await l.resetDocRoot(), d.success(s.t("已恢复默认存放位置"));
      } catch (n) {
        d.error(_(n));
      }
    }
    async function Jt() {
      const n = a.value;
      if (n) {
        be.value = !0;
        try {
          const t = await l.refreshKnowledge();
          t.companyName ? (n.bidder = t.companyName, l.save(), d.success(s.t("已带出：{name}", { name: t.companyName }))) : d.warn(Re.value || s.t("知识库里没有认出公司名称"));
        } catch (t) {
          d.error(_(t));
        } finally {
          be.value = !1;
        }
      }
    }
    function Zt(n) {
      l.switchProject(n.target.value), M.value = !!String(a.value?.goal || "").trim(), J.value = !1, k.value = String(a.value?.notice?.text || ""), V.value = a.value?.notice?.warnings || [], oe.value = [], R.value = "", he.value = !1, E.value = "", ge(), Pe();
    }
    function Xt() {
      const n = a.value?.targetSite || "";
      l.createProject($t()), a.value && n && (a.value.targetSite = n, l.save()), ge(), M.value = !1, J.value = !1, k.value = "", V.value = [], oe.value = [], b.value = [], R.value = "", he.value = !1, $.value = "", E.value = "";
    }
    function Yt() {
      const n = a.value;
      if (n && window.confirm(s.t("删除「{name}」？已导出的文件不会被删除。", { name: n.name }))) {
        l.removeProject(n.id);
        try {
          localStorage.removeItem(Oe(n.id));
        } catch {
        }
        k.value = String(a.value?.notice?.text || ""), ge(), Pe();
      }
    }
    function Qt(n) {
      const t = a.value;
      if (t) {
        if (t.strategies = t.strategies.includes(n) ? t.strategies.filter((o) => o !== n) : [...t.strategies, n], l.save(), K && window.clearTimeout(K), !t.strategies.length) {
          K = null;
          return;
        }
        K = window.setTimeout(() => {
          K = null, it(!1);
        }, 800);
      }
    }
    function en() {
      M.value = !!String(a.value?.goal || "").trim(), J.value = !1, l.save();
    }
    function tn(n, t) {
      const o = n.filter(Boolean);
      if (!o.length) return "";
      const r = o.slice(0, 3).join(s.t("、")), u = o.slice(3), A = u.length ? s.t("，同时确保{rest}。", { rest: u.join(s.t("、")) }) : s.t("。");
      return s.t("本项目以{head}作为主要取胜点参与{name}投标{tail}", { head: r, name: t || s.t("本项目"), tail: A });
    }
    async function it(n) {
      const t = a.value;
      if (!t || H.value) return;
      if (!t.strategies.length) {
        n && d.warn(s.t("先选一个侧重标签"));
        return;
      }
      if (!n && M.value) return;
      const o = tn(t.strategies, t.name);
      if (o && (t.goal = o, J.value = !0, l.save()), !l.llmReady.value) return;
      H.value = !0;
      const r = t.strategies.join("|");
      try {
        await l.saveNow().catch(() => {
        });
        const u = await B().goalDraft({ projectId: t.id, strategies: t.strategies });
        if (!u?.ok || !u.text) throw new Error(u?.error || s.t("目标没生成出来"));
        if (M.value || a.value?.id !== t.id || t.strategies.join("|") !== r) return;
        t.goal = String(u.text).trim(), J.value = !!u.fallback, M.value = !1, l.save();
      } catch (u) {
        o || d.error(_(u));
      } finally {
        H.value = !1;
      }
    }
    function nn() {
      const n = a.value;
      if (n) {
        if (!n.name.trim()) {
          d.error(s.t("先填项目名称"));
          return;
        }
        if (!n.goal.trim() && !n.strategies.length) {
          d.error(s.t("填一句投标目标，或至少选一个侧重 —— 这决定后面每一章怎么写"));
          return;
        }
        l.done("project", s.t("{name} · 投标人 {bidder}", { name: n.name, bidder: n.bidder || s.t("未填") }));
      }
    }
    async function on() {
      const n = a.value;
      if (!(!n || m.value)) {
        m.value = !0, E.value = "", U.value = [s.t("开始检索：{k}", { k: $.value.trim() || n.name })], b.value = [], f.value = $.value.trim(), ie.value = !1;
        try {
          const t = await B().noticeSearch({
            projectId: n.id,
            keywords: $.value.trim() || void 0,
            // 选了目标网站就只在这个站里搜（主进程拼 site: 限定，搜不到再退回全网并说明）
            site: $e(n.targetSite || "") || void 0
          });
          f.value = String(t?.keywords || ""), !$.value.trim() && t?.keywords && ($.value = String(t.keywords)), b.value = Array.isArray(t?.hits) ? t.hits : [], w.value = t?.via || "", b.value.length && Fe();
          const o = [...t?.warnings || []];
          !t?.ok && t?.error && o.unshift(_(t.error)), E.value = o.join(`
`);
        } catch (t) {
          b.value = [], E.value = _(t);
        } finally {
          m.value = !1, ce.value = !1;
        }
      }
    }
    const ct = e.computed(() => {
      const n = $.value.trim();
      return !n || /\s/.test(n) ? "" : /^https?:\/\//i.test(n) ? n : /^[\w-]+(\.[\w-]+)+\/\S+/.test(n) ? `http://${n}` : "";
    });
    async function dt() {
      const n = ct.value, t = a.value;
      if (!n || !t) {
        await on();
        return;
      }
      t.siteUrl = n, t.notice = { ...t.notice, url: n, title: void 0 }, $.value = "", l.save(), await gt();
    }
    const X = e.ref(!0), R = e.ref(""), he = e.ref(!1), W = e.computed(() => b.value), Y = e.computed(() => X.value ? W.value.filter((n) => n.status !== "closed" && n.status !== "result") : W.value), D = e.ref(0), Ne = e.computed(() => Math.max(1, Math.ceil(Y.value.length / te))), ln = e.computed(() => Y.value.slice(D.value * te, (D.value + 1) * te)), Oe = (n) => `bw-last-search:${n}`;
    function Fe() {
      const n = a.value?.id;
      if (n)
        try {
          localStorage.setItem(Oe(n), JSON.stringify({
            keywords: $.value.trim() || f.value,
            used: f.value,
            via: w.value,
            hits: b.value,
            at: Date.now()
          }));
        } catch {
        }
    }
    function Pe() {
      b.value = [], $.value = "", f.value = "", w.value = "", U.value = [];
      const n = a.value?.id;
      if (n)
        try {
          const t = JSON.parse(localStorage.getItem(Oe(n)) || "null");
          if (!t || !Array.isArray(t.hits)) return;
          b.value = t.hits, $.value = String(t.keywords || ""), f.value = String(t.used || t.keywords || ""), w.value = t.via || "", a.value?.siteUrl && pt(a.value.siteUrl);
        } catch {
        }
    }
    const U = e.ref([]), ie = e.ref(!1), ce = e.ref(!1);
    async function an() {
      const n = a.value;
      if (!(!n || !m.value || ce.value)) {
        ce.value = !0;
        try {
          await B().noticeSearch({ projectId: n.id, cancel: !0 });
        } catch {
        }
      }
    }
    const ut = e.ref(null);
    e.watch(() => U.value.length, () => {
      e.nextTick(() => {
        const n = ut.value;
        n && (n.scrollTop = n.scrollHeight);
      });
    });
    const sn = e.computed(() => {
      const n = Ne.value;
      if (n <= 7) return Array.from({ length: n }, (A, L) => L + 1);
      const t = D.value + 1, o = Math.max(2, Math.min(t - 1, n - 4)), r = Math.min(n - 1, Math.max(t + 1, 5)), u = Array.from({ length: r - o + 1 }, (A, L) => o + L);
      return [1, ...o > 2 ? [0] : [], ...u, ...r < n - 1 ? [0] : [], n];
    });
    e.watch([X, m], () => {
      (!m.value || D.value === 0) && (D.value = 0);
    }), e.watch(Ne, (n) => {
      D.value > n - 1 && (D.value = n - 1);
    });
    const de = e.computed(() => ({
      open: W.value.filter((n) => n.status === "open").length,
      unknown: W.value.filter((n) => !n.status || n.status === "unknown").length,
      done: W.value.filter((n) => n.status === "closed" || n.status === "result").length
    })), mt = e.computed(() => {
      const n = a.value;
      return !!(n && (n.siteUrl.trim() || k.value.trim() || Z.value.length || he.value));
    });
    function pt(n) {
      const t = a.value, o = W.value.find((Ge) => Ge.url === n), r = /(20\d{2})[-/.年](\d{1,2})[-/.月](\d{1,2})/.exec(String(t?.notice.bidDeadline || ""));
      if (!o || !r) return;
      const u = `${r[1]}-${r[2].padStart(2, "0")}-${r[3].padStart(2, "0")}`, A = /* @__PURE__ */ new Date(), L = `${A.getFullYear()}-${String(A.getMonth() + 1).padStart(2, "0")}-${String(A.getDate()).padStart(2, "0")}`;
      o.deadline = u, o.status !== "result" && (o.status = u < L ? "closed" : "open"), b.value = [...b.value], Fe();
    }
    const qe = e.ref("");
    async function rn(n) {
      const t = a.value;
      if (t) {
        R.value = n.url, t.siteUrl = n.url, t.notice = { ...t.notice, title: n.title, url: n.url }, l.save(), qe.value = n.url;
        try {
          await gt(), l.runtime.notice.state !== "failed" && k.value.trim().length >= 100 && await ft(), pt(n.url);
        } finally {
          qe.value = "";
        }
      }
    }
    function cn(n) {
      Ze(n, "bid-writer-preview");
    }
    function dn() {
      const n = a.value;
      n && (n.notice.text = k.value, l.save());
    }
    async function vt() {
      const n = a.value, t = n?.siteUrl?.trim() || n?.targetSite || "";
      if (!t) return;
      const o = (() => {
        try {
          return new URL(/^https?:/i.test(t) ? t : `https://${t}`).hostname;
        } catch {
          return "site";
        }
      })();
      await Ze(t, `bid-writer-${o}`) || d.error(s.t("内置浏览器不可用"));
    }
    async function gt() {
      const n = a.value;
      if (n) {
        l.start("notice");
        try {
          const t = await B().noticeFetch({ url: n.siteUrl, projectId: n.id });
          if (V.value = t?.warnings || [], !t?.ok) throw new Error(t?.error || s.t("抓取失败"));
          k.value = String(t.text || ""), n.notice = { ...n.notice, url: t.url, title: t.title, text: k.value, attachments: t.attachments || [] }, l.save(), l.runtime.notice.state = "todo", d.success(s.t("抓到 {n} 字正文，下一步点「抽取招标要点」", { n: k.value.length }));
        } catch (t) {
          l.fail("notice", t);
        }
      }
    }
    async function un() {
      const n = a.value;
      if (n) {
        l.start("notice");
        try {
          const t = await B().noticeImport();
          if (!t?.ok) {
            l.runtime.notice.state = "todo", t?.error && d.error(_(t.error));
            return;
          }
          k.value = String(t.text || ""), V.value = t.warnings || [], n.notice = { ...n.notice, title: t.title, text: k.value }, l.save(), l.runtime.notice.state = "todo";
        } catch (t) {
          l.fail("notice", t);
        }
      }
    }
    async function ft() {
      const n = a.value;
      if (n) {
        l.start("notice");
        try {
          const t = await B().noticeExtract({
            projectId: n.id,
            text: k.value,
            url: n.notice.url || n.siteUrl,
            title: n.notice.title,
            rulesOnly: !l.llmReady.value
          }), o = He(n.notice?.title);
          n.notice = { ...t, attachments: n.notice.attachments || t.attachments }, V.value = t.warnings || [];
          const r = He(t.title || n.notice.title);
          r && (!n.name.trim() || n.name === $t() || n.name === o) && (n.name = r), l.resetAfter("notice"), l.done("notice", s.t("{n} 条要求 · 截止 {t}", {
            n: t.requirements.length,
            t: t.bidDeadline || s.t("未抓到")
          })), l.save();
        } catch (t) {
          l.fail("notice", t);
        }
      }
    }
    function mn() {
      const n = a.value;
      n && (n.notice.requirements = [
        ...n.notice.requirements || [],
        { id: `manual_${Date.now().toString(36)}`, kind: "technical", text: "", source: { kind: "manual", label: s.t("手工添加") } }
      ], l.save());
    }
    function pn(n) {
      const t = a.value;
      t && (t.notice.requirements = (t.notice.requirements || []).filter((o) => o.id !== n), l.save());
    }
    function We(n) {
      const t = a.value;
      if (!t || !n?.ok) {
        n?.error && d.error(_(n.error));
        return;
      }
      t.template = n.template, t.sections = n.sections || [], l.resetAfter("template"), l.save(), d.success(n.warnings?.[0] || s.t("大纲已就绪"));
    }
    async function vn() {
      const n = a.value;
      if (n) {
        l.start("template");
        try {
          const t = await B().templateImport({ projectId: n.id });
          if (!t?.ok && !t?.error) {
            l.runtime.template.state = "todo";
            return;
          }
          We(t), t.ok ? l.done("template", s.t("模板：{name} · {n} 章", { name: t.template?.name || "", n: t.sections?.length || 0 })) : l.fail("template", t.error);
        } catch (t) {
          l.fail("template", t);
        }
      }
    }
    async function gn() {
      const n = a.value;
      if (n)
        try {
          const t = await B().templateSuggest({ projectId: n.id, query: n.name });
          oe.value = t?.candidates || [], De.value = t?.note || "";
        } catch (t) {
          d.error(_(t));
        }
    }
    async function fn(n) {
      const t = a.value;
      if (t) {
        l.start("template");
        try {
          const o = await B().templateAdopt({ projectId: t.id, kind: "knowledge", docId: n });
          We(o), o?.ok ? l.done("template", s.t("模板：{name} · {n} 章", { name: o.template?.name || "", n: o.sections?.length || 0 })) : l.fail("template", o?.error);
        } catch (o) {
          l.fail("template", o);
        }
      }
    }
    async function bn() {
      const n = a.value;
      if (n) {
        l.start("template");
        try {
          const t = await B().templateAdopt({ projectId: n.id, kind: "builtin" });
          We(t), l.done("template", s.t("内置标准大纲 · {n} 章", { n: t?.sections?.length || 0 }));
        } catch (t) {
          l.fail("template", t);
        }
      }
    }
    function wn() {
      const n = a.value;
      n?.sections.length && (l.done("template", s.t("{n} 章", { n: n.sections.length })), l.save());
    }
    function yn() {
      const n = a.value;
      n && (n.sections.push({
        id: `sec_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
        level: 1,
        title: s.t("新章节"),
        state: "todo"
      }), l.save());
    }
    function kn(n) {
      const t = a.value;
      t && (t.sections = t.sections.filter((o) => o.id !== n), l.save());
    }
    function bt(n, t) {
      const o = a.value;
      if (!o) return;
      const r = n + t;
      if (r < 0 || r >= o.sections.length) return;
      const u = [...o.sections];
      [u[n], u[r]] = [u[r], u[n]], o.sections = u, l.save();
    }
    function hn(n) {
      n.from = String(n.value || "").trim() ? "manual" : "missing", l.save();
    }
    function wt() {
      c.push("/knowledge");
    }
    async function yt(n = !1) {
      const t = a.value;
      if (t && !(n && !window.confirm(s.t("手填的 {n} 项会被知识库里的值覆盖，确定吗？", { n: re.value })))) {
        l.start("company");
        try {
          const o = await B().companyProfile({
            projectId: t.id,
            requirements: t.notice?.requirements || [],
            manual: n ? [] : (t.company || []).filter((u) => u.from === "manual")
          });
          t.company = o?.fields || [], t.qualifications = o?.qualifications || [], Te.value = o?.evidenceDocs || [], (o?.warnings || []).forEach((u) => d.warn(u)), l.save();
          const r = t.company.filter((u) => !String(u.value || "").trim()).length;
          l.done("company", r ? s.t("{n} 项资料还缺，先补上再往下写", { n: r }) : s.t("公司资料齐了 · {n} 条资格待核对", { n: t.qualifications.length }));
        } catch (o) {
          l.fail("company", o);
        }
      }
    }
    function Nn(n) {
      le.has(n) ? le.delete(n) : le.add(n);
    }
    function Vn(n) {
      n.edited = !0, n.state = String(n.content || "").trim() ? "done" : "todo", n.wordCount = kt(String(n.content || "")), n.placeholders = Lt(String(n.content || "")), l.save();
    }
    function kt(n) {
      const t = n.trim();
      if (!t) return 0;
      const o = (t.match(/[一-龥]/g) || []).length, r = (t.replace(/[一-龥]/g, " ").match(/[A-Za-z0-9][A-Za-z0-9'-]*/g) || []).length;
      return o + r;
    }
    async function ht(n) {
      const t = a.value, o = t?.sections.find((r) => r.id === n);
      if (!t || !o) return !1;
      o.state = "running", o.error = void 0, Ae.value = o.title;
      try {
        const r = await B().sectionCompose({ projectId: t.id, sectionId: n, instruction: je[n] || void 0 });
        if (!r?.ok) throw new Error(r?.error || s.t("生成失败"));
        return o.content = r.content, o.placeholders = r.placeholders || [], o.wordCount = r.wordCount, o.state = "done", o.edited = !1, o.updatedAt = Date.now(), l.save(), !0;
      } catch (r) {
        return o.state = "failed", o.error = _(r), l.save(), !1;
      }
    }
    async function En() {
      const n = a.value;
      if (!n) return;
      ze = !1, fe.value = !0, l.start("compose");
      let t = 0, o = 0;
      try {
        for (const u of n.sections) {
          if (ze) break;
          if (u.edited && String(u.content || "").trim() || String(u.content || "").trim() && u.state === "done") continue;
          await ht(u.id) ? t += 1 : o += 1;
        }
        o ? l.fail("compose", s.t("{ok} 章写好，{failed} 章失败（失败原因写在对应章节上）", { ok: t, failed: o })) : l.done("compose", s.t("{ok} 章写好，共 {total} 章", { ok: Ue.value, total: n.sections.length }));
        const r = new Set(n.sections.flatMap((u) => u.placeholders || [])).size;
        r && (d.warn(s.t("有 {n} 项信息需要你填写（报价、工期、证书编号这类 AI 不能编），已列在「需要你填写的信息」里。", { n: r })), ne("compose"));
      } finally {
        fe.value = !1, Ae.value = "", await l.saveNow();
      }
    }
    function Sn() {
      ze = !0;
    }
    async function Nt(n, t) {
      const o = a.value;
      if (!(!o || ae.value)) {
        ae.value = !0;
        try {
          let r = 0;
          for (const u of o.sections) {
            const A = String(u.content || "");
            if (!A) continue;
            let L = A;
            for (const [Ge, Tn] of Object.entries(n))
              L = L.replace(Ut(Ge), () => (r += 1, Tn));
            L !== A && (u.content = L, u.placeholders = Lt(L), u.wordCount = kt(L), u.edited = !0);
          }
          await l.saveNow(), t && await Vt(n), d.success(s.t("已回填 {n} 处", { n: r })), o.sections.some((u) => (u.placeholders?.length || 0) > 0) && d.warn(s.t("还有占位没填完，导出正式件前需要清空。"));
        } catch (r) {
          d.error(_(r));
        } finally {
          ae.value = !1;
        }
      }
    }
    async function _n() {
      const n = a.value;
      if (!(!n || se.value)) {
        se.value = !0;
        try {
          const t = {};
          for (const o of n.company || []) {
            if (o.from !== "manual") continue;
            const r = String(o.value || "").trim();
            r && (t[o.label] = r);
          }
          if (!Object.keys(t).length) {
            d.warn(s.t("没有手填的内容"));
            return;
          }
          await Vt(t), d.success(s.t("已存入知识图谱 {n} 项", { n: Object.keys(t).length }));
        } catch (t) {
          d.error(_(t));
        } finally {
          se.value = !1;
        }
      }
    }
    async function Vt(n) {
      const t = window.electronAPI?.knowledge;
      if (t?.saveFact)
        for (const [o, r] of Object.entries(n))
          try {
            await t.saveFact({ label: o, value: r, confirmed: !0 });
          } catch {
          }
    }
    function $n(n) {
      return (a.value?.complianceAcks || []).includes(n);
    }
    async function Bn(n) {
      const t = a.value;
      if (t) {
        t.complianceAcks = [.../* @__PURE__ */ new Set([...t.complianceAcks || [], n])];
        try {
          await l.saveNow(), await Ve(!0);
        } catch (o) {
          d.error(_(o));
        }
      }
    }
    async function Cn(n) {
      const t = a.value;
      if (t) {
        t.complianceAcks = (t.complianceAcks || []).filter((o) => o !== n);
        try {
          await l.saveNow(), await Ve(!0);
        } catch (o) {
          d.error(_(o));
        }
      }
    }
    function Dn() {
      a.value?.compliance?.length && (P && window.clearTimeout(P), P = window.setTimeout(() => {
        P = null, Ve(!0);
      }, 900));
    }
    e.watch(
      () => {
        const n = a.value;
        return n ? [
          n.qualifications.map((t) => t.verdict).join(","),
          n.sections.map((t) => `${t.state}:${(t.placeholders || []).length}:${t.wordCount || 0}`).join("|"),
          n.company.map((t) => String(t.value || "").trim() ? 1 : 0).join(""),
          n.notice?.bidDeadline || "",
          (n.complianceAcks || []).join(",")
        ].join("#") : "";
      },
      () => Dn()
    );
    async function Ve(n = !1) {
      const t = a.value;
      if (!(!t || we.value)) {
        we.value = !0, n || l.start("review");
        try {
          await l.saveNow();
          const o = await B().complianceCheck({ projectId: t.id });
          if (t.compliance = o?.items || [], l.save(), n) return;
          o?.blocked ? l.fail("review", s.t("有阻断项，先处理完才能导正式件")) : l.done("review", s.t("自检通过，可以导出正式件"));
        } catch (o) {
          n || l.fail("review", o);
        } finally {
          we.value = !1;
        }
      }
    }
    async function Et(n) {
      const t = a.value;
      if (t) {
        l.start("review");
        try {
          await l.saveNow();
          const o = await B().exportPackage({ projectId: t.id, draft: n, formats: ["docx", "pdf", "checklist"] });
          if (!o?.ok) throw new Error(o?.error || s.t("导出失败"));
          const r = Date.now();
          t.exports = [...(o.paths || []).map((u) => ({ path: u, kind: u.split(".").pop() || "", at: r, draft: n })), ...t.exports].slice(0, 30), await l.saveNow(), l.done("review", n ? s.t("草稿件已导出（{n} 个文件）", { n: o.paths?.length || 0 }) : s.t("正式件已导出（{n} 个文件）", { n: o.paths?.length || 0 }));
        } catch (o) {
          l.fail("review", o);
        }
      }
    }
    return (n, t) => (e.openBlock(), e.createElementBlock("div", Io, [
      e.createElementVNode("header", Uo, [
        e.createVNode(jn),
        e.createElementVNode("div", Mo, [
          e.createElementVNode("p", Ko, [
            t[48] || (t[48] = e.createElementVNode(
              "i",
              { class: "ri-draft-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(n.$t("招投标 · 项目工作台")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode(
            "h1",
            null,
            e.toDisplayString(n.$t("智能标书助手")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            Ro,
            e.toDisplayString(n.$t("先选目标投标网站找到招标公告，自动拆成逐条要求并带出项目名称，再定投标目标；标书模板可以上传，不上传就从知识库里找；公司资料取自知识库，逐章成文后做废标风险自检，最后导出 Word / PDF 正式件。")),
            1
            /* TEXT */
          )
        ]),
        t[49] || (t[49] = e.createElementVNode(
          "div",
          { class: "bw-hero__actions" },
          null,
          -1
          /* CACHED */
        ))
      ]),
      e.createCommentVNode(` 项目栏：当前项目一行；「标书存放位置」「我手填的信息」这两项不常改，收进「删除」后面的「设置」弹层
         （2026-12-14 用户要求），页面顶上只留一行 `),
      e.createElementVNode("section", {
        class: "bw-setup",
        "aria-label": n.$t("项目设置")
      }, [
        e.createElementVNode("div", Fo, [
          e.createElementVNode("span", Po, [
            t[50] || (t[50] = e.createElementVNode(
              "i",
              { class: "ri-briefcase-4-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(n.$t("当前项目")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", qo, [
            e.createElementVNode("select", {
              class: "bw-select",
              value: e.unref(l).state.value.currentId,
              disabled: g.value,
              onChange: Zt
            }, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(e.unref(l).state.value.projects, (o) => (e.openBlock(), e.createElementBlock("option", {
                  key: o.id,
                  value: o.id
                }, e.toDisplayString(o.name) + e.toDisplayString(o.notice?.projectCode ? ` · ${o.notice.projectCode}` : ""), 9, Go))),
                128
                /* KEYED_FRAGMENT */
              ))
            ], 40, Wo),
            e.createElementVNode("button", {
              type: "button",
              class: "bw-btn sm",
              disabled: g.value,
              onClick: Xt
            }, [
              t[51] || (t[51] = e.createElementVNode(
                "i",
                { class: "ri-add-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(n.$t("新建项目")),
                1
                /* TEXT */
              )
            ], 8, Ho),
            e.createElementVNode("button", {
              type: "button",
              class: "bw-btn sm danger",
              disabled: g.value || e.unref(l).state.value.projects.length <= 1,
              onClick: Yt
            }, [
              t[52] || (t[52] = e.createElementVNode(
                "i",
                { class: "ri-delete-bin-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(n.$t("删除")),
                1
                /* TEXT */
              )
            ], 8, Jo),
            e.createElementVNode(
              "div",
              {
                ref_key: "settingsRef",
                ref: Ke,
                class: "bw-settings"
              },
              [
                e.createElementVNode("button", {
                  type: "button",
                  class: e.normalizeClass(["bw-btn sm", { on: I.value }]),
                  "aria-haspopup": "dialog",
                  "aria-expanded": I.value,
                  onClick: t[0] || (t[0] = (o) => I.value = !I.value)
                }, [
                  t[53] || (t[53] = e.createElementVNode(
                    "i",
                    { class: "ri-settings-3-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(n.$t("设置")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(I.value ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
                    },
                    null,
                    2
                    /* CLASS */
                  )
                ], 10, Zo),
                I.value ? (e.openBlock(), e.createElementBlock("div", {
                  key: 0,
                  class: "bw-settings__pop",
                  role: "dialog",
                  "aria-label": n.$t("设置")
                }, [
                  e.createElementVNode("div", Yo, [
                    e.createElementVNode("span", Qo, [
                      t[54] || (t[54] = e.createElementVNode(
                        "i",
                        { class: "ri-folder-3-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(n.$t("标书存放位置")),
                        1
                        /* TEXT */
                      )
                    ]),
                    e.createElementVNode("div", el, [
                      e.createElementVNode("span", {
                        class: "bw-path",
                        title: e.unref(l).docRoot.value,
                        dir: "ltr"
                      }, [
                        t[55] || (t[55] = e.createElementVNode(
                          "i",
                          { class: "ri-folder-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createElementVNode(
                          "span",
                          nl,
                          e.toDisplayString(e.unref(l).docRoot.value || n.$t("（读取中）")),
                          1
                          /* TEXT */
                        )
                      ], 8, tl),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "bw-btn sm",
                        disabled: g.value,
                        onClick: Gt
                      }, [
                        t[56] || (t[56] = e.createElementVNode(
                          "i",
                          { class: "ri-folder-settings-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(n.$t("更换位置")),
                          1
                          /* TEXT */
                        )
                      ], 8, ol),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "bw-btn sm",
                        disabled: !e.unref(l).docRoot.value,
                        onClick: t[1] || (t[1] = (o) => e.unref(ve.openPath)(Wt.value || e.unref(l).docRoot.value, !0))
                      }, [
                        t[57] || (t[57] = e.createElementVNode(
                          "i",
                          { class: "ri-folder-open-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(n.$t("打开目录")),
                          1
                          /* TEXT */
                        )
                      ], 8, ll),
                      qt.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 0,
                        type: "button",
                        class: "bw-btn sm",
                        disabled: g.value,
                        onClick: Ht
                      }, [
                        t[58] || (t[58] = e.createElementVNode(
                          "i",
                          { class: "ri-arrow-go-back-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(n.$t("恢复默认")),
                          1
                          /* TEXT */
                        )
                      ], 8, al)) : e.createCommentVNode("v-if", !0)
                    ]),
                    e.createElementVNode(
                      "p",
                      sl,
                      e.toDisplayString(n.$t("生成的 Word / PDF / 自检表按项目名建子目录放这里；换位置只影响以后导出的文件。")),
                      1
                      /* TEXT */
                    )
                  ]),
                  e.createCommentVNode(" 手填内容要不要沉淀成知识 —— 页面级开关，公司资料与缺料表都按它走 "),
                  e.createElementVNode("div", rl, [
                    e.createElementVNode("span", il, [
                      t[59] || (t[59] = e.createElementVNode(
                        "i",
                        { class: "ri-database-2-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(n.$t("我手填的信息")),
                        1
                        /* TEXT */
                      )
                    ]),
                    e.createElementVNode("div", cl, [
                      e.createElementVNode("button", {
                        type: "button",
                        role: "switch",
                        class: e.normalizeClass(["bw-switch", { on: q.value }]),
                        "aria-checked": q.value,
                        title: n.$t("打开：手填的公司资料与缺料内容写进知识图谱，以后新项目自动带出；关闭：只在本次标书里生效。"),
                        onClick: t[2] || (t[2] = (o) => Le(!q.value))
                      }, [
                        t[60] || (t[60] = e.createElementVNode(
                          "span",
                          { class: "bw-switch__track" },
                          [
                            e.createElementVNode("span", { class: "bw-switch__knob" })
                          ],
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          " " + e.toDisplayString(q.value ? n.$t("存入知识图谱（以后自动带出）") : n.$t("仅本次有效（不进知识图谱）")),
                          1
                          /* TEXT */
                        )
                      ], 10, dl)
                    ]),
                    e.createElementVNode(
                      "p",
                      ul,
                      e.toDisplayString(q.value ? n.$t("报价、工期这类一次性的信息建议关掉，免得污染知识库。") : n.$t("公司名称、资质编号这类下次还要用的，建议打开存下来。")),
                      1
                      /* TEXT */
                    )
                  ])
                ], 8, Xo)) : e.createCommentVNode("v-if", !0)
              ],
              512
              /* NEED_PATCH */
            ),
            e.unref(a) ? (e.openBlock(), e.createElementBlock(
              "span",
              ml,
              e.toDisplayString(n.$t("更新于 {t}", { t: e.unref(At)(e.unref(a).updatedAt) })),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])
        ])
      ], 8, Oo),
      e.unref(l).llmReady.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", pl, [
        t[61] || (t[61] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(n.$t("还没配置 AI 大脑：公告抽取只能走规则，逐章成文不可用。到「设置 → 模型配置」配好后回来重试。")),
          1
          /* TEXT */
        )
      ])),
      e.createVNode(Gn, {
        metas: e.unref(l).metas,
        runtime: e.unref(l).runtime,
        "current-key": e.unref(l).currentKey.value,
        live: e.unref(l).live.value,
        onJump: e.unref(ne)
      }, null, 8, ["metas", "runtime", "current-key", "live", "onJump"]),
      e.unref(a) ? (e.openBlock(), e.createElementBlock("div", vl, [
        e.createCommentVNode(" ── 第 1 步：找招标公告（先有公告，再建项目） ── "),
        e.createVNode(ee, {
          "step-key": "notice",
          index: 0,
          title: e.unref(l).metas[0].title,
          hint: e.unref(l).metas[0].hint,
          icon: e.unref(l).metas[0].icon,
          runtime: e.unref(l).runtime.notice,
          "is-current": e.unref(l).currentKey.value === "notice"
        }, {
          tools: e.withCtx(() => [
            Z.value.length ? (e.openBlock(), e.createElementBlock("span", gl, [
              t[62] || (t[62] = e.createElementVNode(
                "i",
                { class: "ri-list-check-2" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(n.$t("{n} 条要求", { n: Z.value.length })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          default: e.withCtx(() => [
            e.createElementVNode("div", fl, [
              e.createCommentVNode(" 目标投标网站：中国官方招标 / 采购网站下拉（全国 + 各省 + 中央单位 + 计划单列市），清单里没有才自定义 "),
              e.createElementVNode("label", bl, [
                e.createElementVNode(
                  "span",
                  wl,
                  e.toDisplayString(n.$t("目标投标网站")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("span", yl, [
                  e.createElementVNode("select", {
                    class: "bw-site-select",
                    value: p.value,
                    onChange: v
                  }, [
                    e.createElementVNode(
                      "option",
                      hl,
                      e.toDisplayString(n.$t("不限网站（全网检索）")),
                      1
                      /* TEXT */
                    ),
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(e.unref(N), (o) => (e.openBlock(), e.createElementBlock("optgroup", {
                        key: o.id,
                        label: o.label
                      }, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(o.sites, (r) => (e.openBlock(), e.createElementBlock("option", {
                            key: r.url,
                            value: r.url
                          }, e.toDisplayString(r.name), 9, Vl))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ], 8, Nl))),
                      128
                      /* KEYED_FRAGMENT */
                    )),
                    e.createElementVNode("optgroup", {
                      label: n.$t("清单里没有")
                    }, [
                      e.createElementVNode("option", { value: e.unref(pe) }, e.toDisplayString(n.$t("其他网站（自己填网址）…")), 9, Sl)
                    ], 8, El)
                  ], 40, kl),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "bw-btn sm",
                    disabled: !e.unref(a).targetSite,
                    title: n.$t("在内置浏览器里打开这个网站，可以自己翻公告，也可以先登录"),
                    onClick: x
                  }, [
                    t[63] || (t[63] = e.createElementVNode(
                      "i",
                      { class: "ri-external-link-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(n.$t("打开网站")),
                      1
                      /* TEXT */
                    )
                  ], 8, _l)
                ])
              ]),
              p.value === e.unref(pe) ? (e.openBlock(), e.createElementBlock("label", $l, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(n.$t("自定义网址（清单里找不到的网站才需要填）")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": t[3] || (t[3] = (o) => j.value = o),
                    type: "url",
                    placeholder: "https://",
                    dir: "ltr",
                    onChange: C
                  },
                  null,
                  544
                  /* NEED_HYDRATION, NEED_PATCH */
                ), [
                  [e.vModelText, j.value]
                ])
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("label", Bl, [
                e.createElementVNode("span", Cl, [
                  e.createTextVNode(
                    e.toDisplayString(n.$t("按关键词检索，或直接粘贴公告网址")) + " ",
                    1
                    /* TEXT */
                  ),
                  m.value ? (e.openBlock(), e.createElementBlock("em", Dl, [
                    t[64] || (t[64] = e.createElementVNode(
                      "i",
                      { class: "ri-loader-4-line bw-spin" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(n.$t("检索中…")),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("span", Tl, [
                  e.withDirectives(e.createElementVNode("input", {
                    "onUpdate:modelValue": t[4] || (t[4] = (o) => $.value = o),
                    type: "text",
                    placeholder: n.$t("关键词：项目名、采购人或地区，例如「智慧园区 平台 杭州」；也可以直接粘贴公告详情页网址"),
                    onKeyup: e.withKeys(dt, ["enter"])
                  }, null, 40, jl), [
                    [e.vModelText, $.value]
                  ]),
                  e.createCommentVNode(" 输入的是网址就直接抓这条公告，是关键词就检索（原来单独的「招标公告网址」框和这里合并，2026-12-14 用户要求） "),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "bw-btn primary",
                    disabled: m.value || g.value,
                    onClick: dt
                  }, [
                    ct.value ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 0 },
                      [
                        t[65] || (t[65] = e.createElementVNode(
                          "i",
                          { class: "ri-download-cloud-2-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(n.$t("抓取这条公告")),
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
                          "i",
                          {
                            class: e.normalizeClass(m.value ? "ri-loader-4-line bw-spin" : "ri-search-line")
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createTextVNode(
                          e.toDisplayString(n.$t("检索公告")),
                          1
                          /* TEXT */
                        )
                      ],
                      64
                      /* STABLE_FRAGMENT */
                    ))
                  ], 8, Al)
                ])
              ])
            ]),
            e.createElementVNode("div", Ll, [
              e.createElementVNode(
                "span",
                zl,
                e.toDisplayString(n.$t("手上已经有招标文件？")),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn sm",
                disabled: g.value,
                onClick: un
              }, [
                t[66] || (t[66] = e.createElementVNode(
                  "i",
                  { class: "ri-file-upload-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(n.$t("上传招标文件")),
                  1
                  /* TEXT */
                )
              ], 8, xl),
              mt.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "bw-btn sm",
                onClick: t[5] || (t[5] = (o) => he.value = !0)
              }, [
                t[67] || (t[67] = e.createElementVNode(
                  "i",
                  { class: "ri-clipboard-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(n.$t("直接粘贴公告全文")),
                  1
                  /* TEXT */
                )
              ])),
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn sm",
                disabled: g.value || !e.unref(a).targetSite,
                onClick: vt
              }, [
                t[68] || (t[68] = e.createElementVNode(
                  "i",
                  { class: "ri-login-box-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(n.$t("先去登录目标网站")),
                  1
                  /* TEXT */
                )
              ], 8, Il)
            ]),
            U.value.length && (m.value || ie.value) ? (e.openBlock(), e.createElementBlock("div", Ul, [
              e.createElementVNode("div", Ml, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(m.value ? "ri-loader-4-line bw-spin" : "ri-terminal-box-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(m.value ? ce.value ? n.$t("正在停止…") : n.$t("正在检索…") : n.$t("检索过程（{n} 行）", { n: U.value.length })),
                  1
                  /* TEXT */
                ),
                t[71] || (t[71] = e.createElementVNode(
                  "span",
                  { class: "grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                m.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "bw-searchlog__btn",
                  disabled: ce.value,
                  onClick: an
                }, [
                  t[69] || (t[69] = e.createElementVNode(
                    "i",
                    { class: "ri-stop-circle-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(n.$t("停止检索")),
                    1
                    /* TEXT */
                  )
                ], 8, Kl)) : (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "bw-searchlog__btn",
                  "aria-label": n.$t("关闭"),
                  onClick: t[6] || (t[6] = (o) => ie.value = !1)
                }, [
                  t[70] || (t[70] = e.createElementVNode(
                    "i",
                    { class: "ri-close-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(n.$t("关闭")),
                    1
                    /* TEXT */
                  )
                ], 8, Rl))
              ]),
              e.createElementVNode(
                "ol",
                {
                  ref_key: "searchLogRef",
                  ref: ut,
                  class: "bw-searchlog__lines"
                },
                [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(U.value, (o, r) => (e.openBlock(), e.createElementBlock(
                      "li",
                      {
                        key: r,
                        class: e.normalizeClass({ sub: o.startsWith("  ·") })
                      },
                      e.toDisplayString(o),
                      3
                      /* TEXT, CLASS */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ],
                512
                /* NEED_PATCH */
              )
            ])) : e.createCommentVNode("v-if", !0),
            b.value.length ? (e.openBlock(), e.createElementBlock("div", Ol, [
              e.createElementVNode("header", Fl, [
                e.createElementVNode("div", Pl, [
                  m.value ? (e.openBlock(), e.createElementBlock("strong", ql, [
                    t[72] || (t[72] = e.createElementVNode(
                      "i",
                      { class: "ri-loader-4-line bw-spin" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(n.$t("检索中，已找到 {n} 条…", { n: b.value.length })),
                      1
                      /* TEXT */
                    )
                  ])) : (e.openBlock(), e.createElementBlock(
                    "strong",
                    Wl,
                    e.toDisplayString(n.$t("检索到 {n} 条公告", { n: b.value.length })),
                    1
                    /* TEXT */
                  )),
                  e.createElementVNode(
                    "span",
                    Gl,
                    e.toDisplayString(n.$t("还没截止 {n}", { n: de.value.open })),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    Hl,
                    e.toDisplayString(n.$t("截止待确认 {n}", { n: de.value.unknown })),
                    1
                    /* TEXT */
                  ),
                  e.createCommentVNode(" 已截止 / 结果公告也列出数目：三项加起来等于上面的总数；勾着「只看还能投的」时注明没显示，免得和下面分页的「共 n 条」对不上 "),
                  de.value.done ? (e.openBlock(), e.createElementBlock("span", {
                    key: 2,
                    class: "bw-hitbox__stat",
                    title: X.value ? n.$t("取消勾选「只看还能投的」可以看到这些") : void 0
                  }, e.toDisplayString(X.value ? n.$t("已截止 / 结果公告 {n}（未显示）", { n: de.value.done }) : n.$t("已截止 / 结果公告 {n}", { n: de.value.done })), 9, Jl)) : e.createCommentVNode("v-if", !0),
                  w.value === "browser" ? (e.openBlock(), e.createElementBlock("span", {
                    key: 3,
                    class: "bw-hitbox__stat",
                    title: n.$t("这次是用内置浏览器搜的（AI 工具箱的搜索服务没启动），结果可能少一些。")
                  }, [
                    t[73] || (t[73] = e.createElementVNode(
                      "i",
                      { class: "ri-global-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(n.$t("内置浏览器检索")),
                      1
                      /* TEXT */
                    )
                  ], 8, Zl)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("span", Xl, [
                  !m.value && U.value.length && !ie.value ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "bw-btn sm ghost",
                    onClick: t[7] || (t[7] = (o) => ie.value = !0)
                  }, [
                    t[74] || (t[74] = e.createElementVNode(
                      "i",
                      { class: "ri-terminal-box-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(n.$t("检索过程")),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode("label", Yl, [
                    e.withDirectives(e.createElementVNode(
                      "input",
                      {
                        "onUpdate:modelValue": t[8] || (t[8] = (o) => X.value = o),
                        type: "checkbox"
                      },
                      null,
                      512
                      /* NEED_PATCH */
                    ), [
                      [e.vModelCheckbox, X.value]
                    ]),
                    e.createTextVNode(
                      e.toDisplayString(n.$t("只看还能投的")),
                      1
                      /* TEXT */
                    )
                  ])
                ])
              ]),
              e.createElementVNode("ol", {
                class: "bw-hits",
                role: "radiogroup",
                "aria-label": n.$t("招标公告")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(ln.value, (o, r) => (e.openBlock(), e.createElementBlock("li", {
                    key: o.url,
                    class: e.normalizeClass(["bw-hit", { current: o.url === e.unref(a).siteUrl, picked: o.url === R.value, dim: o.status === "closed" || o.status === "result" }]),
                    onClick: (u) => R.value = o.url
                  }, [
                    e.createElementVNode("input", {
                      type: "radio",
                      name: "bw-hit",
                      class: "bw-hit__radio",
                      checked: o.url === R.value,
                      "aria-label": o.title,
                      onChange: (u) => R.value = o.url
                    }, null, 40, ta),
                    e.createElementVNode("div", na, [
                      e.createElementVNode("div", oa, [
                        e.createElementVNode(
                          "span",
                          la,
                          e.toDisplayString(D.value * te + r + 1),
                          1
                          /* TEXT */
                        ),
                        e.createTextVNode(
                          e.toDisplayString(o.title),
                          1
                          /* TEXT */
                        )
                      ]),
                      e.createElementVNode("div", aa, [
                        e.createElementVNode("span", sa, [
                          t[75] || (t[75] = e.createElementVNode(
                            "i",
                            { class: "ri-government-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(o.source),
                            1
                            /* TEXT */
                          )
                        ]),
                        o.publishedAt ? (e.openBlock(), e.createElementBlock("span", ra, [
                          t[76] || (t[76] = e.createElementVNode(
                            "i",
                            { class: "ri-calendar-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(n.$t("发布 {d}", { d: o.publishedAt })),
                            1
                            /* TEXT */
                          )
                        ])) : e.createCommentVNode("v-if", !0),
                        o.status === "open" ? (e.openBlock(), e.createElementBlock("span", ia, [
                          t[77] || (t[77] = e.createElementVNode(
                            "i",
                            { class: "ri-time-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(n.$t("截止 {d}", { d: o.deadline })),
                            1
                            /* TEXT */
                          )
                        ])) : o.status === "closed" ? (e.openBlock(), e.createElementBlock("span", ca, [
                          t[78] || (t[78] = e.createElementVNode(
                            "i",
                            { class: "ri-time-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(n.$t("已截止 {d}", { d: o.deadline })),
                            1
                            /* TEXT */
                          )
                        ])) : o.status === "result" ? (e.openBlock(), e.createElementBlock(
                          "span",
                          da,
                          e.toDisplayString(n.$t("结果公告")),
                          1
                          /* TEXT */
                        )) : (e.openBlock(), e.createElementBlock("span", {
                          key: 4,
                          class: "bw-tag muted",
                          title: n.$t("摘要里没写截止时间，抽取要点后会补上")
                        }, e.toDisplayString(n.$t("截止待确认")), 9, ua)),
                        o.url === e.unref(a).siteUrl ? (e.openBlock(), e.createElementBlock("span", ma, [
                          t[79] || (t[79] = e.createElementVNode(
                            "i",
                            { class: "ri-check-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(n.$t("已抽取")),
                            1
                            /* TEXT */
                          )
                        ])) : e.createCommentVNode("v-if", !0)
                      ]),
                      o.snippet ? (e.openBlock(), e.createElementBlock(
                        "p",
                        pa,
                        e.toDisplayString(o.snippet),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0)
                    ]),
                    e.createElementVNode("div", va, [
                      e.createElementVNode("button", {
                        type: "button",
                        class: "bw-btn sm ghost",
                        title: o.url,
                        onClick: e.withModifiers((u) => cn(o.url), ["stop"])
                      }, [
                        t[80] || (t[80] = e.createElementVNode(
                          "i",
                          { class: "ri-external-link-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(n.$t("先看看")),
                          1
                          /* TEXT */
                        )
                      ], 8, ga),
                      o.url === e.unref(a).siteUrl ? (e.openBlock(), e.createElementBlock("button", {
                        key: 0,
                        type: "button",
                        class: "bw-btn sm ghost",
                        disabled: g.value,
                        title: n.$t("要登录才能看的招标平台：先点「先去登录这个网站」，在内置浏览器里登录一次，抓取会复用同一份登录状态。"),
                        onClick: e.withModifiers(vt, ["stop"])
                      }, [
                        t[81] || (t[81] = e.createElementVNode(
                          "i",
                          { class: "ri-login-box-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(n.$t("登录该网站")),
                          1
                          /* TEXT */
                        )
                      ], 8, fa)) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode("button", {
                        type: "button",
                        class: e.normalizeClass(["bw-btn sm", o.url === R.value || o.url === e.unref(a).siteUrl ? "primary" : "outline"]),
                        disabled: g.value,
                        onClick: e.withModifiers((u) => rn(o), ["stop"])
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(qe.value === o.url ? "ri-loader-4-line bw-spin" : "ri-scan-2-line")
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createTextVNode(
                          e.toDisplayString(o.url === e.unref(a).siteUrl ? n.$t("重新抽取") : n.$t("抽取要点")),
                          1
                          /* TEXT */
                        )
                      ], 10, ba)
                    ])
                  ], 10, ea))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 8, Ql),
              Y.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", wa, [
                t[82] || (t[82] = e.createElementVNode(
                  "i",
                  { class: "ri-information-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(n.$t("这些结果看起来都已截止或是结果公告。取消勾选「只看还能投的」可以全部看到。")),
                  1
                  /* TEXT */
                )
              ])),
              e.createCommentVNode(" 分页：每页 5 条（2026-12-14 用户要求） "),
              Ne.value > 1 ? (e.openBlock(), e.createElementBlock("nav", {
                key: 1,
                class: "bw-pager",
                "aria-label": n.$t("分页")
              }, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "bw-pager__btn",
                  disabled: D.value === 0,
                  "aria-label": n.$t("上一页"),
                  onClick: t[9] || (t[9] = (o) => D.value -= 1)
                }, [...t[83] || (t[83] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-arrow-left-s-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])], 8, ka),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(sn.value, (o, r) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: r },
                    [
                      o === 0 ? (e.openBlock(), e.createElementBlock("span", ha, "…")) : (e.openBlock(), e.createElementBlock("button", {
                        key: 1,
                        type: "button",
                        class: e.normalizeClass(["bw-pager__btn", { on: o - 1 === D.value }]),
                        "aria-current": o - 1 === D.value ? "page" : void 0,
                        onClick: (u) => D.value = o - 1
                      }, e.toDisplayString(o), 11, Na))
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                e.createElementVNode("button", {
                  type: "button",
                  class: "bw-pager__btn",
                  disabled: D.value >= Ne.value - 1,
                  "aria-label": n.$t("下一页"),
                  onClick: t[10] || (t[10] = (o) => D.value += 1)
                }, [...t[84] || (t[84] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-arrow-right-s-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])], 8, Va),
                e.createElementVNode(
                  "span",
                  Ea,
                  e.toDisplayString(n.$t(Y.value.length < W.value.length ? "第 {a}–{b} 条，共 {n} 条还能投的" : "第 {a}–{b} 条，共 {n} 条", { a: D.value * te + 1, b: Math.min((D.value + 1) * te, Y.value.length), n: Y.value.length })),
                  1
                  /* TEXT */
                )
              ], 8, ya)) : e.createCommentVNode("v-if", !0)
            ])) : E.value && !m.value ? (e.openBlock(), e.createElementBlock("p", Sa, [
              t[85] || (t[85] = e.createElementVNode(
                "i",
                { class: "ri-alert-line" },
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
            mt.value ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 3 },
              [
                e.createElementVNode("label", _a, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(n.$t("公告正文（可直接粘贴或修改）")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode("textarea", {
                    "onUpdate:modelValue": t[11] || (t[11] = (o) => k.value = o),
                    rows: "8",
                    placeholder: n.$t("抓取或上传后正文会出现在这里；也可以直接把公告全文粘进来。"),
                    onChange: dn
                  }, null, 40, $a), [
                    [e.vModelText, k.value]
                  ])
                ]),
                V.value.length ? (e.openBlock(), e.createElementBlock("div", Ba, [
                  t[86] || (t[86] = e.createElementVNode(
                    "i",
                    { class: "ri-alert-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(V.value.join(`
`)),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                Rt.value ? (e.openBlock(), e.createElementBlock("p", Ca, [
                  t[88] || (t[88] = e.createElementVNode(
                    "i",
                    { class: "ri-alert-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    " " + e.toDisplayString(n.$t("下面这些要点看着不像正经字段（多半是早先版本抽的）。解析器已升级，点「抽取招标要点」重跑一次即可。")) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "bw-btn sm",
                    disabled: g.value || k.value.trim().length < 100,
                    onClick: ft
                  }, [
                    t[87] || (t[87] = e.createElementVNode(
                      "i",
                      { class: "ri-refresh-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(n.$t("重新抽取")),
                      1
                      /* TEXT */
                    )
                  ], 8, Da)
                ])) : e.createCommentVNode("v-if", !0),
                Ot.value ? (e.openBlock(), e.createElementBlock("div", Ta, [
                  e.createElementVNode("header", ja, [
                    e.createElementVNode("strong", null, [
                      t[89] || (t[89] = e.createElementVNode(
                        "i",
                        { class: "ri-profile-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(n.$t("公告要点（抓错了可以直接改）")),
                        1
                        /* TEXT */
                      )
                    ]),
                    t[90] || (t[90] = e.createElementVNode(
                      "span",
                      { class: "grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.unref(a).notice.url ? (e.openBlock(), e.createElementBlock("a", {
                      key: 0,
                      class: "bw-muted bw-mono",
                      href: e.unref(a).notice.url,
                      target: "_blank",
                      rel: "noreferrer"
                    }, e.toDisplayString(e.unref(a).notice.url), 9, Aa)) : e.createCommentVNode("v-if", !0)
                  ]),
                  e.createElementVNode("div", La, [
                    e.createElementVNode("div", za, [
                      e.createElementVNode("label", xa, [
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(n.$t("采购人")),
                          1
                          /* TEXT */
                        ),
                        e.withDirectives(e.createElementVNode(
                          "input",
                          {
                            "onUpdate:modelValue": t[12] || (t[12] = (o) => e.unref(a).notice.buyer = o),
                            type: "text",
                            onChange: t[13] || (t[13] = (o) => e.unref(l).save())
                          },
                          null,
                          544
                          /* NEED_HYDRATION, NEED_PATCH */
                        ), [
                          [e.vModelText, e.unref(a).notice.buyer]
                        ])
                      ]),
                      e.createElementVNode("label", Ia, [
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(n.$t("代理机构")),
                          1
                          /* TEXT */
                        ),
                        e.withDirectives(e.createElementVNode(
                          "input",
                          {
                            "onUpdate:modelValue": t[14] || (t[14] = (o) => e.unref(a).notice.agency = o),
                            type: "text",
                            onChange: t[15] || (t[15] = (o) => e.unref(l).save())
                          },
                          null,
                          544
                          /* NEED_HYDRATION, NEED_PATCH */
                        ), [
                          [e.vModelText, e.unref(a).notice.agency]
                        ])
                      ]),
                      e.createElementVNode("label", Ua, [
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(n.$t("招标编号")),
                          1
                          /* TEXT */
                        ),
                        e.withDirectives(e.createElementVNode(
                          "input",
                          {
                            "onUpdate:modelValue": t[16] || (t[16] = (o) => e.unref(a).notice.projectCode = o),
                            type: "text",
                            onChange: t[17] || (t[17] = (o) => e.unref(l).save())
                          },
                          null,
                          544
                          /* NEED_HYDRATION, NEED_PATCH */
                        ), [
                          [e.vModelText, e.unref(a).notice.projectCode]
                        ])
                      ]),
                      e.createElementVNode("label", Ma, [
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(n.$t("预算金额")),
                          1
                          /* TEXT */
                        ),
                        e.withDirectives(e.createElementVNode(
                          "input",
                          {
                            "onUpdate:modelValue": t[18] || (t[18] = (o) => e.unref(a).notice.budget = o),
                            type: "text",
                            onChange: t[19] || (t[19] = (o) => e.unref(l).save())
                          },
                          null,
                          544
                          /* NEED_HYDRATION, NEED_PATCH */
                        ), [
                          [e.vModelText, e.unref(a).notice.budget]
                        ])
                      ]),
                      e.createElementVNode("label", Ka, [
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(n.$t("投标保证金")),
                          1
                          /* TEXT */
                        ),
                        e.withDirectives(e.createElementVNode(
                          "input",
                          {
                            "onUpdate:modelValue": t[20] || (t[20] = (o) => e.unref(a).notice.deposit = o),
                            type: "text",
                            onChange: t[21] || (t[21] = (o) => e.unref(l).save())
                          },
                          null,
                          544
                          /* NEED_HYDRATION, NEED_PATCH */
                        ), [
                          [e.vModelText, e.unref(a).notice.deposit]
                        ])
                      ]),
                      e.createElementVNode("label", Ra, [
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(n.$t("投标截止时间")),
                          1
                          /* TEXT */
                        ),
                        e.withDirectives(e.createElementVNode(
                          "input",
                          {
                            "onUpdate:modelValue": t[22] || (t[22] = (o) => e.unref(a).notice.bidDeadline = o),
                            type: "text",
                            onChange: t[23] || (t[23] = (o) => e.unref(l).save())
                          },
                          null,
                          544
                          /* NEED_HYDRATION, NEED_PATCH */
                        ), [
                          [e.vModelText, e.unref(a).notice.bidDeadline]
                        ])
                      ]),
                      e.createElementVNode("label", Oa, [
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(n.$t("开标时间")),
                          1
                          /* TEXT */
                        ),
                        e.withDirectives(e.createElementVNode(
                          "input",
                          {
                            "onUpdate:modelValue": t[24] || (t[24] = (o) => e.unref(a).notice.openAt = o),
                            type: "text",
                            onChange: t[25] || (t[25] = (o) => e.unref(l).save())
                          },
                          null,
                          544
                          /* NEED_HYDRATION, NEED_PATCH */
                        ), [
                          [e.vModelText, e.unref(a).notice.openAt]
                        ])
                      ]),
                      e.createElementVNode("label", Fa, [
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(n.$t("联系方式")),
                          1
                          /* TEXT */
                        ),
                        e.withDirectives(e.createElementVNode(
                          "input",
                          {
                            "onUpdate:modelValue": t[26] || (t[26] = (o) => e.unref(a).notice.contact = o),
                            type: "text",
                            onChange: t[27] || (t[27] = (o) => e.unref(l).save())
                          },
                          null,
                          544
                          /* NEED_HYDRATION, NEED_PATCH */
                        ), [
                          [e.vModelText, e.unref(a).notice.contact]
                        ])
                      ])
                    ])
                  ])
                ])) : e.createCommentVNode("v-if", !0),
                e.unref(a).notice.attachments?.length ? (e.openBlock(), e.createElementBlock("div", Pa, [
                  e.createElementVNode("header", qa, [
                    e.createElementVNode("strong", null, [
                      t[91] || (t[91] = e.createElementVNode(
                        "i",
                        { class: "ri-attachment-2" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(n.$t("公告附件")),
                        1
                        /* TEXT */
                      )
                    ])
                  ]),
                  e.createElementVNode("div", Wa, [
                    e.createElementVNode("ul", Ga, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(e.unref(a).notice.attachments, (o) => (e.openBlock(), e.createElementBlock("li", {
                          key: o.url
                        }, [
                          e.createElementVNode("a", {
                            href: o.url,
                            target: "_blank",
                            rel: "noreferrer"
                          }, e.toDisplayString(o.name || o.url), 9, Ha)
                        ]))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ]),
                    e.createElementVNode("p", Ja, [
                      t[92] || (t[92] = e.createElementVNode(
                        "i",
                        { class: "ri-information-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(n.$t("附件（招标文件正本）里通常写着投标文件格式，下载后可以在第 3 步当模板上传。")),
                        1
                        /* TEXT */
                      )
                    ])
                  ])
                ])) : e.createCommentVNode("v-if", !0),
                Z.value.length ? (e.openBlock(), e.createElementBlock("div", Za, [
                  e.createElementVNode("header", Xa, [
                    e.createElementVNode("strong", null, [
                      t[93] || (t[93] = e.createElementVNode(
                        "i",
                        { class: "ri-list-check-2" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(n.$t("逐条招标要求")),
                        1
                        /* TEXT */
                      )
                    ]),
                    t[95] || (t[95] = e.createElementVNode(
                      "span",
                      { class: "grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(Ft.value, (o) => (e.openBlock(), e.createElementBlock(
                        "span",
                        {
                          key: o.key,
                          class: "bw-chip static"
                        },
                        e.toDisplayString(o.label) + " " + e.toDisplayString(o.count),
                        1
                        /* TEXT */
                      ))),
                      128
                      /* KEYED_FRAGMENT */
                    )),
                    e.createElementVNode("button", {
                      type: "button",
                      class: "bw-btn sm",
                      onClick: mn
                    }, [
                      t[94] || (t[94] = e.createElementVNode(
                        "i",
                        { class: "ri-add-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(n.$t("手工补一条")),
                        1
                        /* TEXT */
                      )
                    ])
                  ]),
                  e.createElementVNode("div", Ya, [
                    e.createElementVNode("table", Qa, [
                      e.createElementVNode("thead", null, [
                        e.createElementVNode("tr", null, [
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(n.$t("类型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(n.$t("要求")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(n.$t("分值")),
                            1
                            /* TEXT */
                          ),
                          t[96] || (t[96] = e.createElementVNode(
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
                          e.renderList(Z.value, (o) => (e.openBlock(), e.createElementBlock("tr", {
                            key: o.id
                          }, [
                            e.createElementVNode("td", es, [
                              e.withDirectives(e.createElementVNode("select", {
                                "onUpdate:modelValue": (r) => o.kind = r,
                                onChange: t[28] || (t[28] = (r) => e.unref(l).save())
                              }, [
                                (e.openBlock(), e.createElementBlock(
                                  e.Fragment,
                                  null,
                                  e.renderList(h, (r) => e.createElementVNode("option", {
                                    key: r,
                                    value: r
                                  }, e.toDisplayString(e.unref(jt)(r)), 9, ns)),
                                  64
                                  /* STABLE_FRAGMENT */
                                ))
                              ], 40, ts), [
                                [e.vModelSelect, o.kind]
                              ])
                            ]),
                            e.createElementVNode("td", null, [
                              e.withDirectives(e.createElementVNode("textarea", {
                                "onUpdate:modelValue": (r) => o.text = r,
                                rows: "2",
                                onChange: t[29] || (t[29] = (r) => e.unref(l).save())
                              }, null, 40, os), [
                                [e.vModelText, o.text]
                              ])
                            ]),
                            e.createElementVNode(
                              "td",
                              ls,
                              e.toDisplayString(o.points ?? "—"),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", as, [
                              e.createElementVNode("button", {
                                type: "button",
                                class: "bw-btn sm danger",
                                onClick: (r) => pn(o.id)
                              }, [...t[97] || (t[97] = [
                                e.createElementVNode(
                                  "i",
                                  { class: "ri-delete-bin-line" },
                                  null,
                                  -1
                                  /* CACHED */
                                )
                              ])], 8, ss)
                            ])
                          ]))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])
                ])) : e.createCommentVNode("v-if", !0)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          _: 1
          /* STABLE */
        }, 8, ["title", "hint", "icon", "runtime", "is-current"]),
        e.createCommentVNode(" ── 第 2 步：项目与投标目标（公告在前：名称从公告带出） ── "),
        e.createVNode(ee, {
          "step-key": "project",
          index: 1,
          title: e.unref(l).metas[1].title,
          hint: e.unref(l).metas[1].hint,
          icon: e.unref(l).metas[1].icon,
          runtime: e.unref(l).runtime.project,
          "is-current": e.unref(l).currentKey.value === "project"
        }, {
          default: e.withCtx(() => [
            tt.value ? (e.openBlock(), e.createElementBlock("p", rs, [
              t[98] || (t[98] = e.createElementVNode(
                "i",
                { class: "ri-file-list-3-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(tt.value),
                1
                /* TEXT */
              )
            ])) : (e.openBlock(), e.createElementBlock("p", is, [
              t[100] || (t[100] = e.createElementVNode(
                "i",
                { class: "ri-alert-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(n.$t("还没抽取招标公告：建议先在第 1 步找到公告，项目名称、采购人、截止时间会自动带出，投标目标也能对着评分办法写。")),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn sm",
                onClick: t[30] || (t[30] = (o) => e.unref(ne)("notice"))
              }, [
                t[99] || (t[99] = e.createElementVNode(
                  "i",
                  { class: "ri-search-eye-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(n.$t("去找公告")),
                  1
                  /* TEXT */
                )
              ])
            ])),
            e.createElementVNode("div", cs, [
              e.createElementVNode("label", ds, [
                e.createElementVNode("span", null, [
                  e.createTextVNode(
                    e.toDisplayString(n.$t("项目名称")),
                    1
                    /* TEXT */
                  ),
                  Kt.value ? (e.openBlock(), e.createElementBlock(
                    "em",
                    us,
                    e.toDisplayString(n.$t("按公告带出")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ]),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": t[31] || (t[31] = (o) => e.unref(a).name = o),
                  type: "text",
                  placeholder: n.$t("例：某某局智慧园区平台建设项目"),
                  onChange: t[32] || (t[32] = (o) => e.unref(l).save())
                }, null, 40, ms), [
                  [e.vModelText, e.unref(a).name]
                ])
              ]),
              e.createElementVNode("label", ps, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(n.$t("投标人（我方公司）")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("span", vs, [
                  e.withDirectives(e.createElementVNode("input", {
                    "onUpdate:modelValue": t[33] || (t[33] = (o) => e.unref(a).bidder = o),
                    type: "text",
                    placeholder: e.unref(l).defaultBidder.value || n.$t("填我方公司全称，或从知识库带出"),
                    onChange: t[34] || (t[34] = (o) => e.unref(l).save())
                  }, null, 40, gs), [
                    [e.vModelText, e.unref(a).bidder]
                  ]),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "bw-btn sm",
                    disabled: be.value,
                    title: n.$t("从知识库读取公司名称"),
                    onClick: Jt
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(be.value ? "ri-loader-4-line bw-spin" : "ri-database-2-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(n.$t("从知识库带出")),
                      1
                      /* TEXT */
                    )
                  ], 8, fs)
                ])
              ]),
              e.createElementVNode("label", bs, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(n.$t("标书语言")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "select",
                  {
                    "onUpdate:modelValue": t[35] || (t[35] = (o) => e.unref(a).lang = o),
                    onChange: t[36] || (t[36] = (o) => e.unref(l).save())
                  },
                  [
                    e.createElementVNode(
                      "option",
                      ws,
                      e.toDisplayString(n.$t("简体中文")),
                      1
                      /* TEXT */
                    ),
                    t[101] || (t[101] = e.createElementVNode(
                      "option",
                      { value: "en-US" },
                      "English",
                      -1
                      /* CACHED */
                    )),
                    t[102] || (t[102] = e.createElementVNode(
                      "option",
                      { value: "ar" },
                      "العربية",
                      -1
                      /* CACHED */
                    ))
                  ],
                  544
                  /* NEED_HYDRATION, NEED_PATCH */
                ), [
                  [e.vModelSelect, e.unref(a).lang]
                ])
              ]),
              e.createElementVNode("label", ys, [
                e.createElementVNode("span", ks, [
                  e.createTextVNode(
                    e.toDisplayString(n.$t("投标目标（想靠什么赢下这一标，会直接进写作要求）")) + " ",
                    1
                    /* TEXT */
                  ),
                  H.value ? (e.openBlock(), e.createElementBlock("em", hs, [
                    t[103] || (t[103] = e.createElementVNode(
                      "i",
                      { class: "ri-loader-4-line bw-spin" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(n.$t("先给了一版草稿，AI 正在润色…")),
                      1
                      /* TEXT */
                    )
                  ])) : J.value ? (e.openBlock(), e.createElementBlock(
                    "em",
                    Ns,
                    e.toDisplayString(n.$t("大脑不可用，这句是本地拼的，请自行修改")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  e.unref(a).strategies.length ? (e.openBlock(), e.createElementBlock("button", {
                    key: 2,
                    type: "button",
                    class: "bw-btn sm",
                    disabled: H.value,
                    onClick: t[37] || (t[37] = (o) => it(!0))
                  }, [
                    t[104] || (t[104] = e.createElementVNode(
                      "i",
                      { class: "ri-quill-pen-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(e.unref(a).goal.trim() ? n.$t("按所选侧重重写") : n.$t("生成目标")),
                      1
                      /* TEXT */
                    )
                  ], 8, Vs)) : e.createCommentVNode("v-if", !0)
                ]),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": t[38] || (t[38] = (o) => e.unref(a).goal = o),
                  rows: "3",
                  placeholder: n.$t("点下面的侧重标签会自动写一段；也可以直接自己写。"),
                  onChange: en
                }, null, 40, Es), [
                  [e.vModelText, e.unref(a).goal]
                ])
              ])
            ]),
            Re.value ? (e.openBlock(), e.createElementBlock("p", Ss, [
              t[106] || (t[106] = e.createElementVNode(
                "i",
                { class: "ri-alert-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(Re.value),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn sm",
                onClick: wt
              }, [
                t[105] || (t[105] = e.createElementVNode(
                  "i",
                  { class: "ri-book-2-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(n.$t("去知识库")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("div", _s, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(e.unref(T), (o) => (e.openBlock(), e.createElementBlock("button", {
                  key: o.key,
                  type: "button",
                  class: e.normalizeClass(["bw-chip", { on: e.unref(a).strategies.includes(o.label) }]),
                  disabled: H.value,
                  onClick: (r) => Qt(o.label)
                }, e.toDisplayString(o.label), 11, $s))),
                128
                /* KEYED_FRAGMENT */
              ))
            ]),
            e.createElementVNode("p", Bs, [
              t[107] || (t[107] = e.createElementVNode(
                "i",
                { class: "ri-information-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(M.value ? n.$t("目标已被你改过，点标签不会再覆盖；要按新选的侧重重写，点上面的「按所选侧重重写」。") : n.$t("点标签即按所选侧重自动写一段目标；自己改过之后就不会再被覆盖。")),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("div", Cs, [
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn primary",
                disabled: g.value,
                onClick: nn
              }, [
                t[108] || (t[108] = e.createElementVNode(
                  "i",
                  { class: "ri-check-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(n.$t("确认，进入下一步")),
                  1
                  /* TEXT */
                )
              ], 8, Ds)
            ])
          ]),
          _: 1
          /* STABLE */
        }, 8, ["title", "hint", "icon", "runtime", "is-current"]),
        e.createCommentVNode(" ── 第 3 步：标书模板 ── "),
        e.createVNode(ee, {
          "step-key": "template",
          index: 2,
          title: e.unref(l).metas[2].title,
          hint: e.unref(l).metas[2].hint,
          icon: e.unref(l).metas[2].icon,
          runtime: e.unref(l).runtime.template,
          "is-current": e.unref(l).currentKey.value === "template"
        }, {
          tools: e.withCtx(() => [
            e.unref(a).template ? (e.openBlock(), e.createElementBlock("span", Ts, [
              t[109] || (t[109] = e.createElementVNode(
                "i",
                { class: "ri-file-text-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(e.unref(a).template.name),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          default: e.withCtx(() => [
            e.createElementVNode("div", js, [
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn primary",
                disabled: g.value,
                onClick: vn
              }, [
                t[110] || (t[110] = e.createElementVNode(
                  "i",
                  { class: "ri-upload-2-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(n.$t("上传标书模板")),
                  1
                  /* TEXT */
                )
              ], 8, As),
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn",
                disabled: g.value,
                onClick: gn
              }, [
                t[111] || (t[111] = e.createElementVNode(
                  "i",
                  { class: "ri-search-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(n.$t("从知识库里找模板")),
                  1
                  /* TEXT */
                )
              ], 8, Ls),
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn",
                disabled: g.value,
                onClick: bn
              }, [
                t[112] || (t[112] = e.createElementVNode(
                  "i",
                  { class: "ri-list-ordered" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(n.$t("用内置标准大纲")),
                  1
                  /* TEXT */
                )
              ], 8, zs)
            ]),
            e.createElementVNode("p", xs, [
              t[113] || (t[113] = e.createElementVNode(
                "i",
                { class: "ri-information-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                " " + e.toDisplayString(n.$t("招标文件里规定了投标文件格式的，务必上传那一份 —— 章节顺序和名称按它来，评审时不会因为格式丢分。")),
                1
                /* TEXT */
              )
            ]),
            oe.value.length ? (e.openBlock(), e.createElementBlock("div", Is, [
              e.createElementVNode("header", Us, [
                e.createElementVNode("strong", null, [
                  t[114] || (t[114] = e.createElementVNode(
                    "i",
                    { class: "ri-folder-search-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(n.$t("知识库里的候选模板")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              e.createElementVNode("div", Ms, [
                e.createElementVNode("table", Ks, [
                  e.createElementVNode("tbody", null, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(oe.value, (o) => (e.openBlock(), e.createElementBlock("tr", {
                        key: o.docId
                      }, [
                        e.createElementVNode(
                          "td",
                          null,
                          e.toDisplayString(o.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "td",
                          Rs,
                          e.toDisplayString(o.reason),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode("td", Os, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "bw-btn sm primary",
                            disabled: g.value,
                            onClick: (r) => fn(o.docId)
                          }, e.toDisplayString(n.$t("用这份")), 9, Fs)
                        ])
                      ]))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])
                ])
              ])
            ])) : De.value ? (e.openBlock(), e.createElementBlock("p", Ps, [
              t[115] || (t[115] = e.createElementVNode(
                "i",
                { class: "ri-information-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(De.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.unref(a).sections.length ? (e.openBlock(), e.createElementBlock("div", qs, [
              e.createElementVNode("header", Ws, [
                e.createElementVNode("strong", null, [
                  t[116] || (t[116] = e.createElementVNode(
                    "i",
                    { class: "ri-list-ordered" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(n.$t("章节大纲（{n} 章，可增删改）", { n: e.unref(a).sections.length })),
                    1
                    /* TEXT */
                  )
                ]),
                t[119] || (t[119] = e.createElementVNode(
                  "span",
                  { class: "grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode("button", {
                  type: "button",
                  class: "bw-btn sm",
                  onClick: yn
                }, [
                  t[117] || (t[117] = e.createElementVNode(
                    "i",
                    { class: "ri-add-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(n.$t("加一章")),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("button", {
                  type: "button",
                  class: "bw-btn sm primary",
                  disabled: g.value,
                  onClick: wn
                }, [
                  t[118] || (t[118] = e.createElementVNode(
                    "i",
                    { class: "ri-check-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(n.$t("大纲就这样")),
                    1
                    /* TEXT */
                  )
                ], 8, Gs)
              ]),
              e.createElementVNode("div", Hs, [
                e.createElementVNode("div", Js, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(e.unref(a).sections, (o, r) => (e.openBlock(), e.createElementBlock("div", {
                      key: o.id,
                      class: "bw-section"
                    }, [
                      e.createElementVNode("div", Zs, [
                        e.withDirectives(e.createElementVNode("select", {
                          "onUpdate:modelValue": (u) => o.level = u,
                          class: "bw-btn sm",
                          onChange: t[39] || (t[39] = (u) => e.unref(l).save())
                        }, [
                          e.createElementVNode(
                            "option",
                            Ys,
                            e.toDisplayString(n.$t("一级")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "option",
                            Qs,
                            e.toDisplayString(n.$t("二级")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "option",
                            er,
                            e.toDisplayString(n.$t("三级")),
                            1
                            /* TEXT */
                          )
                        ], 40, Xs), [
                          [
                            e.vModelSelect,
                            o.level,
                            void 0,
                            { number: !0 }
                          ]
                        ]),
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": (u) => o.title = u,
                          type: "text",
                          class: e.normalizeClass(["title", `lv${o.level}`]),
                          onChange: t[40] || (t[40] = (u) => e.unref(l).save())
                        }, null, 42, tr), [
                          [e.vModelText, o.title]
                        ]),
                        e.createElementVNode("label", nr, [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (u) => o.required = u,
                            type: "checkbox",
                            onChange: t[41] || (t[41] = (u) => e.unref(l).save())
                          }, null, 40, or), [
                            [e.vModelCheckbox, o.required]
                          ]),
                          e.createTextVNode(
                            e.toDisplayString(n.$t("必备")),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("button", {
                          type: "button",
                          class: "bw-btn sm",
                          disabled: r === 0,
                          onClick: (u) => bt(r, -1)
                        }, [...t[120] || (t[120] = [
                          e.createElementVNode(
                            "i",
                            { class: "ri-arrow-up-line" },
                            null,
                            -1
                            /* CACHED */
                          )
                        ])], 8, lr),
                        e.createElementVNode("button", {
                          type: "button",
                          class: "bw-btn sm",
                          disabled: r === e.unref(a).sections.length - 1,
                          onClick: (u) => bt(r, 1)
                        }, [...t[121] || (t[121] = [
                          e.createElementVNode(
                            "i",
                            { class: "ri-arrow-down-line" },
                            null,
                            -1
                            /* CACHED */
                          )
                        ])], 8, ar),
                        e.createElementVNode("button", {
                          type: "button",
                          class: "bw-btn sm danger",
                          onClick: (u) => kn(o.id)
                        }, [...t[122] || (t[122] = [
                          e.createElementVNode(
                            "i",
                            { class: "ri-delete-bin-line" },
                            null,
                            -1
                            /* CACHED */
                          )
                        ])], 8, sr)
                      ]),
                      o.guide ? (e.openBlock(), e.createElementBlock("div", rr, [
                        e.createElementVNode("p", ir, [
                          t[123] || (t[123] = e.createElementVNode(
                            "i",
                            { class: "ri-quill-pen-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(o.guide),
                            1
                            /* TEXT */
                          )
                        ])
                      ])) : e.createCommentVNode("v-if", !0)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          _: 1
          /* STABLE */
        }, 8, ["title", "hint", "icon", "runtime", "is-current"]),
        e.createCommentVNode(" ── 第 4 步：公司资料与资格自检 ── "),
        e.createVNode(ee, {
          "step-key": "company",
          index: 3,
          title: e.unref(l).metas[3].title,
          hint: e.unref(l).metas[3].hint,
          icon: e.unref(l).metas[3].icon,
          runtime: e.unref(l).runtime.company,
          "is-current": e.unref(l).currentKey.value === "company"
        }, {
          default: e.withCtx(() => [
            e.createElementVNode("div", cr, [
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn primary",
                disabled: g.value,
                onClick: t[42] || (t[42] = (o) => yt(!1))
              }, [
                t[124] || (t[124] = e.createElementVNode(
                  "i",
                  { class: "ri-database-2-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(e.unref(a).company.length ? n.$t("重新从知识库读取（保留我手填的）") : n.$t("从知识库读取公司资料")),
                  1
                  /* TEXT */
                )
              ], 8, dr),
              re.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "bw-btn",
                disabled: g.value,
                title: n.$t("把手填的值全部丢掉，一律用知识库里的"),
                onClick: t[43] || (t[43] = (o) => yt(!0))
              }, [
                t[125] || (t[125] = e.createElementVNode(
                  "i",
                  { class: "ri-refresh-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(n.$t("用知识库覆盖手填（{n} 项）", { n: re.value })),
                  1
                  /* TEXT */
                )
              ], 8, ur)) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn",
                onClick: wt
              }, [
                t[126] || (t[126] = e.createElementVNode(
                  "i",
                  { class: "ri-book-2-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(n.$t("去知识库补资料")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.unref(a).company.length ? (e.openBlock(), e.createElementBlock("div", mr, [
              e.createElementVNode("header", pr, [
                e.createElementVNode("strong", null, [
                  t[127] || (t[127] = e.createElementVNode(
                    "i",
                    { class: "ri-building-2-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(n.$t("公司资料")),
                    1
                    /* TEXT */
                  )
                ]),
                t[128] || (t[128] = e.createElementVNode(
                  "span",
                  { class: "grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "span",
                  {
                    class: e.normalizeClass(["bw-chip static", Ie.value ? "warn" : "ok"])
                  },
                  e.toDisplayString(Ie.value ? n.$t("缺 {n} 项", { n: Ie.value }) : n.$t("都齐了")),
                  3
                  /* TEXT, CLASS */
                )
              ]),
              e.createElementVNode("div", vr, [
                e.createElementVNode("table", gr, [
                  e.createElementVNode("thead", null, [
                    e.createElementVNode("tr", null, [
                      e.createElementVNode(
                        "th",
                        null,
                        e.toDisplayString(n.$t("字段")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "th",
                        null,
                        e.toDisplayString(n.$t("值")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "th",
                        null,
                        e.toDisplayString(n.$t("来源")),
                        1
                        /* TEXT */
                      )
                    ])
                  ]),
                  e.createElementVNode("tbody", null, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(e.unref(a).company, (o) => (e.openBlock(), e.createElementBlock("tr", {
                        key: o.key
                      }, [
                        e.createElementVNode(
                          "td",
                          fr,
                          e.toDisplayString(o.label),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode("td", null, [
                          e.withDirectives(e.createElementVNode("textarea", {
                            "onUpdate:modelValue": (r) => o.value = r,
                            rows: "1",
                            onChange: (r) => hn(o)
                          }, null, 40, br), [
                            [e.vModelText, o.value]
                          ])
                        ]),
                        e.createElementVNode("td", wr, [
                          e.createElementVNode(
                            "span",
                            {
                              class: e.normalizeClass(["bw-chip static", o.from === "missing" ? "bad" : o.from === "manual" ? "" : "ok"])
                            },
                            e.toDisplayString(o.from === "knowledge" ? n.$t("知识库") : o.from === "manual" ? n.$t("手填") : n.$t("缺")),
                            3
                            /* TEXT, CLASS */
                          ),
                          o.source?.label ? (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            { key: 0 },
                            [
                              e.createTextVNode(
                                e.toDisplayString(o.source.label),
                                1
                                /* TEXT */
                              )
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
              ])
            ])) : e.createCommentVNode("v-if", !0),
            re.value ? (e.openBlock(), e.createElementBlock("p", yr, [
              t[129] || (t[129] = e.createElementVNode(
                "i",
                { class: "ri-information-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                " " + e.toDisplayString(n.$t("你手填了 {n} 项公司资料。", { n: re.value })) + " ",
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn sm",
                disabled: se.value,
                onClick: _n
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(se.value ? "ri-loader-4-line bw-spin" : "ri-database-2-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(n.$t("存进知识图谱（以后自动带出）")),
                  1
                  /* TEXT */
                )
              ], 8, kr)
            ])) : e.createCommentVNode("v-if", !0),
            e.unref(a).qualifications.length ? (e.openBlock(), e.createElementBlock("div", hr, [
              e.createElementVNode("header", Nr, [
                e.createElementVNode("strong", null, [
                  t[130] || (t[130] = e.createElementVNode(
                    "i",
                    { class: "ri-shield-check-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(n.$t("资格门槛逐条核对")),
                    1
                    /* TEXT */
                  )
                ]),
                t[131] || (t[131] = e.createElementVNode(
                  "span",
                  { class: "grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                nt.value ? (e.openBlock(), e.createElementBlock(
                  "span",
                  Vr,
                  e.toDisplayString(n.$t("{n} 条不满足", { n: nt.value })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                ot.value ? (e.openBlock(), e.createElementBlock(
                  "span",
                  Er,
                  e.toDisplayString(n.$t("{n} 条待确认", { n: ot.value })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("div", Sr, [
                e.createElementVNode("table", _r, [
                  e.createElementVNode("thead", null, [
                    e.createElementVNode("tr", null, [
                      e.createElementVNode(
                        "th",
                        null,
                        e.toDisplayString(n.$t("资格要求")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "th",
                        null,
                        e.toDisplayString(n.$t("结论")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "th",
                        null,
                        e.toDisplayString(n.$t("依据")),
                        1
                        /* TEXT */
                      )
                    ])
                  ]),
                  e.createElementVNode("tbody", null, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(e.unref(a).qualifications, (o) => (e.openBlock(), e.createElementBlock("tr", {
                        key: o.requirementId
                      }, [
                        e.createElementVNode(
                          "td",
                          null,
                          e.toDisplayString(o.text),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode("td", $r, [
                          e.withDirectives(e.createElementVNode("select", {
                            "onUpdate:modelValue": (r) => o.verdict = r,
                            onChange: t[44] || (t[44] = (r) => e.unref(l).save())
                          }, [
                            e.createElementVNode(
                              "option",
                              Cr,
                              e.toDisplayString(n.$t("满足")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "option",
                              Dr,
                              e.toDisplayString(n.$t("不满足")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "option",
                              Tr,
                              e.toDisplayString(n.$t("待确认")),
                              1
                              /* TEXT */
                            )
                          ], 40, Br), [
                            [e.vModelSelect, o.verdict]
                          ])
                        ]),
                        e.createElementVNode(
                          "td",
                          jr,
                          e.toDisplayString(o.evidence || o.note || "—"),
                          1
                          /* TEXT */
                        )
                      ]))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])
                ]),
                e.createElementVNode("p", Ar, [
                  t[132] || (t[132] = e.createElementVNode(
                    "i",
                    { class: "ri-information-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(n.$t("声明类条款（无违法记录、非关联投标这类）已自动判满足 —— 随标书出具承诺函即可；需要资质、业绩、报表等材料的条款只按知识库事实判断，拿不准一律标「待确认」，请人工过一遍。")),
                    1
                    /* TEXT */
                  )
                ])
              ])
            ])) : e.createCommentVNode("v-if", !0),
            Te.value.length ? (e.openBlock(), e.createElementBlock("div", Lr, [
              e.createElementVNode("header", zr, [
                e.createElementVNode("strong", null, [
                  t[133] || (t[133] = e.createElementVNode(
                    "i",
                    { class: "ri-file-list-3-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(n.$t("可作证明材料的知识库文档")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              e.createElementVNode("div", xr, [
                e.createElementVNode("ul", Ir, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(Te.value, (o) => (e.openBlock(), e.createElementBlock(
                      "li",
                      {
                        key: o.docId
                      },
                      e.toDisplayString(o.name) + " — " + e.toDisplayString(o.reason),
                      1
                      /* TEXT */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          _: 1
          /* STABLE */
        }, 8, ["title", "hint", "icon", "runtime", "is-current"]),
        e.createCommentVNode(" ── 第 5 步：逐章成文 ── "),
        e.createVNode(ee, {
          "step-key": "compose",
          index: 4,
          title: e.unref(l).metas[4].title,
          hint: e.unref(l).metas[4].hint,
          icon: e.unref(l).metas[4].icon,
          runtime: e.unref(l).runtime.compose,
          "is-current": e.unref(l).currentKey.value === "compose"
        }, {
          tools: e.withCtx(() => [
            e.createElementVNode(
              "span",
              Ur,
              e.toDisplayString(n.$t("{done} / {total} 章已完成", { done: Ue.value, total: e.unref(a).sections.length })),
              1
              /* TEXT */
            ),
            lt.value ? (e.openBlock(), e.createElementBlock(
              "span",
              Mr,
              e.toDisplayString(n.$t("{n} 处待补充", { n: lt.value })),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          default: e.withCtx(() => [
            e.createVNode(zt, {
              sections: e.unref(a).sections,
              busy: ae.value,
              remember: q.value,
              onApply: Nt,
              "onUpdate:remember": Le
            }, null, 8, ["sections", "busy", "remember"]),
            e.createElementVNode("div", Kr, [
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn primary",
                disabled: g.value || !Me.value,
                onClick: En
              }, [
                t[134] || (t[134] = e.createElementVNode(
                  "i",
                  { class: "ri-quill-pen-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(n.$t("按大纲逐章生成")),
                  1
                  /* TEXT */
                )
              ], 8, Rr),
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn",
                disabled: !fe.value,
                onClick: Sn
              }, [
                t[135] || (t[135] = e.createElementVNode(
                  "i",
                  { class: "ri-stop-circle-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(n.$t("停止")),
                  1
                  /* TEXT */
                )
              ], 8, Or),
              t[136] || (t[136] = e.createElementVNode(
                "span",
                { class: "grow" },
                null,
                -1
                /* CACHED */
              )),
              fe.value ? (e.openBlock(), e.createElementBlock(
                "span",
                Fr,
                e.toDisplayString(n.$t("正在写：{t}", { t: Ae.value })),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            Me.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Pr, [
              t[137] || (t[137] = e.createElementVNode(
                "i",
                { class: "ri-alert-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(n.$t("先完成前面几步：要有章节大纲，且 AI 大脑已配置。")),
                1
                /* TEXT */
              )
            ])),
            e.createElementVNode("div", qr, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(e.unref(a).sections, (o) => (e.openBlock(), e.createElementBlock(
                  "div",
                  {
                    key: o.id,
                    class: e.normalizeClass(["bw-section", `is-${o.state}`])
                  },
                  [
                    e.createElementVNode("div", Wr, [
                      e.createElementVNode(
                        "span",
                        {
                          class: e.normalizeClass(["title", `lv${o.level}`])
                        },
                        e.toDisplayString(o.title),
                        3
                        /* TEXT, CLASS */
                      ),
                      e.createElementVNode(
                        "span",
                        {
                          class: e.normalizeClass(["bw-chip static", o.state === "done" ? "ok" : o.state === "failed" ? "bad" : ""])
                        },
                        e.toDisplayString(e.unref(Qn)(o.state)),
                        3
                        /* TEXT, CLASS */
                      ),
                      o.wordCount ? (e.openBlock(), e.createElementBlock(
                        "span",
                        Gr,
                        e.toDisplayString(n.$t("{n} 字", { n: o.wordCount })),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      o.edited ? (e.openBlock(), e.createElementBlock(
                        "span",
                        Hr,
                        e.toDisplayString(n.$t("手工改过")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "bw-btn sm primary",
                        disabled: g.value || !Me.value,
                        onClick: (r) => ht(o.id)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(o.state === "running" ? "ri-loader-4-line bw-spin" : "ri-quill-pen-line")
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createTextVNode(
                          " " + e.toDisplayString(o.content ? n.$t("重写") : n.$t("生成")),
                          1
                          /* TEXT */
                        )
                      ], 8, Jr),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "bw-btn sm",
                        onClick: (r) => Nn(o.id)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(le.has(o.id) ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createTextVNode(
                          e.toDisplayString(n.$t("正文")),
                          1
                          /* TEXT */
                        )
                      ], 8, Zr)
                    ]),
                    o.state === "failed" && o.error ? (e.openBlock(), e.createElementBlock("p", Xr, [
                      t[138] || (t[138] = e.createElementVNode(
                        "i",
                        { class: "ri-error-warning-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(e.unref(_)(o.error)),
                        1
                        /* TEXT */
                      )
                    ])) : e.createCommentVNode("v-if", !0),
                    le.has(o.id) ? (e.openBlock(), e.createElementBlock("div", Yr, [
                      o.guide ? (e.openBlock(), e.createElementBlock("p", Qr, [
                        t[139] || (t[139] = e.createElementVNode(
                          "i",
                          { class: "ri-quill-pen-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(o.guide),
                          1
                          /* TEXT */
                        )
                      ])) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode("label", ei, [
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(n.$t("重写意见（可空）")),
                          1
                          /* TEXT */
                        ),
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": (r) => je[o.id] = r,
                          type: "text",
                          placeholder: n.$t("例：突出运维响应时效，补一段应急预案")
                        }, null, 8, ti), [
                          [e.vModelText, je[o.id]]
                        ])
                      ]),
                      e.withDirectives(e.createElementVNode("textarea", {
                        "onUpdate:modelValue": (r) => o.content = r,
                        placeholder: n.$t("这一章还没有正文。点「生成」让 AI 按招标要求写，或者直接在这里手写。"),
                        onChange: (r) => Vn(o)
                      }, null, 40, ni), [
                        [e.vModelText, o.content]
                      ]),
                      o.placeholders?.length ? (e.openBlock(), e.createElementBlock("div", oi, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(o.placeholders, (r) => (e.openBlock(), e.createElementBlock("span", {
                            key: r,
                            class: "bw-chip static warn"
                          }, [
                            t[140] || (t[140] = e.createElementVNode(
                              "i",
                              { class: "ri-error-warning-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(r),
                              1
                              /* TEXT */
                            )
                          ]))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])) : e.createCommentVNode("v-if", !0)
                    ])) : e.createCommentVNode("v-if", !0)
                  ],
                  2
                  /* CLASS */
                ))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ]),
          _: 1
          /* STABLE */
        }, 8, ["title", "hint", "icon", "runtime", "is-current"]),
        e.createCommentVNode(" ── 第 6 步：自检与导出 ── "),
        e.createVNode(ee, {
          "step-key": "review",
          index: 5,
          title: e.unref(l).metas[5].title,
          hint: e.unref(l).metas[5].hint,
          icon: e.unref(l).metas[5].icon,
          runtime: e.unref(l).runtime.review,
          "is-current": e.unref(l).currentKey.value === "review"
        }, {
          default: e.withCtx(() => [
            e.createElementVNode("div", li, [
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn primary",
                disabled: g.value,
                onClick: t[45] || (t[45] = (o) => Ve(!1))
              }, [
                t[141] || (t[141] = e.createElementVNode(
                  "i",
                  { class: "ri-shield-check-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(n.$t("运行投标前自检")),
                  1
                  /* TEXT */
                )
              ], 8, ai),
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn",
                disabled: g.value || !at.value,
                onClick: t[46] || (t[46] = (o) => Et(!0))
              }, [
                t[142] || (t[142] = e.createElementVNode(
                  "i",
                  { class: "ri-file-download-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(n.$t("导出草稿件")),
                  1
                  /* TEXT */
                )
              ], 8, si),
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn primary",
                disabled: g.value || !at.value || ye.value,
                title: ye.value ? n.$t("先处理掉阻断项") : "",
                onClick: t[47] || (t[47] = (o) => Et(!1))
              }, [
                t[143] || (t[143] = e.createElementVNode(
                  "i",
                  { class: "ri-verified-badge-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(n.$t("导出正式件")),
                  1
                  /* TEXT */
                )
              ], 8, ri)
            ]),
            e.createVNode(zt, {
              sections: e.unref(a).sections,
              busy: ae.value,
              remember: q.value,
              onApply: Nt,
              "onUpdate:remember": Le
            }, null, 8, ["sections", "busy", "remember"]),
            e.unref(a).compliance.length ? (e.openBlock(), e.createElementBlock("div", ii, [
              e.createElementVNode("header", ci, [
                e.createElementVNode("strong", null, [
                  t[144] || (t[144] = e.createElementVNode(
                    "i",
                    { class: "ri-list-check-3" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(n.$t("自检结果")),
                    1
                    /* TEXT */
                  )
                ]),
                we.value ? (e.openBlock(), e.createElementBlock("em", di, [
                  t[145] || (t[145] = e.createElementVNode(
                    "i",
                    { class: "ri-loader-4-line bw-spin" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(n.$t("重新自检中…")),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                t[146] || (t[146] = e.createElementVNode(
                  "span",
                  { class: "grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "span",
                  {
                    class: e.normalizeClass(["bw-chip static", ye.value ? "bad" : "ok"])
                  },
                  e.toDisplayString(ye.value ? n.$t("有阻断项，只能导草稿") : n.$t("可以导出正式件")),
                  3
                  /* TEXT, CLASS */
                )
              ]),
              e.createElementVNode("div", ui, [
                e.createElementVNode("table", mi, [
                  e.createElementVNode("tbody", null, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(e.unref(a).compliance, (o) => (e.openBlock(), e.createElementBlock("tr", {
                        key: o.id
                      }, [
                        e.createElementVNode("td", pi, [
                          e.createElementVNode(
                            "span",
                            {
                              class: e.normalizeClass(["bw-chip static", o.level === "blocker" ? "bad" : o.level === "warning" ? "warn" : "ok"])
                            },
                            e.toDisplayString(e.unref(Yn)(o.level)),
                            3
                            /* TEXT, CLASS */
                          )
                        ]),
                        e.createElementVNode("td", null, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(o.title),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "div",
                            vi,
                            e.toDisplayString(o.detail),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("td", gi, [
                          o.stepKey ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: "bw-btn sm",
                            onClick: (r) => e.unref(ne)(o.stepKey)
                          }, e.toDisplayString(n.$t("去处理")), 9, fi)) : e.createCommentVNode("v-if", !0),
                          o.level !== "ok" ? (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "bw-btn sm",
                            title: n.$t("我已核对过，这条不再阻断导出（自检表里仍会列出）"),
                            onClick: (r) => Bn(o.id)
                          }, [
                            t[147] || (t[147] = e.createElementVNode(
                              "i",
                              { class: "ri-checkbox-circle-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(n.$t("人工确认")),
                              1
                              /* TEXT */
                            )
                          ], 8, bi)) : $n(o.id) ? (e.openBlock(), e.createElementBlock("button", {
                            key: 2,
                            type: "button",
                            class: "bw-btn sm",
                            onClick: (r) => Cn(o.id)
                          }, [
                            t[148] || (t[148] = e.createElementVNode(
                              "i",
                              { class: "ri-arrow-go-back-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(n.$t("撤销确认")),
                              1
                              /* TEXT */
                            )
                          ], 8, wi)) : e.createCommentVNode("v-if", !0)
                        ])
                      ]))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])
                ])
              ])
            ])) : e.createCommentVNode("v-if", !0),
            e.unref(a).exports.length ? (e.openBlock(), e.createElementBlock("div", yi, [
              e.createElementVNode("header", ki, [
                e.createElementVNode("strong", null, [
                  t[149] || (t[149] = e.createElementVNode(
                    "i",
                    { class: "ri-folder-download-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(n.$t("已导出的文件")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              e.createElementVNode("div", hi, [
                e.createElementVNode("table", Ni, [
                  e.createElementVNode("tbody", null, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(e.unref(a).exports, (o, r) => (e.openBlock(), e.createElementBlock("tr", {
                        key: `${o.path}_${r}`
                      }, [
                        e.createElementVNode(
                          "td",
                          Vi,
                          e.toDisplayString(Pt(o.path)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode("td", Ei, [
                          e.createElementVNode(
                            "span",
                            {
                              class: e.normalizeClass(["bw-chip static", o.draft ? "warn" : "ok"])
                            },
                            e.toDisplayString(o.draft ? n.$t("草稿") : n.$t("正式")),
                            3
                            /* TEXT, CLASS */
                          )
                        ]),
                        e.createElementVNode(
                          "td",
                          Si,
                          e.toDisplayString(e.unref(At)(o.at)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode("td", _i, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "bw-btn sm",
                            onClick: (u) => e.unref(ve.openPath)(o.path)
                          }, [
                            t[150] || (t[150] = e.createElementVNode(
                              "i",
                              { class: "ri-external-link-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(n.$t("打开")),
                              1
                              /* TEXT */
                            )
                          ], 8, $i),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "bw-btn sm",
                            onClick: (u) => e.unref(ve.openPath)(o.path, !0)
                          }, [
                            t[151] || (t[151] = e.createElementVNode(
                              "i",
                              { class: "ri-folder-open-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(n.$t("所在文件夹")),
                              1
                              /* TEXT */
                            )
                          ], 8, Bi)
                        ])
                      ]))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])
                ])
              ])
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          _: 1
          /* STABLE */
        }, 8, ["title", "hint", "icon", "runtime", "is-current"])
      ])) : e.createCommentVNode("v-if", !0)
    ]));
  }
});
export {
  Ci as default
};
