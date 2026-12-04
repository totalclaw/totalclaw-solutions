const e = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue"];
if (!e) throw new Error("宿主模块未就绪：npm:vue");
e.default;
const Y = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts"];
if (!Y) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts");
Y.default;
const G = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue-router"];
if (!G) throw new Error("宿主模块未就绪：npm:vue-router");
G.default;
const ce = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/PageBackButton.vue"];
if (!ce) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/PageBackButton.vue");
const qe = ce.default, ue = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/StepRunAlert.vue"];
if (!ue) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/StepRunAlert.vue");
const Pe = ue.default, J = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/composables/useStepWatchdog.ts"];
if (!J) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/composables/useStepWatchdog.ts");
J.default;
const o = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/i18n.ts"];
if (!o) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/i18n.ts");
o.default;
const Me = {
  class: "fdv",
  dir: "ltr"
}, He = { class: "fdv-caret" }, Fe = ["title"], Ke = { class: "fdv-stat" }, Ue = { class: "add" }, xe = { class: "del" }, ze = ["title"], Xe = {
  key: 0,
  class: "fdv-body"
}, Ye = { class: "fdv-gutter" }, Ge = { class: "fdv-txt" }, Je = {
  key: 0,
  class: "fdv-empty"
}, Qe = /* @__PURE__ */ e.defineComponent({
  __name: "FileDiffViewer",
  props: {
    change: {}
  },
  emits: ["open"],
  setup(v) {
    const c = v, p = e.ref(!1), D = e.computed(() => c.change.action), I = e.computed(() => ({ write: o.t("写入"), patch: o.t("修改"), read: o.t("读取") })[c.change.action] || c.change.action), a = e.computed(() => {
      const u = c.change, f = [], i = (m) => (m || "").replace(/\n$/, "").split(`
`);
      if (u.action === "write" && u.content != null)
        for (const m of i(u.content)) f.push({ t: "add", text: m });
      else if (u.action === "patch")
        if (u.patchText)
          for (const m of i(u.patchText))
            f.push({ t: m.startsWith("+") ? "add" : m.startsWith("-") ? "del" : "ctx", text: m });
        else {
          for (const m of i(u.oldString || "")) f.push({ t: "del", text: m });
          for (const m of i(u.newString || "")) f.push({ t: "add", text: m });
        }
      return f.slice(0, 400);
    }), L = e.computed(() => a.value.filter((u) => u.t === "add").length), V = e.computed(() => a.value.filter((u) => u.t === "del").length);
    return (u, f) => (e.openBlock(), e.createElementBlock(
      e.Fragment,
      null,
      [
        e.createCommentVNode(" 代码 diff 始终左到右（界面整体随语言 RTL 时也一样） "),
        e.createElementVNode("div", Me, [
          e.createElementVNode("div", {
            class: "fdv-head",
            onClick: f[1] || (f[1] = (i) => p.value = !p.value)
          }, [
            e.createElementVNode(
              "span",
              He,
              e.toDisplayString(p.value ? "▸" : "▾"),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["fdv-action", D.value])
              },
              e.toDisplayString(I.value),
              3
              /* TEXT, CLASS */
            ),
            e.createElementVNode("span", {
              class: "fdv-path",
              title: v.change.path
            }, e.toDisplayString(v.change.path), 9, Fe),
            e.createElementVNode("span", Ke, [
              e.createElementVNode(
                "span",
                Ue,
                "+" + e.toDisplayString(L.value),
                1
                /* TEXT */
              ),
              f[2] || (f[2] = e.createTextVNode()),
              e.createElementVNode(
                "span",
                xe,
                "-" + e.toDisplayString(V.value),
                1
                /* TEXT */
              )
            ]),
            v.change.path ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              class: "fdv-open",
              title: u.$t("打开文件"),
              onClick: f[0] || (f[0] = e.withModifiers((i) => u.$emit("open", v.change.path), ["stop"]))
            }, "↗", 8, ze)) : e.createCommentVNode("v-if", !0)
          ]),
          p.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("div", Xe, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(a.value, (i, m) => (e.openBlock(), e.createElementBlock(
                "div",
                {
                  key: m,
                  class: e.normalizeClass(["fdv-line", i.t])
                },
                [
                  e.createElementVNode(
                    "span",
                    Ye,
                    e.toDisplayString(i.t === "add" ? "+" : i.t === "del" ? "-" : " "),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    Ge,
                    e.toDisplayString(i.text),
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
            a.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "div",
              Je,
              e.toDisplayString(u.$t("（无文本改动内容）")),
              1
              /* TEXT */
            ))
          ]))
        ])
      ],
      2112
      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
    ));
  }
}), pe = (v, c) => {
  const p = v.__vccOpts || v;
  for (const [D, I] of c)
    p[D] = I;
  return p;
}, Ze = /* @__PURE__ */ pe(Qe, [["__scopeId", "data-v-6cf7e50f"]]), H = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/markdown.ts"];
if (!H) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/markdown.ts");
H.default;
const me = "sol-rd-workflow", et = [
  { id: "web", label: o.t("Web 网站 / 应用"), stackHint: "React/Vue + TypeScript" },
  { id: "h5", label: o.t("H5 页面 / 活动页"), stackHint: o.t("Vue/React + 移动端适配") },
  { id: "miniprogram", label: o.t("小程序"), stackHint: o.t("微信小程序 / uni-app / Taro") },
  { id: "app", label: o.t("App（移动端）"), stackHint: o.t("Flutter/React Native 或原生") },
  { id: "desktop", label: o.t("桌面应用"), stackHint: "Electron/Tauri" },
  { id: "backend", label: o.t("后端 / 服务"), stackHint: "Node/Python/Go + REST/gRPC" },
  { id: "data_ai", label: o.t("数据 / AI"), stackHint: o.t("Python + 数据管道/大模型") },
  { id: "other", label: o.t("其他（自填技术栈）"), stackHint: "" }
], tt = [
  { id: "intake", name: o.t("客户交付需求"), roleId: "", icon: "clipboard", duty: o.t("收集需求与开发类型，缺必填不放行"), writesFiles: !1 },
  { id: "pm", name: o.t("AI 产品经理"), roleId: "ai-pm", icon: "clipboard", duty: o.t("需求分析、选项式头脑风暴、用户故事与任务拆解"), writesFiles: !1 },
  { id: "dev", name: o.t("AI 开发工程师"), roleId: "ai-dev", icon: "code", duty: o.t("技术方案 + 在工作区编写代码 + 基础自测"), writesFiles: !0 },
  { id: "reviewer", name: o.t("AI 代码评审员"), roleId: "ai-reviewer", icon: "search", duty: o.t("审查 Bug 与安全、规范检查、生成单元测试"), writesFiles: !0 },
  { id: "qa", name: o.t("AI 测试工程师"), roleId: "ai-qa", icon: "bug", duty: o.t("编写并执行测试用例、回归、Bug 报告"), writesFiles: !0 },
  { id: "ops", name: o.t("AI 运维工程师"), roleId: "ai-ops", icon: "server", duty: o.t("自动化部署发布、监控告警、故障自愈与成本优化"), writesFiles: !1 }
], C = Object.fromEntries(
  [
    "projectName",
    "devType",
    "requirement",
    "constraints",
    "techStack",
    "outputDir",
    "node_pm_result",
    "node_brainstorm_choice",
    "node_dev_result",
    "node_reviewer_result",
    "node_qa_result"
  ].map((v) => [v, `{${v}}`])
), j = o.t("\n\n【缺料规则】遇到必须由用户拍板或补充才能继续的关键信息（缺账号/密钥/接口文档/目标平台细节/歧义需求等），不要臆造，在回复**开头**用一行 `【需要补充】` 列出缺什么、为什么，并只在已知信息范围内先给出可交付的部分，把待补项清楚标出，等用户补齐后可在下一轮继续。"), X = o.t("\n\n【工作区·必须遵守】你的**当前工作目录就是本项目产出目录**「${outputDir}/${projectName}/」（已自动创建好，可直接写入，不用自己再建）。用文件工具（write_file/patch/read_file）把代码真实写进来：**直接用相对路径即可**（例如 write_file 到 `src/index.html`、`README.md`），也可用完整绝对路径「${outputDir}/${projectName}/src/index.html」。不要把文件写到工作目录之外。每个文件用规范项目结构 + 必要注释；改动前先 read_file 看现状再 patch。", C), nt = o.t(`

【机器可读方向清单·必须输出】在全部内容的最末尾另起一段，严格用如下格式列出你上面第 2 步提出的候选产品方向（系统据此为用户生成可勾选的方向按钮）。每个方向单独一行、控制在 40 字内、格式「方向名：一句话卖点」，不要编号字母、不要在这两行标记之外添加任何字符：
===BRAINSTORM_OPTIONS===
方向一名称：一句话卖点
方向二名称：一句话卖点
===END_BRAINSTORM_OPTIONS===`), b = [
  {
    id: "pm",
    name: o.t("② AI 产品经理 · 需求与规划"),
    roleId: "ai-pm",
    goal: o.t(`你是资深 AI 产品经理，负责需求分析与产品规划。项目「\${projectName}」，开发类型：\${devType}。基于客户需求，产出（Markdown）：
1. 需求澄清：列 3-6 个关键待确认问题；
2. **选项式头脑风暴（重要）**：给出 3-5 个候选产品方向/功能组合，每个含「一句话卖点 + 适用场景 + 粗略工作量」，清晰编号列出供用户选择（工作流会在你产出后暂停，让用户勾选一个方向或自填后再继续）；
3. 供用户拍板：给出你推荐的方向与理由，以及基于该方向的 MVP 范围(本期做/不做)、用户故事(含验收标准)、编号任务拆解(标 P0/P1/P2 与依赖)、产品路线图。
结构化、可直接交付开发。信息不足处显式标「缺：X」，不编造。

客户需求：
\${requirement}

约束：\${constraints}`, C) + nt + j
  },
  {
    id: "dev",
    name: o.t("③ AI 开发工程师 · 技术方案 + 编码"),
    roleId: "ai-dev",
    goal: o.t(`你是资深 AI 开发工程师。基于产品经理的规划，开发类型「\${devType}」，技术栈偏好「\${techStack}」（未指定则按开发类型选主流栈并说明理由）：
1. 给《技术设计》：架构、模块划分、数据模型、关键接口、依赖选型；
2. **真实编写代码**：按任务逐模块用文件工具把可运行代码写进工作区，遵循该语言/框架规范；
3. 基础自测：给自测步骤或简单自测用例与预期。
未实现/待定/需第三方凭据处标「缺：X」。

产品规划：
\${node_pm_result}

【用户已拍板的产品方向 —— 必须严格按此方向开发，不要另选方向】
\${node_brainstorm_choice}`, C) + X + j
  },
  {
    id: "reviewer",
    name: o.t("④ AI 代码评审员 · 评审 + 单测"),
    roleId: "ai-reviewer",
    goal: o.t(`你是严格的 AI 代码评审员。read_file 读开发写入工作区的代码，逐项审查：
1. 潜在 Bug（问题/场景/影响/修法）、边界与错误处理；
2. 安全审查（注入/越权/密钥硬编码/依赖漏洞…按 P0/P1/P2 排）；
3. 规范与可维护性，给具体修改建议；
4. **用文件工具为核心逻辑写真实可运行的单元测试**（标框架，覆盖正常/边界/异常）。
给出是否可进入测试的结论与必须先改的 P0 阻塞项（有 P0 建议打回开发）。

技术方案：
\${node_dev_result}`, C) + X + j
  },
  {
    id: "qa",
    name: o.t("⑤ AI 测试工程师 · 测试用例 + 执行"),
    roleId: "ai-qa",
    goal: o.t(`你是 AI 测试工程师。基于规划、代码与评审：
1. 按验收标准编写功能/边界/异常/兼容测试用例（表格：编号/前置/步骤/预期/优先级）；
2. 设计集成与回归用例；
3. **用文件工具把可执行的自动化测试写进工作区并尽量执行**，记录通过/失败，失败项自动生成 Bug 报告（标题/复现/期望vs实际/严重度/指向模块）；
4. 给发布准入准出结论，未达标列阻断项。
缺可执行环境/测试数据标「缺：X」。

规划：
\${node_pm_result}

评审：
\${node_reviewer_result}`, C) + X + j
  },
  {
    id: "ops",
    name: o.t("⑥ AI 运维工程师 · 部署运维"),
    roleId: "ai-ops",
    goal: o.t(`你是 AI 运维工程师，负责自动化部署与发布、监控告警、故障自愈与成本优化。基于已通过测试的产物、开发类型「\${devType}」：
1. 自动化部署与发布：环境、构建、CI/CD 步骤、回滚策略（结合平台给容器/Serverless/静态托管/应用商店等具体做法，可写 CI 配置/部署脚本到工作区）；
2. 智能监控与告警：关键指标(可用/延迟/错误率/资源/成本)、阈值、通知方式；
3. 故障自愈：常见故障与自愈动作(重启/扩缩容/熔断/切流)及人工介入边界；
4. 成本优化 + 上线检查清单。
缺目标环境/云账号/密钥标「缺：X」，不臆造真实凭据。

测试结论：
\${node_qa_result}

技术方案：
\${node_dev_result}`, C) + j
  }
];
function ot(v) {
  const c = Date.now(), p = [];
  return p.push({ id: "start", type: "start", name: o.t("开始"), config: {}, next: ["pm"], position: { x: 40, y: 40 } }), p.push({ id: "pm", type: "llm_call", name: b[0].name, config: { goal: b[0].goal, roleId: "ai-pm" }, next: ["brainstorm"], position: { x: 340, y: 40 } }), p.push({
    id: "brainstorm",
    type: "human_confirm",
    name: o.t("确认产品方向（可自填）"),
    config: {
      question: o.t("从产品经理提出的候选方向里勾选一个，或在下方回答它的澄清问题 / 自填你的方向与优先级"),
      detail: o.t(`AI 产品经理的候选方向与澄清问题如下，请勾选一个方向，并可在下方补充框回答上面的澄清问题：

\${node_pm_result}`, C),
      // optionsFrom：运行时从 PM 产出（node_pm_result）里抽取模型真实给出的候选方向当选项；
      // 抽不到（模型没按格式输出）才回落下面这组静态通用项。这样"可选项"永远贴合模型实际产出。
      optionsFrom: "node_pm_result",
      options: [o.t("MVP 快速验证（先跑通核心闭环）"), o.t("完整功能（覆盖主要场景）"), o.t("技术预研（验证可行性/难点）")],
      requireComment: !1,
      approveLabel: o.t("按此方向继续"),
      rejectLabel: o.t("打回产品经理重做")
    },
    next: ["dev"],
    position: { x: 640, y: 40 }
  }), p.push({ id: "dev", type: "llm_call", name: b[1].name, config: { goal: b[1].goal, roleId: "ai-dev" }, next: ["reviewer"], position: { x: 40, y: 230 } }), p.push({ id: "reviewer", type: "llm_call", name: b[2].name, config: { goal: b[2].goal, roleId: "ai-reviewer" }, next: ["qa"], position: { x: 340, y: 230 } }), p.push({ id: "qa", type: "llm_call", name: b[3].name, config: { goal: b[3].goal, roleId: "ai-qa" }, next: ["ops"], position: { x: 640, y: 230 } }), p.push({ id: "ops", type: "llm_call", name: b[4].name, config: { goal: b[4].goal, roleId: "ai-ops" }, next: ["end"], position: { x: 40, y: 420 } }), p.push({ id: "end", type: "end", name: o.t("完成"), config: {}, next: [], position: { x: 340, y: 420 } }), {
    id: me,
    name: o.t("研发工作流"),
    description: o.t("客户需求 → AI 产品经理(选项式头脑风暴) → AI 开发(工作区写代码) → AI 代码评审(+单测) → AI 测试 → AI 运维，逐节点真执行、缺料暂停补充"),
    version: 1,
    nodes: p,
    inputs: [
      { key: "requirement", label: o.t("客户交付需求"), defaultValue: v?.requirement || "" },
      { key: "projectName", label: o.t("项目名称"), defaultValue: v?.projectName },
      { key: "devType", label: o.t("开发类型"), defaultValue: v?.devType || "" },
      { key: "techStack", label: o.t("技术栈偏好（可选）"), defaultValue: v?.techStack || "" },
      { key: "constraints", label: o.t("约束（截止/预算/合规，可选）"), defaultValue: v?.constraints || "" },
      { key: "outputDir", label: o.t("产出地址"), defaultValue: v?.outputDir || "" }
    ],
    createdAt: c,
    updatedAt: c
  };
}
const rt = { class: "rdw" }, at = { class: "rdw-top" }, lt = { class: "rdw-title" }, st = { class: "rdw-sub" }, it = {
  key: 0,
  class: "rdw-intake"
}, dt = { class: "rdw-field" }, ct = ["disabled"], ut = {
  key: 0,
  class: "ri-attachment-2",
  "aria-hidden": "true"
}, pt = ["placeholder"], mt = {
  key: 0,
  class: "rdw-attached"
}, vt = ["title"], ft = { class: "rdw-row" }, _t = { class: "rdw-field" }, ht = {
  value: "",
  disabled: ""
}, gt = ["value"], kt = { class: "rdw-field" }, yt = ["placeholder"], wt = { class: "rdw-field" }, Nt = { class: "rdw-outdir" }, St = ["placeholder"], bt = ["disabled"], Et = {
  key: 0,
  class: "rdw-outdir-hint"
}, Tt = { class: "rdw-row" }, Vt = { class: "rdw-field" }, Dt = ["placeholder"], $t = { class: "rdw-field" }, At = ["placeholder"], Bt = {
  key: 0,
  class: "rdw-err"
}, Ct = ["disabled"], It = {
  key: 1,
  class: "rdw-history"
}, Lt = { class: "rdw-history-head" }, Wt = { class: "rdw-history-sub" }, Ot = { class: "rdw-history-list" }, Rt = { class: "rdw-history-main" }, jt = { class: "rdw-history-name" }, qt = {
  key: 0,
  class: "rdw-history-type"
}, Pt = { class: "rdw-history-time" }, Mt = ["title"], Ht = {
  key: 0,
  class: "rdw-history-req"
}, Ft = { class: "rdw-history-actions" }, Kt = ["disabled", "onClick"], Ut = ["onClick"], xt = ["onClick"], zt = ["onClick"], Xt = { class: "rdw-run" }, Yt = { class: "rdw-run-head" }, Gt = { class: "rdw-run-actions" }, Jt = ["disabled"], Qt = { class: "rdw-nodes" }, Zt = ["onClick"], en = { class: "rdw-node-name" }, tn = { class: "rdw-node-badge" }, nn = {
  key: 0,
  class: "rdw-node-elapsed"
}, on = { class: "rdw-node-metrics" }, rn = { class: "rdw-node-duty" }, an = {
  key: 0,
  class: "rdw-node-activity"
}, ln = ["data-human-confirm"], sn = { class: "rdw-confirm-q" }, dn = ["innerHTML"], cn = {
  key: 1,
  class: "rdw-opts"
}, un = ["value"], pn = ["placeholder"], mn = { class: "rdw-confirm-actions" }, vn = ["innerHTML"], fn = {
  key: 3,
  class: "rdw-node-changes"
}, ie = "rdw.history.v1", de = 30, _n = /* @__PURE__ */ e.defineComponent({
  __name: "RdWorkflowWorkbenchView",
  setup(v) {
    const c = () => window.electronAPI, p = G.useRouter(), D = et, I = tt.filter((t) => t.id !== "intake"), a = e.reactive({ requirement: "", projectName: "", devType: "", techStack: "", constraints: "", outputDir: "" }), L = e.ref(!1), V = e.ref(!1), u = e.ref(!1), f = e.ref([]), i = e.ref(""), m = e.ref(!1), g = e.ref(""), _ = e.ref("running"), w = e.ref("");
    function ve() {
      try {
        const t = localStorage.getItem(ie), n = t ? JSON.parse(t) : [];
        return Array.isArray(n) ? n : [];
      } catch {
        return [];
      }
    }
    const S = e.ref(ve());
    let k = "";
    function F() {
      try {
        localStorage.setItem(ie, JSON.stringify(S.value.slice(0, de)));
      } catch {
      }
    }
    function fe(t) {
      S.value = [t, ...S.value].slice(0, de), F();
    }
    function E(t, n) {
      if (!t) return;
      const r = S.value.findIndex((l) => l.id === t);
      r >= 0 && (S.value[r] = { ...S.value[r], ...n }, F());
    }
    async function Q(t) {
      if (t)
        try {
          const n = await c().solution?.openPath?.(t);
          n && n.ok === !1 && (i.value = n.error || o.t("打不开目录（可能还没生成，或已被移动）"));
        } catch (n) {
          i.value = n?.message || String(n);
        }
    }
    function _e(t) {
      Q(t.projectDir);
    }
    function he(t) {
      a.requirement = t.requirement || "", a.projectName = t.projectName || "", a.outputDir = t.outputDir || "", a.techStack = t.techStack || "", a.constraints = t.constraints || "", a.devType = t.devTypeId || "", i.value = "";
      try {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch {
      }
    }
    function ge(t) {
      S.value = S.value.filter((n) => n.id !== t), F();
    }
    function ke(t) {
      try {
        return new Date(t).toLocaleString();
      } catch {
        return "";
      }
    }
    function ye(t) {
      return { running: o.t("执行中"), paused: o.t("等待补充"), done: o.t("已完成"), failed: o.t("失败"), cancelled: o.t("已取消") }[t] || t;
    }
    const s = e.reactive({}), q = () => ({ status: "pending", output: "", files: [] });
    for (const t of I) s[t.id] = q();
    s.brainstorm = q();
    const h = (t) => s[t] || q(), W = e.reactive(/* @__PURE__ */ new Set()), we = (t) => {
      W.has(t) ? W.delete(t) : W.add(t);
    }, Z = e.ref(0);
    let O = null;
    function ee() {
      O || (O = setInterval(() => {
        Z.value++;
      }, 1e3));
    }
    function Ne() {
      O && (clearInterval(O), O = null);
    }
    function Se(t) {
      const n = s[t]?.startedAt;
      return n ? (Z.value, Math.max(0, Math.floor((Date.now() - n) / 1e3))) : 0;
    }
    const te = e.ref(0);
    function K() {
      te.value = Date.now();
    }
    const P = J.useStepWatchdog({
      running: () => m.value && _.value === "running",
      startedAt: () => {
        let t = 0;
        for (const n of Object.values(s)) n.status === "running" && n.startedAt && n.startedAt > t && (t = n.startedAt);
        return t || null;
      },
      kind: "llm",
      lastProgressAt: () => te.value || null
    });
    function be(t) {
      return (s[t]?.files || []).reduce((n, r) => r.action === "write" ? n + (r.content ? r.content.split(`
`).length : 0) : r.action === "patch" ? n + (r.newString ? r.newString.split(`
`).length : r.patchText ? r.patchText.split(`
`).filter((l) => l.startsWith("+")).length : 0) : n, 0);
    }
    const d = e.ref(null);
    let R = "", U = null, x = null, z = null;
    const Ee = e.computed(() => {
      const t = D.find((n) => n.id === a.devType);
      return t?.stackHint ? o.t("留空则由 AI 按需求选择，常见如：") + t.stackHint : o.t("如 React + TS / FastAPI …");
    });
    function ne() {
      return a.techStack.trim() || o.t("未指定（按需求和开发类型选择；需求里写的限制优先，例如不用外部库就用原生实现）");
    }
    const Te = e.computed(() => d.value ? s[d.value.nodeId] ? d.value.nodeId : "pm" : ""), Ve = e.computed(() => ({ running: o.t("执行中"), paused: o.t("等待补充"), done: o.t("已完成"), failed: o.t("失败"), cancelled: o.t("已取消") })[_.value]);
    function De(t) {
      return { pending: o.t("待执行"), running: o.t("执行中"), paused: o.t("等待补充"), done: o.t("已完成"), failed: o.t("失败") }[t];
    }
    async function $e() {
      if (!V.value) {
        V.value = !0;
        try {
          const t = await c().rdParseDoc();
          if (t?.canceled) return;
          if (!t?.ok) {
            i.value = t?.message || o.t("解析失败");
            return;
          }
          f.value = (t.files || []).map((n) => ({ name: n.name, reason: n.reason })), t.combinedText && (a.requirement = (a.requirement.trim() ? a.requirement.trim() + `

` : "") + t.combinedText), i.value = "";
        } catch (t) {
          i.value = t?.message || String(t);
        } finally {
          V.value = !1;
        }
      }
    }
    async function oe() {
      if (!u.value) {
        u.value = !0;
        try {
          const t = await c().rdPickOutputDir?.();
          if (t?.canceled) return;
          if (!t?.ok) {
            i.value = t?.message || o.t("选择产出地址失败");
            return;
          }
          t.dir && (a.outputDir = t.dir, i.value = "");
        } catch (t) {
          i.value = t?.message || String(t);
        } finally {
          u.value = !1;
        }
      }
    }
    async function Ae() {
      if (i.value = "", !a.requirement.trim()) {
        i.value = o.t("请填写需求描述");
        return;
      }
      if (!a.devType) {
        i.value = o.t("请选择开发类型");
        return;
      }
      if (!a.outputDir.trim()) {
        i.value = o.t("请先选择产出地址（代码落地目录），否则无法开始研发");
        return;
      }
      L.value = !0;
      try {
        const t = D.find((T) => T.id === a.devType)?.label || a.devType, n = a.projectName.trim() || "rd-project", r = a.outputDir.trim(), l = ot({
          requirement: a.requirement.trim(),
          projectName: n,
          devType: o.t(t),
          techStack: ne(),
          constraints: a.constraints.trim() || o.t("（无特殊约束）"),
          outputDir: r
        });
        await c().saveWorkflow(l), Be(), m.value = !0, _.value = "running", w.value = `${r}/${n}`, k = `local_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, fe({
          id: k,
          projectName: n,
          outputDir: r,
          projectDir: w.value,
          requirement: a.requirement.trim().slice(0, 400),
          devTypeId: a.devType,
          devTypeLabel: o.t(t),
          techStack: a.techStack.trim(),
          constraints: a.constraints.trim(),
          startedAt: Date.now(),
          status: "running"
        }), s.pm && (s.pm.status = "running"), R = "pm";
        const N = await c().runWorkflow({ workflowId: me, input: {
          requirement: a.requirement.trim(),
          projectName: n,
          devType: o.t(t),
          techStack: ne(),
          constraints: a.constraints.trim() || o.t("（无特殊约束）"),
          outputDir: r
        } }), y = N?.runId || N?.id || $.find((T) => T.runId)?.runId || "";
        if (y) {
          E(k, { id: y }), k = y, g.value = y;
          const T = $;
          $ = [];
          for (const B of T)
            (!B.runId || B.runId === y) && re(B);
        }
      } catch (t) {
        i.value = t?.message || String(t), m.value = !1, _.value = "failed", k && E(k, { status: "failed" }), M();
      } finally {
        L.value = !1;
      }
    }
    function Be() {
      M(), U = c().onWorkflowEvent((t) => Ie(t)), x = c().onStreamToolUse((t) => Le(t)), z = c().onStreamSubagentProgress?.((t) => Ce(t)) || null, ee();
    }
    function M() {
      try {
        U?.();
      } catch {
      }
      try {
        x?.();
      } catch {
      }
      try {
        z?.();
      } catch {
      }
      U = x = z = null, Ne();
    }
    function Ce(t) {
      if (t?.runId && g.value && t.runId !== g.value) return;
      const n = s[t?.nodeId || R];
      if (!n || n.status !== "running") return;
      K();
      const r = t?.kind === "tool_use" ? o.t("调用工具") : t?.kind === "nested_summary" ? o.t("小结") : o.t("思考"), l = String(t?.toolName || t?.preview || "").slice(0, 80);
      n.activity = l ? `${r}${o.t("：")}${l}` : r;
    }
    let $ = [];
    function Ie(t) {
      if (t) {
        if (!g.value) {
          $.push(t), $.length > 800 && $.shift();
          return;
        }
        t.runId && t.runId !== g.value || re(t);
      }
    }
    function re(t) {
      const n = t.nodeId;
      switch (K(), t.kind) {
        case "run:started":
          _.value = "running";
          break;
        case "node:entered":
          n && s[n] && (s[n].status = "running", s[n].startedAt = Date.now(), s[n].activity = o.t("启动中…"), R = n, ee());
          break;
        case "node:token":
          n && s[n] && (s[n].output += String(t.delta ?? t.result ?? ""), s[n].activity = o.t("生成中…"));
          break;
        case "node:completed":
          n && s[n] && (s[n].status = "done", s[n].activity = void 0, t.result != null && (s[n].output = String(t.result)));
          break;
        case "node:failed":
          n && s[n] && (s[n].status = "failed", s[n].activity = void 0, s[n].output = String(t.error || o.t("执行失败")));
          break;
        case "node:rerun":
          n && s[n] && (s[n].status = "running");
          break;
        case "node:waiting_human":
          _.value = "paused", E(k, { status: "paused" }), n && s[n] && (s[n].status = "paused"), d.value = {
            nodeId: n || "brainstorm",
            question: t.question || o.t("需要你确认/补充后继续"),
            detail: t.confirmationDetail,
            options: t.confirmationOptions || [],
            selected: "",
            reply: "",
            approveLabel: t.confirmationApproveLabel,
            rejectLabel: t.confirmationRejectLabel
          };
          break;
        case "human-confirm-resolved":
          n && d.value?.nodeId === n && (d.value = null, _.value = "running", E(k, { status: "running" }), s[n]?.status === "paused" && (s[n].status = "running"));
          break;
        case "run:completed":
          _.value = "done", E(k, { status: "done" }), We();
          break;
        case "run:failed":
          _.value = "failed", E(k, { status: "failed" });
          break;
        case "run:cancelled":
          _.value = "cancelled", E(k, { status: "cancelled" });
          break;
      }
    }
    function Le(t) {
      if (!t || typeof t.sessionId != "string" || !t.sessionId.startsWith("wf_") || t.runId && g.value && t.runId !== g.value) return;
      K();
      const n = t.toolInput || {}, r = n.path || n.file_path || n.filePath;
      if (!r) return;
      const l = s[t.nodeId || R];
      if (!l) return;
      const N = String(t.toolName || ""), y = String(r).split("/").pop();
      /write_file|create_file|write/i.test(N) ? (l.files.push({ path: r, action: "write", content: n.content ?? n.text }), l.activity = o.t("写入 {p0}", { p0: y })) : /patch|edit|apply_patch|replace/i.test(N) ? (l.files.push({ path: r, action: "patch", patchText: n.patch, oldString: n.old_string ?? n.oldString, newString: n.new_string ?? n.newString }), l.activity = o.t("修改 {p0}", { p0: y })) : /read_file|read/i.test(N) && (l.activity = o.t("读取 {p0}", { p0: y })), !w.value && typeof r == "string" && r.startsWith("/");
    }
    async function ae(t) {
      const n = d.value;
      if (!(!n || !g.value))
        try {
          await c().respondWorkflowHumanConfirm({ runId: g.value, nodeId: n.nodeId, approved: t, reply: n.reply || void 0, selectedOption: n.selected || void 0 }), _.value = "running", E(k, { status: "running" }), s[n.nodeId] && (s[n.nodeId].status = t ? "done" : "running"), d.value = null;
        } catch (r) {
          i.value = r?.message || String(r);
        }
    }
    async function We() {
      try {
        const t = await c().getRunArtifacts?.({ runId: g.value }), n = t?.deliverables?.[0]?.path || t?.changes?.[0]?.target;
        n && !w.value && (w.value = n);
      } catch {
      }
    }
    function Oe() {
      Q(w.value);
    }
    const A = e.ref("");
    async function le(t, n) {
      const r = (t || "").trim();
      if (!(!r || A.value)) {
        A.value = r, i.value = "";
        try {
          const l = c(), y = (await l.workFolder?.register?.({ name: n || "rd-project", path: r }))?.folder?.id, T = await l.conversation?.create?.({ kind: "single", members: ["ai-dev"], title: o.t("微调：{p0}", { p0: n || "rd-project" }) }), B = T?.id;
          if (!B) {
            i.value = o.t("进入对话失败，请重试");
            return;
          }
          if (y)
            try {
              await l.conversation?.setWorkFolder?.(B, y);
            } catch {
            }
          T?.navigateTo ? p.push(T.navigateTo) : p.push({ path: "/conversations", query: { id: B } });
        } catch (l) {
          i.value = l?.message || String(l);
        } finally {
          A.value = "";
        }
      }
    }
    async function Re(t) {
      t && Y.openPath(t, !0);
    }
    async function se() {
      if (g.value)
        try {
          if (!c()?.cancelWorkflowRun) throw new Error(o.t("取消接口不可用"));
          const t = await c().cancelWorkflowRun({ runId: g.value });
          if (!t?.ok || t.accepted === !1) throw new Error(t?.error || o.t("运行已结束，未执行取消"));
          _.value = "cancelled", d.value = null, E(k, { status: "cancelled" });
        } catch (t) {
          i.value = t?.message || String(t);
        }
    }
    function je() {
      M(), m.value = !1, g.value = "", R = "", d.value = null, w.value = "", f.value = [], $ = [], k = "";
      for (const t of Object.keys(s)) s[t] = q();
    }
    return e.onBeforeUnmount(M), (t, n) => (e.openBlock(), e.createElementBlock("div", rt, [
      e.createElementVNode("header", at, [
        e.createVNode(qe),
        e.createElementVNode(
          "div",
          lt,
          e.toDisplayString(t.$t("研发工作流")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "div",
          st,
          e.toDisplayString(t.$t("客户需求 → AI 产品经理 → 开发 → 评审 → 测试 → 运维，逐节点真执行")),
          1
          /* TEXT */
        )
      ]),
      e.createCommentVNode(" ① 客户交付需求（表单，缺必填不放行） "),
      m.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("section", it, [
        e.createElementVNode(
          "h3",
          null,
          e.toDisplayString(t.$t("客户交付需求")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", dt, [
          e.createElementVNode("span", null, [
            e.createTextVNode(
              e.toDisplayString(t.$t("需求描述")) + " ",
              1
              /* TEXT */
            ),
            n[12] || (n[12] = e.createElementVNode(
              "em",
              null,
              "*",
              -1
              /* CACHED */
            )),
            e.createElementVNode("button", {
              type: "button",
              class: "rdw-upload",
              disabled: V.value,
              onClick: $e
            }, [
              V.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("i", ut)),
              e.createTextVNode(
                " " + e.toDisplayString(V.value ? t.$t("解析中…") : t.$t("上传文档解析")),
                1
                /* TEXT */
              )
            ], 8, ct)
          ]),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": n[0] || (n[0] = (r) => a.requirement = r),
            rows: "5",
            placeholder: t.$t("把你要做的产品/功能讲清楚：目标用户、要解决的问题、核心功能…（也可上传需求文档，自动解析填入）")
          }, null, 8, pt), [
            [e.vModelText, a.requirement]
          ]),
          f.value.length ? (e.openBlock(), e.createElementBlock("div", mt, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(f.value, (r, l) => (e.openBlock(), e.createElementBlock("span", {
                key: l,
                class: e.normalizeClass(["rdw-chip", { warn: !!r.reason }]),
                title: r.reason || ""
              }, [
                n[13] || (n[13] = e.createElementVNode(
                  "i",
                  {
                    class: "ri-file-text-line",
                    "aria-hidden": "true"
                  },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  " " + e.toDisplayString(r.name),
                  1
                  /* TEXT */
                ),
                r.reason ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      " · " + e.toDisplayString(r.reason),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, vt))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode("div", ft, [
          e.createElementVNode("label", _t, [
            e.createElementVNode("span", null, [
              e.createTextVNode(
                e.toDisplayString(t.$t("开发类型")) + " ",
                1
                /* TEXT */
              ),
              n[14] || (n[14] = e.createElementVNode(
                "em",
                null,
                "*",
                -1
                /* CACHED */
              ))
            ]),
            e.withDirectives(e.createElementVNode(
              "select",
              {
                "onUpdate:modelValue": n[1] || (n[1] = (r) => a.devType = r)
              },
              [
                e.createElementVNode(
                  "option",
                  ht,
                  e.toDisplayString(t.$t("请选择")),
                  1
                  /* TEXT */
                ),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(D), (r) => (e.openBlock(), e.createElementBlock("option", {
                    key: r.id,
                    value: r.id
                  }, e.toDisplayString(t.$t(r.label)), 9, gt))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ],
              512
              /* NEED_PATCH */
            ), [
              [e.vModelSelect, a.devType]
            ])
          ]),
          e.createElementVNode("label", kt, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(t.$t("项目名称")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": n[2] || (n[2] = (r) => a.projectName = r),
              placeholder: t.$t("如 my-app（代码将落在产出地址下的此子目录）")
            }, null, 8, yt), [
              [e.vModelText, a.projectName]
            ])
          ])
        ]),
        e.createElementVNode("label", wt, [
          e.createElementVNode("span", null, [
            e.createTextVNode(
              e.toDisplayString(t.$t("产出地址")) + " ",
              1
              /* TEXT */
            ),
            n[15] || (n[15] = e.createElementVNode(
              "em",
              null,
              "*",
              -1
              /* CACHED */
            ))
          ]),
          e.createElementVNode("div", Nt, [
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": n[3] || (n[3] = (r) => a.outputDir = r),
              readonly: "",
              placeholder: t.$t("必填：选择代码落地的文件夹，全部产出写入这里"),
              onClick: oe
            }, null, 8, St), [
              [e.vModelText, a.outputDir]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "rdw-btn ghost",
              disabled: u.value,
              onClick: oe
            }, e.toDisplayString(u.value ? t.$t("选择中…") : t.$t("选择文件夹")), 9, bt)
          ]),
          a.outputDir ? (e.openBlock(), e.createElementBlock(
            "small",
            Et,
            e.toDisplayString(t.$t("代码将写入 {p0}", { p0: `${a.outputDir}/${a.projectName.trim() || "rd-project"}/` })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode("div", Tt, [
          e.createElementVNode("label", Vt, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(t.$t("技术栈偏好（可选）")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": n[4] || (n[4] = (r) => a.techStack = r),
              placeholder: Ee.value
            }, null, 8, Dt), [
              [e.vModelText, a.techStack]
            ])
          ]),
          e.createElementVNode("label", $t, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(t.$t("约束（截止/预算/合规，可选）")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": n[5] || (n[5] = (r) => a.constraints = r),
              placeholder: t.$t("如 两周内 / 需过等保 / 预算有限")
            }, null, 8, At), [
              [e.vModelText, a.constraints]
            ])
          ])
        ]),
        i.value ? (e.openBlock(), e.createElementBlock(
          "p",
          Bt,
          e.toDisplayString(i.value),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("button", {
          class: "rdw-start",
          disabled: L.value,
          onClick: Ae
        }, e.toDisplayString(L.value ? t.$t("启动中…") : t.$t("开始研发")), 9, Ct)
      ])),
      e.createCommentVNode(" 产出历史：每跑一版就留一条记录 "),
      !m.value && S.value.length ? (e.openBlock(), e.createElementBlock("section", It, [
        e.createElementVNode("div", Lt, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(t.$t("产出历史")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            Wt,
            e.toDisplayString(t.$t("每跑一版都会留一条记录，可打开产出目录或复用需求再来一版")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("ul", Ot, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(S.value, (r) => (e.openBlock(), e.createElementBlock("li", {
              key: r.id,
              class: "rdw-history-item"
            }, [
              e.createElementVNode("div", Rt, [
                e.createElementVNode(
                  "span",
                  jt,
                  e.toDisplayString(r.projectName || t.$t("研发工作流")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  {
                    class: e.normalizeClass(["rdw-history-badge", r.status])
                  },
                  e.toDisplayString(ye(r.status)),
                  3
                  /* TEXT, CLASS */
                ),
                r.devTypeLabel ? (e.openBlock(), e.createElementBlock(
                  "span",
                  qt,
                  e.toDisplayString(r.devTypeLabel),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                e.createElementVNode(
                  "span",
                  Pt,
                  e.toDisplayString(ke(r.startedAt)),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("div", {
                class: "rdw-history-dir",
                title: r.projectDir
              }, [
                n[16] || (n[16] = e.createElementVNode(
                  "i",
                  {
                    class: "ri-folder-line",
                    "aria-hidden": "true"
                  },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  " " + e.toDisplayString(r.projectDir),
                  1
                  /* TEXT */
                )
              ], 8, Mt),
              r.requirement ? (e.openBlock(), e.createElementBlock(
                "div",
                Ht,
                e.toDisplayString(r.requirement),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", Ft, [
                e.createElementVNode("button", {
                  class: "rdw-btn primary",
                  disabled: A.value === r.projectDir,
                  onClick: (l) => le(r.projectDir, r.projectName)
                }, e.toDisplayString(A.value === r.projectDir ? t.$t("进入中…") : t.$t("去对话微调")), 9, Kt),
                e.createElementVNode("button", {
                  class: "rdw-btn ghost",
                  onClick: (l) => _e(r)
                }, e.toDisplayString(t.$t("打开目录")), 9, Ut),
                e.createElementVNode("button", {
                  class: "rdw-btn ghost",
                  onClick: (l) => he(r)
                }, e.toDisplayString(t.$t("用此需求再来一版")), 9, xt),
                e.createElementVNode("button", {
                  class: "rdw-btn ghost rdw-history-del",
                  onClick: (l) => ge(r.id)
                }, e.toDisplayString(t.$t("删除")), 9, zt)
              ])
            ]))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 运行态：6 节点流水线 "),
          e.createElementVNode("section", Xt, [
            e.createElementVNode("div", Yt, [
              e.createElementVNode("div", null, [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(a.projectName || t.$t("研发工作流")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  {
                    class: e.normalizeClass(["rdw-run-status", _.value])
                  },
                  e.toDisplayString(Ve.value),
                  3
                  /* TEXT, CLASS */
                )
              ]),
              e.createElementVNode("div", Gt, [
                w.value && h("dev").status === "done" ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  class: "rdw-btn primary",
                  disabled: A.value === w.value,
                  onClick: n[6] || (n[6] = (r) => le(w.value, a.projectName.trim() || "rd-project"))
                }, e.toDisplayString(A.value === w.value ? t.$t("进入中…") : t.$t("去对话微调")), 9, Jt)) : e.createCommentVNode("v-if", !0),
                w.value ? (e.openBlock(), e.createElementBlock(
                  "button",
                  {
                    key: 1,
                    class: "rdw-btn ghost",
                    onClick: Oe
                  },
                  e.toDisplayString(t.$t("打开项目目录")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                _.value === "running" || _.value === "paused" ? (e.openBlock(), e.createElementBlock(
                  "button",
                  {
                    key: 2,
                    class: "rdw-btn ghost",
                    onClick: se
                  },
                  e.toDisplayString(t.$t("取消")),
                  1
                  /* TEXT */
                )) : (e.openBlock(), e.createElementBlock(
                  "button",
                  {
                    key: 3,
                    class: "rdw-btn ghost",
                    onClick: je
                  },
                  e.toDisplayString(t.$t("新建一次研发")),
                  1
                  /* TEXT */
                ))
              ])
            ]),
            e.createCommentVNode(" 某个节点很久没有任何动静（token / 工具 / 子代理进度都没有）：如实说「可能已超时」 "),
            e.unref(P).suspect.value ? (e.openBlock(), e.createBlock(Pe, {
              key: 0,
              state: "suspect",
              "elapsed-sec": e.unref(P).elapsedSec.value,
              "since-heartbeat-sec": e.unref(P).sinceHeartbeatSec.value,
              "retry-label": t.$t("中止运行"),
              onRetry: se,
              onKeepWaiting: n[7] || (n[7] = (r) => e.unref(P).keepWaiting())
            }, null, 8, ["elapsed-sec", "since-heartbeat-sec", "retry-label"])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("div", Qt, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(e.unref(I), (r) => (e.openBlock(), e.createElementBlock(
                  "article",
                  {
                    key: r.id,
                    class: e.normalizeClass(["rdw-node", h(r.id).status])
                  },
                  [
                    e.createElementVNode("div", {
                      class: "rdw-node-head",
                      onClick: (l) => we(r.id)
                    }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: e.normalizeClass(["rdw-dot", h(r.id).status])
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createElementVNode(
                        "span",
                        en,
                        e.toDisplayString(t.$t(r.name)),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "span",
                        tn,
                        e.toDisplayString(De(h(r.id).status)),
                        1
                        /* TEXT */
                      ),
                      h(r.id).status === "running" ? (e.openBlock(), e.createElementBlock(
                        "span",
                        nn,
                        "⏱ " + e.toDisplayString(Se(r.id)) + "s",
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode("span", on, [
                        h(r.id).output.length ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createTextVNode(
                              e.toDisplayString(t.$t("{n} 字", { n: h(r.id).output.length })),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createCommentVNode(" 原来写成「📄 1 · +206 行」，中间的数字没说明是什么（B-082） "),
                        h(r.id).files.length ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 1 },
                          [
                            n[17] || (n[17] = e.createTextVNode(
                              " · ",
                              -1
                              /* CACHED */
                            )),
                            n[18] || (n[18] = e.createElementVNode(
                              "i",
                              {
                                class: "ri-file-text-line",
                                "aria-hidden": "true"
                              },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              " " + e.toDisplayString(t.$t("{n} 个文件", { n: h(r.id).files.length })) + " · +" + e.toDisplayString(be(r.id)) + " " + e.toDisplayString(t.$t("行")),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])
                    ], 8, Zt),
                    e.createElementVNode(
                      "div",
                      rn,
                      e.toDisplayString(t.$t(r.duty)),
                      1
                      /* TEXT */
                    ),
                    e.createCommentVNode(" running 空窗期实时活动（填补 agent 首字延迟） "),
                    h(r.id).status === "running" ? (e.openBlock(), e.createElementBlock("div", an, [
                      n[19] || (n[19] = e.createElementVNode(
                        "span",
                        { class: "rdw-spin" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(h(r.id).activity || t.$t("执行中…")),
                        1
                        /* TEXT */
                      )
                    ])) : e.createCommentVNode("v-if", !0),
                    e.createCommentVNode(" 人在环：该节点等待用户拍板/补料 "),
                    e.createCommentVNode(` 「确认产品方向」是 PM 后面的人工节点，不在卡片列表里：原来条件只认 confirm.nodeId === n.id，
               选项永远显示不出来，只能去宿主的「跨页面待处理」浮层里选，浮层还盖住方案正文（B-083）→ 挂到 PM 卡片下 `),
                    d.value && Te.value === r.id ? (e.openBlock(), e.createElementBlock("div", {
                      key: 1,
                      class: "rdw-confirm",
                      "data-human-confirm": `${g.value}:${d.value.nodeId}`
                    }, [
                      e.createElementVNode(
                        "div",
                        sn,
                        e.toDisplayString(d.value.question),
                        1
                        /* TEXT */
                      ),
                      d.value.detail ? (e.openBlock(), e.createElementBlock("div", {
                        key: 0,
                        class: "rdw-confirm-detail rdw-md",
                        innerHTML: e.unref(H.renderMarkdown)(d.value.detail)
                      }, null, 8, dn)) : e.createCommentVNode("v-if", !0),
                      d.value.options?.length ? (e.openBlock(), e.createElementBlock("div", cn, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(d.value.options, (l, N) => (e.openBlock(), e.createElementBlock(
                            "label",
                            {
                              key: N,
                              class: e.normalizeClass(["rdw-opt", { on: d.value.selected === l }])
                            },
                            [
                              e.withDirectives(e.createElementVNode("input", {
                                type: "radio",
                                value: l,
                                "onUpdate:modelValue": n[8] || (n[8] = (y) => d.value.selected = y)
                              }, null, 8, un), [
                                [e.vModelRadio, d.value.selected]
                              ]),
                              e.createTextVNode(
                                " " + e.toDisplayString(l),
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
                      e.withDirectives(e.createElementVNode("textarea", {
                        "onUpdate:modelValue": n[9] || (n[9] = (l) => d.value.reply = l),
                        rows: "2",
                        placeholder: t.$t("补充说明 / 自填你的方向（可选）")
                      }, null, 8, pn), [
                        [e.vModelText, d.value.reply]
                      ]),
                      e.createElementVNode("div", mn, [
                        e.createElementVNode(
                          "button",
                          {
                            class: "rdw-btn primary",
                            onClick: n[10] || (n[10] = (l) => ae(!0))
                          },
                          e.toDisplayString(d.value.approveLabel || t.$t("继续")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "button",
                          {
                            class: "rdw-btn ghost",
                            onClick: n[11] || (n[11] = (l) => ae(!1))
                          },
                          e.toDisplayString(d.value.rejectLabel || t.$t("打回重做")),
                          1
                          /* TEXT */
                        )
                      ])
                    ], 8, ln)) : e.createCommentVNode("v-if", !0),
                    e.createCommentVNode(" 实时活动输出 "),
                    e.createCommentVNode(" 节点产出按 Markdown 渲染（B-082：原来直接显示 ** 【需要补充】 **、## 1. 结论 等原始符号） "),
                    !W.has(r.id) && h(r.id).output ? (e.openBlock(), e.createElementBlock("div", {
                      key: 2,
                      class: "rdw-node-output rdw-md",
                      innerHTML: e.unref(H.renderMarkdown)(h(r.id).output)
                    }, null, 8, vn)) : e.createCommentVNode("v-if", !0),
                    e.createCommentVNode(" 编辑了哪些文件（Codex 式 diff） "),
                    !W.has(r.id) && h(r.id).files.length ? (e.openBlock(), e.createElementBlock("div", fn, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(h(r.id).files, (l, N) => (e.openBlock(), e.createBlock(Ze, {
                          key: N,
                          change: l,
                          onOpen: Re
                        }, null, 8, ["change"]))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ])) : e.createCommentVNode("v-if", !0)
                  ],
                  2
                  /* CLASS */
                ))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])
        ],
        2112
        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
      ))
    ]));
  }
}), hn = /* @__PURE__ */ pe(_n, [["__scopeId", "data-v-95c1c571"]]);
export {
  hn as default
};
