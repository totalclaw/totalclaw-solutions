/**
 * FORMA 珠宝设计工作台主进程入口（hostApi 2，手写 CommonJS）。
 *
 * 方案包 app/ 是 FORMA 珠宝工作台原样源码（jewelry-workbench 提交 6af408b；只改了嵌入开关、会话与数据目录，见 README）。
 * 本入口在账号数据目录 jewelry/ 下起它的本机服务（零 npm 依赖），渲染层把页面嵌进工作台。
 * 项目、原图、提案、模型、LibTV 会话和 Tripo 密钥都在 jewelry/ 下，不写进方案包。
 */
const { mkdirSync } = require('node:fs');
const { createStudio } = require('./studio.cjs');
const { createPolisher } = require('./polish.cjs');

const D = 'jewelry';

function electronShell() {
  try {
    return require('electron').shell;
  } catch {
    return null;
  }
}

/**
 * 页面要用系统浏览器打开的网址：只认这几家的 https 地址。
 * LibTV 官网（授权页要回调本机 127.0.0.1，内置浏览器走不通）；
 * Tripo 国内站控制台、阿里云百炼控制台与帮助中心（「3D 建模服务」里取 API Key 的入口，要登录自己的账号）。
 */
const EXTERNAL_HOSTS = /(^|\.)(liblib\.tv|liblib\.art|liblib\.cloud|tripo3d\.com|tripo3d\.ai|aliyun\.com)$/i;
function allowedExternalUrl(raw) {
  try {
    const u = new URL(String(raw || ''));
    return u.protocol === 'https:' && !u.username && !u.password && EXTERNAL_HOSTS.test(u.hostname) ? u.href : '';
  } catch { return ''; }
}

/**
 * qiye-app 主模型（与对话同一个）：宿主 qiyeApiBridge。host: 模块只能在入口里 require（宿主加载器只给入口注入 require）。
 * 润色要快、只要正文：先经宿主 qiye-api 的默认通道带 extra 关思考；通道不认或出错，退回 chatCompletionsForText。
 * 取不到宿主模块（旧版宿主）时返回 null，润色按钮会提示升级。
 */
function hostComplete(ctx) {
  let bridge = null;
  try {
    ({ qiyeApiBridge: bridge } = require('host:apps/desktop-shell/src/main/services/qiyeApiBridge.ts'));
  } catch (e) {
    ctx.log.warn('宿主主模型不可用', { error: e && e.message });
  }
  if (!bridge || typeof bridge.chatCompletionsForText !== 'function') return null;
  let failures = 0;
  const plain = (req) => bridge.chatCompletionsForText({ messages: req.messages, maxTokens: req.maxTokens, temperature: req.temperature, timeoutMs: req.timeoutMs });
  return async (req) => {
    const client = req.thinking === false && failures < 2 && typeof bridge.getClientIfReady === 'function' ? bridge.getClientIfReady() : null;
    const provider = client && typeof bridge.activeProvider === 'function' ? await bridge.activeProvider() : null;
    if (!client || !provider) return plain(req);
    try {
      const body = { provider, messages: req.messages, stream: false, maxTokens: req.maxTokens, temperature: req.temperature, extra: { thinking: { type: 'disabled' }, enable_thinking: false } };
      const resp = await client.post('/v1/chat/completions', body, req.timeoutMs || 60_000);
      const content = resp?.choices?.[0]?.message?.content ?? resp?.choices?.[0]?.text ?? '';
      if (typeof content !== 'string' || !content.trim()) throw new Error('空回复');
      failures = 0;
      return content;
    } catch (e) {
      failures++;
      ctx.log.warn('关思考的润色请求没成功，改走宿主默认调用', { error: String((e && e.message) || e).slice(0, 200), failures });
      return plain(req);
    }
  };
}

function activate(ctx) {
  const workDir = ctx.dataPath(D);
  mkdirSync(workDir, { recursive: true });
  const settingsRel = `${D}/settings.json`;
  const settings = () => ctx.readJson(settingsRel, {}) || {};
  const studio = createStudio({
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
  ctx.handle('openExternal', async (payload) => {
    const url = allowedExternalUrl(payload && payload.url);
    if (!url) throw new Error('只能用系统浏览器打开 LibTV、Tripo 和阿里云百炼的网页。');
    const shell = electronShell();
    if (!shell) return { opened: false, url };
    await shell.openExternal(url);
    return { opened: true };
  });
  // 设计构想「AI 润色」：qiye-app 主模型
  const polish = createPolisher({ complete: hostComplete(ctx) });
  ctx.handle('polishIdea', (payload) => polish(payload || {}));
  // 「切换项目 → 更改位置」：系统「选择文件夹」对话框，只负责选，搬文件由本机服务做（app/server/project-folders.mjs）
  ctx.handle('pickFolder', async (payload) => {
    let electron = null;
    try { electron = require('electron'); } catch { electron = null; }
    if (!electron || !electron.dialog) throw new Error('当前环境不能弹出选择文件夹的窗口。');
    const win = (electron.BrowserWindow && electron.BrowserWindow.getFocusedWindow && electron.BrowserWindow.getFocusedWindow()) || undefined;
    const opts = { title: String((payload && payload.title) || '选择项目文件夹').slice(0, 80), buttonLabel: '选择', properties: ['openDirectory', 'createDirectory'] };
    if (payload && typeof payload.defaultPath === 'string' && payload.defaultPath) opts.defaultPath = payload.defaultPath;
    const r = await electron.dialog.showOpenDialog(win, opts);
    return { path: r && !r.canceled && r.filePaths && r.filePaths[0] ? r.filePaths[0] : '' };
  });
  // 页面「从剪贴板粘贴」按钮（填 API Key）：读剪贴板里的文字，最多 4096 字
  ctx.handle('readClipboard', () => {
    let clipboard = null;
    try { clipboard = require('electron').clipboard; } catch { clipboard = null; }
    if (!clipboard) throw new Error('当前环境读不到剪贴板。');
    return { text: String(clipboard.readText() || '').slice(0, 4096) };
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
  module.exports.__studio = null;
  if (s) await s.stop();
}

module.exports = { allowedExternalUrl, activate, deactivate, __studio: null };
