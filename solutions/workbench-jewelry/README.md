# 泰途珠宝设计工作台

- id：`workbench-jewelry`
- 分类：珠宝设计
- 类型：workbench（dynamic，hostApi 2，免授权）
- 入口路由：`/workbenches/jewelry`
- 来源：FORMA 戒指设计工作台（`jewelry-workbench` 仓库，提交 `6af408b`），源码放在 `app/`

本机运行的戒指设计工具。款式设计每次生成四张候选图，选定款式后可生成参数提案和三维模型。项目图库按款式关联原图、提案与模型。完整操作见 `app/使用说明.md`。

## 运行方式

- 主进程（`src/main/index.cjs` + `studio.cjs`）在账号数据目录 `jewelry/` 下启动 `app/server.mjs`。本机服务只用 Node 内置模块，不需要 `npm install`。
- Node 选择顺序：系统 Node.js ≥ 20（含 Homebrew / 默认安装位置）→ 宿主自带运行时（`ELECTRON_RUN_AS_NODE`）。
- 端口默认 43831（单独运行的 FORMA 用 43821，互不冲突），被占用时依次往后试，用过的端口记在 `jewelry/settings.json`。
- 数据目录：`jewelry/data/`（原版的 `.atelier-data`：按 LibTV 账号和团队区分的项目、原图、提案、模型、本机会话）、`jewelry/local/`（原版的 `.local`：`session.key`、`tripo-key.txt`、`cli-path.txt`）、`jewelry/logs/`。
- 渲染层（`src/renderer/index.mjs`）把本机页面嵌进工作台，地址里带固定的本机会话 `#session=`（页面读到后立即从地址栏清掉）；重开工作台、重启 qiye-app 都沿用这个会话，LibTV 账号连接不用重做。
- 顶栏可以「在浏览器中打开」（同一份项目）、「打开工作目录」、「重启服务」。宿主停用或升级本方案时，本机服务一起停掉；宿主崩溃或被强退时，本机服务经 stdin 管道断开自行退出，连同 `libtv login web` 子进程。

## 对原版的改动

只改嵌入需要的几处，其余原样：

| 文件 | 改动 |
| --- | --- |
| `app/server.mjs` | `FORMA_EMBED=1` 时不接托管网页；`FORMA_EMBED_KEY` 固定本机会话；`/local-health` 健康检查；`FORMA_EXIT_WITH_PARENT` 随宿主退出；嵌入时查看 Tripo 密钥认本机会话（跨站 iframe 里拿不到 SameSite=Strict 的 Cookie） |
| `app/server/tripo.mjs`、`app/server/cli.mjs` | `.local` 目录可由 `FORMA_LOCAL_DIR` 指到工作目录（方案包只读、随升级替换）；`tripo.mjs` 增加建模服务选择（Tripo 官方 / 阿里云百炼），任务记录带 `provider` |
| `app/server/bailian.mjs`（新增）、`app/tests/bailian.test.mjs`（新增） | 阿里云百炼上的 Tripo 3D 客户端与测试 |
| `app/server/studio.mjs` | 建模参考图（正视图、侧视图）准备结果多返回 LibTV 节点编号（百炼直接引用节点原图地址） |
| `app/dist/app.mjs` | 读地址里的 `#session=`；嵌入时外链改由宿主用系统浏览器打开（LibTV 官网 + Tripo 国内站控制台 + 阿里云百炼控制台与帮助中心），并在「3D 建模服务」里给出取 API Key 的入口链接；嵌入时点图放大不再请求浏览器全屏（全屏的是整个 iframe，会盖住放大浮层），独立浏览器里改为对放大浮层自己请求全屏；账号设置从右上角弹框改为导航模块页面「模型设置」（`settings`，带「返回」） |
| `app/dist/index.html`、`app/dist/style.css` | 标识改为文字「泰途珠宝设计工作台」；去掉右上角账号按钮，导航加「模型设置」，导航左端与页面标题后的说明文字对齐；取密钥入口链接的排版（`.provider-help`、`.key-hint`） |

未带入：`dist/forma-local.zip`（托管网页的下载包，3.8MB 超过单文件上限，方案内用不到）。`app/tests/`、`app/start.mjs`、`app/启动工作台.cmd` 留在仓库里便于单独运行和回归，不随方案下发。

## 生成服务

- **LibTV**：安装官方 LibTV CLI。安装脚本默认装到 `~/.libtv/libtv`，本方案会自动找到；也可以把 `libtv`（Windows 为 `libtv.exe`）放在工作目录 `jewelry/` 下，或设置环境变量 `LIBTV_CLI`。在导航「模型设置」里选择「使用本机已登录账号」，或「登录其他 LibTV 账号」（授权页在系统浏览器打开）。
- **3D 建模**：「模型设置 → 3D 建模服务」二选一，两家的密钥分别保存在 `jewelry/data/accounts/<账号>/`，当前用哪家记在 `model-provider.json`。
  - **Tripo 官方（国内站）**：`tripo-key.txt`；也可以在启动 qiye-app 前设置环境变量 `TRIPO_API_KEY`，或把密钥写进 `jewelry/local/tripo-key.txt`。上传两张参考图后调用 `multiview-to-model`。
  - **阿里云百炼**：`bailian-key.txt`（只认这里保存的，不读 `DASHSCOPE_API_KEY`）。实现见 `app/server/bailian.mjs`：`POST /api/v1/services/aigc/video-generation/3d-generation`（`X-DashScope-Async: enable`，模型先试 `Tripo/Tripo-H3.5`，百炼返回「Model not exist」（不建任务）时退回 `Tripo/Tripo-H3.1` 并在一小时内直接用 H3.1，`input.images` 为正 / 左 / 空 / 空），`GET /api/v1/tasks/{id}` 查询，取 `output.results[].pbr_model_url`。默认 `https://dashscope.aliyuncs.com`，填了业务空间 ID 时用 `https://<ID>.cn-beijing.maas.aliyuncs.com`。百炼只收图片地址：先用 LibTV 节点的 CDN 地址（不带凭据能读到 PNG / JPEG 才用），否则上传到百炼临时存储得到 `oss://`，提交时加 `X-DashScope-OssResourceResolve: enable`。

## 测试

- 原版离线测试：`cd solutions/workbench-jewelry/app && node --test`
- 方案外壳：`node --test test/jewelry.test.mjs`（仓库根目录）
