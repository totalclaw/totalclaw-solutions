const e = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue"];
if (!e) throw new Error("宿主模块未就绪：npm:vue");
e.default;
const t = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/i18n.ts"];
if (!t) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/i18n.ts");
t.default;
const ie = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/stores/notification.ts"];
if (!ie) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/stores/notification.ts");
ie.default;
const Fe = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/PageBackButton.vue"];
if (!Fe) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/PageBackButton.vue");
const Ze = Fe.default, we = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:@totalclaw/ipc-contracts"];
if (!we) throw new Error("宿主模块未就绪：npm:@totalclaw/ipc-contracts");
we.default;
const Ce = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/ipcPlain.ts"];
if (!Ce) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/ipcPlain.ts");
Ce.default;
const u = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts"];
if (!u) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts");
u.default;
async function J(T, L) {
  const _ = window.electronAPI?.workbenches?.financeAgent;
  if (!_?.invoke) throw new Error(t.t("财务智能体接口不可用，请重启应用"));
  return _.invoke(T, Ce.toPlain(L ?? {}));
}
function et(T) {
  const L = window.electronAPI?.workbenches?.financeAgent;
  return L?.onEvent ? L.onEvent(T) : () => {
  };
}
const ee = e.ref(null), me = e.reactive({ options: [], defaultLabel: "", loaded: !1 }), ve = e.reactive({});
async function X() {
  const T = await J("state.get");
  return ee.value = T, T;
}
async function tt() {
  try {
    const T = await J("models.list");
    me.options = T.options, me.defaultLabel = T.defaultLabel;
  } finally {
    me.loaded = !0;
  }
}
function ze() {
  const T = [];
  for (const L of me.options) {
    const _ = L.group || L.provider;
    let D = T.find((i) => i.group === _);
    D || (D = { group: _, options: [] }, T.push(D)), D.options.push(L);
  }
  return T;
}
function ye(T) {
  return T ? me.options.find((L) => L.value === T)?.label || T : me.defaultLabel || t.t("系统默认模型");
}
function Ee() {
  return [
    { key: "voucher", icon: "ri-file-list-3-line", title: t.t("凭证处理"), desc: t.t("票据识别、会计分录、凭证草稿"), when: t.t("把发票、回单变成记账凭证：上传、核对、审核，再导出给财务软件。"), ability: t.t("接收发票、回单图片 / OCR 识别，自动提取金额、税号、往来单位；自动生成会计分录，输出记账凭证草稿；识别普票 / 专票，区分进项销项；自动归类费用（差旅费、办公费）"), output: t.t("凭证草稿、识别校验报告、异常票据标记") },
    { key: "tax", icon: "ri-government-line", title: t.t("算税"), desc: t.t("税额计算、账税核对、申报草稿"), when: t.t("算出这一期要交多少税，得到申报草稿。这一步还不会报给税务局。"), ability: t.t("读取账面数据，自动计算增值税、附加税、企业所得税、个税；核对账税差异；生成申报表草稿；风险预检（税负异常、进项抵扣异常预警）；生成申报备注"), output: t.t("申报表草稿、账税差异与风险提示；报给税务局在「申报与缴款」里做") },
    { key: "filing", icon: "ri-upload-cloud-2-line", title: t.t("申报与缴款"), desc: t.t("打开电子税务局、代填申报表、登记回执"), when: t.t("拿算好的草稿去电子税务局申报：你登录，数字员工代填，你核对后亲自提交。"), ability: t.t("电子税务局不对企业开放申报接口，登录须本人扫码或 CA：由你登录后，数字员工在内置浏览器按申报草稿代填各税种申报表，停在「提交」前由你核对并亲自提交；回来登记申报回执与缴款，提示本期申报期限"), output: t.t("代填好的申报表（待你提交）、申报台账、申报回执归档") },
    { key: "expense", icon: "ri-receipt-line", title: t.t("费用报销"), desc: t.t("报销预审、重复票、部门归集"), when: t.t("员工交来报销票据时用：查超标、过期、重复票，再由你决定通过还是驳回。"), ability: t.t("员工上传报销单据，自动校验报销规则（标准、额度、票据有效期）；识别重复发票；判断是否合规，驳回不合规单据；自动归集费用部门"), output: t.t("企业内部报销预审，减少财务人工初审工作量") },
    { key: "reconcile", icon: "ri-scales-3-line", title: t.t("往来对账"), desc: t.t("逐笔比对、对账函、账龄"), when: t.t("和客户、供应商对账时用：逐笔找差异，出对账函；也能看谁欠款逾期。"), ability: t.t("读取应收 / 应付台账，和客户、供应商对账单比对；自动标记差额；生成对账函、催款函；账龄自动分析，逾期款项预警"), output: t.t("差异明细、对账函、催款函、账龄表、逾期预警") },
    { key: "statements", icon: "ri-file-chart-line", title: t.t("财务报表"), desc: t.t("三大报表、勾稽校验、经营分析"), when: t.t("月底出资产负债表、利润表、现金流量表，并检查三张表对不对得上。"), ability: t.t("基于凭证数据，自动生成资产负债表、利润表、现金流量表；报表勾稽关系校验；生成经营简要分析（营收、毛利、费用波动说明）"), output: t.t("三大报表 Excel、勾稽校验结果、经营简要分析") },
    { key: "risk", icon: "ri-shield-check-line", title: t.t("风险巡检"), desc: t.t("全量扫描、风险报告、整改建议"), when: t.t("把票据和账目整体查一遍，找出容易被税务局关注的问题。"), ability: t.t("全量扫描账套，识别风险点：发票连号、大额现金、异常费用、税负偏低、往来长期挂账"), output: t.t("财税风险报告，附带整改建议") },
    { key: "budget", icon: "ri-pie-chart-2-line", title: t.t("预算管控"), desc: t.t("预算消耗、超支预警、差异解读"), when: t.t("公司有预算时用：看各部门花了多少、有没有超。"), ability: t.t("录入预算额度，实时跟踪各部门预算消耗；支出超预算预警；预算执行分析，月度预算差异解读"), output: t.t("预算执行表、超预算预警、月度差异解读") },
    { key: "cost", icon: "ri-tools-line", title: t.t("成本核算"), desc: t.t("料工费归集分摊、单品成本"), when: t.t("生产型企业用：把材料、人工、费用摊到每个产品，算单件成本。"), ability: t.t("归集料工费，自动分摊制造费用；计算单品成本；成本波动分析，识别异常损耗"), output: t.t("制造业适用：成本计算单、分配过程、异常损耗提示") },
    { key: "contract", icon: "ri-file-shield-2-line", title: t.t("合同审核"), desc: t.t("涉税条款、风险条款、印花税"), when: t.t("签合同之前用：查开票、税率、付款条款有没有税务风险。"), ability: t.t("上传采购 / 销售合同，识别涉税条款（开票时间、税率、付款节点）；识别财税风险条款，提示涉税隐患"), output: t.t("涉税条款清单、风险提示与修改建议、印花税测算") },
    { key: "qa", icon: "ri-question-answer-line", title: t.t("财税问答"), desc: t.t("政策库、企业制度、自动答疑"), when: t.t("有财税问题随时问，回答会标出依据。"), ability: t.t("内置税法、会计准则库；员工 / 客户提问财税问题（开票、个税、小规模优惠），自动答疑；可对接企业内部财务制度"), output: t.t("带依据的回答，记住同一账套的问答上下文") }
  ];
}
function lt() {
  return [
    { key: "monthly", title: t.t("每月必做"), modules: ["voucher", "tax", "filing", "statements", "risk"] },
    { key: "dealing", title: t.t("费用与往来"), modules: ["expense", "reconcile", "budget"] },
    { key: "more", title: t.t("按需使用"), modules: ["contract", "cost", "qa"] }
  ];
}
function Ae(T) {
  return (T || "").split(/[\\/]/).pop() || "";
}
function ke(T, L, _, D = []) {
  return T.find((i) => !D.includes(i.key) && L[i.key].state !== "done")?.key || _;
}
function Ie(T) {
  return { all: t.t("全部功能"), micro: t.t("小微企业基础包"), agency: t.t("代账公司专业包"), manufacturing: t.t("制造企业高级包") }[T];
}
function he(T) {
  return T === "all" ? Ee().map((L) => L.key) : we.FA_PACKAGE_MODULES[T];
}
async function Re(T, L = !0) {
  const _ = await J("files.pick", { kind: T, multi: L });
  return Array.isArray(_) ? _ : [];
}
function de(T, L = !1) {
  return J("path.open", { path: T, reveal: L });
}
function be() {
  const T = /* @__PURE__ */ new Date();
  return `${Be()}-${String(T.getDate()).padStart(2, "0")}`;
}
function Be() {
  const T = /* @__PURE__ */ new Date();
  return `${T.getFullYear()}-${String(T.getMonth() + 1).padStart(2, "0")}`;
}
function De() {
  const T = /* @__PURE__ */ new Date();
  return T.setDate(1), T.setMonth(T.getMonth() - 1), `${T.getFullYear()}-${String(T.getMonth() + 1).padStart(2, "0")}`;
}
function Ve(T) {
  return { high: t.t("高"), warn: t.t("中"), info: t.t("低"), error: t.t("错误"), ok: t.t("通过") }[T] || T;
}
function ge(T) {
  return T === "high" || T === "error" ? "bad" : T === "warn" ? "warn" : T === "ok" ? "ok" : "";
}
const nt = /\.(pdf|ofd|xml|jpe?g|png|heic|webp)$/i, ot = /\.(xlsx|xls|csv)$/i, at = /\.(pdf|docx?|txt|jpe?g|png)$/i, st = /\.(pdf|docx?|txt|md|xlsx)$/i, it = { class: "fa-drop__text" }, rt = ["disabled"], dt = /* @__PURE__ */ e.defineComponent({
  __name: "FileDrop",
  props: {
    label: {},
    hint: { default: "" },
    kind: {},
    multi: { type: Boolean, default: !0 },
    disabled: { type: Boolean, default: !1 },
    compact: { type: Boolean, default: !1 }
  },
  emits: ["picked"],
  setup(T, { emit: L }) {
    const _ = T, D = L, i = e.ref(!1), w = e.computed(() => ({ invoice: "ri-bill-line", excel: "ri-file-excel-2-line", contract: "ri-file-text-line", policy: "ri-book-2-line" })[_.kind]), g = e.computed(() => ({ invoice: nt, excel: ot, contract: at, policy: st })[_.kind]);
    async function F() {
      const V = await Re(_.kind, _.multi);
      V.length && D("picked", _.multi ? V : V.slice(0, 1));
    }
    function A(V) {
      if (i.value = !1, _.disabled) return;
      const o = u.droppedPaths(V, g.value);
      o.length && D("picked", _.multi ? o : o.slice(0, 1));
    }
    return (V, o) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        class: e.normalizeClass(["fa-drop", { over: i.value, disabled: T.disabled, compact: T.compact }]),
        role: "button",
        tabindex: "0",
        onClick: o[0] || (o[0] = (O) => !T.disabled && F()),
        onKeydown: o[1] || (o[1] = e.withKeys(e.withModifiers((O) => !T.disabled && F(), ["prevent"]), ["enter"])),
        onDragover: o[2] || (o[2] = e.withModifiers((O) => !T.disabled && (i.value = !0), ["prevent"])),
        onDragleave: o[3] || (o[3] = e.withModifiers((O) => i.value = !1, ["prevent"])),
        onDrop: e.withModifiers(A, ["prevent"])
      },
      [
        e.createElementVNode(
          "i",
          {
            class: e.normalizeClass(w.value)
          },
          null,
          2
          /* CLASS */
        ),
        e.createElementVNode("div", it, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(T.label),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(T.hint || (T.multi ? V.$t("把文件拖到这里，或点击选择（可多选）") : V.$t("把文件拖到这里，或点击选择"))),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn ghost sm",
          disabled: T.disabled,
          onClick: e.withModifiers(F, ["stop"])
        }, [
          o[4] || (o[4] = e.createElementVNode(
            "i",
            { class: "ri-folder-open-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(V.$t("选择文件")),
            1
            /* TEXT */
          )
        ], 8, rt)
      ],
      34
      /* CLASS, NEED_HYDRATION */
    ));
  }
}), se = (T, L) => {
  const _ = T.__vccOpts || T;
  for (const [D, i] of L)
    _[D] = i;
  return _;
}, re = /* @__PURE__ */ se(dt, [["__scopeId", "data-v-bf5cf0f2"]]), ct = ["open"], ut = { class: "ss-muted" }, mt = { class: "fa-data__grid" }, pt = { class: "fa-data__item" }, vt = { class: "fa-data__head" }, yt = {
  key: 0,
  class: "ss-chip ok"
}, Vt = {
  key: 1,
  class: "ss-chip"
}, gt = {
  key: 0,
  class: "ss-muted"
}, Nt = {
  key: 1,
  class: "ss-muted"
}, ht = {
  key: 2,
  class: "ss-muted"
}, Et = { class: "fa-data__item" }, kt = { class: "fa-data__head" }, ft = {
  key: 0,
  class: "ss-chip"
}, $t = { class: "ss-field fa-data__period" }, bt = /* @__PURE__ */ e.defineComponent({
  __name: "DataSourcePanel",
  props: {
    open: { type: Boolean, default: !1 }
  },
  setup(T) {
    const L = e.computed(() => ee.value?.data.journal || null), _ = e.computed(() => ee.value?.data.balances || []), D = e.computed(() => (ee.value?.data.vouchers || []).filter((r) => r.status === "reviewed")), i = e.computed(() => new Set((L.value?.rows || []).map((r) => r.date.slice(0, 7)))), w = e.computed(() => D.value.filter((r) => i.value.has(r.period)).length), g = e.computed(() => D.value.length - w.value), F = e.ref(De()), A = e.ref(""), V = e.ref(""), o = e.ref(!0);
    async function O(r) {
      A.value = "journal";
      try {
        const m = await J("data.importJournal", { path: r });
        o.value = m.balanced, V.value = m.balanced ? t.t("导入 {n} 行分录（{a} 至 {b}），借贷合计 {c}，平衡", { n: m.count, a: m.from || "-", b: m.to || "-", c: u.fmtMoney(m.debit) }) : t.t("导入 {n} 行，但借方 {a} ≠ 贷方 {b}：导出的可能不是完整凭证，请检查", { n: m.count, a: u.fmtMoney(m.debit), b: u.fmtMoney(m.credit) }), await X();
      } catch (m) {
        o.value = !1, V.value = u.errorMessage(m);
      } finally {
        A.value = "";
      }
    }
    async function q(r) {
      A.value = "balances";
      try {
        const m = await J("data.importBalances", { path: r, period: F.value });
        o.value = !0, V.value = t.t("{p0} 科目余额表导入 {n} 个科目", { p0: m.period, n: m.count }), await X();
      } catch (m) {
        o.value = !1, V.value = u.errorMessage(m);
      } finally {
        A.value = "";
      }
    }
    async function p(r) {
      if (window.confirm(t.t("清除已导入的数据？")))
        try {
          await J("data.clear", { kind: r }), V.value = "", await X();
        } catch (m) {
          o.value = !1, V.value = u.errorMessage(m);
        }
    }
    return (r, m) => (e.openBlock(), e.createElementBlock("details", {
      class: "fa-data",
      open: T.open || void 0
    }, [
      e.createElementVNode("summary", null, [
        e.createElementVNode(
          "strong",
          null,
          e.toDisplayString(r.$t("导入财务软件数据")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "span",
          {
            class: e.normalizeClass(["ss-chip", L.value ? "ok" : ""])
          },
          e.toDisplayString(L.value ? r.$t("序时账 {n} 行", { n: L.value.rows.length }) : r.$t("序时账未导入")),
          3
          /* TEXT, CLASS */
        ),
        e.createElementVNode(
          "span",
          {
            class: e.normalizeClass(["ss-chip", _.value.length ? "ok" : ""])
          },
          e.toDisplayString(_.value.length ? r.$t("余额表 {p0}", { p0: _.value.map((C) => C.period).slice(0, 3).join(" / ") }) : r.$t("余额表未导入")),
          3
          /* TEXT, CLASS */
        )
      ]),
      e.createElementVNode(
        "p",
        ut,
        e.toDisplayString(r.$t("从财务软件导出这两张表再选进来。只读取，不改你的正式账套；导入一次，各功能共用。")),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", mt, [
        e.createElementVNode("div", pt, [
          e.createElementVNode("div", vt, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(r.$t("序时账（凭证明细）")),
              1
              /* TEXT */
            ),
            L.value ? (e.openBlock(), e.createElementBlock(
              "span",
              yt,
              e.toDisplayString(r.$t("{n} 行", { n: L.value.rows.length })),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock(
              "span",
              Vt,
              e.toDisplayString(r.$t("未导入")),
              1
              /* TEXT */
            ))
          ]),
          L.value ? (e.openBlock(), e.createElementBlock(
            "p",
            gt,
            e.toDisplayString(r.$t("{p0}，{p1} 导入", { p0: L.value.fileName, p1: e.unref(u.fmtDateTime)(L.value.importedAt) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          g.value ? (e.openBlock(), e.createElementBlock(
            "p",
            Nt,
            e.toDisplayString(r.$t("另有 {n} 张在这里审核过的凭证一并计入", { n: g.value })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          w.value ? (e.openBlock(), e.createElementBlock(
            "p",
            ht,
            e.toDisplayString(r.$t("{n} 张审核过的凭证所在月份已有序时账，以序时账为准，不重复计算", { n: w.value })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          e.createVNode(re, {
            compact: "",
            kind: "excel",
            multi: !1,
            label: L.value ? r.$t("重新导入序时账") : r.$t("导入序时账"),
            hint: r.$t("需要：日期、科目、借方、贷方；可选：凭证号、摘要、往来单位、部门"),
            disabled: !!A.value,
            onPicked: m[0] || (m[0] = (C) => O(C[0]))
          }, null, 8, ["label", "hint", "disabled"]),
          L.value ? (e.openBlock(), e.createElementBlock(
            "button",
            {
              key: 3,
              type: "button",
              class: "ss-link",
              onClick: m[1] || (m[1] = (C) => p("journal"))
            },
            e.toDisplayString(r.$t("清除")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode("div", Et, [
          e.createElementVNode("div", kt, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(r.$t("科目余额表")),
              1
              /* TEXT */
            ),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(_.value, (C) => (e.openBlock(), e.createElementBlock(
                "span",
                {
                  key: C.period,
                  class: "ss-chip ok"
                },
                e.toDisplayString(C.period),
                1
                /* TEXT */
              ))),
              128
              /* KEYED_FRAGMENT */
            )),
            _.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "span",
              ft,
              e.toDisplayString(r.$t("未导入")),
              1
              /* TEXT */
            ))
          ]),
          e.createElementVNode("label", $t, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(r.$t("所属期间")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": m[2] || (m[2] = (C) => F.value = C),
                type: "month"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelText, F.value]
            ])
          ]),
          e.createVNode(re, {
            compact: "",
            kind: "excel",
            multi: !1,
            label: r.$t("导入科目余额表"),
            hint: r.$t("需要：科目名称、期初借贷、本期借贷、期末借贷"),
            disabled: !!A.value || !F.value,
            onPicked: m[3] || (m[3] = (C) => q(C[0]))
          }, null, 8, ["label", "hint", "disabled"])
        ])
      ]),
      V.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 0,
          class: e.normalizeClass(["ss-note", o.value ? "ok" : "danger"])
        },
        [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(o.value ? "ri-check-line" : "ri-error-warning-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(V.value),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0)
    ], 8, ct));
  }
}), fe = /* @__PURE__ */ se(bt, [["__scopeId", "data-v-be176fc7"]]);
function Dt(T) {
  return `${T.slice(0, 4)}-Q${Math.ceil(Number(T.slice(5, 7)) / 3)}`;
}
function St(T, L) {
  return L ? Dt(T) : T;
}
function _t(T) {
  const L = new Date(T);
  return Number.isNaN(L.getTime()) ? "" : `${L.getFullYear()}-${String(L.getMonth() + 1).padStart(2, "0")}`;
}
function Bt(T, L, _) {
  const D = St(L, _), i = (v, k, R, d = 0, f = 0, c = L) => ({ key: v, state: k, code: R, n: d, total: f, period: c }), w = T.docs.filter((v) => !v.claimId && (!v.date || v.date.startsWith(L))), g = T.vouchers.filter((v) => v.period === L), F = w.filter((v) => v.status === "flagged" && !v.voucherId).length, A = w.filter((v) => v.status !== "flagged" && !v.voucherId).length, V = g.filter((v) => v.status === "draft").length, o = !w.length && !g.length ? i("voucher", "todo", "empty") : F ? i("voucher", "attention", "flagged", F) : A ? i("voucher", "doing", "pending", A) : V ? i("voucher", "doing", "drafts", V) : i("voucher", "done", "reviewed", g.length), O = Number(L.slice(5, 7)) % 3 === 0, q = T.taxRuns.find((v) => v.period === D) || T.taxRuns.find((v) => v.period === L), p = q ? q.findings.filter((v) => v.level === "high").length : 0, r = q ? p ? i("tax", "attention", "findings", p, 0, q.period) : i("tax", "done", "computed", 0, 0, q.period) : _ && !O ? i("tax", "later", "quarterly", 0, 0, D) : i("tax", "todo", "empty", 0, 0, D), m = T.filings.find((v) => v.period === D) || T.filings.find((v) => v.period === L), C = m ? m.items.filter((v) => v.status === "filed" || v.status === "paid").length : 0, b = m ? i("filing", C === m.items.length ? "done" : "doing", "progress", C, m.items.length, m.period) : r.state === "later" ? i("filing", "later", "quarterly", 0, 0, D) : i("filing", "todo", "empty", 0, 0, D), W = T.statements.filter((v) => v.period === L), I = W.some((v) => !v.checks.some((k) => k.level === "error")), H = W.length ? I ? i("statements", "done", "built") : i("statements", "attention", "unbalanced") : i("statements", "todo", "empty"), Y = T.risks.find((v) => _t(v.createdAt) >= L), P = Y ? Y.findings.filter((v) => v.level === "high").length : 0, j = Y ? P ? i("risk", "attention", "high", P) : i("risk", "done", "scanned", Y.findings.length) : i("risk", "todo", "empty");
  return [o, r, b, H, j];
}
function wt(T) {
  return T.find((L) => L.state !== "done" && L.state !== "later") || null;
}
const Ct = {
  class: "ss-module fa-home",
  "data-test": "fa-home"
}, Tt = {
  key: 0,
  class: "ss-panel fa-setup",
  "data-test": "fa-home-setup"
}, Mt = { class: "ss-panel" }, Lt = { class: "fa-home__head" }, Ut = { class: "fa-home__month" }, Pt = {
  key: 0,
  class: "ss-note info fa-home__next"
}, Ft = {
  key: 1,
  class: "ss-note ok"
}, zt = { class: "fa-flow" }, At = ["data-flow"], It = { class: "fa-flow__no" }, Rt = {
  key: 0,
  class: "ri-check-line"
}, xt = {
  key: 1,
  class: "ri-error-warning-line"
}, Ot = { class: "fa-flow__text" }, Kt = ["onClick"], qt = { class: "ss-panel" }, jt = { class: "fa-home__p" }, Wt = {
  key: 1,
  class: "ss-panel"
}, Jt = { class: "fa-extra" }, Yt = ["onClick"], Gt = { class: "fa-home__foot" }, Ht = /* @__PURE__ */ e.defineComponent({
  __name: "HomeTab",
  emits: ["goto", "setup"],
  setup(T) {
    const L = e.ref(De()), _ = e.computed(() => ee.value?.ledgers.find((m) => m.id === ee.value?.activeLedgerId) || null), D = e.computed(() => !_.value?.taxId), i = e.computed(() => _.value?.taxpayerType !== "general"), w = e.computed(() => he(ee.value?.settings.package || "all")), g = Ee(), F = ["voucher", "tax", "filing", "statements", "risk"], A = e.computed(() => ee.value && L.value ? Bt(ee.value.data, L.value, i.value).filter((m) => w.value.includes(m.key)) : []), V = e.computed(() => wt(A.value)), o = e.computed(() => g.filter((m) => !F.includes(m.key) && w.value.includes(m.key)));
    function O(m) {
      return g.find((C) => C.key === m)?.title || m;
    }
    function q(m) {
      return g.find((C) => C.key === m)?.when || "";
    }
    function p(m) {
      return { todo: "", doing: "warn", attention: "bad", done: "ok", later: "" }[m];
    }
    function r(m) {
      if (m.state === "later") return t.t("按季申报，{p0} 结束后再做", { p0: m.period });
      switch (`${m.key}.${m.code}`) {
        case "voucher.flagged":
          return t.t("{n} 张票据有异常", { n: m.n });
        case "voucher.pending":
          return t.t("{n} 张票据还没生成凭证", { n: m.n });
        case "voucher.drafts":
          return t.t("{n} 张凭证待审核", { n: m.n });
        case "voucher.reviewed":
          return t.t("{n} 张凭证已审核", { n: m.n });
        case "tax.findings":
          return t.t("{n} 项高风险提示要处理", { n: m.n });
        case "tax.computed":
          return t.t("{p0} 已算好", { p0: m.period });
        case "filing.progress":
          return t.t("{a}/{b} 已申报", { a: m.n, b: m.total });
        case "statements.built":
          return t.t("报表已生成");
        case "statements.unbalanced":
          return t.t("报表不平，要检查");
        case "risk.high":
          return t.t("{n} 项高风险", { n: m.n });
        case "risk.scanned":
          return t.t("已检查，{n} 项提示", { n: m.n });
        default:
          return t.t("还没开始");
      }
    }
    return (m, C) => (e.openBlock(), e.createElementBlock("div", Ct, [
      e.createCommentVNode(" 第一次用：先填公司信息 "),
      D.value ? (e.openBlock(), e.createElementBlock("section", Tt, [
        C[4] || (C[4] = e.createElementVNode(
          "i",
          { class: "ri-building-2-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(m.$t("先填公司信息")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(m.$t("填好公司名称、税号和纳税人类型，系统才能判断发票是进项还是销项，税也才算得对。")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          onClick: C[0] || (C[0] = (b) => m.$emit("setup"))
        }, [
          C[3] || (C[3] = e.createElementVNode(
            "i",
            { class: "ri-edit-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(m.$t("填写公司信息")),
            1
            /* TEXT */
          )
        ])
      ])) : e.createCommentVNode("v-if", !0),
      e.createCommentVNode(" 本月流程 "),
      e.createElementVNode("section", Mt, [
        e.createElementVNode("header", Lt, [
          e.createElementVNode("strong", null, [
            C[5] || (C[5] = e.createElementVNode(
              "i",
              { class: "ri-route-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              " " + e.toDisplayString(m.$t("每月从上往下做")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("label", Ut, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(m.$t("做哪个月的账")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": C[1] || (C[1] = (b) => L.value = b),
                type: "month"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelText, L.value]
            ])
          ])
        ]),
        V.value ? (e.openBlock(), e.createElementBlock("p", Pt, [
          C[6] || (C[6] = e.createElementVNode(
            "i",
            { class: "ri-arrow-right-circle-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(m.$t("现在该做：{p0}", { p0: O(V.value.key) })),
            1
            /* TEXT */
          )
        ])) : (e.openBlock(), e.createElementBlock("p", Ft, [
          C[7] || (C[7] = e.createElementVNode(
            "i",
            { class: "ri-check-double-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(m.$t("{p0} 的流程都做完了", { p0: L.value })),
            1
            /* TEXT */
          )
        ])),
        e.createElementVNode("ol", zt, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(A.value, (b, W) => (e.openBlock(), e.createElementBlock("li", {
              key: b.key,
              class: e.normalizeClass([b.state, { next: V.value?.key === b.key }]),
              "data-flow": b.key
            }, [
              e.createElementVNode("span", It, [
                b.state === "done" ? (e.openBlock(), e.createElementBlock("i", Rt)) : b.state === "attention" ? (e.openBlock(), e.createElementBlock("i", xt)) : (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 2 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(W + 1),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                ))
              ]),
              e.createElementVNode("div", Ot, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(O(b.key)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(q(b.key)),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["ss-chip", p(b.state)])
                },
                e.toDisplayString(r(b)),
                3
                /* TEXT, CLASS */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: e.normalizeClass(["ss-btn sm", V.value?.key === b.key ? "primary" : "ghost"]),
                onClick: (I) => m.$emit("goto", b.key, { period: b.period })
              }, e.toDisplayString(V.value?.key === b.key ? m.$t("去做") : m.$t("打开")), 11, Kt)
            ], 10, At))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      e.createCommentVNode(" 财务软件里的账 "),
      e.createElementVNode("section", qt, [
        e.createElementVNode("header", null, [
          e.createElementVNode("strong", null, [
            C[8] || (C[8] = e.createElementVNode(
              "i",
              { class: "ri-database-2-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              " " + e.toDisplayString(m.$t("公司已经有财务软件？")),
              1
              /* TEXT */
            )
          ])
        ]),
        e.createElementVNode(
          "p",
          jt,
          e.toDisplayString(m.$t("把财务软件里的序时账和科目余额表导进来，算税、报表、风险和预算都会用它。没有的话可以跳过，直接用这里审核过的凭证。")),
          1
          /* TEXT */
        ),
        e.createVNode(fe)
      ]),
      e.createCommentVNode(" 按需使用 "),
      o.value.length ? (e.openBlock(), e.createElementBlock("section", Wt, [
        e.createElementVNode("header", null, [
          e.createElementVNode("strong", null, [
            C[9] || (C[9] = e.createElementVNode(
              "i",
              { class: "ri-apps-2-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              " " + e.toDisplayString(m.$t("需要时再用")),
              1
              /* TEXT */
            )
          ])
        ]),
        e.createElementVNode("div", Jt, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(o.value, (b) => (e.openBlock(), e.createElementBlock("button", {
              key: b.key,
              type: "button",
              class: "fa-extra__card",
              onClick: (W) => m.$emit("goto", b.key)
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(b.icon)
                },
                null,
                2
                /* CLASS */
              ),
              e.createElementVNode("span", null, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(b.title),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(b.when),
                  1
                  /* TEXT */
                )
              ])
            ], 8, Yt))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("p", Gt, [
        e.createElementVNode("span", null, [
          C[10] || (C[10] = e.createElementVNode(
            "i",
            { class: "ri-shield-check-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(m.$t("这里只出草稿和提示：不替你提交申报，不电子签名，也不改你的正式账套。")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-link",
            onClick: C[2] || (C[2] = (b) => m.$emit("goto", "overview"))
          },
          e.toDisplayString(m.$t("查看方案说明")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), Qt = /* @__PURE__ */ se(Ht, [["__scopeId", "data-v-0296d93d"]]), Xt = { class: "ss-module fa-ov" }, Zt = { class: "ss-panel" }, el = { class: "ss-muted" }, tl = { class: "fa-grid" }, ll = ["onClick"], nl = { class: "fa-card__head" }, ol = {
  key: 0,
  class: "ss-chip warn"
}, al = { class: "ss-panel" }, sl = { class: "fa-grid" }, il = { class: "fa-card" }, rl = { class: "fa-card__head" }, dl = { class: "fa-card" }, cl = { class: "fa-card__head" }, ul = { class: "fa-card" }, ml = { class: "fa-card__head" }, pl = { class: "fa-card" }, vl = { class: "fa-card__head" }, yl = { class: "ss-panel" }, Vl = { class: "fa-quote" }, gl = { class: "ss-panel" }, Nl = { class: "fa-rules" }, hl = { class: "fa-rule no" }, El = { class: "fa-rule yes" }, kl = { class: "ss-subhead" }, fl = { class: "fa-list" }, $l = { class: "ss-panel" }, bl = { class: "ss-muted" }, Dl = { class: "fa-grid" }, Sl = { class: "fa-card__head" }, _l = {
  key: 0,
  class: "ss-chip ok"
}, Bl = { class: "fa-chips" }, wl = ["disabled", "onClick"], Cl = /* @__PURE__ */ e.defineComponent({
  __name: "OverviewTab",
  emits: ["goto"],
  setup(T) {
    const L = ie.useNotificationStore(), _ = ee, D = Ee(), i = e.computed(() => _.value?.settings.package || "all"), w = e.ref(!1), g = e.ref(null), F = [
      { key: "micro", icon: "ri-store-3-line", text: t.t("凭证智能体 + 费用报销 + 财税问答 + 简易报表") },
      { key: "agency", icon: "ri-briefcase-4-line", text: t.t("凭证智能体 + 税务预检 + 往来对账 + 风险巡检") },
      { key: "manufacturing", icon: "ri-building-4-line", text: t.t("在前两个包的基础上，增加成本核算、预算智能体、合同财税审核") }
    ];
    function A(p) {
      return D.find((r) => r.key === p)?.title || p;
    }
    function V(p) {
      return he(i.value).includes(p);
    }
    function o(p) {
      const r = g.value;
      return r ? p === "voucher" && r.flaggedDocs ? t.t("{n} 张异常", { n: r.flaggedDocs }) : p === "voucher" && r.draftVouchers ? t.t("{n} 张待审", { n: r.draftVouchers }) : p === "expense" && r.pendingClaims ? t.t("{n} 单待定", { n: r.pendingClaims }) : p === "reconcile" && r.overdue ? t.t("{n} 家逾期", { n: r.overdue }) : p === "risk" && r.risks ? t.t("{n} 项高风险", { n: r.risks }) : p === "budget" && r.overBudget ? t.t("{n} 项超支", { n: r.overBudget }) : "" : "";
    }
    async function O(p) {
      w.value = !0;
      try {
        await J("settings.patch", { patch: { package: p } }), await X();
      } catch (r) {
        L.error(u.errorMessage(r));
      } finally {
        w.value = !1;
      }
    }
    function q() {
      _.value?.outputDir && de(_.value.outputDir).catch((p) => L.error(u.errorMessage(p)));
    }
    return e.onMounted(async () => {
      try {
        g.value = await J("overview");
      } catch {
      }
    }), (p, r) => (e.openBlock(), e.createElementBlock("div", Xt, [
      e.createElementVNode("button", {
        type: "button",
        class: "ss-link fa-ov__back",
        onClick: r[0] || (r[0] = (m) => p.$emit("goto", "home"))
      }, [
        r[3] || (r[3] = e.createElementVNode(
          "i",
          { class: "ri-arrow-left-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(p.$t("回到开始")),
          1
          /* TEXT */
        )
      ]),
      e.createCommentVNode(" 一、功能清单 "),
      e.createElementVNode("section", Zt, [
        e.createElementVNode("header", null, [
          e.createElementVNode("strong", null, [
            r[4] || (r[4] = e.createElementVNode(
              "i",
              { class: "ri-apps-2-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              " " + e.toDisplayString(p.$t("一、功能清单")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode(
            "span",
            el,
            e.toDisplayString(p.$t("点卡片进入对应功能")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", tl, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(e.unref(D), (m) => (e.openBlock(), e.createElementBlock("button", {
              key: m.key,
              type: "button",
              class: e.normalizeClass(["fa-card fa-card--click", { dim: !V(m.key) }]),
              onClick: (C) => p.$emit("goto", m.key)
            }, [
              e.createElementVNode("div", nl, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(m.icon)
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(m.title),
                  1
                  /* TEXT */
                ),
                o(m.key) ? (e.openBlock(), e.createElementBlock(
                  "em",
                  ol,
                  e.toDisplayString(o(m.key)),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode(
                "p",
                null,
                e.toDisplayString(m.desc),
                1
                /* TEXT */
              )
            ], 10, ll))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      e.createCommentVNode(" 二、配套能力 "),
      e.createElementVNode("section", al, [
        e.createElementVNode("header", null, [
          e.createElementVNode("strong", null, [
            r[5] || (r[5] = e.createElementVNode(
              "i",
              { class: "ri-stack-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              " " + e.toDisplayString(p.$t("二、配套能力")),
              1
              /* TEXT */
            )
          ])
        ]),
        e.createElementVNode("div", sl, [
          e.createElementVNode("div", il, [
            e.createElementVNode("div", rl, [
              r[6] || (r[6] = e.createElementVNode(
                "i",
                { class: "ri-scan-2-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(p.$t("文档 / OCR 识别")),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode(
              "p",
              null,
              e.toDisplayString(p.$t("PDF、图片发票、银行回单、合同解析。电子发票读文字层，扫描件与图片走本机 OCR，识别出的字段逐项回原文核对。")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", dl, [
            e.createElementVNode("div", cl, [
              r[7] || (r[7] = e.createElementVNode(
                "i",
                { class: "ri-database-2-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(p.$t("数据对接")),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode(
              "p",
              null,
              e.toDisplayString(p.$t("可对接 Excel、账套导出数据（序时账、科目余额表），支持 API 接收外部数据。")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "button",
              {
                type: "button",
                class: "ss-link",
                onClick: r[1] || (r[1] = (m) => p.$emit("goto", "settings"))
              },
              e.toDisplayString(p.$t("到设置里打开 API 接收")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", ul, [
            e.createElementVNode("div", ml, [
              r[8] || (r[8] = e.createElementVNode(
                "i",
                { class: "ri-file-excel-2-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(p.$t("输出")),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode(
              "p",
              null,
              e.toDisplayString(p.$t("Markdown 报告、Excel 表格、文字建议。结果文件按账套、按智能体分目录存放。")),
              1
              /* TEXT */
            ),
            e.unref(_)?.outputDir ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-link",
                onClick: q
              },
              e.toDisplayString(p.$t("打开结果目录")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("div", pl, [
            e.createElementVNode("div", vl, [
              r[9] || (r[9] = e.createElementVNode(
                "i",
                { class: "ri-brain-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(p.$t("记忆")),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode(
              "p",
              null,
              e.toDisplayString(p.$t("支持会话记忆，持续跟进同一账套 / 同一项目分析：每个账套的问答记录与记忆要点独立保存。")),
              1
              /* TEXT */
            )
          ])
        ])
      ]),
      e.createCommentVNode(" 三、业务落地定位 "),
      e.createElementVNode("section", yl, [
        e.createElementVNode("header", null, [
          e.createElementVNode("strong", null, [
            r[10] || (r[10] = e.createElementVNode(
              "i",
              { class: "ri-focus-3-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              " " + e.toDisplayString(p.$t("三、业务落地定位")),
              1
              /* TEXT */
            )
          ])
        ]),
        e.createElementVNode(
          "blockquote",
          Vl,
          e.toDisplayString(p.$t("财务智能体不是替代会计，是帮财务做重复、数据核对、信息提取、预审分析工作，把财务从机械单据处理释放到管理决策。")),
          1
          /* TEXT */
        )
      ]),
      e.createCommentVNode(" 四、合规区分 "),
      e.createElementVNode("section", gl, [
        e.createElementVNode("header", null, [
          e.createElementVNode("strong", null, [
            r[11] || (r[11] = e.createElementVNode(
              "i",
              { class: "ri-shield-check-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              " " + e.toDisplayString(p.$t("四、区分：哪些不能交给智能体")),
              1
              /* TEXT */
            )
          ])
        ]),
        e.createElementVNode("div", Nl, [
          e.createElementVNode("div", hl, [
            r[12] || (r[12] = e.createElementVNode(
              "i",
              { class: "ri-close-circle-fill" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "p",
              null,
              e.toDisplayString(p.$t("不能自动提交纳税申报、不能电子签名、不能直接修改正式账套数据")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", El, [
            r[13] || (r[13] = e.createElementVNode(
              "i",
              { class: "ri-checkbox-circle-fill" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "p",
              null,
              e.toDisplayString(p.$t("只做：数据解析、草稿生成、风险提示、辅助计算、文档整理、分析建议，最终由财务人员人工复核确认")),
              1
              /* TEXT */
            )
          ])
        ]),
        e.createElementVNode(
          "div",
          kl,
          e.toDisplayString(p.$t("本工作台怎么落实")),
          1
          /* TEXT */
        ),
        e.createElementVNode("ul", fl, [
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(p.$t("凭证只生成草稿并导出成导入文件，由财务导入自己的账套软件；本工作台不连接、不修改正式账套。")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(p.$t("「算税」只出申报表草稿；「申报与缴款」里数字员工可以按草稿代填，但登录、提交、缴款都由你本人在电子税务局完成。")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(p.$t("所有金额（税额、分录、分摊、账龄、预算执行）由固定规则计算，每一步有公式可查；模型不参与算钱。")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(p.$t("模型从票据、合同里抽出的值必须能在原文里找到，找不到的丢弃或标记「未核实」；模型写的文字只许引用规则算好的数字。")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(p.$t("报销结论是预审意见，通过 / 驳回由财务点确认；对账函、催款函是草稿，签章后才发出。")),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createCommentVNode(" 五、打包套餐 "),
      e.createElementVNode("section", $l, [
        e.createElementVNode("header", null, [
          e.createElementVNode("strong", null, [
            r[14] || (r[14] = e.createElementVNode(
              "i",
              { class: "ri-gift-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              " " + e.toDisplayString(p.$t("五、可选：打包套餐")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode(
            "span",
            bl,
            e.toDisplayString(p.$t("启用后，左侧菜单只显示套餐里的功能")),
            1
            /* TEXT */
          ),
          r[15] || (r[15] = e.createElementVNode(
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
              class: e.normalizeClass(["ss-btn sm", i.value === "all" ? "primary" : "ghost"]),
              onClick: r[2] || (r[2] = (m) => O("all"))
            },
            e.toDisplayString(p.$t("显示全部功能")),
            3
            /* TEXT, CLASS */
          )
        ]),
        e.createElementVNode("div", Dl, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(F, (m) => e.createElementVNode(
              "div",
              {
                key: m.key,
                class: e.normalizeClass(["fa-card fa-pack", { active: i.value === m.key }])
              },
              [
                e.createElementVNode("div", Sl, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(m.icon)
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(e.unref(Ie)(m.key)),
                    1
                    /* TEXT */
                  ),
                  i.value === m.key ? (e.openBlock(), e.createElementBlock(
                    "em",
                    _l,
                    e.toDisplayString(p.$t("当前")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "p",
                  null,
                  e.toDisplayString(m.text),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", Bl, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(e.unref(he)(m.key), (C) => (e.openBlock(), e.createElementBlock(
                      "span",
                      {
                        key: C,
                        class: "ss-chip"
                      },
                      e.toDisplayString(A(C)),
                      1
                      /* TEXT */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ]),
                e.createElementVNode("button", {
                  type: "button",
                  class: e.normalizeClass(["ss-btn sm", i.value === m.key ? "ghost" : "primary"]),
                  disabled: i.value === m.key || w.value,
                  onClick: (C) => O(m.key)
                }, e.toDisplayString(i.value === m.key ? p.$t("已启用") : p.$t("启用此套餐")), 11, wl)
              ],
              2
              /* CLASS */
            )),
            64
            /* STABLE_FRAGMENT */
          ))
        ])
      ])
    ]));
  }
}), Tl = /* @__PURE__ */ se(Cl, [["__scopeId", "data-v-113ffead"]]), Ml = { class: "ss-module" }, Ll = { class: "ss-panel" }, Ul = { class: "ss-muted" }, Pl = { class: "ss-actions" }, Fl = { class: "fa-path" }, zl = ["disabled"], Al = { class: "ss-panel" }, Il = { class: "ss-muted" }, Rl = { class: "ss-table-wrap" }, xl = { class: "ss-table" }, Ol = ["value", "disabled", "onChange"], Kl = { value: "" }, ql = ["label"], jl = ["value"], Wl = { class: "ss-panel" }, Jl = { class: "ss-muted" }, Yl = { class: "ss-grid" }, Gl = { class: "ss-field" }, Hl = { class: "ss-field" }, Ql = { class: "ss-field" }, Xl = { class: "ss-field" }, Zl = { class: "ss-field" }, en = { class: "ss-field" }, tn = { class: "ss-field" }, ln = { class: "ss-field fa-check" }, nn = { class: "ss-actions" }, on = ["disabled"], an = { class: "ss-panel" }, sn = { class: "ss-muted" }, rn = { class: "ss-table-wrap" }, dn = { class: "ss-table" }, cn = { class: "num" }, un = ["onUpdate:modelValue"], mn = ["onUpdate:modelValue"], pn = ["onUpdate:modelValue"], vn = ["onUpdate:modelValue"], yn = ["onClick"], Vn = { class: "ss-actions" }, gn = { class: "ss-grid" }, Nn = { class: "ss-field" }, hn = { class: "ss-field fa-check" }, En = { class: "ss-field fa-check" }, kn = { class: "ss-subhead" }, fn = ["onUpdate:modelValue", "placeholder"], $n = ["onUpdate:modelValue", "placeholder"], bn = ["onClick"], Dn = { class: "ss-actions" }, Sn = ["disabled"], _n = { class: "ss-panel" }, Bn = { class: "ss-grid" }, wn = { class: "ss-field" }, Cn = { class: "ss-field" }, Tn = { class: "ss-field" }, Mn = { class: "ss-field" }, Ln = { class: "ss-field" }, Un = { class: "ss-actions" }, Pn = ["disabled"], Fn = { class: "ss-panel" }, zn = { class: "ss-muted" }, An = { class: "ss-grid" }, In = { class: "ss-field fa-check" }, Rn = { class: "ss-field" }, xn = { class: "ss-actions" }, On = ["disabled"], Kn = {
  key: 0,
  class: "fa-path"
}, qn = {
  key: 1,
  class: "ss-chip bad"
}, jn = {
  key: 0,
  class: "ss-actions"
}, Wn = { class: "ss-muted" }, Jn = { class: "fa-path" }, Yn = { class: "fa-code" }, Gn = { class: "ss-muted" }, Hn = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsTab",
  setup(T) {
    const L = ie.useNotificationStore(), _ = ee, D = Ee(), i = e.ref(""), w = e.ref(""), g = e.ref(!1), F = e.computed(() => _.value?.apiStatus), A = (d) => Math.round((Number(d) || 0) * 1e5) / 1e3, V = (d) => Math.round((Number(d) || 0) * 1e3) / 1e5, o = e.reactive({ smallScaleRate: 0, smallExemptMonthly: 0, eduSurchargeRate: 0, localEduSurchargeRate: 0, halveSurcharges: !0, smallProfitCitRate: 0, citRate: 0, industryVatBurden: 0 }), O = e.reactive({ rules: [], validityDays: 180, allowCrossYearUntilJan31: !0, requireCompanyTitle: !0 }), q = e.ref([]), p = e.reactive({ largeCash: 0, minVatBurden: 0, staleDays: 365, consecutiveCount: 3, expenseSpikeRatio: 2 }), r = e.reactive({ enabled: !1, port: 18765 });
    function m() {
      const d = _.value?.settings;
      d && (Object.assign(o, {
        smallScaleRate: A(d.tax.smallScaleRate),
        smallExemptMonthly: d.tax.smallExemptMonthly,
        eduSurchargeRate: A(d.tax.eduSurchargeRate),
        localEduSurchargeRate: A(d.tax.localEduSurchargeRate),
        halveSurcharges: d.tax.halveSurcharges,
        smallProfitCitRate: A(d.tax.smallProfitCitRate),
        citRate: A(d.tax.citRate),
        industryVatBurden: A(d.tax.industryVatBurden)
      }), O.rules = d.expense.rules.map((f) => ({ ...f })), O.validityDays = d.expense.validityDays, O.allowCrossYearUntilJan31 = d.expense.allowCrossYearUntilJan31, O.requireCompanyTitle = d.expense.requireCompanyTitle, q.value = Object.entries(d.expense.monthlyQuota || {}).map(([f, c]) => ({ level: f, amount: c })), Object.assign(p, { ...d.risk, minVatBurden: A(d.risk.minVatBurden) }), Object.assign(r, { enabled: d.apiReceiver.enabled, port: d.apiReceiver.port }));
    }
    e.watch(() => _.value?.activeLedgerId, m, { immediate: !0 });
    const C = e.computed(() => [
      `curl -X POST http://127.0.0.1:${_.value?.settings.apiReceiver.port || r.port}/finance/import \\`,
      '  -H "Authorization: Bearer <token>" \\',
      '  -H "Content-Type: application/json" \\',
      `  -d '{"kind":"journal","rows":[{"date":"2026-09-01","voucherNo":"1","summary":"...","accountName":"...","debit":100,"credit":0}]}'`
    ].join(`
`));
    async function b(d, f) {
      w.value = d;
      try {
        await J("settings.patch", { patch: { [d]: f } }), await X(), L.success(t.t("已保存"));
      } catch (c) {
        L.error(u.errorMessage(c));
      } finally {
        w.value = "";
      }
    }
    function W() {
      return b("tax", {
        smallScaleRate: V(o.smallScaleRate),
        smallExemptMonthly: Number(o.smallExemptMonthly) || 0,
        eduSurchargeRate: V(o.eduSurchargeRate),
        localEduSurchargeRate: V(o.localEduSurchargeRate),
        halveSurcharges: !!o.halveSurcharges,
        smallProfitCitRate: V(o.smallProfitCitRate),
        citRate: V(o.citRate),
        industryVatBurden: V(o.industryVatBurden)
      });
    }
    function I() {
      const d = {};
      for (const f of q.value) f.level && (d[f.level] = Number(f.amount) || 0);
      return b("expense", {
        rules: O.rules.filter((f) => f.category).map((f) => ({ ...f, perItemCap: Number(f.perItemCap) || 0, requireSpecial: !!f.requireSpecial })),
        validityDays: Number(O.validityDays) || 180,
        allowCrossYearUntilJan31: !!O.allowCrossYearUntilJan31,
        requireCompanyTitle: !!O.requireCompanyTitle,
        monthlyQuota: d
      });
    }
    function H() {
      return b("risk", {
        largeCash: Number(p.largeCash) || 0,
        minVatBurden: V(p.minVatBurden),
        staleDays: Number(p.staleDays) || 365,
        consecutiveCount: Number(p.consecutiveCount) || 3,
        expenseSpikeRatio: Number(p.expenseSpikeRatio) || 2
      });
    }
    function Y() {
      return b("apiReceiver", { enabled: !!r.enabled, port: Number(r.port) || 18765 });
    }
    async function P() {
      try {
        await J("api.regenerateToken"), await X();
      } catch (d) {
        L.error(u.errorMessage(d));
      }
    }
    async function j() {
      try {
        await navigator.clipboard.writeText(_.value?.settings.apiReceiver.token || "");
      } catch (d) {
        L.error(u.errorMessage(d));
      }
    }
    async function v(d, f) {
      i.value = d;
      try {
        await J("settings.patch", { patch: { moduleModels: { [d]: f } } }), await X();
      } catch (c) {
        L.error(u.errorMessage(c));
      } finally {
        i.value = "";
      }
    }
    async function k() {
      try {
        await J("outputDir.pick") && await X();
      } catch (d) {
        L.error(u.errorMessage(d));
      }
    }
    function R(d) {
      de(d).catch((f) => L.error(u.errorMessage(f)));
    }
    return (d, f) => (e.openBlock(), e.createElementBlock("div", Ml, [
      e.createCommentVNode(" 结果文件目录 "),
      e.createElementVNode("section", Ll, [
        e.createElementVNode("header", null, [
          e.createElementVNode("strong", null, [
            f[22] || (f[22] = e.createElementVNode(
              "i",
              { class: "ri-folder-3-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              " " + e.toDisplayString(d.$t("结果文件存到")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode(
            "span",
            Ul,
            e.toDisplayString(d.$t("凭证导入文件、申报表草稿、报表、报告都存在这里，按账套、按功能分目录。")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", Pl, [
          e.createElementVNode(
            "code",
            Fl,
            e.toDisplayString(e.unref(_)?.outputDir || "—"),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn sm ghost",
            onClick: k
          }, [
            f[23] || (f[23] = e.createElementVNode(
              "i",
              { class: "ri-folder-settings-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(d.$t("更改")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn sm ghost",
            disabled: !e.unref(_)?.outputDir,
            onClick: f[0] || (f[0] = (c) => R(e.unref(_).outputDir))
          }, [
            f[24] || (f[24] = e.createElementVNode(
              "i",
              { class: "ri-external-link-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(d.$t("打开")),
              1
              /* TEXT */
            )
          ], 8, zl)
        ])
      ]),
      e.createCommentVNode(" 各智能体模型 "),
      e.createElementVNode("section", Al, [
        e.createElementVNode("header", null, [
          e.createElementVNode("strong", null, [
            f[25] || (f[25] = e.createElementVNode(
              "i",
              { class: "ri-cpu-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              " " + e.toDisplayString(d.$t("各功能使用的模型")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode(
            "span",
            Il,
            e.toDisplayString(d.$t("每个功能可以单独指定；不指定就用系统默认模型（{p0}）。金额一律由规则计算，不经过模型。", { p0: e.unref(me).defaultLabel || d.$t("未配置") })),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", Rl, [
          e.createElementVNode("table", xl, [
            e.createElementVNode("thead", null, [
              e.createElementVNode("tr", null, [
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(d.$t("功能")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(d.$t("使用模型")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createElementVNode("tbody", null, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(e.unref(D), (c) => (e.openBlock(), e.createElementBlock("tr", {
                  key: c.key
                }, [
                  e.createElementVNode("td", null, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass([c.icon, "fa-icon"])
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      " " + e.toDisplayString(c.title),
                      1
                      /* TEXT */
                    )
                  ]),
                  e.createElementVNode("td", null, [
                    e.createElementVNode("select", {
                      value: e.unref(_)?.settings.moduleModels[c.key] || "",
                      disabled: i.value === c.key,
                      onChange: (x) => v(c.key, x.target.value)
                    }, [
                      e.createElementVNode(
                        "option",
                        Kl,
                        e.toDisplayString(d.$t("跟随系统默认（{p0}）", { p0: e.unref(me).defaultLabel || d.$t("未配置") })),
                        1
                        /* TEXT */
                      ),
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(e.unref(ze)(), (x) => (e.openBlock(), e.createElementBlock("optgroup", {
                          key: x.group,
                          label: x.group
                        }, [
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(x.options, (M) => (e.openBlock(), e.createElementBlock("option", {
                              key: M.value,
                              value: M.value
                            }, e.toDisplayString(M.label), 9, jl))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ], 8, ql))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ], 40, Ol)
                  ])
                ]))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])
        ])
      ]),
      e.createCommentVNode(" 税务口径 "),
      e.createElementVNode("section", Wl, [
        e.createElementVNode("header", null, [
          e.createElementVNode("strong", null, [
            f[26] || (f[26] = e.createElementVNode(
              "i",
              { class: "ri-government-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              " " + e.toDisplayString(d.$t("税务口径")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode(
            "span",
            Jl,
            e.toDisplayString(d.$t("政策默认值截至 2025 年底，执行前核对最新文件。")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", Yl, [
          e.createElementVNode("label", Gl, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(d.$t("小规模征收率（%）")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": f[1] || (f[1] = (c) => o.smallScaleRate = c),
                type: "number",
                step: "0.1",
                min: "0"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [
                e.vModelText,
                o.smallScaleRate,
                void 0,
                { number: !0 }
              ]
            ])
          ]),
          e.createElementVNode("label", Hl, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(d.$t("小规模月销售额免征额（元）")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": f[2] || (f[2] = (c) => o.smallExemptMonthly = c),
                type: "number",
                min: "0"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [
                e.vModelText,
                o.smallExemptMonthly,
                void 0,
                { number: !0 }
              ]
            ])
          ]),
          e.createElementVNode("label", Ql, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(d.$t("教育费附加（%）")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": f[3] || (f[3] = (c) => o.eduSurchargeRate = c),
                type: "number",
                step: "0.1",
                min: "0"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [
                e.vModelText,
                o.eduSurchargeRate,
                void 0,
                { number: !0 }
              ]
            ])
          ]),
          e.createElementVNode("label", Xl, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(d.$t("地方教育附加（%）")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": f[4] || (f[4] = (c) => o.localEduSurchargeRate = c),
                type: "number",
                step: "0.1",
                min: "0"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [
                e.vModelText,
                o.localEduSurchargeRate,
                void 0,
                { number: !0 }
              ]
            ])
          ]),
          e.createElementVNode("label", Zl, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(d.$t("小型微利企业所得税实际税率（%）")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": f[5] || (f[5] = (c) => o.smallProfitCitRate = c),
                type: "number",
                step: "0.1",
                min: "0"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [
                e.vModelText,
                o.smallProfitCitRate,
                void 0,
                { number: !0 }
              ]
            ])
          ]),
          e.createElementVNode("label", en, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(d.$t("企业所得税一般税率（%）")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": f[6] || (f[6] = (c) => o.citRate = c),
                type: "number",
                step: "0.1",
                min: "0"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [
                e.vModelText,
                o.citRate,
                void 0,
                { number: !0 }
              ]
            ])
          ]),
          e.createElementVNode("label", tn, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(d.$t("行业增值税税负预警值（%）")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": f[7] || (f[7] = (c) => o.industryVatBurden = c),
                type: "number",
                step: "0.1",
                min: "0"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [
                e.vModelText,
                o.industryVatBurden,
                void 0,
                { number: !0 }
              ]
            ])
          ]),
          e.createElementVNode("label", ln, [
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": f[8] || (f[8] = (c) => o.halveSurcharges = c),
                type: "checkbox"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelCheckbox, o.halveSurcharges]
            ]),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(d.$t("六税两费减半征收")),
              1
              /* TEXT */
            )
          ])
        ]),
        e.createElementVNode("div", nn, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary sm",
            disabled: !!w.value,
            onClick: W
          }, [
            f[27] || (f[27] = e.createElementVNode(
              "i",
              { class: "ri-save-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(d.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, on)
        ])
      ]),
      e.createCommentVNode(" 报销规则 "),
      e.createElementVNode("section", an, [
        e.createElementVNode("header", null, [
          e.createElementVNode("strong", null, [
            f[28] || (f[28] = e.createElementVNode(
              "i",
              { class: "ri-receipt-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              " " + e.toDisplayString(d.$t("报销规则")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode(
            "span",
            sn,
            e.toDisplayString(d.$t("费用报销按这些规则预审；上限填 0 表示不限。")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", rn, [
          e.createElementVNode("table", dn, [
            e.createElementVNode("thead", null, [
              e.createElementVNode("tr", null, [
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(d.$t("类别")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  cn,
                  e.toDisplayString(d.$t("单张上限（元）")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(d.$t("必须专票")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(d.$t("入账科目")),
                  1
                  /* TEXT */
                ),
                f[29] || (f[29] = e.createElementVNode(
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
                e.renderList(O.rules, (c, x) => (e.openBlock(), e.createElementBlock("tr", { key: x }, [
                  e.createElementVNode("td", null, [
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": (M) => c.category = M,
                      type: "text"
                    }, null, 8, un), [
                      [
                        e.vModelText,
                        c.category,
                        void 0,
                        { trim: !0 }
                      ]
                    ])
                  ]),
                  e.createElementVNode("td", null, [
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": (M) => c.perItemCap = M,
                      type: "number",
                      min: "0"
                    }, null, 8, mn), [
                      [
                        e.vModelText,
                        c.perItemCap,
                        void 0,
                        { number: !0 }
                      ]
                    ])
                  ]),
                  e.createElementVNode("td", null, [
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": (M) => c.requireSpecial = M,
                      type: "checkbox"
                    }, null, 8, pn), [
                      [e.vModelCheckbox, c.requireSpecial]
                    ])
                  ]),
                  e.createElementVNode("td", null, [
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": (M) => c.accountName = M,
                      type: "text"
                    }, null, 8, vn), [
                      [
                        e.vModelText,
                        c.accountName,
                        void 0,
                        { trim: !0 }
                      ]
                    ])
                  ]),
                  e.createElementVNode("td", null, [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-link",
                      onClick: (M) => O.rules.splice(x, 1)
                    }, e.toDisplayString(d.$t("删除")), 9, yn)
                  ])
                ]))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])
        ]),
        e.createElementVNode("div", Vn, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn sm ghost",
            onClick: f[9] || (f[9] = (c) => O.rules.push({ category: "", perItemCap: 0, accountName: "" }))
          }, [
            f[30] || (f[30] = e.createElementVNode(
              "i",
              { class: "ri-add-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(d.$t("加一条规则")),
              1
              /* TEXT */
            )
          ])
        ]),
        e.createElementVNode("div", gn, [
          e.createElementVNode("label", Nn, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(d.$t("票据有效期（天）")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": f[10] || (f[10] = (c) => O.validityDays = c),
                type: "number",
                min: "1"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [
                e.vModelText,
                O.validityDays,
                void 0,
                { number: !0 }
              ]
            ])
          ]),
          e.createElementVNode("label", hn, [
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": f[11] || (f[11] = (c) => O.allowCrossYearUntilJan31 = c),
                type: "checkbox"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelCheckbox, O.allowCrossYearUntilJan31]
            ]),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(d.$t("允许次年 1 月 31 日前报销上年票据")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("label", En, [
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": f[12] || (f[12] = (c) => O.requireCompanyTitle = c),
                type: "checkbox"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelCheckbox, O.requireCompanyTitle]
            ]),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(d.$t("发票抬头必须是本公司")),
              1
              /* TEXT */
            )
          ])
        ]),
        e.createElementVNode(
          "div",
          kn,
          e.toDisplayString(d.$t("月度报销额度（按员工级别）")),
          1
          /* TEXT */
        ),
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(q.value, (c, x) => (e.openBlock(), e.createElementBlock("div", {
            key: x,
            class: "fa-row"
          }, [
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": (M) => c.level = M,
              type: "text",
              placeholder: d.$t("级别（如 经理）")
            }, null, 8, fn), [
              [
                e.vModelText,
                c.level,
                void 0,
                { trim: !0 }
              ]
            ]),
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": (M) => c.amount = M,
              type: "number",
              min: "0",
              placeholder: d.$t("每月额度（元）")
            }, null, 8, $n), [
              [
                e.vModelText,
                c.amount,
                void 0,
                { number: !0 }
              ]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link",
              onClick: (M) => q.value.splice(x, 1)
            }, e.toDisplayString(d.$t("删除")), 9, bn)
          ]))),
          128
          /* KEYED_FRAGMENT */
        )),
        e.createElementVNode("div", Dn, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn sm ghost",
            onClick: f[13] || (f[13] = (c) => q.value.push({ level: "", amount: 0 }))
          }, [
            f[31] || (f[31] = e.createElementVNode(
              "i",
              { class: "ri-add-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(d.$t("加一个级别")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary sm",
            disabled: !!w.value,
            onClick: I
          }, [
            f[32] || (f[32] = e.createElementVNode(
              "i",
              { class: "ri-save-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(d.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, Sn)
        ])
      ]),
      e.createCommentVNode(" 风险阈值 "),
      e.createElementVNode("section", _n, [
        e.createElementVNode("header", null, [
          e.createElementVNode("strong", null, [
            f[33] || (f[33] = e.createElementVNode(
              "i",
              { class: "ri-shield-check-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              " " + e.toDisplayString(d.$t("风险巡检阈值")),
              1
              /* TEXT */
            )
          ])
        ]),
        e.createElementVNode("div", Bn, [
          e.createElementVNode("label", wn, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(d.$t("大额现金 / 大额付给个人（元）")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": f[14] || (f[14] = (c) => p.largeCash = c),
                type: "number",
                min: "0"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [
                e.vModelText,
                p.largeCash,
                void 0,
                { number: !0 }
              ]
            ])
          ]),
          e.createElementVNode("label", Cn, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(d.$t("增值税税负低于（%）预警")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": f[15] || (f[15] = (c) => p.minVatBurden = c),
                type: "number",
                step: "0.1",
                min: "0"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [
                e.vModelText,
                p.minVatBurden,
                void 0,
                { number: !0 }
              ]
            ])
          ]),
          e.createElementVNode("label", Tn, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(d.$t("往来挂账超过（天）")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": f[16] || (f[16] = (c) => p.staleDays = c),
                type: "number",
                min: "1"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [
                e.vModelText,
                p.staleDays,
                void 0,
                { number: !0 }
              ]
            ])
          ]),
          e.createElementVNode("label", Mn, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(d.$t("同一开票方连号张数")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": f[17] || (f[17] = (c) => p.consecutiveCount = c),
                type: "number",
                min: "2"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [
                e.vModelText,
                p.consecutiveCount,
                void 0,
                { number: !0 }
              ]
            ])
          ]),
          e.createElementVNode("label", Ln, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(d.$t("费用环比上涨倍数")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": f[18] || (f[18] = (c) => p.expenseSpikeRatio = c),
                type: "number",
                step: "0.1",
                min: "1"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [
                e.vModelText,
                p.expenseSpikeRatio,
                void 0,
                { number: !0 }
              ]
            ])
          ])
        ]),
        e.createElementVNode("div", Un, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary sm",
            disabled: !!w.value,
            onClick: H
          }, [
            f[34] || (f[34] = e.createElementVNode(
              "i",
              { class: "ri-save-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(d.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, Pn)
        ])
      ]),
      e.createCommentVNode(" 数据对接 "),
      e.createVNode(fe),
      e.createElementVNode("section", Fn, [
        e.createElementVNode("header", null, [
          e.createElementVNode("strong", null, [
            f[35] || (f[35] = e.createElementVNode(
              "i",
              { class: "ri-plug-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              " " + e.toDisplayString(d.$t("API 接收外部数据")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode(
            "span",
            zn,
            e.toDisplayString(d.$t("只监听本机，必须带令牌；收到的数据只进本工作台的分析库，不回写正式账套。")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", An, [
          e.createElementVNode("label", In, [
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": f[19] || (f[19] = (c) => r.enabled = c),
                type: "checkbox"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelCheckbox, r.enabled]
            ]),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(d.$t("开启 API 接收")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("label", Rn, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(d.$t("端口")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": f[20] || (f[20] = (c) => r.port = c),
                type: "number",
                min: "1024",
                max: "65535"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [
                e.vModelText,
                r.port,
                void 0,
                { number: !0 }
              ]
            ])
          ])
        ]),
        e.createElementVNode("div", xn, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary sm",
            disabled: !!w.value,
            onClick: Y
          }, [
            f[36] || (f[36] = e.createElementVNode(
              "i",
              { class: "ri-save-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(d.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, On),
          e.createElementVNode(
            "span",
            {
              class: e.normalizeClass(["ss-chip", F.value?.running ? "ok" : ""])
            },
            e.toDisplayString(F.value?.running ? d.$t("运行中") : d.$t("未运行")),
            3
            /* TEXT, CLASS */
          ),
          F.value?.url ? (e.openBlock(), e.createElementBlock(
            "code",
            Kn,
            e.toDisplayString(F.value.url),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          F.value?.error ? (e.openBlock(), e.createElementBlock(
            "span",
            qn,
            e.toDisplayString(e.unref(u.errorMessage)(F.value.error)),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        e.unref(_)?.settings.apiReceiver.token ? (e.openBlock(), e.createElementBlock("div", jn, [
          e.createElementVNode(
            "span",
            Wn,
            e.toDisplayString(d.$t("令牌")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "code",
            Jn,
            e.toDisplayString(g.value ? e.unref(_).settings.apiReceiver.token : "••••••••••••"),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-link",
              onClick: f[21] || (f[21] = (c) => g.value = !g.value)
            },
            e.toDisplayString(g.value ? d.$t("隐藏") : d.$t("显示")),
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
            e.toDisplayString(d.$t("复制")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-link",
              onClick: P
            },
            e.toDisplayString(d.$t("重新生成")),
            1
            /* TEXT */
          )
        ])) : e.createCommentVNode("v-if", !0),
        e.createElementVNode(
          "pre",
          Yn,
          e.toDisplayString(C.value),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          Gn,
          e.toDisplayString(d.$t("kind 可选 journal（序时账）、balances（科目余额表，带 period）、budget（预算，带 year）；rows 的字段名用中文表头或英文字段都能识别；ledger 可填账套名，不填进当前账套。")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), Qn = /* @__PURE__ */ se(Hn, [["__scopeId", "data-v-076bdbd9"]]), xe = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/StepCard.vue"];
if (!xe) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/StepCard.vue");
const Q = xe.default, Oe = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/StickyProgress.vue"];
if (!Oe) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/StickyProgress.vue");
const ce = Oe.default, Xn = { class: "fa-mhead" }, Zn = { class: "fa-mhead__main" }, eo = ["value", "disabled", "aria-label"], to = { value: "" }, lo = ["label"], no = ["value"], oo = ["value"], ao = /* @__PURE__ */ e.defineComponent({
  __name: "ModuleHeader",
  props: {
    meta: {}
  },
  setup(T) {
    const L = T, _ = ie.useNotificationStore(), D = e.ref(!1), i = e.computed(() => ee.value?.settings.moduleModels[L.meta.key] || "");
    async function w(g) {
      D.value = !0;
      try {
        await J("settings.patch", { patch: { moduleModels: { [L.meta.key]: g } } }), await X();
      } catch (F) {
        _.error(u.errorMessage(F));
      } finally {
        D.value = !1;
      }
    }
    return (g, F) => (e.openBlock(), e.createElementBlock("section", Xn, [
      e.createElementVNode("div", Zn, [
        e.createElementVNode("h2", null, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(T.meta.icon)
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(T.meta.title),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(T.meta.when),
          1
          /* TEXT */
        ),
        e.createElementVNode("details", null, [
          e.createElementVNode(
            "summary",
            null,
            e.toDisplayString(g.$t("能做什么、用哪个模型")),
            1
            /* TEXT */
          ),
          e.createElementVNode("dl", null, [
            e.createElementVNode(
              "dt",
              null,
              e.toDisplayString(g.$t("能力")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "dd",
              null,
              e.toDisplayString(T.meta.ability),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "dt",
              null,
              e.toDisplayString(g.$t("输出物")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "dd",
              null,
              e.toDisplayString(T.meta.output),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "dt",
              null,
              e.toDisplayString(g.$t("使用的模型")),
              1
              /* TEXT */
            ),
            e.createElementVNode("dd", null, [
              e.createElementVNode("select", {
                value: i.value,
                disabled: D.value,
                "aria-label": g.$t("使用的模型"),
                onChange: F[0] || (F[0] = (A) => w(A.target.value))
              }, [
                e.createElementVNode(
                  "option",
                  to,
                  e.toDisplayString(g.$t("跟随系统默认（{p0}）", { p0: e.unref(me).defaultLabel || g.$t("未配置") })),
                  1
                  /* TEXT */
                ),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(ze)(), (A) => (e.openBlock(), e.createElementBlock("optgroup", {
                    key: A.group,
                    label: A.group
                  }, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(A.options, (V) => (e.openBlock(), e.createElementBlock("option", {
                        key: V.value,
                        value: V.value
                      }, e.toDisplayString(V.label), 9, no))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ], 8, lo))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                i.value && !e.unref(me).options.some((A) => A.value === i.value) ? (e.openBlock(), e.createElementBlock("option", {
                  key: 0,
                  value: i.value
                }, e.toDisplayString(i.value), 9, oo)) : e.createCommentVNode("v-if", !0)
              ], 40, eo),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(g.$t("模型只负责抽字段和写文字；金额由规则计算，不经过模型。")),
                1
                /* TEXT */
              )
            ])
          ])
        ])
      ])
    ]));
  }
}), ue = /* @__PURE__ */ se(ao, [["__scopeId", "data-v-7f6c3a74"]]), so = {
  key: 0,
  class: "fa-next"
}, io = /* @__PURE__ */ e.defineComponent({
  __name: "NextStep",
  props: {
    to: {},
    text: {},
    payload: {}
  },
  emits: ["goto"],
  setup(T) {
    const L = T, _ = Ee().find((i) => i.key === L.to)?.title || "", D = e.computed(() => he(ee.value?.settings.package || "all").includes(L.to));
    return (i, w) => D.value ? (e.openBlock(), e.createElementBlock("p", so, [
      e.createElementVNode(
        "span",
        null,
        e.toDisplayString(T.text),
        1
        /* TEXT */
      ),
      e.createElementVNode("button", {
        type: "button",
        class: "ss-btn sm primary",
        onClick: w[0] || (w[0] = (g) => i.$emit("goto", T.to, T.payload))
      }, [
        e.createTextVNode(
          e.toDisplayString(i.$t("下一步：{p0}", { p0: e.unref(_) })),
          1
          /* TEXT */
        ),
        w[1] || (w[1] = e.createElementVNode(
          "i",
          { class: "ri-arrow-right-line" },
          null,
          -1
          /* CACHED */
        ))
      ])
    ])) : e.createCommentVNode("v-if", !0);
  }
}), Se = /* @__PURE__ */ se(io, [["__scopeId", "data-v-f235c3b2"]]), ro = { class: "ss-module" }, co = {
  key: 0,
  class: "ss-note info"
}, uo = { class: "ss-steps" }, mo = {
  key: 0,
  class: "ss-note danger fa-failed",
  "data-test": "fa-import-failed"
}, po = {
  key: 1,
  class: "ss-table-wrap"
}, vo = { class: "ss-table fa-docs" }, yo = { class: "num" }, Vo = { class: "num" }, go = { class: "num" }, No = ["onClick"], ho = ["title"], Eo = ["title"], ko = { class: "num" }, fo = { class: "num" }, $o = { class: "num" }, bo = ["onClick"], Do = {
  key: 0,
  class: "fa-detail-row"
}, So = { colspan: "12" }, _o = { class: "fa-detail" }, Bo = { class: "ss-grid" }, wo = { class: "ss-field" }, Co = ["value"], To = { class: "ss-field" }, Mo = { value: "in" }, Lo = { value: "out" }, Uo = { value: "unknown" }, Po = { class: "ss-field" }, Fo = { class: "fa-src" }, zo = { class: "ss-field" }, Ao = { class: "fa-src" }, Io = { class: "ss-field" }, Ro = { class: "fa-src" }, xo = { class: "ss-field" }, Oo = { class: "fa-src" }, Ko = { class: "ss-field" }, qo = { class: "fa-src" }, jo = { class: "ss-field" }, Wo = { class: "fa-src" }, Jo = { class: "ss-field" }, Yo = { class: "fa-src" }, Go = { class: "ss-field" }, Ho = { class: "fa-src" }, Qo = { class: "ss-field" }, Xo = { class: "fa-src" }, Zo = { class: "ss-field" }, ea = ["value"], ta = { class: "ss-field" }, la = { class: "ss-field" }, na = { class: "ss-field" }, oa = { class: "ss-actions" }, aa = ["disabled", "onClick"], sa = ["onClick"], ia = ["disabled", "onClick"], ra = {
  key: 1,
  class: "ss-muted"
}, da = { class: "fa-checks" }, ca = {
  key: 0,
  class: "fa-raw"
}, ua = {
  key: 2,
  class: "ss-muted"
}, ma = { class: "ss-kpis" }, pa = { class: "ss-kpi" }, va = { class: "ss-kpi" }, ya = { class: "ss-kpi" }, Va = { class: "ss-kpi" }, ga = { class: "ss-kpi" }, Na = { key: 0 }, ha = { class: "ss-subhead" }, Ea = { class: "fa-flag-list" }, ka = ["onClick"], fa = {
  key: 1,
  class: "ss-note ok"
}, $a = { class: "ss-actions" }, ba = ["disabled"], Da = { class: "ss-actions" }, Sa = { class: "fa-inline" }, _a = ["disabled"], Ba = { class: "ss-muted" }, wa = {
  key: 0,
  class: "ss-note warn"
}, Ca = {
  key: 1,
  class: "fa-skipped"
}, Ta = { class: "ss-actions" }, Ma = { class: "ss-field fa-period" }, La = { value: "" }, Ua = ["value"], Pa = ["disabled"], Fa = ["disabled"], za = { class: "fa-inline" }, Aa = ["checked"], Ia = {
  key: 0,
  class: "ss-panel fa-vedit"
}, Ra = { class: "ss-field fa-period" }, xa = { class: "ss-table" }, Oa = { class: "num" }, Ka = { class: "num" }, qa = ["onUpdate:modelValue"], ja = ["onUpdate:modelValue"], Wa = { value: "" }, Ja = ["value"], Ya = ["onUpdate:modelValue"], Ga = ["onUpdate:modelValue"], Ha = ["onUpdate:modelValue"], Qa = ["onClick"], Xa = { class: "total" }, Za = { colspan: "3" }, es = { class: "num" }, ts = { class: "num" }, ls = { class: "ss-actions" }, ns = ["disabled"], os = { class: "fa-voucher__head" }, as = { class: "fa-inline" }, ss = ["value"], is = { class: "ss-muted fa-basis" }, rs = ["onClick"], ds = ["onClick"], cs = { class: "ss-table" }, us = { class: "num" }, ms = { class: "num" }, ps = { class: "num" }, vs = { class: "num" }, ys = {
  key: 1,
  class: "ss-muted"
}, Vs = { class: "ss-note info" }, gs = { class: "ss-actions" }, Ns = { class: "ss-field fa-period" }, hs = { value: "" }, Es = ["value"], ks = { class: "fa-inline" }, fs = ["disabled"], $s = {
  key: 0,
  class: "ss-actions"
}, bs = { class: "fa-path" }, Ue = e.reactive({}), Ds = /* @__PURE__ */ e.defineComponent({
  __name: "VoucherTab",
  props: {
    meta: {},
    focus: {}
  },
  emits: ["goto"],
  setup(T) {
    const L = ie.useNotificationStore(), _ = ["vat_special", "vat_normal", "e_ticket", "bank_receipt", "receipt", "other"], D = e.ref(""), i = e.ref({}), w = e.ref(""), g = e.ref(null), F = e.ref(!1), A = e.ref([]), V = e.ref([]), o = e.ref([]), O = e.ref(""), q = e.ref(""), p = e.ref(!1), r = e.computed({ get: () => Ue[b.value] || "", set: (a) => {
      Ue[b.value] = a;
    } }), m = e.ref([]), C = e.ref(null), b = e.computed(() => ee.value?.activeLedgerId || ""), W = e.computed(() => ee.value?.data), I = e.computed(() => (W.value?.docs || []).filter((a) => !a.claimId)), H = e.computed(() => [...W.value?.vouchers || []].sort((a, y) => a.date.localeCompare(y.date) || a.no.localeCompare(y.no))), Y = e.computed(() => I.value.filter((a) => a.status === "flagged")), P = e.computed(() => I.value.filter((a) => a.status === "recognized")), j = e.computed(() => I.value.filter((a) => a.direction === "in")), v = e.computed(() => I.value.filter((a) => a.direction === "out")), k = e.computed(() => I.value.filter((a) => !a.voucherId && a.direction !== "unknown" && (F.value || a.status !== "flagged"))), R = e.computed(() => I.value.filter((a) => !a.voucherId && a.direction === "unknown")), d = e.computed(() => [...new Set(H.value.map((a) => a.period).filter(Boolean))].sort().reverse()), f = e.computed(() => H.value.filter((a) => !O.value || a.period === O.value)), c = e.computed(() => f.value.length > 0 && f.value.every((a) => o.value.includes(a.id))), x = e.computed(() => {
      const a = /* @__PURE__ */ new Set();
      for (const y of ee.value?.categories || []) a.add(y);
      for (const y of ee.value?.settings.expense.rules || []) a.add(y.category);
      for (const y of W.value?.docs || []) y.category && a.add(y.category);
      return [...a];
    }), M = e.computed(() => (C.value?.lines || []).reduce((a, y) => a + Math.round((Number(y.debit) || 0) * 100), 0) / 100), te = e.computed(() => (C.value?.lines || []).reduce((a, y) => a + Math.round((Number(y.credit) || 0) * 100), 0) / 100), $ = e.computed(() => (C.value?.lines.length || 0) >= 2 && Math.abs(M.value - te.value) < 5e-3 && M.value > 0), z = [
      { key: "upload", title: t.t("上传票据"), hint: t.t("发票、电子客票、银行回单，版式规则读字段，读不全的交给模型补并回原文核对") },
      { key: "check", title: t.t("识别校验"), hint: t.t("金额与税额、税号校验位、抬头、重复票、日期逐张校验") },
      { key: "generate", title: t.t("生成凭证草稿"), hint: t.t("按固定分录规则生成记账凭证草稿") },
      { key: "review", title: t.t("审核凭证"), hint: t.t("财务逐张核对分录，改完审核") },
      { key: "export", title: t.t("导出"), hint: t.t("凭证导入文件 + 识别校验报告 + 异常票据清单") }
    ], n = e.computed(() => {
      const a = (B, G, oe) => D.value === B ? { state: "running" } : i.value[B] ? { state: "failed", error: i.value[B] } : G ? { state: "done", summary: oe } : { state: "todo" }, y = H.value.filter((B) => B.status === "reviewed").length;
      return {
        upload: a("upload", I.value.length > 0, t.t("{n} 张票据", { n: I.value.length })),
        check: a("check", I.value.length > 0 && !P.value.length, t.t("{a} 张已确认，{b} 张异常", { a: I.value.filter((B) => B.status === "confirmed").length, b: Y.value.length })),
        generate: a("generate", H.value.length > 0 && !k.value.length, t.t("{n} 张凭证草稿", { n: H.value.length })),
        review: a("review", H.value.length > 0 && y === H.value.length, t.t("{n} 张已审核", { n: y })),
        export: a("export", !!r.value, Ae(r.value))
      };
    }), N = e.computed(() => z.find((a) => n.value[a.key].state !== "done")?.key || "export");
    e.watch(w, (a) => {
      const y = I.value.find((B) => B.id === a);
      g.value = y ? { kind: y.kind, direction: y.direction, invoiceNo: y.invoiceNo, date: y.date, sellerName: y.sellerName, sellerTaxId: y.sellerTaxId, buyerName: y.buyerName, buyerTaxId: y.buyerTaxId, amount: y.amount, tax: y.tax, total: y.total, category: y.category, payer: y.payer, payee: y.payee, purpose: y.purpose } : null;
    });
    function S(a) {
      return { vat_special: t.t("专票"), vat_normal: t.t("普票"), e_ticket: t.t("客票"), bank_receipt: t.t("回单"), receipt: t.t("收据"), other: t.t("其他") }[a];
    }
    function Z(a) {
      return a === "in" ? t.t("进项") : a === "out" ? t.t("销项") : "—";
    }
    function ae(a) {
      return { recognized: t.t("已识别"), confirmed: t.t("已确认"), flagged: t.t("异常") }[a];
    }
    function pe(a) {
      return a === "flagged" ? "bad" : a === "confirmed" ? "ok" : "warn";
    }
    function E(a, y) {
      const B = a.fieldSource?.[y];
      return B === "rule" ? t.t("规则") : B === "model" ? t.t("模型") : B === "manual" ? t.t("手工") : "";
    }
    function K(a) {
      return a.kind === "bank_receipt" ? a.direction === "in" ? a.payee || "" : a.payer || "" : a.direction === "out" ? a.buyerName || "" : a.sellerName || "";
    }
    function U(a) {
      return a.reduce((y, B) => y + Math.round(B.total * 100), 0) / 100;
    }
    function le(a) {
      const y = a.lines.reduce((G, oe) => G + Math.round(oe.debit * 100), 0), B = a.lines.reduce((G, oe) => G + Math.round(oe.credit * 100), 0);
      return y === B;
    }
    function l(a) {
      w.value = w.value === a.id ? "" : a.id;
    }
    function h() {
      return { summary: "", accountCode: "", debit: 0, credit: 0, aux: "" };
    }
    async function s(a, y) {
      D.value = a, i.value = { ...i.value, [a]: "" }, u.scrollToStep(a);
      try {
        return await y(), await X(), !0;
      } catch (B) {
        return i.value = { ...i.value, [a]: u.errorMessage(B) }, !1;
      } finally {
        D.value = "";
      }
    }
    async function ne(a) {
      V.value = [], await s("upload", async () => {
        const y = await J("doc.import", { paths: a });
        if (V.value = y.failed || [], !y.count && V.value.length) throw new Error(t.t("选的文件都没有读成功，原因见下方"));
        y.flagged && L.warn(t.t("{n} 张票据有异常，请在第 2 步处理", { n: y.flagged }));
      });
    }
    async function Ne(a) {
      g.value && await s("check", async () => {
        const y = await J("doc.update", { id: a, patch: g.value });
        y.staleVoucher && L.warn(t.t("票据已保存。凭证 {p0} 审核过或手工改过，没有自动跟着改，请到第 4 步核对", { p0: y.staleVoucher }));
      });
    }
    async function $e(a) {
      window.confirm(t.t("这张票据有异常提示，确定核对过、按无误处理？")) && await s("check", () => J("doc.update", { id: a.id, patch: { status: "confirmed" } }));
    }
    async function Ke(a) {
      window.confirm(t.t("删除这张票据？对应的凭证草稿会一起删除。")) && (await s("upload", () => J("doc.remove", { id: a })), w.value === a && (w.value = ""));
    }
    async function qe() {
      await s("check", async () => {
        for (const a of P.value) await J("doc.update", { id: a.id, patch: { status: "confirmed" } });
      });
    }
    async function je() {
      await s("generate", async () => {
        const a = await J("voucher.generate", { includeFlagged: F.value });
        A.value = a.skipped || [];
      });
    }
    async function Me(a) {
      const y = [...o.value];
      await s("review", () => J("voucher.review", { ids: y, undo: a })), o.value = [];
    }
    function We(a) {
      o.value = a ? f.value.map((y) => y.id) : [];
    }
    async function Le() {
      m.value.length || (m.value = await J("accounts.list"));
    }
    async function Je(a) {
      await Le(), C.value = { id: a.id, no: a.no, date: a.date, lines: a.lines.map((y) => ({ ...y, aux: y.aux || "" })) };
    }
    async function Ye() {
      await Le(), C.value = { date: be(), lines: [h(), h()] };
    }
    async function Ge() {
      const a = C.value;
      if (!a) return;
      await s("review", () => a.id ? J("voucher.update", { id: a.id, date: a.date, lines: a.lines }) : J("voucher.create", { date: a.date, lines: a.lines })) && (C.value = null);
    }
    async function He(a) {
      window.confirm(t.t("删除这张凭证？")) && (await s("review", () => J("voucher.remove", { id: a })), o.value = o.value.filter((y) => y !== a));
    }
    async function Qe() {
      await s("export", async () => {
        const a = await J("voucher.export", { period: q.value || void 0, onlyReviewed: p.value });
        r.value = a.path;
      });
    }
    function _e(a, y = !1) {
      de(a, y).catch((B) => L.error(u.errorMessage(B)));
    }
    function Xe(a) {
      u.scrollToStep(a);
    }
    return (a, y) => (e.openBlock(), e.createElementBlock("div", ro, [
      e.createVNode(ue, { meta: T.meta }, null, 8, ["meta"]),
      e.createVNode(ce, {
        title: a.$t("凭证处理"),
        metas: z,
        runtime: n.value,
        "current-key": N.value,
        onJump: Xe
      }, null, 8, ["title", "runtime", "current-key"]),
      D.value && e.unref(ve).voucher ? (e.openBlock(), e.createElementBlock("p", co, [
        y[29] || (y[29] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(e.unref(ve).voucher),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", uo, [
        e.createCommentVNode(" ① 上传票据 "),
        e.createVNode(Q, {
          "step-key": "upload",
          index: 0,
          title: z[0].title,
          hint: z[0].hint,
          runtime: n.value.upload
        }, {
          default: e.withCtx(() => [
            e.createVNode(re, {
              kind: "invoice",
              label: a.$t("上传发票、电子客票、银行回单"),
              hint: a.$t("支持 PDF / OFD / XML 电子发票与图片（图片走本机 OCR），可多选"),
              disabled: !!D.value,
              onPicked: ne
            }, null, 8, ["label", "hint", "disabled"]),
            V.value.length ? (e.openBlock(), e.createElementBlock("div", mo, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(a.$t("{n} 个文件没有读成功，其余已导入：", { n: V.value.length })),
                1
                /* TEXT */
              ),
              e.createElementVNode("ul", null, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(V.value, (B, G) => (e.openBlock(), e.createElementBlock(
                    "li",
                    { key: G },
                    e.toDisplayString(B.file) + "：" + e.toDisplayString(B.reason),
                    1
                    /* TEXT */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ])) : e.createCommentVNode("v-if", !0),
            I.value.length ? (e.openBlock(), e.createElementBlock("div", po, [
              e.createElementVNode("table", vo, [
                e.createElementVNode("thead", null, [
                  e.createElementVNode("tr", null, [
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(a.$t("文件")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(a.$t("类型")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(a.$t("方向")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(a.$t("号码")),
                      1
                      /* TEXT */
                    ),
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
                      e.toDisplayString(a.$t("对方")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      yo,
                      e.toDisplayString(a.$t("金额")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      Vo,
                      e.toDisplayString(a.$t("税额")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      go,
                      e.toDisplayString(a.$t("价税合计")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(a.$t("类别")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(a.$t("状态")),
                      1
                      /* TEXT */
                    ),
                    y[30] || (y[30] = e.createElementVNode(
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
                    e.renderList(I.value, (B) => (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      {
                        key: B.id
                      },
                      [
                        e.createElementVNode("tr", {
                          class: e.normalizeClass([{ bad: B.status === "flagged", "fa-open": w.value === B.id }, "fa-row"]),
                          onClick: (G) => l(B)
                        }, [
                          e.createElementVNode("td", {
                            class: "fa-file",
                            title: B.fileName
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(w.value === B.id ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(B.fileName),
                              1
                              /* TEXT */
                            )
                          ], 8, ho),
                          e.createElementVNode(
                            "td",
                            null,
                            e.toDisplayString(S(B.kind)),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "td",
                            null,
                            e.toDisplayString(Z(B.direction)),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "td",
                            null,
                            e.toDisplayString(B.invoiceNo || "—"),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "td",
                            null,
                            e.toDisplayString(B.date || "—"),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("td", {
                            class: "fa-ellip",
                            title: K(B)
                          }, e.toDisplayString(K(B) || "—"), 9, Eo),
                          e.createElementVNode(
                            "td",
                            ko,
                            e.toDisplayString(e.unref(u.fmtMoney)(B.amount)),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "td",
                            fo,
                            e.toDisplayString(e.unref(u.fmtMoney)(B.tax)),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "td",
                            $o,
                            e.toDisplayString(e.unref(u.fmtMoney)(B.total)),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "td",
                            null,
                            e.toDisplayString(B.category),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("td", null, [
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["ss-chip", pe(B.status)])
                              },
                              e.toDisplayString(ae(B.status)),
                              3
                              /* TEXT, CLASS */
                            )
                          ]),
                          e.createElementVNode("td", null, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              onClick: e.withModifiers((G) => Ke(B.id), ["stop"])
                            }, e.toDisplayString(a.$t("删除")), 9, bo)
                          ])
                        ], 10, No),
                        w.value === B.id && g.value ? (e.openBlock(), e.createElementBlock("tr", Do, [
                          e.createElementVNode("td", So, [
                            e.createElementVNode("div", _o, [
                              e.createElementVNode("div", Bo, [
                                e.createElementVNode("label", wo, [
                                  e.createElementVNode(
                                    "span",
                                    null,
                                    e.toDisplayString(a.$t("类型")),
                                    1
                                    /* TEXT */
                                  ),
                                  e.withDirectives(e.createElementVNode(
                                    "select",
                                    {
                                      "onUpdate:modelValue": y[0] || (y[0] = (G) => g.value.kind = G)
                                    },
                                    [
                                      (e.openBlock(), e.createElementBlock(
                                        e.Fragment,
                                        null,
                                        e.renderList(_, (G) => e.createElementVNode("option", {
                                          key: G,
                                          value: G
                                        }, e.toDisplayString(S(G)), 9, Co)),
                                        64
                                        /* STABLE_FRAGMENT */
                                      ))
                                    ],
                                    512
                                    /* NEED_PATCH */
                                  ), [
                                    [e.vModelSelect, g.value.kind]
                                  ])
                                ]),
                                e.createElementVNode("label", To, [
                                  e.createElementVNode(
                                    "span",
                                    null,
                                    e.toDisplayString(a.$t("方向")),
                                    1
                                    /* TEXT */
                                  ),
                                  e.withDirectives(e.createElementVNode(
                                    "select",
                                    {
                                      "onUpdate:modelValue": y[1] || (y[1] = (G) => g.value.direction = G)
                                    },
                                    [
                                      e.createElementVNode(
                                        "option",
                                        Mo,
                                        e.toDisplayString(a.$t("进项")),
                                        1
                                        /* TEXT */
                                      ),
                                      e.createElementVNode(
                                        "option",
                                        Lo,
                                        e.toDisplayString(a.$t("销项")),
                                        1
                                        /* TEXT */
                                      ),
                                      e.createElementVNode(
                                        "option",
                                        Uo,
                                        e.toDisplayString(a.$t("未判断")),
                                        1
                                        /* TEXT */
                                      )
                                    ],
                                    512
                                    /* NEED_PATCH */
                                  ), [
                                    [e.vModelSelect, g.value.direction]
                                  ])
                                ]),
                                e.createElementVNode("label", Po, [
                                  e.createElementVNode("span", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(a.$t("发票号码")),
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode(
                                      "em",
                                      Fo,
                                      e.toDisplayString(E(B, "invoiceNo")),
                                      1
                                      /* TEXT */
                                    )
                                  ]),
                                  e.withDirectives(e.createElementVNode(
                                    "input",
                                    {
                                      "onUpdate:modelValue": y[2] || (y[2] = (G) => g.value.invoiceNo = G),
                                      type: "text"
                                    },
                                    null,
                                    512
                                    /* NEED_PATCH */
                                  ), [
                                    [
                                      e.vModelText,
                                      g.value.invoiceNo,
                                      void 0,
                                      { trim: !0 }
                                    ]
                                  ])
                                ]),
                                e.createElementVNode("label", zo, [
                                  e.createElementVNode("span", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(a.$t("日期")),
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode(
                                      "em",
                                      Ao,
                                      e.toDisplayString(E(B, "date")),
                                      1
                                      /* TEXT */
                                    )
                                  ]),
                                  e.withDirectives(e.createElementVNode(
                                    "input",
                                    {
                                      "onUpdate:modelValue": y[3] || (y[3] = (G) => g.value.date = G),
                                      type: "date"
                                    },
                                    null,
                                    512
                                    /* NEED_PATCH */
                                  ), [
                                    [e.vModelText, g.value.date]
                                  ])
                                ]),
                                e.createElementVNode("label", Io, [
                                  e.createElementVNode("span", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(a.$t("销售方")),
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode(
                                      "em",
                                      Ro,
                                      e.toDisplayString(E(B, "sellerName")),
                                      1
                                      /* TEXT */
                                    )
                                  ]),
                                  e.withDirectives(e.createElementVNode(
                                    "input",
                                    {
                                      "onUpdate:modelValue": y[4] || (y[4] = (G) => g.value.sellerName = G),
                                      type: "text"
                                    },
                                    null,
                                    512
                                    /* NEED_PATCH */
                                  ), [
                                    [
                                      e.vModelText,
                                      g.value.sellerName,
                                      void 0,
                                      { trim: !0 }
                                    ]
                                  ])
                                ]),
                                e.createElementVNode("label", xo, [
                                  e.createElementVNode("span", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(a.$t("销售方税号")),
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode(
                                      "em",
                                      Oo,
                                      e.toDisplayString(E(B, "sellerTaxId")),
                                      1
                                      /* TEXT */
                                    )
                                  ]),
                                  e.withDirectives(e.createElementVNode(
                                    "input",
                                    {
                                      "onUpdate:modelValue": y[5] || (y[5] = (G) => g.value.sellerTaxId = G),
                                      type: "text"
                                    },
                                    null,
                                    512
                                    /* NEED_PATCH */
                                  ), [
                                    [
                                      e.vModelText,
                                      g.value.sellerTaxId,
                                      void 0,
                                      { trim: !0 }
                                    ]
                                  ])
                                ]),
                                e.createElementVNode("label", Ko, [
                                  e.createElementVNode("span", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(a.$t("购买方")),
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode(
                                      "em",
                                      qo,
                                      e.toDisplayString(E(B, "buyerName")),
                                      1
                                      /* TEXT */
                                    )
                                  ]),
                                  e.withDirectives(e.createElementVNode(
                                    "input",
                                    {
                                      "onUpdate:modelValue": y[6] || (y[6] = (G) => g.value.buyerName = G),
                                      type: "text"
                                    },
                                    null,
                                    512
                                    /* NEED_PATCH */
                                  ), [
                                    [
                                      e.vModelText,
                                      g.value.buyerName,
                                      void 0,
                                      { trim: !0 }
                                    ]
                                  ])
                                ]),
                                e.createElementVNode("label", jo, [
                                  e.createElementVNode("span", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(a.$t("购买方税号")),
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode(
                                      "em",
                                      Wo,
                                      e.toDisplayString(E(B, "buyerTaxId")),
                                      1
                                      /* TEXT */
                                    )
                                  ]),
                                  e.withDirectives(e.createElementVNode(
                                    "input",
                                    {
                                      "onUpdate:modelValue": y[7] || (y[7] = (G) => g.value.buyerTaxId = G),
                                      type: "text"
                                    },
                                    null,
                                    512
                                    /* NEED_PATCH */
                                  ), [
                                    [
                                      e.vModelText,
                                      g.value.buyerTaxId,
                                      void 0,
                                      { trim: !0 }
                                    ]
                                  ])
                                ]),
                                e.createElementVNode("label", Jo, [
                                  e.createElementVNode("span", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(a.$t("金额（不含税）")),
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode(
                                      "em",
                                      Yo,
                                      e.toDisplayString(E(B, "amount")),
                                      1
                                      /* TEXT */
                                    )
                                  ]),
                                  e.withDirectives(e.createElementVNode(
                                    "input",
                                    {
                                      "onUpdate:modelValue": y[8] || (y[8] = (G) => g.value.amount = G),
                                      type: "number",
                                      step: "0.01"
                                    },
                                    null,
                                    512
                                    /* NEED_PATCH */
                                  ), [
                                    [
                                      e.vModelText,
                                      g.value.amount,
                                      void 0,
                                      { number: !0 }
                                    ]
                                  ])
                                ]),
                                e.createElementVNode("label", Go, [
                                  e.createElementVNode("span", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(a.$t("税额")),
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode(
                                      "em",
                                      Ho,
                                      e.toDisplayString(E(B, "tax")),
                                      1
                                      /* TEXT */
                                    )
                                  ]),
                                  e.withDirectives(e.createElementVNode(
                                    "input",
                                    {
                                      "onUpdate:modelValue": y[9] || (y[9] = (G) => g.value.tax = G),
                                      type: "number",
                                      step: "0.01"
                                    },
                                    null,
                                    512
                                    /* NEED_PATCH */
                                  ), [
                                    [
                                      e.vModelText,
                                      g.value.tax,
                                      void 0,
                                      { number: !0 }
                                    ]
                                  ])
                                ]),
                                e.createElementVNode("label", Qo, [
                                  e.createElementVNode("span", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(a.$t("价税合计")),
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode(
                                      "em",
                                      Xo,
                                      e.toDisplayString(E(B, "total")),
                                      1
                                      /* TEXT */
                                    )
                                  ]),
                                  e.withDirectives(e.createElementVNode(
                                    "input",
                                    {
                                      "onUpdate:modelValue": y[10] || (y[10] = (G) => g.value.total = G),
                                      type: "number",
                                      step: "0.01"
                                    },
                                    null,
                                    512
                                    /* NEED_PATCH */
                                  ), [
                                    [
                                      e.vModelText,
                                      g.value.total,
                                      void 0,
                                      { number: !0 }
                                    ]
                                  ])
                                ]),
                                e.createElementVNode("label", Zo, [
                                  e.createElementVNode(
                                    "span",
                                    null,
                                    e.toDisplayString(a.$t("费用类别")),
                                    1
                                    /* TEXT */
                                  ),
                                  e.withDirectives(e.createElementVNode(
                                    "select",
                                    {
                                      "onUpdate:modelValue": y[11] || (y[11] = (G) => g.value.category = G)
                                    },
                                    [
                                      (e.openBlock(!0), e.createElementBlock(
                                        e.Fragment,
                                        null,
                                        e.renderList(x.value, (G) => (e.openBlock(), e.createElementBlock("option", {
                                          key: G,
                                          value: G
                                        }, e.toDisplayString(G), 9, ea))),
                                        128
                                        /* KEYED_FRAGMENT */
                                      ))
                                    ],
                                    512
                                    /* NEED_PATCH */
                                  ), [
                                    [e.vModelSelect, g.value.category]
                                  ])
                                ]),
                                B.kind === "bank_receipt" ? (e.openBlock(), e.createElementBlock(
                                  e.Fragment,
                                  { key: 0 },
                                  [
                                    e.createElementVNode("label", ta, [
                                      e.createElementVNode(
                                        "span",
                                        null,
                                        e.toDisplayString(a.$t("付款方")),
                                        1
                                        /* TEXT */
                                      ),
                                      e.withDirectives(e.createElementVNode(
                                        "input",
                                        {
                                          "onUpdate:modelValue": y[12] || (y[12] = (G) => g.value.payer = G),
                                          type: "text"
                                        },
                                        null,
                                        512
                                        /* NEED_PATCH */
                                      ), [
                                        [
                                          e.vModelText,
                                          g.value.payer,
                                          void 0,
                                          { trim: !0 }
                                        ]
                                      ])
                                    ]),
                                    e.createElementVNode("label", la, [
                                      e.createElementVNode(
                                        "span",
                                        null,
                                        e.toDisplayString(a.$t("收款方")),
                                        1
                                        /* TEXT */
                                      ),
                                      e.withDirectives(e.createElementVNode(
                                        "input",
                                        {
                                          "onUpdate:modelValue": y[13] || (y[13] = (G) => g.value.payee = G),
                                          type: "text"
                                        },
                                        null,
                                        512
                                        /* NEED_PATCH */
                                      ), [
                                        [
                                          e.vModelText,
                                          g.value.payee,
                                          void 0,
                                          { trim: !0 }
                                        ]
                                      ])
                                    ]),
                                    e.createElementVNode("label", na, [
                                      e.createElementVNode(
                                        "span",
                                        null,
                                        e.toDisplayString(a.$t("用途")),
                                        1
                                        /* TEXT */
                                      ),
                                      e.withDirectives(e.createElementVNode(
                                        "input",
                                        {
                                          "onUpdate:modelValue": y[14] || (y[14] = (G) => g.value.purpose = G),
                                          type: "text"
                                        },
                                        null,
                                        512
                                        /* NEED_PATCH */
                                      ), [
                                        [
                                          e.vModelText,
                                          g.value.purpose,
                                          void 0,
                                          { trim: !0 }
                                        ]
                                      ])
                                    ])
                                  ],
                                  64
                                  /* STABLE_FRAGMENT */
                                )) : e.createCommentVNode("v-if", !0)
                              ]),
                              e.createElementVNode("div", oa, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-btn primary sm",
                                  disabled: !!D.value,
                                  onClick: (G) => Ne(B.id)
                                }, [
                                  y[31] || (y[31] = e.createElementVNode(
                                    "i",
                                    { class: "ri-save-line" },
                                    null,
                                    -1
                                    /* CACHED */
                                  )),
                                  e.createTextVNode(
                                    e.toDisplayString(a.$t("保存并重新校验")),
                                    1
                                    /* TEXT */
                                  )
                                ], 8, aa),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-btn ghost sm",
                                  onClick: (G) => _e(B.path)
                                }, [
                                  y[32] || (y[32] = e.createElementVNode(
                                    "i",
                                    { class: "ri-external-link-line" },
                                    null,
                                    -1
                                    /* CACHED */
                                  )),
                                  e.createTextVNode(
                                    e.toDisplayString(a.$t("打开原件")),
                                    1
                                    /* TEXT */
                                  )
                                ], 8, sa),
                                B.status === "flagged" ? (e.openBlock(), e.createElementBlock("button", {
                                  key: 0,
                                  type: "button",
                                  class: "ss-btn ghost sm",
                                  disabled: !!D.value,
                                  onClick: (G) => $e(B)
                                }, [
                                  y[33] || (y[33] = e.createElementVNode(
                                    "i",
                                    { class: "ri-check-line" },
                                    null,
                                    -1
                                    /* CACHED */
                                  )),
                                  e.createTextVNode(
                                    e.toDisplayString(a.$t("核对过，按无误处理")),
                                    1
                                    /* TEXT */
                                  )
                                ], 8, ia)) : e.createCommentVNode("v-if", !0),
                                B.model ? (e.openBlock(), e.createElementBlock(
                                  "span",
                                  ra,
                                  e.toDisplayString(a.$t("部分字段由 {p0} 补全（已回原文核对）", { p0: e.unref(ye)(B.model) })),
                                  1
                                  /* TEXT */
                                )) : e.createCommentVNode("v-if", !0)
                              ]),
                              e.createElementVNode("ul", da, [
                                (e.openBlock(!0), e.createElementBlock(
                                  e.Fragment,
                                  null,
                                  e.renderList(B.checks, (G, oe) => (e.openBlock(), e.createElementBlock("li", { key: oe }, [
                                    e.createElementVNode(
                                      "span",
                                      {
                                        class: e.normalizeClass(["ss-chip", e.unref(ge)(G.level)])
                                      },
                                      e.toDisplayString(e.unref(Ve)(G.level)),
                                      3
                                      /* TEXT, CLASS */
                                    ),
                                    e.createTextVNode(
                                      e.toDisplayString(G.message),
                                      1
                                      /* TEXT */
                                    )
                                  ]))),
                                  128
                                  /* KEYED_FRAGMENT */
                                ))
                              ]),
                              B.text ? (e.openBlock(), e.createElementBlock("details", ca, [
                                e.createElementVNode(
                                  "summary",
                                  null,
                                  e.toDisplayString(B.ocr ? a.$t("识别原文（本机 OCR）") : a.$t("识别原文")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode(
                                  "pre",
                                  null,
                                  e.toDisplayString(B.text),
                                  1
                                  /* TEXT */
                                )
                              ])) : e.createCommentVNode("v-if", !0)
                            ])
                          ])
                        ])) : e.createCommentVNode("v-if", !0)
                      ],
                      64
                      /* STABLE_FRAGMENT */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])
            ])) : (e.openBlock(), e.createElementBlock(
              "p",
              ua,
              e.toDisplayString(a.$t("还没有票据。")),
              1
              /* TEXT */
            ))
          ]),
          _: 1
          /* STABLE */
        }, 8, ["title", "hint", "runtime"]),
        e.createCommentVNode(" ② 识别校验 "),
        e.createVNode(Q, {
          "step-key": "check",
          index: 1,
          title: z[1].title,
          hint: z[1].hint,
          runtime: n.value.check
        }, {
          default: e.withCtx(() => [
            e.createElementVNode("div", ma, [
              e.createElementVNode("div", pa, [
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(a.$t("票据")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(I.value.length),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("div", va, [
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(a.$t("异常")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "strong",
                  {
                    class: e.normalizeClass({ "fa-bad": Y.value.length })
                  },
                  e.toDisplayString(Y.value.length),
                  3
                  /* TEXT, CLASS */
                )
              ]),
              e.createElementVNode("div", ya, [
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(a.$t("进项 {n} 张", { n: j.value.length })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(e.unref(u.fmtMoney)(U(j.value))),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("div", Va, [
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(a.$t("销项 {n} 张", { n: v.value.length })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(e.unref(u.fmtMoney)(U(v.value))),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("div", ga, [
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(a.$t("已确认")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(I.value.filter((B) => B.status === "confirmed").length),
                  1
                  /* TEXT */
                )
              ])
            ]),
            Y.value.length ? (e.openBlock(), e.createElementBlock("div", Na, [
              e.createElementVNode(
                "div",
                ha,
                e.toDisplayString(a.$t("异常票据")),
                1
                /* TEXT */
              ),
              e.createElementVNode("ul", Ea, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(Y.value, (B) => (e.openBlock(), e.createElementBlock("li", {
                    key: B.id
                  }, [
                    e.createElementVNode("strong", {
                      onClick: (G) => l(B)
                    }, e.toDisplayString(B.fileName), 9, ka),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(B.checks.filter((G) => G.level === "error").map((G) => G.message).join(" / ")),
                      1
                      /* TEXT */
                    )
                  ]))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ])) : I.value.length ? (e.openBlock(), e.createElementBlock("p", fa, [
              y[34] || (y[34] = e.createElementVNode(
                "i",
                { class: "ri-check-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(a.$t("没有异常票据")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("div", $a, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: !!D.value || !P.value.length,
                onClick: qe
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(D.value === "check" ? "ri-loader-4-line spin" : "ri-check-double-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(a.$t("无异常的票据全部确认无误（{n} 张）", { n: P.value.length })),
                  1
                  /* TEXT */
                )
              ], 8, ba)
            ])
          ]),
          _: 1
          /* STABLE */
        }, 8, ["title", "hint", "runtime"]),
        e.createCommentVNode(" ③ 生成凭证草稿 "),
        e.createVNode(Q, {
          "step-key": "generate",
          index: 2,
          title: z[2].title,
          hint: z[2].hint,
          runtime: n.value.generate
        }, {
          default: e.withCtx(() => [
            e.createElementVNode("div", Da, [
              e.createElementVNode("label", Sa, [
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": y[15] || (y[15] = (B) => F.value = B),
                    type: "checkbox"
                  },
                  null,
                  512
                  /* NEED_PATCH */
                ), [
                  [e.vModelCheckbox, F.value]
                ]),
                e.createTextVNode(
                  e.toDisplayString(a.$t("包含异常票据")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: !!D.value || !k.value.length,
                onClick: je
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(D.value === "generate" ? "ri-loader-4-line spin" : "ri-bill-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(a.$t("为 {n} 张票据生成凭证", { n: k.value.length })),
                  1
                  /* TEXT */
                )
              ], 8, _a),
              e.createElementVNode(
                "span",
                Ba,
                e.toDisplayString(a.$t("分录按固定规则生成（进项专票拆税额、普票全额入费用、销项拆收入与销项税），不经过模型")),
                1
                /* TEXT */
              )
            ]),
            R.value.length ? (e.openBlock(), e.createElementBlock("p", wa, [
              y[35] || (y[35] = e.createElementVNode(
                "i",
                { class: "ri-information-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(a.$t("{n} 张票据分不清是进项还是销项，不能生成凭证。请在第 1 步点开它，选好「方向」：{p0}", { n: R.value.length, p0: R.value.slice(0, 5).map((B) => B.fileName).join(" / ") })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            A.value.length ? (e.openBlock(), e.createElementBlock("ul", Ca, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(A.value, (B, G) => (e.openBlock(), e.createElementBlock("li", { key: G }, [
                  y[36] || (y[36] = e.createElementVNode(
                    "i",
                    { class: "ri-information-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(B),
                    1
                    /* TEXT */
                  )
                ]))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          _: 1
          /* STABLE */
        }, 8, ["title", "hint", "runtime"]),
        e.createCommentVNode(" ④ 审核凭证 "),
        e.createVNode(Q, {
          "step-key": "review",
          index: 3,
          title: z[3].title,
          hint: z[3].hint,
          runtime: n.value.review
        }, {
          default: e.withCtx(() => [
            e.createElementVNode("div", Ta, [
              e.createElementVNode("label", Ma, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(a.$t("期间")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "select",
                  {
                    "onUpdate:modelValue": y[16] || (y[16] = (B) => O.value = B)
                  },
                  [
                    e.createElementVNode(
                      "option",
                      La,
                      e.toDisplayString(a.$t("全部")),
                      1
                      /* TEXT */
                    ),
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(d.value, (B) => (e.openBlock(), e.createElementBlock("option", {
                        key: B,
                        value: B
                      }, e.toDisplayString(B), 9, Ua))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ],
                  512
                  /* NEED_PATCH */
                ), [
                  [e.vModelSelect, O.value]
                ])
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary sm",
                disabled: !!D.value || !o.value.length,
                onClick: y[17] || (y[17] = (B) => Me(!1))
              }, [
                y[37] || (y[37] = e.createElementVNode(
                  "i",
                  { class: "ri-shield-check-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(a.$t("审核选中（{n}）", { n: o.value.length })),
                  1
                  /* TEXT */
                )
              ], 8, Pa),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn ghost sm",
                disabled: !!D.value || !o.value.length,
                onClick: y[18] || (y[18] = (B) => Me(!0))
              }, [
                y[38] || (y[38] = e.createElementVNode(
                  "i",
                  { class: "ri-arrow-go-back-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(a.$t("撤销审核")),
                  1
                  /* TEXT */
                )
              ], 8, Fa),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn ghost sm",
                onClick: Ye
              }, [
                y[39] || (y[39] = e.createElementVNode(
                  "i",
                  { class: "ri-add-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(a.$t("手工新增凭证")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("label", za, [
                e.createElementVNode("input", {
                  type: "checkbox",
                  checked: c.value,
                  onChange: y[19] || (y[19] = (B) => We(B.target.checked))
                }, null, 40, Aa),
                e.createTextVNode(
                  e.toDisplayString(a.$t("全选")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createCommentVNode(" 编辑 / 新增 "),
            C.value ? (e.openBlock(), e.createElementBlock("div", Ia, [
              e.createElementVNode("header", null, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(C.value.id ? a.$t("编辑凭证 {p0}", { p0: C.value.no }) : a.$t("新增凭证")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("label", Ra, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(a.$t("日期")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": y[20] || (y[20] = (B) => C.value.date = B),
                    type: "date"
                  },
                  null,
                  512
                  /* NEED_PATCH */
                ), [
                  [e.vModelText, C.value.date]
                ])
              ]),
              e.createElementVNode("table", xa, [
                e.createElementVNode("thead", null, [
                  e.createElementVNode("tr", null, [
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(a.$t("摘要")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(a.$t("科目")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(a.$t("辅助核算")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      Oa,
                      e.toDisplayString(a.$t("借方")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      Ka,
                      e.toDisplayString(a.$t("贷方")),
                      1
                      /* TEXT */
                    ),
                    y[40] || (y[40] = e.createElementVNode(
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
                    e.renderList(C.value.lines, (B, G) => (e.openBlock(), e.createElementBlock("tr", { key: G }, [
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": (oe) => B.summary = oe,
                          type: "text"
                        }, null, 8, qa), [
                          [e.vModelText, B.summary]
                        ])
                      ]),
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("select", {
                          "onUpdate:modelValue": (oe) => B.accountCode = oe
                        }, [
                          e.createElementVNode(
                            "option",
                            Wa,
                            e.toDisplayString(a.$t("选择科目")),
                            1
                            /* TEXT */
                          ),
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(m.value, (oe) => (e.openBlock(), e.createElementBlock("option", {
                              key: oe.code,
                              value: oe.code
                            }, e.toDisplayString(oe.code) + " " + e.toDisplayString(oe.name), 9, Ja))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ], 8, ja), [
                          [e.vModelSelect, B.accountCode]
                        ])
                      ]),
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": (oe) => B.aux = oe,
                          type: "text"
                        }, null, 8, Ya), [
                          [e.vModelText, B.aux]
                        ])
                      ]),
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": (oe) => B.debit = oe,
                          type: "number",
                          step: "0.01",
                          class: "num"
                        }, null, 8, Ga), [
                          [
                            e.vModelText,
                            B.debit,
                            void 0,
                            { number: !0 }
                          ]
                        ])
                      ]),
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": (oe) => B.credit = oe,
                          type: "number",
                          step: "0.01",
                          class: "num"
                        }, null, 8, Ha), [
                          [
                            e.vModelText,
                            B.credit,
                            void 0,
                            { number: !0 }
                          ]
                        ])
                      ]),
                      e.createElementVNode("td", null, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          onClick: (oe) => C.value.lines.splice(G, 1)
                        }, e.toDisplayString(a.$t("删行")), 9, Qa)
                      ])
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  e.createElementVNode("tr", Xa, [
                    e.createElementVNode("td", Za, [
                      e.createTextVNode(
                        e.toDisplayString(a.$t("合计")) + " ",
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "span",
                        {
                          class: e.normalizeClass(["ss-chip", $.value ? "ok" : "bad"])
                        },
                        e.toDisplayString($.value ? a.$t("借贷平衡") : a.$t("借贷不平")),
                        3
                        /* TEXT, CLASS */
                      )
                    ]),
                    e.createElementVNode(
                      "td",
                      es,
                      e.toDisplayString(e.unref(u.fmtMoney)(M.value)),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "td",
                      ts,
                      e.toDisplayString(e.unref(u.fmtMoney)(te.value)),
                      1
                      /* TEXT */
                    ),
                    y[41] || (y[41] = e.createElementVNode(
                      "td",
                      null,
                      null,
                      -1
                      /* CACHED */
                    ))
                  ])
                ])
              ]),
              e.createElementVNode("div", ls, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn ghost sm",
                  onClick: y[21] || (y[21] = (B) => C.value.lines.push(h()))
                }, [
                  y[42] || (y[42] = e.createElementVNode(
                    "i",
                    { class: "ri-add-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(a.$t("加一行")),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: !!D.value || !$.value,
                  onClick: Ge
                }, [
                  y[43] || (y[43] = e.createElementVNode(
                    "i",
                    { class: "ri-save-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(a.$t("保存")),
                    1
                    /* TEXT */
                  )
                ], 8, ns),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-btn ghost sm",
                    onClick: y[22] || (y[22] = (B) => C.value = null)
                  },
                  e.toDisplayString(a.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(f.value, (B) => (e.openBlock(), e.createElementBlock(
                "div",
                {
                  key: B.id,
                  class: e.normalizeClass(["fa-voucher", { reviewed: B.status === "reviewed" }])
                },
                [
                  e.createElementVNode("div", os, [
                    e.createElementVNode("label", as, [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": y[23] || (y[23] = (G) => o.value = G),
                        type: "checkbox",
                        value: B.id
                      }, null, 8, ss), [
                        [e.vModelCheckbox, o.value]
                      ]),
                      e.createElementVNode(
                        "strong",
                        null,
                        e.toDisplayString(B.no),
                        1
                        /* TEXT */
                      )
                    ]),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(B.date),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["ss-chip", B.status === "reviewed" ? "ok" : "warn"])
                      },
                      e.toDisplayString(B.status === "reviewed" ? a.$t("已审核") : a.$t("草稿")),
                      3
                      /* TEXT, CLASS */
                    ),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["ss-chip", le(B) ? "ok" : "bad"])
                      },
                      e.toDisplayString(le(B) ? a.$t("借贷平衡") : a.$t("借贷不平")),
                      3
                      /* TEXT, CLASS */
                    ),
                    e.createElementVNode(
                      "span",
                      is,
                      e.toDisplayString(B.basis),
                      1
                      /* TEXT */
                    ),
                    y[44] || (y[44] = e.createElementVNode(
                      "span",
                      { class: "grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-link",
                      onClick: (G) => Je(B)
                    }, e.toDisplayString(a.$t("编辑")), 9, rs),
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-link",
                      onClick: (G) => He(B.id)
                    }, e.toDisplayString(a.$t("删除")), 9, ds)
                  ]),
                  e.createElementVNode("table", cs, [
                    e.createElementVNode("thead", null, [
                      e.createElementVNode("tr", null, [
                        e.createElementVNode(
                          "th",
                          null,
                          e.toDisplayString(a.$t("摘要")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "th",
                          null,
                          e.toDisplayString(a.$t("科目")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "th",
                          null,
                          e.toDisplayString(a.$t("辅助核算")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "th",
                          us,
                          e.toDisplayString(a.$t("借方")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "th",
                          ms,
                          e.toDisplayString(a.$t("贷方")),
                          1
                          /* TEXT */
                        )
                      ])
                    ]),
                    e.createElementVNode("tbody", null, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(B.lines, (G, oe) => (e.openBlock(), e.createElementBlock("tr", { key: oe }, [
                          e.createElementVNode(
                            "td",
                            null,
                            e.toDisplayString(G.summary),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "td",
                            null,
                            e.toDisplayString(G.accountCode) + " " + e.toDisplayString(G.accountName),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "td",
                            null,
                            e.toDisplayString(G.aux || ""),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "td",
                            ps,
                            e.toDisplayString(G.debit ? e.unref(u.fmtMoney)(G.debit) : ""),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "td",
                            vs,
                            e.toDisplayString(G.credit ? e.unref(u.fmtMoney)(G.credit) : ""),
                            1
                            /* TEXT */
                          )
                        ]))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ])
                  ])
                ],
                2
                /* CLASS */
              ))),
              128
              /* KEYED_FRAGMENT */
            )),
            f.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "p",
              ys,
              e.toDisplayString(a.$t("还没有凭证。")),
              1
              /* TEXT */
            ))
          ]),
          _: 1
          /* STABLE */
        }, 8, ["title", "hint", "runtime"]),
        e.createCommentVNode(" ⑤ 导出 "),
        e.createVNode(Q, {
          "step-key": "export",
          index: 4,
          title: z[4].title,
          hint: z[4].hint,
          runtime: n.value.export
        }, {
          default: e.withCtx(() => [
            e.createElementVNode("p", Vs, [
              y[45] || (y[45] = e.createElementVNode(
                "i",
                { class: "ri-information-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(a.$t("导出的是通用凭证导入格式，由财务导入自己的财务软件；本工作台不改正式账套。")),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("div", gs, [
              e.createElementVNode("label", Ns, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(a.$t("期间")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "select",
                  {
                    "onUpdate:modelValue": y[24] || (y[24] = (B) => q.value = B)
                  },
                  [
                    e.createElementVNode(
                      "option",
                      hs,
                      e.toDisplayString(a.$t("全部")),
                      1
                      /* TEXT */
                    ),
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(d.value, (B) => (e.openBlock(), e.createElementBlock("option", {
                        key: B,
                        value: B
                      }, e.toDisplayString(B), 9, Es))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ],
                  512
                  /* NEED_PATCH */
                ), [
                  [e.vModelSelect, q.value]
                ])
              ]),
              e.createElementVNode("label", ks, [
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": y[25] || (y[25] = (B) => p.value = B),
                    type: "checkbox"
                  },
                  null,
                  512
                  /* NEED_PATCH */
                ), [
                  [e.vModelCheckbox, p.value]
                ]),
                e.createTextVNode(
                  e.toDisplayString(a.$t("只导出已审核")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: !!D.value || !H.value.length,
                onClick: Qe
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(D.value === "export" ? "ri-loader-4-line spin" : "ri-file-excel-2-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(a.$t("导出凭证与识别校验报告")),
                  1
                  /* TEXT */
                )
              ], 8, fs)
            ]),
            r.value ? (e.openBlock(), e.createElementBlock("div", $s, [
              e.createElementVNode(
                "code",
                bs,
                e.toDisplayString(r.value),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn ghost sm",
                onClick: y[26] || (y[26] = (B) => _e(r.value))
              }, [
                y[46] || (y[46] = e.createElementVNode(
                  "i",
                  { class: "ri-external-link-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(a.$t("打开")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn ghost sm",
                onClick: y[27] || (y[27] = (B) => _e(r.value, !0))
              }, [
                y[47] || (y[47] = e.createElementVNode(
                  "i",
                  { class: "ri-folder-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(a.$t("在文件夹中显示")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            r.value ? (e.openBlock(), e.createBlock(Se, {
              key: 1,
              to: "tax",
              text: a.$t("凭证导出好了，把文件导入你的财务软件。"),
              onGoto: y[28] || (y[28] = (B, G) => a.$emit("goto", B, G))
            }, null, 8, ["text"])) : e.createCommentVNode("v-if", !0)
          ]),
          _: 1
          /* STABLE */
        }, 8, ["title", "hint", "runtime"])
      ])
    ]));
  }
}), Ss = /* @__PURE__ */ se(Ds, [["__scopeId", "data-v-d66a0253"]]), _s = { class: "ss-module" }, Bs = { class: "fa-split" }, ws = { class: "fa-list" }, Cs = { class: "ss-subhead" }, Ts = ["onClick"], Ms = { class: "fa-list__top" }, Ls = { class: "fa-list__meta" }, Us = ["onClick"], Ps = {
  key: 0,
  class: "ss-empty"
}, Fs = { class: "fa-detail" }, zs = { class: "ss-steps" }, As = { class: "ss-actions" }, Is = { class: "fa-seg" }, Rs = ["value"], xs = ["disabled"], Os = { class: "ss-muted" }, Ks = { class: "ss-subhead" }, qs = { class: "ss-table fa-edit" }, js = { class: "num" }, Ws = { class: "num" }, Js = ["onUpdate:modelValue", "onChange"], Ys = ["onUpdate:modelValue"], Gs = ["onUpdate:modelValue"], Hs = ["onClick"], Qs = { class: "ss-grid" }, Xs = { class: "ss-field" }, Zs = { class: "ss-field" }, ei = { class: "ss-field" }, ti = { class: "ss-field" }, li = { class: "ss-field" }, ni = { class: "ss-field" }, oi = { class: "ss-field" }, ai = { class: "ss-field" }, si = { class: "ss-field fa-check" }, ii = { class: "ss-actions" }, ri = { class: "ss-field fa-small" }, di = {
  key: 0,
  class: "ss-table fa-edit"
}, ci = { class: "num" }, ui = { class: "num" }, mi = { class: "num" }, pi = { class: "num" }, vi = { class: "num" }, yi = { class: "num" }, Vi = { class: "num" }, gi = { class: "num" }, Ni = ["onUpdate:modelValue"], hi = ["onUpdate:modelValue"], Ei = ["onUpdate:modelValue"], ki = ["onUpdate:modelValue"], fi = ["onUpdate:modelValue"], $i = ["onUpdate:modelValue"], bi = ["onUpdate:modelValue"], Di = ["onUpdate:modelValue"], Si = ["onUpdate:modelValue"], _i = ["onClick"], Bi = { class: "ss-actions" }, wi = { class: "ss-muted" }, Ci = { class: "ss-actions" }, Ti = ["disabled"], Mi = { class: "ss-muted" }, Li = { class: "ss-kpis" }, Ui = { class: "ss-kpi accent" }, Pi = { class: "ss-kpi" }, Fi = { class: "ss-kpi" }, zi = { class: "ss-kpi" }, Ai = { class: "ss-kpi" }, Ii = {
  key: 0,
  class: "ss-note ok"
}, Ri = { class: "ss-subhead" }, xi = { class: "ss-table" }, Oi = { class: "num" }, Ki = { class: "fa-wrap" }, qi = { class: "num" }, ji = { class: "ss-subhead" }, Wi = { class: "ss-table" }, Ji = { class: "num" }, Yi = { class: "num" }, Gi = { class: "num" }, Hi = { class: "num" }, Qi = { class: "num" }, Xi = { class: "num" }, Zi = { class: "num" }, er = { class: "num" }, tr = { class: "num" }, lr = { class: "num" }, nr = {
  key: 0,
  class: "ss-note ok"
}, or = { class: "fa-finding__head" }, ar = { class: "fa-pre" }, sr = { class: "fa-sugg" }, ir = { class: "ss-actions" }, rr = {
  key: 1,
  class: "ss-muted"
}, dr = { class: "ss-actions" }, cr = ["disabled"], ur = {
  key: 0,
  class: "ss-muted"
}, mr = {
  key: 0,
  class: "fa-note"
}, pr = { class: "ss-actions" }, vr = ["disabled"], yr = {
  key: 0,
  class: "ss-actions"
}, Vr = { class: "fa-path" }, gr = /* @__PURE__ */ e.defineComponent({
  __name: "TaxTab",
  props: {
    meta: {},
    focus: {}
  },
  emits: ["goto"],
  setup(T) {
    const L = T, _ = ie.useNotificationStore(), D = e.computed(() => ee.value?.ledgers.find((E) => E.id === ee.value?.activeLedgerId)?.taxpayerType !== "general"), i = /* @__PURE__ */ new Date(), w = e.ref(D.value ? "quarter" : "month"), g = e.ref(De()), F = e.ref(i.getMonth() < 3 ? i.getFullYear() - 1 : i.getFullYear()), A = e.ref(i.getMonth() < 3 ? 4 : Math.floor(i.getMonth() / 3)), V = e.computed(() => w.value === "month" ? g.value : `${F.value}-Q${A.value}`), o = e.ref(null), O = e.ref([]), q = e.ref(0), p = e.ref([]), r = e.ref(i.getMonth() || 1), m = e.ref(""), C = e.ref(""), b = e.ref({}), W = e.ref(!1), I = e.ref(!1), H = e.computed(() => ee.value?.data.taxRuns || []), Y = e.computed(() => H.value.find((E) => E.id === m.value) || null);
    e.watch(q, (E) => {
      o.value && (o.value.uninvoicedRate = (Number(E) || 0) / 100);
    });
    const P = e.computed(() => Y.value ? [
      { title: t.t("增值税"), lines: Y.value.result.vat },
      { title: t.t("附加税费"), lines: Y.value.result.surcharges },
      { title: t.t("企业所得税（季度预缴）"), lines: Y.value.result.cit }
    ] : []), j = [
      { key: "derive", title: t.t("所属期与取数"), hint: t.t("从票据与账面数据预填，可逐项改") },
      { key: "iit", title: t.t("工资个税"), hint: t.t("导入工资表，按累计预扣法计算") },
      { key: "compute", title: t.t("计算税额"), hint: t.t("增值税、附加税、企业所得税、个税，每行带公式") },
      { key: "check", title: t.t("账税差异与风险预检"), hint: t.t("账面收入 vs 申报、税负率、进项抵扣异常") },
      { key: "note", title: t.t("申报备注（可选）"), hint: t.t("给复核人看的说明，模型只引用算好的数字") },
      { key: "export", title: t.t("导出草稿"), hint: t.t("申报表草稿 + 个税明细 + 风险预检 Excel") }
    ], v = e.computed(() => {
      const E = Y.value, K = (U, le, l) => C.value === U ? { state: "running" } : b.value[U] ? { state: "failed", error: b.value[U] } : le ? { state: "done", summary: l } : { state: "todo" };
      return {
        derive: K("derive", !!o.value || !!E, t.t("所属期 {p0}", { p0: V.value })),
        iit: K("iit", W.value || !!E, t.t("{n} 人", { n: p.value.length })),
        compute: K("compute", !!E, E ? t.t("增值税 {a}，附加 {b}，所得税 {c}", { a: u.fmtMoney(E.result.vatPayable), b: u.fmtMoney(E.result.surchargeTotal), c: u.fmtMoney(E.result.citPayable) }) : ""),
        check: K("check", !!E && (I.value || !E.findings.length), E ? t.t("{n} 项提示", { n: E.findings.length }) : ""),
        note: K("note", !!E?.note),
        export: K("export", !!E?.exportPath, Ae(E?.exportPath))
      };
    }), k = e.computed(() => ke(j, v.value, "export", ["note"]));
    function R() {
      O.value = (o.value?.salesByRate || []).map((E) => Math.round(E.rate * 1e4) / 100), q.value = Math.round((o.value?.uninvoicedRate || 0) * 1e4) / 100;
    }
    function d(E) {
      m.value = E.id;
      const K = E.period.match(/^(\d{4})-Q([1-4])$/);
      K ? (w.value = "quarter", F.value = Number(K[1]), A.value = Number(K[2])) : (w.value = "month", g.value = E.period), o.value = JSON.parse(JSON.stringify(E.inputs)), p.value = JSON.parse(JSON.stringify(E.iitRows || [])), R(), I.value = !1, b.value = {};
    }
    function f(E) {
      const K = H.value.find((le) => le.period === E);
      if (K) {
        d(K);
        return;
      }
      const U = E.match(/^(\d{4})-Q([1-4])$/);
      U ? (w.value = "quarter", F.value = Number(U[1]), A.value = Number(U[2])) : /^\d{4}-\d{2}$/.test(E) && (w.value = "month", g.value = E);
    }
    e.watch(V, (E) => {
      if (Y.value?.period === E) return;
      const K = H.value.find((U) => U.period === E);
      if (K) {
        d(K);
        return;
      }
      m.value = "", o.value = null, p.value = [], W.value = !1, b.value = {};
    }, { flush: "sync" });
    function c() {
      o.value?.salesByRate.push({ rate: D.value ? 0.01 : 0.13, amount: 0, tax: 0 }), R();
    }
    function x(E) {
      o.value?.salesByRate.splice(E, 1), O.value.splice(E, 1);
    }
    function M() {
      W.value = !0, p.value.push({ name: "", salary: 0, insurance: 0, special: 0, ytdSalary: 0, ytdInsurance: 0, ytdSpecial: 0, ytdTaxPaid: 0, monthIndex: r.value });
    }
    async function te(E, K) {
      C.value = E, b.value = { ...b.value, [E]: "" }, u.scrollToStep(E);
      try {
        return await K(), !0;
      } catch (U) {
        return b.value = { ...b.value, [E]: u.errorMessage(U) }, !1;
      } finally {
        C.value = "";
      }
    }
    async function $() {
      await te("derive", async () => {
        o.value = await J("tax.derive", { period: V.value }), R(), m.value = "", I.value = !1;
      });
    }
    async function z(E) {
      await te("iit", async () => {
        if (p.value = await J("tax.importPayroll", { path: E, monthIndex: r.value }), W.value = !0, !p.value.length) throw new Error(t.t("工资表里没有读到人员"));
      });
    }
    async function n() {
      if (!o.value) return;
      o.value.salesByRate.forEach((K, U) => {
        K.rate = (Number(O.value[U]) || 0) / 100;
      });
      const E = { period: V.value, inputs: o.value, iitRows: p.value.filter((K) => K.name) };
      await te("compute", async () => {
        const K = await J("tax.compute", E);
        await X(), m.value = K.id, I.value = !1;
      });
    }
    async function N() {
      if (!Y.value) return;
      const E = Y.value.id;
      await te("note", async () => {
        await J("tax.note", { id: E }), await X();
      });
    }
    async function S() {
      if (!Y.value) return;
      const E = Y.value.id;
      await te("export", async () => {
        await J("tax.export", { id: E }), await X();
      });
    }
    async function Z(E) {
      if (window.confirm(t.t("删除这份申报草稿？")))
        try {
          await J("tax.remove", { id: E }), m.value === E && (m.value = ""), await X();
        } catch (K) {
          _.error(u.errorMessage(K));
        }
    }
    function ae(E, K = !1) {
      de(E, K).catch((U) => _.error(u.errorMessage(U)));
    }
    function pe(E) {
      u.scrollToStep(E);
    }
    return f(String(L.focus?.period || V.value)), (E, K) => (e.openBlock(), e.createElementBlock("div", _s, [
      e.createVNode(ue, { meta: T.meta }, null, 8, ["meta"]),
      e.createVNode(fe),
      e.createElementVNode("div", Bs, [
        e.createElementVNode("aside", ws, [
          e.createElementVNode(
            "div",
            Cs,
            e.toDisplayString(E.$t("申报草稿")),
            1
            /* TEXT */
          ),
          e.createElementVNode("ul", null, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(H.value, (U) => (e.openBlock(), e.createElementBlock("li", {
                key: U.id,
                class: e.normalizeClass({ active: U.id === m.value }),
                onClick: (le) => d(U)
              }, [
                e.createElementVNode("div", Ms, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(U.period),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["ss-chip", U.findings.some((le) => le.level === "high") ? "bad" : U.findings.length ? "warn" : "ok"])
                    },
                    e.toDisplayString(E.$t("{n} 项提示", { n: U.findings.length })),
                    3
                    /* TEXT, CLASS */
                  )
                ]),
                e.createElementVNode("div", Ls, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(E.$t("增值税 {p0}", { p0: e.unref(u.fmtMoney)(U.result.vatPayable) })),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(e.unref(u.fmtDateTime)(U.createdAt)),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    onClick: e.withModifiers((le) => Z(U.id), ["stop"])
                  }, e.toDisplayString(E.$t("删除")), 9, Us)
                ])
              ], 10, Ts))),
              128
              /* KEYED_FRAGMENT */
            )),
            H.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "li",
              Ps,
              e.toDisplayString(E.$t("还没有申报草稿")),
              1
              /* TEXT */
            ))
          ])
        ]),
        e.createElementVNode("section", Fs, [
          e.createVNode(ce, {
            title: E.$t("算税 {p0}", { p0: V.value }),
            metas: j,
            runtime: v.value,
            "current-key": k.value,
            onJump: pe
          }, null, 8, ["title", "runtime", "current-key"]),
          e.createElementVNode("div", zs, [
            e.createCommentVNode(" ① 所属期与取数 "),
            e.createVNode(Q, {
              "step-key": "derive",
              index: 0,
              title: j[0].title,
              hint: j[0].hint,
              runtime: v.value.derive
            }, {
              default: e.withCtx(() => [
                e.createElementVNode("div", As, [
                  e.createElementVNode("div", Is, [
                    e.createElementVNode(
                      "button",
                      {
                        type: "button",
                        class: e.normalizeClass({ active: w.value === "month" }),
                        onClick: K[0] || (K[0] = (U) => w.value = "month")
                      },
                      e.toDisplayString(E.$t("按月")),
                      3
                      /* TEXT, CLASS */
                    ),
                    e.createElementVNode(
                      "button",
                      {
                        type: "button",
                        class: e.normalizeClass({ active: w.value === "quarter" }),
                        onClick: K[1] || (K[1] = (U) => w.value = "quarter")
                      },
                      e.toDisplayString(E.$t("按季")),
                      3
                      /* TEXT, CLASS */
                    )
                  ]),
                  w.value === "month" ? e.withDirectives((e.openBlock(), e.createElementBlock(
                    "input",
                    {
                      key: 0,
                      "onUpdate:modelValue": K[2] || (K[2] = (U) => g.value = U),
                      type: "month",
                      class: "fa-input"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  )), [
                    [e.vModelText, g.value]
                  ]) : (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.withDirectives(e.createElementVNode(
                        "input",
                        {
                          "onUpdate:modelValue": K[3] || (K[3] = (U) => F.value = U),
                          type: "number",
                          min: "2000",
                          max: "2100",
                          class: "fa-input fa-year"
                        },
                        null,
                        512
                        /* NEED_PATCH */
                      ), [
                        [
                          e.vModelText,
                          F.value,
                          void 0,
                          { number: !0 }
                        ]
                      ]),
                      e.withDirectives(e.createElementVNode(
                        "select",
                        {
                          "onUpdate:modelValue": K[4] || (K[4] = (U) => A.value = U),
                          class: "fa-input"
                        },
                        [
                          (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(4, (U) => e.createElementVNode("option", {
                              key: U,
                              value: U
                            }, e.toDisplayString(E.$t("第 {n} 季度", { n: U })), 9, Rs)),
                            64
                            /* STABLE_FRAGMENT */
                          ))
                        ],
                        512
                        /* NEED_PATCH */
                      ), [
                        [
                          e.vModelSelect,
                          A.value,
                          void 0,
                          { number: !0 }
                        ]
                      ])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn primary",
                    disabled: !!C.value || !V.value,
                    onClick: $
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(C.value === "derive" ? "ri-loader-4-line spin" : "ri-download-2-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(E.$t("从票据与账面取数")),
                      1
                      /* TEXT */
                    )
                  ], 8, xs),
                  e.createElementVNode(
                    "span",
                    Os,
                    e.toDisplayString(E.$t("销项按已识别的销项票据按税率汇总，进项取专票与客票；账面收入、利润取导入的序时账和已审核凭证")),
                    1
                    /* TEXT */
                  )
                ]),
                o.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode(
                      "div",
                      Ks,
                      e.toDisplayString(E.$t("销售额（按税率）")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode("table", qs, [
                      e.createElementVNode("thead", null, [
                        e.createElementVNode("tr", null, [
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(E.$t("税率 / 征收率（%）")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            js,
                            e.toDisplayString(E.$t("不含税销售额")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            Ws,
                            e.toDisplayString(E.$t("税额")),
                            1
                            /* TEXT */
                          ),
                          K[21] || (K[21] = e.createElementVNode(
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
                          e.renderList(o.value.salesByRate, (U, le) => (e.openBlock(), e.createElementBlock("tr", { key: le }, [
                            e.createElementVNode("td", null, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": (l) => O.value[le] = l,
                                type: "number",
                                step: "0.1",
                                onChange: (l) => U.rate = (Number(O.value[le]) || 0) / 100
                              }, null, 40, Js), [
                                [
                                  e.vModelText,
                                  O.value[le],
                                  void 0,
                                  { number: !0 }
                                ]
                              ])
                            ]),
                            e.createElementVNode("td", null, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": (l) => U.amount = l,
                                type: "number",
                                step: "0.01",
                                class: "num"
                              }, null, 8, Ys), [
                                [
                                  e.vModelText,
                                  U.amount,
                                  void 0,
                                  { number: !0 }
                                ]
                              ])
                            ]),
                            e.createElementVNode("td", null, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": (l) => U.tax = l,
                                type: "number",
                                step: "0.01",
                                class: "num"
                              }, null, 8, Gs), [
                                [
                                  e.vModelText,
                                  U.tax,
                                  void 0,
                                  { number: !0 }
                                ]
                              ])
                            ]),
                            e.createElementVNode("td", null, [
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-link",
                                onClick: (l) => x(le)
                              }, e.toDisplayString(E.$t("删行")), 9, Hs)
                            ])
                          ]))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ]),
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn ghost sm",
                      onClick: c
                    }, [
                      K[22] || (K[22] = e.createElementVNode(
                        "i",
                        { class: "ri-add-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(E.$t("加一个税率")),
                        1
                        /* TEXT */
                      )
                    ]),
                    e.createElementVNode("div", Qs, [
                      e.createElementVNode("label", Xs, [
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(E.$t("未开票收入（不含税）")),
                          1
                          /* TEXT */
                        ),
                        e.withDirectives(e.createElementVNode(
                          "input",
                          {
                            "onUpdate:modelValue": K[5] || (K[5] = (U) => o.value.uninvoicedSales = U),
                            type: "number",
                            step: "0.01"
                          },
                          null,
                          512
                          /* NEED_PATCH */
                        ), [
                          [
                            e.vModelText,
                            o.value.uninvoicedSales,
                            void 0,
                            { number: !0 }
                          ]
                        ])
                      ]),
                      e.createElementVNode("label", Zs, [
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(E.$t("未开票收入适用税率（%）")),
                          1
                          /* TEXT */
                        ),
                        e.withDirectives(e.createElementVNode(
                          "input",
                          {
                            "onUpdate:modelValue": K[6] || (K[6] = (U) => q.value = U),
                            type: "number",
                            step: "0.1"
                          },
                          null,
                          512
                          /* NEED_PATCH */
                        ), [
                          [
                            e.vModelText,
                            q.value,
                            void 0,
                            { number: !0 }
                          ]
                        ])
                      ]),
                      e.createElementVNode("label", ei, [
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(E.$t("认证可抵扣进项税额")),
                          1
                          /* TEXT */
                        ),
                        e.withDirectives(e.createElementVNode(
                          "input",
                          {
                            "onUpdate:modelValue": K[7] || (K[7] = (U) => o.value.inputTax = U),
                            type: "number",
                            step: "0.01"
                          },
                          null,
                          512
                          /* NEED_PATCH */
                        ), [
                          [
                            e.vModelText,
                            o.value.inputTax,
                            void 0,
                            { number: !0 }
                          ]
                        ])
                      ]),
                      e.createElementVNode("label", ti, [
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(E.$t("进项税额转出")),
                          1
                          /* TEXT */
                        ),
                        e.withDirectives(e.createElementVNode(
                          "input",
                          {
                            "onUpdate:modelValue": K[8] || (K[8] = (U) => o.value.inputTransferOut = U),
                            type: "number",
                            step: "0.01"
                          },
                          null,
                          512
                          /* NEED_PATCH */
                        ), [
                          [
                            e.vModelText,
                            o.value.inputTransferOut,
                            void 0,
                            { number: !0 }
                          ]
                        ])
                      ]),
                      e.createElementVNode("label", li, [
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(E.$t("上期留抵税额")),
                          1
                          /* TEXT */
                        ),
                        e.withDirectives(e.createElementVNode(
                          "input",
                          {
                            "onUpdate:modelValue": K[9] || (K[9] = (U) => o.value.carriedCredit = U),
                            type: "number",
                            step: "0.01"
                          },
                          null,
                          512
                          /* NEED_PATCH */
                        ), [
                          [
                            e.vModelText,
                            o.value.carriedCredit,
                            void 0,
                            { number: !0 }
                          ]
                        ])
                      ]),
                      e.createElementVNode("label", ni, [
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(E.$t("账面收入（核对账税差异）")),
                          1
                          /* TEXT */
                        ),
                        e.withDirectives(e.createElementVNode(
                          "input",
                          {
                            "onUpdate:modelValue": K[10] || (K[10] = (U) => o.value.bookRevenue = U),
                            type: "number",
                            step: "0.01"
                          },
                          null,
                          512
                          /* NEED_PATCH */
                        ), [
                          [
                            e.vModelText,
                            o.value.bookRevenue,
                            void 0,
                            { number: !0 }
                          ]
                        ])
                      ]),
                      e.createElementVNode("label", oi, [
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(E.$t("本年累计利润总额")),
                          1
                          /* TEXT */
                        ),
                        e.withDirectives(e.createElementVNode(
                          "input",
                          {
                            "onUpdate:modelValue": K[11] || (K[11] = (U) => o.value.profitYtd = U),
                            type: "number",
                            step: "0.01"
                          },
                          null,
                          512
                          /* NEED_PATCH */
                        ), [
                          [
                            e.vModelText,
                            o.value.profitYtd,
                            void 0,
                            { number: !0 }
                          ]
                        ])
                      ]),
                      e.createElementVNode("label", ai, [
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(E.$t("本年已预缴企业所得税")),
                          1
                          /* TEXT */
                        ),
                        e.withDirectives(e.createElementVNode(
                          "input",
                          {
                            "onUpdate:modelValue": K[12] || (K[12] = (U) => o.value.citPaidYtd = U),
                            type: "number",
                            step: "0.01"
                          },
                          null,
                          512
                          /* NEED_PATCH */
                        ), [
                          [
                            e.vModelText,
                            o.value.citPaidYtd,
                            void 0,
                            { number: !0 }
                          ]
                        ])
                      ]),
                      e.createElementVNode("label", si, [
                        e.withDirectives(e.createElementVNode(
                          "input",
                          {
                            "onUpdate:modelValue": K[13] || (K[13] = (U) => o.value.quarterly = U),
                            type: "checkbox"
                          },
                          null,
                          512
                          /* NEED_PATCH */
                        ), [
                          [e.vModelCheckbox, o.value.quarterly]
                        ]),
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(E.$t("按季申报（免征额按 3 个月算）")),
                          1
                          /* TEXT */
                        )
                      ])
                    ])
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createCommentVNode(" ② 个税 "),
            e.createVNode(Q, {
              "step-key": "iit",
              index: 1,
              title: j[1].title,
              hint: j[1].hint,
              runtime: v.value.iit
            }, {
              default: e.withCtx(() => [
                e.createElementVNode("div", ii, [
                  e.createElementVNode("label", ri, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(E.$t("本年第几个月（累计月数）")),
                      1
                      /* TEXT */
                    ),
                    e.withDirectives(e.createElementVNode(
                      "input",
                      {
                        "onUpdate:modelValue": K[14] || (K[14] = (U) => r.value = U),
                        type: "number",
                        min: "1",
                        max: "12"
                      },
                      null,
                      512
                      /* NEED_PATCH */
                    ), [
                      [
                        e.vModelText,
                        r.value,
                        void 0,
                        { number: !0 }
                      ]
                    ])
                  ])
                ]),
                e.createVNode(re, {
                  compact: "",
                  kind: "excel",
                  multi: !1,
                  label: E.$t("导入工资表"),
                  hint: E.$t("需要：姓名、应发工资；可选：个人社保公积金、专项附加扣除、累计收入 / 累计已预扣税额等"),
                  disabled: !!C.value,
                  onPicked: K[15] || (K[15] = (U) => z(U[0]))
                }, null, 8, ["label", "hint", "disabled"]),
                p.value.length ? (e.openBlock(), e.createElementBlock("table", di, [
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
                        ci,
                        e.toDisplayString(E.$t("本月应发")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "th",
                        ui,
                        e.toDisplayString(E.$t("三险一金")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "th",
                        mi,
                        e.toDisplayString(E.$t("专项附加")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "th",
                        pi,
                        e.toDisplayString(E.$t("累计收入（此前）")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "th",
                        vi,
                        e.toDisplayString(E.$t("累计三险一金")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "th",
                        yi,
                        e.toDisplayString(E.$t("累计专项附加")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "th",
                        Vi,
                        e.toDisplayString(E.$t("累计已预扣")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "th",
                        gi,
                        e.toDisplayString(E.$t("月数")),
                        1
                        /* TEXT */
                      ),
                      K[23] || (K[23] = e.createElementVNode(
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
                      e.renderList(p.value, (U, le) => (e.openBlock(), e.createElementBlock("tr", { key: le }, [
                        e.createElementVNode("td", null, [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (l) => U.name = l,
                            type: "text"
                          }, null, 8, Ni), [
                            [
                              e.vModelText,
                              U.name,
                              void 0,
                              { trim: !0 }
                            ]
                          ])
                        ]),
                        e.createElementVNode("td", null, [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (l) => U.salary = l,
                            type: "number",
                            step: "0.01"
                          }, null, 8, hi), [
                            [
                              e.vModelText,
                              U.salary,
                              void 0,
                              { number: !0 }
                            ]
                          ])
                        ]),
                        e.createElementVNode("td", null, [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (l) => U.insurance = l,
                            type: "number",
                            step: "0.01"
                          }, null, 8, Ei), [
                            [
                              e.vModelText,
                              U.insurance,
                              void 0,
                              { number: !0 }
                            ]
                          ])
                        ]),
                        e.createElementVNode("td", null, [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (l) => U.special = l,
                            type: "number",
                            step: "0.01"
                          }, null, 8, ki), [
                            [
                              e.vModelText,
                              U.special,
                              void 0,
                              { number: !0 }
                            ]
                          ])
                        ]),
                        e.createElementVNode("td", null, [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (l) => U.ytdSalary = l,
                            type: "number",
                            step: "0.01"
                          }, null, 8, fi), [
                            [
                              e.vModelText,
                              U.ytdSalary,
                              void 0,
                              { number: !0 }
                            ]
                          ])
                        ]),
                        e.createElementVNode("td", null, [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (l) => U.ytdInsurance = l,
                            type: "number",
                            step: "0.01"
                          }, null, 8, $i), [
                            [
                              e.vModelText,
                              U.ytdInsurance,
                              void 0,
                              { number: !0 }
                            ]
                          ])
                        ]),
                        e.createElementVNode("td", null, [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (l) => U.ytdSpecial = l,
                            type: "number",
                            step: "0.01"
                          }, null, 8, bi), [
                            [
                              e.vModelText,
                              U.ytdSpecial,
                              void 0,
                              { number: !0 }
                            ]
                          ])
                        ]),
                        e.createElementVNode("td", null, [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (l) => U.ytdTaxPaid = l,
                            type: "number",
                            step: "0.01"
                          }, null, 8, Di), [
                            [
                              e.vModelText,
                              U.ytdTaxPaid,
                              void 0,
                              { number: !0 }
                            ]
                          ])
                        ]),
                        e.createElementVNode("td", null, [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (l) => U.monthIndex = l,
                            type: "number",
                            min: "1",
                            max: "12"
                          }, null, 8, Si), [
                            [
                              e.vModelText,
                              U.monthIndex,
                              void 0,
                              { number: !0 }
                            ]
                          ])
                        ]),
                        e.createElementVNode("td", null, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            onClick: (l) => p.value.splice(le, 1)
                          }, e.toDisplayString(E.$t("删行")), 9, _i)
                        ])
                      ]))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])
                ])) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("div", Bi, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn ghost sm",
                    onClick: M
                  }, [
                    K[24] || (K[24] = e.createElementVNode(
                      "i",
                      { class: "ri-user-add-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(E.$t("手工加一人")),
                      1
                      /* TEXT */
                    )
                  ]),
                  e.createElementVNode(
                    "span",
                    wi,
                    e.toDisplayString(E.$t("没有工资可以跳过，个税为 0。")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createCommentVNode(" ③ 计算 "),
            e.createVNode(Q, {
              "step-key": "compute",
              index: 2,
              title: j[2].title,
              hint: j[2].hint,
              runtime: v.value.compute
            }, {
              default: e.withCtx(() => [
                e.createElementVNode("div", Ci, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn primary",
                    disabled: !!C.value || !o.value,
                    onClick: n
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(C.value === "compute" ? "ri-loader-4-line spin" : "ri-calculator-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(E.$t("计算税额")),
                      1
                      /* TEXT */
                    )
                  ], 8, Ti),
                  e.createElementVNode(
                    "span",
                    Mi,
                    e.toDisplayString(E.$t("税率与优惠口径在「设置 → 税务」里改")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "button",
                    {
                      type: "button",
                      class: "ss-link",
                      onClick: K[16] || (K[16] = (U) => E.$emit("goto", "settings"))
                    },
                    e.toDisplayString(E.$t("去设置")),
                    1
                    /* TEXT */
                  )
                ]),
                Y.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("div", Li, [
                      e.createElementVNode("div", Ui, [
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(E.$t("应纳增值税")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(e.unref(u.fmtMoney)(Y.value.result.vatPayable)),
                          1
                          /* TEXT */
                        )
                      ]),
                      e.createElementVNode("div", Pi, [
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(E.$t("附加税费")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(e.unref(u.fmtMoney)(Y.value.result.surchargeTotal)),
                          1
                          /* TEXT */
                        )
                      ]),
                      e.createElementVNode("div", Fi, [
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(E.$t("企业所得税（本期应补）")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(e.unref(u.fmtMoney)(Y.value.result.citPayable)),
                          1
                          /* TEXT */
                        )
                      ]),
                      e.createElementVNode("div", zi, [
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(E.$t("个税代扣")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(e.unref(u.fmtMoney)(Y.value.result.iitTotal)),
                          1
                          /* TEXT */
                        )
                      ]),
                      e.createElementVNode("div", Ai, [
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(E.$t("增值税税负率")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(Y.value.result.burdenRate != null ? e.unref(u.fmtPct)(Y.value.result.burdenRate) : "—"),
                          1
                          /* TEXT */
                        )
                      ])
                    ]),
                    Y.value.result.vatExempt ? (e.openBlock(), e.createElementBlock("p", Ii, [
                      K[25] || (K[25] = e.createElementVNode(
                        "i",
                        { class: "ri-check-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(E.$t("销售额未超过免征额，本期增值税免征")),
                        1
                        /* TEXT */
                      )
                    ])) : e.createCommentVNode("v-if", !0),
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(P.value, (U) => (e.openBlock(), e.createElementBlock("div", {
                        key: U.title
                      }, [
                        e.createElementVNode(
                          "div",
                          Ri,
                          e.toDisplayString(U.title),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode("table", xi, [
                          e.createElementVNode("thead", null, [
                            e.createElementVNode("tr", null, [
                              e.createElementVNode(
                                "th",
                                null,
                                e.toDisplayString(E.$t("项目")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "th",
                                null,
                                e.toDisplayString(E.$t("计算过程")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "th",
                                Oi,
                                e.toDisplayString(E.$t("结果")),
                                1
                                /* TEXT */
                              )
                            ])
                          ]),
                          e.createElementVNode("tbody", null, [
                            (e.openBlock(!0), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(U.lines, (le, l) => (e.openBlock(), e.createElementBlock("tr", { key: l }, [
                                e.createElementVNode(
                                  "td",
                                  null,
                                  e.toDisplayString(le.label),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode(
                                  "td",
                                  Ki,
                                  e.toDisplayString(le.formula),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode(
                                  "td",
                                  qi,
                                  e.toDisplayString(le.value > 0 && le.value < 1 ? e.unref(u.fmtPct)(le.value, 0) : e.unref(u.fmtMoney)(le.value)),
                                  1
                                  /* TEXT */
                                )
                              ]))),
                              128
                              /* KEYED_FRAGMENT */
                            ))
                          ])
                        ])
                      ]))),
                      128
                      /* KEYED_FRAGMENT */
                    )),
                    Y.value.result.iit.length ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.createElementVNode(
                          "div",
                          ji,
                          e.toDisplayString(E.$t("个人所得税（累计预扣法）")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode("table", Wi, [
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
                                Ji,
                                e.toDisplayString(E.$t("累计应纳税所得额")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "th",
                                Yi,
                                e.toDisplayString(E.$t("税率")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "th",
                                Gi,
                                e.toDisplayString(E.$t("速算扣除数")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "th",
                                Hi,
                                e.toDisplayString(E.$t("累计已预扣")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "th",
                                Qi,
                                e.toDisplayString(E.$t("本月应预扣")),
                                1
                                /* TEXT */
                              )
                            ])
                          ]),
                          e.createElementVNode("tbody", null, [
                            (e.openBlock(!0), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(Y.value.result.iit, (U, le) => (e.openBlock(), e.createElementBlock("tr", { key: le }, [
                                e.createElementVNode(
                                  "td",
                                  null,
                                  e.toDisplayString(U.name),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode(
                                  "td",
                                  Xi,
                                  e.toDisplayString(e.unref(u.fmtMoney)(U.taxableYtd)),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode(
                                  "td",
                                  Zi,
                                  e.toDisplayString(U.rate != null ? e.unref(u.fmtPct)(U.rate, 0) : "—"),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode(
                                  "td",
                                  er,
                                  e.toDisplayString(e.unref(u.fmtMoney)(U.quickDeduction)),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode(
                                  "td",
                                  tr,
                                  e.toDisplayString(e.unref(u.fmtMoney)(U.ytdTaxPaid)),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode(
                                  "td",
                                  lr,
                                  e.toDisplayString(e.unref(u.fmtMoney)(U.taxThisMonth)),
                                  1
                                  /* TEXT */
                                )
                              ]))),
                              128
                              /* KEYED_FRAGMENT */
                            ))
                          ])
                        ])
                      ],
                      64
                      /* STABLE_FRAGMENT */
                    )) : e.createCommentVNode("v-if", !0)
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createCommentVNode(" ④ 账税差异与风险预检 "),
            e.createVNode(Q, {
              "step-key": "check",
              index: 3,
              title: j[3].title,
              hint: j[3].hint,
              runtime: v.value.check
            }, {
              default: e.withCtx(() => [
                Y.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    Y.value.findings.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", nr, [
                      K[26] || (K[26] = e.createElementVNode(
                        "i",
                        { class: "ri-check-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(E.$t("没有发现账税差异或风险")),
                        1
                        /* TEXT */
                      )
                    ])),
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(Y.value.findings, (U, le) => (e.openBlock(), e.createElementBlock(
                        "div",
                        {
                          key: le,
                          class: e.normalizeClass(["fa-finding", U.level])
                        },
                        [
                          e.createElementVNode("div", or, [
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["ss-chip", e.unref(ge)(U.level)])
                              },
                              e.toDisplayString(e.unref(Ve)(U.level)),
                              3
                              /* TEXT, CLASS */
                            ),
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(U.title),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode(
                            "p",
                            ar,
                            e.toDisplayString(U.detail),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("p", sr, [
                            K[27] || (K[27] = e.createElementVNode(
                              "i",
                              { class: "ri-lightbulb-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(U.suggestion),
                              1
                              /* TEXT */
                            )
                          ])
                        ],
                        2
                        /* CLASS */
                      ))),
                      128
                      /* KEYED_FRAGMENT */
                    )),
                    e.createElementVNode("div", ir, [
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-btn ghost sm",
                        onClick: K[17] || (K[17] = (U) => I.value = !0)
                      }, [
                        K[28] || (K[28] = e.createElementVNode(
                          "i",
                          { class: "ri-check-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(E.$t("已逐项核对")),
                          1
                          /* TEXT */
                        )
                      ])
                    ])
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : (e.openBlock(), e.createElementBlock(
                  "p",
                  rr,
                  e.toDisplayString(E.$t("先计算税额。")),
                  1
                  /* TEXT */
                ))
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createCommentVNode(" ⑤ 申报备注 "),
            e.createVNode(Q, {
              "step-key": "note",
              index: 4,
              title: j[4].title,
              hint: j[4].hint,
              runtime: v.value.note
            }, {
              default: e.withCtx(() => [
                e.createElementVNode("div", dr, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn primary",
                    disabled: !!C.value || !Y.value,
                    onClick: N
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(C.value === "note" ? "ri-loader-4-line spin" : "ri-quill-pen-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(Y.value?.note ? E.$t("重新生成申报备注") : E.$t("生成申报备注")),
                      1
                      /* TEXT */
                    )
                  ], 8, cr),
                  Y.value?.model ? (e.openBlock(), e.createElementBlock(
                    "span",
                    ur,
                    e.toDisplayString(E.$t("由 {p0} 撰写，数字取自上面的计算结果", { p0: e.unref(ye)(Y.value.model) })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ]),
                Y.value?.note ? (e.openBlock(), e.createElementBlock(
                  "div",
                  mr,
                  e.toDisplayString(Y.value.note),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createCommentVNode(" ⑥ 导出 "),
            e.createVNode(Q, {
              "step-key": "export",
              index: 5,
              title: j[5].title,
              hint: j[5].hint,
              runtime: v.value.export
            }, {
              default: e.withCtx(() => [
                e.createElementVNode("div", pr, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn primary",
                    disabled: !!C.value || !Y.value,
                    onClick: S
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(C.value === "export" ? "ri-loader-4-line spin" : "ri-file-excel-2-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(E.$t("导出申报表草稿")),
                      1
                      /* TEXT */
                    )
                  ], 8, vr)
                ]),
                Y.value?.exportPath ? (e.openBlock(), e.createElementBlock("div", yr, [
                  e.createElementVNode(
                    "code",
                    Vr,
                    e.toDisplayString(Y.value.exportPath),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn ghost sm",
                    onClick: K[18] || (K[18] = (U) => ae(Y.value.exportPath))
                  }, [
                    K[29] || (K[29] = e.createElementVNode(
                      "i",
                      { class: "ri-external-link-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(E.$t("打开")),
                      1
                      /* TEXT */
                    )
                  ]),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn ghost sm",
                    onClick: K[19] || (K[19] = (U) => ae(Y.value.exportPath, !0))
                  }, [
                    K[30] || (K[30] = e.createElementVNode(
                      "i",
                      { class: "ri-folder-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(E.$t("在文件夹中显示")),
                      1
                      /* TEXT */
                    )
                  ])
                ])) : e.createCommentVNode("v-if", !0),
                Y.value ? (e.openBlock(), e.createBlock(Se, {
                  key: 1,
                  to: "filing",
                  payload: { period: Y.value.period },
                  text: E.$t("税额算好了，但还没有报给税务局。"),
                  onGoto: K[20] || (K[20] = (U, le) => E.$emit("goto", U, le))
                }, null, 8, ["payload", "text"])) : e.createCommentVNode("v-if", !0)
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"])
          ])
        ])
      ])
    ]));
  }
}), Nr = /* @__PURE__ */ se(gr, [["__scopeId", "data-v-ca5d9ae9"]]), Te = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue-router"];
if (!Te) throw new Error("宿主模块未就绪：npm:vue-router");
Te.default;
const hr = { class: "ss-module" }, Er = { class: "ss-note warn" }, kr = { class: "ss-panel" }, fr = { class: "ss-muted" }, $r = { class: "fa-deadlines" }, br = {
  key: 0,
  class: "ss-chip ok"
}, Dr = ["title"], Sr = ["title"], _r = { class: "fa-split" }, Br = { class: "fa-list" }, wr = { class: "ss-subhead" }, Cr = ["onClick"], Tr = { class: "fa-list__top" }, Mr = { class: "fa-list__meta" }, Lr = ["onClick"], Ur = {
  key: 0,
  class: "ss-empty"
}, Pr = ["disabled"], Fr = { class: "fa-detail" }, zr = { class: "ss-steps" }, Ar = { class: "ss-grid" }, Ir = { class: "ss-field" }, Rr = { value: "" }, xr = ["value"], Or = { class: "ss-field" }, Kr = { value: "" }, qr = ["value"], jr = {
  key: 0,
  class: "ss-note info"
}, Wr = { class: "ss-actions" }, Jr = ["disabled"], Yr = {
  key: 1,
  class: "ss-table-wrap"
}, Gr = { class: "ss-table" }, Hr = { class: "num" }, Qr = { class: "num" }, Xr = {
  key: 2,
  class: "ss-muted"
}, Zr = {
  key: 0,
  class: "fa-checklist"
}, ed = ["checked", "onChange"], td = {
  key: 1,
  class: "ss-muted"
}, ld = { class: "ss-grid" }, nd = { class: "ss-field" }, od = ["value"], ad = { class: "ss-field" }, sd = { class: "ss-actions" }, id = { class: "fa-url" }, rd = ["disabled"], dd = { class: "fa-inline" }, cd = ["disabled"], ud = {
  key: 0,
  class: "ss-muted"
}, md = { class: "ss-actions" }, pd = ["disabled"], vd = ["disabled"], yd = { class: "ss-muted" }, Vd = ["value"], gd = { class: "ss-actions" }, Nd = { class: "ss-note info" }, hd = {
  key: 0,
  class: "ss-table-wrap"
}, Ed = { class: "ss-table" }, kd = { class: "num" }, fd = { class: "num" }, $d = { class: "num" }, bd = ["value", "onChange"], Dd = { value: "pending" }, Sd = { value: "handed" }, _d = { value: "filed" }, Bd = {
  key: 0,
  value: "paid"
}, wd = ["value", "onChange"], Cd = { class: "num" }, Td = ["value", "onChange"], Md = ["onClick"], Ld = ["onClick"], Ud = {
  key: 2,
  class: "ss-note warn"
}, Pd = /* @__PURE__ */ e.defineComponent({
  __name: "FilingTab",
  props: {
    meta: {},
    focus: {}
  },
  emits: ["goto"],
  setup(T) {
    const L = T, _ = ie.useNotificationStore(), D = Te.useRouter(), i = e.reactive({ checklist: [], provinces: [], portal: "", deadlines: [] }), w = e.computed(() => ee.value?.data), g = e.computed(() => w.value?.filings || []), F = e.computed(() => w.value?.taxRuns || []), A = e.computed(() => w.value?.statements || []), V = e.ref(""), o = e.computed(() => g.value.find((l) => l.id === V.value) || null), O = e.ref(""), q = e.ref(""), p = e.ref(""), r = e.ref({}), m = e.ref(!1), C = e.ref(!1), b = e.ref(""), W = e.reactive({ province: "", url: "" }), I = e.computed(() => !!o.value && i.checklist.every((l) => o.value.checklist[l.key])), H = e.computed(() => (o.value?.items || []).filter((l) => l.status === "paid" && l.paidAmount != null && Math.abs(l.paidAmount - l.amount) >= 0.01).map((l) => R(l.tax))), Y = String(L.focus?.period || "");
    Y && (O.value = F.value.find((l) => l.period === Y)?.id || ""), e.watch(g, (l) => {
      !V.value && l.length && (V.value = (Y ? l.find((h) => h.period === Y) : l[0])?.id || "");
    }, { immediate: !0 }), e.watch(V, () => {
      r.value = {}, b.value = "", m.value = !1, C.value = !1, P();
    }, { immediate: !0 });
    function P() {
      const l = o.value;
      l && (O.value = (F.value.find((h) => h.id === l.taxRunId) || F.value.find((h) => h.period === l.period))?.id || "", q.value = l.statementId || "");
    }
    e.watch(F, (l) => {
      !O.value && !Y && l.length && (O.value = l[0].id);
    }, { immediate: !0 });
    const j = [
      { key: "draft", title: t.t("选申报草稿"), hint: t.t("用「算税」得到的草稿，列出本期要报的税种") },
      { key: "check", title: t.t("申报前核对"), hint: t.t("逐项勾完才能进入电子税务局") },
      { key: "login", title: t.t("登录电子税务局"), hint: t.t("在内置浏览器打开，由你本人扫码或用 CA 登录") },
      { key: "fill", title: t.t("数字员工代填"), hint: t.t("按草稿逐表填写，停在「提交」前") },
      { key: "receipt", title: t.t("提交与回执"), hint: t.t("你本人提交并缴款，回来登记回执号与缴款") }
    ], v = e.computed(() => {
      const l = o.value, h = (ne, Ne, $e) => p.value === ne ? { state: "running" } : r.value[ne] ? { state: "failed", error: r.value[ne] } : Ne ? { state: "done", summary: $e } : { state: "todo" }, s = l ? l.items.filter((ne) => ne.status === "filed" || ne.status === "paid").length : 0;
      return {
        draft: h("draft", !!l, l ? t.t("{p0}，{n} 个税种", { p0: l.period, n: l.items.length }) : ""),
        check: h("check", I.value, t.t("已全部核对")),
        login: h("login", C.value || !!l?.handedAt, t.t("已登录")),
        fill: h("fill", !!l?.handedAt, l?.handedAt ? t.t("{p0} 交给数字员工", { p0: u.fmtDateTime(l.handedAt) }) : ""),
        receipt: h("receipt", !!l && s === l.items.length, l ? t.t("{a}/{b} 已申报", { a: s, b: l.items.length }) : "")
      };
    }), k = e.computed(() => j.find((l) => v.value[l.key].state !== "done")?.key || "receipt");
    function R(l) {
      return { vat: t.t("增值税"), surcharge: t.t("附加税费"), cit: t.t("企业所得税（预缴）"), iit: t.t("个人所得税（扣缴）"), statements: t.t("财务报表报送") }[l];
    }
    function d(l) {
      return { pending: t.t("待申报"), handed: t.t("已交数字员工代填"), filed: t.t("已申报"), paid: t.t("已缴款") }[l];
    }
    function f(l) {
      return l === "paid" || l === "filed" ? "ok" : l === "handed" ? "brand" : "warn";
    }
    function c(l) {
      return { total: l.items.length, filed: l.items.filter((h) => h.status === "filed" || h.status === "paid").length };
    }
    async function x() {
      try {
        Object.assign(i, await J("filing.meta"));
        const l = ee.value?.settings.taxPortal;
        W.province = l?.province || "", W.url = l?.url || "";
      } catch (l) {
        _.error(u.errorMessage(l));
      }
    }
    e.onMounted(x), e.watch(g, () => {
      x();
    });
    async function M(l, h) {
      p.value = l, r.value = { ...r.value, [l]: "" }, u.scrollToStep(l);
      try {
        return await h(), await X(), !0;
      } catch (s) {
        return r.value = { ...r.value, [l]: u.errorMessage(s) }, !1;
      } finally {
        p.value = "";
      }
    }
    async function te() {
      await M("draft", async () => {
        const l = await J("filing.create", { taxRunId: O.value, statementId: q.value || void 0 });
        V.value = l.id;
      });
    }
    async function $(l, h) {
      if (o.value)
        try {
          await J("filing.check", { id: o.value.id, key: l, value: h }), await X();
        } catch (s) {
          _.error(u.errorMessage(s));
        }
    }
    async function z() {
      try {
        await J("settings.patch", { patch: { taxPortal: { province: W.province, url: W.url } } }), await X(), await x();
      } catch (l) {
        _.error(u.errorMessage(l));
      }
    }
    async function n() {
      const l = ee.value?.activeLedgerId || "default";
      if (!await u.openEmbeddedBrowser(i.portal, `finance-etax-${l}`)) {
        _.error(t.t("内置浏览器不可用"));
        return;
      }
      m.value = !0;
    }
    async function N() {
      o.value && await M("fill", async () => {
        b.value = await J("filing.instruction", { id: o.value.id });
      });
    }
    async function S() {
      const l = o.value;
      if (!l) return;
      await M("fill", async () => {
        const s = await J("filing.instruction", { id: l.id });
        b.value = s;
        const ne = window.electronAPI, Ne = await ne.conversation.create({ kind: "single", members: ["general_assistant"], title: t.t("代填申报：{p0} {p1}", { p0: ee.value?.ledgers.find(($e) => $e.id === ee.value?.activeLedgerId)?.name || "", p1: l.period }), initialMessage: s });
        ne.conversation.sendMessage(Ne.id, s), await J("filing.handed", { id: l.id, conversationId: Ne.id });
      }) && _.success(t.t("已交给数字员工代填；填完它会停在提交前请你核对"));
    }
    async function Z(l, h) {
      if (o.value)
        try {
          await J("filing.updateItem", { id: o.value.id, tax: l, patch: h }), await X();
        } catch (s) {
          _.error(u.errorMessage(s));
        }
    }
    async function ae(l) {
      if (!o.value) return;
      const h = await Re("invoice", !1);
      if (h[0])
        try {
          await J("filing.attachReceipt", { id: o.value.id, tax: l, path: h[0] }), await X();
        } catch (s) {
          _.error(u.errorMessage(s));
        }
    }
    async function pe(l) {
      if (window.confirm(t.t("删除 {p0} 的申报记录？（不影响电子税务局里已提交的申报）", { p0: l.period })))
        try {
          await J("filing.remove", { id: l.id }), V.value === l.id && (V.value = ""), await X();
        } catch (h) {
          _.error(u.errorMessage(h));
        }
    }
    async function E() {
      try {
        const l = await J("filing.export");
        await de(l.path, !0);
      } catch (l) {
        _.error(u.errorMessage(l));
      }
    }
    function K(l) {
      de(l).catch((h) => _.error(u.errorMessage(h)));
    }
    async function U(l) {
      try {
        await navigator.clipboard.writeText(l), _.success(t.t("已复制"));
      } catch {
        _.error(t.t("复制失败"));
      }
    }
    function le(l) {
      u.scrollToStep(l);
    }
    return (l, h) => (e.openBlock(), e.createElementBlock("div", hr, [
      e.createVNode(ue, { meta: T.meta }, null, 8, ["meta"]),
      e.createElementVNode("p", Er, [
        h[9] || (h[9] = e.createElementVNode(
          "i",
          { class: "ri-shield-keyhole-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          " " + e.toDisplayString(l.$t("税务局要求本人登录、本人提交。所以流程是：你登录电子税务局 → 数字员工按草稿填表 → 填完停下 → 你核对后亲自点提交。")),
          1
          /* TEXT */
        )
      ]),
      e.createCommentVNode(" 本期申报期限 "),
      e.createElementVNode("section", kr, [
        e.createElementVNode("header", null, [
          e.createElementVNode("strong", null, [
            h[10] || (h[10] = e.createElementVNode(
              "i",
              { class: "ri-calendar-check-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              " " + e.toDisplayString(l.$t("本期申报期限")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode(
            "span",
            fr,
            e.toDisplayString(l.$t("按所属期结束后次月 15 日计算；遇节假日顺延，以电子税务局申报日历为准。")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", $r, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(i.deadlines, (s) => (e.openBlock(), e.createElementBlock(
              "div",
              {
                key: s.tax + s.period,
                class: e.normalizeClass(["fa-deadline", { done: s.done, soon: !s.done && !s.beforeStart && s.daysLeft <= 5, over: !s.done && !s.beforeStart && s.daysLeft < 0 }])
              },
              [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(s.label),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(l.$t("所属期 {p0}", { p0: s.period })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(l.$t("截止 {p0}", { p0: s.due })),
                  1
                  /* TEXT */
                ),
                s.done ? (e.openBlock(), e.createElementBlock(
                  "em",
                  br,
                  e.toDisplayString(l.$t("已申报")),
                  1
                  /* TEXT */
                )) : s.beforeStart ? (e.openBlock(), e.createElementBlock("em", {
                  key: 1,
                  class: "ss-chip",
                  title: l.$t("截止日在建这个账套之前，这里没有记录。在别处报过就不用管。")
                }, e.toDisplayString(l.$t("建账套之前到期")), 9, Dr)) : s.daysLeft < 0 ? (e.openBlock(), e.createElementBlock("em", {
                  key: 2,
                  class: "ss-chip bad",
                  title: l.$t("如果已经报过，在下面的申报记录里登记为「已申报」")
                }, e.toDisplayString(l.$t("过期 {n} 天，还没登记", { n: -s.daysLeft })), 9, Sr)) : (e.openBlock(), e.createElementBlock(
                  "em",
                  {
                    key: 3,
                    class: e.normalizeClass(["ss-chip", s.daysLeft <= 5 ? "warn" : ""])
                  },
                  e.toDisplayString(l.$t("还剩 {n} 天", { n: s.daysLeft })),
                  3
                  /* TEXT, CLASS */
                ))
              ],
              2
              /* CLASS */
            ))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      e.createElementVNode("div", _r, [
        e.createElementVNode("aside", Br, [
          e.createElementVNode(
            "div",
            wr,
            e.toDisplayString(l.$t("申报记录")),
            1
            /* TEXT */
          ),
          e.createElementVNode("ul", null, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(g.value, (s) => (e.openBlock(), e.createElementBlock("li", {
                key: s.id,
                class: e.normalizeClass({ active: s.id === V.value }),
                onClick: (ne) => V.value = s.id
              }, [
                e.createElementVNode("div", Tr, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(s.period),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["ss-chip", c(s).filed === c(s).total ? "ok" : "warn"])
                    },
                    e.toDisplayString(l.$t("{a}/{b} 已申报", { a: c(s).filed, b: c(s).total })),
                    3
                    /* TEXT, CLASS */
                  )
                ]),
                e.createElementVNode("div", Mr, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(e.unref(u.fmtDateTime)(s.createdAt)),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    onClick: e.withModifiers((ne) => pe(s), ["stop"])
                  }, e.toDisplayString(l.$t("删除")), 9, Lr)
                ])
              ], 10, Cr))),
              128
              /* KEYED_FRAGMENT */
            )),
            g.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "li",
              Ur,
              e.toDisplayString(l.$t("还没有申报记录")),
              1
              /* TEXT */
            ))
          ]),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn sm ghost",
            disabled: !g.value.length,
            onClick: E
          }, [
            h[11] || (h[11] = e.createElementVNode(
              "i",
              { class: "ri-file-excel-2-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(l.$t("导出申报台账")),
              1
              /* TEXT */
            )
          ], 8, Pr)
        ]),
        e.createElementVNode("section", Fr, [
          e.createVNode(ce, {
            title: l.$t("申报与缴款"),
            metas: j,
            runtime: v.value,
            "current-key": k.value,
            onJump: le
          }, null, 8, ["title", "runtime", "current-key"]),
          e.createElementVNode("div", zr, [
            e.createCommentVNode(" 1 选草稿 "),
            e.createVNode(Q, {
              "step-key": "draft",
              index: 0,
              title: j[0].title,
              hint: j[0].hint,
              runtime: v.value.draft
            }, {
              default: e.withCtx(() => [
                e.createElementVNode("div", Ar, [
                  e.createElementVNode("label", Ir, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(l.$t("申报草稿（在「算税」里算好的）")),
                      1
                      /* TEXT */
                    ),
                    e.withDirectives(e.createElementVNode(
                      "select",
                      {
                        "onUpdate:modelValue": h[0] || (h[0] = (s) => O.value = s)
                      },
                      [
                        e.createElementVNode(
                          "option",
                          Rr,
                          e.toDisplayString(l.$t("请选择")),
                          1
                          /* TEXT */
                        ),
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(F.value, (s) => (e.openBlock(), e.createElementBlock("option", {
                            key: s.id,
                            value: s.id
                          }, e.toDisplayString(l.$t("{p0}：增值税 {a}，附加 {b}，所得税 {c}，个税 {d}", { p0: s.period, a: e.unref(u.fmtMoney)(s.result.vatPayable), b: e.unref(u.fmtMoney)(s.result.surchargeTotal), c: e.unref(u.fmtMoney)(s.result.citPayable), d: e.unref(u.fmtMoney)(s.result.iitTotal) })), 9, xr))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ],
                      512
                      /* NEED_PATCH */
                    ), [
                      [e.vModelSelect, O.value]
                    ])
                  ]),
                  e.createElementVNode("label", Or, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(l.$t("同时报送财务报表（可选）")),
                      1
                      /* TEXT */
                    ),
                    e.withDirectives(e.createElementVNode(
                      "select",
                      {
                        "onUpdate:modelValue": h[1] || (h[1] = (s) => q.value = s)
                      },
                      [
                        e.createElementVNode(
                          "option",
                          Kr,
                          e.toDisplayString(l.$t("不报送")),
                          1
                          /* TEXT */
                        ),
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(A.value, (s) => (e.openBlock(), e.createElementBlock("option", {
                            key: s.id,
                            value: s.id
                          }, e.toDisplayString(s.period), 9, qr))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ],
                      512
                      /* NEED_PATCH */
                    ), [
                      [e.vModelSelect, q.value]
                    ])
                  ])
                ]),
                F.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", jr, [
                  h[12] || (h[12] = e.createElementVNode(
                    "i",
                    { class: "ri-information-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(l.$t("还没有申报草稿，先到「算税」把税额算好。")) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "button",
                    {
                      type: "button",
                      class: "ss-link",
                      onClick: h[2] || (h[2] = (s) => l.$emit("goto", "tax"))
                    },
                    e.toDisplayString(l.$t("去算税")),
                    1
                    /* TEXT */
                  )
                ])),
                e.createElementVNode("div", Wr, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn primary",
                    disabled: !O.value || !!p.value,
                    onClick: te
                  }, [
                    h[13] || (h[13] = e.createElementVNode(
                      "i",
                      { class: "ri-list-check-2" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(o.value && O.value === o.value.taxRunId ? l.$t("更新待报事项") : l.$t("生成待报事项")),
                      1
                      /* TEXT */
                    )
                  ], 8, Jr)
                ]),
                o.value ? (e.openBlock(), e.createElementBlock("div", Yr, [
                  e.createElementVNode("table", Gr, [
                    e.createElementVNode("thead", null, [
                      e.createElementVNode("tr", null, [
                        e.createElementVNode(
                          "th",
                          null,
                          e.toDisplayString(l.$t("税种")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "th",
                          Hr,
                          e.toDisplayString(l.$t("应纳（补）税额")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "th",
                          null,
                          e.toDisplayString(l.$t("状态")),
                          1
                          /* TEXT */
                        )
                      ])
                    ]),
                    e.createElementVNode("tbody", null, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(o.value.items, (s) => (e.openBlock(), e.createElementBlock("tr", {
                          key: s.tax
                        }, [
                          e.createElementVNode(
                            "td",
                            null,
                            e.toDisplayString(R(s.tax)),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "td",
                            Qr,
                            e.toDisplayString(s.tax === "statements" ? "—" : e.unref(u.fmtMoney)(s.amount)),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("td", null, [
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["ss-chip", f(s.status)])
                              },
                              e.toDisplayString(d(s.status)),
                              3
                              /* TEXT, CLASS */
                            )
                          ])
                        ]))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ])
                  ])
                ])) : e.createCommentVNode("v-if", !0),
                o.value && o.value.items.some((s) => s.tax !== "statements" && !s.amount) ? (e.openBlock(), e.createElementBlock(
                  "p",
                  Xr,
                  e.toDisplayString(l.$t("税额为 0 的税种也要按期申报（零申报），否则算逾期未申报。")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createCommentVNode(" 2 核对清单 "),
            e.createVNode(Q, {
              "step-key": "check",
              index: 1,
              title: j[1].title,
              hint: j[1].hint,
              runtime: v.value.check
            }, {
              default: e.withCtx(() => [
                o.value ? (e.openBlock(), e.createElementBlock("ul", Zr, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(i.checklist, (s) => (e.openBlock(), e.createElementBlock("li", {
                      key: s.key
                    }, [
                      e.createElementVNode("label", null, [
                        e.createElementVNode("input", {
                          type: "checkbox",
                          checked: !!o.value.checklist[s.key],
                          onChange: (ne) => $(s.key, ne.target.checked)
                        }, null, 40, ed),
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(s.label),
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
                  td,
                  e.toDisplayString(l.$t("先生成待报事项")),
                  1
                  /* TEXT */
                ))
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createCommentVNode(" 3 登录 "),
            e.createVNode(Q, {
              "step-key": "login",
              index: 2,
              title: j[2].title,
              hint: j[2].hint,
              runtime: v.value.login
            }, {
              default: e.withCtx(() => [
                e.createElementVNode("div", ld, [
                  e.createElementVNode("label", nd, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(l.$t("所在省份")),
                      1
                      /* TEXT */
                    ),
                    e.withDirectives(e.createElementVNode(
                      "select",
                      {
                        "onUpdate:modelValue": h[3] || (h[3] = (s) => W.province = s),
                        onChange: z
                      },
                      [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(i.provinces, (s) => (e.openBlock(), e.createElementBlock("option", {
                            key: s.code,
                            value: s.code
                          }, e.toDisplayString(s.name), 9, od))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ],
                      544
                      /* NEED_HYDRATION, NEED_PATCH */
                    ), [
                      [e.vModelSelect, W.province]
                    ])
                  ]),
                  e.createElementVNode("label", ad, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(l.$t("或自定义地址")),
                      1
                      /* TEXT */
                    ),
                    e.withDirectives(e.createElementVNode(
                      "input",
                      {
                        "onUpdate:modelValue": h[4] || (h[4] = (s) => W.url = s),
                        type: "text",
                        placeholder: "https://etax.xxx.chinatax.gov.cn",
                        onChange: z
                      },
                      null,
                      544
                      /* NEED_HYDRATION, NEED_PATCH */
                    ), [
                      [
                        e.vModelText,
                        W.url,
                        void 0,
                        { trim: !0 }
                      ]
                    ])
                  ])
                ]),
                e.createElementVNode("div", sd, [
                  e.createElementVNode(
                    "code",
                    id,
                    e.toDisplayString(i.portal),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn primary",
                    disabled: !o.value || !I.value,
                    onClick: n
                  }, [
                    h[14] || (h[14] = e.createElementVNode(
                      "i",
                      { class: "ri-global-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(l.$t("在内置浏览器打开电子税务局")),
                      1
                      /* TEXT */
                    )
                  ], 8, rd),
                  e.createElementVNode("label", dd, [
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": h[5] || (h[5] = (s) => C.value = s),
                      type: "checkbox",
                      disabled: !m.value
                    }, null, 8, cd), [
                      [e.vModelCheckbox, C.value]
                    ]),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(l.$t("我已登录（本人扫码 / CA）")),
                      1
                      /* TEXT */
                    )
                  ])
                ]),
                o.value && !I.value ? (e.openBlock(), e.createElementBlock(
                  "p",
                  ud,
                  e.toDisplayString(l.$t("核对清单全部勾完才能继续。")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createCommentVNode(" 4 数字员工代填 "),
            e.createVNode(Q, {
              "step-key": "fill",
              index: 3,
              title: j[3].title,
              hint: j[3].hint,
              runtime: v.value.fill
            }, {
              default: e.withCtx(() => [
                e.createElementVNode("div", md, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn ghost",
                    disabled: !o.value || !I.value || !!p.value,
                    onClick: N
                  }, [
                    h[15] || (h[15] = e.createElementVNode(
                      "i",
                      { class: "ri-eye-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(l.$t("预览代填清单")),
                      1
                      /* TEXT */
                    )
                  ], 8, pd),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn primary",
                    disabled: !o.value || !I.value || !C.value || !!p.value,
                    onClick: S
                  }, [
                    h[16] || (h[16] = e.createElementVNode(
                      "i",
                      { class: "ri-robot-2-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(l.$t("交给数字员工代填")),
                      1
                      /* TEXT */
                    )
                  ], 8, vd),
                  o.value?.conversationId ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn sm ghost",
                    onClick: h[6] || (h[6] = (s) => e.unref(D).push(`/conversations/${o.value.conversationId}`))
                  }, [
                    h[17] || (h[17] = e.createElementVNode(
                      "i",
                      { class: "ri-eye-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(l.$t("查看代填过程")),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "p",
                  yd,
                  e.toDisplayString(l.$t("数字员工只填写，不点「提交申报」「缴款」；电子税务局预填的数据和草稿不一致时，它会停下来把两边数字列给你。")),
                  1
                  /* TEXT */
                ),
                b.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("textarea", {
                      class: "fa-instruction",
                      readonly: "",
                      value: b.value,
                      rows: "12"
                    }, null, 8, Vd),
                    e.createElementVNode("div", gd, [
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-btn sm ghost",
                        onClick: h[7] || (h[7] = (s) => U(b.value))
                      }, [
                        h[18] || (h[18] = e.createElementVNode(
                          "i",
                          { class: "ri-file-copy-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(l.$t("复制（也可以照着自己填）")),
                          1
                          /* TEXT */
                        )
                      ])
                    ])
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createCommentVNode(" 5 提交与回执 "),
            e.createVNode(Q, {
              "step-key": "receipt",
              index: 4,
              title: j[4].title,
              hint: j[4].hint,
              runtime: v.value.receipt
            }, {
              default: e.withCtx(() => [
                e.createElementVNode("p", Nd, [
                  h[19] || (h[19] = e.createElementVNode(
                    "i",
                    { class: "ri-hand" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(l.$t("在电子税务局核对代填结果无误后，由你本人点「提交申报」并缴款，然后回到这里登记。")),
                    1
                    /* TEXT */
                  )
                ]),
                o.value ? (e.openBlock(), e.createElementBlock("div", hd, [
                  e.createElementVNode("table", Ed, [
                    e.createElementVNode("thead", null, [
                      e.createElementVNode("tr", null, [
                        e.createElementVNode(
                          "th",
                          null,
                          e.toDisplayString(l.$t("税种")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "th",
                          kd,
                          e.toDisplayString(l.$t("应纳税额")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "th",
                          null,
                          e.toDisplayString(l.$t("状态")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "th",
                          null,
                          e.toDisplayString(l.$t("回执号")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "th",
                          fd,
                          e.toDisplayString(l.$t("缴款金额")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "th",
                          null,
                          e.toDisplayString(l.$t("回执")),
                          1
                          /* TEXT */
                        )
                      ])
                    ]),
                    e.createElementVNode("tbody", null, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(o.value.items, (s) => (e.openBlock(), e.createElementBlock("tr", {
                          key: s.tax
                        }, [
                          e.createElementVNode(
                            "td",
                            null,
                            e.toDisplayString(R(s.tax)),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "td",
                            $d,
                            e.toDisplayString(s.tax === "statements" ? "—" : e.unref(u.fmtMoney)(s.amount)),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("td", null, [
                            e.createElementVNode("select", {
                              value: s.status,
                              onChange: (ne) => Z(s.tax, { status: ne.target.value })
                            }, [
                              e.createElementVNode(
                                "option",
                                Dd,
                                e.toDisplayString(d("pending")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "option",
                                Sd,
                                e.toDisplayString(d("handed")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "option",
                                _d,
                                e.toDisplayString(d("filed")),
                                1
                                /* TEXT */
                              ),
                              s.tax !== "statements" ? (e.openBlock(), e.createElementBlock(
                                "option",
                                Bd,
                                e.toDisplayString(d("paid")),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0)
                            ], 40, bd)
                          ]),
                          e.createElementVNode("td", null, [
                            e.createElementVNode("input", {
                              value: s.receiptNo || "",
                              type: "text",
                              onChange: (ne) => Z(s.tax, { receiptNo: ne.target.value })
                            }, null, 40, wd)
                          ]),
                          e.createElementVNode("td", Cd, [
                            s.tax !== "statements" ? (e.openBlock(), e.createElementBlock("input", {
                              key: 0,
                              value: s.paidAmount ?? "",
                              type: "number",
                              step: "0.01",
                              onChange: (ne) => Z(s.tax, { paidAmount: Number(ne.target.value) })
                            }, null, 40, Td)) : e.createCommentVNode("v-if", !0)
                          ]),
                          e.createElementVNode("td", null, [
                            s.receiptPath ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "ss-link",
                              onClick: (ne) => K(s.receiptPath)
                            }, e.toDisplayString(l.$t("查看")), 9, Md)) : e.createCommentVNode("v-if", !0),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              onClick: (ne) => ae(s.tax)
                            }, e.toDisplayString(s.receiptPath ? l.$t("替换") : l.$t("上传回执")), 9, Ld)
                          ])
                        ]))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ])
                  ])
                ])) : e.createCommentVNode("v-if", !0),
                o.value && v.value.receipt.state === "done" ? (e.openBlock(), e.createBlock(Se, {
                  key: 1,
                  to: "statements",
                  text: l.$t("这一期都报完了。"),
                  onGoto: h[8] || (h[8] = (s, ne) => l.$emit("goto", s, ne))
                }, null, 8, ["text"])) : e.createCommentVNode("v-if", !0),
                o.value && H.value.length ? (e.openBlock(), e.createElementBlock("p", Ud, [
                  h[20] || (h[20] = e.createElementVNode(
                    "i",
                    { class: "ri-error-warning-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(l.$t("缴款金额与草稿不一致：{p0}。请确认是电子税务局按预填数据调整了，还是草稿有误。", { p0: H.value.join(e.unref(t.t)("、")) })),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0)
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"])
          ])
        ])
      ])
    ]));
  }
}), Fd = /* @__PURE__ */ se(Pd, [["__scopeId", "data-v-64dd349d"]]), zd = { class: "ss-module" }, Ad = { class: "ss-note info" }, Id = { class: "fa-split" }, Rd = { class: "fa-list" }, xd = { class: "ss-subhead" }, Od = { class: "fa-new" }, Kd = ["placeholder"], qd = ["placeholder"], jd = ["placeholder"], Wd = ["placeholder"], Jd = ["disabled"], Yd = { class: "ss-subhead" }, Gd = ["onClick"], Hd = { class: "fa-list__top" }, Qd = { class: "fa-list__meta" }, Xd = ["onClick"], Zd = {
  key: 0,
  class: "ss-empty"
}, ec = { class: "fa-detail" }, tc = {
  key: 0,
  class: "ss-note info"
}, lc = { class: "ss-steps" }, nc = {
  key: 0,
  class: "ss-muted"
}, oc = {
  key: 1,
  class: "ss-note danger fa-failed"
}, ac = { class: "ss-muted" }, sc = {
  key: 0,
  class: "ss-table-wrap"
}, ic = { class: "ss-table" }, rc = { class: "num" }, dc = { class: "fa-file" }, cc = ["onClick"], uc = ["value", "disabled", "onChange"], mc = ["value"], pc = { class: "num" }, vc = { class: "fa-wrap" }, yc = ["onClick"], Vc = { class: "total" }, gc = { colspan: "3" }, Nc = { class: "num" }, hc = { class: "ss-actions" }, Ec = ["disabled"], kc = {
  key: 1,
  class: "fa-reasons"
}, fc = { class: "ss-actions" }, $c = ["disabled"], bc = ["disabled"], Dc = {
  key: 0,
  class: "ss-muted"
}, Sc = ["disabled"], _c = ["value"], Bc = { class: "ss-actions" }, wc = ["disabled"], Cc = ["disabled"], Tc = { class: "ss-muted" }, Mc = {
  key: 1,
  class: "ss-muted"
}, Lc = { class: "ss-panel" }, Uc = ["disabled"], Pc = {
  key: 0,
  class: "ss-table-wrap"
}, Fc = { class: "ss-table" }, zc = { class: "num" }, Ac = { class: "num" }, Ic = { class: "num" }, Rc = { class: "num" }, xc = {
  key: 1,
  class: "ss-muted"
}, Oc = {
  key: 2,
  class: "ss-actions"
}, Kc = { class: "fa-path" }, qc = /* @__PURE__ */ e.defineComponent({
  __name: "ExpenseTab",
  props: {
    meta: {},
    focus: {}
  },
  emits: ["goto"],
  setup(T) {
    const L = ie.useNotificationStore(), _ = e.reactive({ employee: "", dept: "", level: "", reason: "" }), D = e.ref(""), i = e.ref(""), w = e.ref({}), g = e.ref([]), F = e.ref(""), A = e.ref([]), V = e.computed(() => ee.value?.data.claims || []), o = e.computed(() => V.value.find((n) => n.id === D.value) || null);
    e.watch(V, (n) => {
      n.some((N) => N.id === D.value) || (D.value = n[0]?.id || "");
    }, { immediate: !0 }), e.watch(D, () => {
      w.value = {}, A.value = [];
    });
    const O = [
      { key: "docs", title: t.t("上传单据"), hint: t.t("员工的发票、客票、收据，逐张识别") },
      { key: "review", title: t.t("规则预审"), hint: t.t("标准、额度、票据有效期、重复发票、抬头逐张校验") },
      { key: "decide", title: t.t("财务确认"), hint: t.t("财务看预审意见，点通过或驳回") },
      { key: "notice", title: t.t("通知员工"), hint: t.t("生成通过 / 驳回通知，驳回写明原因") }
    ], q = e.computed(() => {
      const n = o.value, N = (S, Z, ae) => i.value === S ? { state: "running" } : w.value[S] ? { state: "failed", error: w.value[S] } : Z ? { state: "done", summary: ae } : { state: "todo" };
      return {
        docs: N("docs", !!n?.items.length, n ? t.t("{n} 张票据，合计 {p0}", { n: n.items.length, p0: u.fmtMoney(n.total) }) : ""),
        review: N("review", !!n && n.verdict !== "pending", n ? r(n.verdict) : ""),
        decide: N("decide", !!n?.decision, n?.decision === "approved" ? t.t("已通过") : t.t("已驳回")),
        notice: N("notice", !!n?.decision && !!n.notice)
      };
    }), p = e.computed(() => O.find((n) => q.value[n.key].state !== "done")?.key || "notice");
    function r(n) {
      return { pass: t.t("合规"), reject: t.t("建议驳回"), review: t.t("待人工判断"), pending: t.t("未预审") }[n];
    }
    function m(n) {
      return n.decision ? n.decision === "approved" ? t.t("已通过") : t.t("已驳回") : r(n.verdict);
    }
    function C(n) {
      return n.decision ? n.decision === "approved" ? "ok" : "bad" : n.verdict === "pass" ? "ok" : n.verdict === "reject" ? "bad" : n.verdict === "review" ? "warn" : "";
    }
    function b(n) {
      return ee.value?.data.docs.find((N) => N.id === n)?.fileName || n;
    }
    function W(n) {
      const N = /* @__PURE__ */ new Set([...ee.value?.categories || [], ...(ee.value?.settings.expense.rules || []).map((S) => S.category)]);
      return n && N.add(n), [...N];
    }
    async function I(n, N) {
      i.value = n, w.value = { ...w.value, [n]: "" }, u.scrollToStep(n);
      try {
        return await N(), await X(), !0;
      } catch (S) {
        return w.value = { ...w.value, [n]: u.errorMessage(S) }, !1;
      } finally {
        i.value = "";
      }
    }
    async function H() {
      i.value = "create";
      try {
        const n = await J("claim.create", { ..._ });
        await X(), D.value = n.id, Object.assign(_, { employee: "", dept: "", level: "", reason: "" });
      } catch (n) {
        L.error(u.errorMessage(n));
      } finally {
        i.value = "";
      }
    }
    async function Y(n) {
      if (window.confirm(t.t("删除 {p0} 的这张报销单及其票据？", { p0: n.employee })))
        try {
          await J("claim.remove", { id: n.id }), await X();
        } catch (N) {
          L.error(u.errorMessage(N));
        }
    }
    async function P(n) {
      if (!o.value) return;
      const N = o.value.id;
      A.value = [], await I("docs", async () => {
        A.value = (await J("claim.addDocs", { id: N, paths: n })).failed || [];
      });
    }
    async function j() {
      if (!o.value) return;
      const n = o.value.id;
      await I("review", () => J("claim.review", { id: n }));
    }
    async function v(n, N) {
      if (!o.value) return;
      const S = o.value.id;
      await I("review", () => J("claim.setCategory", { id: S, docId: n, category: N }));
    }
    async function k(n) {
      if (!o.value) return;
      const N = o.value.id;
      await I("review", () => J("claim.removeDoc", { id: N, docId: n }));
    }
    async function R(n) {
      if (!o.value) return;
      const N = o.value;
      n === "approved" && N.verdict === "reject" && !window.confirm(t.t("预审建议驳回，确定仍然通过？")) || (await I("decide", () => J("claim.decide", { id: N.id, decision: n })), x());
    }
    async function d() {
      if (!o.value || !window.confirm(t.t("撤销后要重新审核并通知员工，确定撤销？"))) return;
      const n = o.value.id;
      await I("decide", () => J("claim.reopen", { id: n })), x();
    }
    async function f() {
      if (!o.value) return;
      const n = o.value.id;
      await I("notice", () => J("claim.polishNotice", { id: n }));
    }
    async function c() {
      try {
        await navigator.clipboard.writeText(o.value?.notice || ""), L.success(t.t("已复制"));
      } catch (n) {
        L.error(u.errorMessage(n));
      }
    }
    async function x() {
      try {
        g.value = await J("claim.summary");
      } catch (n) {
        L.error(u.errorMessage(n));
      }
    }
    async function M() {
      i.value = "export";
      try {
        F.value = (await J("claim.export")).path;
      } catch (n) {
        L.error(u.errorMessage(n));
      } finally {
        i.value = "";
      }
    }
    function te(n) {
      const N = ee.value?.data.docs.find((S) => S.id === n);
      N && $(N.path);
    }
    function $(n) {
      de(n).catch((N) => L.error(u.errorMessage(N)));
    }
    function z(n) {
      u.scrollToStep(n);
    }
    return e.onMounted(() => {
      x();
    }), (n, N) => (e.openBlock(), e.createElementBlock("div", zd, [
      e.createVNode(ue, { meta: T.meta }, null, 8, ["meta"]),
      e.createElementVNode("p", Ad, [
        N[8] || (N[8] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(n.$t("报销标准、单张上限、月度额度、票据有效期在「设置」里改；预审结论只是意见，通过或驳回由财务点。")) + " ",
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-link",
            onClick: N[0] || (N[0] = (S) => n.$emit("goto", "settings"))
          },
          e.toDisplayString(n.$t("去设置")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("div", Id, [
        e.createElementVNode("aside", Rd, [
          e.createElementVNode(
            "div",
            xd,
            e.toDisplayString(n.$t("新建报销单")),
            1
            /* TEXT */
          ),
          e.createElementVNode("div", Od, [
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": N[1] || (N[1] = (S) => _.employee = S),
              type: "text",
              placeholder: n.$t("报销人")
            }, null, 8, Kd), [
              [
                e.vModelText,
                _.employee,
                void 0,
                { trim: !0 }
              ]
            ]),
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": N[2] || (N[2] = (S) => _.dept = S),
              type: "text",
              placeholder: n.$t("部门")
            }, null, 8, qd), [
              [
                e.vModelText,
                _.dept,
                void 0,
                { trim: !0 }
              ]
            ]),
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": N[3] || (N[3] = (S) => _.level = S),
              type: "text",
              placeholder: n.$t("职级（可空）")
            }, null, 8, jd), [
              [
                e.vModelText,
                _.level,
                void 0,
                { trim: !0 }
              ]
            ]),
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": N[4] || (N[4] = (S) => _.reason = S),
              type: "text",
              placeholder: n.$t("事由")
            }, null, 8, Wd), [
              [
                e.vModelText,
                _.reason,
                void 0,
                { trim: !0 }
              ]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary sm",
              disabled: !_.employee || !!i.value,
              onClick: H
            }, [
              N[9] || (N[9] = e.createElementVNode(
                "i",
                { class: "ri-add-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(n.$t("新建")),
                1
                /* TEXT */
              )
            ], 8, Jd)
          ]),
          e.createElementVNode(
            "div",
            Yd,
            e.toDisplayString(n.$t("报销单")),
            1
            /* TEXT */
          ),
          e.createElementVNode("ul", null, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(V.value, (S) => (e.openBlock(), e.createElementBlock("li", {
                key: S.id,
                class: e.normalizeClass({ active: S.id === D.value }),
                onClick: (Z) => D.value = S.id
              }, [
                e.createElementVNode("div", Hd, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(S.employee),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["ss-chip", C(S)])
                    },
                    e.toDisplayString(m(S)),
                    3
                    /* TEXT, CLASS */
                  )
                ]),
                e.createElementVNode("div", Qd, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(S.dept || "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(e.unref(u.fmtMoney)(S.total)),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(e.unref(u.fmtDate)(S.createdAt)),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    onClick: e.withModifiers((Z) => Y(S), ["stop"])
                  }, e.toDisplayString(n.$t("删除")), 9, Xd)
                ])
              ], 10, Gd))),
              128
              /* KEYED_FRAGMENT */
            )),
            V.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "li",
              Zd,
              e.toDisplayString(n.$t("还没有报销单")),
              1
              /* TEXT */
            ))
          ])
        ]),
        e.createElementVNode("section", ec, [
          o.value ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createVNode(ce, {
                title: n.$t("报销预审：{p0}", { p0: o.value.employee }),
                metas: O,
                runtime: q.value,
                "current-key": p.value,
                onJump: z
              }, null, 8, ["title", "runtime", "current-key"]),
              i.value && e.unref(ve).expense ? (e.openBlock(), e.createElementBlock("p", tc, [
                N[10] || (N[10] = e.createElementVNode(
                  "i",
                  { class: "ri-loader-4-line spin" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(e.unref(ve).expense),
                  1
                  /* TEXT */
                )
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", lc, [
                e.createVNode(Q, {
                  "step-key": "docs",
                  index: 0,
                  title: O[0].title,
                  hint: O[0].hint,
                  runtime: q.value.docs
                }, {
                  default: e.withCtx(() => [
                    e.createVNode(re, {
                      kind: "invoice",
                      label: n.$t("上传报销票据"),
                      disabled: !!i.value || !!o.value.decision,
                      onPicked: P
                    }, null, 8, ["label", "disabled"]),
                    o.value.decision ? (e.openBlock(), e.createElementBlock(
                      "p",
                      nc,
                      e.toDisplayString(n.$t("已有财务结论。要加票据或改类别，先在第 3 步撤销结论。")),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0),
                    A.value.length ? (e.openBlock(), e.createElementBlock("div", oc, [
                      e.createElementVNode(
                        "strong",
                        null,
                        e.toDisplayString(n.$t("{n} 个文件没有读成功，其余已导入：", { n: A.value.length })),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("ul", null, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(A.value, (S, Z) => (e.openBlock(), e.createElementBlock(
                            "li",
                            { key: Z },
                            e.toDisplayString(S.file) + "：" + e.toDisplayString(S.reason),
                            1
                            /* TEXT */
                          ))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])) : e.createCommentVNode("v-if", !0),
                    e.createElementVNode(
                      "p",
                      ac,
                      e.toDisplayString(n.$t("报销人：{a}　部门：{b}　职级：{c}　事由：{d}", { a: o.value.employee, b: o.value.dept || "—", c: o.value.level || "—", d: o.value.reason || "—" })),
                      1
                      /* TEXT */
                    )
                  ]),
                  _: 1
                  /* STABLE */
                }, 8, ["title", "hint", "runtime"]),
                e.createVNode(Q, {
                  "step-key": "review",
                  index: 1,
                  title: O[1].title,
                  hint: O[1].hint,
                  runtime: q.value.review
                }, {
                  default: e.withCtx(() => [
                    o.value.items.length ? (e.openBlock(), e.createElementBlock("div", sc, [
                      e.createElementVNode("table", ic, [
                        e.createElementVNode("thead", null, [
                          e.createElementVNode("tr", null, [
                            e.createElementVNode(
                              "th",
                              null,
                              e.toDisplayString(n.$t("票据")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              null,
                              e.toDisplayString(n.$t("日期")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              null,
                              e.toDisplayString(n.$t("类别")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              rc,
                              e.toDisplayString(n.$t("金额")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              null,
                              e.toDisplayString(n.$t("校验")),
                              1
                              /* TEXT */
                            ),
                            N[11] || (N[11] = e.createElementVNode(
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
                            e.renderList(o.value.items, (S) => (e.openBlock(), e.createElementBlock(
                              "tr",
                              {
                                key: S.docId,
                                class: e.normalizeClass({ bad: S.checks.some((Z) => Z.level === "error") })
                              },
                              [
                                e.createElementVNode("td", dc, [
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "ss-link",
                                    onClick: (Z) => te(S.docId)
                                  }, e.toDisplayString(b(S.docId)), 9, cc)
                                ]),
                                e.createElementVNode(
                                  "td",
                                  null,
                                  e.toDisplayString(S.date || "—"),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode("td", null, [
                                  e.createElementVNode("select", {
                                    value: S.category,
                                    disabled: !!i.value || !!o.value.decision,
                                    onChange: (Z) => v(S.docId, Z.target.value)
                                  }, [
                                    (e.openBlock(!0), e.createElementBlock(
                                      e.Fragment,
                                      null,
                                      e.renderList(W(S.category), (Z) => (e.openBlock(), e.createElementBlock("option", {
                                        key: Z,
                                        value: Z
                                      }, e.toDisplayString(Z), 9, mc))),
                                      128
                                      /* KEYED_FRAGMENT */
                                    ))
                                  ], 40, uc)
                                ]),
                                e.createElementVNode(
                                  "td",
                                  pc,
                                  e.toDisplayString(e.unref(u.fmtMoney)(S.amount)),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode("td", vc, [
                                  (e.openBlock(!0), e.createElementBlock(
                                    e.Fragment,
                                    null,
                                    e.renderList(S.checks, (Z, ae) => (e.openBlock(), e.createElementBlock("div", {
                                      key: ae,
                                      class: "fa-check"
                                    }, [
                                      e.createElementVNode(
                                        "span",
                                        {
                                          class: e.normalizeClass(["ss-chip", e.unref(ge)(Z.level)])
                                        },
                                        e.toDisplayString(e.unref(Ve)(Z.level)),
                                        3
                                        /* TEXT, CLASS */
                                      ),
                                      e.createTextVNode(
                                        e.toDisplayString(Z.message),
                                        1
                                        /* TEXT */
                                      )
                                    ]))),
                                    128
                                    /* KEYED_FRAGMENT */
                                  ))
                                ]),
                                e.createElementVNode("td", null, [
                                  o.value.decision ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("button", {
                                    key: 0,
                                    type: "button",
                                    class: "ss-link",
                                    onClick: (Z) => k(S.docId)
                                  }, e.toDisplayString(n.$t("移除")), 9, yc))
                                ])
                              ],
                              2
                              /* CLASS */
                            ))),
                            128
                            /* KEYED_FRAGMENT */
                          )),
                          e.createElementVNode("tr", Vc, [
                            e.createElementVNode(
                              "td",
                              gc,
                              e.toDisplayString(n.$t("合计")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              Nc,
                              e.toDisplayString(e.unref(u.fmtMoney)(o.value.total)),
                              1
                              /* TEXT */
                            ),
                            N[12] || (N[12] = e.createElementVNode(
                              "td",
                              { colspan: "2" },
                              null,
                              -1
                              /* CACHED */
                            ))
                          ])
                        ])
                      ])
                    ])) : e.createCommentVNode("v-if", !0),
                    e.createElementVNode("div", hc, [
                      e.createElementVNode(
                        "span",
                        {
                          class: e.normalizeClass(["ss-chip", C(o.value)])
                        },
                        e.toDisplayString(n.$t("预审结论：{p0}", { p0: r(o.value.verdict) })),
                        3
                        /* TEXT, CLASS */
                      ),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-btn ghost sm",
                        disabled: !!i.value || !o.value.items.length || !!o.value.decision,
                        onClick: j
                      }, [
                        N[13] || (N[13] = e.createElementVNode(
                          "i",
                          { class: "ri-refresh-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(n.$t("重新预审")),
                          1
                          /* TEXT */
                        )
                      ], 8, Ec)
                    ]),
                    o.value.rejectReasons.length ? (e.openBlock(), e.createElementBlock("ul", kc, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(o.value.rejectReasons, (S, Z) => (e.openBlock(), e.createElementBlock("li", { key: Z }, [
                          N[14] || (N[14] = e.createElementVNode(
                            "i",
                            { class: "ri-close-circle-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(S),
                            1
                            /* TEXT */
                          )
                        ]))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ])) : e.createCommentVNode("v-if", !0)
                  ]),
                  _: 1
                  /* STABLE */
                }, 8, ["title", "hint", "runtime"]),
                e.createVNode(Q, {
                  "step-key": "decide",
                  index: 2,
                  title: O[2].title,
                  hint: O[2].hint,
                  runtime: q.value.decide
                }, {
                  default: e.withCtx(() => [
                    e.createElementVNode("div", fc, [
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-btn primary",
                        disabled: !!i.value || !o.value.items.length || !!o.value.decision,
                        onClick: N[5] || (N[5] = (S) => R("approved"))
                      }, [
                        N[15] || (N[15] = e.createElementVNode(
                          "i",
                          { class: "ri-check-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(n.$t("通过")),
                          1
                          /* TEXT */
                        )
                      ], 8, $c),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-btn danger",
                        disabled: !!i.value || !o.value.items.length || !!o.value.decision,
                        onClick: N[6] || (N[6] = (S) => R("rejected"))
                      }, [
                        N[16] || (N[16] = e.createElementVNode(
                          "i",
                          { class: "ri-close-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(n.$t("驳回")),
                          1
                          /* TEXT */
                        )
                      ], 8, bc),
                      o.value.decision ? (e.openBlock(), e.createElementBlock(
                        "span",
                        Dc,
                        e.toDisplayString(n.$t("{p0}（{p1}）", { p0: o.value.decision === "approved" ? n.$t("已通过") : n.$t("已驳回"), p1: e.unref(u.fmtDateTime)(o.value.decidedAt) })),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      o.value.decision ? (e.openBlock(), e.createElementBlock("button", {
                        key: 1,
                        type: "button",
                        class: "ss-link",
                        disabled: !!i.value,
                        onClick: d
                      }, e.toDisplayString(n.$t("撤销结论")), 9, Sc)) : e.createCommentVNode("v-if", !0)
                    ])
                  ]),
                  _: 1
                  /* STABLE */
                }, 8, ["title", "hint", "runtime"]),
                e.createVNode(Q, {
                  "step-key": "notice",
                  index: 3,
                  title: O[3].title,
                  hint: O[3].hint,
                  runtime: q.value.notice
                }, {
                  default: e.withCtx(() => [
                    e.createElementVNode("textarea", {
                      class: "fa-notice",
                      value: o.value.notice || "",
                      rows: "7",
                      readonly: ""
                    }, null, 8, _c),
                    e.createElementVNode("div", Bc, [
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-btn ghost sm",
                        disabled: !o.value.notice,
                        onClick: c
                      }, [
                        N[17] || (N[17] = e.createElementVNode(
                          "i",
                          { class: "ri-file-copy-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(n.$t("复制")),
                          1
                          /* TEXT */
                        )
                      ], 8, wc),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-btn ghost sm",
                        disabled: !!i.value || !o.value.notice,
                        onClick: f
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(i.value === "notice" ? "ri-loader-4-line spin" : "ri-quill-pen-line")
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createTextVNode(
                          e.toDisplayString(n.$t("润色措辞")),
                          1
                          /* TEXT */
                        )
                      ], 8, Cc),
                      e.createElementVNode(
                        "span",
                        Tc,
                        e.toDisplayString(n.$t("通知只生成文字，由财务自己发给员工；润色不会改动原因条目和金额。")),
                        1
                        /* TEXT */
                      )
                    ])
                  ]),
                  _: 1
                  /* STABLE */
                }, 8, ["title", "hint", "runtime"])
              ])
            ],
            64
            /* STABLE_FRAGMENT */
          )) : (e.openBlock(), e.createElementBlock(
            "p",
            Mc,
            e.toDisplayString(n.$t("先在左边新建一张报销单。")),
            1
            /* TEXT */
          ))
        ])
      ]),
      e.createElementVNode("section", Lc, [
        e.createElementVNode("header", null, [
          e.createElementVNode("strong", null, [
            N[18] || (N[18] = e.createElementVNode(
              "i",
              { class: "ri-building-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              " " + e.toDisplayString(n.$t("费用按部门归集（已通过的报销）")),
              1
              /* TEXT */
            )
          ]),
          N[21] || (N[21] = e.createElementVNode(
            "span",
            { class: "grow" },
            null,
            -1
            /* CACHED */
          )),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn ghost sm",
            onClick: x
          }, [
            N[19] || (N[19] = e.createElementVNode(
              "i",
              { class: "ri-refresh-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(n.$t("刷新")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary sm",
            disabled: !!i.value || !V.value.length,
            onClick: M
          }, [
            N[20] || (N[20] = e.createElementVNode(
              "i",
              { class: "ri-file-excel-2-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(n.$t("导出报销预审")),
              1
              /* TEXT */
            )
          ], 8, Uc)
        ]),
        g.value.length ? (e.openBlock(), e.createElementBlock("div", Pc, [
          e.createElementVNode("table", Fc, [
            e.createElementVNode("thead", null, [
              e.createElementVNode("tr", null, [
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(n.$t("部门")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(n.$t("类别")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  zc,
                  e.toDisplayString(n.$t("张数")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  Ac,
                  e.toDisplayString(n.$t("金额")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createElementVNode("tbody", null, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(g.value, (S, Z) => (e.openBlock(), e.createElementBlock("tr", { key: Z }, [
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(S.dept),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(S.category),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    Ic,
                    e.toDisplayString(S.count),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    Rc,
                    e.toDisplayString(e.unref(u.fmtMoney)(S.amount)),
                    1
                    /* TEXT */
                  )
                ]))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])
        ])) : (e.openBlock(), e.createElementBlock(
          "p",
          xc,
          e.toDisplayString(n.$t("还没有已通过的报销。")),
          1
          /* TEXT */
        )),
        F.value ? (e.openBlock(), e.createElementBlock("div", Oc, [
          e.createElementVNode(
            "code",
            Kc,
            e.toDisplayString(F.value),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn ghost sm",
            onClick: N[7] || (N[7] = (S) => $(F.value))
          }, [
            N[22] || (N[22] = e.createElementVNode(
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
          ])
        ])) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), jc = /* @__PURE__ */ se(qc, [["__scopeId", "data-v-b9b9d0bf"]]), Wc = { class: "ss-module" }, Jc = { class: "fa-sub" }, Yc = { class: "fa-split" }, Gc = { class: "fa-list" }, Hc = { class: "ss-subhead" }, Qc = ["onClick"], Xc = { class: "fa-list__top" }, Zc = { class: "fa-list__meta" }, eu = ["onClick"], tu = {
  key: 0,
  class: "ss-empty"
}, lu = { class: "fa-detail" }, nu = { class: "ss-steps" }, ou = { class: "ss-grid" }, au = { class: "ss-field" }, su = { value: "ar" }, iu = { value: "ap" }, ru = { class: "ss-field" }, du = { class: "ss-field" }, cu = { class: "fa-two" }, uu = { class: "fa-filebox" }, mu = {
  key: 0,
  class: "ss-muted fa-path"
}, pu = { class: "fa-filebox" }, vu = {
  key: 0,
  class: "ss-muted fa-path"
}, yu = { class: "ss-actions" }, Vu = ["disabled"], gu = { class: "ss-muted" }, Nu = { class: "ss-kpis" }, hu = { class: "ss-kpi" }, Eu = { class: "ss-kpi" }, ku = { class: "ss-kpi accent" }, fu = { class: "ss-kpi" }, $u = { class: "ss-field ss-check fa-inline" }, bu = { class: "ss-table-wrap" }, Du = { class: "ss-table" }, Su = { class: "num" }, _u = { class: "num" }, Bu = { class: "num" }, wu = { class: "num" }, Cu = { class: "num" }, Tu = { class: "num" }, Mu = { key: 0 }, Lu = {
  colspan: "9",
  class: "ss-empty"
}, Uu = {
  key: 1,
  class: "ss-muted"
}, Pu = { class: "fa-letter" }, Fu = { class: "ss-actions" }, zu = ["disabled"], Au = { class: "fa-out" }, Iu = { class: "ss-muted" }, Ru = {
  key: 1,
  class: "ss-muted"
}, xu = { class: "fa-split" }, Ou = { class: "fa-list" }, Ku = { class: "ss-subhead" }, qu = ["onClick"], ju = { class: "fa-list__top" }, Wu = { class: "fa-list__meta" }, Ju = { class: "fa-ellipsis" }, Yu = ["onClick"], Gu = {
  key: 0,
  class: "ss-empty"
}, Hu = { class: "fa-detail" }, Qu = { class: "ss-steps" }, Xu = { class: "ss-grid" }, Zu = { class: "ss-field" }, em = { value: "ar" }, tm = { value: "ap" }, lm = { class: "ss-field" }, nm = { class: "ss-field" }, om = { class: "ss-kpis" }, am = { class: "ss-table-wrap" }, sm = { class: "ss-table" }, im = { class: "num" }, rm = { class: "num" }, dm = { class: "num" }, cm = { class: "num" }, um = { class: "num" }, mm = { class: "num" }, pm = {
  key: 1,
  class: "ss-muted"
}, vm = {
  key: 0,
  class: "fa-findings"
}, ym = { class: "fa-pre" }, Vm = { class: "ss-muted" }, gm = {
  key: 1,
  class: "ss-note ok"
}, Nm = { class: "ss-actions" }, hm = { value: "" }, Em = ["value"], km = ["disabled"], fm = ["disabled"], $m = { class: "fa-out" }, bm = { class: "fa-letter" }, Dm = { class: "ss-muted" }, Sm = /* @__PURE__ */ e.defineComponent({
  __name: "ReconcileTab",
  props: {
    meta: {},
    focus: {}
  },
  emits: ["goto"],
  setup(T) {
    const L = ie.useNotificationStore(), _ = e.ref("rec"), D = e.ref(""), i = e.ref({}), w = e.computed(() => ee.value?.data.reconciles || []), g = e.computed(() => ee.value?.data.agings || []), F = e.ref(""), A = e.ref(""), V = e.computed(() => w.value.find((l) => l.id === F.value) || null), o = e.computed(() => g.value.find((l) => l.id === A.value) || null), O = e.ref(!1), q = e.ref(!1);
    e.watch(w, (l) => {
      !F.value && !O.value && l.length && (F.value = l[0].id);
    }, { immediate: !0 }), e.watch(g, (l) => {
      !A.value && !q.value && l.length && (A.value = l[0].id);
    }, { immediate: !0 });
    const p = e.reactive({ side: "ar", counterparty: "", asOf: be(), oursPath: "", theirsPath: "" }), r = e.reactive({ side: "ar", asOf: be(), termsDays: 30 });
    e.watch(F, () => {
      i.value = {}, p.oursPath = "", p.theirsPath = "", Object.assign(p, V.value ? { side: V.value.side, counterparty: V.value.counterparty, asOf: V.value.asOf } : { side: "ar", counterparty: "", asOf: be() }), V.value && (O.value = !1);
    }, { immediate: !0 });
    function m() {
      O.value = !0, F.value = "", u.scrollToStep("rec-setup");
    }
    function C() {
      q.value = !0, A.value = "", u.scrollToStep("age-run");
    }
    const b = e.ref(!0), W = e.ref(""), I = e.ref(""), H = e.ref("");
    e.watch(A, () => {
      A.value && (q.value = !1), W.value = "", I.value = "", H.value = "";
    });
    const Y = [
      { key: "rec-setup", title: t.t("对账设置"), hint: t.t("方向、对方单位、截止日") },
      { key: "rec-files", title: t.t("上传台账与对账单"), hint: t.t("我方往来明细 + 对方发来的对账单") },
      { key: "rec-result", title: t.t("差异结果"), hint: t.t("逐笔比对，自动标记差额") },
      { key: "rec-letter", title: t.t("对账函"), hint: t.t("按差异生成对账函，导出比对表") }
    ], P = [
      { key: "age-run", title: t.t("上传台账"), hint: t.t("应收 / 应付未结明细") },
      { key: "age-buckets", title: t.t("账龄汇总"), hint: t.t("按账龄段和往来单位汇总") },
      { key: "age-warn", title: t.t("逾期预警"), hint: t.t("逾期与长期挂账") },
      { key: "age-dunning", title: t.t("催款函与导出"), hint: t.t("选逾期单位生成催款函") }
    ];
    function j(l, h, s) {
      return D.value === l ? { state: "running" } : i.value[l] ? { state: "failed", error: i.value[l] } : h ? { state: "done", summary: s } : { state: "todo" };
    }
    const v = e.computed(() => ({
      "rec-setup": j("rec-setup", !!V.value || !!p.asOf, p.side === "ar" ? t.t("应收") : t.t("应付")),
      "rec-files": j("rec-files", !!V.value, V.value ? `${V.value.oursFile || ""} / ${V.value.theirsFile || ""}` : ""),
      "rec-result": j("rec-result", !!V.value, V.value ? t.t("{n} 处差异", { n: x(V.value) }) : ""),
      "rec-letter": j("rec-letter", !!V.value?.exportPath)
    })), k = e.computed(() => Y.find((l) => v.value[l.key].state !== "done")?.key || "rec-letter"), R = e.computed(() => ({
      "age-run": j("age-run", !!o.value, o.value?.fileName),
      "age-buckets": j("age-buckets", !!o.value, o.value ? t.t("{n} 家往来单位", { n: o.value.byCounterparty.length }) : ""),
      "age-warn": j("age-warn", !!o.value, o.value ? t.t("{n} 条预警", { n: o.value.warnings.length }) : ""),
      "age-dunning": j("age-dunning", !!I.value || !!H.value)
    })), d = e.computed(() => P.find((l) => R.value[l.key].state !== "done")?.key || "age-dunning"), f = e.computed(() => (V.value?.matches || []).filter((l) => !b.value || l.status !== "matched")), c = e.computed(() => (o.value?.byCounterparty || []).filter((l) => l.overdue > 0).map((l) => l.counterparty));
    function x(l) {
      return l.matches.filter((h) => h.status !== "matched").length;
    }
    function M(l) {
      return { matched: t.t("一致"), amount_diff: t.t("金额不符"), only_ours: t.t("我方有对方无"), only_theirs: t.t("对方有我方无") }[l];
    }
    function te(l) {
      return l === "matched" ? "ok" : l === "amount_diff" ? "bad" : "warn";
    }
    function $(l) {
      return l.split(/[\\/]/).pop() || l;
    }
    async function z(l, h) {
      D.value = l, i.value = { ...i.value, [l]: "" }, u.scrollToStep(l);
      try {
        return await h(), await X(), !0;
      } catch (s) {
        return i.value = { ...i.value, [l]: u.errorMessage(s) }, !1;
      } finally {
        D.value = "";
      }
    }
    async function n() {
      await z("rec-files", async () => {
        const l = await J("rec.run", { side: p.side, oursPath: p.oursPath, theirsPath: p.theirsPath, asOf: p.asOf, counterparty: p.counterparty || void 0 });
        F.value = l.id;
      }), V.value && u.scrollToStep("rec-result");
    }
    async function N() {
      V.value && await z("rec-letter", () => J("rec.export", { id: V.value.id }));
    }
    async function S(l) {
      if (window.confirm(t.t("删除这条对账记录？")))
        try {
          await J("rec.remove", { id: l }), F.value === l && (F.value = ""), await X();
        } catch (h) {
          L.error(u.errorMessage(h));
        }
    }
    async function Z(l) {
      await z("age-run", async () => {
        const h = await J("aging.run", { side: r.side, path: l, asOf: r.asOf, termsDays: r.termsDays });
        A.value = h.id;
      });
    }
    async function ae() {
      if (!(!o.value || !W.value)) {
        D.value = "age-dunning", i.value = { ...i.value, "age-dunning": "" };
        try {
          I.value = await J("aging.dunning", { id: o.value.id, counterparty: W.value });
        } catch (l) {
          i.value = { ...i.value, "age-dunning": u.errorMessage(l) };
        } finally {
          D.value = "";
        }
      }
    }
    async function pe() {
      if (o.value) {
        D.value = "age-dunning", i.value = { ...i.value, "age-dunning": "" };
        try {
          H.value = (await J("aging.export", { id: o.value.id })).path;
        } catch (l) {
          i.value = { ...i.value, "age-dunning": u.errorMessage(l) };
        } finally {
          D.value = "";
        }
      }
    }
    async function E(l) {
      if (window.confirm(t.t("删除这条账龄分析？")))
        try {
          await J("aging.remove", { id: l }), A.value === l && (A.value = ""), await X();
        } catch (h) {
          L.error(u.errorMessage(h));
        }
    }
    async function K(l) {
      try {
        await navigator.clipboard.writeText(l), L.success(t.t("已复制"));
      } catch (h) {
        L.error(u.errorMessage(h));
      }
    }
    function U(l, h = !1) {
      de(l, h).catch((s) => L.error(u.errorMessage(s)));
    }
    function le(l) {
      u.scrollToStep(l);
    }
    return (l, h) => (e.openBlock(), e.createElementBlock("div", Wc, [
      e.createVNode(ue, { meta: T.meta }, null, 8, ["meta"]),
      e.createElementVNode("nav", Jc, [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: e.normalizeClass(["fa-sub__btn", { active: _.value === "rec" }]),
            onClick: h[0] || (h[0] = (s) => _.value = "rec")
          },
          [
            h[18] || (h[18] = e.createElementVNode(
              "i",
              { class: "ri-scales-3-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(l.$t("往来对账")),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        ),
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: e.normalizeClass(["fa-sub__btn", { active: _.value === "aging" }]),
            onClick: h[1] || (h[1] = (s) => _.value = "aging")
          },
          [
            h[19] || (h[19] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(l.$t("账龄分析")),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )
      ]),
      e.createCommentVNode(" 往来对账 "),
      e.withDirectives(e.createElementVNode(
        "div",
        Yc,
        [
          e.createElementVNode("aside", Gc, [
            e.createElementVNode(
              "div",
              Hc,
              e.toDisplayString(l.$t("对账记录")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "button",
              {
                type: "button",
                class: e.normalizeClass(["ss-btn sm", F.value ? "ghost" : "primary"]),
                onClick: m
              },
              [
                h[20] || (h[20] = e.createElementVNode(
                  "i",
                  { class: "ri-add-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(l.$t("新建对账")),
                  1
                  /* TEXT */
                )
              ],
              2
              /* CLASS */
            ),
            e.createElementVNode("ul", null, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(w.value, (s) => (e.openBlock(), e.createElementBlock("li", {
                  key: s.id,
                  class: e.normalizeClass({ active: s.id === F.value }),
                  onClick: (ne) => F.value = s.id
                }, [
                  e.createElementVNode("div", Xc, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(s.counterparty || l.$t("未识别单位")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["ss-chip", x(s) ? "warn" : "ok"])
                      },
                      e.toDisplayString(x(s) ? l.$t("{n} 处差异", { n: x(s) }) : l.$t("一致")),
                      3
                      /* TEXT, CLASS */
                    )
                  ]),
                  e.createElementVNode("div", Zc, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(s.side === "ar" ? l.$t("应收") : l.$t("应付")) + " · " + e.toDisplayString(s.asOf),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-link",
                      onClick: e.withModifiers((ne) => S(s.id), ["stop"])
                    }, e.toDisplayString(l.$t("删除")), 9, eu)
                  ])
                ], 10, Qc))),
                128
                /* KEYED_FRAGMENT */
              )),
              w.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                "li",
                tu,
                e.toDisplayString(l.$t("还没有对账记录")),
                1
                /* TEXT */
              ))
            ])
          ]),
          e.createElementVNode("section", lu, [
            e.createVNode(ce, {
              title: l.$t("往来对账"),
              metas: Y,
              runtime: v.value,
              "current-key": k.value,
              onJump: le
            }, null, 8, ["title", "runtime", "current-key"]),
            e.createElementVNode("div", nu, [
              e.createVNode(Q, {
                "step-key": "rec-setup",
                index: 0,
                title: Y[0].title,
                hint: Y[0].hint,
                runtime: v.value["rec-setup"]
              }, {
                default: e.withCtx(() => [
                  e.createElementVNode("div", ou, [
                    e.createElementVNode("label", au, [
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(l.$t("对账方向")),
                        1
                        /* TEXT */
                      ),
                      e.withDirectives(e.createElementVNode(
                        "select",
                        {
                          "onUpdate:modelValue": h[2] || (h[2] = (s) => p.side = s)
                        },
                        [
                          e.createElementVNode(
                            "option",
                            su,
                            e.toDisplayString(l.$t("应收（客户欠我们）")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "option",
                            iu,
                            e.toDisplayString(l.$t("应付（我们欠供应商）")),
                            1
                            /* TEXT */
                          )
                        ],
                        512
                        /* NEED_PATCH */
                      ), [
                        [e.vModelSelect, p.side]
                      ])
                    ]),
                    e.createElementVNode("label", ru, [
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(l.$t("对方单位（可空，自动识别）")),
                        1
                        /* TEXT */
                      ),
                      e.withDirectives(e.createElementVNode(
                        "input",
                        {
                          "onUpdate:modelValue": h[3] || (h[3] = (s) => p.counterparty = s),
                          type: "text"
                        },
                        null,
                        512
                        /* NEED_PATCH */
                      ), [
                        [
                          e.vModelText,
                          p.counterparty,
                          void 0,
                          { trim: !0 }
                        ]
                      ])
                    ]),
                    e.createElementVNode("label", du, [
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(l.$t("截止日")),
                        1
                        /* TEXT */
                      ),
                      e.withDirectives(e.createElementVNode(
                        "input",
                        {
                          "onUpdate:modelValue": h[4] || (h[4] = (s) => p.asOf = s),
                          type: "date"
                        },
                        null,
                        512
                        /* NEED_PATCH */
                      ), [
                        [e.vModelText, p.asOf]
                      ])
                    ])
                  ])
                ]),
                _: 1
                /* STABLE */
              }, 8, ["title", "hint", "runtime"]),
              e.createVNode(Q, {
                "step-key": "rec-files",
                index: 1,
                title: Y[1].title,
                hint: Y[1].hint,
                runtime: v.value["rec-files"]
              }, {
                default: e.withCtx(() => [
                  e.createElementVNode("div", cu, [
                    e.createElementVNode("div", uu, [
                      e.createVNode(re, {
                        kind: "excel",
                        multi: !1,
                        label: l.$t("我方台账（往来明细）"),
                        hint: l.$t("需要：日期、金额（或借方 / 贷方）；可选：单号、摘要"),
                        disabled: !!D.value,
                        onPicked: h[5] || (h[5] = (s) => p.oursPath = s[0])
                      }, null, 8, ["label", "hint", "disabled"]),
                      p.oursPath ? (e.openBlock(), e.createElementBlock("p", mu, [
                        h[21] || (h[21] = e.createElementVNode(
                          "i",
                          { class: "ri-file-excel-2-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString($(p.oursPath)),
                          1
                          /* TEXT */
                        )
                      ])) : e.createCommentVNode("v-if", !0)
                    ]),
                    e.createElementVNode("div", pu, [
                      e.createVNode(re, {
                        kind: "excel",
                        multi: !1,
                        label: l.$t("对方对账单"),
                        hint: l.$t("客户 / 供应商发来的对账单 Excel"),
                        disabled: !!D.value,
                        onPicked: h[6] || (h[6] = (s) => p.theirsPath = s[0])
                      }, null, 8, ["label", "hint", "disabled"]),
                      p.theirsPath ? (e.openBlock(), e.createElementBlock("p", vu, [
                        h[22] || (h[22] = e.createElementVNode(
                          "i",
                          { class: "ri-file-excel-2-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString($(p.theirsPath)),
                          1
                          /* TEXT */
                        )
                      ])) : e.createCommentVNode("v-if", !0)
                    ])
                  ]),
                  e.createElementVNode("div", yu, [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn primary",
                      disabled: !!D.value || !p.oursPath || !p.theirsPath,
                      onClick: n
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(D.value === "rec-files" ? "ri-loader-4-line spin" : "ri-git-compare-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(l.$t("逐笔比对")),
                        1
                        /* TEXT */
                      )
                    ], 8, Vu),
                    e.createElementVNode(
                      "span",
                      gu,
                      e.toDisplayString(l.$t("先按单号匹配，再按金额相同、日期相差 7 天内匹配")),
                      1
                      /* TEXT */
                    )
                  ])
                ]),
                _: 1
                /* STABLE */
              }, 8, ["title", "hint", "runtime"]),
              e.createVNode(Q, {
                "step-key": "rec-result",
                index: 2,
                title: Y[2].title,
                hint: Y[2].hint,
                runtime: v.value["rec-result"]
              }, {
                default: e.withCtx(() => [
                  V.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("div", Nu, [
                        e.createElementVNode("div", hu, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(l.$t("我方余额")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(e.unref(u.fmtMoney)(V.value.balanceOurs)),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", Eu, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(l.$t("对方余额")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(e.unref(u.fmtMoney)(V.value.balanceTheirs)),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", ku, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(l.$t("差额")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(e.unref(u.fmtMoney)(V.value.balanceOurs - V.value.balanceTheirs)),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", fu, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(l.$t("差异笔数")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(x(V.value)),
                            1
                            /* TEXT */
                          )
                        ])
                      ]),
                      e.createElementVNode("label", $u, [
                        e.withDirectives(e.createElementVNode(
                          "input",
                          {
                            "onUpdate:modelValue": h[7] || (h[7] = (s) => b.value = s),
                            type: "checkbox"
                          },
                          null,
                          512
                          /* NEED_PATCH */
                        ), [
                          [e.vModelCheckbox, b.value]
                        ]),
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(l.$t("只看差异")),
                          1
                          /* TEXT */
                        )
                      ]),
                      e.createElementVNode("div", bu, [
                        e.createElementVNode("table", Du, [
                          e.createElementVNode("thead", null, [
                            e.createElementVNode("tr", null, [
                              e.createElementVNode(
                                "th",
                                null,
                                e.toDisplayString(l.$t("状态")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "th",
                                null,
                                e.toDisplayString(l.$t("我方日期")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "th",
                                null,
                                e.toDisplayString(l.$t("我方单号")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "th",
                                Su,
                                e.toDisplayString(l.$t("我方金额")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "th",
                                null,
                                e.toDisplayString(l.$t("对方日期")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "th",
                                null,
                                e.toDisplayString(l.$t("对方单号")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "th",
                                _u,
                                e.toDisplayString(l.$t("对方金额")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "th",
                                Bu,
                                e.toDisplayString(l.$t("差额")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "th",
                                null,
                                e.toDisplayString(l.$t("说明")),
                                1
                                /* TEXT */
                              )
                            ])
                          ]),
                          e.createElementVNode("tbody", null, [
                            (e.openBlock(!0), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(f.value, (s, ne) => (e.openBlock(), e.createElementBlock(
                                "tr",
                                {
                                  key: ne,
                                  class: e.normalizeClass({ bad: s.status !== "matched" })
                                },
                                [
                                  e.createElementVNode("td", null, [
                                    e.createElementVNode(
                                      "span",
                                      {
                                        class: e.normalizeClass(["ss-chip", te(s.status)])
                                      },
                                      e.toDisplayString(M(s.status)),
                                      3
                                      /* TEXT, CLASS */
                                    )
                                  ]),
                                  e.createElementVNode(
                                    "td",
                                    null,
                                    e.toDisplayString(s.ours?.date || ""),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "td",
                                    null,
                                    e.toDisplayString(s.ours?.ref || ""),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "td",
                                    wu,
                                    e.toDisplayString(s.ours ? e.unref(u.fmtMoney)(s.ours.amount) : ""),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "td",
                                    null,
                                    e.toDisplayString(s.theirs?.date || ""),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "td",
                                    null,
                                    e.toDisplayString(s.theirs?.ref || ""),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "td",
                                    Cu,
                                    e.toDisplayString(s.theirs ? e.unref(u.fmtMoney)(s.theirs.amount) : ""),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "td",
                                    Tu,
                                    e.toDisplayString(s.status === "matched" ? "" : e.unref(u.fmtMoney)(s.diff)),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "td",
                                    null,
                                    e.toDisplayString(s.note || ""),
                                    1
                                    /* TEXT */
                                  )
                                ],
                                2
                                /* CLASS */
                              ))),
                              128
                              /* KEYED_FRAGMENT */
                            )),
                            f.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", Mu, [
                              e.createElementVNode(
                                "td",
                                Lu,
                                e.toDisplayString(l.$t("没有差异")),
                                1
                                /* TEXT */
                              )
                            ]))
                          ])
                        ])
                      ])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Uu,
                    e.toDisplayString(l.$t("比对后在这里看差异")),
                    1
                    /* TEXT */
                  ))
                ]),
                _: 1
                /* STABLE */
              }, 8, ["title", "hint", "runtime"]),
              e.createVNode(Q, {
                "step-key": "rec-letter",
                index: 3,
                title: Y[3].title,
                hint: Y[3].hint,
                runtime: v.value["rec-letter"]
              }, {
                default: e.withCtx(() => [
                  V.value?.letter ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode(
                        "pre",
                        Pu,
                        e.toDisplayString(V.value.letter),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("div", Fu, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-btn sm ghost",
                          onClick: h[8] || (h[8] = (s) => K(V.value.letter))
                        }, [
                          h[23] || (h[23] = e.createElementVNode(
                            "i",
                            { class: "ri-file-copy-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(l.$t("复制对账函")),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-btn sm primary",
                          disabled: !!D.value,
                          onClick: N
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(D.value === "rec-letter" ? "ri-loader-4-line spin" : "ri-download-2-line")
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createTextVNode(
                            e.toDisplayString(l.$t("导出比对表和对账函")),
                            1
                            /* TEXT */
                          )
                        ], 8, zu),
                        V.value.exportPath ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createElementVNode(
                              "code",
                              Au,
                              e.toDisplayString(V.value.exportPath),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "button",
                              {
                                type: "button",
                                class: "ss-link",
                                onClick: h[9] || (h[9] = (s) => U(V.value.exportPath))
                              },
                              e.toDisplayString(l.$t("打开")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "button",
                              {
                                type: "button",
                                class: "ss-link",
                                onClick: h[10] || (h[10] = (s) => U(V.value.exportPath, !0))
                              },
                              e.toDisplayString(l.$t("所在文件夹")),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode(
                        "p",
                        Iu,
                        e.toDisplayString(l.$t("对账函是草稿，经财务复核并由有权人签章后再发出，工作台不会自动发送。")),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Ru,
                    e.toDisplayString(l.$t("比对完成后生成对账函")),
                    1
                    /* TEXT */
                  ))
                ]),
                _: 1
                /* STABLE */
              }, 8, ["title", "hint", "runtime"])
            ])
          ])
        ],
        512
        /* NEED_PATCH */
      ), [
        [e.vShow, _.value === "rec"]
      ]),
      e.createCommentVNode(" 账龄分析 "),
      e.withDirectives(e.createElementVNode(
        "div",
        xu,
        [
          e.createElementVNode("aside", Ou, [
            e.createElementVNode(
              "div",
              Ku,
              e.toDisplayString(l.$t("账龄分析记录")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "button",
              {
                type: "button",
                class: e.normalizeClass(["ss-btn sm", A.value ? "ghost" : "primary"]),
                onClick: C
              },
              [
                h[24] || (h[24] = e.createElementVNode(
                  "i",
                  { class: "ri-add-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(l.$t("新建账龄分析")),
                  1
                  /* TEXT */
                )
              ],
              2
              /* CLASS */
            ),
            e.createElementVNode("ul", null, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(g.value, (s) => (e.openBlock(), e.createElementBlock("li", {
                  key: s.id,
                  class: e.normalizeClass({ active: s.id === A.value }),
                  onClick: (ne) => A.value = s.id
                }, [
                  e.createElementVNode("div", ju, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(s.side === "ar" ? l.$t("应收") : l.$t("应付")) + " · " + e.toDisplayString(s.asOf),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["ss-chip", s.warnings.length ? "warn" : "ok"])
                      },
                      e.toDisplayString(l.$t("{n} 条预警", { n: s.warnings.length })),
                      3
                      /* TEXT, CLASS */
                    )
                  ]),
                  e.createElementVNode("div", Wu, [
                    e.createElementVNode(
                      "span",
                      Ju,
                      e.toDisplayString(s.fileName),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-link",
                      onClick: e.withModifiers((ne) => E(s.id), ["stop"])
                    }, e.toDisplayString(l.$t("删除")), 9, Yu)
                  ])
                ], 10, qu))),
                128
                /* KEYED_FRAGMENT */
              )),
              g.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                "li",
                Gu,
                e.toDisplayString(l.$t("还没有账龄分析")),
                1
                /* TEXT */
              ))
            ])
          ]),
          e.createElementVNode("section", Hu, [
            e.createVNode(ce, {
              title: l.$t("账龄分析"),
              metas: P,
              runtime: R.value,
              "current-key": d.value,
              onJump: le
            }, null, 8, ["title", "runtime", "current-key"]),
            e.createElementVNode("div", Qu, [
              e.createVNode(Q, {
                "step-key": "age-run",
                index: 0,
                title: P[0].title,
                hint: P[0].hint,
                runtime: R.value["age-run"]
              }, {
                default: e.withCtx(() => [
                  e.createElementVNode("div", Xu, [
                    e.createElementVNode("label", Zu, [
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(l.$t("方向")),
                        1
                        /* TEXT */
                      ),
                      e.withDirectives(e.createElementVNode(
                        "select",
                        {
                          "onUpdate:modelValue": h[11] || (h[11] = (s) => r.side = s)
                        },
                        [
                          e.createElementVNode(
                            "option",
                            em,
                            e.toDisplayString(l.$t("应收")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "option",
                            tm,
                            e.toDisplayString(l.$t("应付")),
                            1
                            /* TEXT */
                          )
                        ],
                        512
                        /* NEED_PATCH */
                      ), [
                        [e.vModelSelect, r.side]
                      ])
                    ]),
                    e.createElementVNode("label", lm, [
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(l.$t("截止日")),
                        1
                        /* TEXT */
                      ),
                      e.withDirectives(e.createElementVNode(
                        "input",
                        {
                          "onUpdate:modelValue": h[12] || (h[12] = (s) => r.asOf = s),
                          type: "date"
                        },
                        null,
                        512
                        /* NEED_PATCH */
                      ), [
                        [e.vModelText, r.asOf]
                      ])
                    ]),
                    e.createElementVNode("label", nm, [
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(l.$t("默认账期（天）")),
                        1
                        /* TEXT */
                      ),
                      e.withDirectives(e.createElementVNode(
                        "input",
                        {
                          "onUpdate:modelValue": h[13] || (h[13] = (s) => r.termsDays = s),
                          type: "number",
                          min: "0"
                        },
                        null,
                        512
                        /* NEED_PATCH */
                      ), [
                        [
                          e.vModelText,
                          r.termsDays,
                          void 0,
                          { number: !0 }
                        ]
                      ])
                    ])
                  ]),
                  e.createVNode(re, {
                    kind: "excel",
                    multi: !1,
                    label: l.$t("上传应收 / 应付台账"),
                    hint: l.$t("需要：往来单位、日期、金额（或余额）；可选：单号、到期日、账期、已收付"),
                    disabled: !!D.value,
                    onPicked: h[14] || (h[14] = (s) => Z(s[0]))
                  }, null, 8, ["label", "hint", "disabled"])
                ]),
                _: 1
                /* STABLE */
              }, 8, ["title", "hint", "runtime"]),
              e.createVNode(Q, {
                "step-key": "age-buckets",
                index: 1,
                title: P[1].title,
                hint: P[1].hint,
                runtime: R.value["age-buckets"]
              }, {
                default: e.withCtx(() => [
                  o.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("div", om, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(o.value.buckets, (s) => (e.openBlock(), e.createElementBlock("div", {
                            key: s.bucket,
                            class: "ss-kpi"
                          }, [
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(l.$t("{p0}（{n} 笔）", { p0: s.bucket, n: s.count })),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(e.unref(u.fmtMoney)(s.amount)),
                              1
                              /* TEXT */
                            )
                          ]))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ]),
                      e.createElementVNode("div", am, [
                        e.createElementVNode("table", sm, [
                          e.createElementVNode("thead", null, [
                            e.createElementVNode("tr", null, [
                              e.createElementVNode(
                                "th",
                                null,
                                e.toDisplayString(l.$t("往来单位")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "th",
                                im,
                                e.toDisplayString(l.$t("未结")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "th",
                                rm,
                                e.toDisplayString(l.$t("其中逾期")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "th",
                                dm,
                                e.toDisplayString(l.$t("最长逾期（天）")),
                                1
                                /* TEXT */
                              )
                            ])
                          ]),
                          e.createElementVNode("tbody", null, [
                            (e.openBlock(!0), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(o.value.byCounterparty, (s) => (e.openBlock(), e.createElementBlock(
                                "tr",
                                {
                                  key: s.counterparty,
                                  class: e.normalizeClass({ bad: s.overdue > 0 })
                                },
                                [
                                  e.createElementVNode(
                                    "td",
                                    null,
                                    e.toDisplayString(s.counterparty),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "td",
                                    cm,
                                    e.toDisplayString(e.unref(u.fmtMoney)(s.outstanding)),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "td",
                                    um,
                                    e.toDisplayString(s.overdue ? e.unref(u.fmtMoney)(s.overdue) : ""),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "td",
                                    mm,
                                    e.toDisplayString(s.maxOverdueDays || ""),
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
                          ])
                        ])
                      ])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock(
                    "p",
                    pm,
                    e.toDisplayString(l.$t("上传台账后显示")),
                    1
                    /* TEXT */
                  ))
                ]),
                _: 1
                /* STABLE */
              }, 8, ["title", "hint", "runtime"]),
              e.createVNode(Q, {
                "step-key": "age-warn",
                index: 2,
                title: P[2].title,
                hint: P[2].hint,
                runtime: R.value["age-warn"]
              }, {
                default: e.withCtx(() => [
                  o.value?.warnings.length ? (e.openBlock(), e.createElementBlock("ul", vm, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(o.value.warnings, (s, ne) => (e.openBlock(), e.createElementBlock("li", { key: ne }, [
                        e.createElementVNode(
                          "span",
                          {
                            class: e.normalizeClass(["ss-chip", e.unref(ge)(s.level)])
                          },
                          e.toDisplayString(e.unref(Ve)(s.level)),
                          3
                          /* TEXT, CLASS */
                        ),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(s.title),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            ym,
                            e.toDisplayString(s.detail),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            Vm,
                            e.toDisplayString(s.suggestion),
                            1
                            /* TEXT */
                          )
                        ])
                      ]))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : o.value ? (e.openBlock(), e.createElementBlock("p", gm, [
                    h[25] || (h[25] = e.createElementVNode(
                      "i",
                      { class: "ri-check-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(l.$t("没有逾期款项")),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0)
                ]),
                _: 1
                /* STABLE */
              }, 8, ["title", "hint", "runtime"]),
              e.createVNode(Q, {
                "step-key": "age-dunning",
                index: 3,
                title: P[3].title,
                hint: P[3].hint,
                runtime: R.value["age-dunning"]
              }, {
                default: e.withCtx(() => [
                  o.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("div", Nm, [
                        e.withDirectives(e.createElementVNode(
                          "select",
                          {
                            "onUpdate:modelValue": h[15] || (h[15] = (s) => W.value = s),
                            class: "fa-select"
                          },
                          [
                            e.createElementVNode(
                              "option",
                              hm,
                              e.toDisplayString(l.$t("选择逾期单位")),
                              1
                              /* TEXT */
                            ),
                            (e.openBlock(!0), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(c.value, (s) => (e.openBlock(), e.createElementBlock("option", {
                                key: s,
                                value: s
                              }, e.toDisplayString(s), 9, Em))),
                              128
                              /* KEYED_FRAGMENT */
                            ))
                          ],
                          512
                          /* NEED_PATCH */
                        ), [
                          [e.vModelSelect, W.value]
                        ]),
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-btn sm primary",
                          disabled: !W.value || !!D.value,
                          onClick: ae
                        }, [
                          h[26] || (h[26] = e.createElementVNode(
                            "i",
                            { class: "ri-mail-send-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(l.$t("生成催款函")),
                            1
                            /* TEXT */
                          )
                        ], 8, km),
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-btn sm ghost",
                          disabled: !!D.value,
                          onClick: pe
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(D.value === "age-dunning" ? "ri-loader-4-line spin" : "ri-download-2-line")
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createTextVNode(
                            e.toDisplayString(l.$t("导出账龄表")),
                            1
                            /* TEXT */
                          )
                        ], 8, fm),
                        H.value ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createElementVNode(
                              "code",
                              $m,
                              e.toDisplayString(H.value),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "button",
                              {
                                type: "button",
                                class: "ss-link",
                                onClick: h[16] || (h[16] = (s) => U(H.value))
                              },
                              e.toDisplayString(l.$t("打开")),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      I.value ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createElementVNode(
                            "pre",
                            bm,
                            e.toDisplayString(I.value),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm ghost",
                            onClick: h[17] || (h[17] = (s) => K(I.value))
                          }, [
                            h[27] || (h[27] = e.createElementVNode(
                              "i",
                              { class: "ri-file-copy-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(l.$t("复制催款函")),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode(
                            "p",
                            Dm,
                            e.toDisplayString(l.$t("催款函是草稿，由财务复核后自行发出。")),
                            1
                            /* TEXT */
                          )
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0)
                ]),
                _: 1
                /* STABLE */
              }, 8, ["title", "hint", "runtime"])
            ])
          ])
        ],
        512
        /* NEED_PATCH */
      ), [
        [e.vShow, _.value === "aging"]
      ])
    ]));
  }
}), _m = /* @__PURE__ */ se(Sm, [["__scopeId", "data-v-3ecb7c91"]]), Bm = { class: "ss-module" }, wm = { class: "fa-split" }, Cm = { class: "fa-list" }, Tm = { class: "ss-subhead" }, Mm = ["onClick"], Lm = { class: "fa-list__top" }, Um = { class: "fa-list__meta" }, Pm = ["onClick"], Fm = {
  key: 0,
  class: "ss-empty"
}, zm = { class: "fa-detail" }, Am = { class: "ss-steps" }, Im = { class: "ss-grid" }, Rm = { class: "ss-field" }, xm = ["value"], Om = { value: "balances" }, Km = { value: "vouchers" }, qm = {
  key: 0,
  class: "ss-field"
}, jm = { value: "" }, Wm = ["value"], Jm = {
  key: 1,
  class: "ss-field"
}, Ym = {
  key: 0,
  class: "ss-note warn"
}, Gm = { class: "ss-actions" }, Hm = ["disabled"], Qm = { class: "ss-muted" }, Xm = { class: "fa-sub" }, Zm = ["onClick"], ep = { class: "ss-table-wrap" }, tp = { class: "ss-table" }, lp = { class: "num" }, np = { class: "num" }, op = ["title"], ap = { class: "num" }, sp = { class: "num" }, ip = {
  key: 1,
  class: "ss-muted"
}, rp = {
  key: 0,
  class: "fa-checks"
}, dp = { class: "ss-actions" }, cp = ["disabled"], up = {
  key: 0,
  class: "ss-muted"
}, mp = {
  key: 0,
  class: "fa-text"
}, pp = { class: "ss-actions" }, vp = ["disabled"], yp = { class: "fa-out" }, Vp = { class: "ss-muted" }, gp = /* @__PURE__ */ e.defineComponent({
  __name: "StatementsTab",
  props: {
    meta: {},
    focus: {}
  },
  emits: ["goto"],
  setup(T) {
    const L = ie.useNotificationStore(), _ = e.computed(() => ee.value?.data.statements || []), D = e.computed(() => ee.value?.data.balances || []), i = e.ref(""), w = e.computed(() => _.value.find((k) => k.id === i.value) || null);
    e.watch(_, (k) => {
      !i.value && k.length && (i.value = k[0].id);
    }, { immediate: !0 });
    const g = e.reactive({ source: "balances", period: "" }), F = e.ref(!1);
    function A(k) {
      g.source = k, g.period = k === "balances" ? D.value.find((R) => R.period === g.period)?.period || D.value[0]?.period || "" : g.period || De();
    }
    e.watch(D, (k, R) => {
      F.value || A(k.length ? "balances" : "vouchers");
      const d = k.find((f) => !R?.some((c) => c.period === f.period));
      R && d && g.source === "balances" && (g.period = d.period);
    }, { immediate: !0 });
    const V = e.ref("balanceSheet"), o = e.computed(() => [
      { key: "balanceSheet", label: t.t("资产负债表") },
      { key: "income", label: t.t("利润表") },
      { key: "cashflow", label: t.t("现金流量表") }
    ]), O = e.computed(() => w.value ? w.value[V.value] : []), q = e.ref(""), p = e.ref({}), r = [
      { key: "stm-source", title: t.t("数据来源"), hint: t.t("导入科目余额表，或用本工作台审核过的凭证") },
      { key: "stm-build", title: t.t("生成报表"), hint: t.t("资产负债表、利润表、现金流量表") },
      { key: "stm-view", title: t.t("查看报表"), hint: t.t("本期与期初 / 上期对比") },
      { key: "stm-check", title: t.t("勾稽校验"), hint: t.t("资产 = 负债 + 权益、试算平衡、净利润与未分配利润、现金变动") },
      { key: "stm-analyze", title: t.t("经营简要分析（可选）"), hint: t.t("营收、毛利、费用波动说明") },
      { key: "stm-export", title: t.t("导出"), hint: t.t("Excel + Markdown") }
    ];
    function m(k, R, d) {
      return q.value === k ? { state: "running" } : p.value[k] ? { state: "failed", error: p.value[k] } : R ? { state: "done", summary: d } : { state: "todo" };
    }
    const C = e.computed(() => {
      const k = w.value, R = k ? k.checks.filter((d) => d.level === "error").length : 0;
      return {
        "stm-source": m("stm-source", !!g.period, g.period),
        "stm-build": m("stm-build", !!k, k?.period),
        "stm-view": m("stm-view", !!k),
        "stm-check": k && R ? { state: "failed", error: t.t("有 {n} 处对不上，原因见下方。先改正数据，再重新生成报表", { n: R }) } : m("stm-check", !!k, k ? t.t("全部通过") : ""),
        "stm-analyze": m("stm-analyze", !!k?.analysis),
        "stm-export": m("stm-export", !!k?.exportPath)
      };
    }), b = e.computed(() => ke(r, C.value, "stm-export", ["stm-analyze"]));
    async function W(k, R) {
      q.value = k, p.value = { ...p.value, [k]: "" }, u.scrollToStep(k);
      try {
        await R(), await X();
      } catch (d) {
        p.value = { ...p.value, [k]: u.errorMessage(d) };
      } finally {
        q.value = "";
      }
    }
    async function I() {
      await W("stm-build", async () => {
        const k = await J("stmt.build", { period: g.period, source: g.source });
        i.value = k.id;
      }), w.value && u.scrollToStep("stm-view");
    }
    async function H() {
      w.value && await W("stm-analyze", () => J("stmt.analyze", { id: w.value.id }));
    }
    async function Y() {
      w.value && await W("stm-export", () => J("stmt.export", { id: w.value.id }));
    }
    async function P(k) {
      if (window.confirm(t.t("删除这份报表？")))
        try {
          await J("stmt.remove", { id: k }), i.value === k && (i.value = ""), await X();
        } catch (R) {
          L.error(u.errorMessage(R));
        }
    }
    function j(k, R = !1) {
      de(k, R).catch((d) => L.error(u.errorMessage(d)));
    }
    function v(k) {
      u.scrollToStep(k);
    }
    return (k, R) => (e.openBlock(), e.createElementBlock("div", Bm, [
      e.createVNode(ue, { meta: T.meta }, null, 8, ["meta"]),
      e.createElementVNode("div", wm, [
        e.createElementVNode("aside", Cm, [
          e.createElementVNode(
            "div",
            Tm,
            e.toDisplayString(k.$t("已生成的报表")),
            1
            /* TEXT */
          ),
          e.createElementVNode("ul", null, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(_.value, (d) => (e.openBlock(), e.createElementBlock("li", {
                key: d.id,
                class: e.normalizeClass({ active: d.id === i.value }),
                onClick: (f) => i.value = d.id
              }, [
                e.createElementVNode("div", Lm, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(d.period),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["ss-chip", d.checks.some((f) => f.level === "error") ? "bad" : "ok"])
                    },
                    e.toDisplayString(d.checks.some((f) => f.level === "error") ? k.$t("勾稽不平") : k.$t("勾稽通过")),
                    3
                    /* TEXT, CLASS */
                  )
                ]),
                e.createElementVNode("div", Um, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(d.source === "balances" ? k.$t("按科目余额表") : k.$t("按凭证")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    onClick: e.withModifiers((f) => P(d.id), ["stop"])
                  }, e.toDisplayString(k.$t("删除")), 9, Pm)
                ])
              ], 10, Mm))),
              128
              /* KEYED_FRAGMENT */
            )),
            _.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "li",
              Fm,
              e.toDisplayString(k.$t("还没有生成报表")),
              1
              /* TEXT */
            ))
          ])
        ]),
        e.createElementVNode("section", zm, [
          e.createVNode(ce, {
            title: k.$t("财务报表"),
            metas: r,
            runtime: C.value,
            "current-key": b.value,
            onJump: v
          }, null, 8, ["title", "runtime", "current-key"]),
          e.createElementVNode("div", Am, [
            e.createVNode(Q, {
              "step-key": "stm-source",
              index: 0,
              title: r[0].title,
              hint: r[0].hint,
              runtime: C.value["stm-source"]
            }, {
              default: e.withCtx(() => [
                e.createVNode(fe),
                e.createElementVNode("div", Im, [
                  e.createElementVNode("label", Rm, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(k.$t("取数来源")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode("select", {
                      value: g.source,
                      onChange: R[0] || (R[0] = (d) => {
                        F.value = !0, A(d.target.value);
                      })
                    }, [
                      e.createElementVNode(
                        "option",
                        Om,
                        e.toDisplayString(k.$t("导入的科目余额表")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "option",
                        Km,
                        e.toDisplayString(k.$t("这里审核过的凭证 / 序时账")),
                        1
                        /* TEXT */
                      )
                    ], 40, xm)
                  ]),
                  g.source === "balances" ? (e.openBlock(), e.createElementBlock("label", qm, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(k.$t("期间")),
                      1
                      /* TEXT */
                    ),
                    e.withDirectives(e.createElementVNode(
                      "select",
                      {
                        "onUpdate:modelValue": R[1] || (R[1] = (d) => g.period = d)
                      },
                      [
                        e.createElementVNode(
                          "option",
                          jm,
                          e.toDisplayString(k.$t("选择已导入的期间")),
                          1
                          /* TEXT */
                        ),
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(D.value, (d) => (e.openBlock(), e.createElementBlock("option", {
                            key: d.period,
                            value: d.period
                          }, e.toDisplayString(d.period), 9, Wm))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ],
                      512
                      /* NEED_PATCH */
                    ), [
                      [e.vModelSelect, g.period]
                    ])
                  ])) : (e.openBlock(), e.createElementBlock("label", Jm, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(k.$t("月份")),
                      1
                      /* TEXT */
                    ),
                    e.withDirectives(e.createElementVNode(
                      "input",
                      {
                        "onUpdate:modelValue": R[2] || (R[2] = (d) => g.period = d),
                        type: "month"
                      },
                      null,
                      512
                      /* NEED_PATCH */
                    ), [
                      [e.vModelText, g.period]
                    ])
                  ]))
                ]),
                g.source === "balances" && !D.value.length ? (e.openBlock(), e.createElementBlock("p", Ym, [
                  R[6] || (R[6] = e.createElementVNode(
                    "i",
                    { class: "ri-information-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(k.$t("还没有导入科目余额表：在上面导入，或改用「这里审核过的凭证 / 序时账」")),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0)
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createVNode(Q, {
              "step-key": "stm-build",
              index: 1,
              title: r[1].title,
              hint: r[1].hint,
              runtime: C.value["stm-build"]
            }, {
              default: e.withCtx(() => [
                e.createElementVNode("div", Gm, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn primary",
                    disabled: !!q.value || !g.period,
                    onClick: I
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(q.value === "stm-build" ? "ri-loader-4-line spin" : "ri-file-chart-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(k.$t("生成三大报表")),
                      1
                      /* TEXT */
                    )
                  ], 8, Hm),
                  e.createElementVNode(
                    "span",
                    Qm,
                    e.toDisplayString(k.$t("按一级科目名称取数，小企业会计准则与企业会计准则都能认")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createVNode(Q, {
              "step-key": "stm-view",
              index: 2,
              title: r[2].title,
              hint: r[2].hint,
              runtime: C.value["stm-view"]
            }, {
              default: e.withCtx(() => [
                w.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("nav", Xm, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(o.value, (d) => (e.openBlock(), e.createElementBlock("button", {
                          key: d.key,
                          type: "button",
                          class: e.normalizeClass(["fa-sub__btn", { active: V.value === d.key }]),
                          onClick: (f) => V.value = d.key
                        }, e.toDisplayString(d.label), 11, Zm))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ]),
                    e.createElementVNode("div", ep, [
                      e.createElementVNode("table", tp, [
                        e.createElementVNode("thead", null, [
                          e.createElementVNode("tr", null, [
                            e.createElementVNode(
                              "th",
                              null,
                              e.toDisplayString(k.$t("项目")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              lp,
                              e.toDisplayString(V.value === "balanceSheet" ? k.$t("期末余额") : k.$t("本期金额")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              np,
                              e.toDisplayString(V.value === "balanceSheet" ? k.$t("期初余额") : k.$t("上期金额")),
                              1
                              /* TEXT */
                            )
                          ])
                        ]),
                        e.createElementVNode("tbody", null, [
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(O.value, (d) => (e.openBlock(), e.createElementBlock("tr", {
                              key: d.key,
                              class: e.normalizeClass({ total: d.bold }),
                              title: d.source || ""
                            }, [
                              e.createElementVNode(
                                "td",
                                {
                                  style: e.normalizeStyle({ paddingInlineStart: `${10 + (d.indent || 0) * 16}px` })
                                },
                                e.toDisplayString(d.label),
                                5
                                /* TEXT, STYLE */
                              ),
                              e.createElementVNode(
                                "td",
                                ap,
                                e.toDisplayString(e.unref(u.fmtMoney)(d.current)),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "td",
                                sp,
                                e.toDisplayString(d.prior == null ? "—" : e.unref(u.fmtMoney)(d.prior)),
                                1
                                /* TEXT */
                              )
                            ], 10, op))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ])
                      ])
                    ])
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : (e.openBlock(), e.createElementBlock(
                  "p",
                  ip,
                  e.toDisplayString(k.$t("生成后在这里查看")),
                  1
                  /* TEXT */
                ))
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createVNode(Q, {
              "step-key": "stm-check",
              index: 3,
              title: r[3].title,
              hint: r[3].hint,
              runtime: C.value["stm-check"]
            }, {
              default: e.withCtx(() => [
                w.value ? (e.openBlock(), e.createElementBlock("ul", rp, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(w.value.checks, (d, f) => (e.openBlock(), e.createElementBlock(
                      "li",
                      {
                        key: f,
                        class: e.normalizeClass(d.level)
                      },
                      [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(d.level === "ok" ? "ri-checkbox-circle-line" : d.level === "error" ? "ri-close-circle-line" : "ri-error-warning-line")
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(d.message),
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
                ])) : e.createCommentVNode("v-if", !0)
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createVNode(Q, {
              "step-key": "stm-analyze",
              index: 4,
              title: r[4].title,
              hint: r[4].hint,
              runtime: C.value["stm-analyze"]
            }, {
              default: e.withCtx(() => [
                e.createElementVNode("div", dp, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn primary",
                    disabled: !!q.value || !w.value,
                    onClick: H
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(q.value === "stm-analyze" ? "ri-loader-4-line spin" : "ri-quill-pen-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(w.value?.analysis ? k.$t("重新分析") : k.$t("生成经营简要分析")),
                      1
                      /* TEXT */
                    )
                  ], 8, cp),
                  w.value?.model ? (e.openBlock(), e.createElementBlock(
                    "span",
                    up,
                    e.toDisplayString(k.$t("由 {p0} 撰写，数字全部取自报表", { p0: e.unref(ye)(w.value.model) })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ]),
                w.value?.analysis ? (e.openBlock(), e.createElementBlock(
                  "div",
                  mp,
                  e.toDisplayString(w.value.analysis),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createVNode(Q, {
              "step-key": "stm-export",
              index: 5,
              title: r[5].title,
              hint: r[5].hint,
              runtime: C.value["stm-export"]
            }, {
              default: e.withCtx(() => [
                e.createElementVNode("div", pp, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn primary",
                    disabled: !!q.value || !w.value,
                    onClick: Y
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(q.value === "stm-export" ? "ri-loader-4-line spin" : "ri-download-2-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(k.$t("导出 Excel")),
                      1
                      /* TEXT */
                    )
                  ], 8, vp),
                  w.value?.exportPath ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode(
                        "code",
                        yp,
                        e.toDisplayString(w.value.exportPath),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "button",
                        {
                          type: "button",
                          class: "ss-link",
                          onClick: R[3] || (R[3] = (d) => j(w.value.exportPath))
                        },
                        e.toDisplayString(k.$t("打开")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "button",
                        {
                          type: "button",
                          class: "ss-link",
                          onClick: R[4] || (R[4] = (d) => j(w.value.exportPath, !0))
                        },
                        e.toDisplayString(k.$t("所在文件夹")),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0)
                ]),
                w.value?.exportPath ? (e.openBlock(), e.createBlock(Se, {
                  key: 0,
                  to: "risk",
                  text: k.$t("报表导出好了。"),
                  onGoto: R[5] || (R[5] = (d, f) => k.$emit("goto", d, f))
                }, null, 8, ["text"])) : e.createCommentVNode("v-if", !0),
                e.createElementVNode(
                  "p",
                  Vp,
                  e.toDisplayString(k.$t("三张报表 + 勾稽校验在一个 Excel 里；有经营分析时另存一份 Markdown。")),
                  1
                  /* TEXT */
                )
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"])
          ])
        ])
      ])
    ]));
  }
}), Np = /* @__PURE__ */ se(gp, [["__scopeId", "data-v-c9ad8e93"]]), hp = { class: "ss-module" }, Ep = { class: "fa-split" }, kp = { class: "fa-list" }, fp = { class: "ss-subhead" }, $p = ["onClick"], bp = { class: "fa-list__top" }, Dp = { class: "fa-list__meta" }, Sp = ["onClick"], _p = {
  key: 0,
  class: "ss-empty"
}, Bp = { class: "fa-detail" }, wp = { class: "ss-steps" }, Cp = { class: "ss-kpis" }, Tp = { class: "ss-kpi" }, Mp = { class: "ss-kpi" }, Lp = { class: "ss-kpi" }, Up = { class: "ss-kpi" }, Pp = { class: "ss-kpi" }, Fp = { class: "ss-muted" }, zp = { class: "ss-actions" }, Ap = { class: "ss-actions" }, Ip = ["disabled"], Rp = { class: "ss-muted" }, xp = {
  key: 0,
  class: "ss-note ok"
}, Op = { class: "ss-subhead" }, Kp = { class: "fa-findings" }, qp = { class: "fa-pre" }, jp = { class: "fa-suggest" }, Wp = {
  key: 0,
  class: "ss-muted"
}, Jp = {
  key: 1,
  class: "ss-muted"
}, Yp = { class: "ss-actions" }, Gp = ["disabled"], Hp = {
  key: 0,
  class: "ss-muted"
}, Qp = {
  key: 0,
  class: "fa-text"
}, Xp = { class: "ss-actions" }, Zp = ["disabled"], ev = { class: "fa-out" }, tv = { class: "ss-muted" }, lv = /* @__PURE__ */ e.defineComponent({
  __name: "RiskTab",
  props: {
    meta: {},
    focus: {}
  },
  emits: ["goto"],
  setup(T) {
    const L = ie.useNotificationStore(), _ = e.computed(() => ee.value?.data.risks || []), D = e.ref(""), i = e.computed(() => _.value.find((P) => P.id === D.value) || null);
    e.watch(_, (P) => {
      !D.value && P.length && (D.value = P[0].id);
    }, { immediate: !0 });
    const w = e.ref(!1), g = e.computed(() => {
      const P = ee.value?.data;
      return {
        docs: P?.docs.length || 0,
        vouchers: P?.vouchers.length || 0,
        journal: (P?.journal?.rows.length || 0) + (P?.vouchers.filter((j) => j.status === "reviewed").reduce((j, v) => j + v.lines.length, 0) || 0),
        agings: P?.agings.length || 0,
        balances: P?.balances.length || 0
      };
    }), F = e.computed(() => {
      const P = i.value?.findings || [];
      return ["high", "warn", "info"].map((j) => ({ level: j, items: P.filter((v) => v.level === j) })).filter((j) => j.items.length);
    });
    function A(P, j) {
      return P.findings.filter((v) => v.level === j).length;
    }
    const V = e.ref(""), o = e.ref({}), O = [
      { key: "rsk-scope", title: t.t("巡检范围"), hint: t.t("当前账套的票据、凭证、序时账、账龄表") },
      { key: "rsk-scan", title: t.t("全量扫描"), hint: t.t("按固定规则识别风险点") },
      { key: "rsk-detail", title: t.t("风险明细"), hint: t.t("按高 / 中 / 低分组，附整改建议") },
      { key: "rsk-summary", title: t.t("总体结论（可选）"), hint: t.t("模型写优先处理顺序，不改数字") },
      { key: "rsk-export", title: t.t("风险报告"), hint: t.t("导出 Markdown 报告") }
    ];
    function q(P, j, v) {
      return V.value === P ? { state: "running" } : o.value[P] ? { state: "failed", error: o.value[P] } : j ? { state: "done", summary: v } : { state: "todo" };
    }
    const p = e.computed(() => {
      const P = i.value, j = g.value.docs + g.value.journal + g.value.agings + g.value.balances;
      return {
        "rsk-scope": q("rsk-scope", j > 0, j ? "" : t.t("账套还没有数据")),
        "rsk-scan": q("rsk-scan", !!P, P ? u.fmtDateTime(P.createdAt) : ""),
        "rsk-detail": q("rsk-detail", !!P, P ? t.t("{n} 项风险", { n: P.findings.length }) : ""),
        "rsk-summary": q("rsk-summary", !!P?.summary || !!P && !P.findings.length),
        "rsk-export": q("rsk-export", !!P?.reportPath)
      };
    }), r = e.computed(() => ke(O, p.value, "rsk-export", ["rsk-summary"]));
    async function m(P, j) {
      V.value = P, o.value = { ...o.value, [P]: "" }, u.scrollToStep(P);
      try {
        await j(), await X();
      } catch (v) {
        o.value = { ...o.value, [P]: u.errorMessage(v) };
      } finally {
        V.value = "";
      }
    }
    async function C() {
      await m("rsk-scan", async () => {
        D.value = (await J("risk.scan")).id;
      }), i.value && u.scrollToStep("rsk-detail");
    }
    async function b() {
      i.value && await m("rsk-summary", () => J("risk.summary", { id: i.value.id }));
    }
    async function W() {
      i.value && await m("rsk-export", () => J("risk.export", { id: i.value.id }));
    }
    async function I(P) {
      if (window.confirm(t.t("删除这条巡检记录？")))
        try {
          await J("risk.remove", { id: P }), D.value === P && (D.value = ""), await X();
        } catch (j) {
          L.error(u.errorMessage(j));
        }
    }
    function H(P, j = !1) {
      de(P, j).catch((v) => L.error(u.errorMessage(v)));
    }
    function Y(P) {
      u.scrollToStep(P);
    }
    return (P, j) => (e.openBlock(), e.createElementBlock("div", hp, [
      e.createVNode(ue, { meta: T.meta }, null, 8, ["meta"]),
      e.createElementVNode("div", Ep, [
        e.createElementVNode("aside", kp, [
          e.createElementVNode(
            "div",
            fp,
            e.toDisplayString(P.$t("巡检记录")),
            1
            /* TEXT */
          ),
          e.createElementVNode("ul", null, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(_.value, (v) => (e.openBlock(), e.createElementBlock("li", {
                key: v.id,
                class: e.normalizeClass({ active: v.id === D.value }),
                onClick: (k) => D.value = v.id
              }, [
                e.createElementVNode("div", bp, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(e.unref(u.fmtDateTime)(v.createdAt)),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["ss-chip", A(v, "high") ? "bad" : v.findings.length ? "warn" : "ok"])
                    },
                    e.toDisplayString(P.$t("{n} 项", { n: v.findings.length })),
                    3
                    /* TEXT, CLASS */
                  )
                ]),
                e.createElementVNode("div", Dp, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(P.$t("高 {a} · 中 {b} · 低 {c}", { a: A(v, "high"), b: A(v, "warn"), c: A(v, "info") })),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    onClick: e.withModifiers((k) => I(v.id), ["stop"])
                  }, e.toDisplayString(P.$t("删除")), 9, Sp)
                ])
              ], 10, $p))),
              128
              /* KEYED_FRAGMENT */
            )),
            _.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "li",
              _p,
              e.toDisplayString(P.$t("还没有巡检过")),
              1
              /* TEXT */
            ))
          ])
        ]),
        e.createElementVNode("section", Bp, [
          e.createVNode(ce, {
            title: P.$t("财税风险巡检"),
            metas: O,
            runtime: p.value,
            "current-key": r.value,
            onJump: Y
          }, null, 8, ["title", "runtime", "current-key"]),
          e.createElementVNode("div", wp, [
            e.createVNode(Q, {
              "step-key": "rsk-scope",
              index: 0,
              title: O[0].title,
              hint: O[0].hint,
              runtime: p.value["rsk-scope"]
            }, {
              default: e.withCtx(() => [
                e.createElementVNode("div", Cp, [
                  e.createElementVNode("div", Tp, [
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(P.$t("票据")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(g.value.docs),
                      1
                      /* TEXT */
                    )
                  ]),
                  e.createElementVNode("div", Mp, [
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(P.$t("凭证")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(g.value.vouchers),
                      1
                      /* TEXT */
                    )
                  ]),
                  e.createElementVNode("div", Lp, [
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(P.$t("序时账行数")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(g.value.journal),
                      1
                      /* TEXT */
                    )
                  ]),
                  e.createElementVNode("div", Up, [
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(P.$t("账龄表")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(g.value.agings),
                      1
                      /* TEXT */
                    )
                  ]),
                  e.createElementVNode("div", Pp, [
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(P.$t("科目余额表")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(g.value.balances),
                      1
                      /* TEXT */
                    )
                  ])
                ]),
                e.createElementVNode(
                  "p",
                  Fp,
                  e.toDisplayString(P.$t("规则：发票连号、大额现金、大额付给个人、异常费用（环比暴涨 / 整千大额 / 周末招待）、税负偏低、往来长期挂账、余额方向异常、问题票据。")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", zp, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn sm ghost",
                    onClick: j[0] || (j[0] = (v) => w.value = !w.value)
                  }, [
                    j[4] || (j[4] = e.createElementVNode(
                      "i",
                      { class: "ri-database-2-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(w.value ? P.$t("收起数据对接") : P.$t("补充账套数据")),
                      1
                      /* TEXT */
                    )
                  ]),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn sm ghost",
                    onClick: j[1] || (j[1] = (v) => P.$emit("goto", "settings"))
                  }, [
                    j[5] || (j[5] = e.createElementVNode(
                      "i",
                      { class: "ri-equalizer-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(P.$t("调整预警阈值")),
                      1
                      /* TEXT */
                    )
                  ])
                ]),
                w.value ? (e.openBlock(), e.createBlock(fe, { key: 0 })) : e.createCommentVNode("v-if", !0)
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createVNode(Q, {
              "step-key": "rsk-scan",
              index: 1,
              title: O[1].title,
              hint: O[1].hint,
              runtime: p.value["rsk-scan"]
            }, {
              default: e.withCtx(() => [
                e.createElementVNode("div", Ap, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn primary",
                    disabled: !!V.value,
                    onClick: C
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(V.value === "rsk-scan" ? "ri-loader-4-line spin" : "ri-radar-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(P.$t("开始巡检")),
                      1
                      /* TEXT */
                    )
                  ], 8, Ip),
                  e.createElementVNode(
                    "span",
                    Rp,
                    e.toDisplayString(P.$t("全部按固定规则扫描，不经过模型")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createVNode(Q, {
              "step-key": "rsk-detail",
              index: 2,
              title: O[2].title,
              hint: O[2].hint,
              runtime: p.value["rsk-detail"]
            }, {
              default: e.withCtx(() => [
                i.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    i.value.findings.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", xp, [
                      j[6] || (j[6] = e.createElementVNode(
                        "i",
                        { class: "ri-check-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(P.$t("没有发现规则内的风险点")),
                        1
                        /* TEXT */
                      )
                    ])),
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(F.value, (v) => (e.openBlock(), e.createElementBlock("div", {
                        key: v.level,
                        class: "fa-group"
                      }, [
                        e.createElementVNode("div", Op, [
                          e.createElementVNode(
                            "span",
                            {
                              class: e.normalizeClass(["ss-chip", e.unref(ge)(v.level)])
                            },
                            e.toDisplayString(e.unref(Ve)(v.level)),
                            3
                            /* TEXT, CLASS */
                          ),
                          e.createTextVNode(
                            " " + e.toDisplayString(P.$t("{n} 项", { n: v.items.length })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("ul", Kp, [
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(v.items, (k, R) => (e.openBlock(), e.createElementBlock("li", { key: R }, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(k.title),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "p",
                                qp,
                                e.toDisplayString(k.detail),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("p", jp, [
                                j[7] || (j[7] = e.createElementVNode(
                                  "i",
                                  { class: "ri-lightbulb-line" },
                                  null,
                                  -1
                                  /* CACHED */
                                )),
                                e.createTextVNode(
                                  e.toDisplayString(k.suggestion),
                                  1
                                  /* TEXT */
                                )
                              ]),
                              k.refs?.length ? (e.openBlock(), e.createElementBlock(
                                "small",
                                Wp,
                                e.toDisplayString(P.$t("涉及 {n} 条记录", { n: k.refs.length })),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0)
                            ]))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ])
                      ]))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : (e.openBlock(), e.createElementBlock(
                  "p",
                  Jp,
                  e.toDisplayString(P.$t("巡检后在这里查看")),
                  1
                  /* TEXT */
                ))
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createVNode(Q, {
              "step-key": "rsk-summary",
              index: 3,
              title: O[3].title,
              hint: O[3].hint,
              runtime: p.value["rsk-summary"]
            }, {
              default: e.withCtx(() => [
                e.createElementVNode("div", Yp, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn primary",
                    disabled: !!V.value || !i.value || !i.value.findings.length,
                    onClick: b
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(V.value === "rsk-summary" ? "ri-loader-4-line spin" : "ri-quill-pen-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(i.value?.summary ? P.$t("重新总结") : P.$t("生成总体结论")),
                      1
                      /* TEXT */
                    )
                  ], 8, Gp),
                  i.value?.model ? (e.openBlock(), e.createElementBlock(
                    "span",
                    Hp,
                    e.toDisplayString(P.$t("由 {p0} 撰写", { p0: e.unref(ye)(i.value.model) })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ]),
                i.value?.summary ? (e.openBlock(), e.createElementBlock(
                  "div",
                  Qp,
                  e.toDisplayString(i.value.summary),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createVNode(Q, {
              "step-key": "rsk-export",
              index: 4,
              title: O[4].title,
              hint: O[4].hint,
              runtime: p.value["rsk-export"]
            }, {
              default: e.withCtx(() => [
                e.createElementVNode("div", Xp, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn primary",
                    disabled: !!V.value || !i.value,
                    onClick: W
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(V.value === "rsk-export" ? "ri-loader-4-line spin" : "ri-download-2-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(P.$t("导出风险报告")),
                      1
                      /* TEXT */
                    )
                  ], 8, Zp),
                  i.value?.reportPath ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode(
                        "code",
                        ev,
                        e.toDisplayString(i.value.reportPath),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "button",
                        {
                          type: "button",
                          class: "ss-link",
                          onClick: j[2] || (j[2] = (v) => H(i.value.reportPath))
                        },
                        e.toDisplayString(P.$t("打开")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "button",
                        {
                          type: "button",
                          class: "ss-link",
                          onClick: j[3] || (j[3] = (v) => H(i.value.reportPath, !0))
                        },
                        e.toDisplayString(P.$t("所在文件夹")),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "p",
                  tv,
                  e.toDisplayString(P.$t("Markdown 报告，附每项的整改建议；结论需财务人员复核确认。")),
                  1
                  /* TEXT */
                )
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"])
          ])
        ])
      ])
    ]));
  }
}), nv = /* @__PURE__ */ se(lv, [["__scopeId", "data-v-4e4309d5"]]), ov = { class: "ss-module" }, av = { class: "ss-steps" }, sv = { class: "ss-actions" }, iv = { class: "ss-field fa-year" }, rv = { class: "ss-table-wrap" }, dv = { class: "ss-table fa-budget-edit" }, cv = { class: "num" }, uv = ["onUpdate:modelValue", "placeholder"], mv = ["onUpdate:modelValue", "placeholder"], pv = ["onUpdate:modelValue"], vv = { class: "num" }, yv = ["onClick"], Vv = { key: 0 }, gv = {
  colspan: "16",
  class: "ss-empty"
}, Nv = { class: "ss-actions" }, hv = ["disabled"], Ev = {
  key: 0,
  class: "ss-muted"
}, kv = { class: "ss-actions" }, fv = { class: "ss-field fa-year" }, $v = ["value"], bv = ["disabled"], Dv = {
  key: 0,
  class: "ss-note warn"
}, Sv = {
  key: 1,
  class: "ss-muted"
}, _v = {
  key: 3,
  class: "ss-table-wrap"
}, Bv = { class: "ss-table" }, wv = { class: "num" }, Cv = { class: "num" }, Tv = { class: "num" }, Mv = { class: "num" }, Lv = { class: "num" }, Uv = { class: "num" }, Pv = { class: "num" }, Fv = { class: "num" }, zv = { class: "num" }, Av = { class: "num" }, Iv = {
  key: 0,
  class: "fa-alerts"
}, Rv = {
  key: 1,
  class: "ss-note ok"
}, xv = { class: "ss-actions" }, Ov = ["disabled"], Kv = {
  key: 0,
  class: "ss-muted"
}, qv = {
  key: 0,
  class: "fa-text"
}, jv = { class: "ss-grid" }, Wv = { class: "ss-field" }, Jv = { class: "ss-field" }, Yv = { class: "ss-field" }, Gv = { id: "fa-budget-cats" }, Hv = ["value"], Qv = { class: "ss-actions" }, Xv = ["disabled"], Zv = {
  key: 1,
  class: "ss-muted"
}, ey = { class: "ss-actions" }, ty = ["disabled"], ly = { class: "fa-out" }, ny = /* @__PURE__ */ e.defineComponent({
  __name: "BudgetTab",
  props: {
    meta: {},
    focus: {}
  },
  emits: ["goto"],
  setup(T) {
    const L = ie.useNotificationStore(), _ = e.computed(() => ee.value?.data.budget || { year: (/* @__PURE__ */ new Date()).getFullYear(), lines: [] }), D = e.computed(() => _.value.lines), i = e.ref(_.value.year), w = e.ref([]), g = (n) => n.map((N) => ({ dept: N.dept, category: N.category, months: Array.from({ length: 12 }, (S, Z) => Number(N.months[Z]) || 0) }));
    e.watch(_, (n) => {
      w.value = g(n.lines), i.value = n.year;
    }, { immediate: !0 });
    const F = e.computed(() => i.value !== _.value.year || JSON.stringify(w.value) !== JSON.stringify(g(D.value))), A = e.computed(() => [...new Set(D.value.map((n) => n.category))]), V = e.computed(() => ee.value?.data.budgetAnalyses || []), o = e.ref((/* @__PURE__ */ new Date()).getMonth() + 1), O = e.ref(""), q = e.computed(() => V.value.find((n) => n.id === O.value) || V.value.find((n) => n.year === _.value.year) || null), p = e.ref(""), r = e.computed(() => (q.value?.rows || []).filter((n) => n.level !== "ok")), m = e.ref(!1), C = e.reactive({ dept: "", category: "", amount: 0 }), b = e.ref(null), W = e.ref(""), I = e.ref({}), H = [
      { key: "bdg-input", title: t.t("录入预算"), hint: t.t("按部门 × 类别 × 月份录入额度") },
      { key: "bdg-track", title: t.t("跟踪执行"), hint: t.t("各部门预算消耗与执行率") },
      { key: "bdg-warn", title: t.t("超预算预警"), hint: t.t("执行率 ≥ 80% 预警，≥ 100% 超支") },
      { key: "bdg-comment", title: t.t("差异解读（可选）"), hint: t.t("模型写月度预算差异解读") },
      { key: "bdg-precheck", title: t.t("支出预检（可选）"), hint: t.t("花钱之前先看会不会超预算") },
      { key: "bdg-export", title: t.t("导出"), hint: t.t("预算执行表 Excel") }
    ];
    function Y(n, N, S) {
      return W.value === n ? { state: "running" } : I.value[n] ? { state: "failed", error: I.value[n] } : N ? { state: "done", summary: S } : { state: "todo" };
    }
    const P = e.computed(() => {
      const n = q.value;
      return {
        "bdg-input": Y("bdg-input", D.value.length > 0 && !F.value, t.t("{n} 行预算", { n: D.value.length })),
        "bdg-track": Y("bdg-track", !!n, n ? t.t("{y} 年截至 {m} 月", { y: n.year, m: n.month }) : ""),
        "bdg-warn": Y("bdg-warn", !!n, n ? t.t("{n} 项预警", { n: r.value.length }) : ""),
        "bdg-comment": Y("bdg-comment", !!n?.commentary),
        "bdg-precheck": Y("bdg-precheck", !!b.value),
        "bdg-export": Y("bdg-export", !!n?.exportPath)
      };
    }), j = e.computed(() => ke(H, P.value, "bdg-export", ["bdg-comment", "bdg-precheck"]));
    function v(n) {
      return n.months.reduce((N, S) => N + (Number(S) || 0), 0);
    }
    function k() {
      w.value.push({ dept: "", category: "", months: Array(12).fill(0) });
    }
    async function R(n, N) {
      W.value = n, I.value = { ...I.value, [n]: "" }, u.scrollToStep(n);
      try {
        await N(), await X();
      } catch (S) {
        I.value = { ...I.value, [n]: u.errorMessage(S) };
      } finally {
        W.value = "";
      }
    }
    async function d(n) {
      await R("bdg-input", () => J("budget.import", { path: n, year: i.value }));
    }
    async function f() {
      await R("bdg-input", () => J("budget.save", { year: i.value, lines: w.value }));
    }
    async function c() {
      await R("bdg-track", async () => {
        const n = await J("budget.analyze", { month: o.value });
        O.value = n.id, p.value = n.source;
      });
    }
    async function x() {
      q.value && await R("bdg-comment", () => J("budget.commentary", { id: q.value.id }));
    }
    async function M() {
      W.value = "bdg-precheck", I.value = { ...I.value, "bdg-precheck": "" };
      try {
        b.value = await J("budget.precheck", { dept: C.dept, category: C.category, amount: C.amount });
      } catch (n) {
        I.value = { ...I.value, "bdg-precheck": u.errorMessage(n) };
      } finally {
        W.value = "";
      }
    }
    async function te() {
      q.value && await R("bdg-export", () => J("budget.export", { id: q.value.id }));
    }
    function $(n, N = !1) {
      de(n, N).catch((S) => L.error(u.errorMessage(S)));
    }
    function z(n) {
      u.scrollToStep(n);
    }
    return (n, N) => (e.openBlock(), e.createElementBlock("div", ov, [
      e.createVNode(ue, { meta: T.meta }, null, 8, ["meta"]),
      e.createVNode(ce, {
        title: n.$t("预算管控"),
        metas: H,
        runtime: P.value,
        "current-key": j.value,
        onJump: z
      }, null, 8, ["title", "runtime", "current-key"]),
      e.createElementVNode("div", av, [
        e.createVNode(Q, {
          "step-key": "bdg-input",
          index: 0,
          title: H[0].title,
          hint: H[0].hint,
          runtime: P.value["bdg-input"]
        }, {
          default: e.withCtx(() => [
            e.createElementVNode("div", sv, [
              e.createElementVNode("label", iv, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(n.$t("预算年度")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": N[0] || (N[0] = (S) => i.value = S),
                    type: "number",
                    min: "2000",
                    max: "2100"
                  },
                  null,
                  512
                  /* NEED_PATCH */
                ), [
                  [
                    e.vModelText,
                    i.value,
                    void 0,
                    { number: !0 }
                  ]
                ])
              ]),
              e.createVNode(re, {
                compact: "",
                kind: "excel",
                multi: !1,
                label: n.$t("导入预算表"),
                hint: n.$t("列：部门、类别（预算科目）、1月…12月，或只有全年预算一列"),
                disabled: !!W.value,
                class: "fa-grow",
                onPicked: N[1] || (N[1] = (S) => d(S[0]))
              }, null, 8, ["label", "hint", "disabled"])
            ]),
            e.createElementVNode("div", rv, [
              e.createElementVNode("table", dv, [
                e.createElementVNode("thead", null, [
                  e.createElementVNode("tr", null, [
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(n.$t("部门")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(n.$t("类别")),
                      1
                      /* TEXT */
                    ),
                    (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(12, (S) => e.createElementVNode(
                        "th",
                        {
                          key: S,
                          class: "num"
                        },
                        e.toDisplayString(n.$t("{n}月", { n: S })),
                        1
                        /* TEXT */
                      )),
                      64
                      /* STABLE_FRAGMENT */
                    )),
                    e.createElementVNode(
                      "th",
                      cv,
                      e.toDisplayString(n.$t("全年")),
                      1
                      /* TEXT */
                    ),
                    N[9] || (N[9] = e.createElementVNode(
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
                    e.renderList(w.value, (S, Z) => (e.openBlock(), e.createElementBlock("tr", { key: Z }, [
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": (ae) => S.dept = ae,
                          type: "text",
                          placeholder: n.$t("全公司")
                        }, null, 8, uv), [
                          [
                            e.vModelText,
                            S.dept,
                            void 0,
                            { trim: !0 }
                          ]
                        ])
                      ]),
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": (ae) => S.category = ae,
                          type: "text",
                          placeholder: n.$t("如：差旅费")
                        }, null, 8, mv), [
                          [
                            e.vModelText,
                            S.category,
                            void 0,
                            { trim: !0 }
                          ]
                        ])
                      ]),
                      (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(12, (ae) => e.createElementVNode("td", { key: ae }, [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (pe) => S.months[ae - 1] = pe,
                            type: "number",
                            min: "0",
                            class: "num"
                          }, null, 8, pv), [
                            [
                              e.vModelText,
                              S.months[ae - 1],
                              void 0,
                              { number: !0 }
                            ]
                          ])
                        ])),
                        64
                        /* STABLE_FRAGMENT */
                      )),
                      e.createElementVNode(
                        "td",
                        vv,
                        e.toDisplayString(e.unref(u.fmtMoney)(v(S))),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", null, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          onClick: (ae) => w.value.splice(Z, 1)
                        }, e.toDisplayString(n.$t("删除")), 9, yv)
                      ])
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  w.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", Vv, [
                    e.createElementVNode(
                      "td",
                      gv,
                      e.toDisplayString(n.$t("还没有预算：导入预算表，或点「加一行」")),
                      1
                      /* TEXT */
                    )
                  ]))
                ])
              ])
            ]),
            e.createElementVNode("div", Nv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn sm ghost",
                onClick: k
              }, [
                N[10] || (N[10] = e.createElementVNode(
                  "i",
                  { class: "ri-add-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(n.$t("加一行")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn sm primary",
                disabled: !!W.value || !F.value,
                onClick: f
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(W.value === "bdg-input" ? "ri-loader-4-line spin" : "ri-save-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(n.$t("保存预算")),
                  1
                  /* TEXT */
                )
              ], 8, hv),
              F.value ? (e.openBlock(), e.createElementBlock(
                "span",
                Ev,
                e.toDisplayString(n.$t("有未保存的修改")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          _: 1
          /* STABLE */
        }, 8, ["title", "hint", "runtime"]),
        e.createVNode(Q, {
          "step-key": "bdg-track",
          index: 1,
          title: H[1].title,
          hint: H[1].hint,
          runtime: P.value["bdg-track"]
        }, {
          default: e.withCtx(() => [
            e.createElementVNode("div", kv, [
              e.createElementVNode("label", fv, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(n.$t("截至月份")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "select",
                  {
                    "onUpdate:modelValue": N[2] || (N[2] = (S) => o.value = S)
                  },
                  [
                    (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(12, (S) => e.createElementVNode("option", {
                        key: S,
                        value: S
                      }, e.toDisplayString(n.$t("{n}月", { n: S })), 9, $v)),
                      64
                      /* STABLE_FRAGMENT */
                    ))
                  ],
                  512
                  /* NEED_PATCH */
                ), [
                  [
                    e.vModelSelect,
                    o.value,
                    void 0,
                    { number: !0 }
                  ]
                ])
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: !!W.value || !D.value.length,
                onClick: c
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(W.value === "bdg-track" ? "ri-loader-4-line spin" : "ri-bar-chart-box-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(n.$t("跟踪执行")),
                  1
                  /* TEXT */
                )
              ], 8, bv)
            ]),
            p.value === "claims" ? (e.openBlock(), e.createElementBlock("p", Dv, [
              N[11] || (N[11] = e.createElementVNode(
                "i",
                { class: "ri-information-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(n.$t("账套还没有序时账，实际数暂用已通过的报销单统计；导入序时账后按账面数算更准。")) + " ",
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: N[3] || (N[3] = (S) => m.value = !m.value)
                },
                e.toDisplayString(m.value ? n.$t("收起") : n.$t("去导入")),
                1
                /* TEXT */
              )
            ])) : p.value === "journal" ? (e.openBlock(), e.createElementBlock(
              "p",
              Sv,
              e.toDisplayString(n.$t("实际数取自序时账（含本工作台已审核凭证）")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0),
            m.value ? (e.openBlock(), e.createBlock(fe, { key: 2 })) : e.createCommentVNode("v-if", !0),
            q.value ? (e.openBlock(), e.createElementBlock("div", _v, [
              e.createElementVNode("table", Bv, [
                e.createElementVNode("thead", null, [
                  e.createElementVNode("tr", null, [
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(n.$t("部门")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(n.$t("类别")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      wv,
                      e.toDisplayString(n.$t("累计预算")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      Cv,
                      e.toDisplayString(n.$t("累计实际")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(n.$t("执行率")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      Tv,
                      e.toDisplayString(n.$t("本月预算")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      Mv,
                      e.toDisplayString(n.$t("本月实际")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      Lv,
                      e.toDisplayString(n.$t("本月差异")),
                      1
                      /* TEXT */
                    )
                  ])
                ]),
                e.createElementVNode("tbody", null, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(q.value.rows, (S, Z) => (e.openBlock(), e.createElementBlock(
                      "tr",
                      {
                        key: Z,
                        class: e.normalizeClass({ bad: S.level === "over" })
                      },
                      [
                        e.createElementVNode(
                          "td",
                          null,
                          e.toDisplayString(S.dept),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "td",
                          null,
                          e.toDisplayString(S.category),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "td",
                          Uv,
                          e.toDisplayString(e.unref(u.fmtMoney)(S.budget)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "td",
                          Pv,
                          e.toDisplayString(e.unref(u.fmtMoney)(S.actual)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode("td", null, [
                          e.createElementVNode(
                            "div",
                            {
                              class: e.normalizeClass(["fa-usage", S.level])
                            },
                            [
                              e.createElementVNode(
                                "span",
                                {
                                  style: e.normalizeStyle({ width: `${Math.min(100, S.usage * 100)}%` })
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
                            "small",
                            null,
                            e.toDisplayString(e.unref(u.fmtPct)(S.usage, 1)),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode(
                          "td",
                          Fv,
                          e.toDisplayString(e.unref(u.fmtMoney)(S.monthBudget)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "td",
                          zv,
                          e.toDisplayString(e.unref(u.fmtMoney)(S.monthActual)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "td",
                          Av,
                          e.toDisplayString(e.unref(u.fmtMoney)(S.monthActual - S.monthBudget)),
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
                ])
              ])
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          _: 1
          /* STABLE */
        }, 8, ["title", "hint", "runtime"]),
        e.createVNode(Q, {
          "step-key": "bdg-warn",
          index: 2,
          title: H[2].title,
          hint: H[2].hint,
          runtime: P.value["bdg-warn"]
        }, {
          default: e.withCtx(() => [
            q.value ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                r.value.length ? (e.openBlock(), e.createElementBlock("ul", Iv, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(r.value, (S, Z) => (e.openBlock(), e.createElementBlock("li", { key: Z }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: e.normalizeClass(["ss-chip", S.level === "over" ? "bad" : "warn"])
                        },
                        e.toDisplayString(S.level === "over" ? n.$t("超预算") : n.$t("接近上限")),
                        3
                        /* TEXT, CLASS */
                      ),
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(n.$t("{p0} / {p1}：累计预算 {a}，实际 {b}，执行率 {c}", { p0: S.dept, p1: S.category, a: e.unref(u.fmtMoney)(S.budget), b: e.unref(u.fmtMoney)(S.actual), c: e.unref(u.fmtPct)(S.usage, 1) })),
                        1
                        /* TEXT */
                      )
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])) : (e.openBlock(), e.createElementBlock("p", Rv, [
                  N[12] || (N[12] = e.createElementVNode(
                    "i",
                    { class: "ri-check-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(n.$t("各项预算都在 80% 以内")),
                    1
                    /* TEXT */
                  )
                ]))
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          _: 1
          /* STABLE */
        }, 8, ["title", "hint", "runtime"]),
        e.createVNode(Q, {
          "step-key": "bdg-comment",
          index: 3,
          title: H[3].title,
          hint: H[3].hint,
          runtime: P.value["bdg-comment"]
        }, {
          default: e.withCtx(() => [
            e.createElementVNode("div", xv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: !!W.value || !q.value,
                onClick: x
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(W.value === "bdg-comment" ? "ri-loader-4-line spin" : "ri-quill-pen-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(q.value?.commentary ? n.$t("重新解读") : n.$t("生成差异解读")),
                  1
                  /* TEXT */
                )
              ], 8, Ov),
              q.value?.model ? (e.openBlock(), e.createElementBlock(
                "span",
                Kv,
                e.toDisplayString(n.$t("由 {p0} 撰写", { p0: e.unref(ye)(q.value.model) })),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            q.value?.commentary ? (e.openBlock(), e.createElementBlock(
              "div",
              qv,
              e.toDisplayString(q.value.commentary),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          _: 1
          /* STABLE */
        }, 8, ["title", "hint", "runtime"]),
        e.createVNode(Q, {
          "step-key": "bdg-precheck",
          index: 4,
          title: H[4].title,
          hint: H[4].hint,
          runtime: P.value["bdg-precheck"]
        }, {
          default: e.withCtx(() => [
            e.createElementVNode("div", jv, [
              e.createElementVNode("label", Wv, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(n.$t("部门")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": N[4] || (N[4] = (S) => C.dept = S),
                    type: "text"
                  },
                  null,
                  512
                  /* NEED_PATCH */
                ), [
                  [
                    e.vModelText,
                    C.dept,
                    void 0,
                    { trim: !0 }
                  ]
                ])
              ]),
              e.createElementVNode("label", Jv, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(n.$t("类别")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": N[5] || (N[5] = (S) => C.category = S),
                    type: "text",
                    list: "fa-budget-cats"
                  },
                  null,
                  512
                  /* NEED_PATCH */
                ), [
                  [
                    e.vModelText,
                    C.category,
                    void 0,
                    { trim: !0 }
                  ]
                ])
              ]),
              e.createElementVNode("label", Yv, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(n.$t("本次金额")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": N[6] || (N[6] = (S) => C.amount = S),
                    type: "number",
                    min: "0"
                  },
                  null,
                  512
                  /* NEED_PATCH */
                ), [
                  [
                    e.vModelText,
                    C.amount,
                    void 0,
                    { number: !0 }
                  ]
                ])
              ])
            ]),
            e.createElementVNode("datalist", Gv, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(A.value, (S) => (e.openBlock(), e.createElementBlock("option", {
                  key: S,
                  value: S
                }, null, 8, Hv))),
                128
                /* KEYED_FRAGMENT */
              ))
            ]),
            e.createElementVNode("div", Qv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn sm primary",
                disabled: !!W.value || !C.category || !C.amount,
                onClick: M
              }, [
                N[13] || (N[13] = e.createElementVNode(
                  "i",
                  { class: "ri-shield-check-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(n.$t("预检")),
                  1
                  /* TEXT */
                )
              ], 8, Xv),
              b.value ? (e.openBlock(), e.createElementBlock(
                "span",
                {
                  key: 0,
                  class: e.normalizeClass(["ss-chip", b.value.ok ? "ok" : "bad"])
                },
                e.toDisplayString(b.value.ok ? n.$t("可以支出") : n.$t("会超预算")),
                3
                /* TEXT, CLASS */
              )) : e.createCommentVNode("v-if", !0),
              b.value ? (e.openBlock(), e.createElementBlock(
                "span",
                Zv,
                e.toDisplayString(b.value.message),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          _: 1
          /* STABLE */
        }, 8, ["title", "hint", "runtime"]),
        e.createVNode(Q, {
          "step-key": "bdg-export",
          index: 5,
          title: H[5].title,
          hint: H[5].hint,
          runtime: P.value["bdg-export"]
        }, {
          default: e.withCtx(() => [
            e.createElementVNode("div", ey, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: !!W.value || !q.value,
                onClick: te
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(W.value === "bdg-export" ? "ri-loader-4-line spin" : "ri-download-2-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(n.$t("导出预算执行表")),
                  1
                  /* TEXT */
                )
              ], 8, ty),
              q.value?.exportPath ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  e.createElementVNode(
                    "code",
                    ly,
                    e.toDisplayString(q.value.exportPath),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "button",
                    {
                      type: "button",
                      class: "ss-link",
                      onClick: N[7] || (N[7] = (S) => $(q.value.exportPath))
                    },
                    e.toDisplayString(n.$t("打开")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "button",
                    {
                      type: "button",
                      class: "ss-link",
                      onClick: N[8] || (N[8] = (S) => $(q.value.exportPath, !0))
                    },
                    e.toDisplayString(n.$t("所在文件夹")),
                    1
                    /* TEXT */
                  )
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          _: 1
          /* STABLE */
        }, 8, ["title", "hint", "runtime"])
      ])
    ]));
  }
}), oy = /* @__PURE__ */ se(ny, [["__scopeId", "data-v-1999971e"]]), ay = { class: "ss-module" }, sy = { class: "fa-split" }, iy = { class: "fa-list" }, ry = { class: "ss-subhead" }, dy = ["onClick"], cy = { class: "fa-list__top" }, uy = { class: "ss-chip" }, my = { class: "fa-list__meta" }, py = ["onClick"], vy = {
  key: 0,
  class: "ss-empty"
}, yy = { class: "fa-detail" }, Vy = { class: "ss-steps" }, gy = { class: "ss-grid" }, Ny = { class: "ss-field" }, hy = { class: "ss-table-wrap" }, Ey = { class: "ss-table" }, ky = { class: "num" }, fy = { class: "num" }, $y = { class: "num" }, by = ["onUpdate:modelValue"], Dy = ["onUpdate:modelValue"], Sy = ["onUpdate:modelValue"], _y = ["onUpdate:modelValue"], By = ["onClick"], wy = { key: 0 }, Cy = {
  colspan: "5",
  class: "ss-empty"
}, Ty = { class: "ss-actions" }, My = { class: "ss-table-wrap" }, Ly = { class: "ss-table" }, Uy = { class: "num" }, Py = { class: "num" }, Fy = { class: "num" }, zy = ["onUpdate:modelValue"], Ay = ["onUpdate:modelValue"], Iy = ["onUpdate:modelValue"], Ry = ["onUpdate:modelValue"], xy = ["onUpdate:modelValue"], Oy = ["onClick"], Ky = { key: 0 }, qy = {
  colspan: "6",
  class: "ss-empty"
}, jy = { class: "ss-actions" }, Wy = { class: "ss-grid" }, Jy = { class: "ss-field" }, Yy = { class: "ss-field" }, Gy = { value: "hours" }, Hy = { value: "machine" }, Qy = { value: "output" }, Xy = { value: "material" }, Zy = { class: "ss-field" }, eV = { class: "ss-subhead" }, tV = ["onUpdate:modelValue", "placeholder"], lV = ["onUpdate:modelValue", "placeholder"], nV = ["onClick"], oV = { class: "ss-actions" }, aV = { class: "ss-muted" }, sV = { class: "ss-actions" }, iV = ["disabled"], rV = { class: "ss-muted" }, dV = { class: "ss-table-wrap" }, cV = { class: "ss-table" }, uV = { class: "num" }, mV = { class: "num" }, pV = { class: "num" }, vV = { class: "num" }, yV = { class: "num" }, VV = { class: "num" }, gV = { class: "num" }, NV = { class: "num" }, hV = { class: "num" }, EV = { class: "num" }, kV = { class: "num" }, fV = { class: "num" }, $V = { class: "num" }, bV = { class: "num" }, DV = { class: "num" }, SV = { class: "num" }, _V = { class: "ss-subhead" }, BV = { class: "fa-calc" }, wV = { key: 0 }, CV = { class: "ss-subhead" }, TV = { class: "fa-findings" }, MV = { class: "fa-pre" }, LV = { class: "ss-muted" }, UV = {
  key: 1,
  class: "ss-note ok"
}, PV = { class: "ss-actions" }, FV = ["disabled"], zV = {
  key: 0,
  class: "ss-muted"
}, AV = {
  key: 0,
  class: "fa-pre fa-text"
}, IV = { class: "ss-actions" }, RV = ["disabled"], xV = { class: "fa-path" }, OV = /* @__PURE__ */ e.defineComponent({
  __name: "CostTab",
  props: {
    meta: {},
    focus: {}
  },
  emits: ["goto"],
  setup(T) {
    const L = ie.useNotificationStore(), _ = e.computed(() => ee.value?.data.costRuns || []), D = e.ref(""), i = e.computed(() => _.value.find((c) => c.id === D.value) || null), w = e.ref(Be()), g = e.ref([]), F = e.ref([]), A = e.ref(0), V = e.ref([{ item: "", amount: 0 }]), o = e.ref("hours"), O = e.ref(5), q = e.computed(() => V.value.reduce((c, x) => c + (Number(x.amount) || 0), 0)), p = e.ref(""), r = e.ref({}), m = [
      { key: "products", title: t.t("产量"), hint: t.t("各产品本期完工数量、工时、机时") },
      { key: "materials", title: t.t("领料（料）"), hint: t.t("各产品领用的材料；填 BOM 单耗才能判断超耗") },
      { key: "overhead", title: t.t("人工与制造费用（工、费）"), hint: t.t("直接人工按工时分摊，制造费用按选定标准分摊") },
      { key: "compute", title: t.t("计算单品成本"), hint: t.t("料工费归集、分摊、单位成本、与上期比、异常损耗") },
      { key: "commentary", title: t.t("成本分析（可选）"), hint: t.t("模型按计算结果写分析，数字不改") },
      { key: "export", title: t.t("导出"), hint: t.t("成本计算单、分配过程、异常清单（Excel）") }
    ], C = e.computed(() => {
      const c = (M, te, $) => p.value === M ? { state: "running" } : r.value[M] ? { state: "failed", error: r.value[M] } : te ? { state: "done", summary: $ } : { state: "todo" }, x = i.value;
      return {
        products: c("products", g.value.length > 0, t.t("{n} 个产品", { n: g.value.length })),
        materials: c("materials", F.value.length > 0, t.t("{n} 条领料", { n: F.value.length })),
        overhead: c("overhead", A.value > 0 || q.value > 0, t.t("人工 {a}，制造费用 {b}", { a: u.fmtMoney(A.value), b: u.fmtMoney(q.value) })),
        compute: c("compute", !!x, x ? t.t("{n} 个产品，{m} 条异常", { n: x.result.length, m: x.losses.length }) : ""),
        commentary: c("commentary", !!x?.commentary),
        export: c("export", !!x?.exportPath)
      };
    }), b = e.computed(() => ke(m, C.value, "export", ["commentary"]));
    function W(c) {
      D.value = c;
      const x = _.value.find((M) => M.id === c);
      x && (w.value = x.period, g.value = x.products.map((M) => ({ ...M })), F.value = x.materials.map((M) => ({ ...M })), A.value = x.laborTotal, V.value = x.overheadItems.map((M) => ({ ...M })), o.value = x.basis, O.value = Math.round(x.lossTolerance * 1e3) / 10, r.value = {});
    }
    function I() {
      D.value = "", w.value = Be(), g.value = [], F.value = [], A.value = 0, V.value = [{ item: "", amount: 0 }], r.value = {};
    }
    _.value.length && W(_.value[0].id);
    async function H(c, x) {
      p.value = c, r.value = { ...r.value, [c]: "" }, u.scrollToStep(c);
      try {
        await x();
      } catch (M) {
        r.value = { ...r.value, [c]: u.errorMessage(M) };
      } finally {
        p.value = "";
      }
    }
    function Y(c) {
      return H("products", async () => {
        g.value = await J("cost.importProducts", { path: c });
      });
    }
    function P(c) {
      return H("materials", async () => {
        F.value = await J("cost.importMaterials", { path: c });
      });
    }
    function j() {
      return H("compute", async () => {
        const c = await J("cost.compute", {
          period: w.value,
          basis: o.value,
          laborTotal: Number(A.value) || 0,
          overheadItems: V.value.filter((x) => x.item && Number(x.amount)),
          products: g.value.filter((x) => x.name),
          materials: F.value.filter((x) => x.product && x.material),
          lossTolerance: (Number(O.value) || 0) / 100
        });
        await X(), D.value = c.id;
      });
    }
    function v() {
      return H("commentary", async () => {
        await J("cost.commentary", { id: D.value }), await X();
      });
    }
    function k() {
      return H("export", async () => {
        await J("cost.export", { id: D.value }), await X();
      });
    }
    async function R(c) {
      if (window.confirm(t.t("删除这条核算记录？")))
        try {
          await J("cost.remove", { id: c }), D.value === c && I(), await X();
        } catch (x) {
          L.error(u.errorMessage(x));
        }
    }
    function d(c) {
      de(c).catch((x) => L.error(u.errorMessage(x)));
    }
    function f(c) {
      u.scrollToStep(c);
    }
    return (c, x) => (e.openBlock(), e.createElementBlock("div", ay, [
      e.createVNode(ue, { meta: T.meta }, null, 8, ["meta"]),
      e.createElementVNode("div", sy, [
        e.createElementVNode("aside", iy, [
          e.createElementVNode(
            "div",
            ry,
            e.toDisplayString(c.$t("核算记录")),
            1
            /* TEXT */
          ),
          e.createElementVNode("ul", null, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(_.value, (M) => (e.openBlock(), e.createElementBlock("li", {
                key: M.id,
                class: e.normalizeClass({ active: M.id === D.value }),
                onClick: (te) => W(M.id)
              }, [
                e.createElementVNode("div", cy, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(M.period),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    uy,
                    e.toDisplayString(c.$t("{n} 个产品", { n: M.result.length })),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("div", my, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(e.unref(u.fmtDateTime)(M.createdAt)),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    onClick: e.withModifiers((te) => R(M.id), ["stop"])
                  }, e.toDisplayString(c.$t("删除")), 9, py)
                ])
              ], 10, dy))),
              128
              /* KEYED_FRAGMENT */
            )),
            _.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "li",
              vy,
              e.toDisplayString(c.$t("还没有核算记录")),
              1
              /* TEXT */
            ))
          ]),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn sm ghost",
            onClick: I
          }, [
            x[10] || (x[10] = e.createElementVNode(
              "i",
              { class: "ri-add-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(c.$t("新核算")),
              1
              /* TEXT */
            )
          ])
        ]),
        e.createElementVNode("section", yy, [
          e.createVNode(ce, {
            title: c.$t("成本核算"),
            metas: m,
            runtime: C.value,
            "current-key": b.value,
            onJump: f
          }, null, 8, ["title", "runtime", "current-key"]),
          e.createElementVNode("div", Vy, [
            e.createVNode(Q, {
              "step-key": "products",
              index: 0,
              title: m[0].title,
              hint: m[0].hint,
              runtime: C.value.products
            }, {
              default: e.withCtx(() => [
                e.createElementVNode("div", gy, [
                  e.createElementVNode("label", Ny, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(c.$t("核算期间")),
                      1
                      /* TEXT */
                    ),
                    e.withDirectives(e.createElementVNode(
                      "input",
                      {
                        "onUpdate:modelValue": x[0] || (x[0] = (M) => w.value = M),
                        type: "month"
                      },
                      null,
                      512
                      /* NEED_PATCH */
                    ), [
                      [e.vModelText, w.value]
                    ])
                  ])
                ]),
                e.createVNode(re, {
                  compact: "",
                  kind: "excel",
                  multi: !1,
                  label: c.$t("导入产量表"),
                  hint: c.$t("需要：产品、完工数量；可选：工时、机时"),
                  disabled: !!p.value,
                  onPicked: x[1] || (x[1] = (M) => Y(M[0]))
                }, null, 8, ["label", "hint", "disabled"]),
                e.createElementVNode("div", hy, [
                  e.createElementVNode("table", Ey, [
                    e.createElementVNode("thead", null, [
                      e.createElementVNode("tr", null, [
                        e.createElementVNode(
                          "th",
                          null,
                          e.toDisplayString(c.$t("产品")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "th",
                          ky,
                          e.toDisplayString(c.$t("完工数量")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "th",
                          fy,
                          e.toDisplayString(c.$t("工时")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "th",
                          $y,
                          e.toDisplayString(c.$t("机时")),
                          1
                          /* TEXT */
                        ),
                        x[11] || (x[11] = e.createElementVNode(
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
                        e.renderList(g.value, (M, te) => (e.openBlock(), e.createElementBlock("tr", { key: te }, [
                          e.createElementVNode("td", null, [
                            e.withDirectives(e.createElementVNode("input", {
                              "onUpdate:modelValue": ($) => M.name = $,
                              type: "text"
                            }, null, 8, by), [
                              [
                                e.vModelText,
                                M.name,
                                void 0,
                                { trim: !0 }
                              ]
                            ])
                          ]),
                          e.createElementVNode("td", null, [
                            e.withDirectives(e.createElementVNode("input", {
                              "onUpdate:modelValue": ($) => M.output = $,
                              type: "number",
                              min: "0"
                            }, null, 8, Dy), [
                              [
                                e.vModelText,
                                M.output,
                                void 0,
                                { number: !0 }
                              ]
                            ])
                          ]),
                          e.createElementVNode("td", null, [
                            e.withDirectives(e.createElementVNode("input", {
                              "onUpdate:modelValue": ($) => M.hours = $,
                              type: "number",
                              min: "0"
                            }, null, 8, Sy), [
                              [
                                e.vModelText,
                                M.hours,
                                void 0,
                                { number: !0 }
                              ]
                            ])
                          ]),
                          e.createElementVNode("td", null, [
                            e.withDirectives(e.createElementVNode("input", {
                              "onUpdate:modelValue": ($) => M.machineHours = $,
                              type: "number",
                              min: "0"
                            }, null, 8, _y), [
                              [
                                e.vModelText,
                                M.machineHours,
                                void 0,
                                { number: !0 }
                              ]
                            ])
                          ]),
                          e.createElementVNode("td", null, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              onClick: ($) => g.value.splice(te, 1)
                            }, e.toDisplayString(c.$t("删除")), 9, By)
                          ])
                        ]))),
                        128
                        /* KEYED_FRAGMENT */
                      )),
                      g.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", wy, [
                        e.createElementVNode(
                          "td",
                          Cy,
                          e.toDisplayString(c.$t("导入或手工添加产品")),
                          1
                          /* TEXT */
                        )
                      ]))
                    ])
                  ])
                ]),
                e.createElementVNode("div", Ty, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn sm ghost",
                    onClick: x[2] || (x[2] = (M) => g.value.push({ name: "", output: 0, hours: 0, machineHours: 0 }))
                  }, [
                    x[12] || (x[12] = e.createElementVNode(
                      "i",
                      { class: "ri-add-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(c.$t("加一行")),
                      1
                      /* TEXT */
                    )
                  ])
                ])
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createVNode(Q, {
              "step-key": "materials",
              index: 1,
              title: m[1].title,
              hint: m[1].hint,
              runtime: C.value.materials
            }, {
              default: e.withCtx(() => [
                e.createVNode(re, {
                  compact: "",
                  kind: "excel",
                  multi: !1,
                  label: c.$t("导入领料表"),
                  hint: c.$t("需要：产品、材料、数量（或金额）；可选：单价、BOM 单耗"),
                  disabled: !!p.value,
                  onPicked: x[3] || (x[3] = (M) => P(M[0]))
                }, null, 8, ["label", "hint", "disabled"]),
                e.createElementVNode("div", My, [
                  e.createElementVNode("table", Ly, [
                    e.createElementVNode("thead", null, [
                      e.createElementVNode("tr", null, [
                        e.createElementVNode(
                          "th",
                          null,
                          e.toDisplayString(c.$t("产品")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "th",
                          null,
                          e.toDisplayString(c.$t("材料")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "th",
                          Uy,
                          e.toDisplayString(c.$t("数量")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "th",
                          Py,
                          e.toDisplayString(c.$t("单价")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "th",
                          Fy,
                          e.toDisplayString(c.$t("BOM 单耗")),
                          1
                          /* TEXT */
                        ),
                        x[13] || (x[13] = e.createElementVNode(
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
                        e.renderList(F.value, (M, te) => (e.openBlock(), e.createElementBlock("tr", { key: te }, [
                          e.createElementVNode("td", null, [
                            e.withDirectives(e.createElementVNode("input", {
                              "onUpdate:modelValue": ($) => M.product = $,
                              type: "text"
                            }, null, 8, zy), [
                              [
                                e.vModelText,
                                M.product,
                                void 0,
                                { trim: !0 }
                              ]
                            ])
                          ]),
                          e.createElementVNode("td", null, [
                            e.withDirectives(e.createElementVNode("input", {
                              "onUpdate:modelValue": ($) => M.material = $,
                              type: "text"
                            }, null, 8, Ay), [
                              [
                                e.vModelText,
                                M.material,
                                void 0,
                                { trim: !0 }
                              ]
                            ])
                          ]),
                          e.createElementVNode("td", null, [
                            e.withDirectives(e.createElementVNode("input", {
                              "onUpdate:modelValue": ($) => M.qty = $,
                              type: "number",
                              min: "0"
                            }, null, 8, Iy), [
                              [
                                e.vModelText,
                                M.qty,
                                void 0,
                                { number: !0 }
                              ]
                            ])
                          ]),
                          e.createElementVNode("td", null, [
                            e.withDirectives(e.createElementVNode("input", {
                              "onUpdate:modelValue": ($) => M.unitPrice = $,
                              type: "number",
                              min: "0"
                            }, null, 8, Ry), [
                              [
                                e.vModelText,
                                M.unitPrice,
                                void 0,
                                { number: !0 }
                              ]
                            ])
                          ]),
                          e.createElementVNode("td", null, [
                            e.withDirectives(e.createElementVNode("input", {
                              "onUpdate:modelValue": ($) => M.stdPerUnit = $,
                              type: "number",
                              min: "0"
                            }, null, 8, xy), [
                              [
                                e.vModelText,
                                M.stdPerUnit,
                                void 0,
                                { number: !0 }
                              ]
                            ])
                          ]),
                          e.createElementVNode("td", null, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              onClick: ($) => F.value.splice(te, 1)
                            }, e.toDisplayString(c.$t("删除")), 9, Oy)
                          ])
                        ]))),
                        128
                        /* KEYED_FRAGMENT */
                      )),
                      F.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", Ky, [
                        e.createElementVNode(
                          "td",
                          qy,
                          e.toDisplayString(c.$t("导入或手工添加领料记录")),
                          1
                          /* TEXT */
                        )
                      ]))
                    ])
                  ])
                ]),
                e.createElementVNode("div", jy, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn sm ghost",
                    onClick: x[4] || (x[4] = (M) => F.value.push({ product: "", material: "", qty: 0, unitPrice: 0 }))
                  }, [
                    x[14] || (x[14] = e.createElementVNode(
                      "i",
                      { class: "ri-add-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(c.$t("加一行")),
                      1
                      /* TEXT */
                    )
                  ])
                ])
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createVNode(Q, {
              "step-key": "overhead",
              index: 2,
              title: m[2].title,
              hint: m[2].hint,
              runtime: C.value.overhead
            }, {
              default: e.withCtx(() => [
                e.createElementVNode("div", Wy, [
                  e.createElementVNode("label", Jy, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(c.$t("直接人工总额")),
                      1
                      /* TEXT */
                    ),
                    e.withDirectives(e.createElementVNode(
                      "input",
                      {
                        "onUpdate:modelValue": x[5] || (x[5] = (M) => A.value = M),
                        type: "number",
                        min: "0"
                      },
                      null,
                      512
                      /* NEED_PATCH */
                    ), [
                      [
                        e.vModelText,
                        A.value,
                        void 0,
                        { number: !0 }
                      ]
                    ])
                  ]),
                  e.createElementVNode("label", Yy, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(c.$t("制造费用分配标准")),
                      1
                      /* TEXT */
                    ),
                    e.withDirectives(e.createElementVNode(
                      "select",
                      {
                        "onUpdate:modelValue": x[6] || (x[6] = (M) => o.value = M)
                      },
                      [
                        e.createElementVNode(
                          "option",
                          Gy,
                          e.toDisplayString(c.$t("生产工时")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "option",
                          Hy,
                          e.toDisplayString(c.$t("机器工时")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "option",
                          Qy,
                          e.toDisplayString(c.$t("产量")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "option",
                          Xy,
                          e.toDisplayString(c.$t("直接材料成本")),
                          1
                          /* TEXT */
                        )
                      ],
                      512
                      /* NEED_PATCH */
                    ), [
                      [e.vModelSelect, o.value]
                    ])
                  ]),
                  e.createElementVNode("label", Zy, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(c.$t("损耗容差（%）")),
                      1
                      /* TEXT */
                    ),
                    e.withDirectives(e.createElementVNode(
                      "input",
                      {
                        "onUpdate:modelValue": x[7] || (x[7] = (M) => O.value = M),
                        type: "number",
                        min: "0",
                        step: "0.5"
                      },
                      null,
                      512
                      /* NEED_PATCH */
                    ), [
                      [
                        e.vModelText,
                        O.value,
                        void 0,
                        { number: !0 }
                      ]
                    ])
                  ])
                ]),
                e.createElementVNode(
                  "div",
                  eV,
                  e.toDisplayString(c.$t("制造费用明细")),
                  1
                  /* TEXT */
                ),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(V.value, (M, te) => (e.openBlock(), e.createElementBlock("div", {
                    key: te,
                    class: "fa-row"
                  }, [
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": ($) => M.item = $,
                      type: "text",
                      placeholder: c.$t("项目（如电费、折旧）")
                    }, null, 8, tV), [
                      [
                        e.vModelText,
                        M.item,
                        void 0,
                        { trim: !0 }
                      ]
                    ]),
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": ($) => M.amount = $,
                      type: "number",
                      min: "0",
                      placeholder: c.$t("金额")
                    }, null, 8, lV), [
                      [
                        e.vModelText,
                        M.amount,
                        void 0,
                        { number: !0 }
                      ]
                    ]),
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-link",
                      onClick: ($) => V.value.splice(te, 1)
                    }, e.toDisplayString(c.$t("删除")), 9, nV)
                  ]))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                e.createElementVNode("div", oV, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn sm ghost",
                    onClick: x[8] || (x[8] = (M) => V.value.push({ item: "", amount: 0 }))
                  }, [
                    x[15] || (x[15] = e.createElementVNode(
                      "i",
                      { class: "ri-add-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(c.$t("加一项")),
                      1
                      /* TEXT */
                    )
                  ]),
                  e.createElementVNode(
                    "span",
                    aV,
                    e.toDisplayString(c.$t("制造费用合计 {p0}", { p0: e.unref(u.fmtMoney)(q.value) })),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createVNode(Q, {
              "step-key": "compute",
              index: 3,
              title: m[3].title,
              hint: m[3].hint,
              runtime: C.value.compute
            }, {
              default: e.withCtx(() => [
                e.createElementVNode("div", sV, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn primary",
                    disabled: !!p.value || !g.value.length || !w.value,
                    onClick: j
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(p.value === "compute" ? "ri-loader-4-line spin" : "ri-calculator-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(c.$t("计算成本")),
                      1
                      /* TEXT */
                    )
                  ], 8, iV),
                  e.createElementVNode(
                    "span",
                    rV,
                    e.toDisplayString(c.$t("分摊按分计算，尾差放在最后一个产品上")),
                    1
                    /* TEXT */
                  )
                ]),
                i.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("div", dV, [
                      e.createElementVNode("table", cV, [
                        e.createElementVNode("thead", null, [
                          e.createElementVNode("tr", null, [
                            e.createElementVNode(
                              "th",
                              null,
                              e.toDisplayString(c.$t("产品")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              uV,
                              e.toDisplayString(c.$t("完工数量")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              mV,
                              e.toDisplayString(c.$t("直接材料")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              pV,
                              e.toDisplayString(c.$t("直接人工")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              vV,
                              e.toDisplayString(c.$t("制造费用")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              yV,
                              e.toDisplayString(c.$t("总成本")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              VV,
                              e.toDisplayString(c.$t("单位成本")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              gV,
                              e.toDisplayString(c.$t("上期单位成本")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              NV,
                              e.toDisplayString(c.$t("变动")),
                              1
                              /* TEXT */
                            )
                          ])
                        ]),
                        e.createElementVNode("tbody", null, [
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(i.value.result, (M) => (e.openBlock(), e.createElementBlock("tr", {
                              key: M.product
                            }, [
                              e.createElementVNode(
                                "td",
                                null,
                                e.toDisplayString(M.product),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "td",
                                hV,
                                e.toDisplayString(M.output),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "td",
                                EV,
                                e.toDisplayString(e.unref(u.fmtMoney)(M.material)),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "td",
                                kV,
                                e.toDisplayString(e.unref(u.fmtMoney)(M.labor)),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "td",
                                fV,
                                e.toDisplayString(e.unref(u.fmtMoney)(M.overhead)),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "td",
                                $V,
                                e.toDisplayString(e.unref(u.fmtMoney)(M.total)),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("td", bV, [
                                e.createElementVNode(
                                  "strong",
                                  null,
                                  e.toDisplayString(e.unref(u.fmtMoney)(M.unitCost)),
                                  1
                                  /* TEXT */
                                )
                              ]),
                              e.createElementVNode(
                                "td",
                                DV,
                                e.toDisplayString(M.priorUnitCost != null ? e.unref(u.fmtMoney)(M.priorUnitCost) : "-"),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "td",
                                SV,
                                e.toDisplayString(M.change != null ? e.unref(u.fmtPct)(M.change) : "-"),
                                1
                                /* TEXT */
                              )
                            ]))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ])
                      ])
                    ]),
                    e.createElementVNode(
                      "div",
                      _V,
                      e.toDisplayString(c.$t("分配过程")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode("ul", BV, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(i.value.calc, (M, te) => (e.openBlock(), e.createElementBlock("li", { key: te }, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(M.label),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(M.formula),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "em",
                            null,
                            e.toDisplayString(M.value),
                            1
                            /* TEXT */
                          )
                        ]))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ]),
                    i.value.losses.length ? (e.openBlock(), e.createElementBlock("div", wV, [
                      e.createElementVNode(
                        "div",
                        CV,
                        e.toDisplayString(c.$t("异常损耗与波动")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("ul", TV, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(i.value.losses, (M, te) => (e.openBlock(), e.createElementBlock("li", { key: te }, [
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["ss-chip", e.unref(ge)(M.level)])
                              },
                              e.toDisplayString(e.unref(Ve)(M.level)),
                              3
                              /* TEXT, CLASS */
                            ),
                            e.createElementVNode("div", null, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(M.title),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "p",
                                MV,
                                e.toDisplayString(M.detail),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "p",
                                LV,
                                e.toDisplayString(M.suggestion),
                                1
                                /* TEXT */
                              )
                            ])
                          ]))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])) : (e.openBlock(), e.createElementBlock("p", UV, [
                      x[16] || (x[16] = e.createElementVNode(
                        "i",
                        { class: "ri-check-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(c.$t("没有发现超耗或大幅波动")),
                        1
                        /* TEXT */
                      )
                    ]))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createVNode(Q, {
              "step-key": "commentary",
              index: 4,
              title: m[4].title,
              hint: m[4].hint,
              runtime: C.value.commentary
            }, {
              default: e.withCtx(() => [
                e.createElementVNode("div", PV, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn primary",
                    disabled: !!p.value || !i.value,
                    onClick: v
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(p.value === "commentary" ? "ri-loader-4-line spin" : "ri-quill-pen-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(i.value?.commentary ? c.$t("重新分析") : c.$t("写成本分析")),
                      1
                      /* TEXT */
                    )
                  ], 8, FV),
                  i.value?.model ? (e.openBlock(), e.createElementBlock(
                    "span",
                    zV,
                    e.toDisplayString(c.$t("由 {p0} 写作", { p0: e.unref(ye)(i.value.model) })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ]),
                i.value?.commentary ? (e.openBlock(), e.createElementBlock(
                  "p",
                  AV,
                  e.toDisplayString(i.value.commentary),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createVNode(Q, {
              "step-key": "export",
              index: 5,
              title: m[5].title,
              hint: m[5].hint,
              runtime: C.value.export
            }, {
              default: e.withCtx(() => [
                e.createElementVNode("div", IV, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn primary",
                    disabled: !!p.value || !i.value,
                    onClick: k
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(p.value === "export" ? "ri-loader-4-line spin" : "ri-file-excel-2-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(c.$t("导出成本计算单")),
                      1
                      /* TEXT */
                    )
                  ], 8, RV),
                  i.value?.exportPath ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode(
                        "code",
                        xV,
                        e.toDisplayString(i.value.exportPath),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-btn sm ghost",
                        onClick: x[9] || (x[9] = (M) => d(i.value.exportPath))
                      }, [
                        x[17] || (x[17] = e.createElementVNode(
                          "i",
                          { class: "ri-external-link-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(c.$t("打开")),
                          1
                          /* TEXT */
                        )
                      ])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"])
          ])
        ])
      ])
    ]));
  }
}), KV = /* @__PURE__ */ se(OV, [["__scopeId", "data-v-9341da21"]]), qV = { class: "ss-module" }, jV = { class: "fa-split" }, WV = { class: "fa-list" }, JV = { class: "ss-subhead" }, YV = ["onClick"], GV = { class: "fa-list__top" }, HV = ["title"], QV = { class: "fa-list__meta" }, XV = ["onClick"], ZV = {
  key: 0,
  class: "ss-empty"
}, eg = { class: "fa-detail" }, tg = { class: "ss-steps" }, lg = { class: "fa-check" }, ng = {
  key: 0,
  class: "ss-muted"
}, og = {
  key: 0,
  class: "ss-table-wrap"
}, ag = { class: "ss-table" }, sg = { class: "fa-wrap" }, ig = { class: "fa-wrap" }, rg = { key: 0 }, dg = {
  key: 1,
  class: "ss-chip warn"
}, cg = {
  key: 1,
  class: "ss-muted"
}, ug = {
  key: 2,
  class: "ss-muted"
}, mg = {
  key: 0,
  class: "fa-findings"
}, pg = { class: "fa-pre" }, vg = {
  key: 0,
  class: "fa-suggest"
}, yg = {
  key: 1,
  class: "ss-note ok"
}, Vg = {
  key: 0,
  class: "fa-calc"
}, gg = { key: 0 }, Ng = {
  key: 1,
  class: "ss-muted"
}, hg = { class: "ss-actions" }, Eg = ["disabled"], kg = { class: "fa-path" }, fg = { class: "ss-muted" }, $g = /* @__PURE__ */ e.defineComponent({
  __name: "ContractTab",
  props: {
    meta: {},
    focus: {}
  },
  emits: ["goto"],
  setup(T) {
    const L = ie.useNotificationStore(), _ = e.computed(() => ee.value?.data.contracts || []), D = e.ref(""), i = e.computed(() => _.value.find((b) => b.id === D.value) || null), w = e.ref(!0), g = e.ref(""), F = e.ref({});
    e.watch(_, (b) => {
      !D.value && b.length && (D.value = b[0].id);
    }, { immediate: !0 }), e.watch(D, () => {
      F.value = {};
    });
    const A = (b) => b.findings.filter((W) => W.level === "high").length, V = [
      { key: "upload", title: t.t("上传合同"), hint: t.t("读取全文，识别合同类型与金额") },
      { key: "clauses", title: t.t("涉税条款"), hint: t.t("开票时间、税率、付款节点、价款、发票类型") },
      { key: "risks", title: t.t("风险提示"), hint: t.t("固定规则 + 模型，均附原文引用") },
      { key: "stamp", title: t.t("印花税测算"), hint: t.t("按《印花税法》税目税率") },
      { key: "export", title: t.t("导出审核意见"), hint: t.t("Markdown 审核意见") }
    ], o = e.computed(() => {
      const b = i.value, W = (I, H, Y) => g.value === I ? { state: "running" } : F.value[I] ? { state: "failed", error: F.value[I] } : H ? { state: "done", summary: Y } : { state: "todo" };
      return {
        upload: W("upload", !!b, b?.contractType),
        clauses: W("clauses", !!b, b ? t.t("{n} 条", { n: b.clauses.length }) : ""),
        risks: W("risks", !!b, b ? t.t("{n} 项，其中高风险 {m} 项", { n: b.findings.length, m: A(b) }) : ""),
        stamp: W("stamp", !!b, b?.stampDuty ? u.fmtMoney(b.stampDuty[b.stampDuty.length - 1].value) : ""),
        export: W("export", !!b?.exportPath)
      };
    }), O = e.computed(() => V.find((b) => o.value[b.key].state !== "done")?.key || "export");
    async function q(b) {
      g.value = "upload", F.value = {}, u.scrollToStep("upload");
      try {
        const W = await J("contract.review", { path: b, useModel: w.value });
        await X(), D.value = W.id, u.scrollToStep("risks");
      } catch (W) {
        F.value = { upload: u.errorMessage(W) };
      } finally {
        g.value = "";
      }
    }
    async function p() {
      g.value = "export", F.value = { ...F.value, export: "" };
      try {
        await J("contract.export", { id: D.value }), await X();
      } catch (b) {
        F.value = { ...F.value, export: u.errorMessage(b) };
      } finally {
        g.value = "";
      }
    }
    async function r(b) {
      if (window.confirm(t.t("删除这条审核记录？")))
        try {
          await J("contract.remove", { id: b }), D.value === b && (D.value = ""), await X();
        } catch (W) {
          L.error(u.errorMessage(W));
        }
    }
    function m(b) {
      de(b).catch((W) => L.error(u.errorMessage(W)));
    }
    function C(b) {
      u.scrollToStep(b);
    }
    return (b, W) => (e.openBlock(), e.createElementBlock("div", qV, [
      e.createVNode(ue, { meta: T.meta }, null, 8, ["meta"]),
      e.createElementVNode("div", jV, [
        e.createElementVNode("aside", WV, [
          e.createElementVNode(
            "div",
            JV,
            e.toDisplayString(b.$t("审核记录")),
            1
            /* TEXT */
          ),
          e.createElementVNode("ul", null, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(_.value, (I) => (e.openBlock(), e.createElementBlock("li", {
                key: I.id,
                class: e.normalizeClass({ active: I.id === D.value }),
                onClick: (H) => D.value = I.id
              }, [
                e.createElementVNode("div", GV, [
                  e.createElementVNode("strong", {
                    class: "fa-ellipsis",
                    title: I.fileName
                  }, e.toDisplayString(I.fileName), 9, HV),
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["ss-chip", A(I) ? "bad" : I.findings.length ? "warn" : "ok"])
                    },
                    e.toDisplayString(b.$t("{n} 项", { n: I.findings.length })),
                    3
                    /* TEXT, CLASS */
                  )
                ]),
                e.createElementVNode("div", QV, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(I.contractType),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(e.unref(u.fmtDateTime)(I.createdAt)),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    onClick: e.withModifiers((H) => r(I.id), ["stop"])
                  }, e.toDisplayString(b.$t("删除")), 9, XV)
                ])
              ], 10, YV))),
              128
              /* KEYED_FRAGMENT */
            )),
            _.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "li",
              ZV,
              e.toDisplayString(b.$t("还没有审核过合同")),
              1
              /* TEXT */
            ))
          ])
        ]),
        e.createElementVNode("section", eg, [
          e.createVNode(ce, {
            title: b.$t("合同财税审核"),
            metas: V,
            runtime: o.value,
            "current-key": O.value,
            onJump: C
          }, null, 8, ["title", "runtime", "current-key"]),
          e.createElementVNode("div", tg, [
            e.createVNode(Q, {
              "step-key": "upload",
              index: 0,
              title: V[0].title,
              hint: V[0].hint,
              runtime: o.value.upload
            }, {
              default: e.withCtx(() => [
                e.createVNode(re, {
                  kind: "contract",
                  multi: !1,
                  label: b.$t("上传采购 / 销售合同"),
                  hint: b.$t("支持 PDF、Word、文本、图片（图片走本机 OCR）"),
                  disabled: !!g.value,
                  onPicked: W[0] || (W[0] = (I) => q(I[0]))
                }, null, 8, ["label", "hint", "disabled"]),
                e.createElementVNode("label", lg, [
                  e.withDirectives(e.createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": W[1] || (W[1] = (I) => w.value = I),
                      type: "checkbox"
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
                    e.toDisplayString(b.$t("用模型逐条审核涉税条款（引用会回原文核对，核不上的丢弃）")),
                    1
                    /* TEXT */
                  )
                ]),
                i.value ? (e.openBlock(), e.createElementBlock(
                  "p",
                  ng,
                  e.toDisplayString(b.$t("{p0}：{p1}，合同金额 {p2}，全文 {n} 字", { p0: i.value.fileName, p1: i.value.contractType, p2: i.value.amount != null ? e.unref(u.fmtMoney)(i.value.amount) : b.$t("未识别"), n: i.value.textLength })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createVNode(Q, {
              "step-key": "clauses",
              index: 1,
              title: V[1].title,
              hint: V[1].hint,
              runtime: o.value.clauses
            }, {
              default: e.withCtx(() => [
                i.value?.clauses.length ? (e.openBlock(), e.createElementBlock("div", og, [
                  e.createElementVNode("table", ag, [
                    e.createElementVNode("thead", null, [
                      e.createElementVNode("tr", null, [
                        e.createElementVNode(
                          "th",
                          null,
                          e.toDisplayString(b.$t("条款")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "th",
                          null,
                          e.toDisplayString(b.$t("约定内容")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "th",
                          null,
                          e.toDisplayString(b.$t("原文")),
                          1
                          /* TEXT */
                        )
                      ])
                    ]),
                    e.createElementVNode("tbody", null, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(i.value.clauses, (I, H) => (e.openBlock(), e.createElementBlock("tr", { key: H }, [
                          e.createElementVNode(
                            "td",
                            null,
                            e.toDisplayString(I.type),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "td",
                            sg,
                            e.toDisplayString(I.value),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("td", ig, [
                            I.quote ? (e.openBlock(), e.createElementBlock(
                              "span",
                              rg,
                              e.toDisplayString(b.$t("「{p0}」", { p0: I.quote })),
                              1
                              /* TEXT */
                            )) : e.createCommentVNode("v-if", !0),
                            I.verified ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                              "span",
                              dg,
                              e.toDisplayString(b.$t("未在原文核实")),
                              1
                              /* TEXT */
                            ))
                          ])
                        ]))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ])
                  ])
                ])) : i.value ? (e.openBlock(), e.createElementBlock(
                  "p",
                  cg,
                  e.toDisplayString(b.$t("没有抽到涉税条款")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                i.value?.model ? (e.openBlock(), e.createElementBlock(
                  "p",
                  ug,
                  e.toDisplayString(b.$t("由 {p0} 抽取", { p0: e.unref(ye)(i.value.model) })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createVNode(Q, {
              "step-key": "risks",
              index: 2,
              title: V[2].title,
              hint: V[2].hint,
              runtime: o.value.risks
            }, {
              default: e.withCtx(() => [
                i.value?.findings.length ? (e.openBlock(), e.createElementBlock("ul", mg, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(i.value.findings, (I, H) => (e.openBlock(), e.createElementBlock("li", { key: H }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: e.normalizeClass(["ss-chip", e.unref(ge)(I.level)])
                        },
                        e.toDisplayString(e.unref(Ve)(I.level)),
                        3
                        /* TEXT, CLASS */
                      ),
                      e.createElementVNode("div", null, [
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(I.title),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "p",
                          pg,
                          e.toDisplayString(I.detail),
                          1
                          /* TEXT */
                        ),
                        I.suggestion ? (e.openBlock(), e.createElementBlock("p", vg, [
                          W[3] || (W[3] = e.createElementVNode(
                            "i",
                            { class: "ri-lightbulb-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(I.suggestion),
                            1
                            /* TEXT */
                          )
                        ])) : e.createCommentVNode("v-if", !0)
                      ])
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])) : i.value ? (e.openBlock(), e.createElementBlock("p", yg, [
                  W[4] || (W[4] = e.createElementVNode(
                    "i",
                    { class: "ri-check-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(b.$t("没有发现财税风险条款")),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0)
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createVNode(Q, {
              "step-key": "stamp",
              index: 3,
              title: V[3].title,
              hint: V[3].hint,
              runtime: o.value.stamp
            }, {
              default: e.withCtx(() => [
                i.value?.stampDuty ? (e.openBlock(), e.createElementBlock("ul", Vg, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(i.value.stampDuty, (I, H) => (e.openBlock(), e.createElementBlock("li", { key: H }, [
                      e.createElementVNode(
                        "strong",
                        null,
                        e.toDisplayString(I.label),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(I.formula),
                        1
                        /* TEXT */
                      ),
                      I.value > 1 ? (e.openBlock(), e.createElementBlock(
                        "em",
                        gg,
                        e.toDisplayString(e.unref(u.fmtMoney)(I.value)),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])) : i.value ? (e.openBlock(), e.createElementBlock(
                  "p",
                  Ng,
                  e.toDisplayString(b.$t("没有识别出合同类型或金额，无法测算印花税")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"]),
            e.createVNode(Q, {
              "step-key": "export",
              index: 4,
              title: V[4].title,
              hint: V[4].hint,
              runtime: o.value.export
            }, {
              default: e.withCtx(() => [
                e.createElementVNode("div", hg, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn primary",
                    disabled: !!g.value || !i.value,
                    onClick: p
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(g.value === "export" ? "ri-loader-4-line spin" : "ri-markdown-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(b.$t("导出审核意见")),
                      1
                      /* TEXT */
                    )
                  ], 8, Eg),
                  i.value?.exportPath ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode(
                        "code",
                        kg,
                        e.toDisplayString(i.value.exportPath),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-btn sm ghost",
                        onClick: W[2] || (W[2] = (I) => m(i.value.exportPath))
                      }, [
                        W[5] || (W[5] = e.createElementVNode(
                          "i",
                          { class: "ri-external-link-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(b.$t("打开")),
                          1
                          /* TEXT */
                        )
                      ])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "p",
                  fg,
                  e.toDisplayString(b.$t("审核意见仅供参考，需财务 / 法务人员复核确认。")),
                  1
                  /* TEXT */
                )
              ]),
              _: 1
              /* STABLE */
            }, 8, ["title", "hint", "runtime"])
          ])
        ])
      ])
    ]));
  }
}), bg = /* @__PURE__ */ se($g, [["__scopeId", "data-v-10e81e7d"]]), Dg = { class: "ss-module" }, Sg = { class: "ss-steps" }, _g = { class: "ss-note info" }, Bg = {
  key: 0,
  class: "fa-policies"
}, wg = { class: "fa-ellipsis" }, Cg = { class: "ss-muted" }, Tg = ["onClick"], Mg = {
  key: 1,
  class: "ss-muted"
}, Lg = { class: "fa-bubble" }, Ug = { class: "fa-pre" }, Pg = {
  key: 0,
  class: "fa-msg__meta"
}, Fg = { key: 0 }, zg = ["onClick"], Ag = {
  key: 1,
  class: "fa-cites"
}, Ig = { class: "ss-chip" }, Rg = {
  key: 0,
  class: "ss-muted"
}, xg = { class: "fa-pre ss-muted" }, Og = {
  key: 0,
  class: "ss-empty"
}, Kg = {
  key: 1,
  class: "fa-msg assistant"
}, qg = { class: "fa-bubble" }, jg = { class: "fa-quick" }, Wg = ["disabled", "onClick"], Jg = { class: "fa-input" }, Yg = ["placeholder", "disabled"], Gg = { class: "fa-input__actions" }, Hg = ["disabled"], Qg = ["disabled"], Xg = {
  key: 0,
  class: "fa-pre fa-notes"
}, Zg = {
  key: 1,
  class: "ss-muted"
}, eN = { class: "fa-remember" }, tN = ["placeholder"], lN = ["disabled"], nN = /* @__PURE__ */ e.defineComponent({
  __name: "QaTab",
  props: {
    meta: {},
    focus: {}
  },
  emits: ["goto"],
  setup(T) {
    const L = ie.useNotificationStore(), _ = e.computed(() => ee.value?.data.policies || []), D = e.computed(() => ee.value?.data.qa || []), i = e.computed(() => ee.value?.ledgers.find((v) => v.id === ee.value?.activeLedgerId) || null), w = e.ref(""), g = e.ref(""), F = e.ref(""), A = e.ref({}), V = e.reactive({}), o = e.ref(null), O = [
      t.t("小规模纳税人季度免征额是多少"),
      t.t("员工个税累计预扣怎么算"),
      t.t("餐饮发票能不能抵扣进项"),
      t.t("业务招待费税前扣除标准")
    ], q = [
      { key: "sources", title: t.t("知识来源"), hint: t.t("内置税法 / 会计准则要点 + 企业内部财务制度") },
      { key: "ask", title: t.t("提问"), hint: t.t("按资料作答并标明依据，记住同一账套的上下文") },
      { key: "memory", title: t.t("账套记忆（可选）"), hint: t.t("记下这个账套的要点，分析和问答都会参考") }
    ], p = e.computed(() => {
      const v = (R, d, f) => F.value === R ? { state: "running" } : A.value[R] ? { state: "failed", error: A.value[R] } : d ? { state: "done", summary: f } : { state: "todo" }, k = D.value.filter((R) => R.role === "user").length;
      return {
        sources: v("sources", !0, _.value.length ? t.t("内置政策 + {n} 份企业制度", { n: _.value.length }) : t.t("内置政策库")),
        ask: v("ask", k > 0, t.t("已问 {n} 个问题", { n: k })),
        memory: v("memory", !!i.value?.notes)
      };
    }), r = e.computed(() => ke(q, p.value, "ask", ["memory"]));
    e.watch(() => D.value.length, async () => {
      await e.nextTick(), o.value && (o.value.scrollTop = o.value.scrollHeight);
    }, { immediate: !0 });
    async function m(v, k) {
      F.value = v, A.value = { ...A.value, [v]: "" };
      try {
        return await k(), await X(), !0;
      } catch (R) {
        return A.value = { ...A.value, [v]: u.errorMessage(R) }, !1;
      } finally {
        F.value = "";
      }
    }
    function C(v) {
      m("sources", async () => {
        const k = await J("policy.import", { paths: v });
        if (await X(), k.failed?.length) throw new Error(`${t.t("{n} 个文件没有读成功，其余已导入：", { n: k.failed.length })}${k.failed.map((R) => `${R.file}（${R.reason}）`).join(t.t("、"))}`);
      });
    }
    async function b(v) {
      if (window.confirm(t.t("删除这份制度？")))
        try {
          await J("policy.remove", { id: v }), await X();
        } catch (k) {
          L.error(u.errorMessage(k));
        }
    }
    async function W(v) {
      const k = v.trim();
      if (!k || F.value) return;
      w.value = "", await m("ask", () => J("qa.ask", { question: k })) || (w.value = k);
    }
    function I(v) {
      (v.ctrlKey || v.metaKey) && (v.preventDefault(), W(w.value));
    }
    async function H() {
      window.confirm(t.t("清空本账套的问答记录？")) && await m("ask", () => J("qa.clear"));
    }
    async function Y() {
      if (!g.value) return;
      const v = g.value;
      await m("memory", () => J("ledger.remember", { text: v })) && (g.value = "");
    }
    function P(v) {
      V[v] = !V[v];
    }
    function j(v) {
      u.scrollToStep(v);
    }
    return (v, k) => (e.openBlock(), e.createElementBlock("div", Dg, [
      e.createVNode(ue, { meta: T.meta }, null, 8, ["meta"]),
      e.createVNode(ce, {
        title: v.$t("财税问答"),
        metas: q,
        runtime: p.value,
        "current-key": r.value,
        onJump: j
      }, null, 8, ["title", "runtime", "current-key"]),
      e.createElementVNode("div", Sg, [
        e.createVNode(Q, {
          "step-key": "sources",
          index: 0,
          title: q[0].title,
          hint: q[0].hint,
          runtime: p.value.sources
        }, {
          default: e.withCtx(() => [
            e.createElementVNode("p", _g, [
              k[3] || (k[3] = e.createElementVNode(
                "i",
                { class: "ri-book-2-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(v.$t("内置政策库：约 33 条常用财税要点（小规模优惠、六税两费、小微所得税、个税税率与专项附加、进项抵扣、税前扣除、发票、印花税、申报期限、会计准则等），整理截至 2025 年底，含 2026 年施行的《增值税法》。政策有执行期限，执行前请核对最新文件。")),
                1
                /* TEXT */
              )
            ]),
            e.createVNode(re, {
              kind: "policy",
              label: v.$t("导入企业财务制度"),
              hint: v.$t("报销制度、费用标准、审批流程等（PDF / Word / 文本），问答时一并检索"),
              disabled: !!F.value,
              onPicked: C
            }, null, 8, ["label", "hint", "disabled"]),
            _.value.length ? (e.openBlock(), e.createElementBlock("ul", Bg, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(_.value, (R) => (e.openBlock(), e.createElementBlock("li", {
                  key: R.id
                }, [
                  k[4] || (k[4] = e.createElementVNode(
                    "i",
                    { class: "ri-file-text-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createElementVNode(
                    "span",
                    wg,
                    e.toDisplayString(R.fileName),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    Cg,
                    e.toDisplayString(v.$t("{n} 段", { n: R.chunks })) + " · " + e.toDisplayString(e.unref(u.fmtDateTime)(R.importedAt)),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    onClick: (d) => b(R.id)
                  }, e.toDisplayString(v.$t("删除")), 9, Tg)
                ]))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])) : (e.openBlock(), e.createElementBlock(
              "p",
              Mg,
              e.toDisplayString(v.$t("还没有导入企业制度，只按内置政策库回答")),
              1
              /* TEXT */
            ))
          ]),
          _: 1
          /* STABLE */
        }, 8, ["title", "hint", "runtime"]),
        e.createVNode(Q, {
          "step-key": "ask",
          index: 1,
          title: q[1].title,
          hint: q[1].hint,
          runtime: p.value.ask
        }, {
          default: e.withCtx(() => [
            e.createElementVNode(
              "div",
              {
                ref_key: "listEl",
                ref: o,
                class: "fa-chat"
              },
              [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(D.value, (R) => (e.openBlock(), e.createElementBlock(
                    "div",
                    {
                      key: R.id,
                      class: e.normalizeClass(["fa-msg", R.role])
                    },
                    [
                      e.createElementVNode("div", Lg, [
                        e.createElementVNode(
                          "p",
                          Ug,
                          e.toDisplayString(R.text),
                          1
                          /* TEXT */
                        ),
                        R.role === "assistant" ? (e.openBlock(), e.createElementBlock("div", Pg, [
                          R.model ? (e.openBlock(), e.createElementBlock(
                            "span",
                            Fg,
                            e.toDisplayString(v.$t("由 {p0} 回答", { p0: e.unref(ye)(R.model) })),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          R.citations?.length ? (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-link",
                            onClick: (d) => P(R.id)
                          }, e.toDisplayString(V[R.id] ? v.$t("收起依据") : v.$t("查看依据（{n}）", { n: R.citations.length })), 9, zg)) : e.createCommentVNode("v-if", !0)
                        ])) : e.createCommentVNode("v-if", !0),
                        V[R.id] && R.citations?.length ? (e.openBlock(), e.createElementBlock("ol", Ag, [
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(R.citations, (d, f) => (e.openBlock(), e.createElementBlock("li", { key: f }, [
                              e.createElementVNode(
                                "strong",
                                null,
                                "[" + e.toDisplayString(f + 1) + "] " + e.toDisplayString(d.title),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "span",
                                Ig,
                                e.toDisplayString(d.source === "policy" ? v.$t("企业制度") : v.$t("内置政策")),
                                1
                                /* TEXT */
                              ),
                              d.ref && d.source === "builtin" ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Rg,
                                e.toDisplayString(d.ref),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              e.createElementVNode(
                                "p",
                                xg,
                                e.toDisplayString(d.excerpt),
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
                    2
                    /* CLASS */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                D.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                  "p",
                  Og,
                  e.toDisplayString(v.$t("还没有提问，试试下面的常见问题")),
                  1
                  /* TEXT */
                )),
                F.value === "ask" ? (e.openBlock(), e.createElementBlock("div", Kg, [
                  e.createElementVNode("div", qg, [
                    k[5] || (k[5] = e.createElementVNode(
                      "i",
                      { class: "ri-loader-4-line spin" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      " " + e.toDisplayString(v.$t("正在查资料作答…")),
                      1
                      /* TEXT */
                    )
                  ])
                ])) : e.createCommentVNode("v-if", !0)
              ],
              512
              /* NEED_PATCH */
            ),
            e.createElementVNode("div", jg, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(O, (R) => e.createElementVNode("button", {
                  key: R,
                  type: "button",
                  class: "ss-btn sm ghost",
                  disabled: !!F.value,
                  onClick: (d) => W(R)
                }, e.toDisplayString(R), 9, Wg)),
                64
                /* STABLE_FRAGMENT */
              ))
            ]),
            e.createElementVNode("div", Jg, [
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": k[0] || (k[0] = (R) => w.value = R),
                rows: "3",
                placeholder: v.$t("输入财税问题，Ctrl / ⌘ + Enter 发送"),
                disabled: F.value === "ask",
                onKeydown: e.withKeys(I, ["enter"])
              }, null, 40, Yg), [
                [e.vModelText, w.value]
              ]),
              e.createElementVNode("div", Gg, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary",
                  disabled: !!F.value || !w.value.trim(),
                  onClick: k[1] || (k[1] = (R) => W(w.value))
                }, [
                  k[6] || (k[6] = e.createElementVNode(
                    "i",
                    { class: "ri-send-plane-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(v.$t("发送")),
                    1
                    /* TEXT */
                  )
                ], 8, Hg),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm ghost",
                  disabled: !!F.value || !D.value.length,
                  onClick: H
                }, [
                  k[7] || (k[7] = e.createElementVNode(
                    "i",
                    { class: "ri-delete-bin-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(v.$t("清空")),
                    1
                    /* TEXT */
                  )
                ], 8, Qg)
              ])
            ])
          ]),
          _: 1
          /* STABLE */
        }, 8, ["title", "hint", "runtime"]),
        e.createVNode(Q, {
          "step-key": "memory",
          index: 2,
          title: q[2].title,
          hint: q[2].hint,
          runtime: p.value.memory
        }, {
          default: e.withCtx(() => [
            i.value?.notes ? (e.openBlock(), e.createElementBlock(
              "p",
              Xg,
              e.toDisplayString(i.value.notes),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock(
              "p",
              Zg,
              e.toDisplayString(v.$t("当前账套还没有记忆要点")),
              1
              /* TEXT */
            )),
            e.createElementVNode("div", eN, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": k[2] || (k[2] = (R) => g.value = R),
                type: "text",
                placeholder: v.$t("记一条要点，如：本公司差旅住宿一线城市上限 600 元 / 晚"),
                onKeydown: e.withKeys(Y, ["enter"])
              }, null, 40, tN), [
                [
                  e.vModelText,
                  g.value,
                  void 0,
                  { trim: !0 }
                ]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn sm primary",
                disabled: !!F.value || !g.value,
                onClick: Y
              }, [
                k[8] || (k[8] = e.createElementVNode(
                  "i",
                  { class: "ri-bookmark-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(v.$t("记住")),
                  1
                  /* TEXT */
                )
              ], 8, lN)
            ])
          ]),
          _: 1
          /* STABLE */
        }, 8, ["title", "hint", "runtime"])
      ])
    ]));
  }
}), oN = /* @__PURE__ */ se(nN, [["__scopeId", "data-v-45a1c87b"]]), aN = { class: "fa-workbench" }, sN = { class: "workbench-header" }, iN = { class: "heading" }, rN = { class: "eyebrow" }, dN = { class: "subtitle" }, cN = { class: "header-actions" }, uN = ["disabled"], mN = {
  key: 0,
  class: "fa-bar"
}, pN = ["title"], vN = ["value", "disabled"], yN = ["value"], VN = { class: "ss-chip" }, gN = ["title"], NN = ["value"], hN = ["value"], EN = {
  key: 1,
  class: "ss-panel fa-ledger-form"
}, kN = { class: "ss-muted" }, fN = { class: "ss-grid" }, $N = { class: "ss-field" }, bN = { class: "ss-field" }, DN = { class: "ss-field" }, SN = { value: "small" }, _N = { value: "general" }, BN = { class: "ss-field" }, wN = { value: "urban" }, CN = { value: "county" }, TN = { value: "other" }, MN = { class: "ss-field" }, LN = { class: "ss-field ss-check" }, UN = { class: "ss-field" }, PN = { class: "ss-actions" }, FN = ["disabled"], zN = { class: "fa-layout" }, AN = ["aria-label"], IN = ["aria-selected"], RN = { class: "fa-tabs__group" }, xN = ["aria-selected", "title", "onClick"], ON = {
  key: 0,
  class: "fa-badge"
}, KN = ["aria-selected"], qN = { class: "fa-main" }, jN = {
  key: 0,
  class: "ss-note info fa-progress"
}, WN = {
  key: 1,
  class: "fa-body"
}, JN = {
  key: 2,
  class: "ss-note danger"
}, YN = {
  key: 3,
  class: "ss-note"
}, Pe = "totalclaw:finance-agent-tab:v2", GN = /* @__PURE__ */ e.defineComponent({
  __name: "FinanceAgentWorkbenchView",
  setup(T) {
    const L = ie.useNotificationStore(), _ = Ee(), D = ["all", "micro", "agency", "manufacturing"], i = {
      voucher: Ss,
      tax: Nr,
      filing: Fd,
      expense: jc,
      reconcile: _m,
      statements: Np,
      risk: nv,
      budget: oy,
      cost: KV,
      contract: bg,
      qa: oN
    }, w = ["home", "overview", "settings"];
    function g() {
      try {
        const $ = localStorage.getItem(Pe);
        return w.includes($ || "") || _.some((z) => z.key === $) ? $ : "home";
      } catch {
        return "home";
      }
    }
    const F = ee, A = e.ref(g()), V = e.reactive({}), o = e.ref(!1), O = e.ref(!1), q = e.ref(!1), p = e.ref(""), r = e.ref(null), m = e.computed(() => F.value?.ledgers.find(($) => $.id === F.value?.activeLedgerId) || null), C = e.computed(() => {
      const $ = he(F.value?.settings.package || "all");
      return lt().map((z) => ({ ...z, items: z.modules.filter((n) => $.includes(n)).map((n) => _.find((N) => N.key === n)) })).filter((z) => z.items.length);
    }), b = e.computed(() => _.find(($) => $.key === A.value) || _[0]), W = e.computed(() => w.includes(A.value) ? null : i[A.value]), I = e.computed(() => ve[A.value] || "");
    function H($) {
      const z = F.value?.data;
      if (!z) return "";
      const n = $ === "voucher" ? z.docs.filter((N) => !N.claimId && N.status === "flagged").length : $ === "filing" ? z.filings.reduce((N, S) => N + S.items.filter((Z) => Z.status === "pending" || Z.status === "handed").length, 0) : $ === "expense" ? z.claims.filter((N) => !N.decision && N.items.length).length : $ === "risk" ? z.risks[0]?.findings.filter((N) => N.level === "high").length || 0 : $ === "budget" && z.budgetAnalyses[0]?.rows.filter((N) => N.level === "over").length || 0;
      return n ? String(n) : "";
    }
    function Y($) {
      A.value !== $ && delete V[$], A.value = $;
      try {
        localStorage.setItem(Pe, $);
      } catch {
      }
    }
    function P($, z) {
      !w.includes($) && !_.some((n) => n.key === $) || (Y($), V[$] = { ...z || {}, at: Date.now() });
    }
    async function j($) {
      q.value = !0;
      try {
        await J("ledger.switch", { id: $ }), await X();
      } catch (z) {
        L.error(u.errorMessage(z));
      } finally {
        q.value = !1;
      }
    }
    function v($) {
      r.value = $ ? { id: $.id, name: $.name, taxId: $.taxId, taxpayerType: $.taxpayerType, cityTier: $.cityTier, industry: $.industry, smallLowProfit: $.smallLowProfit, notes: $.notes } : { name: "", taxId: "", taxpayerType: "small", cityTier: "urban", industry: "", smallLowProfit: !0, notes: "" };
    }
    async function k() {
      if (r.value)
        try {
          await J("ledger.save", { input: r.value }), r.value = null, await X();
        } catch ($) {
          L.error(u.errorMessage($));
        }
    }
    async function R($) {
      const z = F.value?.ledgers.find((n) => n.id === $);
      if (!(!z || !window.confirm(t.t("删除账套「{p0}」及其全部票据、凭证和分析记录？此操作不可恢复。", { p0: z.name }))))
        try {
          await J("ledger.remove", { id: $ }), r.value = null, await X();
        } catch (n) {
          L.error(u.errorMessage(n));
        }
    }
    async function d($) {
      try {
        await J("settings.patch", { patch: { package: $ } }), await X();
        const z = he($);
        !w.includes(A.value) && !z.includes(A.value) && Y("home");
      } catch (z) {
        L.error(u.errorMessage(z));
      }
    }
    async function f() {
      O.value = !0;
      try {
        await Promise.all([X(), tt()]), o.value = !0, p.value = "";
      } catch ($) {
        p.value = u.errorMessage($);
      } finally {
        O.value = !1;
      }
    }
    let c = null;
    function x() {
      c || (c = setTimeout(() => {
        c = null, X().catch(() => {
        });
      }, 300));
    }
    const M = {};
    let te = null;
    return e.onMounted(() => {
      f(), te = et(($) => {
        if ($.type === "progress" && $.payload?.key) {
          const z = String($.payload.key);
          ve[z] = String($.payload.message || ""), clearTimeout(M[z]), ve[z] && (M[z] = setTimeout(() => {
            ve[z] = "";
          }, 2e4));
          return;
        }
        x();
      });
    }), e.onBeforeUnmount(() => {
      te?.(), te = null, c && clearTimeout(c);
      for (const $ of Object.values(M)) clearTimeout($);
    }), ($, z) => (e.openBlock(), e.createElementBlock("div", aN, [
      e.createElementVNode("header", sN, [
        e.createElementVNode("div", iN, [
          e.createVNode(Ze),
          z[16] || (z[16] = e.createElementVNode(
            "span",
            { class: "heading-icon" },
            [
              e.createElementVNode("i", { class: "ri-calculator-line" })
            ],
            -1
            /* CACHED */
          )),
          e.createElementVNode("div", null, [
            e.createElementVNode(
              "p",
              rN,
              e.toDisplayString($.$t("行业工作台")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "h1",
              null,
              e.toDisplayString($.$t("财务智能体")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              dN,
              e.toDisplayString($.$t("从发票到申报、报表，按月一步步带着做。结果都是草稿，由你核对确认。")),
              1
              /* TEXT */
            )
          ])
        ]),
        e.createElementVNode("div", cN, [
          e.createElementVNode("button", {
            class: "ss-btn",
            disabled: O.value,
            onClick: f
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(O.value ? "ri-loader-4-line spin" : "ri-refresh-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString($.$t("刷新")),
              1
              /* TEXT */
            )
          ], 8, uN)
        ])
      ]),
      e.createCommentVNode(" 账套 + 套餐 + 合规边界：一行 "),
      e.unref(F) ? (e.openBlock(), e.createElementBlock("section", mN, [
        e.createElementVNode("label", {
          class: "fa-bar__ledger",
          title: $.$t("代账公司一个客户一个账套；数据、问答记忆都跟着账套走")
        }, [
          z[17] || (z[17] = e.createElementVNode(
            "i",
            { class: "ri-building-2-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString($.$t("账套")),
            1
            /* TEXT */
          ),
          e.createElementVNode("select", {
            value: e.unref(F).activeLedgerId,
            disabled: q.value,
            onChange: z[0] || (z[0] = (n) => j(n.target.value))
          }, [
            e.createCommentVNode(" 首个账套名是创建时按当时语言写进数据的「默认账套」：显示时按当前语言；用户起的名字原样 "),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(e.unref(F).ledgers, (n) => (e.openBlock(), e.createElementBlock("option", {
                key: n.id,
                value: n.id
              }, e.toDisplayString(n.name === "默认账套" ? $.$t("默认账套") : n.name), 9, yN))),
              128
              /* KEYED_FRAGMENT */
            ))
          ], 40, vN),
          e.createElementVNode(
            "em",
            VN,
            e.toDisplayString(m.value?.taxpayerType === "general" ? $.$t("一般纳税人") : $.$t("小规模纳税人")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-link",
              onClick: z[1] || (z[1] = (n) => v(m.value))
            },
            e.toDisplayString($.$t("编辑")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-link",
              onClick: z[2] || (z[2] = (n) => v(null))
            },
            e.toDisplayString($.$t("新建账套")),
            1
            /* TEXT */
          )
        ], 8, pN),
        e.createElementVNode("label", {
          class: "fa-bar__pkg",
          title: $.$t("只影响左侧菜单显示哪些功能，不影响数据")
        }, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString($.$t("菜单显示")),
            1
            /* TEXT */
          ),
          e.createElementVNode("select", {
            value: e.unref(F).settings.package,
            onChange: z[3] || (z[3] = (n) => d(n.target.value))
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(D, (n) => e.createElementVNode("option", {
                key: n,
                value: n
              }, e.toDisplayString(e.unref(Ie)(n)), 9, hN)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 40, NN)
        ], 8, gN)
      ])) : e.createCommentVNode("v-if", !0),
      e.createCommentVNode(" 账套编辑 "),
      r.value ? (e.openBlock(), e.createElementBlock("section", EN, [
        e.createElementVNode("header", null, [
          e.createElementVNode("strong", null, [
            z[18] || (z[18] = e.createElementVNode(
              "i",
              { class: "ri-building-2-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              " " + e.toDisplayString(r.value.id ? $.$t("编辑账套") : $.$t("新建账套")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode(
            "span",
            kN,
            e.toDisplayString($.$t("税号用来判断票据抬头是不是本公司、是进项还是销项。")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", fN, [
          e.createElementVNode("label", $N, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString($.$t("公司名称")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": z[4] || (z[4] = (n) => r.value.name = n),
                type: "text"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [
                e.vModelText,
                r.value.name,
                void 0,
                { trim: !0 }
              ]
            ])
          ]),
          e.createElementVNode("label", bN, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString($.$t("统一社会信用代码")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": z[5] || (z[5] = (n) => r.value.taxId = n),
                type: "text",
                maxlength: "20"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [
                e.vModelText,
                r.value.taxId,
                void 0,
                { trim: !0 }
              ]
            ])
          ]),
          e.createElementVNode("label", DN, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString($.$t("纳税人类型")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode(
              "select",
              {
                "onUpdate:modelValue": z[6] || (z[6] = (n) => r.value.taxpayerType = n)
              },
              [
                e.createElementVNode(
                  "option",
                  SN,
                  e.toDisplayString($.$t("小规模纳税人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "option",
                  _N,
                  e.toDisplayString($.$t("一般纳税人")),
                  1
                  /* TEXT */
                )
              ],
              512
              /* NEED_PATCH */
            ), [
              [e.vModelSelect, r.value.taxpayerType]
            ])
          ]),
          e.createElementVNode("label", BN, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString($.$t("城建税所在地")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode(
              "select",
              {
                "onUpdate:modelValue": z[7] || (z[7] = (n) => r.value.cityTier = n)
              },
              [
                e.createElementVNode(
                  "option",
                  wN,
                  e.toDisplayString($.$t("市区（7%）")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "option",
                  CN,
                  e.toDisplayString($.$t("县城、镇（5%）")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "option",
                  TN,
                  e.toDisplayString($.$t("其他（1%）")),
                  1
                  /* TEXT */
                )
              ],
              512
              /* NEED_PATCH */
            ), [
              [e.vModelSelect, r.value.cityTier]
            ])
          ]),
          e.createElementVNode("label", MN, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString($.$t("行业")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": z[8] || (z[8] = (n) => r.value.industry = n),
                type: "text"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [
                e.vModelText,
                r.value.industry,
                void 0,
                { trim: !0 }
              ]
            ])
          ]),
          e.createElementVNode("label", LN, [
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": z[9] || (z[9] = (n) => r.value.smallLowProfit = n),
                type: "checkbox"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelCheckbox, r.value.smallLowProfit]
            ]),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString($.$t("小型微利企业（所得税 5%、六税两费减半）")),
              1
              /* TEXT */
            )
          ])
        ]),
        e.createElementVNode("label", UN, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString($.$t("账套备注（智能体会记住，分析和问答时参考）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "textarea",
            {
              "onUpdate:modelValue": z[10] || (z[10] = (n) => r.value.notes = n),
              rows: "3"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelText, r.value.notes]
          ])
        ]),
        e.createElementVNode("div", PN, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: !r.value.name,
            onClick: k
          }, [
            z[19] || (z[19] = e.createElementVNode(
              "i",
              { class: "ri-check-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString($.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, FN),
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn ghost",
              onClick: z[11] || (z[11] = (n) => r.value = null)
            },
            e.toDisplayString($.$t("取消")),
            1
            /* TEXT */
          ),
          z[21] || (z[21] = e.createElementVNode(
            "span",
            { class: "grow" },
            null,
            -1
            /* CACHED */
          )),
          r.value.id && (e.unref(F)?.ledgers.length || 0) > 1 ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-btn danger sm",
            onClick: z[12] || (z[12] = (n) => R(r.value.id))
          }, [
            z[20] || (z[20] = e.createElementVNode(
              "i",
              { class: "ri-delete-bin-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString($.$t("删除账套")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ])
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", zN, [
        e.createCommentVNode(" 左侧菜单：开始 + 按用途分组的功能 + 设置 "),
        e.createElementVNode("nav", {
          class: "fa-tabs",
          role: "tablist",
          "aria-label": $.$t("功能菜单")
        }, [
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass(["fa-tab", { active: A.value === "home" }]),
            "aria-selected": A.value === "home",
            onClick: z[13] || (z[13] = (n) => Y("home"))
          }, [
            z[22] || (z[22] = e.createElementVNode(
              "i",
              { class: "ri-home-4-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString($.$t("开始")),
              1
              /* TEXT */
            )
          ], 10, IN),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(C.value, (n) => (e.openBlock(), e.createElementBlock(
              e.Fragment,
              {
                key: n.key
              },
              [
                e.createElementVNode(
                  "span",
                  RN,
                  e.toDisplayString(n.title),
                  1
                  /* TEXT */
                ),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(n.items, (N) => (e.openBlock(), e.createElementBlock("button", {
                    key: N.key,
                    type: "button",
                    role: "tab",
                    class: e.normalizeClass(["fa-tab", { active: A.value === N.key }]),
                    "aria-selected": A.value === N.key,
                    title: N.when,
                    onClick: (S) => Y(N.key)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(N.icon)
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(N.title),
                      1
                      /* TEXT */
                    ),
                    H(N.key) ? (e.openBlock(), e.createElementBlock(
                      "em",
                      ON,
                      e.toDisplayString(H(N.key)),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0)
                  ], 10, xN))),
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
          z[24] || (z[24] = e.createElementVNode(
            "span",
            { class: "fa-tabs__line" },
            null,
            -1
            /* CACHED */
          )),
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass(["fa-tab", { active: A.value === "settings" }]),
            "aria-selected": A.value === "settings",
            onClick: z[14] || (z[14] = (n) => Y("settings"))
          }, [
            z[23] || (z[23] = e.createElementVNode(
              "i",
              { class: "ri-settings-3-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString($.$t("设置")),
              1
              /* TEXT */
            )
          ], 10, KN)
        ], 8, AN),
        e.createElementVNode("div", qN, [
          I.value ? (e.openBlock(), e.createElementBlock("p", jN, [
            z[25] || (z[25] = e.createElementVNode(
              "i",
              { class: "ri-loader-4-line spin" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(I.value),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          o.value ? (e.openBlock(), e.createElementBlock("div", WN, [
            A.value === "home" ? (e.openBlock(), e.createBlock(Qt, {
              key: e.unref(F)?.activeLedgerId,
              onGoto: P,
              onSetup: z[15] || (z[15] = (n) => v(m.value))
            })) : A.value === "overview" ? (e.openBlock(), e.createBlock(Tl, {
              key: 1,
              onGoto: P
            })) : A.value === "settings" ? (e.openBlock(), e.createBlock(Qn, { key: 2 })) : (e.openBlock(), e.createBlock(e.resolveDynamicComponent(W.value), {
              key: `${A.value}-${e.unref(F)?.activeLedgerId}`,
              meta: b.value,
              focus: V[A.value] || null,
              onGoto: P
            }, null, 40, ["meta", "focus"]))
          ])) : p.value ? (e.openBlock(), e.createElementBlock("p", JN, [
            z[26] || (z[26] = e.createElementVNode(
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
          ])) : (e.openBlock(), e.createElementBlock("p", YN, [
            z[27] || (z[27] = e.createElementVNode(
              "i",
              { class: "ri-loader-4-line spin" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString($.$t("正在加载工作台…")),
              1
              /* TEXT */
            )
          ]))
        ])
      ])
    ]));
  }
}), HN = /* @__PURE__ */ se(GN, [["__scopeId", "data-v-d13626b2"]]);
export {
  HN as default
};
