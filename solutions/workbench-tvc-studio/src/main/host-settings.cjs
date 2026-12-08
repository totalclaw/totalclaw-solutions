/**
 * 系统模型设置桥：让「模型配置」页面直接读写 qiye-app 的模型设置（和「设置 → 模型」同一份）。
 * 不自己改配置文件，而是调宿主界面用的同一批接口（window.electronAPI.*），这样校验、生效、界面刷新都走宿主原有流程：
 * 这里保存后「设置 → 模型」里就是已配置的状态，换系统主模型后顶栏的通道也会跟着变。
 * 只放行下面列出的几个方法；密钥只进不出（宿主回显的是掩码）。
 */
const METHODS = {
  mediaGet: () => 'api.mediaModel.get()',
  mediaSave: (p) => `api.mediaModel.save(${JSON.stringify({
    kind: String(p.kind || ''), provider: String(p.provider || ''),
    env: p.env && typeof p.env === 'object' ? Object.fromEntries(Object.entries(p.env).filter(([k, v]) => /^[A-Z][A-Z0-9_]{1,60}$/.test(k) && typeof v === 'string').map(([k, v]) => [k, v.slice(0, 4000)])) : {},
    setDefault: !!p.setDefault,
    ...(typeof p.model === 'string' ? { model: p.model.slice(0, 200) } : {}),
    ...(p.confirmUnverified === true ? { confirmUnverified: true } : {}),
  })})`,
  // 系统主模型：和「设置 → 模型」的通道卡片走同一个接口（modelsList / modelsSetDefault）。只回名称和是否已配置，不回密钥掩码。
  mainGet: () => `api.modelsList().then(l=>({active:{provider:String(l&&l.configuration&&l.configuration.activeProvider||''),model:String(l&&l.configuration&&l.configuration.activeModel||'')},providers:Object.entries(l&&l.providers||{}).map(([id,v])=>({id,name:String(v&&v.name||id),configured:!!(v&&v.configured)}))}))`,
  mainSet: (p) => `(async()=>{try{if(api.engineSetActive)await api.engineSetActive({engineId:'totalclaw-agent'})}catch(e){}return api.modelsSetDefault(${JSON.stringify({
    provider: String(p.provider || '').slice(0, 80),
    model: String(p.model || '').slice(0, 200),
  })})})()`,
  // 一步配好 DeepSeek 官方并设为系统主模型（泰途默认模型写不出长故事 / 分镜时，页面引导用户走这里）：
  // 填了 Key 先用宿主的连通测试验一遍，通过再存 Key；然后和「设置 → 模型」一样先切到 totalclaw-agent 再设默认。
  // 只认 deepseek 这一家；没填 Key 时沿用宿主里已存的 Key（页面只在已配置时才放行留空）。
  deepseekSetup: (p) => `(async()=>{const q=${JSON.stringify({
    provider: 'deepseek',
    apiKey: String(p.apiKey || '').trim().slice(0, 400),
    model: deepseekModel(p.model),
  })};if(q.apiKey){if(api.modelsTestProvider){const r=await api.modelsTestProvider({provider:q.provider,apiKey:q.apiKey,model:q.model});if(!r||!r.ok)return {ok:false,stage:'test',error:String(r&&r.error||'')}}
if(!api.modelsSaveProviderConfig)return {ok:false,stage:'save',error:''};const s=await api.modelsSaveProviderConfig({provider:q.provider,apiKey:q.apiKey});if(!s||s.ok===false)return {ok:false,stage:'save',error:String(s&&s.error||'')}}
try{if(api.engineSetActive)await api.engineSetActive({engineId:'totalclaw-agent'})}catch(e){}
const d=await api.modelsSetDefault({provider:q.provider,model:q.model});if(d&&d.ok===false)return {ok:false,stage:'default',error:String(d.error||'')};return {ok:true,model:q.model}})()`,
};

/** DeepSeek 官方现行的两个模型（qiye-app 模型注册表同口径）；其它值一律按推荐的 V4 Pro */
const DEEPSEEK_MODELS = ['deepseek-v4-pro', 'deepseek-flash'];
function deepseekModel(m) {
  const v = String(m || '').trim();
  return DEEPSEEK_MODELS.includes(v) ? v : DEEPSEEK_MODELS[0];
}

/**
 * 系统主模型和图片 / 视频 / 音频服务是同一家厂商时，密钥是同一把（宿主模型注册表也把豆包和 ARK_API_KEY 当成一回事）。
 * main：主模型服务商 id；env：媒体服务的密钥变量；host：主模型地址必须是这家厂商的官方域名（接了中转 / 代理的不算同一把密钥）；
 * skip：同一家但不能通用的密钥（百炼 Coding Plan 套餐 Key 只能调文本模型）。
 */
const SHARED_KEYS = [
  { main: 'doubao', env: 'ARK_API_KEY', host: /(^|\.)(volces|volcengine|volcengineapi)\.com$/ },
  { main: 'qianwen', env: 'DASHSCOPE_API_KEY', host: /(^|\.)aliyuncs\.com$/, skip: /^sk-sp-/ },
  { main: 'openai', env: 'OPENAI_API_KEY', host: /^api\.openai\.com$/ },
  { main: 'minimax', env: 'MINIMAX_API_KEY', host: /(^|\.)minimaxi?\.(com|io|chat)$/ },
  { main: 'gemini', env: 'GEMINI_API_KEY', host: /(^|\.)googleapis\.com$/ },
  { main: 'xai', env: 'XAI_API_KEY', host: /(^|\.)x\.ai$/ },
];

/**
 * @param {{windows?:()=>any[], log?:{warn:Function}, mainCredential?:(provider:string)=>({label?:string, apiKey?:string, baseUrl?:string}|null)}} o
 *   windows：返回可用的宿主窗口（默认取 Electron 的全部窗口）
 *   mainCredential：主进程里取系统主模型某个服务商的凭据（明文只在主进程里用，不回给页面）
 */
function createHostSettings(o = {}) {
  const log = o.log || { warn() {} };
  /** 某个媒体密钥变量能不能用主模型的密钥：能就回 {label, apiKey} */
  function shared(env) {
    if (!o.mainCredential) return null;
    for (const s of SHARED_KEYS) {
      if (s.env !== env) continue;
      let c = null;
      try { c = o.mainCredential(s.main); } catch { c = null; }
      const key = String(c && c.apiKey || '').trim();
      if (!key || (s.skip && s.skip.test(key))) continue;
      let host = '';
      try { host = c.baseUrl ? new URL(String(c.baseUrl)).hostname.toLowerCase() : ''; } catch { continue; }
      if (host && !s.host.test(host)) continue;
      return { label: String(c.label || s.main), apiKey: key };
    }
    return null;
  }
  const windows = o.windows || (() => {
    try { return require('electron').BrowserWindow.getAllWindows(); } catch { return []; }
  });
  async function call(method, payload) {
    // 只回「哪些密钥能用主模型的」和主模型服务商的名字，不回密钥
    if (method === 'mediaShared') {
      const envs = {};
      for (const s of SHARED_KEYS) { const x = shared(s.env); if (x) envs[s.env] = x.label; }
      return { envs };
    }
    // 保存时留空的密钥、页面又勾了「用主模型的」：在主进程里补上
    if (method === 'mediaSave' && payload && Array.isArray(payload.useMain) && payload.useMain.length) {
      const env = { ...(payload.env && typeof payload.env === 'object' ? payload.env : {}) };
      for (const name of payload.useMain.slice(0, 8)) {
        if (typeof name !== 'string' || env[name]) continue;
        const x = shared(name);
        if (!x) throw Object.assign(new Error('系统主模型里没有可以共用的密钥，请手动填写。'), { status: 400 });
        env[name] = x.apiKey;
      }
      payload = { ...payload, env };
    }
    const build = Object.prototype.hasOwnProperty.call(METHODS, method) ? METHODS[method] : null;
    if (!build) throw Object.assign(new Error('不支持的设置操作'), { status: 400 });
    if (method === 'mainSet' && !(String(payload && payload.model || '').trim() && String(payload && payload.provider || '').trim())) throw Object.assign(new Error('请选择服务并填写模型名称'), { status: 400 });
    if (method === 'deepseekSetup' && /\s/.test(String(payload && payload.apiKey || '').trim())) throw Object.assign(new Error('DeepSeek API Key 里不能有空格或换行，请重新粘贴。'), { status: 400 });
    if (method === 'mediaSave' && !(payload && payload.kind && payload.provider)) throw Object.assign(new Error('缺少模型类型或服务'), { status: 400 });
    const script = `(async()=>{const api=window.electronAPI;if(!api||!api.mediaModel||!api.modelsList||!api.modelsSetDefault)return {__none:true};const r=await (${build(payload || {})});return JSON.parse(JSON.stringify(r===undefined?null:r))})()`;
    let lastError = null;
    for (const win of windows()) {
      try {
        if (!win || win.isDestroyed() || !win.webContents || win.webContents.isDestroyed()) continue;
        const r = await win.webContents.executeJavaScript(script, true);
        if (r && r.__none) continue;
        return r;
      } catch (e) { lastError = e; }
    }
    if (lastError) {
      log.warn('系统模型设置调用失败', { method, error: String(lastError.message || lastError).slice(0, 300) });
      throw Object.assign(new Error(String(lastError.message || '系统设置没有完成这个操作').replace(/^Error invoking remote method '[^']+': (Error: )?/, '').slice(0, 300)), { status: 502 });
    }
    throw Object.assign(new Error('没有找到 qiye-app 的主窗口'), { status: 503 });
  }
  return { call, methods: Object.keys(METHODS) };
}

module.exports = { createHostSettings, SHARED_KEYS };
