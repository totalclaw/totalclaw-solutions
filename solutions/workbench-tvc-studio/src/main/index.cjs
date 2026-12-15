/**
 * 创作工作台（原帧序 TVC 广告工作台）主进程入口（hostApi 2，手写 CommonJS）。
 *
 * 方案包 app/ 是 Frame Studio v1.1 原样源码（只改了 app/local/server.mjs 的工作目录 / 端口 / 嵌入开关）。
 * 本入口在账号数据目录 tvc-studio/ 下起它的本机服务（零 npm 依赖），渲染层把 /studio 嵌进工作台。
 * 项目与生成媒体存在嵌入页（127.0.0.1:端口）的浏览器存储里；任务记录、会话凭据、生成 CLI 在 tvc-studio/。
 * 文本模型走 qiye-app 主模型：host-writer.cjs 在本机开转发口，地址和 token 经环境变量交给本机服务。
 */
const { mkdirSync } = require('node:fs');
const { createStudio } = require('./studio.cjs');
const { createHostWriter } = require('./host-writer.cjs');
const { createMediaGateway } = require('./media-gateway.cjs');
const { createHostSettings } = require('./host-settings.cjs');
const { createStreamComplete, readModelConfig, customHeaders } = require('./stream-complete.cjs');

const D = 'tvc-studio';

function electronShell() {
  try {
    return require('electron').shell;
  } catch {
    return null;
  }
}

/** 系统「选择文件夹」对话框（我的项目 → 更改项目文件夹位置）；没有 Electron 时返回 null，取消返回 '' */
async function pickFolder(defaultPath, title) {
  let electron;
  try { electron = require('electron'); } catch { return null; }
  if (!electron || !electron.dialog) return null;
  const win = (electron.BrowserWindow && electron.BrowserWindow.getFocusedWindow && electron.BrowserWindow.getFocusedWindow()) || undefined;
  const opts = { title, properties: ['openDirectory', 'createDirectory'] };
  if (typeof defaultPath === 'string' && defaultPath) opts.defaultPath = defaultPath;
  const r = await electron.dialog.showOpenDialog(win, opts);
  return r && !r.canceled && r.filePaths && r.filePaths[0] ? r.filePaths[0] : '';
}

/**
 * qiye-app 主模型：宿主 qiyeApiBridge.chatCompletionsForText（不传 provider / model = 跟对话同一个主模型）。
 * host: 模块只能在入口里 require（宿主加载器只给入口注入 require）；旧宿主没有时返回 null，本方案退回「自填 DeepSeek 密钥」。
 */
/**
 * 写稿要的是「快、只给 JSON」：主模型若是带思考的（DeepSeek v4 / 豆包 / GLM / 千问…），宿主的
 * chatCompletionsForText 关不掉思考，长提示一次要两三分钟，还会把思考写进正文。
 * 调用方要求关思考时（req.thinking === false），先经宿主 qiye-api 同一个默认通道发请求，带上
 * extra（qiye-api 原样并进模型请求体）关思考；通道认不了这个参数或出错，就退回原来的
 * chatCompletionsForText。连续两次失败后本次运行不再尝试。默认地址被同名通道盖住时 activeProvider 为空，直接走原路。
 */
function noThinkingComplete(bridge, log) {
  let failures = 0;
  const plain = (req) => { const { thinking, ...rest } = req; return bridge.chatCompletionsForText(rest); };
  return async (req) => {
    const client = req.thinking === false && failures < 2 && typeof bridge.getClientIfReady === 'function' ? bridge.getClientIfReady() : null;
    const provider = client && typeof bridge.activeProvider === 'function' ? await bridge.activeProvider() : null;
    if (!client || !provider) return plain(req);
    try {
      const body = { provider, messages: req.messages, stream: false, extra: { thinking: { type: 'disabled' }, enable_thinking: false, reasoning_effort: 'low' } };
      if (req.jsonObject) body.responseFormat = { type: 'json_object' };
      if (req.maxTokens > 0) body.maxTokens = req.maxTokens;
      if (typeof req.temperature === 'number') body.temperature = req.temperature;
      const resp = await client.post('/v1/chat/completions', body, req.timeoutMs || 60_000, undefined, req.signal);
      const content = resp?.choices?.[0]?.message?.content ?? resp?.choices?.[0]?.text ?? '';
      if (typeof content !== 'string' || !content.trim()) throw new Error('空回复');
      failures = 0;
      return content;
    } catch (e) {
      if (req.signal?.aborted) throw e;
      failures++;
      log.warn('关思考的写稿请求没成功，改走宿主默认调用', { error: String(e && e.message || e).slice(0, 200), failures });
      return plain(req);
    }
  };
}

/** 主模型直连（流式）：配置、请求头都取宿主同一份（config.yaml model 段 / customChannelHeaders），取不到返回 null */
function directStream(ctx) {
  const deps = ctx.host && ctx.host.deps;
  if (!deps) return null;
  try {
    // agent 目录（config.yaml 所在）：宿主开放给方案的 mediaFal 模块里取，与 qiye-api 同一个
    const { falAgentHome } = require('host:apps/desktop-shell/src/main/ipc/mediaFal.ipc.ts');
    if (typeof falAgentHome !== 'function') return null;
    return createStreamComplete({
      config: () => { const home = falAgentHome(deps); return home ? readModelConfig(home) : null; },
      headers: customHeaders,
      // o 系列 / gpt-5 要用 max_completion_tokens（口径同宿主 openaiModelCompat）
      needsMaxCompletionTokens: (model) => { const m = String(model || '').trim().toLowerCase().split('/').pop() || ''; return /^o[13456]/.test(m) || /^gpt-[5-9]/.test(m); },
      log: ctx.log,
    });
  } catch (e) {
    ctx.log.warn('主模型直连不可用，走宿主通道', { error: e && e.message });
    return null;
  }
}

function hostModel(ctx) {
  let complete = null;
  let vision = null;
  try {
    const { qiyeApiBridge } = require('host:apps/desktop-shell/src/main/services/qiyeApiBridge.ts');
    if (qiyeApiBridge && typeof qiyeApiBridge.chatCompletionsForText === 'function') {
      const viaHost = noThinkingComplete(qiyeApiBridge, ctx.log);
      // 默认模型是自定义 OpenAI 兼容通道时先直连（流式），绕开 qiye-api 对上游写死的 60 秒读超时；用不了再走宿主通道
      const direct = directStream(ctx);
      complete = direct ? async (req) => { const text = await direct(req); return text === null ? viaHost(req) : text; } : viaHost;
      // 看图：宿主统一的看图接口（用户在 qiye-app 配了「视觉理解」服务就用它，否则主模型）
      if (typeof qiyeApiBridge.chatCompletionsForVision === 'function') vision = (req) => qiyeApiBridge.chatCompletionsForVision(req);
    }
  } catch (e) {
    ctx.log.warn('宿主主模型不可用，改用自填 DeepSeek 密钥', { error: e && e.message });
  }
  if (!complete) return null;
  let label = () => '';
  try {
    const deps = ctx.host && ctx.host.deps;
    const { createWorkbenchLlm } = require('host:apps/desktop-shell/src/main/services/workbenchLlm.ts');
    if (deps) {
      const llm = createWorkbenchLlm(deps, { logTag: 'tvc-studio', moduleModel: () => '' });
      label = () => llm.moduleModel('writer');
    }
  } catch { /* 只影响显示的模型名 */ }
  return { complete, vision, label };
}

/**
 * 其它宿主能力（取不到就降级，不影响主流程）：
 *   ffmpeg / ffprobe（素材分析：镜头、停顿、缩略图、抽音频）、本机语音转写（localAsr）、
 *   媒体模型（mediaModelConfig 读配置、mediaFal.runFalJob 生成、ttsRouter 配音），见 media-gateway.cjs。
 */
function hostTools(ctx) {
  const out = { ffmpeg: '', ffprobe: '', asr: null, media: null };
  let asrMod = null;
  try { asrMod = require('host:apps/desktop-shell/src/main/services/localAsr.ts'); } catch { /* 旧宿主 */ }
  try {
    const f = require('host:apps/desktop-shell/src/main/services/ffmpegPath.ts');
    const resources = asrMod && typeof asrMod.resolveResourcesDir === 'function' ? asrMod.resolveResourcesDir() : null;
    out.ffmpeg = f.resolveFfmpegBinary(resources, 'ffmpeg') || '';
    out.ffprobe = f.resolveFfmpegBinary(resources, 'ffprobe') || '';
  } catch (e) { ctx.log.warn('宿主 ffmpeg 不可用，素材分析改用系统 ffmpeg', { error: e && e.message }); }
  if (asrMod && typeof asrMod.transcribeWavLocal === 'function') {
    // 素材分析要逐段转写（一条视频常有上百段）：用 small 档（准确度够、速度快；没缓存时宿主自动退到 base），不用默认的 large-v3
    out.asr = (wav) => asrMod.transcribeWavLocal(wav.toString('base64'), { model: 'small', timeoutMs: 120000 });
  }
  const deps = ctx.host && ctx.host.deps;
  let readState = null, runFal = null, tts = null, ark = null, readyDirect = null;
  try {
    const fal = require('host:apps/desktop-shell/src/main/ipc/mediaFal.ipc.ts');
    const cfg = require('host:apps/desktop-shell/src/main/services/mediaModelConfig.ts');
    if (deps && typeof cfg.readMediaModelState === 'function') {
      readState = () => { const home = fal.falAgentHome(deps); return home ? cfg.readMediaModelState(home) : []; };
    }
    if (deps && typeof fal.runFalJob === 'function') runFal = (req, opts) => fal.runFalJob(deps, req, opts);
    // 新宿主的 runFalJob 按设置里的默认服务走（自定义 → 桌面端直连 → fal）：据此判断默认服务在这里能不能直接用
    if (fal.RUN_FAL_FOLLOWS_DEFAULTS && typeof cfg.readyDirectMediaDefault === 'function') readyDirect = (kind) => cfg.readyDirectMediaDefault(kind);
    // 火山方舟（豆包 Seedream / Seedance）或它的国际版 BytePlus ModelArk：密钥、地址、模型都取宿主设置里的（明文只在主进程里用）。
    // 用哪个平台：图片 / 视频的默认服务是 BytePlus 的那两条 → BytePlus；是国内 Seedream / Seedance → 火山方舟；
    // 都不是时看哪边有 Key（两边都有用国内的，和以前一样）
    if (deps && typeof cfg.directProviderConfig === 'function') {
      ark = () => {
        const home = fal.falAgentHome(deps);
        if (!home) return null;
        const env = typeof cfg.readAgentEnv === 'function' ? cfg.readAgentEnv(home) : {};
        const kinds = cfg.readMediaModelState(home) || [];
        const kindOf = (kind) => kinds.find((k) => k.kind === kind) || {};
        const image = kindOf('image'), video = kindOf('video');
        const dp = (kind, id) => { try { return cfg.directProviderConfig(kind, id, home) || {}; } catch { return {}; } };
        const cnImg = dp('image', 'seedream'), bpImg = dp('image', 'byteplus-seedream'), bpVideo = dp('video', 'byteplus-seedance');
        const cnKey = String(cnImg.apiKey || env.ARK_API_KEY || '').trim();
        const bpKey = String(bpImg.apiKey || bpVideo.apiKey || env.BYTEPLUS_API_KEY || '').trim();
        const bpDefault = image.activeProvider === 'byteplus-seedream' || video.activeProvider === 'byteplus-seedance';
        const cnDefault = image.activeProvider === 'seedream' || video.activeProvider === 'seedance';
        if (bpKey && (bpDefault || (!cnDefault && !cnKey))) {
          return {
            platform: 'byteplus',
            apiKey: bpKey,
            baseUrl: String(bpImg.baseUrl || bpVideo.baseUrl || env.BYTEPLUS_BASE_URL || '').trim(),
            imageModel: bpImg.model || '',
            videoModel: video.activeProvider === 'byteplus-seedance' ? String(video.activeModel || '') : '',
            // Seed Audio 在 BytePlus 上的型号 ID 没核实到：只用设置里填的
            audioModel: String(env.BYTEPLUS_AUDIO_MODEL || '').trim(),
          };
        }
        return {
          platform: 'volcengine',
          apiKey: cnKey,
          baseUrl: String(cnImg.baseUrl || env.ARK_BASE_URL || '').trim(),
          imageModel: cnImg.model || '',
          videoModel: video.activeProvider === 'seedance' ? String(video.activeModel || '') : '',
          // 配音配乐（Seed Audio）：「模型配置 → 音乐生成」里给豆包 Seed Audio 选的型号优先（以前只看环境变量，界面上选了读不到）；
          // 再看环境变量 ARK_AUDIO_MODEL，都没有用 media-gateway.cjs 的默认
          audioModel: String((dp('music', 'seed-audio').model) || env.ARK_AUDIO_MODEL || '').trim(),
        };
      };
    }
  } catch (e) { ctx.log.warn('宿主媒体模型不可用', { error: e && e.message }); }
  try {
    const { getTtsRouter } = require('host:apps/desktop-shell/src/main/services/media/ttsRouter.ts');
    if (typeof getTtsRouter === 'function') tts = (req) => getTtsRouter().synthesize(req);
  } catch { /* 旧宿主 */ }
  if (readState || runFal || tts) out.media = createMediaGateway({ readState, runFal, tts, ark, readyDirect, outDir: ctx.dataPath(`${D}/_generated`), log: ctx.log });
  return out;
}

/**
 * 系统主模型某个服务商的凭据（只在主进程里用，给「图片 / 视频 / 音频」复用同一家的密钥）。
 * 口径同宿主 llm/providerCredential.ts：workerApiKeys[服务商] → 该服务商的大脑档；再退到模型注册表已加载的密钥和环境变量。
 * 宿主开放了 providerCredential 模块时直接用它。
 */
function mainCredential(ctx) {
  const deps = ctx.host && ctx.host.deps;
  if (!deps) return null;
  let resolve = null;
  try { resolve = require('host:apps/desktop-shell/src/main/services/llm/providerCredential.ts').resolveProviderCredential; } catch { /* 旧宿主没开放，按同一口径自己取 */ }
  const ENV = { doubao: ['VOLCENGINE_API_KEY', 'ARK_API_KEY'], qianwen: ['DASHSCOPE_API_KEY'], openai: ['OPENAI_API_KEY'], minimax: ['MINIMAX_API_KEY'], gemini: ['GEMINI_API_KEY'], xai: ['XAI_API_KEY'] };
  return (provider) => {
    let premium = null;
    try { premium = deps.modelRegistry && deps.modelRegistry.listPremiumProviders && deps.modelRegistry.listPremiumProviders()[provider]; } catch { premium = null; }
    let c = null;
    if (typeof resolve === 'function') { try { c = resolve(deps, provider); } catch { c = null; } }
    if (!c) {
      const cfg = deps.appConfig || {};
      const profiles = (cfg.brain && cfg.brain.profiles) || {};
      const profile = profiles.default && profiles.default.provider === provider ? profiles.default : Object.values(profiles).find((x) => x && x.provider === provider);
      c = {
        label: (premium && premium.name) || provider,
        apiKey: String((cfg.workerApiKeys && cfg.workerApiKeys[provider]) || (profile && (profile.apiKey || profile.api_key)) || '').trim(),
        baseUrl: String((cfg.workerBaseUrls && cfg.workerBaseUrls[provider]) || (profile && (profile.baseUrl || profile.base_url)) || (premium && premium.baseUrl) || '').trim(),
      };
    }
    if (!c.apiKey) {
      let k = '';
      try { k = deps.modelRegistry && deps.modelRegistry.apiKeys && deps.modelRegistry.apiKeys.get && deps.modelRegistry.apiKeys.get(provider); } catch { k = ''; }
      c = { ...c, apiKey: String(k || (ENV[provider] || []).map((n) => process.env[n]).find(Boolean) || '').trim() };
    }
    return c;
  };
}

/** 页面要用系统浏览器打开的网址：只认 LibTV 官网（与 app/public/libtv-site.mjs 的 domains 同一份）的 https 地址 */
const LIBTV_HOSTS = /(^|\.)(liblib\.tv|liblib\.art|liblib\.cloud)$/i;
function libtvExternalUrl(raw) {
  try {
    const u = new URL(String(raw || ''));
    return u.protocol === 'https:' && !u.username && !u.password && LIBTV_HOSTS.test(u.hostname) ? u.href : '';
  } catch { return ''; }
}

function activate(ctx) {
  const workDir = ctx.dataPath(D);
  mkdirSync(workDir, { recursive: true });
  const settingsRel = `${D}/settings.json`;
  const settings = () => ctx.readJson(settingsRel, {}) || {};
  const model = hostModel(ctx);
  const tools = hostTools(ctx);
  const writer = model ? createHostWriter({ complete: model.complete, vision: model.vision, modelLabel: model.label, asr: tools.asr, media: tools.media, settings: createHostSettings({ log: ctx.log, mainCredential: mainCredential(ctx) || undefined }), log: ctx.log }) : null;
  module.exports.__writer = writer;
  const ffmpegEnv = { ...(tools.ffmpeg ? { FRAME_FFMPEG: tools.ffmpeg } : {}), ...(tools.ffprobe ? { FRAME_FFPROBE: tools.ffprobe } : {}) };
  // 宿主当前品牌（白标各有各的；旧版宿主没有 ctx.brand）：只传名称和 logo 路径给本机服务，做「品牌资料」的默认值
  if (ctx.brand && ctx.brand.name) ffmpegEnv.FRAME_BRAND = JSON.stringify({ id: String(ctx.brand.id || ''), name: String(ctx.brand.name || ''), logoPath: String(ctx.brand.logoPath || '') });
  const studio = createStudio({
    extraEnv: async () => (writer ? (await writer.start(), { ...writer.env(), ...ffmpegEnv }) : ffmpegEnv),
    appDir: ctx.packagePath('app'),
    workDir,
    version: ctx.version,
    savedPort: () => settings().port,
    savePort: (port) => {
      if (settings().port !== port) ctx.writeJson(settingsRel, { ...settings(), port });
    },
    log: ctx.log,
  });
  module.exports.__studio = studio;

  ctx.handle('status', () => studio.status());
  ctx.handle('start', async () => {
    await studio.start();
    return studio.status();
  });
  ctx.handle('open', async () => ({ url: await studio.openUrl() }));
  ctx.handle('restart', async () => {
    await studio.stop();
    await studio.start();
    return studio.status();
  });
  ctx.handle('openInBrowser', async () => {
    const url = await studio.openUrl();
    const shell = electronShell();
    if (!shell) return { opened: false, url };
    await shell.openExternal(url);
    return { opened: true };
  });
  // LibTV 授权页：内置浏览器里授权后回调本机 127.0.0.1 会被拦，改用系统浏览器打开。只放行 LibTV 官网的 https 地址
  ctx.handle('openExternal', async (payload) => {
    const url = libtvExternalUrl(payload && payload.url);
    if (!url) throw new Error('只能用系统浏览器打开 LibTV 的网页。');
    const shell = electronShell();
    if (!shell) return { opened: false, url };
    await shell.openExternal(url);
    return { opened: true };
  });
  // 只负责弹框选文件夹，搬文件由本机服务做（app/local/project-folders.mjs）
  ctx.handle('pickFolder', async (payload) => {
    const title = String((payload && payload.title) || '选择文件夹').slice(0, 80);
    const path = await pickFolder(payload && payload.defaultPath, title);
    if (path === null) throw new Error('当前环境不能弹出选择文件夹的窗口。');
    return { path };
  });
  ctx.handle('revealWorkDir', async () => {
    const shell = electronShell();
    if (!shell) return { opened: false, path: workDir };
    const err = await shell.openPath(workDir);
    return { opened: !err, path: workDir };
  });
}

async function deactivate() {
  const s = module.exports.__studio;
  const w = module.exports.__writer;
  module.exports.__studio = null;
  module.exports.__writer = null;
  if (s) await s.stop();
  if (w) await w.stop();
}

module.exports = {
  libtvExternalUrl, activate, deactivate, mainCredential, __studio: null, __writer: null };
