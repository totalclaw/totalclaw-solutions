const e = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue"];
if (!e) throw new Error("宿主模块未就绪：npm:vue");
e.default;
const Ze = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue-router"];
if (!Ze) throw new Error("宿主模块未就绪：npm:vue-router");
Ze.default;
const zt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/PageBackButton.vue"];
if (!zt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/PageBackButton.vue");
const Tn = zt.default;
let Et = 0;
const $e = e.reactive({});
function An(i) {
  Et += 1;
  const l = `stg${Et}`;
  return $e[l] = { active: i }, l;
}
function jn(i) {
  delete $e[i];
}
function St(i, l) {
  const c = $e[i];
  c && l && (c.active = l);
}
function Ln(i) {
  for (let l = i?.parentElement ?? null; l; l = l.parentElement) {
    const c = l.querySelector(":scope [data-step-tabs]");
    if (c && !i.contains(c)) return c.getAttribute("data-step-tabs") || "";
  }
  return "";
}
const Se = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/composables/useStepWatchdog.ts"];
if (!Se) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/composables/useStepWatchdog.ts");
Se.default;
const s = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/i18n.ts"];
if (!s) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/i18n.ts");
s.default;
const zn = ["aria-label", "data-step-tabs"], xn = { class: "bw-progress__meta" }, In = {
  key: 1,
  class: "bw-progress__live ok"
}, Un = {
  key: 2,
  class: "bw-progress__live bad"
}, Mn = {
  class: "bw-tabs",
  role: "tablist"
}, Kn = ["aria-selected", "onClick"], Rn = { class: "n" }, On = {
  key: 0,
  class: "ri-check-line"
}, Fn = { class: "tx" }, Pn = { key: 0 }, qn = 240, Wn = /* @__PURE__ */ e.defineComponent({
  __name: "BwProgress",
  props: {
    metas: {},
    runtime: {},
    currentKey: {},
    live: {}
  },
  emits: ["jump"],
  setup(i, { emit: l }) {
    const c = i, d = l, a = e.computed(() => Math.max(0, c.metas.findIndex((m) => m.key === c.currentKey))), g = e.computed(() => c.metas.filter((m) => c.runtime[m.key]?.state === "done").length), L = e.computed(() => {
      const m = c.metas.find((N) => c.runtime[N.key]?.state === "running");
      return m ? c.runtime[m.key] : null;
    }), h = e.computed(() => !!L.value), k = e.computed(() => c.metas.findIndex((m) => c.runtime[m.key]?.state === "failed")), V = Se.useStepWatchdog({
      running: () => h.value,
      startedAt: () => L.value?.startedAt,
      estimateMs: () => qn * 1e3,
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
    e.onBeforeUnmount(() => jn(b)), e.watch(a, (m) => {
      f.value = m + 1, St(b, c.metas[m]?.key || "");
    });
    function w(m) {
      f.value = m, St(b, c.metas[m - 1]?.key || "");
      const N = c.metas[m - 1]?.key;
      N && d("jump", N);
    }
    const E = e.computed(() => {
      const m = V.elapsedSec.value, N = m >= 3 ? ` · ${Se.formatStepDuration(m)}` : "";
      return V.suspect.value ? `${N} · ${s.t("可能已超时")}` : N;
    });
    return (m, N) => (e.openBlock(), e.createElementBlock("nav", {
      class: e.normalizeClass(["bw-progress", { busy: h.value }]),
      "aria-label": m.$t("流程进度"),
      "data-step-tabs": e.unref(b)
    }, [
      e.createElementVNode("div", xn, [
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
        )) : g.value === i.metas.length ? (e.openBlock(), e.createElementBlock("em", In, [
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
        ])) : k.value >= 0 ? (e.openBlock(), e.createElementBlock("em", Un, [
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
      e.createElementVNode("div", Mn, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList($.value, (y) => (e.openBlock(), e.createElementBlock("button", {
            key: y.id,
            type: "button",
            role: "tab",
            class: e.normalizeClass(["bw-tab", { on: f.value === y.id, done: y.done, running: y.running, failed: y.failed }]),
            "aria-selected": f.value === y.id,
            onClick: (T) => w(y.id)
          }, [
            e.createElementVNode("span", Rn, [
              y.done ? (e.openBlock(), e.createElementBlock("i", On)) : (e.openBlock(), e.createElementBlock(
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
            e.createElementVNode("span", Fn, [
              e.createTextVNode(
                e.toDisplayString(y.label),
                1
                /* TEXT */
              ),
              y.sub ? (e.openBlock(), e.createElementBlock(
                "small",
                Pn,
                e.toDisplayString(y.sub),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])
          ], 10, Kn))),
          128
          /* KEYED_FRAGMENT */
        ))
      ])
    ], 10, zn));
  }
}), Be = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/stores/notification.ts"];
if (!Be) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/stores/notification.ts");
Be.default;
const Xe = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/ipcPlain.ts"];
if (!Xe) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/ipcPlain.ts");
Xe.default;
const Ye = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/humanize.ts"];
if (!Ye) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/humanize.ts");
Ye.default;
const me = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts"];
if (!me) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts");
me.default;
function _t() {
  return s.t("未命名投标项目");
}
function Ge(i) {
  const l = String(i || "").replace(/\.(pdf|docx?|wps|txt|html?)$/i, "").replace(/\s+/g, " ").trim();
  if (!l) return "";
  let c = l.replace(/[（(]\s*(第[一二三四五六七八九十\d]+次|二次|重新招标|重招|更正|变更)\s*[)）]\s*$/u, "").replace(/(的)?(公开招标|邀请招标|竞争性磋商|竞争性谈判|单一来源(采购)?|询价|比选|竞价|招标|采购|磋商|谈判)?(资格预审)?(公告|公示|文件)\s*$/u, "").replace(/[（(]\s*(第[一二三四五六七八九十\d]+次|二次|重新招标|重招)\s*[)）]\s*$/u, "").replace(/[-—_·:：\s]+$/u, "").trim();
  return c.length < 4 && (c = l), c.slice(0, 80);
}
function Gn() {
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
let He = null, $t = null;
function B() {
  const i = window.electronAPI?.workbenches?.bidWriter;
  if (!i) return i;
  if (He && $t === i) return He;
  const l = {};
  for (const c of Object.keys(i)) {
    const d = i[c];
    if (typeof d != "function" || c === "onEvent") {
      l[c] = d;
      continue;
    }
    l[c] = (...a) => d(...a.map((g) => Xe.toPlain(g)));
  }
  return He = l, $t = i, l;
}
function _(i, l) {
  return i ? Ye.humanizeErrorMessage(i, l || s.t("操作失败，请稍后重试")) : l || s.t("未知错误");
}
function Bt(i, l) {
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
const z = Gn(), q = e.reactive(
  Object.fromEntries(z.map((i) => [i.key, { state: "todo" }]))
), ce = e.ref("notice"), S = e.ref({ version: 1, projects: [], currentId: "" }), Ct = e.ref(!1), O = e.ref(""), Z = e.ref(""), de = e.ref(""), Ve = e.ref(
  { docCount: 0, builtCount: 0, factCount: 0 }
), Dt = e.ref(!1), Hn = e.ref(null);
let W = null;
function Jn() {
  const i = e.computed(
    () => S.value.projects.find((p) => p.id === S.value.currentId) || null
  );
  function l(p, v) {
    Object.assign(q[p], v);
  }
  function c(p) {
    l(p, { state: "running", error: void 0, startedAt: Date.now() }), ce.value = p, Q(p);
  }
  function d(p, v) {
    l(p, { state: "done", summary: v, error: void 0 });
    const C = z.findIndex((x) => x.key === p);
    z[C + 1] && (ce.value = z[C + 1].key), k();
  }
  function a(p, v) {
    l(p, { state: "failed", error: _(v) }), ce.value = p, Q(p), k();
  }
  function g(p) {
    l(p, { state: "todo", error: void 0, summary: void 0 });
  }
  function L(p) {
    const v = z.findIndex((C) => C.key === p);
    z.slice(v + 1).forEach((C) => {
      q[C.key].state !== "todo" && g(C.key);
    });
  }
  function h() {
    return z.some((p) => q[p.key].state === "running");
  }
  function k() {
    const p = i.value;
    p && (p.stepState = Object.fromEntries(z.map((v) => [v.key, { ...q[v.key] }])), E());
  }
  function V() {
    const p = i.value;
    for (const v of z) {
      const C = p?.stepState?.[v.key];
      Object.assign(q[v.key], C ? { state: C.state === "running" ? "todo" : C.state, summary: C.summary, error: C.error, startedAt: void 0 } : { state: "todo", summary: void 0, error: void 0, startedAt: void 0 });
    }
    ce.value = z.find((v) => q[v.key].state !== "done")?.key || "review";
  }
  async function $() {
    const p = B();
    if (!p?.stateGet) throw new Error(s.t("当前环境不支持标书工作台"));
    const v = await p.stateGet();
    if (S.value = v?.state?.projects ? v.state : { version: 1, projects: [], currentId: "" }, Ct.value = !!v?.llmReady, O.value = String(v?.defaultBidder || ""), Z.value = String(v?.docRoot || ""), de.value = String(v?.defaultDocRoot || ""), Ve.value = v?.knowledge || { docCount: 0, builtCount: 0, factCount: 0 }, S.value.projects.length)
      S.value.projects.some((x) => x.id === S.value.currentId) || (S.value.currentId = S.value.projects[0].id);
    else {
      const x = Bt(s.t("未命名投标项目"), O.value);
      S.value.projects.push(x), S.value.currentId = x.id;
    }
    const C = S.value.projects.find((x) => x.id === S.value.currentId);
    C && !String(C.bidder || "").trim() && O.value && (C.bidder = O.value, E()), Dt.value = !0, V();
  }
  async function f() {
    const v = await B().stateGet();
    return O.value = String(v?.defaultBidder || ""), Ve.value = v?.knowledge || { docCount: 0, builtCount: 0, factCount: 0 }, Z.value = String(v?.docRoot || Z.value), de.value = String(v?.defaultDocRoot || de.value), { companyName: O.value, ...Ve.value };
  }
  async function b() {
    const v = await B().pickRoot();
    return v?.docRoot && (Z.value = String(v.docRoot)), v?.defaultDocRoot && (de.value = String(v.defaultDocRoot)), { ok: !!v?.ok, error: v?.error };
  }
  async function w() {
    const v = await B().setRoot({ path: "" });
    v?.docRoot && (Z.value = String(v.docRoot));
  }
  function E() {
    const p = i.value;
    p && (p.updatedAt = Date.now()), W && window.clearTimeout(W), W = window.setTimeout(() => {
      W = null, m().catch((v) => Be.useNotificationStore().error(_(v)));
    }, 600);
  }
  async function m() {
    W && (window.clearTimeout(W), W = null);
    const p = B();
    if (!p?.stateSave) throw new Error(s.t("标书保存接口不可用"));
    const v = await p.stateSave({ state: S.value });
    if (!v?.ok) throw new Error(v?.error || s.t("标书保存失败"));
  }
  function N(p) {
    const v = Bt(p, O.value);
    S.value.projects.unshift(v), S.value.currentId = v.id, V(), E();
  }
  function y(p) {
    S.value.currentId = p, V(), E();
  }
  function T(p) {
    S.value.projects = S.value.projects.filter((v) => v.id !== p), S.value.projects.length ? S.value.currentId === p && y(S.value.projects[0].id) : N(s.t("未命名投标项目")), E();
  }
  return {
    metas: z,
    runtime: q,
    currentKey: ce,
    state: S,
    project: i,
    llmReady: Ct,
    defaultBidder: O,
    loaded: Dt,
    live: Hn,
    docRoot: Z,
    defaultDocRoot: de,
    knowledge: Ve,
    start: c,
    done: d,
    fail: a,
    reset: g,
    resetAfter: L,
    isRunning: h,
    persistStepState: k,
    restoreStepState: V,
    load: $,
    save: E,
    saveNow: m,
    createProject: N,
    switchProject: y,
    removeProject: T,
    refreshKnowledge: f,
    pickDocRoot: b,
    resetDocRoot: w
  };
}
async function Q(i) {
  await e.nextTick();
  const l = document.querySelector(`[data-bw-step="${i}"]`);
  if (l)
    try {
      l.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch {
      l.scrollIntoView();
    }
}
function Zn(i) {
  const l = B();
  return l?.onEvent ? l.onEvent(i) || (() => {
  }) : () => {
  };
}
function Tt(i) {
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
function Xn(i) {
  switch (i) {
    case "blocker":
      return s.t("阻断");
    case "warning":
      return s.t("提醒");
    default:
      return s.t("通过");
  }
}
function Yn(i) {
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
function Qn() {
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
async function Je(i, l) {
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
const eo = ["data-bw-step"], to = { class: "bw-step__head" }, no = { class: "bw-step__no" }, oo = {
  key: 0,
  class: "ri-check-line"
}, lo = {
  key: 1,
  class: "ri-loader-4-line bw-spin"
}, ao = {
  key: 2,
  class: "ri-close-line"
}, so = { class: "bw-step__title" }, ro = { class: "bw-step__tools" }, io = {
  key: 0,
  class: "bw-step__msg bad"
}, co = {
  key: 1,
  class: "bw-step__msg ok"
}, uo = {
  key: 2,
  class: "bw-step__body"
}, X = /* @__PURE__ */ e.defineComponent({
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
      d.value = Ln(c.value), a.value = !0;
    });
    const g = e.computed(() => {
      if (!a.value) return !1;
      const h = d.value ? $e[d.value] : null;
      return !h || !h.active || h.active === l.stepKey;
    }), L = e.ref(!1);
    return e.watch(g, (h) => {
      h && (L.value = !0);
    }), (h, k) => e.withDirectives((e.openBlock(), e.createElementBlock("article", {
      ref_key: "root",
      ref: c,
      class: e.normalizeClass(["bw-step", [`is-${i.runtime.state}`, { current: i.isCurrent }]]),
      "data-bw-step": i.stepKey
    }, [
      e.createElementVNode("header", to, [
        e.createElementVNode("span", no, [
          i.runtime.state === "done" ? (e.openBlock(), e.createElementBlock("i", oo)) : i.runtime.state === "running" ? (e.openBlock(), e.createElementBlock("i", lo)) : i.runtime.state === "failed" ? (e.openBlock(), e.createElementBlock("i", ao)) : (e.openBlock(), e.createElementBlock(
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
        e.createElementVNode("div", so, [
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
        e.createElementVNode("div", ro, [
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
      i.runtime.state === "failed" && i.runtime.error ? (e.openBlock(), e.createElementBlock("p", io, [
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
      ])) : i.runtime.state === "done" && i.runtime.summary ? (e.openBlock(), e.createElementBlock("p", co, [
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
      L.value ? (e.openBlock(), e.createElementBlock("div", uo, [
        e.renderSlot(h.$slots, "default")
      ])) : e.createCommentVNode("v-if", !0)
    ], 10, eo)), [
      [e.vShow, g.value]
    ]);
  }
}), xt = /【待补充[:：]/, mo = /【/;
function po() {
  return new RegExp(`${xt.source}([^】]{1,60})】`, "g");
}
function It(i) {
  const l = i.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:${xt.source}|${mo.source})${l}】`, "g");
}
function jt(i) {
  const l = [];
  for (const c of String(i || "").matchAll(po())) l.push(c[1].trim());
  return [...new Set(l)];
}
const vo = [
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
function go(i) {
  const l = String(i || "").trim();
  return vo.find(([c]) => c.test(l))?.[1]() || l;
}
const fo = {
  key: 0,
  class: "bw-panel bw-gaps"
}, bo = { class: "bw-panel__head" }, wo = { class: "bw-muted" }, yo = ["title"], ko = ["disabled"], ho = { class: "bw-panel__body" }, No = { class: "bw-table" }, Vo = {
  key: 0,
  class: "bw-muted"
}, Eo = {
  key: 1,
  class: "bw-gap__ctx"
}, So = ["onUpdate:modelValue", "placeholder"], _o = {
  key: 0,
  class: "bw-muted bw-gap__eg"
}, $o = { class: "bw-muted" }, Bo = /* @__PURE__ */ e.defineComponent({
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
    }), L = [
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
      return L.find(([b]) => b.test(f))?.[1]();
    }
    const k = e.computed(() => {
      const f = /* @__PURE__ */ new Map();
      for (const b of c.sections) {
        const w = String(b.content || "");
        for (const E of b.placeholders || []) {
          const m = String(E || "").trim();
          if (!m) continue;
          const N = go(m), y = f.get(N) || { label: N, raw: [], count: 0, sections: [], example: h(N) };
          if (y.count += 1, y.raw.includes(m) || y.raw.push(m), y.sections.includes(b.title) || y.sections.push(b.title), !y.context && w) {
            const T = It(m).exec(w);
            if (T) {
              const p = T.index;
              y.context = {
                before: w.slice(Math.max(0, p - 34), p).replace(/\s+/g, " "),
                after: w.slice(p + T[0].length, p + T[0].length + 34).replace(/\s+/g, " ")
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
    return (f, b) => k.value.length ? (e.openBlock(), e.createElementBlock("section", fo, [
      e.createElementVNode("header", bo, [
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
          wo,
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
        ], 10, yo),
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
        ], 8, ko)
      ]),
      e.createElementVNode("div", ho, [
        e.createElementVNode("table", No, [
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
                    Vo,
                    e.toDisplayString(f.$t("（{n} 处）", { n: w.count })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  e.createCommentVNode(" 只给一个字段名（「单价」「比例」「体系认证」）用户不知道填什么，把正文原句摆出来 "),
                  w.context ? (e.openBlock(), e.createElementBlock("div", Eo, [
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
                  }, null, 40, So), [
                    [e.vModelText, a[w.label]]
                  ]),
                  w.example ? (e.openBlock(), e.createElementBlock(
                    "div",
                    _o,
                    e.toDisplayString(f.$t("例：{e}", { e: w.example })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("td", $o, [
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
}), Co = (i, l) => {
  const c = i.__vccOpts || i;
  for (const [d, a] of l)
    c[d] = a;
  return c;
}, Lt = /* @__PURE__ */ Co(Bo, [["__scopeId", "data-v-205a9d12"]]), ue = "__custom__", Do = [
  ["中国政府采购网", "http://www.ccgp.gov.cn/"],
  ["全国公共资源交易平台", "http://www.ggzy.gov.cn/"],
  ["中国招标投标公共服务平台", "https://www.cebpubservice.com/"]
], To = [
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
], jo = [
  ["深圳", "http://ccgp-shenzhen.gov.cn/"],
  ["大连", "http://www.ccgp-dalian.gov.cn/"],
  ["青岛", "http://www.ccgp-qingdao.gov.cn/qdsite/"],
  ["宁波", "https://www.ccgp-ningbo.gov.cn/"],
  ["厦门", "http://ccgp-xiamen.gov.cn/"]
];
function Ut() {
  const i = (c) => s.t("{region}政府采购网", { region: c }), l = (c) => s.t("{region}公共资源交易平台", { region: c });
  return [
    { id: "national", label: s.t("全国平台"), sites: Do.map(([c, d]) => ({ group: "national", name: c, url: d })) },
    { id: "central", label: s.t("中央单位采购"), sites: To.map(([c, d]) => ({ group: "central", name: c, url: d })) },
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
      sites: jo.map(([c, d]) => ({ group: "cities", name: i(c), url: d }))
    }
  ];
}
function Lo() {
  return Ut().flatMap((i) => i.sites);
}
function _e(i) {
  const l = String(i || "").trim();
  if (!l) return "";
  try {
    return new URL(/^https?:\/\//i.test(l) ? l : `https://${l}`).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}
function Ee(i) {
  const l = _e(i);
  return l && Lo().find((c) => _e(c.url) === l) || null;
}
function zo(i) {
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
const xo = { class: "bw-workbench" }, Io = { class: "bw-hero" }, Uo = { class: "bw-hero__copy" }, Mo = { class: "bw-hero__eyebrow" }, Ko = { class: "bw-hero__sub" }, Ro = ["aria-label"], Oo = { class: "bw-setup__row" }, Fo = { class: "bw-setup__label" }, Po = { class: "bw-setup__ctrl" }, qo = ["value", "disabled"], Wo = ["value"], Go = ["disabled"], Ho = ["disabled"], Jo = ["aria-expanded"], Zo = ["aria-label"], Xo = { class: "bw-setup__row" }, Yo = { class: "bw-setup__label" }, Qo = { class: "bw-setup__ctrl" }, el = ["title"], tl = { class: "bw-path__text" }, nl = ["disabled"], ol = ["disabled"], ll = ["disabled"], al = { class: "bw-setup__hint" }, sl = { class: "bw-setup__row" }, rl = { class: "bw-setup__label" }, il = { class: "bw-setup__ctrl" }, cl = ["aria-checked", "title"], dl = { class: "bw-setup__hint" }, ul = {
  key: 0,
  class: "bw-setup__meta"
}, ml = {
  key: 0,
  class: "bw-note warn"
}, pl = {
  key: 1,
  class: "bw-steps"
}, vl = {
  key: 0,
  class: "bw-chip static ok"
}, gl = { class: "bw-form" }, fl = { class: "bw-field wide" }, bl = { class: "bw-field__head" }, wl = { class: "bw-inline" }, yl = ["value"], kl = { value: "" }, hl = ["label"], Nl = ["value"], Vl = ["label"], El = ["value"], Sl = ["disabled", "title"], _l = {
  key: 0,
  class: "bw-field wide"
}, $l = { class: "bw-field wide" }, Bl = { class: "bw-field__head" }, Cl = {
  key: 0,
  class: "bw-muted"
}, Dl = { class: "bw-inline" }, Tl = ["placeholder"], Al = ["disabled"], jl = { class: "bw-alt-entry" }, Ll = { class: "bw-muted" }, zl = ["disabled"], xl = ["disabled"], Il = {
  key: 0,
  class: "bw-searchlog"
}, Ul = { class: "bw-searchlog__head" }, Ml = ["disabled"], Kl = ["aria-label"], Rl = {
  key: 1,
  class: "bw-hitbox"
}, Ol = { class: "bw-hitbox__head" }, Fl = { class: "bw-hitbox__title" }, Pl = { key: 0 }, ql = { key: 1 }, Wl = { class: "bw-hitbox__stat ok" }, Gl = { class: "bw-hitbox__stat" }, Hl = ["title"], Jl = { class: "bw-hitbox__tools" }, Zl = { class: "bw-check" }, Xl = ["aria-label"], Yl = ["onClick"], Ql = ["checked", "aria-label", "onChange"], ea = { class: "bw-hit__main" }, ta = { class: "bw-hit__title" }, na = { class: "bw-hit__no" }, oa = { class: "bw-hit__meta" }, la = { class: "bw-hit__src" }, aa = { key: 0 }, sa = {
  key: 1,
  class: "bw-tag ok"
}, ra = {
  key: 2,
  class: "bw-tag"
}, ia = {
  key: 3,
  class: "bw-tag"
}, ca = ["title"], da = {
  key: 5,
  class: "bw-tag brand"
}, ua = {
  key: 0,
  class: "bw-hit__snippet"
}, ma = { class: "bw-hit__actions" }, pa = ["title", "onClick"], va = ["disabled", "title"], ga = ["disabled", "onClick"], fa = {
  key: 0,
  class: "bw-note"
}, ba = ["aria-label"], wa = ["disabled", "aria-label"], ya = {
  key: 0,
  class: "bw-pager__gap"
}, ka = ["aria-current", "onClick"], ha = ["disabled", "aria-label"], Na = { class: "bw-pager__info" }, Va = {
  key: 2,
  class: "bw-note warn"
}, Ea = { class: "bw-field wide" }, Sa = ["placeholder"], _a = {
  key: 0,
  class: "bw-note warn"
}, $a = {
  key: 1,
  class: "bw-note warn"
}, Ba = ["disabled"], Ca = {
  key: 2,
  class: "bw-panel"
}, Da = { class: "bw-panel__head" }, Ta = ["href"], Aa = { class: "bw-panel__body" }, ja = { class: "bw-form" }, La = { class: "bw-field" }, za = { class: "bw-field" }, xa = { class: "bw-field" }, Ia = { class: "bw-field" }, Ua = { class: "bw-field" }, Ma = { class: "bw-field" }, Ka = { class: "bw-field" }, Ra = { class: "bw-field" }, Oa = {
  key: 3,
  class: "bw-panel"
}, Fa = { class: "bw-panel__head" }, Pa = { class: "bw-panel__body" }, qa = { class: "bw-muted" }, Wa = ["href"], Ga = { class: "bw-note" }, Ha = {
  key: 4,
  class: "bw-panel"
}, Ja = { class: "bw-panel__head" }, Za = { class: "bw-panel__body" }, Xa = { class: "bw-table" }, Ya = { class: "num" }, Qa = ["onUpdate:modelValue"], es = ["value"], ts = ["onUpdate:modelValue"], ns = { class: "num" }, os = { class: "num" }, ls = ["onClick"], as = {
  key: 0,
  class: "bw-note info"
}, ss = {
  key: 1,
  class: "bw-note warn"
}, rs = { class: "bw-form" }, is = { class: "bw-field" }, cs = {
  key: 0,
  class: "bw-field__tag"
}, ds = ["placeholder"], us = { class: "bw-field" }, ms = { class: "bw-inline" }, ps = ["placeholder"], vs = ["disabled", "title"], gs = { class: "bw-field" }, fs = { value: "zh-CN" }, bs = { class: "bw-field wide" }, ws = { class: "bw-field__head" }, ys = {
  key: 0,
  class: "bw-muted"
}, ks = {
  key: 1,
  class: "bw-muted"
}, hs = ["disabled"], Ns = ["placeholder"], Vs = {
  key: 2,
  class: "bw-note warn"
}, Es = { class: "bw-chips" }, Ss = ["disabled", "onClick"], _s = { class: "bw-note" }, $s = { class: "bw-hero__actions" }, Bs = ["disabled"], Cs = {
  key: 0,
  class: "bw-chip static ok"
}, Ds = { class: "bw-hero__actions" }, Ts = ["disabled"], As = ["disabled"], js = ["disabled"], Ls = { class: "bw-note" }, zs = {
  key: 0,
  class: "bw-panel"
}, xs = { class: "bw-panel__head" }, Is = { class: "bw-panel__body" }, Us = { class: "bw-table" }, Ms = { class: "bw-muted" }, Ks = { class: "num" }, Rs = ["disabled", "onClick"], Os = {
  key: 1,
  class: "bw-note info"
}, Fs = {
  key: 2,
  class: "bw-panel"
}, Ps = { class: "bw-panel__head" }, qs = ["disabled"], Ws = { class: "bw-panel__body" }, Gs = { class: "bw-sections" }, Hs = { class: "bw-section__head" }, Js = ["onUpdate:modelValue"], Zs = { value: 1 }, Xs = { value: 2 }, Ys = { value: 3 }, Qs = ["onUpdate:modelValue"], er = { class: "bw-chip static" }, tr = ["onUpdate:modelValue"], nr = ["disabled", "onClick"], or = ["disabled", "onClick"], lr = ["onClick"], ar = {
  key: 0,
  class: "bw-section__body"
}, sr = { class: "bw-note" }, rr = { class: "bw-hero__actions" }, ir = ["disabled"], cr = ["disabled", "title"], dr = {
  key: 0,
  class: "bw-panel"
}, ur = { class: "bw-panel__head" }, mr = { class: "bw-panel__body" }, pr = { class: "bw-table" }, vr = { class: "num" }, gr = ["onUpdate:modelValue", "onChange"], fr = { class: "num bw-muted" }, br = {
  key: 1,
  class: "bw-note"
}, wr = ["disabled"], yr = {
  key: 2,
  class: "bw-panel"
}, kr = { class: "bw-panel__head" }, hr = {
  key: 0,
  class: "bw-chip static bad"
}, Nr = {
  key: 1,
  class: "bw-chip static warn"
}, Vr = { class: "bw-panel__body" }, Er = { class: "bw-table" }, Sr = { class: "num" }, _r = ["onUpdate:modelValue"], $r = { value: "met" }, Br = { value: "unmet" }, Cr = { value: "unknown" }, Dr = { class: "bw-muted" }, Tr = { class: "bw-note" }, Ar = {
  key: 3,
  class: "bw-panel"
}, jr = { class: "bw-panel__head" }, Lr = { class: "bw-panel__body" }, zr = { class: "bw-muted" }, xr = { class: "bw-chip static" }, Ir = {
  key: 0,
  class: "bw-chip static warn"
}, Ur = { class: "bw-hero__actions" }, Mr = ["disabled"], Kr = ["disabled"], Rr = {
  key: 0,
  class: "bw-muted"
}, Or = {
  key: 0,
  class: "bw-note warn"
}, Fr = { class: "bw-sections" }, Pr = { class: "bw-section__head" }, qr = {
  key: 0,
  class: "bw-muted"
}, Wr = {
  key: 1,
  class: "bw-chip static"
}, Gr = ["disabled", "onClick"], Hr = ["onClick"], Jr = {
  key: 0,
  class: "bw-note bad",
  style: { padding: "0 10px 8px" }
}, Zr = {
  key: 1,
  class: "bw-section__body"
}, Xr = {
  key: 0,
  class: "bw-note"
}, Yr = { class: "bw-field" }, Qr = ["onUpdate:modelValue", "placeholder"], ei = ["onUpdate:modelValue", "placeholder", "onChange"], ti = {
  key: 1,
  class: "bw-chips"
}, ni = { class: "bw-hero__actions" }, oi = ["disabled"], li = ["disabled"], ai = ["disabled", "title"], si = {
  key: 0,
  class: "bw-panel"
}, ri = { class: "bw-panel__head" }, ii = {
  key: 0,
  class: "bw-muted"
}, ci = { class: "bw-panel__body" }, di = { class: "bw-table" }, ui = { class: "num" }, mi = { class: "bw-muted" }, pi = { class: "num" }, vi = ["onClick"], gi = ["title", "onClick"], fi = ["onClick"], bi = {
  key: 1,
  class: "bw-panel"
}, wi = { class: "bw-panel__head" }, yi = { class: "bw-panel__body" }, ki = { class: "bw-table" }, hi = { class: "bw-mono" }, Ni = { class: "num" }, Vi = { class: "num bw-muted" }, Ei = { class: "num" }, Si = ["onClick"], _i = ["onClick"], Y = 5, $i = /* @__PURE__ */ e.defineComponent({
  __name: "BidWriterWorkbenchView",
  setup(i) {
    const l = Jn(), c = Ze.useRouter(), d = Be.useNotificationStore(), a = l.project, g = e.computed(() => l.isRunning()), L = Qn(), h = ["qualification", "scoring", "deliverable", "technical", "commercial", "format"], k = e.ref(""), V = e.ref([]), $ = e.ref(""), f = e.ref(""), b = e.ref([]), w = e.ref(""), E = e.ref(""), m = e.ref(!1), N = Ut(), y = e.ref(!1), T = e.ref(""), p = e.computed(() => {
      const n = a.value?.targetSite || "";
      return y.value ? ue : n ? Ee(n)?.url || ue : "";
    });
    function v(n) {
      const t = a.value;
      if (!t) return;
      const o = n.target.value;
      if (o === ue) {
        y.value = !0, T.value = t.targetSite && !Ee(t.targetSite) ? t.targetSite : "";
        return;
      }
      y.value = !1, t.targetSite = o, l.save();
    }
    function C() {
      const n = a.value;
      if (!n) return;
      const t = T.value.trim();
      if (!t) {
        n.targetSite = "", l.save();
        return;
      }
      const o = zo(t);
      if (!o) {
        d.error(s.t("这不像一个网址，请填完整，例如 https://zfcg.example.gov.cn"));
        return;
      }
      const r = Ee(o);
      n.targetSite = r ? r.url : o, T.value = r ? "" : o, y.value = !r, l.save();
    }
    function x() {
      const n = a.value?.targetSite;
      n && Je(n, `bid-writer-${_e(n) || "site"}`);
    }
    function pe() {
      y.value = !!(a.value?.targetSite && !Ee(a.value.targetSite)), T.value = y.value ? String(a.value?.targetSite || "") : "";
    }
    const ee = e.ref([]), Ce = e.ref(""), De = e.ref([]), te = e.reactive(/* @__PURE__ */ new Set()), Te = e.reactive({}), ve = e.ref(!1), Ae = e.ref(""), ge = e.ref(!1), ne = e.ref(!1), oe = e.ref(!1), fe = e.ref(!1);
    let F = null;
    const P = e.computed(() => a.value?.rememberGaps !== !1);
    function je(n) {
      const t = a.value;
      t && (t.rememberGaps = n, l.save());
    }
    const G = e.ref(!1), H = e.ref(!1), M = e.ref(!1);
    let K = null, Le = !1, ze = null;
    const J = e.computed(() => a.value?.notice?.requirements || []), Mt = e.computed(() => {
      const n = a.value, t = Ge(n?.notice?.title);
      return !!(n && t && n.name === t);
    }), Qe = e.computed(() => {
      const n = a.value?.notice;
      return !n || !(n.requirements?.length || n.buyer || n.bidDeadline) ? "" : [
        n.title || "",
        n.buyer ? s.t("采购人 {v}", { v: n.buyer }) : "",
        n.projectCode ? s.t("编号 {v}", { v: n.projectCode }) : "",
        n.bidDeadline ? s.t("截止 {v}", { v: n.bidDeadline }) : "",
        s.t("{n} 条要求", { n: n.requirements?.length || 0 })
      ].filter(Boolean).join(" · ");
    }), Kt = e.computed(() => {
      const n = a.value?.notice;
      if (!n) return !1;
      const t = /(提供|发送|查询|缴纳|上传|购买|获取|递交|参加)/.test(n.buyer || ""), o = !!n.budget && !/(元|万|亿)/.test(n.budget || ""), r = !!n.bidDeadline && !/\d{4}\s*[年\-/.]|\d{1,2}\s*[:：时]/.test(n.bidDeadline || "");
      return t || o || r;
    }), Rt = e.computed(() => {
      const n = a.value?.notice;
      return !!(n && (n.buyer || n.projectCode || n.budget || n.bidDeadline || n.text));
    }), Ot = e.computed(() => h.map((n) => ({ key: n, label: Tt(n), count: J.value.filter((t) => t.kind === n).length })).filter((n) => n.count > 0)), le = e.computed(() => (a.value?.company || []).filter((n) => n.from === "manual" && String(n.value || "").trim()).length), xe = e.computed(() => (a.value?.company || []).filter((n) => !String(n.value || "").trim()).length), et = e.computed(() => (a.value?.qualifications || []).filter((n) => n.verdict === "unmet").length), tt = e.computed(() => (a.value?.qualifications || []).filter((n) => n.verdict === "unknown").length), Ie = e.computed(() => (a.value?.sections || []).filter((n) => String(n.content || "").trim()).length), nt = e.computed(() => (a.value?.sections || []).reduce((n, t) => n + (t.placeholders?.length || 0), 0)), Ue = e.computed(() => !!a.value?.sections.length && l.llmReady.value), ot = e.computed(() => Ie.value > 0), be = e.computed(() => (a.value?.compliance || []).some((n) => n.level === "blocker"));
    function Ft(n) {
      return String(n || "").split(/[\\/]/).pop() || n;
    }
    const I = e.ref(!1), Me = e.ref(null);
    function lt(n) {
      I.value && Me.value && !Me.value.contains(n.target) && (I.value = !1);
    }
    function at(n) {
      n.key === "Escape" && I.value && (I.value = !1);
    }
    document.addEventListener("mousedown", lt), document.addEventListener("keydown", at);
    const Pt = e.computed(() => !!(l.docRoot.value && l.defaultDocRoot.value && l.docRoot.value !== l.defaultDocRoot.value)), qt = e.computed(() => {
      const n = a.value?.exports?.[0]?.path;
      return n || "";
    }), Ke = e.computed(() => {
      const n = l.knowledge.value;
      return l.defaultBidder.value ? "" : n.docCount ? n.builtCount ? n.factCount ? n.nearestName ? s.t("知识库里有{label}「{value}」，但没有公司全称。投标人必须写营业执照上的名称，到知识库补一条「公司名称」即可自动带出。", {
        label: n.nearestName.label,
        value: n.nearestName.value
      }) : s.t("知识库里有 {n} 条事实，但没认出公司名称：到知识库把「公司名称」这条补上即可自动带出。", { n: n.factCount }) : s.t("知识库图谱已形成但没抽出公司事实：确认导入的资料里有「公司名称 / 统一社会信用代码」这类标签，或到知识库手工补一条。") : s.t("知识库里有 {n} 份文档，但都还没形成知识图谱 —— 形成之后才能抽出公司事实。", { n: n.docCount }) : s.t("知识库里还没有文档：把营业执照、资质证书、公司简介导进去并「形成知识图谱」，投标人、信用代码、资质业绩就能自动带出来。");
    });
    let we = !1;
    e.onMounted(async () => {
      try {
        if (await l.load(), we) return;
        k.value = String(a.value?.notice?.text || ""), pe(), Fe(), V.value = a.value?.notice?.warnings || [], M.value = !!String(a.value?.goal || "").trim();
      } catch (n) {
        we || d.error(_(n));
      }
      we || (ze = Zn((n) => {
        if (m.value && n.stage === "fetch" && n.projectId === a.value?.id) {
          n.message && (U.value = [...U.value, n.message].slice(-400));
          const t = n.hits;
          Array.isArray(t) && (b.value = t, Oe());
        }
        l.live.value = { message: n.message, done: n.done, total: n.total }, n.done >= n.total && window.setTimeout(() => {
          l.isRunning() || (l.live.value = null);
        }, 800);
      }));
    }), e.onBeforeUnmount(() => {
      we = !0, document.removeEventListener("mousedown", lt), document.removeEventListener("keydown", at), K && (window.clearTimeout(K), K = null), F && (window.clearTimeout(F), F = null);
      try {
        ze?.(), ze = null;
      } catch {
      }
      l.saveNow().catch((n) => d.error(_(n)));
    });
    async function Wt() {
      try {
        const n = await l.pickDocRoot();
        n.error ? d.error(_(n.error, s.t("保存失败"))) : n.ok && d.success(s.t("以后导出的标书会放到：{p}", { p: l.docRoot.value }));
      } catch (n) {
        d.error(_(n));
      }
    }
    async function Gt() {
      try {
        await l.resetDocRoot(), d.success(s.t("已恢复默认存放位置"));
      } catch (n) {
        d.error(_(n));
      }
    }
    async function Ht() {
      const n = a.value;
      if (n) {
        ge.value = !0;
        try {
          const t = await l.refreshKnowledge();
          t.companyName ? (n.bidder = t.companyName, l.save(), d.success(s.t("已带出：{name}", { name: t.companyName }))) : d.warn(Ke.value || s.t("知识库里没有认出公司名称"));
        } catch (t) {
          d.error(_(t));
        } finally {
          ge.value = !1;
        }
      }
    }
    function Jt(n) {
      l.switchProject(n.target.value), M.value = !!String(a.value?.goal || "").trim(), H.value = !1, k.value = String(a.value?.notice?.text || ""), V.value = a.value?.notice?.warnings || [], ee.value = [], R.value = "", ke.value = !1, E.value = "", pe(), Fe();
    }
    function Zt() {
      const n = a.value?.targetSite || "";
      l.createProject(_t()), a.value && n && (a.value.targetSite = n, l.save()), pe(), M.value = !1, H.value = !1, k.value = "", V.value = [], ee.value = [], b.value = [], R.value = "", ke.value = !1, $.value = "", E.value = "";
    }
    function Xt() {
      const n = a.value;
      if (n && window.confirm(s.t("删除「{name}」？已导出的文件不会被删除。", { name: n.name }))) {
        l.removeProject(n.id);
        try {
          localStorage.removeItem(Re(n.id));
        } catch {
        }
        k.value = String(a.value?.notice?.text || ""), pe(), Fe();
      }
    }
    function Yt(n) {
      const t = a.value;
      if (t) {
        if (t.strategies = t.strategies.includes(n) ? t.strategies.filter((o) => o !== n) : [...t.strategies, n], l.save(), K && window.clearTimeout(K), !t.strategies.length) {
          K = null;
          return;
        }
        K = window.setTimeout(() => {
          K = null, st(!1);
        }, 800);
      }
    }
    function Qt() {
      M.value = !!String(a.value?.goal || "").trim(), H.value = !1, l.save();
    }
    function en(n, t) {
      const o = n.filter(Boolean);
      if (!o.length) return "";
      const r = o.slice(0, 3).join(s.t("、")), u = o.slice(3), A = u.length ? s.t("，同时确保{rest}。", { rest: u.join(s.t("、")) }) : s.t("。");
      return s.t("本项目以{head}作为主要取胜点参与{name}投标{tail}", { head: r, name: t || s.t("本项目"), tail: A });
    }
    async function st(n) {
      const t = a.value;
      if (!t || G.value) return;
      if (!t.strategies.length) {
        n && d.warn(s.t("先选一个侧重标签"));
        return;
      }
      if (!n && M.value) return;
      const o = en(t.strategies, t.name);
      if (o && (t.goal = o, H.value = !0, l.save()), !l.llmReady.value) return;
      G.value = !0;
      const r = t.strategies.join("|");
      try {
        await l.saveNow().catch(() => {
        });
        const u = await B().goalDraft({ projectId: t.id, strategies: t.strategies });
        if (!u?.ok || !u.text) throw new Error(u?.error || s.t("目标没生成出来"));
        if (M.value || a.value?.id !== t.id || t.strategies.join("|") !== r) return;
        t.goal = String(u.text).trim(), H.value = !!u.fallback, M.value = !1, l.save();
      } catch (u) {
        o || d.error(_(u));
      } finally {
        G.value = !1;
      }
    }
    function tn() {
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
    async function nn() {
      const n = a.value;
      if (!(!n || m.value)) {
        m.value = !0, E.value = "", U.value = [s.t("开始检索：{k}", { k: $.value.trim() || n.name })], b.value = [], f.value = $.value.trim(), re.value = !1;
        try {
          const t = await B().noticeSearch({
            projectId: n.id,
            keywords: $.value.trim() || void 0,
            // 选了目标网站就只在这个站里搜（主进程拼 site: 限定，搜不到再退回全网并说明）
            site: _e(n.targetSite || "") || void 0
          });
          f.value = String(t?.keywords || ""), !$.value.trim() && t?.keywords && ($.value = String(t.keywords)), b.value = Array.isArray(t?.hits) ? t.hits : [], w.value = t?.via || "", b.value.length && Oe();
          const o = [...t?.warnings || []];
          !t?.ok && t?.error && o.unshift(_(t.error)), E.value = o.join(`
`);
        } catch (t) {
          b.value = [], E.value = _(t);
        } finally {
          m.value = !1, ie.value = !1;
        }
      }
    }
    const rt = e.computed(() => {
      const n = $.value.trim();
      return !n || /\s/.test(n) ? "" : /^https?:\/\//i.test(n) ? n : /^[\w-]+(\.[\w-]+)+\/\S+/.test(n) ? `http://${n}` : "";
    });
    async function it() {
      const n = rt.value, t = a.value;
      if (!n || !t) {
        await nn();
        return;
      }
      t.siteUrl = n, t.notice = { ...t.notice, url: n, title: void 0 }, $.value = "", l.save(), await vt();
    }
    const ye = e.ref(!0), R = e.ref(""), ke = e.ref(!1), ae = e.computed(() => b.value), se = e.computed(() => ye.value ? ae.value.filter((n) => n.status !== "closed" && n.status !== "result") : ae.value), D = e.ref(0), he = e.computed(() => Math.max(1, Math.ceil(se.value.length / Y))), on = e.computed(() => se.value.slice(D.value * Y, (D.value + 1) * Y)), Re = (n) => `bw-last-search:${n}`;
    function Oe() {
      const n = a.value?.id;
      if (n)
        try {
          localStorage.setItem(Re(n), JSON.stringify({
            keywords: $.value.trim() || f.value,
            used: f.value,
            via: w.value,
            hits: b.value,
            at: Date.now()
          }));
        } catch {
        }
    }
    function Fe() {
      b.value = [], $.value = "", f.value = "", w.value = "", U.value = [];
      const n = a.value?.id;
      if (n)
        try {
          const t = JSON.parse(localStorage.getItem(Re(n)) || "null");
          if (!t || !Array.isArray(t.hits)) return;
          b.value = t.hits, $.value = String(t.keywords || ""), f.value = String(t.used || t.keywords || ""), w.value = t.via || "", a.value?.siteUrl && mt(a.value.siteUrl);
        } catch {
        }
    }
    const U = e.ref([]), re = e.ref(!1), ie = e.ref(!1);
    async function ln() {
      const n = a.value;
      if (!(!n || !m.value || ie.value)) {
        ie.value = !0;
        try {
          await B().noticeSearch({ projectId: n.id, cancel: !0 });
        } catch {
        }
      }
    }
    const ct = e.ref(null);
    e.watch(() => U.value.length, () => {
      e.nextTick(() => {
        const n = ct.value;
        n && (n.scrollTop = n.scrollHeight);
      });
    });
    const an = e.computed(() => {
      const n = he.value;
      if (n <= 7) return Array.from({ length: n }, (A, j) => j + 1);
      const t = D.value + 1, o = Math.max(2, Math.min(t - 1, n - 4)), r = Math.min(n - 1, Math.max(t + 1, 5)), u = Array.from({ length: r - o + 1 }, (A, j) => o + j);
      return [1, ...o > 2 ? [0] : [], ...u, ...r < n - 1 ? [0] : [], n];
    });
    e.watch([ye, m], () => {
      (!m.value || D.value === 0) && (D.value = 0);
    }), e.watch(he, (n) => {
      D.value > n - 1 && (D.value = n - 1);
    });
    const dt = e.computed(() => ({
      open: ae.value.filter((n) => n.status === "open").length,
      unknown: ae.value.filter((n) => !n.status || n.status === "unknown").length
    })), ut = e.computed(() => {
      const n = a.value;
      return !!(n && (n.siteUrl.trim() || k.value.trim() || J.value.length || ke.value));
    });
    function mt(n) {
      const t = a.value, o = ae.value.find((We) => We.url === n), r = /(20\d{2})[-/.年](\d{1,2})[-/.月](\d{1,2})/.exec(String(t?.notice.bidDeadline || ""));
      if (!o || !r) return;
      const u = `${r[1]}-${r[2].padStart(2, "0")}-${r[3].padStart(2, "0")}`, A = /* @__PURE__ */ new Date(), j = `${A.getFullYear()}-${String(A.getMonth() + 1).padStart(2, "0")}-${String(A.getDate()).padStart(2, "0")}`;
      o.deadline = u, o.status !== "result" && (o.status = u < j ? "closed" : "open"), b.value = [...b.value], Oe();
    }
    const Pe = e.ref("");
    async function sn(n) {
      const t = a.value;
      if (t) {
        R.value = n.url, t.siteUrl = n.url, t.notice = { ...t.notice, title: n.title, url: n.url }, l.save(), Pe.value = n.url;
        try {
          await vt(), l.runtime.notice.state !== "failed" && k.value.trim().length >= 100 && await gt(), mt(n.url);
        } finally {
          Pe.value = "";
        }
      }
    }
    function rn(n) {
      Je(n, "bid-writer-preview");
    }
    function cn() {
      const n = a.value;
      n && (n.notice.text = k.value, l.save());
    }
    async function pt() {
      const n = a.value, t = n?.siteUrl?.trim() || n?.targetSite || "";
      if (!t) return;
      const o = (() => {
        try {
          return new URL(/^https?:/i.test(t) ? t : `https://${t}`).hostname;
        } catch {
          return "site";
        }
      })();
      await Je(t, `bid-writer-${o}`) || d.error(s.t("内置浏览器不可用"));
    }
    async function vt() {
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
    async function dn() {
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
    async function gt() {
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
          }), o = Ge(n.notice?.title);
          n.notice = { ...t, attachments: n.notice.attachments || t.attachments }, V.value = t.warnings || [];
          const r = Ge(t.title || n.notice.title);
          r && (!n.name.trim() || n.name === _t() || n.name === o) && (n.name = r), l.resetAfter("notice"), l.done("notice", s.t("{n} 条要求 · 截止 {t}", {
            n: t.requirements.length,
            t: t.bidDeadline || s.t("未抓到")
          })), l.save();
        } catch (t) {
          l.fail("notice", t);
        }
      }
    }
    function un() {
      const n = a.value;
      n && (n.notice.requirements = [
        ...n.notice.requirements || [],
        { id: `manual_${Date.now().toString(36)}`, kind: "technical", text: "", source: { kind: "manual", label: s.t("手工添加") } }
      ], l.save());
    }
    function mn(n) {
      const t = a.value;
      t && (t.notice.requirements = (t.notice.requirements || []).filter((o) => o.id !== n), l.save());
    }
    function qe(n) {
      const t = a.value;
      if (!t || !n?.ok) {
        n?.error && d.error(_(n.error));
        return;
      }
      t.template = n.template, t.sections = n.sections || [], l.resetAfter("template"), l.save(), d.success(n.warnings?.[0] || s.t("大纲已就绪"));
    }
    async function pn() {
      const n = a.value;
      if (n) {
        l.start("template");
        try {
          const t = await B().templateImport({ projectId: n.id });
          if (!t?.ok && !t?.error) {
            l.runtime.template.state = "todo";
            return;
          }
          qe(t), t.ok ? l.done("template", s.t("模板：{name} · {n} 章", { name: t.template?.name || "", n: t.sections?.length || 0 })) : l.fail("template", t.error);
        } catch (t) {
          l.fail("template", t);
        }
      }
    }
    async function vn() {
      const n = a.value;
      if (n)
        try {
          const t = await B().templateSuggest({ projectId: n.id, query: n.name });
          ee.value = t?.candidates || [], Ce.value = t?.note || "";
        } catch (t) {
          d.error(_(t));
        }
    }
    async function gn(n) {
      const t = a.value;
      if (t) {
        l.start("template");
        try {
          const o = await B().templateAdopt({ projectId: t.id, kind: "knowledge", docId: n });
          qe(o), o?.ok ? l.done("template", s.t("模板：{name} · {n} 章", { name: o.template?.name || "", n: o.sections?.length || 0 })) : l.fail("template", o?.error);
        } catch (o) {
          l.fail("template", o);
        }
      }
    }
    async function fn() {
      const n = a.value;
      if (n) {
        l.start("template");
        try {
          const t = await B().templateAdopt({ projectId: n.id, kind: "builtin" });
          qe(t), l.done("template", s.t("内置标准大纲 · {n} 章", { n: t?.sections?.length || 0 }));
        } catch (t) {
          l.fail("template", t);
        }
      }
    }
    function bn() {
      const n = a.value;
      n?.sections.length && (l.done("template", s.t("{n} 章", { n: n.sections.length })), l.save());
    }
    function wn() {
      const n = a.value;
      n && (n.sections.push({
        id: `sec_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
        level: 1,
        title: s.t("新章节"),
        state: "todo"
      }), l.save());
    }
    function yn(n) {
      const t = a.value;
      t && (t.sections = t.sections.filter((o) => o.id !== n), l.save());
    }
    function ft(n, t) {
      const o = a.value;
      if (!o) return;
      const r = n + t;
      if (r < 0 || r >= o.sections.length) return;
      const u = [...o.sections];
      [u[n], u[r]] = [u[r], u[n]], o.sections = u, l.save();
    }
    function kn(n) {
      n.from = String(n.value || "").trim() ? "manual" : "missing", l.save();
    }
    function bt() {
      c.push("/knowledge");
    }
    async function wt(n = !1) {
      const t = a.value;
      if (t && !(n && !window.confirm(s.t("手填的 {n} 项会被知识库里的值覆盖，确定吗？", { n: le.value })))) {
        l.start("company");
        try {
          const o = await B().companyProfile({
            projectId: t.id,
            requirements: t.notice?.requirements || [],
            manual: n ? [] : (t.company || []).filter((u) => u.from === "manual")
          });
          t.company = o?.fields || [], t.qualifications = o?.qualifications || [], De.value = o?.evidenceDocs || [], (o?.warnings || []).forEach((u) => d.warn(u)), l.save();
          const r = t.company.filter((u) => !String(u.value || "").trim()).length;
          l.done("company", r ? s.t("{n} 项资料还缺，先补上再往下写", { n: r }) : s.t("公司资料齐了 · {n} 条资格待核对", { n: t.qualifications.length }));
        } catch (o) {
          l.fail("company", o);
        }
      }
    }
    function hn(n) {
      te.has(n) ? te.delete(n) : te.add(n);
    }
    function Nn(n) {
      n.edited = !0, n.state = String(n.content || "").trim() ? "done" : "todo", n.wordCount = yt(String(n.content || "")), n.placeholders = jt(String(n.content || "")), l.save();
    }
    function yt(n) {
      const t = n.trim();
      if (!t) return 0;
      const o = (t.match(/[一-龥]/g) || []).length, r = (t.replace(/[一-龥]/g, " ").match(/[A-Za-z0-9][A-Za-z0-9'-]*/g) || []).length;
      return o + r;
    }
    async function kt(n) {
      const t = a.value, o = t?.sections.find((r) => r.id === n);
      if (!t || !o) return !1;
      o.state = "running", o.error = void 0, Ae.value = o.title;
      try {
        const r = await B().sectionCompose({ projectId: t.id, sectionId: n, instruction: Te[n] || void 0 });
        if (!r?.ok) throw new Error(r?.error || s.t("生成失败"));
        return o.content = r.content, o.placeholders = r.placeholders || [], o.wordCount = r.wordCount, o.state = "done", o.edited = !1, o.updatedAt = Date.now(), l.save(), !0;
      } catch (r) {
        return o.state = "failed", o.error = _(r), l.save(), !1;
      }
    }
    async function Vn() {
      const n = a.value;
      if (!n) return;
      Le = !1, ve.value = !0, l.start("compose");
      let t = 0, o = 0;
      try {
        for (const u of n.sections) {
          if (Le) break;
          if (u.edited && String(u.content || "").trim() || String(u.content || "").trim() && u.state === "done") continue;
          await kt(u.id) ? t += 1 : o += 1;
        }
        o ? l.fail("compose", s.t("{ok} 章写好，{failed} 章失败（失败原因写在对应章节上）", { ok: t, failed: o })) : l.done("compose", s.t("{ok} 章写好，共 {total} 章", { ok: Ie.value, total: n.sections.length }));
        const r = new Set(n.sections.flatMap((u) => u.placeholders || [])).size;
        r && (d.warn(s.t("有 {n} 项信息需要你填写（报价、工期、证书编号这类 AI 不能编），已列在「需要你填写的信息」里。", { n: r })), Q("compose"));
      } finally {
        ve.value = !1, Ae.value = "", await l.saveNow();
      }
    }
    function En() {
      Le = !0;
    }
    async function ht(n, t) {
      const o = a.value;
      if (!(!o || ne.value)) {
        ne.value = !0;
        try {
          let r = 0;
          for (const u of o.sections) {
            const A = String(u.content || "");
            if (!A) continue;
            let j = A;
            for (const [We, Dn] of Object.entries(n))
              j = j.replace(It(We), () => (r += 1, Dn));
            j !== A && (u.content = j, u.placeholders = jt(j), u.wordCount = yt(j), u.edited = !0);
          }
          await l.saveNow(), t && await Nt(n), d.success(s.t("已回填 {n} 处", { n: r })), o.sections.some((u) => (u.placeholders?.length || 0) > 0) && d.warn(s.t("还有占位没填完，导出正式件前需要清空。"));
        } catch (r) {
          d.error(_(r));
        } finally {
          ne.value = !1;
        }
      }
    }
    async function Sn() {
      const n = a.value;
      if (!(!n || oe.value)) {
        oe.value = !0;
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
          await Nt(t), d.success(s.t("已存入知识图谱 {n} 项", { n: Object.keys(t).length }));
        } catch (t) {
          d.error(_(t));
        } finally {
          oe.value = !1;
        }
      }
    }
    async function Nt(n) {
      const t = window.electronAPI?.knowledge;
      if (t?.saveFact)
        for (const [o, r] of Object.entries(n))
          try {
            await t.saveFact({ label: o, value: r, confirmed: !0 });
          } catch {
          }
    }
    function _n(n) {
      return (a.value?.complianceAcks || []).includes(n);
    }
    async function $n(n) {
      const t = a.value;
      if (t) {
        t.complianceAcks = [.../* @__PURE__ */ new Set([...t.complianceAcks || [], n])];
        try {
          await l.saveNow(), await Ne(!0);
        } catch (o) {
          d.error(_(o));
        }
      }
    }
    async function Bn(n) {
      const t = a.value;
      if (t) {
        t.complianceAcks = (t.complianceAcks || []).filter((o) => o !== n);
        try {
          await l.saveNow(), await Ne(!0);
        } catch (o) {
          d.error(_(o));
        }
      }
    }
    function Cn() {
      a.value?.compliance?.length && (F && window.clearTimeout(F), F = window.setTimeout(() => {
        F = null, Ne(!0);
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
      () => Cn()
    );
    async function Ne(n = !1) {
      const t = a.value;
      if (!(!t || fe.value)) {
        fe.value = !0, n || l.start("review");
        try {
          await l.saveNow();
          const o = await B().complianceCheck({ projectId: t.id });
          if (t.compliance = o?.items || [], l.save(), n) return;
          o?.blocked ? l.fail("review", s.t("有阻断项，先处理完才能导正式件")) : l.done("review", s.t("自检通过，可以导出正式件"));
        } catch (o) {
          n || l.fail("review", o);
        } finally {
          fe.value = !1;
        }
      }
    }
    async function Vt(n) {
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
    return (n, t) => (e.openBlock(), e.createElementBlock("div", xo, [
      e.createElementVNode("header", Io, [
        e.createVNode(Tn),
        e.createElementVNode("div", Uo, [
          e.createElementVNode("p", Mo, [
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
            Ko,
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
        e.createElementVNode("div", Oo, [
          e.createElementVNode("span", Fo, [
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
          e.createElementVNode("div", Po, [
            e.createElementVNode("select", {
              class: "bw-select",
              value: e.unref(l).state.value.currentId,
              disabled: g.value,
              onChange: Jt
            }, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(e.unref(l).state.value.projects, (o) => (e.openBlock(), e.createElementBlock("option", {
                  key: o.id,
                  value: o.id
                }, e.toDisplayString(o.name) + e.toDisplayString(o.notice?.projectCode ? ` · ${o.notice.projectCode}` : ""), 9, Wo))),
                128
                /* KEYED_FRAGMENT */
              ))
            ], 40, qo),
            e.createElementVNode("button", {
              type: "button",
              class: "bw-btn sm",
              disabled: g.value,
              onClick: Zt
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
            ], 8, Go),
            e.createElementVNode("button", {
              type: "button",
              class: "bw-btn sm danger",
              disabled: g.value || e.unref(l).state.value.projects.length <= 1,
              onClick: Xt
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
            ], 8, Ho),
            e.createElementVNode(
              "div",
              {
                ref_key: "settingsRef",
                ref: Me,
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
                ], 10, Jo),
                I.value ? (e.openBlock(), e.createElementBlock("div", {
                  key: 0,
                  class: "bw-settings__pop",
                  role: "dialog",
                  "aria-label": n.$t("设置")
                }, [
                  e.createElementVNode("div", Xo, [
                    e.createElementVNode("span", Yo, [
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
                    e.createElementVNode("div", Qo, [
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
                          tl,
                          e.toDisplayString(e.unref(l).docRoot.value || n.$t("（读取中）")),
                          1
                          /* TEXT */
                        )
                      ], 8, el),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "bw-btn sm",
                        disabled: g.value,
                        onClick: Wt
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
                      ], 8, nl),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "bw-btn sm",
                        disabled: !e.unref(l).docRoot.value,
                        onClick: t[1] || (t[1] = (o) => e.unref(me.openPath)(qt.value || e.unref(l).docRoot.value, !0))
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
                      ], 8, ol),
                      Pt.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 0,
                        type: "button",
                        class: "bw-btn sm",
                        disabled: g.value,
                        onClick: Gt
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
                      ], 8, ll)) : e.createCommentVNode("v-if", !0)
                    ]),
                    e.createElementVNode(
                      "p",
                      al,
                      e.toDisplayString(n.$t("生成的 Word / PDF / 自检表按项目名建子目录放这里；换位置只影响以后导出的文件。")),
                      1
                      /* TEXT */
                    )
                  ]),
                  e.createCommentVNode(" 手填内容要不要沉淀成知识 —— 页面级开关，公司资料与缺料表都按它走 "),
                  e.createElementVNode("div", sl, [
                    e.createElementVNode("span", rl, [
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
                    e.createElementVNode("div", il, [
                      e.createElementVNode("button", {
                        type: "button",
                        role: "switch",
                        class: e.normalizeClass(["bw-switch", { on: P.value }]),
                        "aria-checked": P.value,
                        title: n.$t("打开：手填的公司资料与缺料内容写进知识图谱，以后新项目自动带出；关闭：只在本次标书里生效。"),
                        onClick: t[2] || (t[2] = (o) => je(!P.value))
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
                          " " + e.toDisplayString(P.value ? n.$t("存入知识图谱（以后自动带出）") : n.$t("仅本次有效（不进知识图谱）")),
                          1
                          /* TEXT */
                        )
                      ], 10, cl)
                    ]),
                    e.createElementVNode(
                      "p",
                      dl,
                      e.toDisplayString(P.value ? n.$t("报价、工期这类一次性的信息建议关掉，免得污染知识库。") : n.$t("公司名称、资质编号这类下次还要用的，建议打开存下来。")),
                      1
                      /* TEXT */
                    )
                  ])
                ], 8, Zo)) : e.createCommentVNode("v-if", !0)
              ],
              512
              /* NEED_PATCH */
            ),
            e.unref(a) ? (e.openBlock(), e.createElementBlock(
              "span",
              ul,
              e.toDisplayString(n.$t("更新于 {t}", { t: e.unref(At)(e.unref(a).updatedAt) })),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])
        ])
      ], 8, Ro),
      e.unref(l).llmReady.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", ml, [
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
      e.createVNode(Wn, {
        metas: e.unref(l).metas,
        runtime: e.unref(l).runtime,
        "current-key": e.unref(l).currentKey.value,
        live: e.unref(l).live.value,
        onJump: e.unref(Q)
      }, null, 8, ["metas", "runtime", "current-key", "live", "onJump"]),
      e.unref(a) ? (e.openBlock(), e.createElementBlock("div", pl, [
        e.createCommentVNode(" ── 第 1 步：找招标公告（先有公告，再建项目） ── "),
        e.createVNode(X, {
          "step-key": "notice",
          index: 0,
          title: e.unref(l).metas[0].title,
          hint: e.unref(l).metas[0].hint,
          icon: e.unref(l).metas[0].icon,
          runtime: e.unref(l).runtime.notice,
          "is-current": e.unref(l).currentKey.value === "notice"
        }, {
          tools: e.withCtx(() => [
            J.value.length ? (e.openBlock(), e.createElementBlock("span", vl, [
              t[62] || (t[62] = e.createElementVNode(
                "i",
                { class: "ri-list-check-2" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(n.$t("{n} 条要求", { n: J.value.length })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          default: e.withCtx(() => [
            e.createElementVNode("div", gl, [
              e.createCommentVNode(" 目标投标网站：中国官方招标 / 采购网站下拉（全国 + 各省 + 中央单位 + 计划单列市），清单里没有才自定义 "),
              e.createElementVNode("label", fl, [
                e.createElementVNode(
                  "span",
                  bl,
                  e.toDisplayString(n.$t("目标投标网站")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("span", wl, [
                  e.createElementVNode("select", {
                    class: "bw-site-select",
                    value: p.value,
                    onChange: v
                  }, [
                    e.createElementVNode(
                      "option",
                      kl,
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
                          }, e.toDisplayString(r.name), 9, Nl))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ], 8, hl))),
                      128
                      /* KEYED_FRAGMENT */
                    )),
                    e.createElementVNode("optgroup", {
                      label: n.$t("清单里没有")
                    }, [
                      e.createElementVNode("option", { value: e.unref(ue) }, e.toDisplayString(n.$t("其他网站（自己填网址）…")), 9, El)
                    ], 8, Vl)
                  ], 40, yl),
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
                  ], 8, Sl)
                ])
              ]),
              p.value === e.unref(ue) ? (e.openBlock(), e.createElementBlock("label", _l, [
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
                    "onUpdate:modelValue": t[3] || (t[3] = (o) => T.value = o),
                    type: "url",
                    placeholder: "https://",
                    dir: "ltr",
                    onChange: C
                  },
                  null,
                  544
                  /* NEED_HYDRATION, NEED_PATCH */
                ), [
                  [e.vModelText, T.value]
                ])
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("label", $l, [
                e.createElementVNode("span", Bl, [
                  e.createTextVNode(
                    e.toDisplayString(n.$t("按关键词检索，或直接粘贴公告网址")) + " ",
                    1
                    /* TEXT */
                  ),
                  m.value ? (e.openBlock(), e.createElementBlock("em", Cl, [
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
                e.createElementVNode("span", Dl, [
                  e.withDirectives(e.createElementVNode("input", {
                    "onUpdate:modelValue": t[4] || (t[4] = (o) => $.value = o),
                    type: "text",
                    placeholder: n.$t("关键词：项目名、采购人或地区，例如「智慧园区 平台 杭州」；也可以直接粘贴公告详情页网址"),
                    onKeyup: e.withKeys(it, ["enter"])
                  }, null, 40, Tl), [
                    [e.vModelText, $.value]
                  ]),
                  e.createCommentVNode(" 输入的是网址就直接抓这条公告，是关键词就检索（原来单独的「招标公告网址」框和这里合并，2026-12-14 用户要求） "),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "bw-btn primary",
                    disabled: m.value || g.value,
                    onClick: it
                  }, [
                    rt.value ? (e.openBlock(), e.createElementBlock(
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
            e.createElementVNode("div", jl, [
              e.createElementVNode(
                "span",
                Ll,
                e.toDisplayString(n.$t("手上已经有招标文件？")),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn sm",
                disabled: g.value,
                onClick: dn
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
              ], 8, zl),
              ut.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "bw-btn sm",
                onClick: t[5] || (t[5] = (o) => ke.value = !0)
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
                onClick: pt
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
              ], 8, xl)
            ]),
            U.value.length && (m.value || re.value) ? (e.openBlock(), e.createElementBlock("div", Il, [
              e.createElementVNode("div", Ul, [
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
                  e.toDisplayString(m.value ? ie.value ? n.$t("正在停止…") : n.$t("正在检索…") : n.$t("检索过程（{n} 行）", { n: U.value.length })),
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
                  disabled: ie.value,
                  onClick: ln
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
                ], 8, Ml)) : (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "bw-searchlog__btn",
                  "aria-label": n.$t("关闭"),
                  onClick: t[6] || (t[6] = (o) => re.value = !1)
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
                ], 8, Kl))
              ]),
              e.createElementVNode(
                "ol",
                {
                  ref_key: "searchLogRef",
                  ref: ct,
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
            b.value.length ? (e.openBlock(), e.createElementBlock("div", Rl, [
              e.createElementVNode("header", Ol, [
                e.createElementVNode("div", Fl, [
                  m.value ? (e.openBlock(), e.createElementBlock("strong", Pl, [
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
                    ql,
                    e.toDisplayString(n.$t("检索到 {n} 条公告", { n: b.value.length })),
                    1
                    /* TEXT */
                  )),
                  e.createElementVNode(
                    "span",
                    Wl,
                    e.toDisplayString(n.$t("还没截止 {n}", { n: dt.value.open })),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    Gl,
                    e.toDisplayString(n.$t("截止待确认 {n}", { n: dt.value.unknown })),
                    1
                    /* TEXT */
                  ),
                  w.value === "browser" ? (e.openBlock(), e.createElementBlock("span", {
                    key: 2,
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
                  ], 8, Hl)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("span", Jl, [
                  !m.value && U.value.length && !re.value ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "bw-btn sm ghost",
                    onClick: t[7] || (t[7] = (o) => re.value = !0)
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
                  e.createElementVNode("label", Zl, [
                    e.withDirectives(e.createElementVNode(
                      "input",
                      {
                        "onUpdate:modelValue": t[8] || (t[8] = (o) => ye.value = o),
                        type: "checkbox"
                      },
                      null,
                      512
                      /* NEED_PATCH */
                    ), [
                      [e.vModelCheckbox, ye.value]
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
                  e.renderList(on.value, (o, r) => (e.openBlock(), e.createElementBlock("li", {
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
                    }, null, 40, Ql),
                    e.createElementVNode("div", ea, [
                      e.createElementVNode("div", ta, [
                        e.createElementVNode(
                          "span",
                          na,
                          e.toDisplayString(D.value * Y + r + 1),
                          1
                          /* TEXT */
                        ),
                        e.createTextVNode(
                          e.toDisplayString(o.title),
                          1
                          /* TEXT */
                        )
                      ]),
                      e.createElementVNode("div", oa, [
                        e.createElementVNode("span", la, [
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
                        o.publishedAt ? (e.openBlock(), e.createElementBlock("span", aa, [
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
                        o.status === "open" ? (e.openBlock(), e.createElementBlock("span", sa, [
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
                        ])) : o.status === "closed" ? (e.openBlock(), e.createElementBlock("span", ra, [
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
                          ia,
                          e.toDisplayString(n.$t("结果公告")),
                          1
                          /* TEXT */
                        )) : (e.openBlock(), e.createElementBlock("span", {
                          key: 4,
                          class: "bw-tag muted",
                          title: n.$t("摘要里没写截止时间，抽取要点后会补上")
                        }, e.toDisplayString(n.$t("截止待确认")), 9, ca)),
                        o.url === e.unref(a).siteUrl ? (e.openBlock(), e.createElementBlock("span", da, [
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
                        ua,
                        e.toDisplayString(o.snippet),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0)
                    ]),
                    e.createElementVNode("div", ma, [
                      e.createElementVNode("button", {
                        type: "button",
                        class: "bw-btn sm ghost",
                        title: o.url,
                        onClick: e.withModifiers((u) => rn(o.url), ["stop"])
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
                      ], 8, pa),
                      o.url === e.unref(a).siteUrl ? (e.openBlock(), e.createElementBlock("button", {
                        key: 0,
                        type: "button",
                        class: "bw-btn sm ghost",
                        disabled: g.value,
                        title: n.$t("要登录才能看的招标平台：先点「先去登录这个网站」，在内置浏览器里登录一次，抓取会复用同一份登录状态。"),
                        onClick: e.withModifiers(pt, ["stop"])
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
                      ], 8, va)) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode("button", {
                        type: "button",
                        class: e.normalizeClass(["bw-btn sm", o.url === R.value || o.url === e.unref(a).siteUrl ? "primary" : "outline"]),
                        disabled: g.value,
                        onClick: e.withModifiers((u) => sn(o), ["stop"])
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(Pe.value === o.url ? "ri-loader-4-line bw-spin" : "ri-scan-2-line")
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
                      ], 10, ga)
                    ])
                  ], 10, Yl))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 8, Xl),
              se.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", fa, [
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
              he.value > 1 ? (e.openBlock(), e.createElementBlock("nav", {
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
                ])], 8, wa),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(an.value, (o, r) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: r },
                    [
                      o === 0 ? (e.openBlock(), e.createElementBlock("span", ya, "…")) : (e.openBlock(), e.createElementBlock("button", {
                        key: 1,
                        type: "button",
                        class: e.normalizeClass(["bw-pager__btn", { on: o - 1 === D.value }]),
                        "aria-current": o - 1 === D.value ? "page" : void 0,
                        onClick: (u) => D.value = o - 1
                      }, e.toDisplayString(o), 11, ka))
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
                  disabled: D.value >= he.value - 1,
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
                ])], 8, ha),
                e.createElementVNode(
                  "span",
                  Na,
                  e.toDisplayString(n.$t("第 {a}–{b} 条，共 {n} 条", { a: D.value * Y + 1, b: Math.min((D.value + 1) * Y, se.value.length), n: se.value.length })),
                  1
                  /* TEXT */
                )
              ], 8, ba)) : e.createCommentVNode("v-if", !0)
            ])) : E.value && !m.value ? (e.openBlock(), e.createElementBlock("p", Va, [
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
            ut.value ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 3 },
              [
                e.createElementVNode("label", Ea, [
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
                    onChange: cn
                  }, null, 40, Sa), [
                    [e.vModelText, k.value]
                  ])
                ]),
                V.value.length ? (e.openBlock(), e.createElementBlock("div", _a, [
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
                Kt.value ? (e.openBlock(), e.createElementBlock("p", $a, [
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
                    onClick: gt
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
                  ], 8, Ba)
                ])) : e.createCommentVNode("v-if", !0),
                Rt.value ? (e.openBlock(), e.createElementBlock("div", Ca, [
                  e.createElementVNode("header", Da, [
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
                    }, e.toDisplayString(e.unref(a).notice.url), 9, Ta)) : e.createCommentVNode("v-if", !0)
                  ]),
                  e.createElementVNode("div", Aa, [
                    e.createElementVNode("div", ja, [
                      e.createElementVNode("label", La, [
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
                      e.createElementVNode("label", za, [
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
                      e.createElementVNode("label", xa, [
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
                      e.createElementVNode("label", Ia, [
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
                      e.createElementVNode("label", Ua, [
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
                      e.createElementVNode("label", Ma, [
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
                      e.createElementVNode("label", Ka, [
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
                      e.createElementVNode("label", Ra, [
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
                e.unref(a).notice.attachments?.length ? (e.openBlock(), e.createElementBlock("div", Oa, [
                  e.createElementVNode("header", Fa, [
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
                  e.createElementVNode("div", Pa, [
                    e.createElementVNode("ul", qa, [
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
                          }, e.toDisplayString(o.name || o.url), 9, Wa)
                        ]))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ]),
                    e.createElementVNode("p", Ga, [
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
                J.value.length ? (e.openBlock(), e.createElementBlock("div", Ha, [
                  e.createElementVNode("header", Ja, [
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
                      e.renderList(Ot.value, (o) => (e.openBlock(), e.createElementBlock(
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
                      onClick: un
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
                  e.createElementVNode("div", Za, [
                    e.createElementVNode("table", Xa, [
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
                          e.renderList(J.value, (o) => (e.openBlock(), e.createElementBlock("tr", {
                            key: o.id
                          }, [
                            e.createElementVNode("td", Ya, [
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
                                  }, e.toDisplayString(e.unref(Tt)(r)), 9, es)),
                                  64
                                  /* STABLE_FRAGMENT */
                                ))
                              ], 40, Qa), [
                                [e.vModelSelect, o.kind]
                              ])
                            ]),
                            e.createElementVNode("td", null, [
                              e.withDirectives(e.createElementVNode("textarea", {
                                "onUpdate:modelValue": (r) => o.text = r,
                                rows: "2",
                                onChange: t[29] || (t[29] = (r) => e.unref(l).save())
                              }, null, 40, ts), [
                                [e.vModelText, o.text]
                              ])
                            ]),
                            e.createElementVNode(
                              "td",
                              ns,
                              e.toDisplayString(o.points ?? "—"),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", os, [
                              e.createElementVNode("button", {
                                type: "button",
                                class: "bw-btn sm danger",
                                onClick: (r) => mn(o.id)
                              }, [...t[97] || (t[97] = [
                                e.createElementVNode(
                                  "i",
                                  { class: "ri-delete-bin-line" },
                                  null,
                                  -1
                                  /* CACHED */
                                )
                              ])], 8, ls)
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
        e.createVNode(X, {
          "step-key": "project",
          index: 1,
          title: e.unref(l).metas[1].title,
          hint: e.unref(l).metas[1].hint,
          icon: e.unref(l).metas[1].icon,
          runtime: e.unref(l).runtime.project,
          "is-current": e.unref(l).currentKey.value === "project"
        }, {
          default: e.withCtx(() => [
            Qe.value ? (e.openBlock(), e.createElementBlock("p", as, [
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
                e.toDisplayString(Qe.value),
                1
                /* TEXT */
              )
            ])) : (e.openBlock(), e.createElementBlock("p", ss, [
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
                onClick: t[30] || (t[30] = (o) => e.unref(Q)("notice"))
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
            e.createElementVNode("div", rs, [
              e.createElementVNode("label", is, [
                e.createElementVNode("span", null, [
                  e.createTextVNode(
                    e.toDisplayString(n.$t("项目名称")),
                    1
                    /* TEXT */
                  ),
                  Mt.value ? (e.openBlock(), e.createElementBlock(
                    "em",
                    cs,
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
                }, null, 40, ds), [
                  [e.vModelText, e.unref(a).name]
                ])
              ]),
              e.createElementVNode("label", us, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(n.$t("投标人（我方公司）")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("span", ms, [
                  e.withDirectives(e.createElementVNode("input", {
                    "onUpdate:modelValue": t[33] || (t[33] = (o) => e.unref(a).bidder = o),
                    type: "text",
                    placeholder: e.unref(l).defaultBidder.value || n.$t("填我方公司全称，或从知识库带出"),
                    onChange: t[34] || (t[34] = (o) => e.unref(l).save())
                  }, null, 40, ps), [
                    [e.vModelText, e.unref(a).bidder]
                  ]),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "bw-btn sm",
                    disabled: ge.value,
                    title: n.$t("从知识库读取公司名称"),
                    onClick: Ht
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(ge.value ? "ri-loader-4-line bw-spin" : "ri-database-2-line")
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
                  ], 8, vs)
                ])
              ]),
              e.createElementVNode("label", gs, [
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
                      fs,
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
              e.createElementVNode("label", bs, [
                e.createElementVNode("span", ws, [
                  e.createTextVNode(
                    e.toDisplayString(n.$t("投标目标（想靠什么赢下这一标，会直接进写作要求）")) + " ",
                    1
                    /* TEXT */
                  ),
                  G.value ? (e.openBlock(), e.createElementBlock("em", ys, [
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
                  ])) : H.value ? (e.openBlock(), e.createElementBlock(
                    "em",
                    ks,
                    e.toDisplayString(n.$t("大脑不可用，这句是本地拼的，请自行修改")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  e.unref(a).strategies.length ? (e.openBlock(), e.createElementBlock("button", {
                    key: 2,
                    type: "button",
                    class: "bw-btn sm",
                    disabled: G.value,
                    onClick: t[37] || (t[37] = (o) => st(!0))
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
                  ], 8, hs)) : e.createCommentVNode("v-if", !0)
                ]),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": t[38] || (t[38] = (o) => e.unref(a).goal = o),
                  rows: "3",
                  placeholder: n.$t("点下面的侧重标签会自动写一段；也可以直接自己写。"),
                  onChange: Qt
                }, null, 40, Ns), [
                  [e.vModelText, e.unref(a).goal]
                ])
              ])
            ]),
            Ke.value ? (e.openBlock(), e.createElementBlock("p", Vs, [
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
                e.toDisplayString(Ke.value),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn sm",
                onClick: bt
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
            e.createElementVNode("div", Es, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(e.unref(L), (o) => (e.openBlock(), e.createElementBlock("button", {
                  key: o.key,
                  type: "button",
                  class: e.normalizeClass(["bw-chip", { on: e.unref(a).strategies.includes(o.label) }]),
                  disabled: G.value,
                  onClick: (r) => Yt(o.label)
                }, e.toDisplayString(o.label), 11, Ss))),
                128
                /* KEYED_FRAGMENT */
              ))
            ]),
            e.createElementVNode("p", _s, [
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
            e.createElementVNode("div", $s, [
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn primary",
                disabled: g.value,
                onClick: tn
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
              ], 8, Bs)
            ])
          ]),
          _: 1
          /* STABLE */
        }, 8, ["title", "hint", "icon", "runtime", "is-current"]),
        e.createCommentVNode(" ── 第 3 步：标书模板 ── "),
        e.createVNode(X, {
          "step-key": "template",
          index: 2,
          title: e.unref(l).metas[2].title,
          hint: e.unref(l).metas[2].hint,
          icon: e.unref(l).metas[2].icon,
          runtime: e.unref(l).runtime.template,
          "is-current": e.unref(l).currentKey.value === "template"
        }, {
          tools: e.withCtx(() => [
            e.unref(a).template ? (e.openBlock(), e.createElementBlock("span", Cs, [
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
            e.createElementVNode("div", Ds, [
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn primary",
                disabled: g.value,
                onClick: pn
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
              ], 8, Ts),
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn",
                disabled: g.value,
                onClick: vn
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
              ], 8, As),
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn",
                disabled: g.value,
                onClick: fn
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
              ], 8, js)
            ]),
            e.createElementVNode("p", Ls, [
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
            ee.value.length ? (e.openBlock(), e.createElementBlock("div", zs, [
              e.createElementVNode("header", xs, [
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
              e.createElementVNode("div", Is, [
                e.createElementVNode("table", Us, [
                  e.createElementVNode("tbody", null, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(ee.value, (o) => (e.openBlock(), e.createElementBlock("tr", {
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
                          Ms,
                          e.toDisplayString(o.reason),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode("td", Ks, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "bw-btn sm primary",
                            disabled: g.value,
                            onClick: (r) => gn(o.docId)
                          }, e.toDisplayString(n.$t("用这份")), 9, Rs)
                        ])
                      ]))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])
                ])
              ])
            ])) : Ce.value ? (e.openBlock(), e.createElementBlock("p", Os, [
              t[115] || (t[115] = e.createElementVNode(
                "i",
                { class: "ri-information-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(Ce.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.unref(a).sections.length ? (e.openBlock(), e.createElementBlock("div", Fs, [
              e.createElementVNode("header", Ps, [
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
                  onClick: wn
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
                  onClick: bn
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
                ], 8, qs)
              ]),
              e.createElementVNode("div", Ws, [
                e.createElementVNode("div", Gs, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(e.unref(a).sections, (o, r) => (e.openBlock(), e.createElementBlock("div", {
                      key: o.id,
                      class: "bw-section"
                    }, [
                      e.createElementVNode("div", Hs, [
                        e.withDirectives(e.createElementVNode("select", {
                          "onUpdate:modelValue": (u) => o.level = u,
                          class: "bw-btn sm",
                          onChange: t[39] || (t[39] = (u) => e.unref(l).save())
                        }, [
                          e.createElementVNode(
                            "option",
                            Zs,
                            e.toDisplayString(n.$t("一级")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "option",
                            Xs,
                            e.toDisplayString(n.$t("二级")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "option",
                            Ys,
                            e.toDisplayString(n.$t("三级")),
                            1
                            /* TEXT */
                          )
                        ], 40, Js), [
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
                        }, null, 42, Qs), [
                          [e.vModelText, o.title]
                        ]),
                        e.createElementVNode("label", er, [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (u) => o.required = u,
                            type: "checkbox",
                            onChange: t[41] || (t[41] = (u) => e.unref(l).save())
                          }, null, 40, tr), [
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
                          onClick: (u) => ft(r, -1)
                        }, [...t[120] || (t[120] = [
                          e.createElementVNode(
                            "i",
                            { class: "ri-arrow-up-line" },
                            null,
                            -1
                            /* CACHED */
                          )
                        ])], 8, nr),
                        e.createElementVNode("button", {
                          type: "button",
                          class: "bw-btn sm",
                          disabled: r === e.unref(a).sections.length - 1,
                          onClick: (u) => ft(r, 1)
                        }, [...t[121] || (t[121] = [
                          e.createElementVNode(
                            "i",
                            { class: "ri-arrow-down-line" },
                            null,
                            -1
                            /* CACHED */
                          )
                        ])], 8, or),
                        e.createElementVNode("button", {
                          type: "button",
                          class: "bw-btn sm danger",
                          onClick: (u) => yn(o.id)
                        }, [...t[122] || (t[122] = [
                          e.createElementVNode(
                            "i",
                            { class: "ri-delete-bin-line" },
                            null,
                            -1
                            /* CACHED */
                          )
                        ])], 8, lr)
                      ]),
                      o.guide ? (e.openBlock(), e.createElementBlock("div", ar, [
                        e.createElementVNode("p", sr, [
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
        e.createVNode(X, {
          "step-key": "company",
          index: 3,
          title: e.unref(l).metas[3].title,
          hint: e.unref(l).metas[3].hint,
          icon: e.unref(l).metas[3].icon,
          runtime: e.unref(l).runtime.company,
          "is-current": e.unref(l).currentKey.value === "company"
        }, {
          default: e.withCtx(() => [
            e.createElementVNode("div", rr, [
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn primary",
                disabled: g.value,
                onClick: t[42] || (t[42] = (o) => wt(!1))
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
              ], 8, ir),
              le.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "bw-btn",
                disabled: g.value,
                title: n.$t("把手填的值全部丢掉，一律用知识库里的"),
                onClick: t[43] || (t[43] = (o) => wt(!0))
              }, [
                t[125] || (t[125] = e.createElementVNode(
                  "i",
                  { class: "ri-refresh-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(n.$t("用知识库覆盖手填（{n} 项）", { n: le.value })),
                  1
                  /* TEXT */
                )
              ], 8, cr)) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn",
                onClick: bt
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
            e.unref(a).company.length ? (e.openBlock(), e.createElementBlock("div", dr, [
              e.createElementVNode("header", ur, [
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
                    class: e.normalizeClass(["bw-chip static", xe.value ? "warn" : "ok"])
                  },
                  e.toDisplayString(xe.value ? n.$t("缺 {n} 项", { n: xe.value }) : n.$t("都齐了")),
                  3
                  /* TEXT, CLASS */
                )
              ]),
              e.createElementVNode("div", mr, [
                e.createElementVNode("table", pr, [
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
                          vr,
                          e.toDisplayString(o.label),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode("td", null, [
                          e.withDirectives(e.createElementVNode("textarea", {
                            "onUpdate:modelValue": (r) => o.value = r,
                            rows: "1",
                            onChange: (r) => kn(o)
                          }, null, 40, gr), [
                            [e.vModelText, o.value]
                          ])
                        ]),
                        e.createElementVNode("td", fr, [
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
            le.value ? (e.openBlock(), e.createElementBlock("p", br, [
              t[129] || (t[129] = e.createElementVNode(
                "i",
                { class: "ri-information-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                " " + e.toDisplayString(n.$t("你手填了 {n} 项公司资料。", { n: le.value })) + " ",
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn sm",
                disabled: oe.value,
                onClick: Sn
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(oe.value ? "ri-loader-4-line bw-spin" : "ri-database-2-line")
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
              ], 8, wr)
            ])) : e.createCommentVNode("v-if", !0),
            e.unref(a).qualifications.length ? (e.openBlock(), e.createElementBlock("div", yr, [
              e.createElementVNode("header", kr, [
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
                et.value ? (e.openBlock(), e.createElementBlock(
                  "span",
                  hr,
                  e.toDisplayString(n.$t("{n} 条不满足", { n: et.value })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                tt.value ? (e.openBlock(), e.createElementBlock(
                  "span",
                  Nr,
                  e.toDisplayString(n.$t("{n} 条待确认", { n: tt.value })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("div", Vr, [
                e.createElementVNode("table", Er, [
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
                        e.createElementVNode("td", Sr, [
                          e.withDirectives(e.createElementVNode("select", {
                            "onUpdate:modelValue": (r) => o.verdict = r,
                            onChange: t[44] || (t[44] = (r) => e.unref(l).save())
                          }, [
                            e.createElementVNode(
                              "option",
                              $r,
                              e.toDisplayString(n.$t("满足")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "option",
                              Br,
                              e.toDisplayString(n.$t("不满足")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "option",
                              Cr,
                              e.toDisplayString(n.$t("待确认")),
                              1
                              /* TEXT */
                            )
                          ], 40, _r), [
                            [e.vModelSelect, o.verdict]
                          ])
                        ]),
                        e.createElementVNode(
                          "td",
                          Dr,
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
                e.createElementVNode("p", Tr, [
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
            De.value.length ? (e.openBlock(), e.createElementBlock("div", Ar, [
              e.createElementVNode("header", jr, [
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
              e.createElementVNode("div", Lr, [
                e.createElementVNode("ul", zr, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(De.value, (o) => (e.openBlock(), e.createElementBlock(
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
        e.createVNode(X, {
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
              xr,
              e.toDisplayString(n.$t("{done} / {total} 章已完成", { done: Ie.value, total: e.unref(a).sections.length })),
              1
              /* TEXT */
            ),
            nt.value ? (e.openBlock(), e.createElementBlock(
              "span",
              Ir,
              e.toDisplayString(n.$t("{n} 处待补充", { n: nt.value })),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          default: e.withCtx(() => [
            e.createVNode(Lt, {
              sections: e.unref(a).sections,
              busy: ne.value,
              remember: P.value,
              onApply: ht,
              "onUpdate:remember": je
            }, null, 8, ["sections", "busy", "remember"]),
            e.createElementVNode("div", Ur, [
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn primary",
                disabled: g.value || !Ue.value,
                onClick: Vn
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
              ], 8, Mr),
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn",
                disabled: !ve.value,
                onClick: En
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
              ], 8, Kr),
              t[136] || (t[136] = e.createElementVNode(
                "span",
                { class: "grow" },
                null,
                -1
                /* CACHED */
              )),
              ve.value ? (e.openBlock(), e.createElementBlock(
                "span",
                Rr,
                e.toDisplayString(n.$t("正在写：{t}", { t: Ae.value })),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            Ue.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Or, [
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
            e.createElementVNode("div", Fr, [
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
                    e.createElementVNode("div", Pr, [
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
                        e.toDisplayString(e.unref(Yn)(o.state)),
                        3
                        /* TEXT, CLASS */
                      ),
                      o.wordCount ? (e.openBlock(), e.createElementBlock(
                        "span",
                        qr,
                        e.toDisplayString(n.$t("{n} 字", { n: o.wordCount })),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      o.edited ? (e.openBlock(), e.createElementBlock(
                        "span",
                        Wr,
                        e.toDisplayString(n.$t("手工改过")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "bw-btn sm primary",
                        disabled: g.value || !Ue.value,
                        onClick: (r) => kt(o.id)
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
                      ], 8, Gr),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "bw-btn sm",
                        onClick: (r) => hn(o.id)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(te.has(o.id) ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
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
                      ], 8, Hr)
                    ]),
                    o.state === "failed" && o.error ? (e.openBlock(), e.createElementBlock("p", Jr, [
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
                    te.has(o.id) ? (e.openBlock(), e.createElementBlock("div", Zr, [
                      o.guide ? (e.openBlock(), e.createElementBlock("p", Xr, [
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
                      e.createElementVNode("label", Yr, [
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(n.$t("重写意见（可空）")),
                          1
                          /* TEXT */
                        ),
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": (r) => Te[o.id] = r,
                          type: "text",
                          placeholder: n.$t("例：突出运维响应时效，补一段应急预案")
                        }, null, 8, Qr), [
                          [e.vModelText, Te[o.id]]
                        ])
                      ]),
                      e.withDirectives(e.createElementVNode("textarea", {
                        "onUpdate:modelValue": (r) => o.content = r,
                        placeholder: n.$t("这一章还没有正文。点「生成」让 AI 按招标要求写，或者直接在这里手写。"),
                        onChange: (r) => Nn(o)
                      }, null, 40, ei), [
                        [e.vModelText, o.content]
                      ]),
                      o.placeholders?.length ? (e.openBlock(), e.createElementBlock("div", ti, [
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
        e.createVNode(X, {
          "step-key": "review",
          index: 5,
          title: e.unref(l).metas[5].title,
          hint: e.unref(l).metas[5].hint,
          icon: e.unref(l).metas[5].icon,
          runtime: e.unref(l).runtime.review,
          "is-current": e.unref(l).currentKey.value === "review"
        }, {
          default: e.withCtx(() => [
            e.createElementVNode("div", ni, [
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn primary",
                disabled: g.value,
                onClick: t[45] || (t[45] = (o) => Ne(!1))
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
              ], 8, oi),
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn",
                disabled: g.value || !ot.value,
                onClick: t[46] || (t[46] = (o) => Vt(!0))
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
              ], 8, li),
              e.createElementVNode("button", {
                type: "button",
                class: "bw-btn primary",
                disabled: g.value || !ot.value || be.value,
                title: be.value ? n.$t("先处理掉阻断项") : "",
                onClick: t[47] || (t[47] = (o) => Vt(!1))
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
              ], 8, ai)
            ]),
            e.createVNode(Lt, {
              sections: e.unref(a).sections,
              busy: ne.value,
              remember: P.value,
              onApply: ht,
              "onUpdate:remember": je
            }, null, 8, ["sections", "busy", "remember"]),
            e.unref(a).compliance.length ? (e.openBlock(), e.createElementBlock("div", si, [
              e.createElementVNode("header", ri, [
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
                fe.value ? (e.openBlock(), e.createElementBlock("em", ii, [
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
                    class: e.normalizeClass(["bw-chip static", be.value ? "bad" : "ok"])
                  },
                  e.toDisplayString(be.value ? n.$t("有阻断项，只能导草稿") : n.$t("可以导出正式件")),
                  3
                  /* TEXT, CLASS */
                )
              ]),
              e.createElementVNode("div", ci, [
                e.createElementVNode("table", di, [
                  e.createElementVNode("tbody", null, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(e.unref(a).compliance, (o) => (e.openBlock(), e.createElementBlock("tr", {
                        key: o.id
                      }, [
                        e.createElementVNode("td", ui, [
                          e.createElementVNode(
                            "span",
                            {
                              class: e.normalizeClass(["bw-chip static", o.level === "blocker" ? "bad" : o.level === "warning" ? "warn" : "ok"])
                            },
                            e.toDisplayString(e.unref(Xn)(o.level)),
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
                            mi,
                            e.toDisplayString(o.detail),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("td", pi, [
                          o.stepKey ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: "bw-btn sm",
                            onClick: (r) => e.unref(Q)(o.stepKey)
                          }, e.toDisplayString(n.$t("去处理")), 9, vi)) : e.createCommentVNode("v-if", !0),
                          o.level !== "ok" ? (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "bw-btn sm",
                            title: n.$t("我已核对过，这条不再阻断导出（自检表里仍会列出）"),
                            onClick: (r) => $n(o.id)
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
                          ], 8, gi)) : _n(o.id) ? (e.openBlock(), e.createElementBlock("button", {
                            key: 2,
                            type: "button",
                            class: "bw-btn sm",
                            onClick: (r) => Bn(o.id)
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
                          ], 8, fi)) : e.createCommentVNode("v-if", !0)
                        ])
                      ]))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])
                ])
              ])
            ])) : e.createCommentVNode("v-if", !0),
            e.unref(a).exports.length ? (e.openBlock(), e.createElementBlock("div", bi, [
              e.createElementVNode("header", wi, [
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
              e.createElementVNode("div", yi, [
                e.createElementVNode("table", ki, [
                  e.createElementVNode("tbody", null, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(e.unref(a).exports, (o, r) => (e.openBlock(), e.createElementBlock("tr", {
                        key: `${o.path}_${r}`
                      }, [
                        e.createElementVNode(
                          "td",
                          hi,
                          e.toDisplayString(Ft(o.path)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode("td", Ni, [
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
                          Vi,
                          e.toDisplayString(e.unref(At)(o.at)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode("td", Ei, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "bw-btn sm",
                            onClick: (u) => e.unref(me.openPath)(o.path)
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
                          ], 8, Si),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "bw-btn sm",
                            onClick: (u) => e.unref(me.openPath)(o.path, !0)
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
                          ], 8, _i)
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
  $i as default
};
