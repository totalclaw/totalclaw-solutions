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
  // 系统主模型：和「设置 → 模型」的通道卡片走同一个接口（modelsList / modelsSetDefault / modelCatalogGet）。
  // 每家服务回：名称、是否已配置、已存的模型、打码后的 Key（宿主已打码，和设置页显示的一样，不回明文）、推荐的对话模型（下拉用）。
  mainGet: () => `(async()=>{const l=await api.modelsList();let cat=null;try{cat=api.modelCatalogGet?await api.modelCatalogGet():null}catch(e){cat=null}
const txt=v=>{if(typeof v==='string')return {zh:v};const o={};if(v&&typeof v==='object')for(const k of ['zh','en','ar','vi','ms','tr'])if(typeof v[k]==='string'&&v[k])o[k]=v[k].slice(0,80);return o};
return {active:{provider:String(l&&l.configuration&&l.configuration.activeProvider||''),model:String(l&&l.configuration&&l.configuration.activeModel||'')},
providers:Object.entries(l&&l.providers||{}).map(([id,v])=>{const c=cat&&cat.providers&&cat.providers[id];
const models=(c&&Array.isArray(c.models)?c.models:[]).filter(m=>m&&typeof m.id==='string'&&m.id&&(!Array.isArray(m.kinds)||m.kinds.includes('chat'))).slice(0,60).map(m=>({id:m.id.slice(0,120),name:txt(m.name),featured:!!m.featured}));
return {id,name:String(v&&v.name||id),configured:!!(v&&v.configured),keyless:id==='totalclaw'||id==='ollama'||id.startsWith('custom:'),model:String(v&&v.model||''),keyMasked:String(v&&v.apiKeyMasked||'').slice(0,40),defaultModel:String(c&&c.defaultModel||''),models}})}})()`,
  mainSet: (p) => `(async()=>{const q=${JSON.stringify({
    provider: String(p.provider || '').slice(0, 80),
    model: String(p.model || '').slice(0, 200),
    apiKey: String(p.apiKey || '').trim().slice(0, 400),
  })};if(q.apiKey){if(api.modelsTestProvider){const r=await api.modelsTestProvider({provider:q.provider,apiKey:q.apiKey,model:q.model});if(!r||!r.ok)return {ok:false,stage:'test',error:String(r&&r.error||'')}}
if(!api.modelsSaveProviderConfig)return {ok:false,stage:'save',error:''};const s=await api.modelsSaveProviderConfig({provider:q.provider,apiKey:q.apiKey});if(!s||s.ok===false)return {ok:false,stage:'save',error:String(s&&s.error||'')}}
try{if(api.engineSetActive)await api.engineSetActive({engineId:'totalclaw-agent'})}catch(e){}
return api.modelsSetDefault({provider:q.provider,model:q.model})})()`,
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
  // ── LibTV MCP（qiye-app MCP 市场里的 libtv 条目，装成宿主连接器，对话 / 智能体里直接调 LibTV）──
  // 和「连接器 → MCP 市场」同一批接口（window.electronAPI.connectors.*），授权由智能体内核完成，令牌不经过页面。
  // 没授权时顺带取 MCP 市场条目里的 signin（totalclaw-mcp runtimes[].signin：授权前先登录厂商网站）；宿主没带过来就是空，页面用内置文字
  mcpGet: () => `${MCP_FIND}.then(async r=>{if(!r)return {installed:false};const v=${MCP_VIEW};if(v.oauth!=='logged_in'){try{const e=await api.connectors.registryEntry(${JSON.stringify(LIBTV_MCP.registry)});if(e&&e.signin&&typeof e.signin==='object')v.signin=e.signin}catch(e){}}return v})`,
  // 从市场取条目装上：生成类调用要几分钟，调用超时按条目声明的 1200 秒（市场默认只有 60 秒）
  mcpInstall: () => `(async()=>{const c=api.connectors;const e=await c.registryEntry(${JSON.stringify(LIBTV_MCP.registry)});
if(!e||!e.transport||e.transport.kind!=='http'||e.transport.url!==${JSON.stringify(LIBTV_MCP.url)})return {ok:false,error:'MCP 市场里的 LibTV 条目和预期不一致，没有安装。'};
const l=await c.save({id:e.id,name:e.name||'LibTV',transport:{kind:'http',url:e.transport.url},auth:{kind:'oauth',issuer:''},enabled:true,approval:e.approval||'ask',startupTimeoutMs:${LIBTV_MCP.startupMs},toolTimeoutMs:${LIBTV_MCP.toolMs}});
const r=l.find(x=>x.def.id===e.id);return r?{ok:true,...${MCP_VIEW}}:{ok:false,error:'安装后没有找到这个连接器。'}})()`,
  // 授权要等用户在浏览器里登录（最长约 5 分钟）：这里只发起，不等；页面轮询 mcpGet 看结果
  // 授权。宿主自带的 oauthLogin 是让智能体调一次连接器的工具来触发登录，但智能体进程里某次登录超时没完成后，
  // 这个连接器会被「停放」、工具都不挂出来，智能体就找不到可调的工具（转去别的工具、卡在等权限），浏览器永远不弹。
  // 所以这里：先把已经开着的登录页重新打开；没有的话，改一下连接器的启动超时（30 秒 ↔ 31 秒，无实际影响），
  // 宿主会在进行中的对话跑完后重启智能体服务，新进程连 LibTV 时自己打开授权页（同一时刻只开一个窗口）。
  // 然后只看凭据：拿到令牌就算授权成功。reopen 只重新打开登录页，立即回结果。
  mcpLogin: (p) => `${MCP_FIND}.then(async r=>{if(!r)return {ok:false,error:'请先安装 LibTV MCP。'};const id=r.def.id;
const reopen=async()=>{try{const x=await api.connectors.oauthLogin(id,{reopen:true});return {pending:!!(x&&x.pending),message:String(x&&x.message||'')}}catch(e){return {pending:false,message:String(e&&e.message||e)}}};
const w=window.__tvcLibtvMcp=window.__tvcLibtvMcp||{};
${p && p.reopen ? "const o=await reopen();return {ok:true,running:!!w.running,opened:o.pending,message:o.message}" : `const o=await reopen();
if(w.running)return {ok:true,started:false,opened:o.pending};
if(r.oauth&&r.oauth.state==='logged_in')return {ok:true,started:false,loggedIn:true};
w.running=true;w.result=null;let kicked=false;
if(!o.pending&&${p && p.fresh ? 'false' : 'true'}){try{await api.connectors.save({...r.def,startupTimeoutMs:r.def.startupTimeoutMs===${LIBTV_MCP.startupMs}?${LIBTV_MCP.startupMs + 1000}:${LIBTV_MCP.startupMs}});kicked=true}catch(e){}}
(async()=>{const until=Date.now()+${LIBTV_MCP.loginWaitMs};while(Date.now()<until){await new Promise(z=>setTimeout(z,2000));let x=null;try{x=(await api.connectors.list()||[]).find(y=>y&&y.def&&y.def.id===id)}catch(e){}
if(!x){w.result={ok:false,message:'LibTV MCP 已被移除。'};return}if(x.oauth&&x.oauth.state==='logged_in'){w.result={ok:true,message:''};return}}
w.result={ok:false,message:'没有拿到 LibTV 的授权。点了「允许」没反应的话，多半是 LibTV 网站的登录过期了：先在 liblib.tv 重新登录，再点「授权 LibTV 账号」。'}})().finally(()=>{w.running=false});
return {ok:true,started:true,opened:o.pending,restarting:kicked}`}})`,
  mcpLoginState: () => `(()=>{const w=window.__tvcLibtvMcp||{};return {running:!!w.running,result:w.result||null}})()`,
  // 连一次、列出工具（宿主连接器页「测试连接」同一个接口）
  mcpTest: () => `${MCP_FIND}.then(async r=>{if(!r)return {installed:false};r=await api.connectors.test(r.def.id);return ${MCP_VIEW}})`,
  mcpRemove: (p) => `${MCP_FIND}.then(async r=>{if(!r)return {installed:false};if(${p && p.confirmed === true ? 'false' : 'true'})return {ok:false,error:'请先确认移除。'};await api.connectors.remove(r.def.id);return {installed:false}})`,
};

/** LibTV 官方远程 MCP（totalclaw-mcp registry/servers/creative/libtv/mcp.yaml） */
// loginWaitMs：等智能体服务重启（要等进行中的对话跑完）+ 登录页最长 5 分钟
const LIBTV_MCP = { registry: 'libtv', url: 'https://mcp.liblib.tv/mcp', startupMs: 30000, toolMs: 1200000, loginWaitMs: 8 * 60000 };
// 已装的 LibTV MCP：按地址认（市场条目 id 是 mcp-libtv，用户手动加的同地址连接器也算）
const MCP_FIND = `api.connectors.list().then(l=>(l||[]).find(x=>x&&x.def&&x.def.transport&&x.def.transport.kind==='http'&&x.def.transport.url===${JSON.stringify(LIBTV_MCP.url)})||null)`;
// 只回状态，不回地址以外的配置；工具只回名字
const MCP_VIEW = `{installed:true,id:r.def.id,name:r.def.name,enabled:!!r.def.enabled,status:r.status,oauth:r.oauth&&r.oauth.state||'',approval:r.def.approval,toolTimeoutMs:r.def.toolTimeoutMs,tools:(r.tools||[]).map(x=>x.name).slice(0,200),lastError:String(r.lastError||'').slice(0,300)}`;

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
    if (method === 'mainSet' && /\s/.test(String(payload && payload.apiKey || '').trim())) throw Object.assign(new Error('API Key 里不能有空格或换行，请重新粘贴。'), { status: 400 });
    if (method === 'deepseekSetup' && /\s/.test(String(payload && payload.apiKey || '').trim())) throw Object.assign(new Error('DeepSeek API Key 里不能有空格或换行，请重新粘贴。'), { status: 400 });
    if (method === 'mediaSave' && !(payload && payload.kind && payload.provider)) throw Object.assign(new Error('缺少模型类型或服务'), { status: 400 });
    // 连接器（MCP）接口是后来加的：宿主没有就如实回「不支持」，页面提示升级 qiye-app
    const needConnectors = method.startsWith('mcp') ? `if(!api.connectors||!api.connectors.registryEntry||!api.connectors.oauthLogin)return {unsupported:true};` : '';
    const script = `(async()=>{const api=window.electronAPI;if(!api||!api.mediaModel||!api.modelsList||!api.modelsSetDefault)return {__none:true};${needConnectors}const r=await (${build(payload || {})});return JSON.parse(JSON.stringify(r===undefined?null:r))})()`;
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
