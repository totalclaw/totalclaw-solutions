# FORMA 珠宝工作台

本地运行的戒指设计工具。款式设计每次生成四张候选图，选定款式后可生成参数提案和三维模型。项目图库按款式关联原图、提案与模型。

## 启动

安装 Node.js 20 或更高版本，在仓库根目录运行以下命令。Windows 也可以双击「启动工作台.cmd」。

```sh
node start.mjs
```

打开[本机工作台](http://127.0.0.1:43821/)。服务端使用 Node.js 内置模块，前端资源已随仓库提供。

实际生图需要安装官方 LibTV CLI，并在右上角连接研发人员自己的账号。生成三维模型还需要在同一处配置 Tripo 国内站 API Key。生成会使用对应账号的额度。完整操作见[使用说明](./使用说明.md)。

## 调试

在仓库根目录运行以下命令可启动带断点调试的服务。在 Chrome 的 `chrome://inspect` 中连接本机 Node 进程，在 `server.mjs` 或 `server/` 模块中设置断点。前端可直接在浏览器开发者工具中调试 `dist/*.mjs`，修改后刷新页面即可加载。

```sh
node --inspect=127.0.0.1:9229 server.mjs
```

如果默认端口已有工作台运行，可以在独立的 PowerShell 窗口设置测试端口和数据目录，再启动调试服务。

```powershell
$env:ATELIER_PORT = '43822'
$env:ATELIER_DATA = Join-Path $PWD '.local/debug-data'
node --inspect=127.0.0.1:9229 server.mjs
```

此时访问[独立调试工作台](http://127.0.0.1:43822/)。默认项目数据保存在 `.atelier-data/`。

## 离线测试

在克隆出的仓库根目录运行测试。测试使用本地样例和模拟服务，可验证积分检查、两张一组的提交、任务恢复、侧视图建模和粒子预览，无需配置账号。

```sh
node --test
```

| 代码位置 | 调试入口 |
| --- | --- |
| `server.mjs` | HTTP 接口、本机连接和账号会话 |
| `server/studio.mjs`、`server/design-tasks.mjs` | 项目、生图、任务查询和恢复 |
| `server/tripo.mjs` | 戒臂侧视图、双图提交和三维模型保存 |
| `dist/app.mjs`、`dist/model-preview.mjs`、`dist/ring-particles.mjs` | 工作台界面、模型预览和绿色粒子动效 |
| `tests/` | 自动化回归测试 |
