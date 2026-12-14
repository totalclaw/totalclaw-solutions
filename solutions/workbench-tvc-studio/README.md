# 创作工作台（原「帧序 · TVC 广告工作台」）

- id：`workbench-tvc-studio`
- 分类：全媒体运营
- 卡片名：创作工作台（旧名「帧序 · TVC 广告工作台」在别名里）
- 类型：workbench（dynamic，hostApi 2，免授权）
- 入口路由：`/workbenches/tvc-studio`
- 来源：Frame Studio v1.1（`tvc-video-generation` 仓库，提交 `920978a`），源码原样放在 `app/`

中文 TVC 广告制作工作台：选择投放规格，写下一句话，在同类广告视频检索完成后选择故事，再确认分镜、制作参考资产、对比最终提示词并生成广告视频。

## 运行方式

- 主进程（`src/main/index.cjs` + `studio.cjs`）在账号数据目录 `tvc-studio/` 下启动 `app/local/server.mjs`。这个本机服务只用 Node 内置模块，不需要 `npm install`。
- Node 选择顺序：系统 Node.js ≥ 22.13（含 Homebrew / 默认安装位置）→ 宿主自带运行时（`ELECTRON_RUN_AS_NODE`）。
- 端口默认 47836（单独运行的 Frame Studio 用 47835，互不冲突），被占用时依次往后试，用过的端口记在 `tvc-studio/settings.json`。项目保存在嵌入页的浏览器存储里，浏览器存储按端口区分，所以端口固定下来以后不要再改。
- 渲染层（`src/renderer/index.mjs`）向主进程要一次性打开地址（90 秒内有效，只能用一次），再把 `/studio` 嵌进工作台。嵌入页和宿主不同源，访问不到宿主窗口的能力。
- 顶栏可以「在浏览器中打开」（浏览器里的项目和工作台里的分开保存）、「打开工作目录」、「重启服务」。宿主停用或升级本方案时，本机服务会一起停掉；宿主崩溃或被强退时，本机服务也会自行退出，连同它启动的 CLI 子进程。

## 生成服务

- **文本模型 = qiye-app 主模型**：故事、分镜、提示词和图片识别都走 qiye-app 当前的主模型（与对话同一个，费用按 qiye-app 的模型计费），不需要另填密钥。实现：方案主进程 `src/main/host-writer.cjs` 在 127.0.0.1 开带随机 token 的 OpenAI 兼容转发口，交给宿主 `qiyeApiBridge.chatCompletionsForText`；地址和 token 经环境变量 `FRAME_WRITER_BASE` / `FRAME_WRITER_TOKEN` 交给本机服务。带图片的识别请求：单张图走宿主看图接口 `chatCompletionsForVision`（qiye-app 里配了「视觉理解」服务就用它，否则主模型），多张图交给主模型；发之前先用一张纯红测试图确认这条通道真的看得到图（结果缓存 10 分钟），看不到就直接提示手动填写或配置看图模型，不让模型编识别结果。宿主模式下没有 DeepSeek 联网检索，同类广告参考片为空。`app/` 单独运行时仍在「API 配置」里填 DeepSeek 密钥。
- **LibTV · MAGI-2**：安装官方 LibTV CLI（≥1.2.0 已实测）。安装包见 LibTV 官方使用指南，安装脚本默认装到 `~/.libtv/libtv`，本方案会自动找到。也可以把 `libtv`（Windows 为 `libtv.exe`）放在工作目录 `tvc-studio/` 下，或设置环境变量 `FRAME_LIBTV_CLI`。第一次生成时，在工作台里用自己的 LibTV 个人账号完成网页授权（CLI 的凭据存在 `~/.libtv/credentials.json`），费用计入该账号。
- 即梦旧任务 / 画布样片（可选）：`dreamina`、`dreamina-canvas` 放在同一目录，或设置 `FRAME_LOCAL_DREAMINA` 和 `FRAME_CANVAS_CLI`。

## 批量分剪（独立页面）

- 入口：Studio 顶部导航「批量分剪」；第五步「视频生成」底部的「批量分剪」会带着当前项目已完成的分镜视频进入同一个页面。
- 版式（参考常见剪辑软件）：左侧素材库（分镜视频 + 「导入素材」的本地视频，缩略图、时长、勾选参与）；中间预览（按所选版本的片段顺序连播，含背景音乐）；右侧分剪设置；底部版本条（分剪-01 …）和时间线（片段块按时长排开，带播放头）。
- 设置：要剪几条由用户自选（快捷 10 / 20 / 25 / 30 条，或自定义 1–30 条，默认 20）、每条时长、每段最短时长、画面比例、固定开头 / 固定结尾（如品牌落版）、背景音乐、保留素材原声。
- 规划（`app/public/batch-cuts.mjs`）：各条先在素材取舍和先后顺序上区分，组合用完后再用入点和时长区分（至少一段相差 ≥ 1 秒），保证两两不同；素材不够时会说明最多能剪几条。
- 手动剪辑（参考剪映）：点片段 = 选中并把播放头放到点的位置；拖播放头把手或在刻度尺 / 空白轨道上按住拖动定位；「分割」⌘B、「删左」Q、「删右」W、「删除」Delete；← → 逐帧（⇧ 1 秒）、↑ ↓ 跳剪切点；⌘/Ctrl + 滚轮缩放；拖片段两边白条细调入出点，拖片段换顺序。编辑后播放头留在原处。工具栏末尾的「小手 + 问号」弹出操作说明。
- 精修：时间线上点片段可改入点、时长，前移 / 后移、删除；「重新随机此条」换一个和其它各条都不一样的组合；改完和别的条重复时会提示。
- 字幕上屏：勾「字幕烧进画面」后，每段的语音文字按标点分屏画进画面（`app/public/captions.mjs`，在 `assembleFilm` 逐帧合成时绘制；开了字幕就不走原画拼接）。
- 合成：逐条在浏览器里合成 MP4（与整片导出同一套 `assembleFilm`），存进工作目录 `tvc-studio/分剪导出/<项目名-时间>/分剪-01.mp4 …`，附 `分剪清单.csv`（每条用了哪些素材、入点出点）。可「打开文件夹」，合成中可在当前这条完成后停止。

## 营销成片（独立页面）

- 入口：「开始创作」工具行和常用流程里的「营销成片」。和批量分剪不同：批量分剪是把现有素材重新剪成多个版本；营销成片是先写口播文案，再按文案配画面出片。
- 左栏：添加素材（最多 30 个，视频和 JPG / PNG / WebP 图片；视频合计至少约 15 秒，或至少 5 张图片）。视频导入本机素材库并自动做 AI 分析，也可以「从素材库添加」；图片素材库不收，只留在页面里，合成时当静止镜头（模糊同图铺底、原图居中、缓慢推近）。下面是视频文案：「AI 写文案」填产品名称、产品卖点（必填）、适用人群、优惠活动，选时长 15 / 30 / 60 秒、画面比例、文案条数 1–5；「用品牌资料填写」从品牌资料带入名称、卖点和人群。「手动输入」直接粘贴文案，空行隔开可一次加几条。
- 右栏：视频文案列表。每条可改标题和正文，显示估算时长（约每秒 4.5 个字）和句数，可勾选、重新生成（同一角度重写，避开原文）、删除。下面选 AI 配音、保留素材原声、背景音乐（不加 / 当前项目的背景音乐 / 本地音乐文件）、字幕样式，「一键成片」每条勾选的文案出一条 MP4。
- 写文案（`/api/marketing/scripts`，`app/local/marketing.mjs`）：每条一个角度（痛点、场景、对比、优惠、口碑、直给；没填优惠就不写优惠角度），按时长要字数。回复逐句清理（编号、旁白前缀、括号说明、表情、话题标签），带资料里没有的数字或「第一、获奖、权威认证」这类说法的句子整句删掉；太长从倒数第二句往前删，太短或不足两句的不要。
- 配画面（`/api/marketing/plan`）：页面把每个素材的句子级片段（没分析完的按 3 秒一段切；图片算一个静止片段）和每句的秒数交给主模型，模型按「句1｜M1#3」逐行挑片段。编号不存在的丢掉；够用时同一条里不重复用同一片段；没挑到或不够长的，先接同一素材的下一段，再按各素材轮换补没用过的片段。每句的镜头时长加起来正好等于这句的秒数。主模型不可用时整条按顺序配，并在结果里说明。
- 配音和时间：有配音模型（qiye-app「模型配置」里的配音）时，每条文案整条配音一次，按各句字数（每句另加约 0.25 秒停顿）把配音的实际时长分到每句，画面和字幕按这个时间切；最后一句多留 0.5 秒。没有配音模型（或配音失败）时按语速估时长，成片只有字幕（和背景音乐），结果里写明。背景音乐截到和成片一样长、末尾淡出，有配音的地方压低到 0.3（`assembleFilm` 原有的做法）。
- 字幕：每句按标点分屏，按字数分配到这句的时长，一屏跨两个镜头时两边各显示一段（`app/public/marketing-script.mjs` 的 `shotCues`）。
- 合成：浏览器里逐条合成（`assembleFilm`），存进工作目录 `tvc-studio/分剪导出/营销成片-<产品名-时间>/01-<标题>.mp4 …`，旁边写同名 .srt。结果里可预览、打开文件夹；「去剪辑」把这条成片放进素材库再打开批量分剪。

## 开始创作与工具页

「开始创作」是入口页。AI 切片、图文成片（可加背景音乐自动卡点）、智能裁剪、画质增强、调色（可导入 .cube LUT）、人声降噪、口播去停顿、绿幕抠像（含 AI 抠像，见下）、平台版本、成片检查在本机用 ffmpeg 处理。

素材库里的视频都有封面（首屏图）：自动跳过开头的淡入白场、黑场和纯色帧，按内容挑一帧；在工具页预览下面的「封面」条可以用当前画面、上传图片（JPG / PNG / WebP，≤ 10 MB）或恢复自动。批量分剪、营销成片导出时，用到的素材有自选封面就嵌进 MP4。

口播去停顿可勾选「同时去掉口癖」：本机语音转写没有逐字时间，所以按 ≥ 0.1 秒的微停顿把语音切成小块，≤ 2 秒的小块逐块再转写，整块都是「嗯、啊、呃、那个、就是、然后、这个」等口癖（或很短且听不出字）才剪，连同两边小停顿剪掉、各留 0.05 秒，和长停顿一起出片，结果里列出剪掉的位置和文字。要 qiye-app 的本机语音转写；和前后的字连着说、没有停顿的口癖分不出来。

AI 视频生成、图片设计、AI 配音、AI 配乐按「模型配置」的选择走：
- 选 LibTV：图片用 Seedream 5.5（2K），视频可先出 Seedance 2.5 样片（480P），满意后转 1080P 正片，也可直接用 MAGI-2 出 1080P（`app/local/libtv.mjs` 的 `libtvFree*`，节点建在 LibTV 的「AI 生成」画布上）。配音、配乐只走自有模型。
- 选自有模型（`src/main/media-gateway.cjs`）：默认是豆包 Seedream / Seedance 时方案直连火山方舟（请求格式与宿主 `directMediaProviders.ts` / `adsShotRunner.ts` 一致，密钥经宿主 `mediaModelConfig.directProviderConfig` 在主进程里取）；默认是 fal.ai 或自定义服务时走宿主 `runFalJob`；配音另有本机兜底。其它直连型服务（MiniMax H3、MAGI、Mureka、OpenAI 出图）方案暂时调不到，页面会如实提示。

「AI 文字成片」的资产图、分镜图和镜头视频也按「模型配置」的选择走（`app/local/own-media.mjs`，与 LibTV 同一套 `libtv*` 回执动作，请求带 `channel:'own'`；后续查询按回执所在位置转发）：
- 选 LibTV：照旧（Seedream 5.5 出图、MAGI-2 出视频，每镜 4–30 秒、最多 10 张参考图，可带 Seed Audio 音色参考）。
- 选自有模型：资产图 / 分镜图走豆包 Seedream（2K 档，按画幅取尺寸，≤ 10 张参考图，提示词里的 图1、图2… 与参考图顺序一致）；镜头视频走豆包 Seedance（用「模型配置」里视频选的型号，没选时用 `doubao-seedance-2-0-fast-260128`；fast / mini 出 720p，其它 1080p；每镜 4–15 秒；2.0 家族最多 9 张参考图）。参考图顺序：本镜资产图 → 商品标识细节图 → 分镜构图图，超限时先去细节图再去构图图。台词不带音色参考，写进提示词由 Seedance 直接出声。
  - 密钥只在 qiye-app 主进程里用：本机服务经宿主转发口调 `/media/ark`、`/media/ark/image`、`/media/ark/video/create`、`/media/ark/video/status`（`src/main/host-writer.cjs` → `media-gateway.cjs`）。视频建任务和查状态分开，本机服务不会为一条视频占着请求等几分钟；完成后马上下载到本机（视频地址只保留 24 小时）。
  - 不重复花钱：Run 先把回执记成「正在建任务」再建 Seedance 任务，拿到任务编号立刻写盘；同一回执之后只查状态。建任务没得到答复（超时 / 断连 / 本机服务重启）记为失败并提示先到火山方舟控制台核对。个人账号同时最多 3 条视频任务：本机最多同时跑 3 条，多出来的或被回 429 的排队，查状态时自动提交（排队超过 3 小时记为失败）。
  - 配音、配乐（第 04 步）走豆包 Seed Audio 1.5（`doubao-seed-audio-1-5-261128`，可用环境变量 `ARK_AUDIO_MODEL` 换型号）：提示词与 LibTV Seed Audio 1.0 同一套（`libtv.mjs` 的 `audioRequest`），经宿主转发口 `/media/ark/audio` 调用（同步接口，先回 200、结果写在响应体）。Prepare 只核对、存请求；Run 先记「已提交」再出音频，同一回执只出一次；本机最多同时出 3 条，被回 429 的稍后自动重发；本机服务重启时还在出的记为失败、可重新生成。音频地址只保留 24 小时，拿到就下载。没有时长参数：配乐时长写在提示词里（单条最长 6 分钟，更长的按 6 分钟写，页面循环铺满全片）。音量：LibTV 的 vol=1.3 对应 `loudness_rate=30`。
  - 选自有模型时背景音乐仍是导出成片的前提，和 LibTV 一样。

没选项目时生成的作品都存进「我的项目 → 默认项目」（工作目录 `默认项目/`：`works.json` + `作品/`，素材库里的视频只记 id）。默认项目页还能「从 LibTV 拉取」个人画布上已生成的作品到本机：只用 `libtv project list` / `node list` / `node <id>` / `download`，不生成、不扣额度（`app/local/works.mjs`）。

## 模型配置

- 系统主模型：页面里更换即更换整个系统的主模型（`modelsSetDefault`，与系统设置页相同），只列出已配置的服务。泰途通道留空或填 auto 表示自动选模型。
- 图片 / 视频 / 音频：单选 LibTV 或自有模型。自有模型的保存经 `host-settings.cjs` 调宿主的 `mediaModel.save`，校验和生效都走宿主原有流程。
- 密钥同步：系统主模型和媒体服务是同一家时共用密钥（豆包 ↔ 火山方舟 `ARK_API_KEY`、通义千问 ↔ `DASHSCOPE_API_KEY`、OpenAI、MiniMax、Gemini、xAI）。主模型地址必须是这家的官方域名，百炼 Coding Plan 套餐 Key 不共用。页面只拿到「哪些密钥可以共用」和服务商名字；保存时留空的密钥由主进程（`host-settings.cjs` 的 `useMain`）从主模型凭据补上，明文不回页面。

### 本地模型（离线 / 在线）

- 「模型配置 → 本地模型」页签列出可下载的模型（`app/local/model-catalog.mjs`：人脸检测 UltraFace RFB-320、中文图文向量 Chinese-CLIP、人像抠图 MODNet），方案本身不带模型。下载由本机服务做（`app/local/model-store.mjs`，`/api/models/list|install|status|cancel|remove|prefs|prefs-save`），存到工作目录「本地模型/<id>/」，大小和 sha256 都对上才启用；文件经 `POST /api/models/file/<id>/<文件名>`（带本机鉴权头）交给页面。
- 推理用 onnxruntime-web 1.31.1（WebAssembly，单线程）：`app/public/vendor/ort/` 里是原样复制的 `ort.wasm.min.mjs` 和 `ort-wasm-simd-threaded.mjs`（MIT，见同目录 LICENSE）；`ort-wasm-simd-threaded.wasm`（14.8 MB）超出单文件 2 MB 上限，随第一个本地模型一起下载到「本地模型/onnxruntime-web/」，页面通过 `env.wasm.wasmBinary` 交给它。页面侧入口是 `app/public/ort-loader.mjs`（`loadOrt`、`modelsState`、`modelReady`、`modelFile`、`createSession`、`featureMode`、`needModel`）。
- 每个功能可选「自动 / 只用本地 / 只用在线」：自动 = 本地模型装好了用本地，否则在线可用就用在线，都不行时页面给出引导块，按钮直达这个页签。偏好存在「本地模型/prefs.json」。
- 智能裁剪「跟随人脸」：本地时浏览器里每秒取 2–3 帧跑 UltraFace，平滑后得到人脸中心轨迹（`app/public/face-track.mjs` / `face-follow.mjs`）；在线时每个镜头一帧拼成联系表，经 `/api/ai/subject-track` 让系统主模型看图。轨迹交给 `/api/media/derive`，ffmpeg 的 crop x 按时间插值跟着走。
- 许可：UltraFace 模型 MIT（GitHub `Linzaer/Ultra-Light-Fast-Generic-Face-Detector-1MB`）；onnxruntime-web MIT。

- AI 抠像（绿幕抠像 → AI 抠像，普通背景的人像视频）：只有本地（偏好 `matting: auto | local`，没有在线）。模型 MODNet（Hugging Face `Xenova/modnet` 的 `onnx/model_quantized.onnx`，6,632,188 字节，Apache-2.0，上游 ZHKKKe/MODNet）。页面 `app/public/matting.mjs` 逐帧取画面（mediabunny 解码，解不了的退回 `<video>` seek），输入 1×3×H×W、[-1, 1]，长边 512、两边 32 的倍数（`app/public/matte-math.mjs`；量化模型长边 832 以上输出 NaN，768 时有的画面全 0，所以最长 640），输出 alpha 和上一帧做 EMA 平滑后编码成灰度蒙版视频（H.264，没有就 VP9 / VP8），`POST /api/media/matte?id=` 上传（存在素材目录 `matte-<id>.mp4`，每个素材只留最新一份），再 `/api/media/derive {tool:'key', options:{mode:'ai', matte, background:'color'|'blur'|'webm'|'mov', color}}` 合成：蒙版 `scale` 到原尺寸 → `alphamerge` → 叠到纯色 / 虚化原画面上，或直接输出透明的 WebM（libvpx-vp9 `yuva420p`）/ MOV（prores_ks 4444 `yuva444p10le`）。`/api/media/key-formats` 告诉页面本机 ffmpeg 支持哪种透明格式。
- 许可：MODNet 模型 Apache-2.0；方案不分发权重，由用户自己从 Hugging Face 下载。

### 素材语义搜索（用一句话找镜头）

- 界面 `app/public/search-panel.mjs`（`mountSearch(el, {ids, onPreview, onAdd})`），引擎 `app/public/semantic-search.mjs`，本机索引 `app/local/embed-index.mjs`（`/api/search/status|put|query|embed-online`）。
- 离线：Chinese-CLIP ViT-B/16（Hugging Face `Xenova/chinese-clip-vit-base-patch16` 的 `model_q4f16.onnx` + `vocab.txt`），在「模型配置 → 本地模型」下载，方案不带模型。图文合一的单个 ONNX：算文字向量时配一张全零图，算画面向量时配空文字。分词是 BERT WordPiece（中文逐字，最长 52 个）；图片直接缩放到 224×224，按 CLIP 均值方差归一化。
- 在线：火山方舟 `POST {base}/embeddings/multimodal`（模型名在「模型配置」里填，如 `doubao-embedding-vision-251215`），密钥和请求都在主进程（`media-gateway.cjs` 的 `embed`，转发口 `/media/embed`）。一次请求里的多条输入会融合成一个向量，所以每条单独请求。
- 本地 / 在线向量不在同一个空间，索引按模型分文件存：`素材库/<id>/embed-<模型>.json`。
- 许可：Chinese-CLIP 代码仓库是 MIT；Hugging Face 上的权重页没有单独标许可证。方案不分发权重，由用户自己从 Hugging Face 下载。

## 内置 skill：LibTV 官方 `libtv-cli`

- 位置：`resources/skills/libtv-cli/`。这是 LibTV 官方随 CLI 发布的配套 skill，当前为 1.2.0 版（与 CLI 1.2.0 配套），包含 `SKILL.md`、命令手册 `commands/`、节点类型、示例和一键安装脚本 `scripts/`。
- 原样收录：目录内容与官方 zip 一一对应，不要手改。来源地址、zip 的 sha256 和逐文件摘要记录在 `resources/skills/libtv-cli.source.json`，测试会核对。
- 升级：请求 `https://api2.liblib.art/api/www/landing-activities/getById?id=240`，取 `data.linkUrl` 里的 `skill` 地址，下载后整目录替换，再更新 `libtv-cli.source.json`。CLI 和 skill 版本要保持一致。
- 用途：给 AI 智能体用来操作 `libtv`（建画布、节点、上传、生成、下载）。TVC 工作台本身不读这个 skill，它在 `app/local/libtv.mjs` 里直接调用 CLI。
- 现状：宿主还没有「方案自带 skill 自动注册给智能体」的机制，这份 skill 目前只随方案包分发到 `solution-packages/workbench-tvc-studio/<版本>/resources/skills/libtv-cli/`，需要时可以从这里装进 qiye-app 的技能库。
- 许可：官方包里没有附带许可文件，对外再分发前请先和 LibTV 确认。

## 数据

| 位置 | 内容 |
|---|---|
| `tvc-studio/personal-studio/` | 本机会话凭据、视频任务记录、分镜任务、服务日志 |
| `tvc-studio/settings.json` | 本机服务端口 |
| `tvc-studio/分剪导出/` | 批量分剪、AI 切片、营销成片的成片和清单 |
| 嵌入页浏览器存储（IndexedDB） | 项目、生成的图片和视频 |

升级方案不会动这些数据。

## 对 `app/` 的改动

- `app/local/server.mjs`：工作目录和端口可以用环境变量指定，方案内运行时允许被嵌入，即梦 CLI 的默认文件名按平台区分。不设环境变量时，行为和原版完全一致，`app/` 仍然可以照原 README 单独运行。
- `app/services/writer.mjs`：有 `FRAME_WRITER_BASE` 时文本请求改走宿主主模型转发口（`hostWriter`），没有时与原版一致。
- `app/public/view.mjs` / `studio.mjs` / `dialogs.mjs` / `studio.css` / `local/studio.html`：页头改名「创作工作台」、「API 配置」在宿主模式下显示主模型、批量分剪入口；新增 `app/public/batch-cuts.mjs`（规划）、`batch-cut.mjs`（批量分剪页面）；`icons.mjs` 加了 pause 图标；页头去掉泰途 AI 图标；`assemble-film.mjs` 支持 `trimStart`；`local/server.mjs` 增加 `/api/host-writer`、`/api/batch-cut/save`、`/api/batch-cut/reveal`。
- `app/local/libtv.mjs`：下载节点原片时兼容 LibTV CLI 1.2 的必填参数 `--watermark`（`downloadNode`）。原项目 `app/tests` 的结果与原版一致（716 项里 711 项通过，2 个网页版 worker 测试在原版里本来就失败）。

`app/` 里的网页版（Next / vinext / Cloudflare：`app/app`、`app/components`、`app/worker` 等）和 `app/tests` 留在仓库里，不发给客户端。客户端只拿到 `distribution.files` 列出的本机运行所需文件。

## 安装

```bash
npm run tcsol -- install workbench-tvc-studio --source .
```


## 品牌资料与 AI 润色

- 品牌来源：主进程把 `ctx.brand`（名称、logo 路径）通过 `FRAME_BRAND` 交给本机服务；宿主渲染层的 `brandIdentity.names`（泰途AI / Taitu AI / TotalClaw…）由 `src/renderer/index.mjs` 用 postMessage 转给工作台页面（只发名称）。旧版宿主没有这两样时，名称手填。
- 资料保存在工作目录的 `品牌资料.json`；接口见 `app/local/brand-profile.mjs`（`/api/brand/get|host|save|from-site|polish`），纯函数在 `app/public/brand-core.mjs`。
- 「从官网整理」只接受 http(s)，15 秒、1.5 MB 以内，只整理网页正文里写了的内容。
- AI 润色：提示词里提到品牌任一叫法（或「我们公司」等）且开了「自动带上」时，把品牌资料作为事实交给主模型，并要求不编造数据、奖项、客户名。
