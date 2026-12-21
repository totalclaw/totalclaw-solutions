# GxP AI 智能体平台（workbench-gxp-agent）

面向制药企业文件与质量工作的项目工作台，对应《GxP AI 智能体平台 用户需求规格说明（URS）V0.2》34 条需求。方案说明见 `docs/解决方案.md`，客户常见问题的落地方式见 `docs/客户问题对照.md`，验证用例索引见 `docs/验证支持.md`。

## 原则

- AI 输出一律以**草稿**进入受控记录：草稿 → 待审核 → 已批准；状态只能由人推进；已批准只读，修改须升版。
- 用到模型的记录在界面与导出文件中标明「AI 仅用于起草」，草稿与批准稿都标；统计、比对、核对等纯程序结果不标 AI。
- 出处由**程序**核对：模型只给「资料编号 + 原文」，原文在资料里找得到才算出处；数字须能在数据或资料里找到；资料没有的写「【待确认】」。严格模式下这些未核实项须人工修改或逐条确认后才能提交。
- 统计量、RPN、差异比对、改动占比由程序计算，不经模型。
- 每个动作写入只追加的**审计哈希链**，并同步写 App 治理审计；提交 / 批准同步进 App 合规复核队列。

## 模块

总览与需求追溯 · 受控记录 · 知识库（溯源问答、冲突裁定、目录同步、App 知识库导入、文件信息核对）· 文档智能体（16 个内置 + 自建、受控模板版本、公司 docx 模板保真导出、口述格式微调、升版、多智能体复核、发布为 App 技能）· 翻译与英文库 · 法规与标准（法规库、按法规或内部标准的条款审核、可接受标准合集）· 审核校对（一键审核工作流、包材校稿、参数联动、异常审核）· 数据分析（趋势、库房验证统计、异常因素、表单总结）· 质量会议（会议 → 记录 → 发言确认 → 纪要终审 → 行动项跟进 → 归档，参考「泰途会议智能管理」）· 系统对接（DMS / TMS / QMS / LIMS / MES / 数采 / ERP：目录、HTTP 接口、网页系统内置浏览器自动登录）· 审计追踪 · 试用与反馈 · 平台与设置（操作人、签署口令、幻觉管控策略与锁定、部门可见范围、部署与数据边界、成本评估）

## 演示模式

默认不显示（交付客户的界面不带演示入口）：在「平台与设置 › 演示与示例」打开后，侧栏出现「演示模式」，各页出现「用示例 / 加载示例数据」按钮。「演示模式」一键自动操作 15 个场景（完整演示调用模型；快速演示只跑程序步骤）。顶部横幅显示进度，可暂停 / 停止。地址带 `demo=1`（如 `#/workbenches/gxp-agent?demo=1`）打开即弹出演示。

## 接入的 qiye-app 底层能力

| 能力 | 来源 |
|---|---|
| 模型调用 | 宿主模块 `workbenchLlm` |
| PDF 文字、扫描件 OCR | 宿主模块 `documentExtractor`；无文字层时 qiye_api `/v1/doc/ocr` |
| 发模型前脱敏 / 还原 | qiye_api `/v1/data_masking/mask`、`/restore` |
| 合规复核队列与合规审计 | qiye_api `/v1/compliance/review/*`、`/v1/compliance/audit/export` |
| 多智能体复核 | qiye_api `/v1/workflows/dynamic/run` |
| App 技能 | qiye_api `/v1/skills/index/user`、`/v1/workbuddy/skill-custom` |
| 语音转写 | 宿主模块 `localAsr`（wav，本机）；qiye_api `/v1/cap/transcription/transcribe` |
| App 知识库 | 宿主模块 `knowledgeBase/service` |
| App 治理审计 | 宿主模块 `audit` |
| 内置浏览器（网页系统自动登录、抓取页面） | 宿主 `deps.embeddedBrowserTabs`；密码用 Electron `safeStorage` 加密 |

qiye_api 经宿主 `workbenchApi.workbenchClient` 可信桥调用（渲染层不接触端口与凭据）；不可用时功能降级并在界面说明。`host:` 引用只在 `src/main/index.cjs`。

## 数据

账号目录 `gxp-agent/`：`settings.json`、`kb/`、`regs/`、`records/`、`audit/`、`inputs/`、`terms/`、`criteria.json`、`agents.json`、`connectors.json`、`datasets/`、`trial.json`、`exports/`。

统一策略文件：环境变量 `GXP_POLICY_FILE`（或平台设置里的共享路径）指向 IT 下发的 JSON，存在时策略只读。

## 开发与测试

```bash
npm test                                  # 含 test/gxp-agent.test.mjs（17 项：单元 + 两组端到端）
npm run index && npm run validate
# qiye-app 联调：让 App 从本仓库安装
TOTALCLAW_SOLUTIONS_SOURCE=/path/to/totalclaw-solutions pnpm start   # 在 qiye-app 目录（pnpm dev 只起页面服务，不开 App 窗口）
```

`resources/demo/` 全部为虚构示例（虚构公司、产品、数据与「演示法规条款」，不是法规原文），总览页「加载示例数据」一键导入。

共用文件 `zip.cjs`、`docText.cjs`、`docx.cjs` 与法务 / 人事 / 运营中心方案逐字一致（测试校验），GxP 专用排版在 `gxpDocx.cjs`、`tplDocx.cjs`。
