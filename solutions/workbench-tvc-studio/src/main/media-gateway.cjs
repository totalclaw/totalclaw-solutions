/**
 * qiye-app 媒体模型网关：「模型配置」页面选「qiye-app 模型」时，图片 / 视频 / 音乐 / 配音走这里。
 * 不碰宿主模块（由 index.cjs 注入），便于单测。
 *
 * 能直接调用的宿主能力（方案可用的宿主模块）：
 *   - readState：mediaModelConfig.readMediaModelState（各类模型的默认服务、是否已配置；这里只保留 id / 名称 / 是否已配置，不外传密钥掩码）
 *   - runFal：mediaFal.ipc.runFalJob（用户把自定义服务设成默认时走自定义服务，否则 fal.ai）
 *   - tts：ttsRouter.synthesize（自定义服务 → fal → 本机兜底）
 *   - ark：火山方舟的密钥、地址和模型（mediaModelConfig.directProviderConfig / readMediaModelState）。默认是豆包 Seedream（图片）
 *     或 Seedance（视频）时，方案按宿主 directMediaProviders.ts / adsShotRunner.ts 的同一套请求直连火山方舟（宿主没把那两个模块开放给方案）。
 *   - embed：素材语义搜索的在线向量，用同一份火山方舟密钥调多模态向量（doubao-embedding-vision），只回向量。
 * 其它直连型默认服务（MiniMax H3、MAGI、Mureka、OpenAI 出图）方案暂时调不到：如实告诉页面，用户可改用 LibTV 或 fal / 自定义服务。
 */
const { mkdirSync, writeFileSync, createWriteStream, statSync, unlinkSync } = require('node:fs');
const { join } = require('node:path');
const { pipeline } = require('node:stream/promises');
const { Readable } = require('node:stream');

const ARK_BASE = 'https://ark.cn-beijing.volces.com/api/v3';
// 与宿主默认一致：SEEDREAM_DEFAULT_MODEL（directMediaProviders.ts）、SEEDANCE_DEFAULT_MODEL（adsShotRunner.ts）
const SEEDREAM_MODEL = 'doubao-seedream-5-5-261028';
const SEEDANCE_MODEL = 'doubao-seedance-2-0-fast-260128';
// 素材语义搜索的在线向量：火山方舟多模态向量（文字、图片同一个向量空间）
const EMBED_MODEL = 'doubao-embedding-vision-251215';
// Seedream 尺寸：保持画幅、约 2K，总像素在三代模型都收的 [921600, 4624220] 内
const SEEDREAM_SIZE = { '16:9': '2560x1440', '9:16': '1440x2560', '1:1': '2048x2048', '4:3': '2304x1728', '3:4': '1728x2304' };
const VIDEO_DONE = new Set(['succeeded', 'success', 'completed', 'done']);
const VIDEO_FAILED = new Set(['failed', 'error', 'cancelled', 'canceled', 'expired']);
const fail = (message, status = 502) => Object.assign(new Error(message), { status });
function arkError(status, text) {
  let msg = '';
  try { const j = JSON.parse(text); msg = (j.error && (j.error.message || j.error.code)) || j.message || ''; } catch { msg = String(text || '').slice(0, 200); }
  if (status === 401 || status === 403) return fail('火山方舟密钥无效或没有开通这个模型，请到「模型配置」核对。' + (msg ? `（${msg}）` : ''), 400);
  if (status === 402 || /insufficient|余额|balance|overdue|arrear|欠费/i.test(msg)) return fail('火山方舟账户余额不足或已欠费，请到火山引擎控制台充值后重试。', 402);
  if (status === 429) return fail('火山方舟请求太频繁或额度用完，请稍后重试。', 429);
  return fail(`火山方舟返回错误（${status}）${msg ? '：' + String(msg).slice(0, 240) : ''}`, status >= 400 && status < 500 ? 400 : 502);
}
const sniffExt = (b) => (b[0] === 0x89 && b[1] === 0x50 ? 'png' : b[0] === 0xff && b[1] === 0xd8 ? 'jpg' : b.slice(8, 12).toString() === 'WEBP' ? 'webp' : 'png');

const KINDS = {
  image: { label: '图片生成', state: 'image', fal: 't2i' },
  video: { label: '视频生成', state: 'video', fal: 't2v' },
  music: { label: '音乐生成', state: 'music', fal: 'music' },
  tts: { label: '配音（语音合成）', state: 'tts', fal: 'tts' },
};

/**
 * @param {{readState?:()=>any[], runFal?:Function, tts?:Function, log?:{warn:Function},
 *   ark?:()=>({apiKey:string, baseUrl?:string, imageModel?:string, videoModel?:string}|null), outDir?:string,
 *   fetch?:Function, sleep?:(ms:number)=>Promise<void>, pollMs?:number, maxWaitMs?:number}} o
 */
function createMediaGateway(o) {
  const log = o.log || { warn() {} };
  const http = o.fetch || ((u, init) => fetch(u, init));
  const sleep = o.sleep || ((ms) => new Promise((r) => setTimeout(r, ms)));
  const arkCfg = () => { try { const c = o.ark && o.ark(); return c && String(c.apiKey || '').trim() ? c : null; } catch { return null; } };
  /** 默认服务是方案能直连的火山方舟（Seedream 出图 / Seedance 视频）并且有密钥 */
  const direct = (kind, activeId) => (o.outDir && ((kind === 'image' && activeId === 'seedream') || (kind === 'video' && activeId === 'seedance')) && arkCfg() ? activeId : '');

  function state() {
    let raw = [];
    try { raw = (o.readState && o.readState()) || []; } catch (e) { log.warn('读取 qiye-app 媒体模型配置失败', { error: e && e.message }); }
    const byKind = new Map(raw.map((k) => [k.kind, k]));
    const fal = (k) => (k?.providers || []).find((p) => p.id === 'fal');
    return Object.entries(KINDS).map(([kind, def]) => {
      const k = byKind.get(def.state);
      const providers = (k?.providers || []).map((p) => ({ id: String(p.id), label: String(p.label || p.id), configured: !!p.configured, custom: !!p.custom }));
      const active = providers.find((p) => p.id === k?.activeProvider) || null;
      const falReady = !!fal(k)?.configured;
      // 方案能调到的：默认是自定义服务（runFalJob / ttsRouter 会优先走它）或 fal；配音另有本机兜底
      let usable = false;
      let note = '';
      if (kind === 'tts') { usable = true; note = active?.configured ? '' : '没有配置配音服务时，会用本机语音兜底。'; }
      else if (direct(kind, active?.id)) usable = true;
      else if (active?.custom && active.configured) usable = !!o.runFal;
      else if (falReady && o.runFal) { usable = true; if (active && active.id !== 'fal') note = `默认的「${active.label}」暂不支持在这里直接调用，将使用已配置的 fal.ai。`; }
      else note = active ? `默认的「${active.label}」暂不支持在这里直接调用。可在「模型配置」里改用 fal.ai 或自定义服务，或改用 LibTV。` : '还没有配置，请到「模型配置」里选「自有模型」配置。';
      return {
        kind, label: def.label,
        active: active ? { id: active.id, label: active.label, configured: active.configured, model: String(k?.activeModel || '') } : null,
        configured: providers.filter((p) => p.configured).map((p) => p.label),
        usable, note,
      };
    });
  }

  /**
   * @param {{kind:'image'|'video'|'music'|'tts', prompt?:string, text?:string, ratio?:string, duration?:number, imageUrl?:string, refImageUrls?:string[], voice?:string}} req
   * @returns {Promise<{files:string[], urls:string[], model:string, audioBase64?:string, mimeType?:string}>}
   */
  async function generate(req, signal) {
    const def = KINDS[req && req.kind];
    if (!def) throw Object.assign(new Error('未知的生成类型'), { status: 400 });
    if (req.kind === 'tts') {
      if (!o.tts) throw Object.assign(new Error('当前 qiye-app 版本不支持配音'), { status: 501 });
      const text = String(req.text || '').slice(0, 5000);
      if (!text.trim()) throw Object.assign(new Error('缺少配音文字'), { status: 400 });
      const r = await o.tts({ text, lang: 'zh', ...(req.voice ? { falVoice: req.voice } : {}), timeoutMs: 120000, solutionId: 'workbench-tvc-studio', signal });
      if (!r || !r.ok || !r.audioBase64) throw Object.assign(new Error((r && r.error) || '配音失败'), { status: 502 });
      return { files: [], urls: [], model: String(r.provider || ''), audioBase64: r.audioBase64, mimeType: r.mimeType || 'audio/mpeg' };
    }
    const prompt = String(req.prompt || '').trim();
    if (!prompt) throw Object.assign(new Error('缺少提示词'), { status: 400 });
    let activeId = '';
    try { activeId = String(((o.readState && o.readState()) || []).find((k) => k.kind === def.state)?.activeProvider || ''); } catch { activeId = ''; }
    const via = direct(req.kind, activeId);
    if (via) sweep();
    if (via === 'seedream') return seedream(req, prompt, signal);
    if (via === 'seedance') return seedance(req, prompt, signal);
    if (!o.runFal) throw Object.assign(new Error('当前 qiye-app 版本不支持在方案里生成媒体'), { status: 501 });
    let capability = def.fal;
    if (req.kind === 'video' && req.imageUrl) capability = 'i2v';
    if (req.kind === 'video' && !req.imageUrl && Array.isArray(req.refImageUrls) && req.refImageUrls.length) capability = 'ref2v';
    if (req.kind === 'image' && Array.isArray(req.refImageUrls) && req.refImageUrls.length) capability = 'edit';
    const r = await o.runFal({
      capability, prompt,
      ...(req.ratio ? { aspect: req.ratio } : {}),
      ...(req.duration ? { duration: Number(req.duration) } : {}),
      ...(req.imageUrl ? { imageUrl: req.imageUrl } : {}),
      ...(capability === 'edit' ? { imageUrls: req.refImageUrls } : {}),
      ...(capability === 'ref2v' ? { refImageUrls: req.refImageUrls } : {}),
      num: 1, solutionId: 'workbench-tvc-studio',
    }, { signal });
    return { files: (r.files || []).filter(Boolean), urls: r.urls || [], model: String(r.model || '') };
  }

  /** 直连结果落在 outDir，本机服务读走（图片转成 data URL、视频收进素材库）后就没用了：清掉一天前的 */
  function sweep() {
    try {
      const { readdirSync } = require('node:fs');
      for (const n of readdirSync(o.outDir)) { const f = join(o.outDir, n); try { if (Date.now() - statSync(f).mtimeMs > 86400000) unlinkSync(f); } catch { /* 忽略 */ } }
    } catch { /* 目录还没有 */ }
  }

  /** 豆包 Seedream：POST {base}/images/generations（同步；断开也计费，所以不自动重发） */
  async function seedream(req, prompt, signal) {
    const c = arkCfg();
    const base = String(c.baseUrl || ARK_BASE).replace(/\/+$/, '').replace(/\/images\/generations$/, '');
    const model = String(c.imageModel || '').trim() || SEEDREAM_MODEL;
    const refs = (Array.isArray(req.refImageUrls) ? req.refImageUrls : []).filter((x) => typeof x === 'string' && /^(https:\/\/|data:image\/)/i.test(x)).slice(0, 10);
    const body = { model, prompt: prompt.slice(0, 4000), response_format: 'b64_json', watermark: false, ...(SEEDREAM_SIZE[req.ratio] ? { size: SEEDREAM_SIZE[req.ratio] } : {}), ...(refs.length ? { image: refs.length === 1 ? refs[0] : refs } : {}) };
    const r = await http(`${base}/images/generations`, { method: 'POST', headers: { Authorization: `Bearer ${c.apiKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal });
    const text = await r.text();
    if (!r.ok) throw arkError(r.status, text);
    let json = {};
    try { json = JSON.parse(text); } catch { throw fail('火山方舟返回的不是有效的 JSON。'); }
    const item = (Array.isArray(json.data) ? json.data : []).find((x) => x && (x.b64_json || x.url));
    if (!item) throw fail('图片生成失败：' + String((json.error && json.error.message) || (json.data && json.data[0] && json.data[0].error && json.data[0].error.message) || '没有返回图片').slice(0, 240));
    let data;
    if (item.b64_json) data = Buffer.from(item.b64_json, 'base64');
    else {
      if (!/^https:\/\//i.test(item.url)) throw fail('火山方舟返回的图片地址不安全，已拒绝下载。');
      const d = await http(item.url, { signal });
      if (!d.ok) throw fail(`图片下载失败（${d.status}）`);
      data = Buffer.from(await d.arrayBuffer());
    }
    if (!data.length) throw fail('取到的图片是空的。');
    mkdirSync(o.outDir, { recursive: true });
    const file = join(o.outDir, `seedream-${Date.now().toString(36)}.${sniffExt(data)}`);
    writeFileSync(file, data);
    return { files: [file], urls: item.url ? [item.url] : [], model };
  }

  /** 豆包 Seedance：POST {base}/contents/generations/tasks → 轮询 GET …/tasks/{id} → 下载 content.video_url */
  async function seedance(req, prompt, signal) {
    const c = arkCfg();
    const base = String(c.baseUrl || ARK_BASE).replace(/\/+$/, '');
    const model = String(c.videoModel || '').trim() || SEEDANCE_MODEL;
    const headers = { Authorization: `Bearer ${c.apiKey}`, 'Content-Type': 'application/json' };
    const content = [{ type: 'text', text: prompt.slice(0, 1500) }];
    if (typeof req.imageUrl === 'string' && /^(https:\/\/|data:image\/)/i.test(req.imageUrl)) content.push({ type: 'image_url', image_url: { url: req.imageUrl }, role: 'first_frame' });
    // fast 档服务端只收 720p；其它先要 1080p，不支持再退 720p（与宿主一致）
    const tiers = /fast/i.test(model) ? ['720p'] : ['1080p', '720p'];
    let id = '';
    for (const [i, resolution] of tiers.entries()) {
      const r = await http(`${base}/contents/generations/tasks`, { method: 'POST', headers, body: JSON.stringify({ model, content, duration: Number(req.duration) || 5, ratio: req.ratio || 'adaptive', resolution, watermark: false }), signal });
      const text = await r.text();
      if (r.ok) { try { const j = JSON.parse(text); id = String(j.id || j.task_id || j.taskId || ''); } catch { /* 下面报错 */ } if (!id) throw fail('Seedance 没有返回任务编号。'); break; }
      if (r.status === 400 && i < tiers.length - 1 && /resolution|分辨率|1080/i.test(text)) continue;
      throw arkError(r.status, text);
    }
    const deadline = Date.now() + (o.maxWaitMs || 15 * 60_000);
    let url = '', last = '';
    while (Date.now() < deadline) {
      if (signal && signal.aborted) throw fail('已取消', 499);
      const r = await http(`${base}/contents/generations/tasks/${encodeURIComponent(id)}`, { headers, signal });
      const text = await r.text();
      if (!r.ok) throw arkError(r.status, text);
      let j = {};
      try { j = JSON.parse(text); } catch { /* 当作还在跑 */ }
      const st = String(j.status || '').toLowerCase();
      last = st || last;
      if (VIDEO_DONE.has(st)) { url = String((j.content && j.content.video_url) || j.video_url || j.url || ''); if (!url) throw fail('Seedance 任务已完成，但没有返回视频地址。'); break; }
      if (VIDEO_FAILED.has(st)) throw fail('Seedance 生成失败：' + String((j.error && j.error.message) || j.status_msg || j.message || st).slice(0, 300));
      await sleep(o.pollMs || 5000);
    }
    if (!url) throw fail(`Seedance 等待超时（最后状态：${last || '未知'}）`, 504);
    if (!/^https:\/\//i.test(url)) throw fail('Seedance 返回的视频地址不安全，已拒绝下载。');
    mkdirSync(o.outDir, { recursive: true });
    const file = join(o.outDir, `seedance-${id.replace(/[^\w-]/g, '').slice(0, 48) || Date.now()}.mp4`);
    const d = await http(url, { signal });
    if (!d.ok || !d.body) throw fail(`视频下载失败（${d.status}）`);
    try { await pipeline(Readable.fromWeb(d.body), createWriteStream(file)); } catch (e) { try { unlinkSync(file); } catch { /* 忽略 */ } throw fail('视频下载中断：' + String(e && e.message || e).slice(0, 200)); }
    if (!statSync(file).size) throw fail('下载到的视频是空文件。');
    return { files: [file], urls: [url], model };
  }

  /**
   * 多模态向量：POST {base}/embeddings/multimodal。一次请求里的多条 input 会融合成一个向量，所以每条文字 / 图片单独请求（最多 4 路并发）。
   * @param {{texts?:string[], images?:string[], model?:string, probe?:boolean}} req  images 是 data URL
   * @returns {Promise<{model:string, dim:number, vectors:number[][]}|{ready:boolean, model:string, message?:string}>}
   */
  async function embed(req, signal) {
    const c = arkCfg();
    const model = String((req && req.model) || '').trim().slice(0, 120) || EMBED_MODEL;
    if (req && req.probe) return c ? { ready: true, model } : { ready: false, model, message: '还没有火山方舟密钥：请到「模型配置 → 特殊模型 → 中文图文向量 → 在线配置」填写。' };
    if (!c) throw fail('还没有火山方舟密钥：请到「模型配置 → 特殊模型 → 中文图文向量 → 在线配置」填写。', 400);
    const base = String(c.baseUrl || ARK_BASE).replace(/\/+$/, '').replace(/\/(images|embeddings)\/[\w/]*$/, '');
    const inputs = [
      ...(Array.isArray(req.texts) ? req.texts : []).map((t) => String(t || '').slice(0, 2000)).filter(Boolean).map((text) => ({ type: 'text', text })),
      ...(Array.isArray(req.images) ? req.images : []).filter((u) => typeof u === 'string' && /^(https:\/\/|data:image\/)/i.test(u)).map((url) => ({ type: 'image_url', image_url: { url } })),
    ];
    if (!inputs.length) throw fail('没有要向量化的文字或图片。', 400);
    if (inputs.length > 16) throw fail('一次最多 16 条。', 400);
    const one = async (item) => {
      const r = await http(`${base}/embeddings/multimodal`, { method: 'POST', headers: { Authorization: `Bearer ${c.apiKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model, input: [item], encoding_format: 'float' }), signal });
      const text = await r.text();
      if (!r.ok) throw arkError(r.status, text);
      let j = {};
      try { j = JSON.parse(text); } catch { throw fail('火山方舟返回的不是有效的 JSON。'); }
      // 文档里 data 写作列表，示例返回的是单个对象：两种都认
      const d = Array.isArray(j.data) ? j.data[0] : j.data;
      const v = d && d.embedding;
      if (!Array.isArray(v) || !v.length || !v.every(Number.isFinite)) throw fail('火山方舟没有返回向量。');
      return v;
    };
    const vectors = new Array(inputs.length);
    let next = 0;
    await Promise.all(Array.from({ length: Math.min(4, inputs.length) }, async () => { while (next < inputs.length) { const i = next++; vectors[i] = await one(inputs[i]); } }));
    return { model, dim: vectors[0].length, vectors };
  }

  return { state, generate, embed };
}

module.exports = { createMediaGateway, KINDS, EMBED_MODEL };
