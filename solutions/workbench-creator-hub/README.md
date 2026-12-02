# 多平台内容运营工作台

- id：`workbench-creator-hub`
- 分类：全媒体运营
- 类型：workbench（dynamic，hostApi 2）
- 入口路由：`/workbenches/creator-hub`

抖音、小红书、海外小红书、快手、视频号、TikTok、哔哩哔哩、Instagram、X、Facebook、YouTube 共 11 个平台的账号矩阵、本账号作品数据、评论回复、多平台发布与关键词 / 主页低频监控放在一个工作台里。

五步（每步独立状态，进度条吸顶，可随时切换）：

1. **账号矩阵**：在内置浏览器（YouTube 在外部 Chrome）里由你本人登录，按页面检测登录态；判断不了时你自己确认。Instagram / X / 海外小红书填写你自己的主页链接（读本账号作品只认它）。
2. **作品与数据**：打开创作者后台的作品列表，读页面上能看到的标题与数字，AI 整理成表，每个数字回页面原文核对，核对不上的标「未核实」不计入合计；本机记录每日数据；本账号作品可保存到本机（仅限播放器是普通视频地址的平台）。
3. **评论回复**：读本账号作品的评论 → AI 起草回复 → 你逐条修改并确认 → 复制回复并在平台页面定位那条评论 → 你本人粘贴发出后点「我已在平台发出」。
4. **多平台发布**：抖音 / 快手 / 小红书 / 视频号走宿主发布任务（自动上传填文案，你点「确认发布」）；Facebook / Instagram / YouTube 放好视频与文案后停在人工闸门；其余平台打开上传页并复制文案。
5. **关键词 / 主页监控**：低频查看你指定的关键词搜索页或公开主页，记录新出现的内容；遇到平台验证或限频立即暂停。

## 不做的事

不做代理池 / IP 轮换、设备指纹伪装、反自动化检测；不调平台私有接口、不算签名；不做自动评论、点赞、关注、私信；不下载他人作品、不去水印。账号密码由你在平台页面输入，工作台不保存；数据只存在本机账号目录 `creator-hub/`，不上传第三方。

## 开发

源码只在本仓库维护（`src/` 与 qiye-app `apps/desktop-shell/src` 同构）。主进程入口 `registerCreatorHubHandlers(deps, ctx)` 需要宿主把 `ctx` 作为第二个参数传入（经 `solution-rt:invoke` 通道注册 action，不需要 App 新增 IPC 通道）；qiye-app 的 `solutions-build.mjs` 改为 `${fn}(ctx.host.deps, ctx)` 之后即可用 `pnpm solutions:build --only workbench-creator-hub` 生成 `dist/`。

设计、合规边界与平台接入说明见 qiye-app `docs/creator-hub-workbench.md`。功能划分参考了 CreatorHub（见 `THIRD_PARTY_NOTICES.md`），代码全部自写。
