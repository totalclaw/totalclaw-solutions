/**
 * 视频导演台：宿主入口。host: / npm: 模块只能在入口里 require，这里取好再注入给 director.cjs。
 */
const { createDirector } = require('./director.cjs');
const { createModels } = require('./models.cjs');

const ROOT = 'video-director';
const HOST = 'host:apps/desktop-shell/src/main/';

function translator() {
  try {
    const i18n = require('npm:@totalclaw/i18n');
    if (typeof i18n.t === 'function') return (s, p) => i18n.t(s, p);
  } catch { /* 旧宿主没开放：用中文原文 */ }
  return (s, p) => s.replace(/\{(\w+)\}/g, (m, k) => (p && p[k] != null ? String(p[k]) : m));
}

function hostModels(ctx, t) {
  const deps = ctx.host && ctx.host.deps;
  const o = { t, log: ctx.log };
  try {
    const fal = require(`${HOST}ipc/mediaFal.ipc.ts`);
    const cfg = require(`${HOST}services/mediaModelConfig.ts`);
    if (deps) {
      const home = () => fal.falAgentHome(deps);
      o.readState = () => (home() ? cfg.readMediaModelState(home()) : []);
      o.runFal = (req, opts) => fal.runFalJob(deps, req, opts);
      // 新宿主的 runFalJob 会按设置里的默认服务走；旧宿主只认自定义服务和 fal
      if (fal.RUN_FAL_FOLLOWS_DEFAULTS && typeof cfg.readyDirectMediaDefault === 'function') o.readyDirect = (kind) => cfg.readyDirectMediaDefault(kind);
      if (typeof cfg.directProviderConfig === 'function') {
        o.seedance = (id) => {
          const env = typeof cfg.readAgentEnv === 'function' ? cfg.readAgentEnv(home()) : {};
          const from = (kind, x) => { try { return cfg.directProviderConfig(kind, x, home()) || {}; } catch { return {}; } };
          const bp = id === 'byteplus-seedance';
          const v = from('video', id);
          const img = from('image', bp ? 'byteplus-seedream' : 'seedream');
          return { apiKey: v.apiKey || img.apiKey || env[bp ? 'BYTEPLUS_API_KEY' : 'ARK_API_KEY'] || '', baseUrl: v.baseUrl || img.baseUrl || env[bp ? 'BYTEPLUS_BASE_URL' : 'ARK_BASE_URL'] || '', model: v.model || '' };
        };
      }
    }
  } catch (e) { ctx.log.warn('宿主媒体模型不可用', { error: e && e.message }); }
  try {
    const { getTtsRouter } = require(`${HOST}services/media/ttsRouter.ts`);
    o.tts = (req) => getTtsRouter().synthesize(req);
    o.ttsReady = () => { const r = getTtsRouter(); return !!(typeof r.defaultReady === 'function' && r.defaultReady()) || r.falAvailable('workbench-video-director').ok; };
  } catch (e) { ctx.log.warn('宿主配音不可用', { error: e && e.message }); }
  return createModels(o);
}

function hostLlm(ctx, chosen) {
  try {
    const { createWorkbenchLlm } = require(`${HOST}services/workbenchLlm.ts`);
    const llm = createWorkbenchLlm(ctx.host.deps, { logTag: ROOT, moduleModel: chosen });
    return { text: async (p) => (await llm.llm('writer', p, 240000)).text, json: async (p) => (await llm.llmJson('writer', p, 240000)).json, label: () => llm.moduleModel('writer'), options: () => llm.modelOptions() };
  } catch (e) { ctx.log.warn('宿主文字模型不可用', { error: e && e.message }); return null; }
}

function ffmpegPath(ctx) {
  let resources = null;
  try { resources = require(`${HOST}services/localAsr.ts`).resolveResourcesDir(); } catch { /* 走系统候选 */ }
  try { return require(`${HOST}services/ffmpegPath.ts`).resolveFfmpegBinary(resources, 'ffmpeg') || ''; } catch (e) { ctx.log.warn('没有找到 ffmpeg', { error: e && e.message }); return ''; }
}

let current = null;

module.exports = {
  hostApi: 2,
  activate(ctx) {
    const electron = require('electron');
    const t = translator();
    const win = () => electron.BrowserWindow.getFocusedWindow() || electron.BrowserWindow.getAllWindows()[0];
    let bin = '';
    const director = createDirector({
      t, root: ROOT, version: ctx.version, log: ctx.log,
      dataPath: (rel) => ctx.dataPath(rel), readJson: (rel, d) => ctx.readJson(rel, d), writeJson: (rel, v) => ctx.writeJson(rel, v), emit: (e, p) => ctx.emit(e, p),
      models: hostModels(ctx, t),
      llm: hostLlm(ctx, () => String((director && director.settings().textModel) || '')),
      ffmpeg: () => bin || (bin = ffmpegPath(ctx)),
      dialog: {
        open: async ({ title, extensions, multi }) => { const r = await electron.dialog.showOpenDialog(win(), { title, properties: ['openFile', ...(multi ? ['multiSelections'] : [])], filters: [{ name: extensions.join(' / '), extensions }] }); return r.canceled ? [] : r.filePaths; },
        save: async ({ title, name }) => { const r = await electron.dialog.showSaveDialog(win(), { title, defaultPath: require('node:path').join(electron.app.getPath('downloads'), name) }); return r.canceled ? '' : r.filePath; },
      },
      shell: { reveal: (p) => electron.shell.showItemInFolder(p) },
    });
    current = director;
    for (const [action, fn] of Object.entries(director.handlers)) ctx.handle(action, (payload) => fn(payload || {}));
    // 账号切换后数据目录会变：第一次进入每个账号的数据时清理一遍遗留任务
    const seen = new Set();
    ctx.handle('enter', () => { const dir = ctx.dataPath(ROOT); if (!seen.has(dir)) { seen.add(dir); director.recover(); } return director.handlers['project.list']({}); });
  },
  async deactivate() { const d = current; current = null; if (d) await d.stop(); },
};
