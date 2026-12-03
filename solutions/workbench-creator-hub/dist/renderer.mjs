const e = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue"];
if (!e) throw new Error("宿主模块未就绪：npm:vue");
e.default;
const t = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/i18n.ts"];
if (!t) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/i18n.ts");
t.default;
const pe = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/PageBackButton.vue"];
if (!pe) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/PageBackButton.vue");
const we = pe.default, he = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/StickyProgress.vue"];
if (!he) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/StickyProgress.vue");
const Se = he.default, fe = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/StepCard.vue"];
if (!fe) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/StepCard.vue");
const _e = fe.default, le = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts"];
if (!le) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts");
le.default;
const ae = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/ipcPlain.ts"];
if (!ae) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/ipcPlain.ts");
ae.default;
const De = "workbench-creator-hub", de = "/workbenches/creator-hub";
function Be() {
  const d = globalThis.__TOTALCLAW_SDK__?.forSolution?.(De);
  if (!d?.invoke) throw new Error(t.t("方案运行时不可用"));
  return d;
}
function T(o, d) {
  return Be().invoke(o, d === void 0 ? void 0 : ae.toPlain(d));
}
const te = "⟪totalclaw-ipc-meta⟫", Ce = [
  /^Error invoking remote method\s+['"][^'"]+['"]:\s*/i,
  /^Error occurred in handler for\s+['"][^'"]+['"]:\s*/i,
  /^Uncaught(?:\s+\(in promise\))?\s+/i,
  /^(?:Error|TypeError|RangeError|ReferenceError|AggregateError):\s*/i
];
function ee(o) {
  let d = String(o || "");
  const i = d.indexOf(te);
  i >= 0 && (d = d.slice(0, i)), d = d.trim();
  for (let E = 0; E < 8; E += 1) {
    const y = d;
    for (const h of Ce) d = d.replace(h, "").trim();
    if (d === y) break;
  }
  return d.split(/\r?\n\s*at\s+/i, 1)[0]?.trim() || "";
}
function Te(o) {
  const d = o.indexOf(te);
  if (d < 0) return "";
  const i = o.slice(d + te.length).split(/\r?\n/, 1)[0] || "";
  try {
    const E = JSON.parse(i)?.sourceMessage;
    return typeof E == "string" ? E : "";
  } catch {
    return "";
  }
}
const Ae = /\bERR_(?:TUNNEL_CONNECTION_FAILED|PROXY_CONNECTION_FAILED|PROXY_CERTIFICATE_INVALID|NAME_NOT_RESOLVED|NAME_RESOLUTION_FAILED|INTERNET_DISCONNECTED|CONNECTION_(?:TIMED_OUT|RESET|REFUSED|CLOSED|FAILED)|TIMED_OUT|NETWORK_CHANGED|ADDRESS_UNREACHABLE)\b/;
function Le() {
  const d = t.t("页面加载超过 {p0} 秒仍未完成：{p1}", { p0: "\0", p1: "" }).split("\0")[0].trim();
  return d.length >= 4 ? d : "";
}
function ue(o) {
  const d = Le();
  return !!d && o.includes(d);
}
function w(o) {
  if (!o) return t.t("未知错误");
  const d = o?.message || String(o), i = Te(d), E = ee(d) || ee(i) || t.t("未知错误"), y = `${i}
${E}`, h = Ae.exec(y)?.[0];
  if (h || ue(y)) {
    const v = ue(E) ? E : ee(i);
    return t.t("网页没加载出来（{p0}）：请检查网络；开着系统代理 / VPN 的，把这个平台的网址设为直连后再试", { p0: h || v.slice(0, 120) });
  }
  return E;
}
function D(o) {
  switch (o) {
    case "douyin":
      return t.t("抖音");
    case "xiaohongshu":
      return t.t("小红书");
    case "rednote":
      return t.t("海外小红书");
    case "kuaishou":
      return t.t("快手");
    case "wxchannels":
      return t.t("视频号");
    case "tiktok":
      return "TikTok";
    case "bilibili":
      return t.t("哔哩哔哩");
    case "instagram":
      return "Instagram";
    case "twitter":
      return "X";
    case "facebook":
      return "Facebook";
    case "youtube":
      return "YouTube";
    default:
      return String(o);
  }
}
function ke(o) {
  switch (o) {
    case "publishRun":
      return t.t("自动上传并填好文案，你确认后发布");
    case "meta":
      return t.t("自动放入视频与文案，最后由你点发布");
    case "youtube":
      return t.t("在外部 Chrome 放入视频，由你完成发布");
    default:
      return t.t("打开上传页并复制文案，由你上传发布");
  }
}
function me(o) {
  return o === "logged_in" ? t.t("已登录") : o === "logged_out" ? t.t("未登录") : t.t("未检测");
}
function Oe(o) {
  switch (o) {
    case "new":
      return t.t("待处理");
    case "drafted":
      return t.t("AI 已起草");
    case "approved":
      return t.t("已确认，待你发出");
    case "sent":
      return t.t("已发出");
    default:
      return t.t("已跳过");
  }
}
function Ie() {
  const o = t.i18n?.global?.locale, d = o && typeof o == "object" && "value" in o ? o.value : o;
  return typeof d == "string" && d ? d : "zh-CN";
}
function z(o) {
  if (o == null || !Number.isFinite(o)) return "—";
  if (o < 1e4) return String(o);
  try {
    return new Intl.NumberFormat(Ie(), { notation: "compact", maximumFractionDigits: 1 }).format(o);
  } catch {
    return String(o);
  }
}
function H(o) {
  if (!o) return "—";
  const d = new Date(o), i = (E) => String(E).padStart(2, "0");
  return `${d.getMonth() + 1}-${i(d.getDate())} ${i(d.getHours())}:${i(d.getMinutes())}`;
}
function ge(o) {
  return o ? o.platforms.filter((d) => o.accounts[d.id]?.status === "logged_in") : [];
}
const Y = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/composables/overseasPublish.ts"];
if (!Y) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/composables/overseasPublish.ts");
Y.default;
const oe = "ads-publish-youtube";
function j(o, d = "read") {
  return d === "watch" ? "creator-hub-watch" : `creator-hub-${o}`;
}
function se() {
  const o = window.electronAPI?.browserTabs;
  if (!o?.create || !o?.command) throw new Error(t.t("内置浏览器接口不可用"));
  return o;
}
const re = (o) => new Promise((d) => setTimeout(d, o)), Pe = `(() => {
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
})()`, Re = "(() => (document.readyState || '') + '|' + (document.body ? document.body.innerText.length : 0) + '|' + document.querySelectorAll('video').length)()";
function Fe(o) {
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
})(${JSON.stringify(o)})`;
}
function Ke(o) {
  if (o?.success === !1) throw new Error(String(o?.error || t.t("浏览器操作失败")));
  const d = o?.data?.result;
  if (typeof d != "string") return d ?? null;
  try {
    return JSON.parse(d);
  } catch {
    return d;
  }
}
async function ie(o, d) {
  return Ke(await se().command({ contextId: o, command: "eval", args: [d] }));
}
async function ve(o) {
  try {
    const d = await window.electronAPI?.browserTabs?.list?.();
    return Array.isArray(d?.tabs) && d.tabs.some((i) => i?.contextId === o);
  } catch {
    return !1;
  }
}
async function ye() {
  try {
    await window.electronAPI?.browserTabs?.setVisible?.(!0);
  } catch {
  }
}
async function X(o, d, i, E) {
  if (o === "external") {
    const y = window.electronAPI?.browserTabs?.openForeground;
    if (typeof y != "function") throw new Error(t.t("当前版本未开放外部浏览器登录"));
    await y({ contextId: oe, url: i, browserKey: Y.FOREGROUND_SHARED_BROWSER_KEY });
    return;
  }
  await se().create({ url: i, contextId: E || j(d), source: "agent", activate: !0 }), await ye();
}
async function Me(o, d, i) {
  const E = Date.now() + d;
  let y = -1, h = 0;
  for (; Date.now() < E; ) {
    await re(1e3);
    let v = "";
    try {
      v = String(await ie(o, Re));
    } catch {
      continue;
    }
    const [b, g, B] = v.split("|"), C = Number(g) || 0;
    if (b === "complete" && C > 30 && C === y && (!i || Number(B) > 0)) {
      if (h += 1, h >= 2) return;
    } else
      h = 0;
    y = C;
  }
}
async function Q(o) {
  const d = o.timeoutMs ?? 2e4;
  if (o.browser === "external") return Ue(o, d);
  const i = se();
  if (o.url)
    await i.create({ url: o.url, contextId: o.contextId, source: "agent", activate: !0 });
  else if (!await ve(o.contextId))
    throw new Error(t.t("还没有打开这个平台的页面，请先点「打开」"));
  await ye(), await Me(o.contextId, d, !!o.waitVideo);
  for (let y = 0; y < (o.scrolls ?? 0); y += 1)
    await i.command({ contextId: o.contextId, command: "scroll", args: ["down", "1400"] }), await re(1500);
  const E = await ie(o.contextId, Pe);
  if (!E || typeof E != "object") throw new Error(t.t("没能读到页面内容"));
  return E;
}
async function Ue(o, d) {
  const i = window.electronAPI?.browserTabs;
  if (typeof i?.readForeground != "function") throw new Error(t.t("当前版本未开放外部浏览器登录"));
  o.url && await i.openForeground({ contextId: oe, url: o.url, browserKey: Y.FOREGROUND_SHARED_BROWSER_KEY });
  const E = Date.now() + d;
  let y = -1, h = null;
  for (; Date.now() < E; ) {
    await re(1500);
    try {
      h = await i.readForeground({ contextId: oe, browserKey: Y.FOREGROUND_SHARED_BROWSER_KEY });
    } catch (b) {
      throw o.url ? b : new Error(t.t("还没有打开这个平台的页面，请先点「打开」"));
    }
    const v = String(h?.text || "").length;
    if (v > 30 && v === y) break;
    y = v;
  }
  if (!h) throw new Error(t.t("没能读到页面内容"));
  return { url: String(h.url || ""), title: String(h.title || ""), text: String(h.text || ""), links: [] };
}
async function We(o, d) {
  try {
    return await ie(o, Fe(d)) === !0;
  } catch {
    return !1;
  }
}
async function ne(o) {
  try {
    return await navigator.clipboard.writeText(o), !0;
  } catch {
    try {
      const d = document.createElement("textarea");
      d.value = o, d.style.position = "fixed", d.style.opacity = "0", document.body.appendChild(d), d.select();
      const i = document.execCommand("copy");
      return d.remove(), i;
    } catch {
      return !1;
    }
  }
}
const ze = {
  class: "ch-section",
  "data-test": "ch-accounts"
}, qe = { class: "ch-note" }, He = { class: "ch-row" }, je = {
  class: "ch-seg",
  role: "tablist"
}, Ye = ["onClick"], Ge = { class: "ch-muted" }, Je = { class: "ch-grid" }, Xe = ["data-platform", "data-status"], Qe = { class: "ch-pnote" }, Ze = { key: 0 }, xe = ["data-test"], et = {
  key: 1,
  class: "ch-row"
}, tt = ["onUpdate:modelValue", "placeholder", "data-test"], ot = ["disabled", "onClick"], nt = { class: "ch-caps" }, lt = ["data-test", "onClick"], at = ["disabled", "data-test", "onClick"], st = ["onClick"], rt = ["onClick"], it = /* @__PURE__ */ e.defineComponent({
  __name: "AccountsStep",
  props: {
    boot: {},
    ctl: {}
  },
  emits: ["changed"],
  setup(o, { emit: d }) {
    const i = o, E = d, y = e.ref("all"), h = e.computed(() => [
      { id: "all", label: t.t("全部") },
      { id: "cn", label: t.t("国内平台") },
      { id: "global", label: t.t("海外平台") }
    ]), v = e.computed(() => i.boot.platforms.filter((n) => y.value === "all" || n.region === y.value)), b = e.computed(() => i.boot.platforms.filter((n) => i.boot.accounts[n.id]?.status === "logged_in").length), g = e.ref(""), B = e.ref(""), C = e.reactive({});
    e.watch(() => i.boot.accounts, (n) => {
      for (const r of i.boot.platforms) r.worksOnProfile && C[r.id] === void 0 && (C[r.id] = n[r.id]?.profileUrl || "");
    }, { immediate: !0 });
    const _ = e.ref(!1), $ = e.reactive({});
    function I(n) {
      return i.boot.accounts[n]?.status || "unknown";
    }
    function L(n, r = !1) {
      B.value = n, _.value = r;
    }
    function F(n, r) {
      const m = w(r);
      $[n.id] = m, L(`${D(n.id)}：${m}`, !0), b.value > 0 ? i.ctl.done(t.t("已登录 {n} 个平台", { n: b.value })) : i.ctl.idle?.();
    }
    async function A(n) {
      delete $[n.id];
      try {
        await X(n.browser, n.id, n.urls.login), L(n.browser === "external" ? t.t("{p0} 已在弹出的 Chrome 窗口打开，请你本人完成登录，然后回来点「检测登录态」", { p0: D(n.id) }) : t.t("{p0} 已在右侧内置浏览器打开，请你本人完成登录，然后回来点「检测登录态」", { p0: D(n.id) }));
      } catch (r) {
        $[n.id] = w(r), L(t.t("无法打开 {p0}：{p1}", { p0: D(n.id), p1: w(r) }), !0);
      }
    }
    async function P(n) {
      g.value = n.id, delete $[n.id], i.ctl.start();
      try {
        const r = j(n.id), m = n.browser === "external" || await ve(r), K = await Q({ browser: n.browser, contextId: r, ...m ? {} : { url: n.urls.login }, timeoutMs: 15e3 }), M = await T("account.check", { platform: n.id, page: K });
        E("changed"), L(`${D(n.id)}：${M.account.note || me(M.account.status)}`, M.account.status !== "logged_in"), i.ctl.done(t.t("已登录 {n} 个平台", { n: b.value + (M.account.status === "logged_in" && I(n.id) !== "logged_in" ? 1 : 0) }));
      } catch (r) {
        F(n, r);
      } finally {
        g.value = "";
      }
    }
    async function p(n) {
      try {
        await T("account.profile", { platform: n.id, url: (C[n.id] || "").trim() }), E("changed"), L(t.t("已记下你的 {p0} 主页：读本账号作品时只读这个主页", { p0: D(n.id) }));
      } catch (r) {
        L(w(r), !0);
      }
    }
    async function s(n, r) {
      try {
        await T("account.confirm", { platform: n.id, status: r }), E("changed"), L(r === "logged_in" ? t.t("已记下：{p0} 由你确认已登录", { p0: D(n.id) }) : t.t("已记下：{p0} 未登录", { p0: D(n.id) }));
      } catch (m) {
        L(w(m), !0);
      }
    }
    return (n, r) => (e.openBlock(), e.createElementBlock("div", ze, [
      e.createElementVNode("p", qe, [
        r[0] || (r[0] = e.createElementVNode(
          "i",
          { class: "ri-shield-user-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(n.$t("登录由你本人在浏览器里完成（扫码 / 密码 / 验证码），工作台不保存账号密码。内置浏览器按 TotalClaw 账号保存登录状态，同一平台同时只能登录一个账号；YouTube 因 Google 限制在外部 Chrome 里登录。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("div", He, [
        e.createElementVNode("div", je, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(h.value, (m) => (e.openBlock(), e.createElementBlock("button", {
              key: m.id,
              type: "button",
              class: e.normalizeClass({ on: y.value === m.id }),
              onClick: (K) => y.value = m.id
            }, e.toDisplayString(m.label), 11, Ye))),
            128
            /* KEYED_FRAGMENT */
          ))
        ]),
        e.createElementVNode(
          "span",
          Ge,
          e.toDisplayString(n.$t("已登录 {n} / {m} 个平台", { n: b.value, m: o.boot.platforms.length })),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("div", Je, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(v.value, (m) => (e.openBlock(), e.createElementBlock("article", {
            key: m.id,
            class: e.normalizeClass(["ch-pcard", `is-${I(m.id)}`]),
            "data-platform": m.id,
            "data-status": I(m.id)
          }, [
            e.createElementVNode("header", null, [
              e.createElementVNode(
                "span",
                {
                  class: "ch-mark",
                  style: e.normalizeStyle({ background: m.color })
                },
                e.toDisplayString(m.mark),
                5
                /* TEXT, STYLE */
              ),
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(e.unref(D)(m.id)),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "em",
                {
                  class: e.normalizeClass(["ch-chip", I(m.id)])
                },
                e.toDisplayString(e.unref(me)(I(m.id))),
                3
                /* TEXT, CLASS */
              )
            ]),
            e.createElementVNode("p", Qe, [
              e.createTextVNode(
                e.toDisplayString(o.boot.accounts[m.id]?.note || (m.browser === "external" ? n.$t("在外部 Chrome 里登录") : n.$t("在右侧内置浏览器里登录"))) + " ",
                1
                /* TEXT */
              ),
              o.boot.accounts[m.id]?.checkedAt ? (e.openBlock(), e.createElementBlock(
                "small",
                Ze,
                "· " + e.toDisplayString(e.unref(H)(o.boot.accounts[m.id]?.checkedAt)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            $[m.id] ? (e.openBlock(), e.createElementBlock("p", {
              key: 0,
              class: "ch-pnote ch-perr",
              role: "alert",
              "data-test": `ch-error-${m.id}`
            }, [
              r[1] || (r[1] = e.createElementVNode(
                "i",
                { class: "ri-error-warning-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                " " + e.toDisplayString($[m.id]),
                1
                /* TEXT */
              )
            ], 8, xe)) : e.createCommentVNode("v-if", !0),
            m.worksOnProfile ? (e.openBlock(), e.createElementBlock("div", et, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": (K) => C[m.id] = K,
                class: "ch-in grow",
                placeholder: n.$t("你自己的主页链接（读本账号作品只认它）"),
                "data-test": `ch-profile-${m.id}`
              }, null, 8, tt), [
                [e.vModelText, C[m.id]]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "ch-btn sm",
                disabled: !(C[m.id] || "").trim(),
                onClick: (K) => p(m)
              }, e.toDisplayString(n.$t("保存")), 9, ot)
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("ul", nt, [
              e.createElementVNode("li", null, [
                r[2] || (r[2] = e.createElementVNode(
                  "i",
                  { class: "ri-film-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(m.worksOnProfile ? n.$t("作品：读你填写的本人主页") : n.$t("作品：读创作者后台")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("li", null, [
                r[3] || (r[3] = e.createElementVNode(
                  "i",
                  { class: "ri-send-plane-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(e.unref(ke)(m.publish)),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("li", null, [
                r[4] || (r[4] = e.createElementVNode(
                  "i",
                  { class: "ri-radar-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(m.monitor.keyword || m.monitor.profile ? n.$t("支持关键词 / 主页监控") : n.$t("暂不支持监控（没有网页版公开搜索）")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("li", null, [
                r[5] || (r[5] = e.createElementVNode(
                  "i",
                  { class: "ri-download-2-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(m.download === "direct" ? n.$t("可保存本账号作品") : n.$t("下载请用平台后台自带功能")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createElementVNode("footer", null, [
              e.createElementVNode("button", {
                type: "button",
                class: "ch-btn sm",
                "data-test": `ch-login-${m.id}`,
                onClick: (K) => A(m)
              }, [
                r[6] || (r[6] = e.createElementVNode(
                  "i",
                  { class: "ri-login-box-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(n.$t("打开登录页")),
                  1
                  /* TEXT */
                )
              ], 8, lt),
              e.createElementVNode("button", {
                type: "button",
                class: "ch-btn sm pri",
                disabled: g.value === m.id,
                "data-test": `ch-check-${m.id}`,
                onClick: (K) => P(m)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(g.value === m.id ? "ri-loader-4-line spin" : "ri-shield-check-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(n.$t("检测登录态")),
                  1
                  /* TEXT */
                )
              ], 8, at),
              I(m.id) !== "logged_in" ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ch-btn sm ghost",
                onClick: (K) => s(m, "logged_in")
              }, e.toDisplayString(n.$t("我已登录")), 9, st)) : (e.openBlock(), e.createElementBlock("button", {
                key: 1,
                type: "button",
                class: "ch-btn sm ghost",
                onClick: (K) => s(m, "logged_out")
              }, e.toDisplayString(n.$t("标记未登录")), 9, rt))
            ])
          ], 10, Xe))),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      B.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 0,
          class: e.normalizeClass(["ch-msg", { bad: _.value }]),
          role: "status"
        },
        e.toDisplayString(B.value),
        3
        /* TEXT, CLASS */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), ct = ["plays", "likes", "comments", "shares", "collects"], dt = {
  class: "ch-section",
  "data-test": "ch-works"
}, ut = {
  key: 0,
  class: "ch-empty"
}, mt = { class: "ch-row" }, pt = { class: "ch-seg wrap" }, ht = ["data-test", "onClick"], ft = { key: 0 }, kt = {
  key: 0,
  class: "ch-row"
}, gt = ["disabled"], vt = ["disabled"], yt = { class: "ch-muted" }, bt = {
  key: 1,
  class: "ch-note warn"
}, Et = {
  key: 2,
  class: "ch-note warn"
}, Nt = {
  key: 4,
  class: "ch-tiles"
}, Vt = { class: "ch-tile" }, $t = { class: "ch-tile" }, wt = { class: "ch-tile" }, St = { class: "ch-tile" }, _t = { class: "ch-tile" }, Dt = { class: "sm" }, Bt = {
  key: 5,
  class: "ch-muted"
}, Ct = {
  key: 6,
  class: "ch-table-wrap"
}, Tt = {
  class: "ch-table",
  "data-test": "ch-works-table"
}, At = ["data-work"], Lt = { class: "title" }, Ot = ["title"], It = { class: "ops" }, Pt = ["onClick"], Rt = ["disabled", "data-test", "onClick"], Ft = {
  key: 7,
  class: "ch-empty"
}, Kt = {
  key: 8,
  class: "ch-sub"
}, Mt = { class: "ch-table compact" }, Ut = { class: "ch-sub" }, Wt = {
  class: "ch-table compact",
  "data-test": "ch-works-overview"
}, zt = {
  key: 1,
  colspan: "5",
  class: "ch-muted"
}, qt = { class: "ch-row" }, Ht = ["title"], jt = { class: "ch-muted" }, Yt = /* @__PURE__ */ e.defineComponent({
  __name: "WorksStep",
  props: {
    boot: {},
    ctl: {}
  },
  emits: ["changed"],
  setup(o, { emit: d }) {
    const i = o, E = d, y = e.computed(() => ge(i.boot)), h = e.ref("");
    e.watch(y, (a) => {
      a.some((V) => V.id === h.value) || (h.value = a[0]?.id || "");
    }, { immediate: !0 });
    const v = e.computed(() => i.boot.platforms.find((a) => a.id === h.value) || null), b = e.computed(() => h.value && i.boot.works[h.value] || null), g = ct, B = e.computed(() => (b.value?.items || []).reduce((a, V) => a + V.unverified.length, 0)), C = e.computed(() => i.boot.snapshots.filter((a) => a.platform === h.value).slice(-10).reverse()), _ = e.computed(() => i.boot.platforms.filter((a) => i.boot.accounts[a.id]?.status === "logged_in" || i.boot.works[a.id]).map((a) => ({ id: a.id, works: i.boot.works[a.id] || null }))), $ = e.ref(!1), I = e.ref(""), L = e.ref(""), F = e.ref(!1);
    function A(a, V = !1) {
      L.value = a, F.value = V;
    }
    function P(a, V) {
      return a.items.reduce((l, u) => l + (typeof u.metrics[V] == "number" ? u.metrics[V] : 0), 0);
    }
    function p(a) {
      return b.value ? P(b.value, a) : 0;
    }
    async function s(a) {
      const V = v.value;
      if (!(!V || $.value)) {
        $.value = !0, A(t.t("正在打开并读取 {p0} 的页面…", { p0: D(V.id) }));
        try {
          let l;
          try {
            l = await T("read.begin", { platform: V.id, kind: "works" });
          } catch (R) {
            A(w(R), !0);
            return;
          }
          i.ctl.start();
          const u = await Q({ browser: l.browser, contextId: j(V.id), ...a ? { url: l.url } : {}, scrolls: 2 }), c = await T("works.ingest", { platform: V.id, page: u });
          E("changed"), A(t.t("读到 {p0} 条作品（新增 {p1} 条）", { p0: c.works.items.length, p1: c.added })), i.ctl.done(t.t("{p0}：{p1} 条作品", { p0: D(V.id), p1: c.works.items.length }));
        } catch (l) {
          A(w(l), !0), i.ctl.fail(l);
        } finally {
          $.value = !1;
        }
      }
    }
    async function n(a) {
      const V = v.value;
      if (V)
        try {
          await X(V.browser, V.id, a);
        } catch (l) {
          A(w(l), !0);
        }
    }
    async function r(a, V) {
      const l = v.value;
      if (!(!l || I.value)) {
        I.value = a, A(t.t("正在打开作品页并保存视频…"));
        try {
          const u = await Q({ browser: "embedded", contextId: j(l.id), url: V, waitVideo: !0, timeoutMs: 2e4 }), c = await T("download.work", { platform: l.id, workId: a, page: u });
          E("changed"), c.state === "done" ? A(t.t("已保存到：{p0}", { p0: c.path || "" })) : A(c.error || t.t("没有保存"), !0);
        } catch (u) {
          A(w(u), !0);
        } finally {
          I.value = "";
        }
      }
    }
    async function m() {
      try {
        const a = await T("works.export", {});
        A(t.t("已导出：{p0}", { p0: a.path })), window.electronAPI?.solution?.openPath?.(a.path, { reveal: !0 });
      } catch (a) {
        A(w(a), !0);
      }
    }
    async function K() {
      try {
        const a = await T("download.ensureDir");
        await window.electronAPI?.solution?.openPath?.(a.dir);
      } catch (a) {
        A(w(a), !0);
      }
    }
    async function M() {
      try {
        (await T("download.pickDir")).changed && E("changed");
      } catch (a) {
        A(w(a), !0);
      }
    }
    return (a, V) => (e.openBlock(), e.createElementBlock("div", dt, [
      y.value.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("div", mt, [
            e.createElementVNode("div", pt, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(y.value, (l) => (e.openBlock(), e.createElementBlock("button", {
                  key: l.id,
                  type: "button",
                  class: e.normalizeClass({ on: h.value === l.id }),
                  "data-test": `ch-works-pick-${l.id}`,
                  onClick: (u) => h.value = l.id
                }, [
                  e.createTextVNode(
                    e.toDisplayString(e.unref(D)(l.id)),
                    1
                    /* TEXT */
                  ),
                  o.boot.works[l.id] ? (e.openBlock(), e.createElementBlock(
                    "small",
                    ft,
                    "· " + e.toDisplayString(o.boot.works[l.id].items.length),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ], 10, ht))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ]),
          v.value ? (e.openBlock(), e.createElementBlock("div", kt, [
            e.createElementVNode("button", {
              type: "button",
              class: "ch-btn pri",
              disabled: $.value,
              "data-test": "ch-works-read",
              onClick: V[0] || (V[0] = (l) => s(!0))
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass($.value ? "ri-loader-4-line spin" : "ri-file-list-3-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(a.$t("读取本账号作品")),
                1
                /* TEXT */
              )
            ], 8, gt),
            e.createElementVNode("button", {
              type: "button",
              class: "ch-btn",
              disabled: $.value,
              onClick: V[1] || (V[1] = (l) => s(!1))
            }, [
              V[2] || (V[2] = e.createElementVNode(
                "i",
                { class: "ri-focus-3-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(a.$t("读取当前页面")),
                1
                /* TEXT */
              )
            ], 8, vt),
            e.createElementVNode(
              "span",
              yt,
              e.toDisplayString(a.$t("打开平台后台的作品列表，读页面上能看到的标题与数字；同一页面 {n} 秒内只读一次。", { n: o.boot.limits.readGapSec })),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          v.value?.worksOnProfile ? (e.openBlock(), e.createElementBlock("p", bt, [
            V[3] || (V[3] = e.createElementVNode(
              "i",
              { class: "ri-information-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(o.boot.accounts[v.value.id]?.profileUrl ? a.$t("{p0} 的作品从你在第 1 步填写的本人主页读取：{p1}", { p0: e.unref(D)(v.value.id), p1: o.boot.accounts[v.value.id]?.profileUrl || "" }) : a.$t("{p0} 的作品在你本人主页上：请先在第 1 步填写你自己的主页链接", { p0: e.unref(D)(v.value.id) })),
              1
              /* TEXT */
            )
          ])) : v.value?.browser === "external" ? (e.openBlock(), e.createElementBlock("p", Et, [
            V[4] || (V[4] = e.createElementVNode(
              "i",
              { class: "ri-information-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(a.$t("{p0} 在外部 Chrome 里读取：如果打开的不是 Studio 的「内容」页，请在 Chrome 里切到「内容」后点「读取当前页面」。", { p0: e.unref(D)(v.value.id) })),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          L.value ? (e.openBlock(), e.createElementBlock(
            "p",
            {
              key: 3,
              class: e.normalizeClass(["ch-msg", { bad: F.value }]),
              role: "status"
            },
            e.toDisplayString(L.value),
            3
            /* TEXT, CLASS */
          )) : e.createCommentVNode("v-if", !0),
          b.value ? (e.openBlock(), e.createElementBlock("div", Nt, [
            e.createElementVNode("div", Vt, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(a.$t("作品")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(b.value.items.length),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("div", $t, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(a.$t("播放")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(e.unref(z)(p("plays"))),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("div", wt, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(a.$t("点赞")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(e.unref(z)(p("likes"))),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("div", St, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(a.$t("评论")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(e.unref(z)(p("comments"))),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("div", _t, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(a.$t("读取时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "strong",
                Dt,
                e.toDisplayString(e.unref(H)(b.value.fetchedAt)),
                1
                /* TEXT */
              )
            ])
          ])) : e.createCommentVNode("v-if", !0),
          b.value && (b.value.dropped || B.value) ? (e.openBlock(), e.createElementBlock(
            "p",
            Bt,
            e.toDisplayString(a.$t("核对：{p0} 条标题在页面上找不到已丢弃，{p1} 个数字在页面原文里找不到、标为「未核实」不计入合计。", { p0: b.value.dropped, p1: B.value })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          b.value?.items.length ? (e.openBlock(), e.createElementBlock("div", Ct, [
            e.createElementVNode("table", Tt, [
              e.createElementVNode("thead", null, [
                e.createElementVNode("tr", null, [
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(a.$t("作品")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(a.$t("发布时间")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(a.$t("播放")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(a.$t("点赞")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(a.$t("评论")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(a.$t("分享")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(a.$t("收藏")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(a.$t("操作")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              e.createElementVNode("tbody", null, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(b.value.items, (l) => (e.openBlock(), e.createElementBlock("tr", {
                    key: l.id,
                    "data-work": l.id
                  }, [
                    e.createElementVNode(
                      "td",
                      Lt,
                      e.toDisplayString(l.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "td",
                      null,
                      e.toDisplayString(l.publishedAt || "—"),
                      1
                      /* TEXT */
                    ),
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(e.unref(g), (u) => (e.openBlock(), e.createElementBlock("td", { key: u }, [
                        l.unverified.includes(u) ? (e.openBlock(), e.createElementBlock("span", {
                          key: 0,
                          class: "ch-chip warn",
                          title: a.$t("页面原文里找不到这个数字，没有采用")
                        }, e.toDisplayString(a.$t("未核实")), 9, Ot)) : (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 1 },
                          [
                            e.createTextVNode(
                              e.toDisplayString(e.unref(z)(l.metrics[u])),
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
                    e.createElementVNode("td", It, [
                      l.url ? (e.openBlock(), e.createElementBlock("button", {
                        key: 0,
                        type: "button",
                        class: "ch-btn xs ghost",
                        onClick: (u) => n(l.url)
                      }, e.toDisplayString(a.$t("打开")), 9, Pt)) : e.createCommentVNode("v-if", !0),
                      l.url && v.value?.download === "direct" ? (e.openBlock(), e.createElementBlock("button", {
                        key: 1,
                        type: "button",
                        class: "ch-btn xs",
                        disabled: !!I.value,
                        "data-test": `ch-dl-${l.id}`,
                        onClick: (u) => r(l.id, l.url)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(I.value === l.id ? "ri-loader-4-line spin" : "ri-download-2-line")
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createTextVNode(
                          e.toDisplayString(a.$t("下载")),
                          1
                          /* TEXT */
                        )
                      ], 8, Rt)) : e.createCommentVNode("v-if", !0)
                    ])
                  ], 8, At))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ])
          ])) : b.value ? (e.openBlock(), e.createElementBlock(
            "p",
            Ft,
            e.toDisplayString(a.$t("页面上没有认出作品。确认右侧打开的是你的作品列表后，点「读取当前页面」。")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          C.value.length ? (e.openBlock(), e.createElementBlock("section", Kt, [
            e.createElementVNode(
              "h4",
              null,
              e.toDisplayString(a.$t("每日数据（本机记录，每天保留最后一次读取）")),
              1
              /* TEXT */
            ),
            e.createElementVNode("table", Mt, [
              e.createElementVNode("thead", null, [
                e.createElementVNode("tr", null, [
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(a.$t("日期")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(a.$t("作品")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(a.$t("播放")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(a.$t("点赞")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(a.$t("评论")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              e.createElementVNode("tbody", null, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(C.value, (l) => (e.openBlock(), e.createElementBlock("tr", {
                    key: l.date
                  }, [
                    e.createElementVNode(
                      "td",
                      null,
                      e.toDisplayString(l.date),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "td",
                      null,
                      e.toDisplayString(l.count),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "td",
                      null,
                      e.toDisplayString(e.unref(z)(l.plays)),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "td",
                      null,
                      e.toDisplayString(e.unref(z)(l.likes)),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "td",
                      null,
                      e.toDisplayString(e.unref(z)(l.comments)),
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
          e.createElementVNode("section", Ut, [
            e.createElementVNode(
              "h4",
              null,
              e.toDisplayString(a.$t("全部平台概览")),
              1
              /* TEXT */
            ),
            e.createElementVNode("table", Wt, [
              e.createElementVNode("thead", null, [
                e.createElementVNode("tr", null, [
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(a.$t("平台")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(a.$t("作品")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(a.$t("播放")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(a.$t("点赞")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(a.$t("评论")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "th",
                    null,
                    e.toDisplayString(a.$t("读取时间")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              e.createElementVNode("tbody", null, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(_.value, (l) => (e.openBlock(), e.createElementBlock("tr", {
                    key: l.id
                  }, [
                    e.createElementVNode(
                      "td",
                      null,
                      e.toDisplayString(e.unref(D)(l.id)),
                      1
                      /* TEXT */
                    ),
                    l.works ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 0 },
                      [
                        e.createElementVNode(
                          "td",
                          null,
                          e.toDisplayString(l.works.items.length),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "td",
                          null,
                          e.toDisplayString(e.unref(z)(P(l.works, "plays"))),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "td",
                          null,
                          e.toDisplayString(e.unref(z)(P(l.works, "likes"))),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "td",
                          null,
                          e.toDisplayString(e.unref(z)(P(l.works, "comments"))),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "td",
                          null,
                          e.toDisplayString(e.unref(H)(l.works.fetchedAt)),
                          1
                          /* TEXT */
                        )
                      ],
                      64
                      /* STABLE_FRAGMENT */
                    )) : (e.openBlock(), e.createElementBlock(
                      "td",
                      zt,
                      e.toDisplayString(a.$t("还没读取")),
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
          e.createElementVNode("div", qt, [
            e.createElementVNode("button", {
              type: "button",
              class: "ch-btn sm",
              onClick: m
            }, [
              V[5] || (V[5] = e.createElementVNode(
                "i",
                { class: "ri-file-excel-2-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(a.$t("导出作品数据（CSV）")),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ch-btn sm ghost",
              onClick: K
            }, [
              V[6] || (V[6] = e.createElementVNode(
                "i",
                { class: "ri-folder-open-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(a.$t("打开保存位置")),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ch-btn sm ghost",
              onClick: M
            }, [
              V[7] || (V[7] = e.createElementVNode(
                "i",
                { class: "ri-folder-settings-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(a.$t("更改保存位置")),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("span", {
              class: "ch-muted ellipsis",
              title: o.boot.downloadDir
            }, e.toDisplayString(o.boot.downloadDir), 9, Ht)
          ]),
          e.createElementVNode(
            "p",
            jt,
            e.toDisplayString(a.$t("下载只针对上面「本账号作品」列表里的作品，用你自己的登录会话保存原视频；播放器是分段 / 加密流的平台不保存，请用平台后台自带的下载功能。不提供下载他人作品。")),
            1
            /* TEXT */
          )
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        ut,
        e.toDisplayString(a.$t("还没有已登录的平台：先在第 1 步登录并检测登录态。")),
        1
        /* TEXT */
      ))
    ]));
  }
}), Gt = {
  class: "ch-section",
  "data-test": "ch-comments"
}, Jt = { class: "ch-note" }, Xt = {
  key: 0,
  class: "ch-empty"
}, Qt = { class: "ch-row" }, Zt = { class: "ch-seg wrap" }, xt = ["data-test", "onClick"], eo = { key: 0 }, to = { class: "ch-row" }, oo = ["disabled"], no = ["disabled"], lo = { class: "ch-muted" }, ao = { class: "ch-row" }, so = { class: "ch-field grow" }, ro = ["placeholder"], io = ["disabled"], co = { class: "ch-seg" }, uo = ["onClick"], mo = { class: "ch-comments" }, po = ["data-comment", "data-status"], ho = { class: "ch-chead" }, fo = ["value", "aria-label"], ko = { key: 1 }, go = {
  key: 2,
  class: "ellipsis"
}, vo = { class: "ch-ctext" }, yo = ["onUpdate:modelValue", "readonly", "placeholder", "data-test"], bo = { class: "ch-row" }, Eo = ["disabled", "data-test", "onClick"], No = ["disabled", "data-test", "onClick"], Vo = ["disabled", "onClick"], $o = ["disabled", "data-test", "onClick"], wo = ["onClick"], So = ["disabled", "onClick"], _o = {
  key: 1,
  class: "ch-muted"
}, Do = {
  key: 1,
  class: "ch-empty"
}, Bo = /* @__PURE__ */ e.defineComponent({
  __name: "CommentsStep",
  props: {
    boot: {},
    ctl: {}
  },
  emits: ["changed"],
  setup(o, { emit: d }) {
    const i = o, E = d, y = e.computed(() => ge(i.boot)), h = e.ref("");
    e.watch(y, (l) => {
      l.some((u) => u.id === h.value) || (h.value = l[0]?.id || "");
    }, { immediate: !0 });
    const v = e.computed(() => i.boot.platforms.find((l) => l.id === h.value) || null), b = e.ref(i.boot.settings.replyPersona || ""), g = e.ref(""), B = e.ref(""), C = e.ref(!1);
    function _(l, u = !1) {
      B.value = l, C.value = u;
    }
    const $ = e.computed(() => i.boot.comments.filter((l) => l.platform === h.value).sort((l, u) => u.fetchedAt - l.fetchedAt)), I = e.ref("todo"), L = (l) => l === "new" || l === "drafted" ? "todo" : l, F = e.computed(() => [
      { id: "todo", label: t.t("待处理") },
      { id: "approved", label: t.t("待你发出") },
      { id: "sent", label: t.t("已发出") },
      { id: "skipped", label: t.t("已跳过") }
    ].map((l) => ({ ...l, count: $.value.filter((u) => L(u.status) === l.id).length }))), A = e.computed(() => $.value.filter((l) => L(l.status) === I.value)), P = e.ref([]), p = e.reactive({});
    e.watch(() => i.boot.comments, (l) => {
      for (const u of l)
        (p[u.id] === void 0 || u.status === "approved") && (p[u.id] = u.final || u.draft || "");
      P.value = P.value.filter((u) => l.some((c) => c.id === u && (c.status === "new" || c.status === "drafted")));
    }, { immediate: !0 });
    function s(l) {
      return i.boot.comments.filter((u) => u.platform === l && (u.status === "new" || u.status === "drafted" || u.status === "approved")).length;
    }
    async function n(l) {
      const u = v.value;
      if (!(!u || g.value)) {
        g.value = "read", _(t.t("正在打开并读取 {p0} 的评论页…", { p0: D(u.id) }));
        try {
          let c;
          try {
            c = await T("read.begin", { platform: u.id, kind: "comments" });
          } catch (q) {
            _(w(q), !0);
            return;
          }
          i.ctl.start();
          const R = await Q({ browser: c.browser, contextId: j(u.id), ...l ? { url: c.url } : {}, scrolls: 1 }), U = await T("comments.ingest", { platform: u.id, page: R });
          E("changed"), I.value = "todo", _(t.t("新增 {p0} 条评论（共 {p1} 条；{p2} 条对不上页面原文已丢弃）", { p0: U.added, p1: U.total, p2: U.dropped })), i.ctl.done(t.t("{p0}：{p1} 条评论", { p0: D(u.id), p1: U.total }));
        } catch (c) {
          _(w(c), !0), i.ctl.fail(c);
        } finally {
          g.value = "";
        }
      }
    }
    async function r() {
      if (!(!P.value.length || g.value)) {
        g.value = "draft", i.ctl.start();
        try {
          const l = await T("comments.draft", { ids: P.value.slice(0, 20), persona: b.value });
          for (const u of l) p[u.id] = u.draft || "";
          P.value = [], E("changed"), _(t.t("已起草 {n} 条回复：逐条看过、改好后点「确认这条回复」", { n: l.length })), i.ctl.done();
        } catch (l) {
          _(w(l), !0), i.ctl.fail(l);
        } finally {
          g.value = "";
        }
      }
    }
    const m = e.ref([]);
    function K(l) {
      m.value.includes(l) || (m.value = [...m.value, l]);
    }
    async function M(l) {
      try {
        await T("comments.update", { id: l, status: "approved", final: p[l] || "" }), E("changed"), _(t.t("已确认。点「复制回复并定位到评论」，到平台页面里粘贴并由你发出。"));
      } catch (u) {
        _(w(u), !0);
      }
    }
    async function a(l, u) {
      try {
        await T("comments.update", { id: l, status: u }), E("changed"), u === "sent" && i.ctl.done(t.t("已发出 {n} 条回复", { n: i.boot.comments.filter((c) => c.status === "sent").length + 1 }));
      } catch (c) {
        _(w(c), !0);
      }
    }
    async function V(l) {
      const u = i.boot.comments.find((U) => U.id === l), c = v.value;
      if (!u || !c) return;
      const R = await ne(u.final || p[l] || "");
      try {
        if (c.browser === "external") {
          await X("external", c.id, c.urls.comments), _(R ? t.t("回复已复制。请在弹出的 Chrome 里找到这条评论，粘贴并由你发出，然后回来点「我已在平台发出」。") : t.t("复制失败，请手动复制上面的回复文字。"), !R);
          return;
        }
        const U = j(c.id);
        await X("embedded", c.id, c.urls.comments), await new Promise((Z) => setTimeout(Z, 2500));
        const q = await We(U, u.text);
        _([
          R ? t.t("回复已复制。") : t.t("复制失败，请手动复制上面的回复文字。"),
          q ? t.t("右侧页面已定位并描出这条评论：点它的「回复」，粘贴后由你发出，再回来点「我已在平台发出」。") : t.t("没在当前页面找到这条评论（可能需要翻页或进入对应作品），请你在右侧页面里找到它后粘贴发出。")
        ].join(""), !R);
      } catch (U) {
        _(w(U), !0);
      }
    }
    return (l, u) => (e.openBlock(), e.createElementBlock("div", Gt, [
      e.createElementVNode("p", Jt, [
        u[4] || (u[4] = e.createElementVNode(
          "i",
          { class: "ri-chat-check-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(l.$t("只处理你自己作品下的评论：工作台读评论、AI 起草回复，由你逐条修改确认；确认后复制回复并在平台页面定位到那条评论，由你本人粘贴并点发送。工作台不会自动发评论、点赞、关注或私信。")),
          1
          /* TEXT */
        )
      ]),
      y.value.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("div", Qt, [
            e.createElementVNode("div", Zt, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(y.value, (c) => (e.openBlock(), e.createElementBlock("button", {
                  key: c.id,
                  type: "button",
                  class: e.normalizeClass({ on: h.value === c.id }),
                  "data-test": `ch-cm-pick-${c.id}`,
                  onClick: (R) => h.value = c.id
                }, [
                  e.createTextVNode(
                    e.toDisplayString(e.unref(D)(c.id)),
                    1
                    /* TEXT */
                  ),
                  s(c.id) ? (e.openBlock(), e.createElementBlock(
                    "small",
                    eo,
                    "· " + e.toDisplayString(s(c.id)),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ], 10, xt))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ]),
          e.createElementVNode("div", to, [
            e.createElementVNode("button", {
              type: "button",
              class: "ch-btn pri",
              disabled: g.value !== "",
              "data-test": "ch-cm-read",
              onClick: u[0] || (u[0] = (c) => n(!0))
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(g.value === "read" ? "ri-loader-4-line spin" : "ri-chat-download-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(l.$t("读取最新评论")),
                1
                /* TEXT */
              )
            ], 8, oo),
            e.createElementVNode("button", {
              type: "button",
              class: "ch-btn",
              disabled: g.value !== "",
              onClick: u[1] || (u[1] = (c) => n(!1))
            }, [
              u[5] || (u[5] = e.createElementVNode(
                "i",
                { class: "ri-focus-3-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(l.$t("读取当前页面")),
                1
                /* TEXT */
              )
            ], 8, no),
            e.createElementVNode(
              "span",
              lo,
              e.toDisplayString(l.$t("打开平台的评论 / 互动页，只读页面上能看到的评论。")),
              1
              /* TEXT */
            )
          ]),
          B.value ? (e.openBlock(), e.createElementBlock(
            "p",
            {
              key: 0,
              class: e.normalizeClass(["ch-msg", { bad: C.value }]),
              role: "status"
            },
            e.toDisplayString(B.value),
            3
            /* TEXT, CLASS */
          )) : e.createCommentVNode("v-if", !0),
          e.createElementVNode("div", ao, [
            e.createElementVNode("label", so, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(l.$t("回复人设与语气")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": u[2] || (u[2] = (c) => b.value = c),
                class: "ch-in",
                placeholder: l.$t("例如：品牌官方号，亲切简短，不承诺价格")
              }, null, 8, ro), [
                [e.vModelText, b.value]
              ])
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ch-btn pri",
              disabled: !P.value.length || g.value !== "",
              "data-test": "ch-cm-draft",
              onClick: r
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(g.value === "draft" ? "ri-loader-4-line spin" : "ri-quill-pen-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(l.$t("AI 起草回复（{n}）", { n: P.value.length })),
                1
                /* TEXT */
              )
            ], 8, io)
          ]),
          e.createElementVNode("div", co, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(F.value, (c) => (e.openBlock(), e.createElementBlock("button", {
                key: c.id,
                type: "button",
                class: e.normalizeClass({ on: I.value === c.id }),
                onClick: (R) => I.value = c.id
              }, e.toDisplayString(c.label) + " · " + e.toDisplayString(c.count), 11, uo))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          e.createElementVNode("ul", mo, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(A.value, (c) => (e.openBlock(), e.createElementBlock("li", {
                key: c.id,
                class: e.normalizeClass(`is-${c.status}`),
                "data-comment": c.id,
                "data-status": c.status
              }, [
                e.createElementVNode("div", ho, [
                  c.status === "new" || c.status === "drafted" ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                    key: 0,
                    "onUpdate:modelValue": u[3] || (u[3] = (R) => P.value = R),
                    type: "checkbox",
                    value: c.id,
                    "aria-label": l.$t("选择")
                  }, null, 8, fo)), [
                    [e.vModelCheckbox, P.value]
                  ]) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(c.author || l.$t("（昵称未识别）")),
                    1
                    /* TEXT */
                  ),
                  c.time ? (e.openBlock(), e.createElementBlock(
                    "small",
                    ko,
                    e.toDisplayString(c.time),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  c.workTitle ? (e.openBlock(), e.createElementBlock(
                    "small",
                    go,
                    "· " + e.toDisplayString(c.workTitle),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode(
                    "em",
                    {
                      class: e.normalizeClass(["ch-chip", c.status])
                    },
                    e.toDisplayString(e.unref(Oe)(c.status)),
                    3
                    /* TEXT, CLASS */
                  )
                ]),
                e.createElementVNode(
                  "p",
                  vo,
                  e.toDisplayString(c.text),
                  1
                  /* TEXT */
                ),
                c.status !== "skipped" && c.status !== "sent" ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    c.draft !== void 0 || c.status === "approved" || m.value.includes(c.id) ? e.withDirectives((e.openBlock(), e.createElementBlock("textarea", {
                      key: 0,
                      "onUpdate:modelValue": (R) => p[c.id] = R,
                      class: "ch-in",
                      rows: "2",
                      readonly: c.status === "approved",
                      placeholder: c.draft === "" ? l.$t("AI 建议这条不回复（辱骂 / 广告等），需要的话自己写") : "",
                      "data-test": `ch-cm-text-${c.id}`
                    }, null, 8, yo)), [
                      [e.vModelText, p[c.id]]
                    ]) : e.createCommentVNode("v-if", !0),
                    e.createElementVNode("div", bo, [
                      c.status === "approved" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ch-btn sm pri",
                            disabled: g.value !== "",
                            "data-test": `ch-cm-goto-${c.id}`,
                            onClick: (R) => V(c.id)
                          }, [
                            u[6] || (u[6] = e.createElementVNode(
                              "i",
                              { class: "ri-clipboard-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(l.$t("复制回复并定位到评论")),
                              1
                              /* TEXT */
                            )
                          ], 8, Eo),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ch-btn sm",
                            disabled: g.value !== "",
                            "data-test": `ch-cm-sent-${c.id}`,
                            onClick: (R) => a(c.id, "sent")
                          }, [
                            u[7] || (u[7] = e.createElementVNode(
                              "i",
                              { class: "ri-check-double-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(l.$t("我已在平台发出")),
                              1
                              /* TEXT */
                            )
                          ], 8, No),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ch-btn sm ghost",
                            disabled: g.value !== "",
                            onClick: (R) => a(c.id, "new")
                          }, e.toDisplayString(l.$t("改回复")), 9, Vo)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          c.draft !== void 0 || m.value.includes(c.id) ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: "ch-btn sm pri",
                            disabled: g.value !== "" || !(p[c.id] || "").trim(),
                            "data-test": `ch-cm-approve-${c.id}`,
                            onClick: (R) => M(c.id)
                          }, [
                            u[8] || (u[8] = e.createElementVNode(
                              "i",
                              { class: "ri-check-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(l.$t("确认这条回复")),
                              1
                              /* TEXT */
                            )
                          ], 8, $o)) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ch-btn sm ghost",
                            onClick: (R) => K(c.id)
                          }, e.toDisplayString(l.$t("自己写回复")), 9, wo))
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ch-btn sm ghost",
                        disabled: g.value !== "",
                        onClick: (R) => a(c.id, "skipped")
                      }, e.toDisplayString(l.$t("跳过")), 9, So)
                    ])
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : c.status === "sent" ? (e.openBlock(), e.createElementBlock(
                  "p",
                  _o,
                  e.toDisplayString(l.$t("已发出：{p0}", { p0: c.final || "" })) + " · " + e.toDisplayString(e.unref(H)(c.sentAt)),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, po))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          A.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            Do,
            e.toDisplayString(l.$t("这一栏没有评论。")),
            1
            /* TEXT */
          ))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        Xt,
        e.toDisplayString(l.$t("还没有已登录的平台：先在第 1 步登录并检测登录态。")),
        1
        /* TEXT */
      ))
    ]));
  }
}), be = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/PublishRunPanel.vue"];
if (!be) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/PublishRunPanel.vue");
const Co = be.default, To = {
  class: "ch-section",
  "data-test": "ch-publish"
}, Ao = { class: "ch-note" }, Lo = { class: "ch-form" }, Oo = { class: "ch-field" }, Io = ["title"], Po = { class: "ch-field" }, Ro = ["placeholder"], Fo = { class: "ch-field" }, Ko = ["placeholder"], Mo = { class: "ch-h4" }, Uo = { class: "ch-pubgrid" }, Wo = ["data-platform"], zo = ["value"], qo = { class: "grow" }, Ho = {
  key: 0,
  class: "ch-chip warn"
}, jo = { class: "ch-row" }, Yo = ["disabled"], Go = { class: "ch-muted" }, Jo = {
  key: 0,
  class: "ch-captions"
}, Xo = {
  key: 0,
  class: "ch-field"
}, Qo = ["placeholder"], Zo = ["onUpdate:modelValue", "placeholder", "data-test"], xo = { class: "ch-check" }, en = { class: "ch-row" }, tn = ["disabled"], on = {
  key: 0,
  class: "ch-muted"
}, nn = {
  key: 2,
  class: "ch-runs"
}, ln = { class: "ch-steps-inline" }, an = {
  key: 0,
  class: "handback"
}, sn = ["onClick"], rn = {
  key: 3,
  class: "ch-runs",
  "data-test": "ch-pub-manual"
}, cn = ["onClick"], dn = ["data-test", "onClick"], un = {
  key: 4,
  class: "ch-sub"
}, mn = { class: "ch-list" }, pn = /* @__PURE__ */ e.defineComponent({
  __name: "PublishStep",
  props: {
    boot: {},
    ctl: {}
  },
  emits: ["changed"],
  setup(o, { emit: d }) {
    const i = o, E = d, y = e.ref(""), h = e.ref(""), v = e.ref(""), b = e.ref(""), g = e.ref([]), B = e.reactive({}), C = e.ref(!1), _ = e.ref(""), $ = e.ref(!1), I = e.ref(""), L = e.ref([]), F = e.ref([]), A = e.ref(""), P = e.ref(!1);
    function p(f, N = !1) {
      A.value = f, P.value = N;
    }
    const s = /\.(mp4|mov|m4v|webm)$/i, n = e.computed(() => !!y.value && !!v.value.trim() && g.value.length > 0 && C.value && _.value === ""), r = (f) => i.boot.platforms.find((N) => N.id === f)?.publish || "manual", m = /* @__PURE__ */ new Set(["caption", "submit", "verify", "decide"]);
    function K(f) {
      return f.steps.filter((N) => !m.has(N.key));
    }
    function M(f) {
      return String(f || "").split(/[\\/]/).pop() || "";
    }
    function a(f) {
      switch (f) {
        case "prepared":
          return t.t("已准备");
        case "handback":
          return t.t("等你点发布");
        case "submitted":
          return t.t("已提交");
        case "manual":
          return t.t("人工上传");
        default:
          return t.t("未完成");
      }
    }
    async function V() {
      try {
        const f = await T("media.pick");
        f.path && (y.value = f.path);
      } catch (f) {
        p(w(f), !0);
      }
    }
    function l(f) {
      $.value = !1;
      const N = f.dataTransfer?.files?.[0];
      if (!N) return;
      const k = window.electronAPI?.getPathForFile, S = k ? k(N) : N.path || "";
      S && s.test(S) ? y.value = S : p(t.t("只支持 mp4 / mov / m4v / webm 视频"), !0);
    }
    async function u() {
      _.value = "ai";
      try {
        const f = await T("publish.captions", { title: v.value, brief: b.value, platforms: g.value });
        for (const [k, S] of Object.entries(f)) B[k] = S;
        const N = c.value.find((k) => f[k]);
        N && (U.value = f[N]), p(t.t("已按平台改写 {n} 条文案，请逐条看过再发布", { n: Object.keys(f).length }));
      } catch (f) {
        p(w(f), !0);
      } finally {
        _.value = "";
      }
    }
    const c = e.computed(() => g.value.filter((f) => r(f) === "publishRun")), R = e.computed(() => g.value.filter((f) => r(f) !== "publishRun")), U = e.ref(""), q = (f) => ((r(f) === "publishRun" ? U.value : B[f]) || "").trim() || b.value.trim() || v.value.trim();
    async function Z() {
      if (!n.value) return;
      if (!s.test(y.value)) {
        p(t.t("只支持 mp4 / mov / m4v / webm 视频"), !0);
        return;
      }
      _.value = "start", i.ctl.start(), h.value = y.value, L.value = [], F.value = [];
      let f = null;
      const N = [], k = [];
      try {
        f = await T("publish.record", { title: v.value, caption: b.value, mediaPath: y.value, platforms: g.value.map((O) => ({ id: O })) });
        const S = g.value.filter((O) => r(O) === "publishRun"), Ve = g.value.filter((O) => r(O) === "meta" || r(O) === "youtube");
        if (F.value = g.value.filter((O) => r(O) === "manual"), S.length)
          try {
            const O = window.electronAPI?.publishRuns;
            if (!O?.start) throw new Error(t.t("当前版本未开放国内平台发布"));
            const G = await O.start({
              kind: "video",
              ownerPath: de,
              input: { videoPath: y.value, projectName: v.value.trim(), caption: q(S[0]), topics: {}, platforms: S }
            });
            I.value = String(G?.id || "");
            for (const W of S) await T("publish.update", { id: f.id, platform: W, state: "prepared", note: t.t("在下方发布预览里确认") });
            N.push(t.t("国内平台已进入下方「发布预览」：没登录的平台会先打开登录页，确认无误后由你点「确认发布」。"));
          } catch (O) {
            const G = w(O);
            for (const W of S) await T("publish.update", { id: f.id, platform: W, state: "failed", note: G });
            k.push(`${S.map((W) => D(W)).join(" / ")}：${G}`);
          }
        for (const O of Ve) {
          const G = i.boot.platforms.find(($e) => $e.id === O), W = e.reactive({
            platformId: O,
            platform: D(O),
            icon: "ri-send-plane-line",
            color: G.color,
            file: M(y.value),
            filePath: y.value,
            steps: Y.overseasPublishStepsFor(O),
            state: "pending",
            status: "",
            detail: ""
          });
          L.value = [...L.value, W], await Y.runOverseasPublish(W, {
            platform: O,
            videoPath: y.value,
            title: v.value.trim(),
            caption: q(O),
            // 固定停在人工闸门：工作台从不替人点最后的「发布」
            autoPublish: !1,
            contextBrief: b.value.trim() || v.value.trim()
          });
          const ce = W.state === "done";
          await T("publish.update", { id: f.id, platform: O, state: ce ? "handback" : "failed", note: W.detail }), ce || k.push(`${D(O)}：${W.detail}`);
        }
        for (const O of F.value) await T("publish.update", { id: f.id, platform: O, state: "manual", note: t.t("打开上传页由人发布") });
        if (F.value.length && (await ne(q(F.value[0])), N.push(t.t("其余平台见下方列表：点「打开上传页」，选择视频、粘贴文案后由你发布。"))), E("changed"), k.length) {
          const O = t.t("有平台没准备好：{p0}", { p0: k.join("；") });
          p([O, ...N].join(" "), !0), i.ctl.fail(O);
        } else
          p(N.join(" ") || t.t("已准备好")), i.ctl.done(t.t("已准备 {n} 个平台，等你确认发布", { n: g.value.length }));
        C.value = !1;
      } catch (S) {
        p(w(S), !0), i.ctl.fail(S), E("changed");
      } finally {
        _.value = "";
      }
    }
    async function x(f) {
      const N = await ne(q(f));
      p(N ? t.t("{p0} 的文案已复制", { p0: D(f) }) : t.t("复制失败，请手动复制"), !N);
    }
    async function Ne(f) {
      const N = i.boot.platforms.find((k) => k.id === f);
      if (N) {
        await x(f);
        try {
          await X(N.browser, N.id, N.urls.upload);
        } catch (k) {
          p(w(k), !0);
        }
      }
    }
    return (f, N) => (e.openBlock(), e.createElementBlock("div", To, [
      e.createElementVNode("p", Ao, [
        N[7] || (N[7] = e.createElementVNode(
          "i",
          { class: "ri-hand-heart-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(f.$t("一条视频发到多个平台：能自动的平台由工作台上传视频、填好文案，最后的「发布」一律由你在平台页面上点；其余平台打开上传页、复制好文案，由你上传发布。内容由你负责审核。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("div", Lo, [
        e.createElementVNode("label", Oo, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(f.$t("视频文件")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "div",
            {
              class: e.normalizeClass(["ch-drop", { over: $.value }]),
              onDragover: N[0] || (N[0] = e.withModifiers((k) => $.value = !0, ["prevent"])),
              onDragleave: N[1] || (N[1] = (k) => $.value = !1),
              onDrop: e.withModifiers(l, ["prevent"])
            },
            [
              N[8] || (N[8] = e.createElementVNode(
                "i",
                { class: "ri-movie-2-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("strong", {
                class: "ellipsis",
                title: y.value
              }, e.toDisplayString(y.value ? M(y.value) : f.$t("拖入视频，或点右边选择")), 9, Io),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ch-btn sm",
                  "data-test": "ch-pub-pick",
                  onClick: V
                },
                e.toDisplayString(f.$t("选择视频")),
                1
                /* TEXT */
              )
            ],
            34
            /* CLASS, NEED_HYDRATION */
          )
        ]),
        e.createElementVNode("label", Po, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(f.$t("标题")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": N[2] || (N[2] = (k) => v.value = k),
            class: "ch-in",
            maxlength: "80",
            placeholder: f.$t("这条内容的标题"),
            "data-test": "ch-pub-title"
          }, null, 8, Ro), [
            [e.vModelText, v.value]
          ])
        ]),
        e.createElementVNode("label", Fo, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(f.$t("正文 / 说明")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": N[3] || (N[3] = (k) => b.value = k),
            class: "ch-in",
            rows: "3",
            placeholder: f.$t("发布正文；也作为 AI 改写各平台文案的依据"),
            "data-test": "ch-pub-caption"
          }, null, 8, Ko), [
            [e.vModelText, b.value]
          ])
        ])
      ]),
      e.createElementVNode(
        "h4",
        Mo,
        e.toDisplayString(f.$t("发布到")),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", Uo, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(o.boot.platforms, (k) => (e.openBlock(), e.createElementBlock("label", {
            key: k.id,
            class: e.normalizeClass(["ch-pubopt", { on: g.value.includes(k.id) }]),
            "data-platform": k.id
          }, [
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": N[4] || (N[4] = (S) => g.value = S),
              type: "checkbox",
              value: k.id
            }, null, 8, zo), [
              [e.vModelCheckbox, g.value]
            ]),
            e.createElementVNode(
              "span",
              {
                class: "ch-mark sm",
                style: e.normalizeStyle({ background: k.color })
              },
              e.toDisplayString(k.mark),
              5
              /* TEXT, STYLE */
            ),
            e.createElementVNode("span", qo, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(e.unref(D)(k.id)),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(e.unref(ke)(k.publish)),
                1
                /* TEXT */
              )
            ]),
            o.boot.accounts[k.id]?.status !== "logged_in" ? (e.openBlock(), e.createElementBlock(
              "em",
              Ho,
              e.toDisplayString(f.$t("未登录")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ], 10, Wo))),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      e.createElementVNode("div", jo, [
        e.createElementVNode("button", {
          type: "button",
          class: "ch-btn",
          disabled: !v.value.trim() || !g.value.length || _.value !== "",
          "data-test": "ch-pub-ai",
          onClick: u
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
            e.toDisplayString(f.$t("AI 按平台改写文案")),
            1
            /* TEXT */
          )
        ], 8, Yo),
        e.createElementVNode(
          "span",
          Go,
          e.toDisplayString(f.$t("可选：按各平台习惯改写，改完你可以再逐条修改。")),
          1
          /* TEXT */
        )
      ]),
      g.value.length ? (e.openBlock(), e.createElementBlock("div", Jo, [
        e.createCommentVNode(" 国内四平台走同一条发布任务，只能共用一条正文（发布预览里还可以再改） "),
        c.value.length ? (e.openBlock(), e.createElementBlock("label", Xo, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(f.$t("国内平台共用正文：{p0}", { p0: c.value.map((k) => e.unref(D)(k)).join(" / ") })),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": N[5] || (N[5] = (k) => U.value = k),
            class: "ch-in",
            rows: "2",
            placeholder: b.value,
            "data-test": "ch-pub-cap-cn"
          }, null, 8, Qo), [
            [e.vModelText, U.value]
          ])
        ])) : e.createCommentVNode("v-if", !0),
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(R.value, (k) => (e.openBlock(), e.createElementBlock("label", {
            key: k,
            class: "ch-field"
          }, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(e.unref(D)(k)),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("textarea", {
              "onUpdate:modelValue": (S) => B[k] = S,
              class: "ch-in",
              rows: "2",
              placeholder: b.value,
              "data-test": `ch-pub-cap-${k}`
            }, null, 8, Zo), [
              [e.vModelText, B[k]]
            ])
          ]))),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("label", xo, [
        e.withDirectives(e.createElementVNode(
          "input",
          {
            "onUpdate:modelValue": N[6] || (N[6] = (k) => C.value = k),
            type: "checkbox",
            "data-test": "ch-pub-confirm"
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
          e.toDisplayString(f.$t("我已核对视频与文案，最后的「发布」由我本人在平台上确认")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("div", en, [
        e.createElementVNode("button", {
          type: "button",
          class: "ch-btn pri",
          disabled: !n.value,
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
            e.toDisplayString(f.$t("开始准备发布")),
            1
            /* TEXT */
          )
        ], 8, tn),
        y.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "span",
          on,
          e.toDisplayString(f.$t("先选择视频文件")),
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
      e.createVNode(Co, {
        "owner-path": e.unref(de),
        "focus-id": I.value
      }, null, 8, ["owner-path", "focus-id"]),
      e.createCommentVNode(" Meta / YouTube：放好视频与文案，停在人工闸门 "),
      L.value.length ? (e.openBlock(), e.createElementBlock("ul", nn, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(L.value, (k) => (e.openBlock(), e.createElementBlock(
            "li",
            {
              key: k.platformId,
              class: e.normalizeClass(`is-${k.state}`)
            },
            [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(k.platform),
                1
                /* TEXT */
              ),
              e.createElementVNode("span", ln, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(K(k), (S) => (e.openBlock(), e.createElementBlock(
                    "em",
                    {
                      key: S.key,
                      class: e.normalizeClass(S.state)
                    },
                    e.toDisplayString(S.label),
                    3
                    /* TEXT, CLASS */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                k.state === "done" ? (e.openBlock(), e.createElementBlock(
                  "em",
                  an,
                  e.toDisplayString(f.$t("视频已放入，文案与「发布」请在平台上由你完成")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              k.state === "done" ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ch-btn xs",
                onClick: (S) => x(k.platformId)
              }, [
                N[9] || (N[9] = e.createElementVNode(
                  "i",
                  { class: "ri-clipboard-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(f.$t("复制文案")),
                  1
                  /* TEXT */
                )
              ], 8, sn)) : e.createCommentVNode("v-if", !0),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(k.detail),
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
      F.value.length ? (e.openBlock(), e.createElementBlock("ul", rn, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(F.value, (k) => (e.openBlock(), e.createElementBlock("li", { key: k }, [
            e.createElementVNode(
              "strong",
              null,
              e.toDisplayString(e.unref(D)(k)),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ch-btn sm",
              onClick: (S) => x(k)
            }, [
              N[10] || (N[10] = e.createElementVNode(
                "i",
                { class: "ri-clipboard-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(f.$t("复制文案")),
                1
                /* TEXT */
              )
            ], 8, cn),
            e.createElementVNode("button", {
              type: "button",
              class: "ch-btn sm pri",
              "data-test": `ch-pub-open-${k}`,
              onClick: (S) => Ne(k)
            }, [
              N[11] || (N[11] = e.createElementVNode(
                "i",
                { class: "ri-upload-cloud-2-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(f.$t("打开上传页")),
                1
                /* TEXT */
              )
            ], 8, dn),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(f.$t("在打开的上传页里选择视频文件（{p0}），粘贴文案，由你点发布。", { p0: M(h.value) })),
              1
              /* TEXT */
            )
          ]))),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : e.createCommentVNode("v-if", !0),
      o.boot.publishes.length ? (e.openBlock(), e.createElementBlock("section", un, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(f.$t("最近的发布记录（本机）")),
          1
          /* TEXT */
        ),
        e.createElementVNode("ul", mn, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(o.boot.publishes.slice(0, 6), (k) => (e.openBlock(), e.createElementBlock("li", {
              key: k.id
            }, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(k.title || M(k.mediaPath)),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(e.unref(H)(k.at)),
                1
                /* TEXT */
              ),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(k.platforms, (S) => (e.openBlock(), e.createElementBlock(
                  "span",
                  {
                    key: S.id,
                    class: e.normalizeClass(["ch-chip", S.state])
                  },
                  e.toDisplayString(e.unref(D)(S.id)) + " · " + e.toDisplayString(a(S.state)),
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
async function Ee(o, d, i, E, y = Q) {
  if (J.value) return { ran: !1, ok: !1, message: t.t("上一条监控还在读取，等它结束再试") };
  const h = o.monitors.find((b) => b.id === d);
  if (!h) return { ran: !1, ok: !1, message: t.t("找不到这条监控") };
  let v;
  try {
    v = await T("monitor.begin", { id: d, trigger: i });
  } catch (b) {
    return { ran: !1, ok: !1, message: w(b) };
  }
  J.value = d, E?.start();
  try {
    let b;
    try {
      b = await y({ browser: v.browser, contextId: j(h.platform, "watch"), url: v.url, scrolls: 1 });
    } catch (C) {
      throw await T("monitor.fail", { id: d, error: w(C) }), C;
    }
    const g = await T("monitor.ingest", { id: d, page: b });
    if (g.paused)
      return E?.fail(g.paused), { ran: !0, ok: !1, message: g.paused };
    const B = g.target.runs[g.target.runs.length - 1];
    return E?.done(t.t("最近一次监控：{p0}", { p0: h.query })), { ran: !0, ok: !0, message: t.t("{p0}：认出 {n} 条，新出现 {k} 条", { p0: h.query, n: B?.count || 0, k: B?.newCount || 0 }) };
  } catch (b) {
    return E?.fail(b), { ran: !0, ok: !1, message: w(b) };
  } finally {
    J.value = "";
  }
}
const hn = {
  class: "ch-section",
  "data-test": "ch-monitor"
}, fn = { class: "ch-note" }, kn = { class: "ch-form inline" }, gn = { class: "ch-field" }, vn = ["value"], yn = { class: "ch-field" }, bn = { value: "keyword" }, En = { value: "profile" }, Nn = { class: "ch-field grow" }, Vn = ["placeholder"], $n = { class: "ch-field" }, wn = { value: 0 }, Sn = { value: 6 }, _n = { value: 12 }, Dn = { value: 24 }, Bn = ["disabled"], Cn = { class: "ch-muted" }, Tn = { class: "ch-monitors" }, An = ["data-monitor"], Ln = ["title"], On = { class: "ch-chip" }, In = ["disabled", "data-test", "onClick"], Pn = ["onClick"], Rn = ["disabled", "onClick"], Fn = {
  key: 0,
  class: "ch-msg bad"
}, Kn = { class: "ch-muted" }, Mn = { class: "ch-items" }, Un = {
  key: 0,
  class: "ch-chip new"
}, Wn = { class: "ellipsis" }, zn = { key: 1 }, qn = { key: 2 }, Hn = ["onClick"], jn = {
  key: 1,
  class: "ch-empty"
}, Yn = /* @__PURE__ */ e.defineComponent({
  __name: "MonitorStep",
  props: {
    boot: {},
    ctl: {}
  },
  emits: ["changed"],
  setup(o, { emit: d }) {
    const i = o, E = d, y = e.computed(() => i.boot.platforms.filter((s) => s.monitor.keyword || s.monitor.profile)), h = e.reactive({
      platform: "",
      kind: "keyword",
      query: "",
      intervalHours: 0
    });
    e.watch(y, (s) => {
      s.some((n) => n.id === h.platform) || (h.platform = s[0]?.id || "");
    }, { immediate: !0 });
    const v = e.ref(""), b = e.ref(!1);
    function g(s, n = !1) {
      v.value = s, b.value = n;
    }
    const B = (s) => i.boot.platforms.find((n) => n.id === s), C = (s) => B(s)?.color || "#64748b", _ = (s) => B(s)?.mark || "?", $ = (s) => s.runs[s.runs.length - 1] || null;
    function I(s) {
      return s === 6 ? t.t("每 6 小时") : s === 12 ? t.t("每 12 小时") : s === 24 ? t.t("每天一次") : t.t("只手动");
    }
    async function L() {
      try {
        await T("monitor.save", { ...h, query: h.query.trim() }), h.query = "", E("changed"), g(t.t("已添加。点「立即查看」读一次，之后按频率在工作台打开时自动检查。"));
      } catch (s) {
        g(w(s), !0);
      }
    }
    async function F(s) {
      try {
        await T("monitor.remove", { id: s }), E("changed");
      } catch (n) {
        g(w(n), !0);
      }
    }
    async function A(s) {
      try {
        await T("monitor.resume", { id: s }), E("changed"), g(t.t("已恢复"));
      } catch (n) {
        g(w(n), !0);
      }
    }
    async function P(s) {
      const n = await Ee(i.boot, s, "manual", i.ctl);
      n.ran && E("changed"), g(n.message, !n.ok);
    }
    async function p(s, n) {
      const r = B(s);
      try {
        await X(r?.monitorBrowser || "embedded", s, n, j(s, "watch"));
      } catch (m) {
        g(w(m), !0);
      }
    }
    return (s, n) => (e.openBlock(), e.createElementBlock("div", hn, [
      e.createElementVNode("p", fn, [
        n[4] || (n[4] = e.createElementVNode(
          "i",
          { class: "ri-radar-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(s.$t("低频查看你指定的关键词搜索页或公开主页，只记录页面上正常可见的内容。同一条 {a} 分钟内最多手动查一次，自动检查最短 6 小时一次，全部监控每小时合计不超过 {b} 次；页面出现验证或访问频繁提示会立刻停下并暂停该平台的监控，等你处理后手动恢复。", { a: o.boot.limits.monitorManualGapMin, b: o.boot.limits.monitorHourlyCap })),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("div", kn, [
        e.createElementVNode("label", gn, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(s.$t("平台")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "select",
            {
              "onUpdate:modelValue": n[0] || (n[0] = (r) => h.platform = r),
              class: "ch-in",
              "data-test": "ch-mon-platform"
            },
            [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(y.value, (r) => (e.openBlock(), e.createElementBlock("option", {
                  key: r.id,
                  value: r.id
                }, e.toDisplayString(e.unref(D)(r.id)), 9, vn))),
                128
                /* KEYED_FRAGMENT */
              ))
            ],
            512
            /* NEED_PATCH */
          ), [
            [e.vModelSelect, h.platform]
          ])
        ]),
        e.createElementVNode("label", yn, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(s.$t("类型")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "select",
            {
              "onUpdate:modelValue": n[1] || (n[1] = (r) => h.kind = r),
              class: "ch-in",
              "data-test": "ch-mon-kind"
            },
            [
              e.createElementVNode(
                "option",
                bn,
                e.toDisplayString(s.$t("关键词")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "option",
                En,
                e.toDisplayString(s.$t("公开主页")),
                1
                /* TEXT */
              )
            ],
            512
            /* NEED_PATCH */
          ), [
            [e.vModelSelect, h.kind]
          ])
        ]),
        e.createElementVNode("label", Nn, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(h.kind === "keyword" ? s.$t("关键词") : s.$t("主页地址")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": n[2] || (n[2] = (r) => h.query = r),
            class: "ch-in",
            placeholder: h.kind === "keyword" ? s.$t("例如：露营装备") : s.$t("粘贴该平台的公开主页链接"),
            "data-test": "ch-mon-query"
          }, null, 8, Vn), [
            [e.vModelText, h.query]
          ])
        ]),
        e.createElementVNode("label", $n, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(s.$t("检查频率")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "select",
            {
              "onUpdate:modelValue": n[3] || (n[3] = (r) => h.intervalHours = r),
              class: "ch-in",
              "data-test": "ch-mon-interval"
            },
            [
              e.createElementVNode(
                "option",
                wn,
                e.toDisplayString(s.$t("只手动")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "option",
                Sn,
                e.toDisplayString(s.$t("每 6 小时")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "option",
                _n,
                e.toDisplayString(s.$t("每 12 小时")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "option",
                Dn,
                e.toDisplayString(s.$t("每天一次")),
                1
                /* TEXT */
              )
            ],
            512
            /* NEED_PATCH */
          ), [
            [
              e.vModelSelect,
              h.intervalHours,
              void 0,
              { number: !0 }
            ]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ch-btn pri",
          disabled: !h.query.trim(),
          "data-test": "ch-mon-add",
          onClick: L
        }, [
          n[5] || (n[5] = e.createElementVNode(
            "i",
            { class: "ri-add-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(s.$t("添加监控")),
            1
            /* TEXT */
          )
        ], 8, Bn)
      ]),
      e.createElementVNode(
        "p",
        Cn,
        e.toDisplayString(s.$t("自动检查只在本工作台打开时进行（一次只查一条）。已添加 {n} / {m} 条。", { n: o.boot.monitors.length, m: o.boot.limits.maxMonitors })),
        1
        /* TEXT */
      ),
      v.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 0,
          class: e.normalizeClass(["ch-msg", { bad: b.value }]),
          role: "status"
        },
        e.toDisplayString(v.value),
        3
        /* TEXT, CLASS */
      )) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("ul", Tn, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(o.boot.monitors, (r) => (e.openBlock(), e.createElementBlock("li", {
            key: r.id,
            class: e.normalizeClass({ paused: !!r.pausedReason }),
            "data-monitor": r.id
          }, [
            e.createElementVNode("header", null, [
              e.createElementVNode(
                "span",
                {
                  class: "ch-mark sm",
                  style: e.normalizeStyle({ background: C(r.platform) })
                },
                e.toDisplayString(_(r.platform)),
                5
                /* TEXT, STYLE */
              ),
              e.createElementVNode("strong", {
                class: "ellipsis",
                title: r.query
              }, e.toDisplayString(r.kind === "keyword" ? s.$t("关键词：{q}", { q: r.query }) : s.$t("主页：{q}", { q: r.query })), 9, Ln),
              e.createElementVNode(
                "em",
                On,
                e.toDisplayString(I(r.intervalHours)),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(s.$t("上次：{t}", { t: e.unref(H)(r.lastRunAt) })),
                1
                /* TEXT */
              ),
              n[6] || (n[6] = e.createElementVNode(
                "span",
                { class: "grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("button", {
                type: "button",
                class: "ch-btn sm pri",
                disabled: !!e.unref(J) || !!r.pausedReason,
                "data-test": `ch-mon-run-${r.id}`,
                onClick: (m) => P(r.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(e.unref(J) === r.id ? "ri-loader-4-line spin" : "ri-play-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(s.$t("立即查看")),
                  1
                  /* TEXT */
                )
              ], 8, In),
              r.pausedReason ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ch-btn sm",
                onClick: (m) => A(r.id)
              }, e.toDisplayString(s.$t("恢复")), 9, Pn)) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("button", {
                type: "button",
                class: "ch-btn sm ghost",
                disabled: e.unref(J) === r.id,
                onClick: (m) => F(r.id)
              }, e.toDisplayString(s.$t("删除")), 9, Rn)
            ]),
            r.pausedReason ? (e.openBlock(), e.createElementBlock(
              "p",
              Fn,
              e.toDisplayString(s.$t("已暂停：{p0}", { p0: r.pausedReason })),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0),
            $(r) ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createElementVNode(
                  "p",
                  Kn,
                  e.toDisplayString(s.$t("最近一次：{t} · 认出 {n} 条，新出现 {k} 条", { t: e.unref(H)($(r).at), n: $(r).count, k: $(r).newCount })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("ol", Mn, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList($(r).items.slice(0, 12), (m) => (e.openBlock(), e.createElementBlock("li", {
                      key: m.key
                    }, [
                      m.isNew ? (e.openBlock(), e.createElementBlock(
                        "em",
                        Un,
                        e.toDisplayString(s.$t("新")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode(
                        "span",
                        Wn,
                        e.toDisplayString(m.title),
                        1
                        /* TEXT */
                      ),
                      m.author ? (e.openBlock(), e.createElementBlock(
                        "small",
                        zn,
                        "· " + e.toDisplayString(m.author),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      m.metric ? (e.openBlock(), e.createElementBlock(
                        "small",
                        qn,
                        "· " + e.toDisplayString(m.metric),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      m.url ? (e.openBlock(), e.createElementBlock("button", {
                        key: 3,
                        type: "button",
                        class: "ch-btn xs ghost",
                        onClick: (K) => p(r.platform, m.url)
                      }, e.toDisplayString(s.$t("打开")), 9, Hn)) : e.createCommentVNode("v-if", !0)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.createCommentVNode("v-if", !0)
          ], 10, An))),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      o.boot.monitors.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
        "p",
        jn,
        e.toDisplayString(s.$t("还没有监控。")),
        1
        /* TEXT */
      ))
    ]));
  }
}), Gn = {
  class: "ch-wb",
  "data-test": "creator-hub"
}, Jn = { class: "workbench-header" }, Xn = { class: "heading" }, Qn = { class: "eyebrow" }, Zn = { class: "subtitle" }, xn = { class: "header-actions" }, el = ["disabled"], tl = ["aria-label"], ol = {
  key: 0,
  class: "ch-msg bad",
  role: "alert"
}, nl = { class: "ch-audit" }, ll = {
  key: 0,
  class: "ch-list"
}, al = {
  key: 0,
  class: "ch-chip"
}, sl = { class: "ellipsis" }, rl = /* @__PURE__ */ e.defineComponent({
  __name: "CreatorHubWorkbenchView",
  setup(o) {
    const d = [
      { key: "accounts", title: t.t("账号矩阵"), hint: t.t("在浏览器里登录你自己的各平台账号，按页面检测登录态") },
      { key: "works", title: t.t("作品与数据"), hint: t.t("读本账号作品列表与数据，数字逐个回页面原文核对；可保存本账号作品") },
      { key: "comments", title: t.t("评论回复"), hint: t.t("读本账号作品的评论 → AI 起草 → 你逐条确认后亲自发出") },
      { key: "publish", title: t.t("多平台发布"), hint: t.t("一条视频准备到多个平台，最后的「发布」由你在平台上点") },
      { key: "monitor", title: t.t("关键词 / 主页监控"), hint: t.t("低频查看指定关键词与公开主页，记录新出现的内容；遇到验证即停") }
    ], i = le.useSteps(d), E = {
      accounts: { kind: "scan", estimateSec: 20 },
      works: { kind: "llm", estimateSec: 90 },
      comments: { kind: "llm", estimateSec: 90 },
      publish: { kind: "publish", estimateSec: 300 },
      monitor: { kind: "llm", estimateSec: 90 }
    };
    function y(p) {
      return {
        start: () => i.set(p, { state: "running", error: void 0, startedAt: Date.now(), progressAt: Date.now(), finishedAt: void 0, ...E[p] }),
        done: (s) => i.set(p, { state: "done", error: void 0, finishedAt: Date.now(), ...s ? { summary: s } : {} }),
        fail: (s) => i.set(p, { state: "failed", error: w(s), finishedAt: Date.now() }),
        idle: () => i.set(p, { state: "todo", error: void 0, finishedAt: void 0 })
      };
    }
    const h = {
      accounts: y("accounts"),
      works: y("works"),
      comments: y("comments"),
      publish: y("publish"),
      monitor: y("monitor")
    }, v = e.ref(null), b = e.ref(!1), g = e.ref(""), B = e.ref(!1);
    let C = !0;
    function _(p) {
      const s = (a, V, l) => {
        const u = i.runtime[a];
        u.state === "running" || u.state === "failed" || (V ? i.set(a, { state: "done", summary: l }) : u.state === "done" && i.set(a, { state: "todo", summary: void 0 }));
      }, n = p.platforms.filter((a) => p.accounts[a.id]?.status === "logged_in").length;
      s("accounts", n > 0, t.t("已登录 {n} 个平台", { n }));
      const r = Object.values(p.works);
      s("works", r.length > 0, t.t("已读取 {n} 个平台、{m} 条作品", { n: r.length, m: r.reduce((a, V) => a + V.items.length, 0) }));
      const m = p.comments.filter((a) => a.status === "new" || a.status === "drafted" || a.status === "approved").length, K = p.comments.filter((a) => a.status === "sent").length;
      s("comments", p.comments.length > 0, t.t("待处理 {n} 条 · 已发出 {m} 条", { n: m, m: K })), s("publish", p.publishes.length > 0, t.t("发布记录 {n} 条", { n: p.publishes.length }));
      const M = p.monitors.filter((a) => a.runs.length > 0).length;
      s("monitor", M > 0, t.t("{n} 条监控，{m} 条已有记录", { n: p.monitors.length, m: M })), C && (C = !1, i.currentKey.value = n > 0 ? r.length ? "comments" : "works" : "accounts");
    }
    async function $() {
      b.value = !0;
      try {
        const p = await T("boot");
        v.value = p, g.value = "", _(p);
      } catch (p) {
        g.value = t.t("加载失败：{p0}", { p0: w(p) });
      } finally {
        b.value = !1;
      }
    }
    function I(p) {
      return {
        "login.check": t.t("检测登录态"),
        "login.confirm": t.t("确认登录态"),
        "works.read": t.t("读取作品"),
        "works.export": t.t("导出作品数据"),
        "comments.read": t.t("读取评论"),
        "comments.draft": t.t("AI 起草回复"),
        "comment.approved": t.t("确认回复"),
        "comment.sent": t.t("回复已发出"),
        "comment.skipped": t.t("跳过评论"),
        "monitor.save": t.t("保存监控"),
        "monitor.remove": t.t("删除监控"),
        "monitor.run": t.t("监控查看"),
        "monitor.pause": t.t("监控暂停"),
        "monitor.resume": t.t("监控恢复"),
        "publish.start": t.t("准备发布"),
        "publish.update": t.t("发布进度"),
        "risk.stop": t.t("遇到平台验证，已停止"),
        download: t.t("下载作品")
      }[p] || p;
    }
    let L = null, F = null, A = !0;
    async function P() {
      if (!(!A || !v.value))
        try {
          const p = await T("monitor.due");
          if (!p[0] || !A) return;
          (await Ee(v.value, p[0], "schedule", h.monitor)).ran && await $();
        } catch {
        }
    }
    return e.onMounted(() => {
      $(), L = setInterval(() => {
        P();
      }, 5 * 6e4), F = setTimeout(() => {
        P();
      }, 2e4);
    }), e.onBeforeUnmount(() => {
      A = !1, L && clearInterval(L), F && clearTimeout(F);
    }), (p, s) => (e.openBlock(), e.createElementBlock("div", Gn, [
      e.createElementVNode("header", Jn, [
        e.createElementVNode("div", Xn, [
          e.createVNode(we),
          s[2] || (s[2] = e.createElementVNode(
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
              Qn,
              e.toDisplayString(p.$t("行业工作台")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "h1",
              null,
              e.toDisplayString(p.$t("多平台内容运营工作台")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              Zn,
              e.toDisplayString(p.$t("抖音、小红书、快手、视频号、B 站、TikTok、YouTube 等 11 个平台的账号、作品数据、评论回复、多平台发布与低频监控放在一个工作台：你本人登录、你本人发布，数据只存在这台电脑上。")),
              1
              /* TEXT */
            )
          ])
        ]),
        e.createElementVNode("div", xn, [
          e.createElementVNode("button", {
            type: "button",
            class: "ch-btn",
            disabled: b.value,
            onClick: $
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(b.value ? "ri-loader-4-line spin" : "ri-refresh-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(p.$t("刷新")),
              1
              /* TEXT */
            )
          ], 8, el)
        ])
      ]),
      e.createElementVNode("section", {
        class: "ch-rules",
        "aria-label": p.$t("使用边界")
      }, [
        e.createElementVNode("span", null, [
          s[3] || (s[3] = e.createElementVNode(
            "i",
            { class: "ri-user-follow-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(p.$t("只用你本人登录的账号")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("span", null, [
          s[4] || (s[4] = e.createElementVNode(
            "i",
            { class: "ri-hand-coin-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(p.$t("评论与发布由你确认、由你点发出")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("span", null, [
          s[5] || (s[5] = e.createElementVNode(
            "i",
            { class: "ri-timer-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(p.$t("低频查看，遇到验证 / 限频立即停")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("span", null, [
          s[6] || (s[6] = e.createElementVNode(
            "i",
            { class: "ri-download-cloud-2-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(p.$t("只下载本账号作品")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("span", null, [
          s[7] || (s[7] = e.createElementVNode(
            "i",
            { class: "ri-hard-drive-2-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(p.$t("数据只存本机，不上传")),
            1
            /* TEXT */
          )
        ])
      ], 8, tl),
      g.value ? (e.openBlock(), e.createElementBlock(
        "p",
        ol,
        e.toDisplayString(g.value),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0),
      e.createVNode(Se, {
        title: p.$t("多平台内容运营"),
        metas: d,
        runtime: e.unref(i).runtime,
        "current-key": e.unref(i).currentKey.value,
        onJump: s[0] || (s[0] = (n) => e.unref(i).currentKey.value = n)
      }, null, 8, ["title", "runtime", "current-key"]),
      v.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(d, (n, r) => e.createVNode(_e, {
              key: n.key,
              "step-key": n.key,
              index: r,
              title: n.title,
              hint: n.hint,
              runtime: e.unref(i).runtime[n.key],
              "is-current": e.unref(i).currentKey.value === n.key
            }, {
              default: e.withCtx(() => [
                n.key === "accounts" ? (e.openBlock(), e.createBlock(it, {
                  key: 0,
                  boot: v.value,
                  ctl: h.accounts,
                  onChanged: $
                }, null, 8, ["boot", "ctl"])) : n.key === "works" ? (e.openBlock(), e.createBlock(Yt, {
                  key: 1,
                  boot: v.value,
                  ctl: h.works,
                  onChanged: $
                }, null, 8, ["boot", "ctl"])) : n.key === "comments" ? (e.openBlock(), e.createBlock(Bo, {
                  key: 2,
                  boot: v.value,
                  ctl: h.comments,
                  onChanged: $
                }, null, 8, ["boot", "ctl"])) : n.key === "publish" ? (e.openBlock(), e.createBlock(pn, {
                  key: 3,
                  boot: v.value,
                  ctl: h.publish,
                  onChanged: $
                }, null, 8, ["boot", "ctl"])) : n.key === "monitor" ? (e.openBlock(), e.createBlock(Yn, {
                  key: 4,
                  boot: v.value,
                  ctl: h.monitor,
                  onChanged: $
                }, null, 8, ["boot", "ctl"])) : e.createCommentVNode("v-if", !0)
              ]),
              _: 2
              /* DYNAMIC */
            }, 1032, ["step-key", "index", "title", "hint", "runtime", "is-current"])),
            64
            /* STABLE_FRAGMENT */
          )),
          e.createElementVNode("section", nl, [
            e.createElementVNode("button", {
              type: "button",
              class: "ch-btn sm ghost",
              onClick: s[1] || (s[1] = (n) => B.value = !B.value)
            }, [
              s[8] || (s[8] = e.createElementVNode(
                "i",
                { class: "ri-history-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(B.value ? p.$t("收起操作记录") : p.$t("操作记录（{n}）", { n: v.value.audit.length })),
                1
                /* TEXT */
              )
            ]),
            B.value ? (e.openBlock(), e.createElementBlock("ul", ll, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(v.value.audit.slice(0, 60), (n, r) => (e.openBlock(), e.createElementBlock("li", { key: r }, [
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(e.unref(H)(n.at)),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(I(n.kind)),
                    1
                    /* TEXT */
                  ),
                  n.platform ? (e.openBlock(), e.createElementBlock(
                    "span",
                    al,
                    e.toDisplayString(e.unref(D)(n.platform)),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode(
                    "span",
                    sl,
                    e.toDisplayString(n.detail),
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
  rl as default
};
