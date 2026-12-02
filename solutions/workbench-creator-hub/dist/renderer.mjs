const e = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue"];
if (!e) throw new Error("宿主模块未就绪：npm:vue");
e.default;
const o = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/i18n.ts"];
if (!o) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/i18n.ts");
o.default;
const de = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/PageBackButton.vue"];
if (!de) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/PageBackButton.vue");
const Ve = de.default, ue = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/StickyProgress.vue"];
if (!ue) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/StickyProgress.vue");
const Ne = ue.default, me = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/StepCard.vue"];
if (!me) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/StepCard.vue");
const $e = me.default, oe = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts"];
if (!oe) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts");
oe.default;
const ne = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/ipcPlain.ts"];
if (!ne) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/ipcPlain.ts");
ne.default;
const we = "workbench-creator-hub", ie = "/workbenches/creator-hub";
function Se() {
  const m = globalThis.__TOTALCLAW_SDK__?.forSolution?.(we);
  if (!m?.invoke) throw new Error(o.t("方案运行时不可用"));
  return m;
}
function T(a, m) {
  return Se().invoke(a, m === void 0 ? void 0 : ne.toPlain(m));
}
function S(a) {
  return a ? (a?.message || String(a)).replace(/^Error invoking remote method '[^']+': /, "").replace(/^Error: /, "") : o.t("未知错误");
}
function C(a) {
  switch (a) {
    case "douyin":
      return o.t("抖音");
    case "xiaohongshu":
      return o.t("小红书");
    case "rednote":
      return o.t("海外小红书");
    case "kuaishou":
      return o.t("快手");
    case "wxchannels":
      return o.t("视频号");
    case "tiktok":
      return "TikTok";
    case "bilibili":
      return o.t("哔哩哔哩");
    case "instagram":
      return "Instagram";
    case "twitter":
      return "X";
    case "facebook":
      return "Facebook";
    case "youtube":
      return "YouTube";
    default:
      return String(a);
  }
}
function pe(a) {
  switch (a) {
    case "publishRun":
      return o.t("自动上传并填好文案，你确认后发布");
    case "meta":
      return o.t("自动放入视频与文案，最后由你点发布");
    case "youtube":
      return o.t("在外部 Chrome 放入视频，由你完成发布");
    default:
      return o.t("打开上传页并复制文案，由你上传发布");
  }
}
function ce(a) {
  return a === "logged_in" ? o.t("已登录") : a === "logged_out" ? o.t("未登录") : o.t("未检测");
}
function _e(a) {
  switch (a) {
    case "new":
      return o.t("待处理");
    case "drafted":
      return o.t("AI 已起草");
    case "approved":
      return o.t("已确认，待你发出");
    case "sent":
      return o.t("已发出");
    default:
      return o.t("已跳过");
  }
}
function De() {
  const a = o.i18n?.global?.locale, m = a && typeof a == "object" && "value" in a ? a.value : a;
  return typeof m == "string" && m ? m : "zh-CN";
}
function z(a) {
  if (a == null || !Number.isFinite(a)) return "—";
  if (a < 1e4) return String(a);
  try {
    return new Intl.NumberFormat(De(), { notation: "compact", maximumFractionDigits: 1 }).format(a);
  } catch {
    return String(a);
  }
}
function H(a) {
  if (!a) return "—";
  const m = new Date(a), c = (V) => String(V).padStart(2, "0");
  return `${m.getMonth() + 1}-${c(m.getDate())} ${c(m.getHours())}:${c(m.getMinutes())}`;
}
function he(a) {
  return a ? a.platforms.filter((m) => a.accounts[m.id]?.status === "logged_in") : [];
}
const Y = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/composables/overseasPublish.ts"];
if (!Y) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/composables/overseasPublish.ts");
Y.default;
const ee = "ads-publish-youtube";
function j(a, m = "read") {
  return m === "watch" ? "creator-hub-watch" : `creator-hub-${a}`;
}
function le() {
  const a = window.electronAPI?.browserTabs;
  if (!a?.create || !a?.command) throw new Error(o.t("内置浏览器接口不可用"));
  return a;
}
const ae = (a) => new Promise((m) => setTimeout(m, a)), Be = `(() => {
  const clip = (s, n) => String(s || '').slice(0, n);
  const links = [];
  const seen = new Set();
  for (const a of Array.from(document.querySelectorAll('a[href]'))) {
    const href = a.href;
    if (!/^https?:/i.test(href) || seen.has(href)) continue;
    seen.add(href);
    links.push([clip(String(a.innerText || a.getAttribute('aria-label') || a.getAttribute('title') || '').replace(/\\s+/g, ' ').trim(), 120), href]);
    if (links.length >= 200) break;
  }
  const media = [];
  for (const v of Array.from(document.querySelectorAll('video'))) {
    const s = v.currentSrc || v.src || '';
    if (s) media.push(s);
    for (const so of Array.from(v.querySelectorAll('source'))) if (so.src) media.push(so.src);
  }
  const og = document.querySelector('meta[property="og:video"],meta[property="og:video:url"],meta[property="og:video:secure_url"]');
  if (og && og.content) media.push(og.content);
  return JSON.stringify({ url: location.href, title: document.title, text: clip(document.body ? document.body.innerText : '', 60000), links, media: media.slice(0, 10) });
})()`, Ce = "(() => (document.readyState || '') + '|' + (document.body ? document.body.innerText.length : 0) + '|' + document.querySelectorAll('video').length)()";
function Te(a) {
  return `((needle) => {
  const c = (s) => String(s || '').toLowerCase().replace(/\\s+/g, '');
  const n = c(needle);
  const head = n.slice(0, 10);
  if (head.length < 2) return false;
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = w.nextNode())) {
    if (!c(node.nodeValue).includes(head.slice(0, Math.min(head.length, 6)))) continue;
    let el = node.parentElement;
    while (el && el !== document.body && !c(el.innerText).includes(n.slice(0, 30))) el = el.parentElement;
    if (!el || el === document.body) continue;
    el.scrollIntoView({ block: 'center' });
    el.style.outline = '3px solid #f59e0b';
    el.style.outlineOffset = '2px';
    return true;
  }
  return false;
})(${JSON.stringify(a)})`;
}
function Ae(a) {
  if (a?.success === !1) throw new Error(String(a?.error || o.t("浏览器操作失败")));
  const m = a?.data?.result;
  if (typeof m != "string") return m ?? null;
  try {
    return JSON.parse(m);
  } catch {
    return m;
  }
}
async function se(a, m) {
  return Ae(await le().command({ contextId: a, command: "eval", args: [m] }));
}
async function fe(a) {
  try {
    const m = await window.electronAPI?.browserTabs?.list?.();
    return Array.isArray(m?.tabs) && m.tabs.some((c) => c?.contextId === a);
  } catch {
    return !1;
  }
}
async function ke() {
  try {
    await window.electronAPI?.browserTabs?.setVisible?.(!0);
  } catch {
  }
}
async function X(a, m, c, V) {
  if (a === "external") {
    const v = window.electronAPI?.browserTabs?.openForeground;
    if (typeof v != "function") throw new Error(o.t("当前版本未开放外部浏览器登录"));
    await v({ contextId: ee, url: c, browserKey: Y.FOREGROUND_SHARED_BROWSER_KEY });
    return;
  }
  await le().create({ url: c, contextId: V || j(m), source: "agent", activate: !0 }), await ke();
}
async function Le(a, m, c) {
  const V = Date.now() + m;
  let v = -1, f = 0;
  for (; Date.now() < V; ) {
    await ae(1e3);
    let g = "";
    try {
      g = String(await se(a, Ce));
    } catch {
      continue;
    }
    const [y, k, D] = g.split("|"), B = Number(k) || 0;
    if (y === "complete" && B > 30 && B === v && (!c || Number(D) > 0)) {
      if (f += 1, f >= 2) return;
    } else
      f = 0;
    v = B;
  }
}
async function Q(a) {
  const m = a.timeoutMs ?? 2e4;
  if (a.browser === "external") return Oe(a, m);
  const c = le();
  if (a.url)
    await c.create({ url: a.url, contextId: a.contextId, source: "agent", activate: !0 });
  else if (!await fe(a.contextId))
    throw new Error(o.t("还没有打开这个平台的页面，请先点「打开」"));
  await ke(), await Le(a.contextId, m, !!a.waitVideo);
  for (let v = 0; v < (a.scrolls ?? 0); v += 1)
    await c.command({ contextId: a.contextId, command: "scroll", args: ["down", "1400"] }), await ae(1500);
  const V = await se(a.contextId, Be);
  if (!V || typeof V != "object") throw new Error(o.t("没能读到页面内容"));
  return V;
}
async function Oe(a, m) {
  const c = window.electronAPI?.browserTabs;
  if (typeof c?.readForeground != "function") throw new Error(o.t("当前版本未开放外部浏览器登录"));
  a.url && await c.openForeground({ contextId: ee, url: a.url, browserKey: Y.FOREGROUND_SHARED_BROWSER_KEY });
  const V = Date.now() + m;
  let v = -1, f = null;
  for (; Date.now() < V; ) {
    await ae(1500);
    try {
      f = await c.readForeground({ contextId: ee, browserKey: Y.FOREGROUND_SHARED_BROWSER_KEY });
    } catch (y) {
      throw a.url ? y : new Error(o.t("还没有打开这个平台的页面，请先点「打开」"));
    }
    const g = String(f?.text || "").length;
    if (g > 30 && g === v) break;
    v = g;
  }
  if (!f) throw new Error(o.t("没能读到页面内容"));
  return { url: String(f.url || ""), title: String(f.title || ""), text: String(f.text || ""), links: [] };
}
async function Pe(a, m) {
  try {
    return await se(a, Te(m)) === !0;
  } catch {
    return !1;
  }
}
async function te(a) {
  try {
    return await navigator.clipboard.writeText(a), !0;
  } catch {
    try {
      const m = document.createElement("textarea");
      m.value = a, m.style.position = "fixed", m.style.opacity = "0", document.body.appendChild(m), m.select();
      const c = document.execCommand("copy");
      return m.remove(), c;
    } catch {
      return !1;
    }
  }
}
const Ie = {
  class: "ch-section",
  "data-test": "ch-accounts"
}, Fe = { class: "ch-note" }, Ke = { class: "ch-row" }, Re = {
  class: "ch-seg",
  role: "tablist"
}, We = ["onClick"], Me = { class: "ch-muted" }, ze = { class: "ch-grid" }, Ue = ["data-platform", "data-status"], qe = { class: "ch-pnote" }, He = { key: 0 }, je = {
  key: 0,
  class: "ch-row"
}, Ye = ["onUpdate:modelValue", "placeholder", "data-test"], Ge = ["disabled", "onClick"], Je = { class: "ch-caps" }, Xe = ["data-test", "onClick"], Qe = ["disabled", "data-test", "onClick"], Ze = ["onClick"], xe = ["onClick"], et = /* @__PURE__ */ e.defineComponent({
  __name: "AccountsStep",
  props: {
    boot: {},
    ctl: {}
  },
  emits: ["changed"],
  setup(a, { emit: m }) {
    const c = a, V = m, v = e.ref("all"), f = e.computed(() => [
      { id: "all", label: o.t("全部") },
      { id: "cn", label: o.t("国内平台") },
      { id: "global", label: o.t("海外平台") }
    ]), g = e.computed(() => c.boot.platforms.filter((l) => v.value === "all" || l.region === v.value)), y = e.computed(() => c.boot.platforms.filter((l) => c.boot.accounts[l.id]?.status === "logged_in").length), k = e.ref(""), D = e.ref(""), B = e.reactive({});
    e.watch(() => c.boot.accounts, (l) => {
      for (const t of c.boot.platforms) t.worksOnProfile && B[t.id] === void 0 && (B[t.id] = l[t.id]?.profileUrl || "");
    }, { immediate: !0 });
    const _ = e.ref(!1);
    function N(l) {
      return c.boot.accounts[l]?.status || "unknown";
    }
    function O(l, t = !1) {
      D.value = l, _.value = t;
    }
    async function F(l) {
      try {
        await X(l.browser, l.id, l.urls.login), O(l.browser === "external" ? o.t("{p0} 已在弹出的 Chrome 窗口打开，请你本人完成登录，然后回来点「检测登录态」", { p0: C(l.id) }) : o.t("{p0} 已在右侧内置浏览器打开，请你本人完成登录，然后回来点「检测登录态」", { p0: C(l.id) }));
      } catch (t) {
        O(o.t("无法打开 {p0}：{p1}", { p0: C(l.id), p1: S(t) }), !0);
      }
    }
    async function K(l) {
      k.value = l.id, c.ctl.start();
      try {
        const t = j(l.id), s = l.browser === "external" || await fe(t), u = await Q({ browser: l.browser, contextId: t, ...s ? {} : { url: l.urls.login }, timeoutMs: 15e3 }), $ = await T("account.check", { platform: l.id, page: u });
        V("changed"), O(`${C(l.id)}：${$.account.note || ce($.account.status)}`, $.account.status !== "logged_in"), c.ctl.done(o.t("已登录 {n} 个平台", { n: y.value + ($.account.status === "logged_in" && N(l.id) !== "logged_in" ? 1 : 0) }));
      } catch (t) {
        O(S(t), !0), c.ctl.fail(t);
      } finally {
        k.value = "";
      }
    }
    async function A(l) {
      try {
        await T("account.profile", { platform: l.id, url: (B[l.id] || "").trim() }), V("changed"), O(o.t("已记下你的 {p0} 主页：读本账号作品时只读这个主页", { p0: C(l.id) }));
      } catch (t) {
        O(S(t), !0);
      }
    }
    async function P(l, t) {
      try {
        await T("account.confirm", { platform: l.id, status: t }), V("changed"), O(t === "logged_in" ? o.t("已记下：{p0} 由你确认已登录", { p0: C(l.id) }) : o.t("已记下：{p0} 未登录", { p0: C(l.id) }));
      } catch (s) {
        O(S(s), !0);
      }
    }
    return (l, t) => (e.openBlock(), e.createElementBlock("div", Ie, [
      e.createElementVNode("p", Fe, [
        t[0] || (t[0] = e.createElementVNode(
          "i",
          { class: "ri-shield-user-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(l.$t("登录由你本人在浏览器里完成（扫码 / 密码 / 验证码），工作台不保存账号密码。内置浏览器按 TotalClaw 账号保存登录状态，同一平台同时只能登录一个账号；YouTube 因 Google 限制在外部 Chrome 里登录。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("div", Ke, [
        e.createElementVNode("div", Re, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(f.value, (s) => (e.openBlock(), e.createElementBlock("button", {
              key: s.id,
              type: "button",
              class: e.normalizeClass({ on: v.value === s.id }),
              onClick: (u) => v.value = s.id
            }, e.toDisplayString(s.label), 11, We))),
            128
            /* KEYED_FRAGMENT */
          ))
        ]),
        e.createElementVNode(
          "span",
          Me,
          e.toDisplayString(l.$t("已登录 {n} / {m} 个平台", { n: y.value, m: a.boot.platforms.length })),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("div", ze, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(g.value, (s) => (e.openBlock(), e.createElementBlock("article", {
            key: s.id,
            class: e.normalizeClass(["ch-pcard", `is-${N(s.id)}`]),
            "data-platform": s.id,
            "data-status": N(s.id)
          }, [
            e.createElementVNode("header", null, [
              e.createElementVNode(
                "span",
                {
                  class: "ch-mark",
                  style: e.normalizeStyle({ background: s.color })
                },
                e.toDisplayString(s.mark),
                5
                /* TEXT, STYLE */
              ),
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(e.unref(C)(s.id)),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "em",
                {
                  class: e.normalizeClass(["ch-chip", N(s.id)])
                },
                e.toDisplayString(e.unref(ce)(N(s.id))),
                3
                /* TEXT, CLASS */
              )
            ]),
            e.createElementVNode("p", qe, [
              e.createTextVNode(
                e.toDisplayString(a.boot.accounts[s.id]?.note || (s.browser === "external" ? l.$t("在外部 Chrome 里登录") : l.$t("在右侧内置浏览器里登录"))) + " ",
                1
                /* TEXT */
              ),
              a.boot.accounts[s.id]?.checkedAt ? (e.openBlock(), e.createElementBlock(
                "small",
                He,
                "· " + e.toDisplayString(e.unref(H)(a.boot.accounts[s.id]?.checkedAt)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            s.worksOnProfile ? (e.openBlock(), e.createElementBlock("div", je, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": (u) => B[s.id] = u,
                class: "ch-in grow",
                placeholder: l.$t("你自己的主页链接（读本账号作品只认它）"),
                "data-test": `ch-profile-${s.id}`
              }, null, 8, Ye), [
                [e.vModelText, B[s.id]]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "ch-btn sm",
                disabled: !(B[s.id] || "").trim(),
                onClick: (u) => A(s)
              }, e.toDisplayString(l.$t("保存")), 9, Ge)
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("ul", Je, [
              e.createElementVNode("li", null, [
                t[1] || (t[1] = e.createElementVNode(
                  "i",
                  { class: "ri-film-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(s.worksOnProfile ? l.$t("作品：读你填写的本人主页") : l.$t("作品：读创作者后台")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("li", null, [
                t[2] || (t[2] = e.createElementVNode(
                  "i",
                  { class: "ri-send-plane-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(e.unref(pe)(s.publish)),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("li", null, [
                t[3] || (t[3] = e.createElementVNode(
                  "i",
                  { class: "ri-radar-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(s.monitor.keyword || s.monitor.profile ? l.$t("支持关键词 / 主页监控") : l.$t("暂不支持监控（没有网页版公开搜索）")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("li", null, [
                t[4] || (t[4] = e.createElementVNode(
                  "i",
                  { class: "ri-download-2-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(s.download === "direct" ? l.$t("可保存本账号作品") : l.$t("下载请用平台后台自带功能")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createElementVNode("footer", null, [
              e.createElementVNode("button", {
                type: "button",
                class: "ch-btn sm",
                "data-test": `ch-login-${s.id}`,
                onClick: (u) => F(s)
              }, [
                t[5] || (t[5] = e.createElementVNode(
                  "i",
                  { class: "ri-login-box-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(l.$t("打开登录页")),
                  1
                  /* TEXT */
                )
              ], 8, Xe),
              e.createElementVNode("button", {
                type: "button",
                class: "ch-btn sm pri",
                disabled: k.value === s.id,
                "data-test": `ch-check-${s.id}`,
                onClick: (u) => K(s)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(k.value === s.id ? "ri-loader-4-line spin" : "ri-shield-check-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(l.$t("检测登录态")),
                  1
                  /* TEXT */
                )
              ], 8, Qe),
              N(s.id) !== "logged_in" ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ch-btn sm ghost",
                onClick: (u) => P(s, "logged_in")
              }, e.toDisplayString(l.$t("我已登录")), 9, Ze)) : (e.openBlock(), e.createElementBlock("button", {
                key: 1,
                type: "button",
                class: "ch-btn sm ghost",
                onClick: (u) => P(s, "logged_out")
              }, e.toDisplayString(l.$t("标记未登录")), 9, xe))
            ])
          ], 10, Ue))),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      D.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 0,
          class: e.normalizeClass(["ch-msg", { bad: _.value }]),
          role: "status"
        },
        e.toDisplayString(D.value),
        3
        /* TEXT, CLASS */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), tt = ["plays", "likes", "comments", "shares", "collects"], ot = {
  class: "ch-section",
  "data-test": "ch-works"
}, nt = {
  key: 0,
  class: "ch-empty"
}, lt = { class: "ch-row" }, at = { class: "ch-seg wrap" }, st = ["data-test", "onClick"], rt = { key: 0 }, it = {
  key: 0,
  class: "ch-row"
}, ct = ["disabled"], dt = ["disabled"], ut = { class: "ch-muted" }, mt = {
  key: 1,
  class: "ch-note warn"
}, pt = {
  key: 2,
  class: "ch-note warn"
}, ht = {
  key: 4,
  class: "ch-tiles"
}, ft = { class: "ch-tile" }, kt = { class: "ch-tile" }, gt = { class: "ch-tile" }, vt = { class: "ch-tile" }, yt = { class: "ch-tile" }, bt = { class: "sm" }, Et = {
  key: 5,
  class: "ch-muted"
}, Vt = {
  key: 6,
  class: "ch-table-wrap"
}, Nt = {
  class: "ch-table",
  "data-test": "ch-works-table"
}, $t = ["data-work"], wt = { class: "title" }, St = ["title"], _t = { class: "ops" }, Dt = ["onClick"], Bt = ["disabled", "data-test", "onClick"], Ct = {
  key: 7,
  class: "ch-empty"
}, Tt = {
  key: 8,
  class: "ch-sub"
}, At = { class: "ch-table compact" }, Lt = { class: "ch-sub" }, Ot = {
  class: "ch-table compact",
  "data-test": "ch-works-overview"
}, Pt = {
  key: 1,
  colspan: "5",
  class: "ch-muted"
}, It = { class: "ch-row" }, Ft = ["title"], Kt = { class: "ch-muted" }, Rt = /* @__PURE__ */ e.defineComponent({
  __name: "WorksStep",
  props: {
    boot: {},
    ctl: {}
  },
  emits: ["changed"],
  setup(a, { emit: m }) {
    const c = a, V = m, v = e.computed(() => he(c.boot)), f = e.ref("");
    e.watch(v, (r) => {
      r.some((E) => E.id === f.value) || (f.value = r[0]?.id || "");
    }, { immediate: !0 });
    const g = e.computed(() => c.boot.platforms.find((r) => r.id === f.value) || null), y = e.computed(() => f.value && c.boot.works[f.value] || null), k = tt, D = e.computed(() => (y.value?.items || []).reduce((r, E) => r + E.unverified.length, 0)), B = e.computed(() => c.boot.snapshots.filter((r) => r.platform === f.value).slice(-10).reverse()), _ = e.computed(() => c.boot.platforms.filter((r) => c.boot.accounts[r.id]?.status === "logged_in" || c.boot.works[r.id]).map((r) => ({ id: r.id, works: c.boot.works[r.id] || null }))), N = e.ref(!1), O = e.ref(""), F = e.ref(""), K = e.ref(!1);
    function A(r, E = !1) {
      F.value = r, K.value = E;
    }
    function P(r, E) {
      return r.items.reduce((n, d) => n + (typeof d.metrics[E] == "number" ? d.metrics[E] : 0), 0);
    }
    function l(r) {
      return y.value ? P(y.value, r) : 0;
    }
    async function t(r) {
      const E = g.value;
      if (!(!E || N.value)) {
        N.value = !0, A(o.t("正在打开并读取 {p0} 的页面…", { p0: C(E.id) }));
        try {
          let n;
          try {
            n = await T("read.begin", { platform: E.id, kind: "works" });
          } catch (I) {
            A(S(I), !0);
            return;
          }
          c.ctl.start();
          const d = await Q({ browser: n.browser, contextId: j(E.id), ...r ? { url: n.url } : {}, scrolls: 2 }), i = await T("works.ingest", { platform: E.id, page: d });
          V("changed"), A(o.t("读到 {p0} 条作品（新增 {p1} 条）", { p0: i.works.items.length, p1: i.added })), c.ctl.done(o.t("{p0}：{p1} 条作品", { p0: C(E.id), p1: i.works.items.length }));
        } catch (n) {
          A(S(n), !0), c.ctl.fail(n);
        } finally {
          N.value = !1;
        }
      }
    }
    async function s(r) {
      const E = g.value;
      if (E)
        try {
          await X(E.browser, E.id, r);
        } catch (n) {
          A(S(n), !0);
        }
    }
    async function u(r, E) {
      const n = g.value;
      if (!(!n || O.value)) {
        O.value = r, A(o.t("正在打开作品页并保存视频…"));
        try {
          const d = await Q({ browser: "embedded", contextId: j(n.id), url: E, waitVideo: !0, timeoutMs: 2e4 }), i = await T("download.work", { platform: n.id, workId: r, page: d });
          V("changed"), i.state === "done" ? A(o.t("已保存到：{p0}", { p0: i.path || "" })) : A(i.error || o.t("没有保存"), !0);
        } catch (d) {
          A(S(d), !0);
        } finally {
          O.value = "";
        }
      }
    }
    async function $() {
      try {
        const r = await T("works.export", {});
        A(o.t("已导出：{p0}", { p0: r.path })), window.electronAPI?.solution?.openPath?.(r.path, { reveal: !0 });
      } catch (r) {
        A(S(r), !0);
      }
    }
    async function U() {
      try {
        const r = await T("download.ensureDir");
        await window.electronAPI?.solution?.openPath?.(r.dir);
      } catch (r) {
        A(S(r), !0);
      }
    }
    async function W() {
      try {
        (await T("download.pickDir")).changed && V("changed");
      } catch (r) {
        A(S(r), !0);
      }
    }
    return (r, E) => (e.openBlock(), e.createElementBlock("div", ot, [
      v.value.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("div", lt, [
            e.createElementVNode("div", at, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(v.value, (n) => (e.openBlock(), e.createElementBlock("button", {
                  key: n.id,
                  type: "button",
                  class: e.normalizeClass({ on: f.value === n.id }),
                  "data-test": `ch-works-pick-${n.id}`,
                  onClick: (d) => f.value = n.id
                }, [
                  e.createTextVNode(
                    e.toDisplayString(e.unref(C)(n.id)),
                    1
                    /* TEXT */
                  ),
                  a.boot.works[n.id] ? (e.openBlock(), e.createElementBlock(
                    "small",
                    rt,
                    "· " + e.toDisplayString(a.boot.works[n.id].items.length),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ], 10, st))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ]),
          g.value ? (e.openBlock(), e.createElementBlock("div", it, [
            e.createElementVNode("button", {
              type: "button",
              class: "ch-btn pri",
              disabled: N.value,
              "data-test": "ch-works-read",
              onClick: E[0] || (E[0] = (n) => t(!0))
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(N.value ? "ri-loader-4-line spin" : "ri-file-list-3-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(r.$t("读取本账号作品")),
                1
                /* TEXT */
              )
            ], 8, ct),
            e.createElementVNode("button", {
              type: "button",
              class: "ch-btn",
              disabled: N.value,
              onClick: E[1] || (E[1] = (n) => t(!1))
            }, [
              E[2] || (E[2] = e.createElementVNode(
                "i",
                { class: "ri-focus-3-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(r.$t("读取当前页面")),
                1
                /* TEXT */
              )
            ], 8, dt),
            e.createElementVNode(
              "span",
              ut,
              e.toDisplayString(r.$t("打开平台后台的作品列表，读页面上能看到的标题与数字；同一页面 {n} 秒内只读一次。", { n: a.boot.limits.readGapSec })),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          g.value?.worksOnProfile ? (e.openBlock(), e.createElementBlock("p", mt, [
            E[3] || (E[3] = e.createElementVNode(
              "i",
              { class: "ri-information-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(a.boot.accounts[g.value.id]?.profileUrl ? r.$t("{p0} 的作品从你在第 1 步填写的本人主页读取：{p1}", { p0: e.unref(C)(g.value.id), p1: a.boot.accounts[g.value.id]?.profileUrl || "" }) : r.$t("{p0} 的作品在你本人主页上：请先在第 1 步填写你自己的主页链接", { p0: e.unref(C)(g.value.id) })),
              1
              /* TEXT */
            )
          ])) : g.value?.browser === "external" ? (e.openBlock(), e.createElementBlock("p", pt, [
            E[4] || (E[4] = e.createElementVNode(
              "i",
              { class: "ri-information-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(r.$t("{p0} 在外部 Chrome 里读取：如果打开的不是 Studio 的「内容」页，请在 Chrome 里切到「内容」后点「读取当前页面」。", { p0: e.unref(C)(g.value.id) })),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          F.value ? (e.openBlock(), e.createElementBlock(
            "p",
            {
              key: 3,
              class: e.normalizeClass(["ch-msg", { bad: K.value }]),
              role: "status"
            },
            e.toDisplayString(F.value),
            3
            /* TEXT, CLASS */
          )) : e.createCommentVNode("v-if", !0),
          y.value ? (e.openBlock(), e.createElementBlock("div", ht, [
            e.createElementVNode("div", ft, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(r.$t("作品")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(y.value.items.length),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("div", kt, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(r.$t("播放")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(e.unref(z)(l("plays"))),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("div", gt, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(r.$t("点赞")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(e.unref(z)(l("likes"))),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("div", vt, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(r.$t("评论")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(e.unref(z)(l("comments"))),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("div", yt, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(r.$t("读取时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "strong",
                bt,
                e.toDisplayString(e.unref(H)(y.value.fetchedAt)),
                1
                /* TEXT */
              )
            ])
          ])) : e.createCommentVNode("v-if", !0),
          y.value && (y.value.dropped || D.value) ? (e.openBlock(), e.createElementBlock(
            "p",
            Et,
            e.toDisplayString(r.$t("核对：{p0} 条标题在页面上找不到已丢弃，{p1} 个数字在页面原文里找不到、标为「未核实」不计入合计。", { p0: y.value.dropped, p1: D.value })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          y.value?.items.length ? (e.openBlock(), e.createElementBlock("div", Vt, [
            e.createElementVNode("table", Nt, [
              e.createElementVNode("thead", null, [
                e.createElementVNode("tr", null, [
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(r.$t("作品")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(r.$t("发布时间")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(r.$t("播放")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(r.$t("点赞")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(r.$t("评论")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(r.$t("分享")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(r.$t("收藏")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(r.$t("操作")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              e.createElementVNode("tbody", null, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(y.value.items, (n) => (e.openBlock(), e.createElementBlock("tr", {
                    key: n.id,
                    "data-work": n.id
                  }, [
                    e.createElementVNode(
                      "td",
                      wt,
                      e.toDisplayString(n.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "td",
                      null,
                      e.toDisplayString(n.publishedAt || "—"),
                      1
                      /* TEXT */
                    ),
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(e.unref(k), (d) => (e.openBlock(), e.createElementBlock("td", { key: d }, [
                        n.unverified.includes(d) ? (e.openBlock(), e.createElementBlock("span", {
                          key: 0,
                          class: "ch-chip warn",
                          title: r.$t("页面原文里找不到这个数字，没有采用")
                        }, e.toDisplayString(r.$t("未核实")), 9, St)) : (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 1 },
                          [
                            e.createTextVNode(
                              e.toDisplayString(e.unref(z)(n.metrics[d])),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ]))),
                      128
                      /* KEYED_FRAGMENT */
                    )),
                    e.createElementVNode("td", _t, [
                      n.url ? (e.openBlock(), e.createElementBlock("button", {
                        key: 0,
                        type: "button",
                        class: "ch-btn xs ghost",
                        onClick: (d) => s(n.url)
                      }, e.toDisplayString(r.$t("打开")), 9, Dt)) : e.createCommentVNode("v-if", !0),
                      n.url && g.value?.download === "direct" ? (e.openBlock(), e.createElementBlock("button", {
                        key: 1,
                        type: "button",
                        class: "ch-btn xs",
                        disabled: !!O.value,
                        "data-test": `ch-dl-${n.id}`,
                        onClick: (d) => u(n.id, n.url)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(O.value === n.id ? "ri-loader-4-line spin" : "ri-download-2-line")
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createTextVNode(
                          e.toDisplayString(r.$t("下载")),
                          1
                          /* TEXT */
                        )
                      ], 8, Bt)) : e.createCommentVNode("v-if", !0)
                    ])
                  ], 8, $t))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ])
          ])) : y.value ? (e.openBlock(), e.createElementBlock(
            "p",
            Ct,
            e.toDisplayString(r.$t("页面上没有认出作品。确认右侧打开的是你的作品列表后，点「读取当前页面」。")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          B.value.length ? (e.openBlock(), e.createElementBlock("section", Tt, [
            e.createElementVNode(
              "h4",
              null,
              e.toDisplayString(r.$t("每日数据（本机记录，每天保留最后一次读取）")),
              1
              /* TEXT */
            ),
            e.createElementVNode("table", At, [
              e.createElementVNode("thead", null, [
                e.createElementVNode("tr", null, [
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(r.$t("日期")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(r.$t("作品")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(r.$t("播放")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(r.$t("点赞")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(r.$t("评论")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              e.createElementVNode("tbody", null, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(B.value, (n) => (e.openBlock(), e.createElementBlock("tr", {
                    key: n.date
                  }, [
                    e.createElementVNode(
                      "td",
                      null,
                      e.toDisplayString(n.date),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "td",
                      null,
                      e.toDisplayString(n.count),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "td",
                      null,
                      e.toDisplayString(e.unref(z)(n.plays)),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "td",
                      null,
                      e.toDisplayString(e.unref(z)(n.likes)),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "td",
                      null,
                      e.toDisplayString(e.unref(z)(n.comments)),
                      1
                      /* TEXT */
                    )
                  ]))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createElementVNode("section", Lt, [
            e.createElementVNode(
              "h4",
              null,
              e.toDisplayString(r.$t("全部平台概览")),
              1
              /* TEXT */
            ),
            e.createElementVNode("table", Ot, [
              e.createElementVNode("thead", null, [
                e.createElementVNode("tr", null, [
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(r.$t("平台")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(r.$t("作品")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(r.$t("播放")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(r.$t("点赞")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(r.$t("评论")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(r.$t("读取时间")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              e.createElementVNode("tbody", null, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(_.value, (n) => (e.openBlock(), e.createElementBlock("tr", {
                    key: n.id
                  }, [
                    e.createElementVNode(
                      "td",
                      null,
                      e.toDisplayString(e.unref(C)(n.id)),
                      1
                      /* TEXT */
                    ),
                    n.works ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 0 },
                      [
                        e.createElementVNode(
                          "td",
                          null,
                          e.toDisplayString(n.works.items.length),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "td",
                          null,
                          e.toDisplayString(e.unref(z)(P(n.works, "plays"))),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "td",
                          null,
                          e.toDisplayString(e.unref(z)(P(n.works, "likes"))),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "td",
                          null,
                          e.toDisplayString(e.unref(z)(P(n.works, "comments"))),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "td",
                          null,
                          e.toDisplayString(e.unref(H)(n.works.fetchedAt)),
                          1
                          /* TEXT */
                        )
                      ],
                      64
                      /* STABLE_FRAGMENT */
                    )) : (e.openBlock(), e.createElementBlock(
                      "td",
                      Pt,
                      e.toDisplayString(r.$t("还没读取")),
                      1
                      /* TEXT */
                    ))
                  ]))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ])
          ]),
          e.createElementVNode("div", It, [
            e.createElementVNode("button", {
              type: "button",
              class: "ch-btn sm",
              onClick: $
            }, [
              E[5] || (E[5] = e.createElementVNode(
                "i",
                { class: "ri-file-excel-2-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(r.$t("导出作品数据（CSV）")),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ch-btn sm ghost",
              onClick: U
            }, [
              E[6] || (E[6] = e.createElementVNode(
                "i",
                { class: "ri-folder-open-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(r.$t("打开保存位置")),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ch-btn sm ghost",
              onClick: W
            }, [
              E[7] || (E[7] = e.createElementVNode(
                "i",
                { class: "ri-folder-settings-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(r.$t("更改保存位置")),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("span", {
              class: "ch-muted ellipsis",
              title: a.boot.downloadDir
            }, e.toDisplayString(a.boot.downloadDir), 9, Ft)
          ]),
          e.createElementVNode(
            "p",
            Kt,
            e.toDisplayString(r.$t("下载只针对上面「本账号作品」列表里的作品，用你自己的登录会话保存原视频；播放器是分段 / 加密流的平台不保存，请用平台后台自带的下载功能。不提供下载他人作品。")),
            1
            /* TEXT */
          )
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        nt,
        e.toDisplayString(r.$t("还没有已登录的平台：先在第 1 步登录并检测登录态。")),
        1
        /* TEXT */
      ))
    ]));
  }
}), Wt = {
  class: "ch-section",
  "data-test": "ch-comments"
}, Mt = { class: "ch-note" }, zt = {
  key: 0,
  class: "ch-empty"
}, Ut = { class: "ch-row" }, qt = { class: "ch-seg wrap" }, Ht = ["data-test", "onClick"], jt = { key: 0 }, Yt = { class: "ch-row" }, Gt = ["disabled"], Jt = ["disabled"], Xt = { class: "ch-muted" }, Qt = { class: "ch-row" }, Zt = { class: "ch-field grow" }, xt = ["placeholder"], eo = ["disabled"], to = { class: "ch-seg" }, oo = ["onClick"], no = { class: "ch-comments" }, lo = ["data-comment", "data-status"], ao = { class: "ch-chead" }, so = ["value", "aria-label"], ro = { key: 1 }, io = {
  key: 2,
  class: "ellipsis"
}, co = { class: "ch-ctext" }, uo = ["onUpdate:modelValue", "readonly", "placeholder", "data-test"], mo = { class: "ch-row" }, po = ["disabled", "data-test", "onClick"], ho = ["disabled", "data-test", "onClick"], fo = ["disabled", "onClick"], ko = ["disabled", "data-test", "onClick"], go = ["onClick"], vo = ["disabled", "onClick"], yo = {
  key: 1,
  class: "ch-muted"
}, bo = {
  key: 1,
  class: "ch-empty"
}, Eo = /* @__PURE__ */ e.defineComponent({
  __name: "CommentsStep",
  props: {
    boot: {},
    ctl: {}
  },
  emits: ["changed"],
  setup(a, { emit: m }) {
    const c = a, V = m, v = e.computed(() => he(c.boot)), f = e.ref("");
    e.watch(v, (n) => {
      n.some((d) => d.id === f.value) || (f.value = n[0]?.id || "");
    }, { immediate: !0 });
    const g = e.computed(() => c.boot.platforms.find((n) => n.id === f.value) || null), y = e.ref(c.boot.settings.replyPersona || ""), k = e.ref(""), D = e.ref(""), B = e.ref(!1);
    function _(n, d = !1) {
      D.value = n, B.value = d;
    }
    const N = e.computed(() => c.boot.comments.filter((n) => n.platform === f.value).sort((n, d) => d.fetchedAt - n.fetchedAt)), O = e.ref("todo"), F = (n) => n === "new" || n === "drafted" ? "todo" : n, K = e.computed(() => [
      { id: "todo", label: o.t("待处理") },
      { id: "approved", label: o.t("待你发出") },
      { id: "sent", label: o.t("已发出") },
      { id: "skipped", label: o.t("已跳过") }
    ].map((n) => ({ ...n, count: N.value.filter((d) => F(d.status) === n.id).length }))), A = e.computed(() => N.value.filter((n) => F(n.status) === O.value)), P = e.ref([]), l = e.reactive({});
    e.watch(() => c.boot.comments, (n) => {
      for (const d of n)
        (l[d.id] === void 0 || d.status === "approved") && (l[d.id] = d.final || d.draft || "");
      P.value = P.value.filter((d) => n.some((i) => i.id === d && (i.status === "new" || i.status === "drafted")));
    }, { immediate: !0 });
    function t(n) {
      return c.boot.comments.filter((d) => d.platform === n && (d.status === "new" || d.status === "drafted" || d.status === "approved")).length;
    }
    async function s(n) {
      const d = g.value;
      if (!(!d || k.value)) {
        k.value = "read", _(o.t("正在打开并读取 {p0} 的评论页…", { p0: C(d.id) }));
        try {
          let i;
          try {
            i = await T("read.begin", { platform: d.id, kind: "comments" });
          } catch (q) {
            _(S(q), !0);
            return;
          }
          c.ctl.start();
          const I = await Q({ browser: i.browser, contextId: j(d.id), ...n ? { url: i.url } : {}, scrolls: 1 }), R = await T("comments.ingest", { platform: d.id, page: I });
          V("changed"), O.value = "todo", _(o.t("新增 {p0} 条评论（共 {p1} 条；{p2} 条对不上页面原文已丢弃）", { p0: R.added, p1: R.total, p2: R.dropped })), c.ctl.done(o.t("{p0}：{p1} 条评论", { p0: C(d.id), p1: R.total }));
        } catch (i) {
          _(S(i), !0), c.ctl.fail(i);
        } finally {
          k.value = "";
        }
      }
    }
    async function u() {
      if (!(!P.value.length || k.value)) {
        k.value = "draft", c.ctl.start();
        try {
          const n = await T("comments.draft", { ids: P.value.slice(0, 20), persona: y.value });
          for (const d of n) l[d.id] = d.draft || "";
          P.value = [], V("changed"), _(o.t("已起草 {n} 条回复：逐条看过、改好后点「确认这条回复」", { n: n.length })), c.ctl.done();
        } catch (n) {
          _(S(n), !0), c.ctl.fail(n);
        } finally {
          k.value = "";
        }
      }
    }
    const $ = e.ref([]);
    function U(n) {
      $.value.includes(n) || ($.value = [...$.value, n]);
    }
    async function W(n) {
      try {
        await T("comments.update", { id: n, status: "approved", final: l[n] || "" }), V("changed"), _(o.t("已确认。点「复制回复并定位到评论」，到平台页面里粘贴并由你发出。"));
      } catch (d) {
        _(S(d), !0);
      }
    }
    async function r(n, d) {
      try {
        await T("comments.update", { id: n, status: d }), V("changed"), d === "sent" && c.ctl.done(o.t("已发出 {n} 条回复", { n: c.boot.comments.filter((i) => i.status === "sent").length + 1 }));
      } catch (i) {
        _(S(i), !0);
      }
    }
    async function E(n) {
      const d = c.boot.comments.find((R) => R.id === n), i = g.value;
      if (!d || !i) return;
      const I = await te(d.final || l[n] || "");
      try {
        if (i.browser === "external") {
          await X("external", i.id, i.urls.comments), _(I ? o.t("回复已复制。请在弹出的 Chrome 里找到这条评论，粘贴并由你发出，然后回来点「我已在平台发出」。") : o.t("复制失败，请手动复制上面的回复文字。"), !I);
          return;
        }
        const R = j(i.id);
        await X("embedded", i.id, i.urls.comments), await new Promise((Z) => setTimeout(Z, 2500));
        const q = await Pe(R, d.text);
        _([
          I ? o.t("回复已复制。") : o.t("复制失败，请手动复制上面的回复文字。"),
          q ? o.t("右侧页面已定位并描出这条评论：点它的「回复」，粘贴后由你发出，再回来点「我已在平台发出」。") : o.t("没在当前页面找到这条评论（可能需要翻页或进入对应作品），请你在右侧页面里找到它后粘贴发出。")
        ].join(""), !I);
      } catch (R) {
        _(S(R), !0);
      }
    }
    return (n, d) => (e.openBlock(), e.createElementBlock("div", Wt, [
      e.createElementVNode("p", Mt, [
        d[4] || (d[4] = e.createElementVNode(
          "i",
          { class: "ri-chat-check-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(n.$t("只处理你自己作品下的评论：工作台读评论、AI 起草回复，由你逐条修改确认；确认后复制回复并在平台页面定位到那条评论，由你本人粘贴并点发送。工作台不会自动发评论、点赞、关注或私信。")),
          1
          /* TEXT */
        )
      ]),
      v.value.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("div", Ut, [
            e.createElementVNode("div", qt, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(v.value, (i) => (e.openBlock(), e.createElementBlock("button", {
                  key: i.id,
                  type: "button",
                  class: e.normalizeClass({ on: f.value === i.id }),
                  "data-test": `ch-cm-pick-${i.id}`,
                  onClick: (I) => f.value = i.id
                }, [
                  e.createTextVNode(
                    e.toDisplayString(e.unref(C)(i.id)),
                    1
                    /* TEXT */
                  ),
                  t(i.id) ? (e.openBlock(), e.createElementBlock(
                    "small",
                    jt,
                    "· " + e.toDisplayString(t(i.id)),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ], 10, Ht))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ]),
          e.createElementVNode("div", Yt, [
            e.createElementVNode("button", {
              type: "button",
              class: "ch-btn pri",
              disabled: k.value !== "",
              "data-test": "ch-cm-read",
              onClick: d[0] || (d[0] = (i) => s(!0))
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(k.value === "read" ? "ri-loader-4-line spin" : "ri-chat-download-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(n.$t("读取最新评论")),
                1
                /* TEXT */
              )
            ], 8, Gt),
            e.createElementVNode("button", {
              type: "button",
              class: "ch-btn",
              disabled: k.value !== "",
              onClick: d[1] || (d[1] = (i) => s(!1))
            }, [
              d[5] || (d[5] = e.createElementVNode(
                "i",
                { class: "ri-focus-3-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(n.$t("读取当前页面")),
                1
                /* TEXT */
              )
            ], 8, Jt),
            e.createElementVNode(
              "span",
              Xt,
              e.toDisplayString(n.$t("打开平台的评论 / 互动页，只读页面上能看到的评论。")),
              1
              /* TEXT */
            )
          ]),
          D.value ? (e.openBlock(), e.createElementBlock(
            "p",
            {
              key: 0,
              class: e.normalizeClass(["ch-msg", { bad: B.value }]),
              role: "status"
            },
            e.toDisplayString(D.value),
            3
            /* TEXT, CLASS */
          )) : e.createCommentVNode("v-if", !0),
          e.createElementVNode("div", Qt, [
            e.createElementVNode("label", Zt, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(n.$t("回复人设与语气")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": d[2] || (d[2] = (i) => y.value = i),
                class: "ch-in",
                placeholder: n.$t("例如：品牌官方号，亲切简短，不承诺价格")
              }, null, 8, xt), [
                [e.vModelText, y.value]
              ])
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ch-btn pri",
              disabled: !P.value.length || k.value !== "",
              "data-test": "ch-cm-draft",
              onClick: u
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(k.value === "draft" ? "ri-loader-4-line spin" : "ri-quill-pen-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(n.$t("AI 起草回复（{n}）", { n: P.value.length })),
                1
                /* TEXT */
              )
            ], 8, eo)
          ]),
          e.createElementVNode("div", to, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(K.value, (i) => (e.openBlock(), e.createElementBlock("button", {
                key: i.id,
                type: "button",
                class: e.normalizeClass({ on: O.value === i.id }),
                onClick: (I) => O.value = i.id
              }, e.toDisplayString(i.label) + " · " + e.toDisplayString(i.count), 11, oo))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          e.createElementVNode("ul", no, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(A.value, (i) => (e.openBlock(), e.createElementBlock("li", {
                key: i.id,
                class: e.normalizeClass(`is-${i.status}`),
                "data-comment": i.id,
                "data-status": i.status
              }, [
                e.createElementVNode("div", ao, [
                  i.status === "new" || i.status === "drafted" ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                    key: 0,
                    "onUpdate:modelValue": d[3] || (d[3] = (I) => P.value = I),
                    type: "checkbox",
                    value: i.id,
                    "aria-label": n.$t("选择")
                  }, null, 8, so)), [
                    [e.vModelCheckbox, P.value]
                  ]) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(i.author || n.$t("（昵称未识别）")),
                    1
                    /* TEXT */
                  ),
                  i.time ? (e.openBlock(), e.createElementBlock(
                    "small",
                    ro,
                    e.toDisplayString(i.time),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  i.workTitle ? (e.openBlock(), e.createElementBlock(
                    "small",
                    io,
                    "· " + e.toDisplayString(i.workTitle),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode(
                    "em",
                    {
                      class: e.normalizeClass(["ch-chip", i.status])
                    },
                    e.toDisplayString(e.unref(_e)(i.status)),
                    3
                    /* TEXT, CLASS */
                  )
                ]),
                e.createElementVNode(
                  "p",
                  co,
                  e.toDisplayString(i.text),
                  1
                  /* TEXT */
                ),
                i.status !== "skipped" && i.status !== "sent" ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    i.draft !== void 0 || i.status === "approved" || $.value.includes(i.id) ? e.withDirectives((e.openBlock(), e.createElementBlock("textarea", {
                      key: 0,
                      "onUpdate:modelValue": (I) => l[i.id] = I,
                      class: "ch-in",
                      rows: "2",
                      readonly: i.status === "approved",
                      placeholder: i.draft === "" ? n.$t("AI 建议这条不回复（辱骂 / 广告等），需要的话自己写") : "",
                      "data-test": `ch-cm-text-${i.id}`
                    }, null, 8, uo)), [
                      [e.vModelText, l[i.id]]
                    ]) : e.createCommentVNode("v-if", !0),
                    e.createElementVNode("div", mo, [
                      i.status === "approved" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ch-btn sm pri",
                            disabled: k.value !== "",
                            "data-test": `ch-cm-goto-${i.id}`,
                            onClick: (I) => E(i.id)
                          }, [
                            d[6] || (d[6] = e.createElementVNode(
                              "i",
                              { class: "ri-clipboard-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(n.$t("复制回复并定位到评论")),
                              1
                              /* TEXT */
                            )
                          ], 8, po),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ch-btn sm",
                            disabled: k.value !== "",
                            "data-test": `ch-cm-sent-${i.id}`,
                            onClick: (I) => r(i.id, "sent")
                          }, [
                            d[7] || (d[7] = e.createElementVNode(
                              "i",
                              { class: "ri-check-double-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(n.$t("我已在平台发出")),
                              1
                              /* TEXT */
                            )
                          ], 8, ho),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ch-btn sm ghost",
                            disabled: k.value !== "",
                            onClick: (I) => r(i.id, "new")
                          }, e.toDisplayString(n.$t("改回复")), 9, fo)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          i.draft !== void 0 || $.value.includes(i.id) ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: "ch-btn sm pri",
                            disabled: k.value !== "" || !(l[i.id] || "").trim(),
                            "data-test": `ch-cm-approve-${i.id}`,
                            onClick: (I) => W(i.id)
                          }, [
                            d[8] || (d[8] = e.createElementVNode(
                              "i",
                              { class: "ri-check-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(n.$t("确认这条回复")),
                              1
                              /* TEXT */
                            )
                          ], 8, ko)) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ch-btn sm ghost",
                            onClick: (I) => U(i.id)
                          }, e.toDisplayString(n.$t("自己写回复")), 9, go))
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ch-btn sm ghost",
                        disabled: k.value !== "",
                        onClick: (I) => r(i.id, "skipped")
                      }, e.toDisplayString(n.$t("跳过")), 9, vo)
                    ])
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : i.status === "sent" ? (e.openBlock(), e.createElementBlock(
                  "p",
                  yo,
                  e.toDisplayString(n.$t("已发出：{p0}", { p0: i.final || "" })) + " · " + e.toDisplayString(e.unref(H)(i.sentAt)),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, lo))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          A.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            bo,
            e.toDisplayString(n.$t("这一栏没有评论。")),
            1
            /* TEXT */
          ))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        zt,
        e.toDisplayString(n.$t("还没有已登录的平台：先在第 1 步登录并检测登录态。")),
        1
        /* TEXT */
      ))
    ]));
  }
}), ge = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/PublishRunPanel.vue"];
if (!ge) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/PublishRunPanel.vue");
const Vo = ge.default, No = {
  class: "ch-section",
  "data-test": "ch-publish"
}, $o = { class: "ch-note" }, wo = { class: "ch-form" }, So = { class: "ch-field" }, _o = ["title"], Do = { class: "ch-field" }, Bo = ["placeholder"], Co = { class: "ch-field" }, To = ["placeholder"], Ao = { class: "ch-h4" }, Lo = { class: "ch-pubgrid" }, Oo = ["data-platform"], Po = ["value"], Io = { class: "grow" }, Fo = {
  key: 0,
  class: "ch-chip warn"
}, Ko = { class: "ch-row" }, Ro = ["disabled"], Wo = { class: "ch-muted" }, Mo = {
  key: 0,
  class: "ch-captions"
}, zo = {
  key: 0,
  class: "ch-field"
}, Uo = ["placeholder"], qo = ["onUpdate:modelValue", "placeholder", "data-test"], Ho = { class: "ch-check" }, jo = { class: "ch-row" }, Yo = ["disabled"], Go = {
  key: 0,
  class: "ch-muted"
}, Jo = {
  key: 2,
  class: "ch-runs"
}, Xo = { class: "ch-steps-inline" }, Qo = {
  key: 0,
  class: "handback"
}, Zo = ["onClick"], xo = {
  key: 3,
  class: "ch-runs",
  "data-test": "ch-pub-manual"
}, en = ["onClick"], tn = ["data-test", "onClick"], on = {
  key: 4,
  class: "ch-sub"
}, nn = { class: "ch-list" }, ln = /* @__PURE__ */ e.defineComponent({
  __name: "PublishStep",
  props: {
    boot: {},
    ctl: {}
  },
  emits: ["changed"],
  setup(a, { emit: m }) {
    const c = a, V = m, v = e.ref(""), f = e.ref(""), g = e.ref(""), y = e.ref(""), k = e.ref([]), D = e.reactive({}), B = e.ref(!1), _ = e.ref(""), N = e.ref(!1), O = e.ref(""), F = e.ref([]), K = e.ref([]), A = e.ref(""), P = e.ref(!1);
    function l(p, b = !1) {
      A.value = p, P.value = b;
    }
    const t = /\.(mp4|mov|m4v|webm)$/i, s = e.computed(() => !!v.value && !!g.value.trim() && k.value.length > 0 && B.value && _.value === ""), u = (p) => c.boot.platforms.find((b) => b.id === p)?.publish || "manual", $ = /* @__PURE__ */ new Set(["caption", "submit", "verify", "decide"]);
    function U(p) {
      return p.steps.filter((b) => !$.has(b.key));
    }
    function W(p) {
      return String(p || "").split(/[\\/]/).pop() || "";
    }
    function r(p) {
      switch (p) {
        case "prepared":
          return o.t("已准备");
        case "handback":
          return o.t("等你点发布");
        case "submitted":
          return o.t("已提交");
        case "manual":
          return o.t("人工上传");
        default:
          return o.t("未完成");
      }
    }
    async function E() {
      try {
        const p = await T("media.pick");
        p.path && (v.value = p.path);
      } catch (p) {
        l(S(p), !0);
      }
    }
    function n(p) {
      N.value = !1;
      const b = p.dataTransfer?.files?.[0];
      if (!b) return;
      const h = window.electronAPI?.getPathForFile, w = h ? h(b) : b.path || "";
      w && t.test(w) ? v.value = w : l(o.t("只支持 mp4 / mov / m4v / webm 视频"), !0);
    }
    async function d() {
      _.value = "ai";
      try {
        const p = await T("publish.captions", { title: g.value, brief: y.value, platforms: k.value });
        for (const [h, w] of Object.entries(p)) D[h] = w;
        const b = i.value.find((h) => p[h]);
        b && (R.value = p[b]), l(o.t("已按平台改写 {n} 条文案，请逐条看过再发布", { n: Object.keys(p).length }));
      } catch (p) {
        l(S(p), !0);
      } finally {
        _.value = "";
      }
    }
    const i = e.computed(() => k.value.filter((p) => u(p) === "publishRun")), I = e.computed(() => k.value.filter((p) => u(p) !== "publishRun")), R = e.ref(""), q = (p) => ((u(p) === "publishRun" ? R.value : D[p]) || "").trim() || y.value.trim() || g.value.trim();
    async function Z() {
      if (!s.value) return;
      if (!t.test(v.value)) {
        l(o.t("只支持 mp4 / mov / m4v / webm 视频"), !0);
        return;
      }
      _.value = "start", c.ctl.start(), f.value = v.value, F.value = [], K.value = [];
      let p = null;
      const b = [], h = [];
      try {
        p = await T("publish.record", { title: g.value, caption: y.value, mediaPath: v.value, platforms: k.value.map((L) => ({ id: L })) });
        const w = k.value.filter((L) => u(L) === "publishRun"), be = k.value.filter((L) => u(L) === "meta" || u(L) === "youtube");
        if (K.value = k.value.filter((L) => u(L) === "manual"), w.length)
          try {
            const L = window.electronAPI?.publishRuns;
            if (!L?.start) throw new Error(o.t("当前版本未开放国内平台发布"));
            const G = await L.start({
              kind: "video",
              ownerPath: ie,
              input: { videoPath: v.value, projectName: g.value.trim(), caption: q(w[0]), topics: {}, platforms: w }
            });
            O.value = String(G?.id || "");
            for (const M of w) await T("publish.update", { id: p.id, platform: M, state: "prepared", note: o.t("在下方发布预览里确认") });
            b.push(o.t("国内平台已进入下方「发布预览」：没登录的平台会先打开登录页，确认无误后由你点「确认发布」。"));
          } catch (L) {
            const G = S(L);
            for (const M of w) await T("publish.update", { id: p.id, platform: M, state: "failed", note: G });
            h.push(`${w.map((M) => C(M)).join(" / ")}：${G}`);
          }
        for (const L of be) {
          const G = c.boot.platforms.find((Ee) => Ee.id === L), M = e.reactive({
            platformId: L,
            platform: C(L),
            icon: "ri-send-plane-line",
            color: G.color,
            file: W(v.value),
            filePath: v.value,
            steps: Y.overseasPublishStepsFor(L),
            state: "pending",
            status: "",
            detail: ""
          });
          F.value = [...F.value, M], await Y.runOverseasPublish(M, {
            platform: L,
            videoPath: v.value,
            title: g.value.trim(),
            caption: q(L),
            // 固定停在人工闸门：工作台从不替人点最后的「发布」
            autoPublish: !1,
            contextBrief: y.value.trim() || g.value.trim()
          });
          const re = M.state === "done";
          await T("publish.update", { id: p.id, platform: L, state: re ? "handback" : "failed", note: M.detail }), re || h.push(`${C(L)}：${M.detail}`);
        }
        for (const L of K.value) await T("publish.update", { id: p.id, platform: L, state: "manual", note: o.t("打开上传页由人发布") });
        if (K.value.length && (await te(q(K.value[0])), b.push(o.t("其余平台见下方列表：点「打开上传页」，选择视频、粘贴文案后由你发布。"))), V("changed"), h.length) {
          const L = o.t("有平台没准备好：{p0}", { p0: h.join("；") });
          l([L, ...b].join(" "), !0), c.ctl.fail(L);
        } else
          l(b.join(" ") || o.t("已准备好")), c.ctl.done(o.t("已准备 {n} 个平台，等你确认发布", { n: k.value.length }));
        B.value = !1;
      } catch (w) {
        l(S(w), !0), c.ctl.fail(w), V("changed");
      } finally {
        _.value = "";
      }
    }
    async function x(p) {
      const b = await te(q(p));
      l(b ? o.t("{p0} 的文案已复制", { p0: C(p) }) : o.t("复制失败，请手动复制"), !b);
    }
    async function ye(p) {
      const b = c.boot.platforms.find((h) => h.id === p);
      if (b) {
        await x(p);
        try {
          await X(b.browser, b.id, b.urls.upload);
        } catch (h) {
          l(S(h), !0);
        }
      }
    }
    return (p, b) => (e.openBlock(), e.createElementBlock("div", No, [
      e.createElementVNode("p", $o, [
        b[7] || (b[7] = e.createElementVNode(
          "i",
          { class: "ri-hand-heart-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(p.$t("一条视频发到多个平台：能自动的平台由工作台上传视频、填好文案，最后的「发布」一律由你在平台页面上点；其余平台打开上传页、复制好文案，由你上传发布。内容由你负责审核。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("div", wo, [
        e.createElementVNode("label", So, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(p.$t("视频文件")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "div",
            {
              class: e.normalizeClass(["ch-drop", { over: N.value }]),
              onDragover: b[0] || (b[0] = e.withModifiers((h) => N.value = !0, ["prevent"])),
              onDragleave: b[1] || (b[1] = (h) => N.value = !1),
              onDrop: e.withModifiers(n, ["prevent"])
            },
            [
              b[8] || (b[8] = e.createElementVNode(
                "i",
                { class: "ri-movie-2-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("strong", {
                class: "ellipsis",
                title: v.value
              }, e.toDisplayString(v.value ? W(v.value) : p.$t("拖入视频，或点右边选择")), 9, _o),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ch-btn sm",
                  "data-test": "ch-pub-pick",
                  onClick: E
                },
                e.toDisplayString(p.$t("选择视频")),
                1
                /* TEXT */
              )
            ],
            34
            /* CLASS, NEED_HYDRATION */
          )
        ]),
        e.createElementVNode("label", Do, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(p.$t("标题")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": b[2] || (b[2] = (h) => g.value = h),
            class: "ch-in",
            maxlength: "80",
            placeholder: p.$t("这条内容的标题"),
            "data-test": "ch-pub-title"
          }, null, 8, Bo), [
            [e.vModelText, g.value]
          ])
        ]),
        e.createElementVNode("label", Co, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(p.$t("正文 / 说明")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": b[3] || (b[3] = (h) => y.value = h),
            class: "ch-in",
            rows: "3",
            placeholder: p.$t("发布正文；也作为 AI 改写各平台文案的依据"),
            "data-test": "ch-pub-caption"
          }, null, 8, To), [
            [e.vModelText, y.value]
          ])
        ])
      ]),
      e.createElementVNode(
        "h4",
        Ao,
        e.toDisplayString(p.$t("发布到")),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", Lo, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(a.boot.platforms, (h) => (e.openBlock(), e.createElementBlock("label", {
            key: h.id,
            class: e.normalizeClass(["ch-pubopt", { on: k.value.includes(h.id) }]),
            "data-platform": h.id
          }, [
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": b[4] || (b[4] = (w) => k.value = w),
              type: "checkbox",
              value: h.id
            }, null, 8, Po), [
              [e.vModelCheckbox, k.value]
            ]),
            e.createElementVNode(
              "span",
              {
                class: "ch-mark sm",
                style: e.normalizeStyle({ background: h.color })
              },
              e.toDisplayString(h.mark),
              5
              /* TEXT, STYLE */
            ),
            e.createElementVNode("span", Io, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(e.unref(C)(h.id)),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(e.unref(pe)(h.publish)),
                1
                /* TEXT */
              )
            ]),
            a.boot.accounts[h.id]?.status !== "logged_in" ? (e.openBlock(), e.createElementBlock(
              "em",
              Fo,
              e.toDisplayString(p.$t("未登录")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ], 10, Oo))),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      e.createElementVNode("div", Ko, [
        e.createElementVNode("button", {
          type: "button",
          class: "ch-btn",
          disabled: !g.value.trim() || !k.value.length || _.value !== "",
          "data-test": "ch-pub-ai",
          onClick: d
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(_.value === "ai" ? "ri-loader-4-line spin" : "ri-magic-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(p.$t("AI 按平台改写文案")),
            1
            /* TEXT */
          )
        ], 8, Ro),
        e.createElementVNode(
          "span",
          Wo,
          e.toDisplayString(p.$t("可选：按各平台习惯改写，改完你可以再逐条修改。")),
          1
          /* TEXT */
        )
      ]),
      k.value.length ? (e.openBlock(), e.createElementBlock("div", Mo, [
        e.createCommentVNode(" 国内四平台走同一条发布任务，只能共用一条正文（发布预览里还可以再改） "),
        i.value.length ? (e.openBlock(), e.createElementBlock("label", zo, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(p.$t("国内平台共用正文：{p0}", { p0: i.value.map((h) => e.unref(C)(h)).join(" / ") })),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": b[5] || (b[5] = (h) => R.value = h),
            class: "ch-in",
            rows: "2",
            placeholder: y.value,
            "data-test": "ch-pub-cap-cn"
          }, null, 8, Uo), [
            [e.vModelText, R.value]
          ])
        ])) : e.createCommentVNode("v-if", !0),
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(I.value, (h) => (e.openBlock(), e.createElementBlock("label", {
            key: h,
            class: "ch-field"
          }, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(e.unref(C)(h)),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("textarea", {
              "onUpdate:modelValue": (w) => D[h] = w,
              class: "ch-in",
              rows: "2",
              placeholder: y.value,
              "data-test": `ch-pub-cap-${h}`
            }, null, 8, qo), [
              [e.vModelText, D[h]]
            ])
          ]))),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("label", Ho, [
        e.withDirectives(e.createElementVNode(
          "input",
          {
            "onUpdate:modelValue": b[6] || (b[6] = (h) => B.value = h),
            type: "checkbox",
            "data-test": "ch-pub-confirm"
          },
          null,
          512
          /* NEED_PATCH */
        ), [
          [e.vModelCheckbox, B.value]
        ]),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(p.$t("我已核对视频与文案，最后的「发布」由我本人在平台上确认")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("div", jo, [
        e.createElementVNode("button", {
          type: "button",
          class: "ch-btn pri",
          disabled: !s.value,
          "data-test": "ch-pub-start",
          onClick: Z
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(_.value === "start" ? "ri-loader-4-line spin" : "ri-send-plane-2-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(p.$t("开始准备发布")),
            1
            /* TEXT */
          )
        ], 8, Yo),
        v.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "span",
          Go,
          e.toDisplayString(p.$t("先选择视频文件")),
          1
          /* TEXT */
        ))
      ]),
      A.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 1,
          class: e.normalizeClass(["ch-msg", { bad: P.value }]),
          role: "status"
        },
        e.toDisplayString(A.value),
        3
        /* TEXT, CLASS */
      )) : e.createCommentVNode("v-if", !0),
      e.createCommentVNode(" 国内四个平台：宿主方案页内发布任务（预览 → 登录复核 → 你点「确认发布」才提交） "),
      e.createVNode(Vo, {
        "owner-path": e.unref(ie),
        "focus-id": O.value
      }, null, 8, ["owner-path", "focus-id"]),
      e.createCommentVNode(" Meta / YouTube：放好视频与文案，停在人工闸门 "),
      F.value.length ? (e.openBlock(), e.createElementBlock("ul", Jo, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(F.value, (h) => (e.openBlock(), e.createElementBlock(
            "li",
            {
              key: h.platformId,
              class: e.normalizeClass(`is-${h.state}`)
            },
            [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(h.platform),
                1
                /* TEXT */
              ),
              e.createElementVNode("span", Xo, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(U(h), (w) => (e.openBlock(), e.createElementBlock(
                    "em",
                    {
                      key: w.key,
                      class: e.normalizeClass(w.state)
                    },
                    e.toDisplayString(w.label),
                    3
                    /* TEXT, CLASS */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                h.state === "done" ? (e.openBlock(), e.createElementBlock(
                  "em",
                  Qo,
                  e.toDisplayString(p.$t("视频已放入，文案与「发布」请在平台上由你完成")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              h.state === "done" ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ch-btn xs",
                onClick: (w) => x(h.platformId)
              }, [
                b[9] || (b[9] = e.createElementVNode(
                  "i",
                  { class: "ri-clipboard-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(p.$t("复制文案")),
                  1
                  /* TEXT */
                )
              ], 8, Zo)) : e.createCommentVNode("v-if", !0),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(h.detail),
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
      ])) : e.createCommentVNode("v-if", !0),
      e.createCommentVNode(" 手动平台：打开上传页 + 复制文案 "),
      K.value.length ? (e.openBlock(), e.createElementBlock("ul", xo, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(K.value, (h) => (e.openBlock(), e.createElementBlock("li", { key: h }, [
            e.createElementVNode(
              "strong",
              null,
              e.toDisplayString(e.unref(C)(h)),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ch-btn sm",
              onClick: (w) => x(h)
            }, [
              b[10] || (b[10] = e.createElementVNode(
                "i",
                { class: "ri-clipboard-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(p.$t("复制文案")),
                1
                /* TEXT */
              )
            ], 8, en),
            e.createElementVNode("button", {
              type: "button",
              class: "ch-btn sm pri",
              "data-test": `ch-pub-open-${h}`,
              onClick: (w) => ye(h)
            }, [
              b[11] || (b[11] = e.createElementVNode(
                "i",
                { class: "ri-upload-cloud-2-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(p.$t("打开上传页")),
                1
                /* TEXT */
              )
            ], 8, tn),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(p.$t("在打开的上传页里选择视频文件（{p0}），粘贴文案，由你点发布。", { p0: W(f.value) })),
              1
              /* TEXT */
            )
          ]))),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : e.createCommentVNode("v-if", !0),
      a.boot.publishes.length ? (e.openBlock(), e.createElementBlock("section", on, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(p.$t("最近的发布记录（本机）")),
          1
          /* TEXT */
        ),
        e.createElementVNode("ul", nn, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(a.boot.publishes.slice(0, 6), (h) => (e.openBlock(), e.createElementBlock("li", {
              key: h.id
            }, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(h.title || W(h.mediaPath)),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(e.unref(H)(h.at)),
                1
                /* TEXT */
              ),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(h.platforms, (w) => (e.openBlock(), e.createElementBlock(
                  "span",
                  {
                    key: w.id,
                    class: e.normalizeClass(["ch-chip", w.state])
                  },
                  e.toDisplayString(e.unref(C)(w.id)) + " · " + e.toDisplayString(r(w.state)),
                  3
                  /* TEXT, CLASS */
                ))),
                128
                /* KEYED_FRAGMENT */
              ))
            ]))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), J = e.ref("");
async function ve(a, m, c, V, v = Q) {
  if (J.value) return { ran: !1, ok: !1, message: o.t("上一条监控还在读取，等它结束再试") };
  const f = a.monitors.find((y) => y.id === m);
  if (!f) return { ran: !1, ok: !1, message: o.t("找不到这条监控") };
  let g;
  try {
    g = await T("monitor.begin", { id: m, trigger: c });
  } catch (y) {
    return { ran: !1, ok: !1, message: S(y) };
  }
  J.value = m, V?.start();
  try {
    let y;
    try {
      y = await v({ browser: g.browser, contextId: j(f.platform, "watch"), url: g.url, scrolls: 1 });
    } catch (B) {
      throw await T("monitor.fail", { id: m, error: S(B) }), B;
    }
    const k = await T("monitor.ingest", { id: m, page: y });
    if (k.paused)
      return V?.fail(k.paused), { ran: !0, ok: !1, message: k.paused };
    const D = k.target.runs[k.target.runs.length - 1];
    return V?.done(o.t("最近一次监控：{p0}", { p0: f.query })), { ran: !0, ok: !0, message: o.t("{p0}：认出 {n} 条，新出现 {k} 条", { p0: f.query, n: D?.count || 0, k: D?.newCount || 0 }) };
  } catch (y) {
    return V?.fail(y), { ran: !0, ok: !1, message: S(y) };
  } finally {
    J.value = "";
  }
}
const an = {
  class: "ch-section",
  "data-test": "ch-monitor"
}, sn = { class: "ch-note" }, rn = { class: "ch-form inline" }, cn = { class: "ch-field" }, dn = ["value"], un = { class: "ch-field" }, mn = { value: "keyword" }, pn = { value: "profile" }, hn = { class: "ch-field grow" }, fn = ["placeholder"], kn = { class: "ch-field" }, gn = { value: 0 }, vn = { value: 6 }, yn = { value: 12 }, bn = { value: 24 }, En = ["disabled"], Vn = { class: "ch-muted" }, Nn = { class: "ch-monitors" }, $n = ["data-monitor"], wn = ["title"], Sn = { class: "ch-chip" }, _n = ["disabled", "data-test", "onClick"], Dn = ["onClick"], Bn = ["disabled", "onClick"], Cn = {
  key: 0,
  class: "ch-msg bad"
}, Tn = { class: "ch-muted" }, An = { class: "ch-items" }, Ln = {
  key: 0,
  class: "ch-chip new"
}, On = { class: "ellipsis" }, Pn = { key: 1 }, In = { key: 2 }, Fn = ["onClick"], Kn = {
  key: 1,
  class: "ch-empty"
}, Rn = /* @__PURE__ */ e.defineComponent({
  __name: "MonitorStep",
  props: {
    boot: {},
    ctl: {}
  },
  emits: ["changed"],
  setup(a, { emit: m }) {
    const c = a, V = m, v = e.computed(() => c.boot.platforms.filter((t) => t.monitor.keyword || t.monitor.profile)), f = e.reactive({
      platform: "",
      kind: "keyword",
      query: "",
      intervalHours: 0
    });
    e.watch(v, (t) => {
      t.some((s) => s.id === f.platform) || (f.platform = t[0]?.id || "");
    }, { immediate: !0 });
    const g = e.ref(""), y = e.ref(!1);
    function k(t, s = !1) {
      g.value = t, y.value = s;
    }
    const D = (t) => c.boot.platforms.find((s) => s.id === t), B = (t) => D(t)?.color || "#64748b", _ = (t) => D(t)?.mark || "?", N = (t) => t.runs[t.runs.length - 1] || null;
    function O(t) {
      return t === 6 ? o.t("每 6 小时") : t === 12 ? o.t("每 12 小时") : t === 24 ? o.t("每天一次") : o.t("只手动");
    }
    async function F() {
      try {
        await T("monitor.save", { ...f, query: f.query.trim() }), f.query = "", V("changed"), k(o.t("已添加。点「立即查看」读一次，之后按频率在工作台打开时自动检查。"));
      } catch (t) {
        k(S(t), !0);
      }
    }
    async function K(t) {
      try {
        await T("monitor.remove", { id: t }), V("changed");
      } catch (s) {
        k(S(s), !0);
      }
    }
    async function A(t) {
      try {
        await T("monitor.resume", { id: t }), V("changed"), k(o.t("已恢复"));
      } catch (s) {
        k(S(s), !0);
      }
    }
    async function P(t) {
      const s = await ve(c.boot, t, "manual", c.ctl);
      s.ran && V("changed"), k(s.message, !s.ok);
    }
    async function l(t, s) {
      const u = D(t);
      try {
        await X(u?.monitorBrowser || "embedded", t, s, j(t, "watch"));
      } catch ($) {
        k(S($), !0);
      }
    }
    return (t, s) => (e.openBlock(), e.createElementBlock("div", an, [
      e.createElementVNode("p", sn, [
        s[4] || (s[4] = e.createElementVNode(
          "i",
          { class: "ri-radar-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(t.$t("低频查看你指定的关键词搜索页或公开主页，只记录页面上正常可见的内容。同一条 {a} 分钟内最多手动查一次，自动检查最短 6 小时一次，全部监控每小时合计不超过 {b} 次；页面出现验证或访问频繁提示会立刻停下并暂停该平台的监控，等你处理后手动恢复。", { a: a.boot.limits.monitorManualGapMin, b: a.boot.limits.monitorHourlyCap })),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("div", rn, [
        e.createElementVNode("label", cn, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(t.$t("平台")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "select",
            {
              "onUpdate:modelValue": s[0] || (s[0] = (u) => f.platform = u),
              class: "ch-in",
              "data-test": "ch-mon-platform"
            },
            [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(v.value, (u) => (e.openBlock(), e.createElementBlock("option", {
                  key: u.id,
                  value: u.id
                }, e.toDisplayString(e.unref(C)(u.id)), 9, dn))),
                128
                /* KEYED_FRAGMENT */
              ))
            ],
            512
            /* NEED_PATCH */
          ), [
            [e.vModelSelect, f.platform]
          ])
        ]),
        e.createElementVNode("label", un, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(t.$t("类型")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "select",
            {
              "onUpdate:modelValue": s[1] || (s[1] = (u) => f.kind = u),
              class: "ch-in",
              "data-test": "ch-mon-kind"
            },
            [
              e.createElementVNode(
                "option",
                mn,
                e.toDisplayString(t.$t("关键词")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "option",
                pn,
                e.toDisplayString(t.$t("公开主页")),
                1
                /* TEXT */
              )
            ],
            512
            /* NEED_PATCH */
          ), [
            [e.vModelSelect, f.kind]
          ])
        ]),
        e.createElementVNode("label", hn, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(f.kind === "keyword" ? t.$t("关键词") : t.$t("主页地址")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": s[2] || (s[2] = (u) => f.query = u),
            class: "ch-in",
            placeholder: f.kind === "keyword" ? t.$t("例如：露营装备") : t.$t("粘贴该平台的公开主页链接"),
            "data-test": "ch-mon-query"
          }, null, 8, fn), [
            [e.vModelText, f.query]
          ])
        ]),
        e.createElementVNode("label", kn, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(t.$t("检查频率")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "select",
            {
              "onUpdate:modelValue": s[3] || (s[3] = (u) => f.intervalHours = u),
              class: "ch-in",
              "data-test": "ch-mon-interval"
            },
            [
              e.createElementVNode(
                "option",
                gn,
                e.toDisplayString(t.$t("只手动")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "option",
                vn,
                e.toDisplayString(t.$t("每 6 小时")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "option",
                yn,
                e.toDisplayString(t.$t("每 12 小时")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "option",
                bn,
                e.toDisplayString(t.$t("每天一次")),
                1
                /* TEXT */
              )
            ],
            512
            /* NEED_PATCH */
          ), [
            [
              e.vModelSelect,
              f.intervalHours,
              void 0,
              { number: !0 }
            ]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ch-btn pri",
          disabled: !f.query.trim(),
          "data-test": "ch-mon-add",
          onClick: F
        }, [
          s[5] || (s[5] = e.createElementVNode(
            "i",
            { class: "ri-add-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(t.$t("添加监控")),
            1
            /* TEXT */
          )
        ], 8, En)
      ]),
      e.createElementVNode(
        "p",
        Vn,
        e.toDisplayString(t.$t("自动检查只在本工作台打开时进行（一次只查一条）。已添加 {n} / {m} 条。", { n: a.boot.monitors.length, m: a.boot.limits.maxMonitors })),
        1
        /* TEXT */
      ),
      g.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 0,
          class: e.normalizeClass(["ch-msg", { bad: y.value }]),
          role: "status"
        },
        e.toDisplayString(g.value),
        3
        /* TEXT, CLASS */
      )) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("ul", Nn, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(a.boot.monitors, (u) => (e.openBlock(), e.createElementBlock("li", {
            key: u.id,
            class: e.normalizeClass({ paused: !!u.pausedReason }),
            "data-monitor": u.id
          }, [
            e.createElementVNode("header", null, [
              e.createElementVNode(
                "span",
                {
                  class: "ch-mark sm",
                  style: e.normalizeStyle({ background: B(u.platform) })
                },
                e.toDisplayString(_(u.platform)),
                5
                /* TEXT, STYLE */
              ),
              e.createElementVNode("strong", {
                class: "ellipsis",
                title: u.query
              }, e.toDisplayString(u.kind === "keyword" ? t.$t("关键词：{q}", { q: u.query }) : t.$t("主页：{q}", { q: u.query })), 9, wn),
              e.createElementVNode(
                "em",
                Sn,
                e.toDisplayString(O(u.intervalHours)),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(t.$t("上次：{t}", { t: e.unref(H)(u.lastRunAt) })),
                1
                /* TEXT */
              ),
              s[6] || (s[6] = e.createElementVNode(
                "span",
                { class: "grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("button", {
                type: "button",
                class: "ch-btn sm pri",
                disabled: !!e.unref(J) || !!u.pausedReason,
                "data-test": `ch-mon-run-${u.id}`,
                onClick: ($) => P(u.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(e.unref(J) === u.id ? "ri-loader-4-line spin" : "ri-play-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(t.$t("立即查看")),
                  1
                  /* TEXT */
                )
              ], 8, _n),
              u.pausedReason ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ch-btn sm",
                onClick: ($) => A(u.id)
              }, e.toDisplayString(t.$t("恢复")), 9, Dn)) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("button", {
                type: "button",
                class: "ch-btn sm ghost",
                disabled: e.unref(J) === u.id,
                onClick: ($) => K(u.id)
              }, e.toDisplayString(t.$t("删除")), 9, Bn)
            ]),
            u.pausedReason ? (e.openBlock(), e.createElementBlock(
              "p",
              Cn,
              e.toDisplayString(t.$t("已暂停：{p0}", { p0: u.pausedReason })),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0),
            N(u) ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createElementVNode(
                  "p",
                  Tn,
                  e.toDisplayString(t.$t("最近一次：{t} · 认出 {n} 条，新出现 {k} 条", { t: e.unref(H)(N(u).at), n: N(u).count, k: N(u).newCount })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("ol", An, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(N(u).items.slice(0, 12), ($) => (e.openBlock(), e.createElementBlock("li", {
                      key: $.key
                    }, [
                      $.isNew ? (e.openBlock(), e.createElementBlock(
                        "em",
                        Ln,
                        e.toDisplayString(t.$t("新")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode(
                        "span",
                        On,
                        e.toDisplayString($.title),
                        1
                        /* TEXT */
                      ),
                      $.author ? (e.openBlock(), e.createElementBlock(
                        "small",
                        Pn,
                        "· " + e.toDisplayString($.author),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      $.metric ? (e.openBlock(), e.createElementBlock(
                        "small",
                        In,
                        "· " + e.toDisplayString($.metric),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      $.url ? (e.openBlock(), e.createElementBlock("button", {
                        key: 3,
                        type: "button",
                        class: "ch-btn xs ghost",
                        onClick: (U) => l(u.platform, $.url)
                      }, e.toDisplayString(t.$t("打开")), 9, Fn)) : e.createCommentVNode("v-if", !0)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.createCommentVNode("v-if", !0)
          ], 10, $n))),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      a.boot.monitors.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
        "p",
        Kn,
        e.toDisplayString(t.$t("还没有监控。")),
        1
        /* TEXT */
      ))
    ]));
  }
}), Wn = {
  class: "ch-wb",
  "data-test": "creator-hub"
}, Mn = { class: "workbench-header" }, zn = { class: "heading" }, Un = { class: "eyebrow" }, qn = { class: "subtitle" }, Hn = { class: "header-actions" }, jn = ["disabled"], Yn = ["aria-label"], Gn = {
  key: 0,
  class: "ch-msg bad",
  role: "alert"
}, Jn = { class: "ch-audit" }, Xn = {
  key: 0,
  class: "ch-list"
}, Qn = {
  key: 0,
  class: "ch-chip"
}, Zn = { class: "ellipsis" }, xn = /* @__PURE__ */ e.defineComponent({
  __name: "CreatorHubWorkbenchView",
  setup(a) {
    const m = [
      { key: "accounts", title: o.t("账号矩阵"), hint: o.t("在浏览器里登录你自己的各平台账号，按页面检测登录态") },
      { key: "works", title: o.t("作品与数据"), hint: o.t("读本账号作品列表与数据，数字逐个回页面原文核对；可保存本账号作品") },
      { key: "comments", title: o.t("评论回复"), hint: o.t("读本账号作品的评论 → AI 起草 → 你逐条确认后亲自发出") },
      { key: "publish", title: o.t("多平台发布"), hint: o.t("一条视频准备到多个平台，最后的「发布」由你在平台上点") },
      { key: "monitor", title: o.t("关键词 / 主页监控"), hint: o.t("低频查看指定关键词与公开主页，记录新出现的内容；遇到验证即停") }
    ], c = oe.useSteps(m), V = {
      accounts: { kind: "scan", estimateSec: 20 },
      works: { kind: "llm", estimateSec: 90 },
      comments: { kind: "llm", estimateSec: 90 },
      publish: { kind: "publish", estimateSec: 300 },
      monitor: { kind: "llm", estimateSec: 90 }
    };
    function v(l) {
      return {
        start: () => c.set(l, { state: "running", error: void 0, startedAt: Date.now(), progressAt: Date.now(), finishedAt: void 0, ...V[l] }),
        done: (t) => c.set(l, { state: "done", error: void 0, finishedAt: Date.now(), ...t ? { summary: t } : {} }),
        fail: (t) => c.set(l, { state: "failed", error: S(t), finishedAt: Date.now() })
      };
    }
    const f = {
      accounts: v("accounts"),
      works: v("works"),
      comments: v("comments"),
      publish: v("publish"),
      monitor: v("monitor")
    }, g = e.ref(null), y = e.ref(!1), k = e.ref(""), D = e.ref(!1);
    let B = !0;
    function _(l) {
      const t = (r, E, n) => {
        const d = c.runtime[r];
        d.state === "running" || d.state === "failed" || (E ? c.set(r, { state: "done", summary: n }) : d.state === "done" && c.set(r, { state: "todo", summary: void 0 }));
      }, s = l.platforms.filter((r) => l.accounts[r.id]?.status === "logged_in").length;
      t("accounts", s > 0, o.t("已登录 {n} 个平台", { n: s }));
      const u = Object.values(l.works);
      t("works", u.length > 0, o.t("已读取 {n} 个平台、{m} 条作品", { n: u.length, m: u.reduce((r, E) => r + E.items.length, 0) }));
      const $ = l.comments.filter((r) => r.status === "new" || r.status === "drafted" || r.status === "approved").length, U = l.comments.filter((r) => r.status === "sent").length;
      t("comments", l.comments.length > 0, o.t("待处理 {n} 条 · 已发出 {m} 条", { n: $, m: U })), t("publish", l.publishes.length > 0, o.t("发布记录 {n} 条", { n: l.publishes.length }));
      const W = l.monitors.filter((r) => r.runs.length > 0).length;
      t("monitor", W > 0, o.t("{n} 条监控，{m} 条已有记录", { n: l.monitors.length, m: W })), B && (B = !1, c.currentKey.value = s > 0 ? u.length ? "comments" : "works" : "accounts");
    }
    async function N() {
      y.value = !0;
      try {
        const l = await T("boot");
        g.value = l, k.value = "", _(l);
      } catch (l) {
        k.value = o.t("加载失败：{p0}", { p0: S(l) });
      } finally {
        y.value = !1;
      }
    }
    function O(l) {
      return {
        "login.check": o.t("检测登录态"),
        "login.confirm": o.t("确认登录态"),
        "works.read": o.t("读取作品"),
        "works.export": o.t("导出作品数据"),
        "comments.read": o.t("读取评论"),
        "comments.draft": o.t("AI 起草回复"),
        "comment.approved": o.t("确认回复"),
        "comment.sent": o.t("回复已发出"),
        "comment.skipped": o.t("跳过评论"),
        "monitor.save": o.t("保存监控"),
        "monitor.remove": o.t("删除监控"),
        "monitor.run": o.t("监控查看"),
        "monitor.pause": o.t("监控暂停"),
        "monitor.resume": o.t("监控恢复"),
        "publish.start": o.t("准备发布"),
        "publish.update": o.t("发布进度"),
        "risk.stop": o.t("遇到平台验证，已停止"),
        download: o.t("下载作品")
      }[l] || l;
    }
    let F = null, K = null, A = !0;
    async function P() {
      if (!(!A || !g.value))
        try {
          const l = await T("monitor.due");
          if (!l[0] || !A) return;
          (await ve(g.value, l[0], "schedule", f.monitor)).ran && await N();
        } catch {
        }
    }
    return e.onMounted(() => {
      N(), F = setInterval(() => {
        P();
      }, 5 * 6e4), K = setTimeout(() => {
        P();
      }, 2e4);
    }), e.onBeforeUnmount(() => {
      A = !1, F && clearInterval(F), K && clearTimeout(K);
    }), (l, t) => (e.openBlock(), e.createElementBlock("div", Wn, [
      e.createElementVNode("header", Mn, [
        e.createElementVNode("div", zn, [
          e.createVNode(Ve),
          t[2] || (t[2] = e.createElementVNode(
            "span",
            { class: "heading-icon" },
            [
              e.createElementVNode("i", { class: "ri-apps-2-line" })
            ],
            -1
            /* CACHED */
          )),
          e.createElementVNode("div", null, [
            e.createElementVNode(
              "p",
              Un,
              e.toDisplayString(l.$t("行业工作台")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "h1",
              null,
              e.toDisplayString(l.$t("多平台内容运营工作台")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              qn,
              e.toDisplayString(l.$t("抖音、小红书、快手、视频号、B 站、TikTok、YouTube 等 11 个平台的账号、作品数据、评论回复、多平台发布与低频监控放在一个工作台：你本人登录、你本人发布，数据只存在这台电脑上。")),
              1
              /* TEXT */
            )
          ])
        ]),
        e.createElementVNode("div", Hn, [
          e.createElementVNode("button", {
            type: "button",
            class: "ch-btn",
            disabled: y.value,
            onClick: N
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
              e.toDisplayString(l.$t("刷新")),
              1
              /* TEXT */
            )
          ], 8, jn)
        ])
      ]),
      e.createElementVNode("section", {
        class: "ch-rules",
        "aria-label": l.$t("使用边界")
      }, [
        e.createElementVNode("span", null, [
          t[3] || (t[3] = e.createElementVNode(
            "i",
            { class: "ri-user-follow-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(l.$t("只用你本人登录的账号")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("span", null, [
          t[4] || (t[4] = e.createElementVNode(
            "i",
            { class: "ri-hand-coin-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(l.$t("评论与发布由你确认、由你点发出")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("span", null, [
          t[5] || (t[5] = e.createElementVNode(
            "i",
            { class: "ri-timer-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(l.$t("低频查看，遇到验证 / 限频立即停")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("span", null, [
          t[6] || (t[6] = e.createElementVNode(
            "i",
            { class: "ri-download-cloud-2-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(l.$t("只下载本账号作品")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("span", null, [
          t[7] || (t[7] = e.createElementVNode(
            "i",
            { class: "ri-hard-drive-2-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(l.$t("数据只存本机，不上传")),
            1
            /* TEXT */
          )
        ])
      ], 8, Yn),
      k.value ? (e.openBlock(), e.createElementBlock(
        "p",
        Gn,
        e.toDisplayString(k.value),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0),
      e.createVNode(Ne, {
        title: l.$t("多平台内容运营"),
        metas: m,
        runtime: e.unref(c).runtime,
        "current-key": e.unref(c).currentKey.value,
        onJump: t[0] || (t[0] = (s) => e.unref(c).currentKey.value = s)
      }, null, 8, ["title", "runtime", "current-key"]),
      g.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(m, (s, u) => e.createVNode($e, {
              key: s.key,
              "step-key": s.key,
              index: u,
              title: s.title,
              hint: s.hint,
              runtime: e.unref(c).runtime[s.key],
              "is-current": e.unref(c).currentKey.value === s.key
            }, {
              default: e.withCtx(() => [
                s.key === "accounts" ? (e.openBlock(), e.createBlock(et, {
                  key: 0,
                  boot: g.value,
                  ctl: f.accounts,
                  onChanged: N
                }, null, 8, ["boot", "ctl"])) : s.key === "works" ? (e.openBlock(), e.createBlock(Rt, {
                  key: 1,
                  boot: g.value,
                  ctl: f.works,
                  onChanged: N
                }, null, 8, ["boot", "ctl"])) : s.key === "comments" ? (e.openBlock(), e.createBlock(Eo, {
                  key: 2,
                  boot: g.value,
                  ctl: f.comments,
                  onChanged: N
                }, null, 8, ["boot", "ctl"])) : s.key === "publish" ? (e.openBlock(), e.createBlock(ln, {
                  key: 3,
                  boot: g.value,
                  ctl: f.publish,
                  onChanged: N
                }, null, 8, ["boot", "ctl"])) : s.key === "monitor" ? (e.openBlock(), e.createBlock(Rn, {
                  key: 4,
                  boot: g.value,
                  ctl: f.monitor,
                  onChanged: N
                }, null, 8, ["boot", "ctl"])) : e.createCommentVNode("v-if", !0)
              ]),
              _: 2
              /* DYNAMIC */
            }, 1032, ["step-key", "index", "title", "hint", "runtime", "is-current"])),
            64
            /* STABLE_FRAGMENT */
          )),
          e.createElementVNode("section", Jn, [
            e.createElementVNode("button", {
              type: "button",
              class: "ch-btn sm ghost",
              onClick: t[1] || (t[1] = (s) => D.value = !D.value)
            }, [
              t[8] || (t[8] = e.createElementVNode(
                "i",
                { class: "ri-history-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(D.value ? l.$t("收起操作记录") : l.$t("操作记录（{n}）", { n: g.value.audit.length })),
                1
                /* TEXT */
              )
            ]),
            D.value ? (e.openBlock(), e.createElementBlock("ul", Xn, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(g.value.audit.slice(0, 60), (s, u) => (e.openBlock(), e.createElementBlock("li", { key: u }, [
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(e.unref(H)(s.at)),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(O(s.kind)),
                    1
                    /* TEXT */
                  ),
                  s.platform ? (e.openBlock(), e.createElementBlock(
                    "span",
                    Qn,
                    e.toDisplayString(e.unref(C)(s.platform)),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode(
                    "span",
                    Zn,
                    e.toDisplayString(s.detail),
                    1
                    /* TEXT */
                  )
                ]))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])) : e.createCommentVNode("v-if", !0)
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
});
export {
  xn as default
};
