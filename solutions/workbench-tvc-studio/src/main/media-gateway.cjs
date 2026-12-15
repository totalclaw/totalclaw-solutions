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
// 配音 / 配乐（「AI 文字成片」第 04 步选自有模型时）：豆包 Seed Audio 1.5，同步接口 POST /contents/generations
const SEED_AUDIO_MODEL = 'doubao-seed-audio-1-5-261128';
// 素材语义搜索的在线向量：火山方舟多模态向量（文字、图片同一个向量空间）
const EMBED_MODEL = 'doubao-embedding-vision-251215';
// Seedream 尺寸：保持画幅、约 2K，总像素在三代模型都收的 [921600, 4624220] 内
const SEEDREAM_SIZE = { '16:9': '2560x1440', '9:16': '1440x2560', '1:1': '2048x2048', '4:3': '2304x1728', '3:4': '1728x2304', '21:9': '2688x1152' };
/**
 * 配音失败时说清楚原因和怎么办（不只转述 fal 的英文报错）：
 * - 设置里的默认语音服务不是 fal，宿主却走了 fal：旧版客户端不认 preferDefault，请升级；
 * - 走的就是 fal、而 fal 账号被锁 / 密钥无效（401 / 403）：到「语音合成」换一个配好的服务设为默认。
 */
function ttsFailureMessage(r, ttsState) {
  const raw = String((r && r.error) || '配音失败');
  const short = raw.replace(/\s+/g, ' ').slice(0, 160);
  const viaFal = (r && r.provider === 'fal') || /fal\.run|fal HTTP|FAL_/i.test(raw);
  if (!viaFal) return raw;
  const active = String((ttsState && ttsState.activeProvider) || '');
  const pv = ((ttsState && ttsState.providers) || []).find((p) => p && p.id === active);
  if (active && active !== 'fal') {
    return `客户端版本较旧：配音没有用「模型配置 → 语音合成」里设的默认服务（${String((pv && pv.label) || active)}），而是走了内置 fal 通道并失败了（${short}）。请把企业助手升级到最新版。`;
  }
  if (/\b(401|403)\b|locked|FAL_AUTH|Unauthorized|Forbidden/i.test(raw)) {
    return `内置 fal 配音通道不可用（账号被锁定或密钥失效：${short}）。请在「模型配置 → 自有模型 → 语音合成」选一个配好的服务（如火山引擎 TTS）并设为默认。`;
  }
  return raw;
}
const IMAGE_REF = /^(https:\/\/|data:image\/)/i;
/**
 * Seedance 的图片输入：首帧（imageUrl）、首帧 + 尾帧（再加 endImageUrl），或参考图（refImageUrls，没有首帧时，最多 4 张）。
 * 首尾帧和参考图不能混用（方舟会拒），有首帧时忽略参考图。
 */
function seedanceImages(req) {
  const ok = (x) => typeof x === 'string' && IMAGE_REF.test(x);
  if (ok(req.imageUrl)) {
    return [{ type: 'image_url', image_url: { url: req.imageUrl }, role: 'first_frame' },
      ...(ok(req.endImageUrl) ? [{ type: 'image_url', image_url: { url: req.endImageUrl }, role: 'last_frame' }] : [])];
  }
  return (Array.isArray(req.refImageUrls) ? req.refImageUrls : []).filter(ok).slice(0, 4)
    .map((url) => ({ type: 'image_url', image_url: { url }, role: 'reference_image' }));
}
const VIDEO_DONE = new Set(['succeeded', 'success', 'completed', 'done']);
const VIDEO_FAILED = new Set(['failed', 'error', 'cancelled', 'canceled', 'expired']);
const fail = (message, status = 502) => Object.assign(new Error(message), { status });
// 方舟账号没开通某个模型时回 404 ModelNotOpen（"has not activated the model"）；型号在这个账号下不存在回 404 InvalidEndpointOrModel.NotFound
// 两种 404 分开说：没开通（去控制台开通）和型号不存在（型号写错 / 这个地域没有）。换下一个版本时两种都换
const modelNotActivated = (status, text) => status === 404 && /ModelNotOpen|not activated/i.test(String(text || ''));
const modelMissing = (status, text) => status === 404 && /InvalidEndpointOrModel|does not exist|NotFound/i.test(String(text || ''));
const modelNotOpen = (status, text) => modelNotActivated(status, text) || modelMissing(status, text);
// 没开通的图片模型依次换下一个版本（404 不出图、不计费）；用户在模型配置里指定了型号就只用那个
const SEEDREAM_FALLBACKS = [SEEDREAM_MODEL, 'doubao-seedream-5-0-260128', 'doubao-seedream-4-5-251128', 'doubao-seedream-4-0-250828'];
const ARK_OPEN_HINT = '请到火山方舟控制台 → 开通管理（console.volcengine.com/ark → 开通管理）开通后再点「重绘」；开通不收费，按生成用量计费。';
// 火山方舟国际版 BytePlus ModelArk（海外账号）：接口与国内方舟同一套，根地址、Key、型号名不同
// （docs.byteplus.com：Seedance 2.0 = dreamina-seedance-2-0-*，Seedream = dola-seedream-*，多模态向量 = skylark-embedding-vision-*，2026-12-14 查）。
// Seed Audio 1.5 在 BytePlus 上也有，但型号 ID 没核实到：不猜，要用户在设置里填（BYTEPLUS_AUDIO_MODEL）。
const BYTEPLUS_BASE = 'https://ark.ap-southeast.bytepluses.com/api/v3';
const PLATFORMS = {
  volcengine: {
    id: 'volcengine', name: '火山方舟', base: ARK_BASE, seedream: SEEDREAM_FALLBACKS, seedance: SEEDANCE_MODEL, audio: SEED_AUDIO_MODEL, embed: EMBED_MODEL,
    openHint: ARK_OPEN_HINT, billing: '火山引擎控制台', imageIds: ['seedream'], videoIds: ['seedance'],
  },
  byteplus: {
    id: 'byteplus', name: 'BytePlus（火山方舟国际版）', base: BYTEPLUS_BASE,
    seedream: ['dola-seedream-5-5-261028', 'dola-seedream-5-0-pro-260628', 'dola-seedream-5-0-flash-260915'],
    seedance: 'dreamina-seedance-2-0-fast-260128', audio: '', embed: 'skylark-embedding-vision-251215',
    openHint: '请到 BytePlus ModelArk 控制台 → 开通管理（ai.byteplus.com/ark → Activation management）开通后再点「重绘」；开通不收费，按生成用量计费。',
    billing: 'BytePlus 控制台', imageIds: ['byteplus-seedream'], videoIds: ['byteplus-seedance'],
  },
};
/** 这份密钥属于哪个平台（index.cjs 的 ark() 标了 platform；旧版不标 = 国内火山方舟） */
const platformOf = (c) => PLATFORMS[c && c.platform === 'byteplus' ? 'byteplus' : 'volcengine'];
/**
 * 内容审核拦截（方舟 / BytePlus 的 *SensitiveContentDetected 一类错误码，或上游说明里带 sensitive / 敏感 / 违规）：
 * 不当报错，只提示用户哪里含敏感内容、怎么改；上游原文（英文、Request id）一律不外传。不是审核拦截返回空串。
 */
const BLOCKED = /Sensitive|敏感|违规|审核不通过|未通过审核|content.?polic|policy.?violation|moderation|nsfw|risk.?control/i;
function moderationMessage(code, msg) {
  const s = `${code || ''} ${msg || ''}`;
  if (!BLOCKED.test(s)) return '';
  if (/InputImage|input image|reference image|参考图/i.test(s)) return '参考图含有敏感内容，请换一张图再生成。';
  if (/Output|generated|生成结果/i.test(s)) return '生成的内容含有敏感信息，请修改提示词后再生成。';
  if (/InputText|input text|prompt|提示词/i.test(s)) return '提示词含有敏感词，请修改后再生成。';
  return '提示词或参考图含有敏感内容，请修改后再生成。';
}
const blockedError = (message) => Object.assign(fail(message, 400), { code: 'CONTENT_BLOCKED' });
function arkError(status, text, what = '', P = PLATFORMS.volcengine) {
  let msg = '', code = '';
  try { const j = JSON.parse(text); msg = (j.error && (j.error.message || j.error.code)) || j.message || ''; code = (j.error && j.error.code) || j.code || ''; } catch { msg = String(text || '').slice(0, 200); }
  const blocked = status >= 400 && status < 500 && moderationMessage(code, msg);
  if (blocked) return blockedError(blocked);
  if (modelNotActivated(status, text)) return fail(`你的${P.name}账号还没有开通${what || '这个模型'}。${P.openHint}`, 400);
  if (modelMissing(status, text)) return fail(`${P.name}找不到${what || '这个模型'}：型号可能写错了，或当前地域没有这个模型。请到「模型配置」核对型号。`, 400);
  if (status === 401 || status === 403) return fail(`${P.name}密钥无效或没有开通这个模型，请到「模型配置」核对。` + (msg ? `（${msg}）` : ''), 400);
  if (status === 402 || /insufficient|余额|balance|overdue|arrear|欠费/i.test(msg)) return fail(`${P.name}账户余额不足或已欠费，请到${P.billing}充值后重试。`, 402);
  if (status === 429) return fail(`${P.name}请求太频繁或额度用完，请稍后重试。`, 429);
  return fail(`${P.name}返回错误（${status}）${msg ? '：' + String(msg).slice(0, 240) : ''}`, status >= 400 && status < 500 ? 400 : 502);
}
const sniffExt = (b) => (b[0] === 0x89 && b[1] === 0x50 ? 'png' : b[0] === 0xff && b[1] === 0xd8 ? 'jpg' : b.slice(8, 12).toString() === 'WEBP' ? 'webp' : 'png');

const KINDS = {
  image: { label: '图片生成', state: 'image', fal: 't2i' },
  video: { label: '视频生成', state: 'video', fal: 't2v' },
  music: { label: '音乐生成', state: 'music', fal: 'music' },
  tts: { label: '配音（语音合成）', state: 'tts', fal: 'tts' },
};

/**
 * @param {{readState?:()=>any[], runFal?:Function, tts?:Function, log?:{warn:Function}, readyDirect?:(kind:string)=>string|null,
 *   ark?:()=>({apiKey:string, baseUrl?:string, imageModel?:string, videoModel?:string}|null), outDir?:string,
 *   fetch?:Function, sleep?:(ms:number)=>Promise<void>, pollMs?:number, maxWaitMs?:number}} o
 */
function createMediaGateway(o) {
  const log = o.log || { warn() {} };
  const http = o.fetch || ((u, init) => fetch(u, init));
  const sleep = o.sleep || ((ms) => new Promise((r) => setTimeout(r, ms)));
  let openSeedream = '';   // 这个账号已开通、上次出图成功的 Seedream 版本
  const arkCfg = () => { try { const c = o.ark && o.ark(); return c && String(c.apiKey || '').trim() ? c : null; } catch { return null; } };
  /** 默认服务是方案能直连的火山方舟（Seedream 出图 / Seedance 视频）并且有密钥 */
  const direct = (kind, activeId) => {
    const c = o.outDir && arkCfg();
    if (!c) return '';
    const P = platformOf(c);
    if (kind === 'image' && P.imageIds.includes(activeId)) return 'seedream';
    if (kind === 'video' && P.videoIds.includes(activeId)) return 'seedance';
    return '';
  };

  const readyDirectOf = (kind) => { try { return (o.readyDirect && o.readyDirect(kind)) || null; } catch { return null; } };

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
      // 宿主直连的服务（Seedream / OpenAI 出图、MiniMax H3 / MAGI-2 视频、豆包 Seed Audio 等配乐）设成默认并填了 Key：宿主按它生成
      else if (o.runFal && active && readyDirectOf(kind) === active.id) usable = true;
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
   * @param {{kind:'image'|'video'|'music'|'tts', prompt?:string, text?:string, ratio?:string, duration?:number, imageUrl?:string, endImageUrl?:string, refImageUrls?:string[], voice?:string}} req
   * @returns {Promise<{files:string[], urls:string[], model:string, audioBase64?:string, mimeType?:string}>}
   */
  /** 所有通道（自有模型、fal、自定义服务）被内容审核拦下时都只回提示，不回上游原文 */
  async function generate(req, signal) {
    try { return await generateRaw(req, signal); } catch (err) {
      const blocked = err && err.code !== 'CONTENT_BLOCKED' && !(err.status >= 500 && /^当前 qiye-app/.test(err.message || '')) && moderationMessage(err.code, err.message);
      throw blocked ? blockedError(blocked) : err;
    }
  }
  async function generateRaw(req, signal) {
    const def = KINDS[req && req.kind];
    if (!def) throw Object.assign(new Error('未知的生成类型'), { status: 400 });
    if (req.kind === 'tts') {
      if (!o.tts) throw Object.assign(new Error('当前 qiye-app 版本不支持配音'), { status: 501 });
      const text = String(req.text || '').slice(0, 5000);
      if (!text.trim()) throw Object.assign(new Error('缺少配音文字'), { status: 400 });
      // preferDefault：按「模型配置 → 语音合成」选的默认服务（火山 / ElevenLabs…）来，不先试 fal（旧宿主忽略这个字段）
      const r = await o.tts({ text, lang: 'zh', ...(req.voice ? { falVoice: req.voice } : {}), timeoutMs: 120000, solutionId: 'workbench-tvc-studio', preferDefault: true, signal });
      if (!r || !r.ok || !r.audioBase64) {
        let st = null;
        try { st = ((o.readState && o.readState()) || []).find((k) => k.kind === 'tts') || null; } catch { st = null; }
        throw Object.assign(new Error(ttsFailureMessage(r, st)), { status: 502 });
      }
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
      ...(req.imageUrl && req.endImageUrl ? { endImageUrl: req.endImageUrl } : {}),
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
    const P = platformOf(c);
    const base = String(c.baseUrl || P.base).replace(/\/+$/, '').replace(/\/images\/generations$/, '');
    const chosen = String(c.imageModel || '').trim();
    const refs = (Array.isArray(req.refImageUrls) ? req.refImageUrls : []).filter((x) => typeof x === 'string' && /^(https:\/\/|data:image\/)/i.test(x)).slice(0, 10);
    const body = { prompt: prompt.slice(0, 4000), response_format: 'b64_json', watermark: false, ...(SEEDREAM_SIZE[req.ratio] ? { size: SEEDREAM_SIZE[req.ratio] } : {}), ...(refs.length ? { image: refs.length === 1 ? refs[0] : refs } : {}) };
    // 没指定型号：先用上次这个账号能用的版本，再按 SEEDREAM_FALLBACKS 依次换（账号没开通默认版本、或刚开通还没生效时都会 404；404 不出图不计费）
    const candidates = chosen ? [chosen] : [...new Set([P.seedream.includes(openSeedream) ? openSeedream : '', ...P.seedream].filter(Boolean))];
    let r, text = '', model = candidates[0];
    for (const m of candidates) {
      model = m;
      r = await http(`${base}/images/generations`, { method: 'POST', headers: { Authorization: `Bearer ${c.apiKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, model: m }), signal });
      text = await r.text();
      if (r.ok || !modelNotOpen(r.status, text)) break;
      if (o.log && o.log.warn) o.log.warn(`${P.name}账号未开通这个图片模型，换下一个版本`, { model: m });
    }
    if (!r.ok) throw arkError(r.status, text, chosen ? `模型配置里指定的图片模型（${chosen}）` : `任何一个版本的图片生成模型（${P.seedream.join(' / ')}）`, P);
    if (!chosen) openSeedream = model;
    let json = {};
    try { json = JSON.parse(text); } catch { throw fail(`${P.name}返回的不是有效的 JSON。`); }
    const item = (Array.isArray(json.data) ? json.data : []).find((x) => x && (x.b64_json || x.url));
    if (!item) {
      const er = json.error || (json.data && json.data[0] && json.data[0].error) || {};
      const blocked = moderationMessage(er.code, er.message);
      throw blocked ? blockedError(blocked) : fail('图片生成失败：' + String(er.message || '没有返回图片').slice(0, 240));
    }
    let data;
    if (item.b64_json) data = Buffer.from(item.b64_json, 'base64');
    else {
      if (!/^https:\/\//i.test(item.url)) throw fail(`${P.name}返回的图片地址不安全，已拒绝下载。`);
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
    const base = String(c.baseUrl || platformOf(c).base).replace(/\/+$/, '');
    const model = String(c.videoModel || '').trim() || platformOf(c).seedance;
    const headers = { Authorization: `Bearer ${c.apiKey}`, 'Content-Type': 'application/json' };
    const content = [{ type: 'text', text: prompt.slice(0, 1500) }];
    content.push(...seedanceImages(req));
    // fast 档服务端只收 720p；其它先要 1080p，不支持再退 720p（与宿主一致）
    const tiers = seedanceSpec(model).tiers;
    let id = '';
    for (const [i, resolution] of tiers.entries()) {
      const r = await http(`${base}/contents/generations/tasks`, { method: 'POST', headers, body: JSON.stringify({ model, content, duration: Number(req.duration) || 5, ratio: req.ratio || 'adaptive', resolution, watermark: false }), signal });
      const text = await r.text();
      if (r.ok) { try { const j = JSON.parse(text); id = String(j.id || j.task_id || j.taskId || ''); } catch { /* 下面报错 */ } if (!id) throw fail('Seedance 没有返回任务编号。'); break; }
      if (r.status === 400 && i < tiers.length - 1 && /resolution|分辨率|1080/i.test(text)) continue;
      throw arkError(r.status, text, '', platformOf(c));
    }
    const deadline = Date.now() + (o.maxWaitMs || 15 * 60_000);
    let url = '', last = '';
    while (Date.now() < deadline) {
      if (signal && signal.aborted) {
        // 停止生成：还在排队的任务取消掉（不扣费）；已经在生成的方舟不让取消，只是不再等它
        http(`${base}/contents/generations/tasks/${encodeURIComponent(id)}`, { method: 'DELETE', headers }).catch(() => {});
        throw fail('已取消', 499);
      }
      const r = await http(`${base}/contents/generations/tasks/${encodeURIComponent(id)}`, { headers, signal });
      const text = await r.text();
      if (!r.ok) throw arkError(r.status, text, '', platformOf(c));
      let j = {};
      try { j = JSON.parse(text); } catch { /* 当作还在跑 */ }
      const st = String(j.status || '').toLowerCase();
      last = st || last;
      if (VIDEO_DONE.has(st)) { url = String((j.content && j.content.video_url) || j.video_url || j.url || ''); if (!url) throw fail('Seedance 任务已完成，但没有返回视频地址。'); break; }
      if (VIDEO_FAILED.has(st)) {
        const why = String((j.error && j.error.message) || j.status_msg || j.message || st);
        const blocked = moderationMessage(j.error && j.error.code, why);
        throw blocked ? blockedError(blocked) : fail('Seedance 生成失败：' + why.slice(0, 300));
      }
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
    const P = platformOf(c);
    // 页面默认发国内方舟的型号；密钥是另一个平台的就换成那边对应的默认型号（用户自己填的其它型号照用）
    let model = String((req && req.model) || '').trim().slice(0, 120) || P.embed;
    if (Object.values(PLATFORMS).some((x) => x.embed === model)) model = P.embed;
    if (req && req.probe) return c ? { ready: true, model } : { ready: false, model, message: '还没有火山方舟密钥：请到「模型配置 → 特殊模型 → 中文图文向量 → 在线配置」填写。' };
    if (!c) throw fail('还没有火山方舟密钥：请到「模型配置 → 特殊模型 → 中文图文向量 → 在线配置」填写。', 400);
    const base = String(c.baseUrl || platformOf(c).base).replace(/\/+$/, '').replace(/\/(images|embeddings)\/[\w/]*$/, '');
    const inputs = [
      ...(Array.isArray(req.texts) ? req.texts : []).map((t) => String(t || '').slice(0, 2000)).filter(Boolean).map((text) => ({ type: 'text', text })),
      ...(Array.isArray(req.images) ? req.images : []).filter((u) => typeof u === 'string' && /^(https:\/\/|data:image\/)/i.test(u)).map((url) => ({ type: 'image_url', image_url: { url } })),
    ];
    if (!inputs.length) throw fail('没有要向量化的文字或图片。', 400);
    if (inputs.length > 16) throw fail('一次最多 16 条。', 400);
    const one = async (item) => {
      const r = await http(`${base}/embeddings/multimodal`, { method: 'POST', headers: { Authorization: `Bearer ${c.apiKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model, input: [item], encoding_format: 'float' }), signal });
      const text = await r.text();
      if (!r.ok) throw arkError(r.status, text, '', platformOf(c));
      let j = {};
      try { j = JSON.parse(text); } catch { throw fail(`${platformOf(c).name}返回的不是有效的 JSON。`); }
      // 文档里 data 写作列表，示例返回的是单个对象：两种都认
      const d = Array.isArray(j.data) ? j.data[0] : j.data;
      const v = d && d.embedding;
      if (!Array.isArray(v) || !v.length || !v.every(Number.isFinite)) throw fail(`${platformOf(c).name}没有返回向量。`);
      return v;
    };
    const vectors = new Array(inputs.length);
    let next = 0;
    await Promise.all(Array.from({ length: Math.min(4, inputs.length) }, async () => { while (next < inputs.length) { const i = next++; vectors[i] = await one(inputs[i]); } }));
    return { model, dim: vectors[0].length, vectors };
  }

  // ── 「AI 文字成片」主流程选了自有模型：资产图 / 分镜图走 Seedream（同步出图），镜头视频走 Seedance ──
  // 视频的建任务和查状态分成两个请求，本机服务不会为一条视频占着连接等几分钟。密钥只在这里用，不回给页面。

  /** 主流程能不能用自有模型、用哪两个模型（给本机服务做校验和页面说明；不含密钥） */
  function arkInfo() {
    const c = arkCfg();
    const P = platformOf(c);
    const videoModel = String((c && c.videoModel) || '').trim() || P.seedance;
    const spec = seedanceSpec(videoModel);
    return {
      ready: !!(c && o.outDir),
      imageModel: String((c && c.imageModel) || '').trim() || P.seedream[0], platform: P.id, platformName: P.name,
      videoModel, resolution: spec.tiers[0], maxVideoRefs: spec.maxRefs, maxImageRefs: 10, minDuration: 4, maxDuration: 15,
      audioModel: String((c && c.audioModel) || '').trim() || P.audio, maxAudioSeconds: 360,
    };
  }
  const notReady = () => fail(ARK_NOT_READY, 403);

  /** 参考图：只收 data:image / https，单张 < 30 MB（火山方舟上限），总量 < 60 MB（请求体上限 64 MB） */
  function checkImages(list, max, what) {
    if (!Array.isArray(list)) throw fail('参考图列表无效。', 400);
    if (list.length > max) throw fail(`${what}最多 ${max} 张参考图，本次有 ${list.length} 张。`, 400);
    let total = 0;
    for (const [i, url] of list.entries()) {
      if (typeof url !== 'string' || !/^(https:\/\/|data:image\/(png|jpe?g|webp|bmp|tiff|gif|heic|heif);base64,)/i.test(url)) throw fail(`第 ${i + 1} 张参考图不是有效的图片。`, 400);
      const bytes = url.startsWith('data:') ? Math.ceil((url.length - url.indexOf(',') - 1) * 3 / 4) : 0;
      if (bytes >= 30 * 1024 * 1024) throw fail(`第 ${i + 1} 张参考图超过 30 MB，请换小一点的图。`, 400);
      total += bytes;
    }
    if (total > 60 * 1024 * 1024) throw fail('参考图合计超过 60 MB，请减少或压缩参考图。', 413);
    return list;
  }

  /**
   * Seedream 出一张图（同步，断开也计费，所以不自动重发）。
   * @param {{prompt:string, ratio?:string, images?:string[]}} req  images 的顺序就是提示词里的 图1、图2…
   * @returns {Promise<{file:string, model:string}>}
   */
  async function arkImage(req, signal) {
    if (!arkCfg() || !o.outDir) throw notReady();
    const prompt = String((req && req.prompt) || '').trim();
    if (!prompt) throw fail('缺少图片提示词。', 400);
    if (prompt.length > 4000) throw fail(`图片提示词最多 4000 字，本次 ${prompt.length} 字，请精简资产描述。`, 400);
    if (req.ratio && !SEEDREAM_SIZE[req.ratio]) throw fail('图片模型不支持这个画面比例。', 400);
    const images = checkImages(req.images || [], 10, '图片模型（Seedream）');
    sweep();
    const r = await seedream({ ratio: req.ratio || '16:9', refImageUrls: images }, prompt, signal);
    return { file: r.files[0], model: r.model };
  }

  /**
   * Seedance 建一条视频任务（只建任务，马上返回任务编号；调用方先存好本地回执再调，回执里记下编号后不再重复建）。
   * @param {{prompt:string, ratio:string, duration:number, images?:string[]}} req  images 全部按 reference_image 传，顺序就是提示词里的 图1、图2…
   * @returns {Promise<{remoteTaskId:string, model:string, resolution:string}>}
   */
  async function arkVideoCreate(req, signal) {
    const c = arkCfg();
    if (!c || !o.outDir) throw notReady();
    const info = arkInfo();
    const prompt = String((req && req.prompt) || '').trim();
    if (!prompt) throw fail('缺少分镜提示词。', 400);
    if (prompt.length > 15000) throw fail('分镜提示词过长（超过 15000 字），请精简本镜描述。', 400);
    if (!VIDEO_RATIOS.has(req.ratio)) throw fail('视频模型不支持这个画面比例。', 400);
    const duration = Number(req.duration);
    if (!Number.isInteger(duration) || duration < info.minDuration || duration > info.maxDuration) throw fail(`自有视频模型每镜 ${info.minDuration}–${info.maxDuration} 秒，本镜 ${req.duration} 秒。超过 15 秒请在分镜里把这一镜拆成两镜。`, 400);
    const images = checkImages(req.images || [], info.maxVideoRefs, `视频模型（${info.videoModel}）每镜`);
    const base = String(c.baseUrl || platformOf(c).base).replace(/\/+$/, '').replace(/\/(images|contents)\/[\w/]*$/, '');
    const model = info.videoModel;
    // 首帧 / 尾帧 / 参考图三种模式互斥：主流程只用参考图模式
    const content = [{ type: 'text', text: prompt }, ...images.map((url) => ({ type: 'image_url', image_url: { url }, role: 'reference_image' }))];
    const tiers = seedanceSpec(model).tiers;
    for (const [i, resolution] of tiers.entries()) {
      const r = await http(`${base}/contents/generations/tasks`, { method: 'POST', headers: { Authorization: `Bearer ${c.apiKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model, content, ratio: req.ratio, duration, resolution, generate_audio: true, watermark: false }), signal });
      const text = await r.text();
      if (r.ok) {
        let id = '';
        try { const j = JSON.parse(text); id = String(j.id || j.task_id || j.taskId || ''); } catch { /* 下面报错 */ }
        if (!REMOTE_ID.test(id)) throw fail(`Seedance 没有返回任务编号，请到${platformOf(c).name}控制台核对是否已建任务。`, 502);
        return { remoteTaskId: id, model, resolution };
      }
      if (r.status === 400 && i < tiers.length - 1 && /resolution|分辨率|1080/i.test(text)) continue;
      throw seedanceError(r.status, text, platformOf(c));
    }
    throw fail('Seedance 没有接受任何分辨率。', 502);
  }

  /** 同一条视频同时只下载一次（页面和本机服务可能同时查） */
  const downloading = new Map();
  /**
   * 查 Seedance 任务；成功就马上把视频下载到 outDir（视频地址只保留 24 小时），回本地文件路径。
   * @param {{remoteTaskId:string}} req
   * @returns {Promise<{status:'running'|'done'|'failed', state?:string, file?:string, reason?:string}>}
   */
  async function arkVideoStatus(req, signal) {
    const c = arkCfg();
    if (!c || !o.outDir) throw notReady();
    const id = String((req && req.remoteTaskId) || '');
    if (!REMOTE_ID.test(id)) throw fail('视频任务编号无效。', 400);
    const file = join(o.outDir, `seedance-${id.replace(/[^\w-]/g, '').slice(0, 64)}.mp4`);
    try { if (statSync(file).size > 0) return { status: 'done', file }; } catch { /* 还没下载 */ }
    const base = String(c.baseUrl || platformOf(c).base).replace(/\/+$/, '').replace(/\/(images|contents)\/[\w/]*$/, '');
    const r = await http(`${base}/contents/generations/tasks/${encodeURIComponent(id)}`, { headers: { Authorization: `Bearer ${c.apiKey}` }, signal });
    const text = await r.text();
    if (r.status === 404) return { status: 'failed', reason: `${platformOf(c).name}找不到这条视频任务（可能已过期），请重新生成这一镜。` };
    if (!r.ok) throw arkError(r.status, text, '', platformOf(c));
    let j = {};
    try { j = JSON.parse(text); } catch { return { status: 'running', state: 'unknown' }; }
    const st = String(j.status || '').toLowerCase();
    if (VIDEO_FAILED.has(st)) {
      const why = String((j.error && (j.error.message || j.error.code)) || j.status_msg || j.message || st);
      const blocked = moderationMessage(j.error && j.error.code, why);
      return { status: 'failed', reason: blocked || seedanceReason(why, st), ...(blocked ? { code: 'CONTENT_BLOCKED' } : {}) };
    }
    if (!VIDEO_DONE.has(st)) return { status: 'running', state: st || 'queued' };
    const url = String((j.content && j.content.video_url) || j.video_url || '');
    if (!/^https:\/\//i.test(url)) return { status: 'failed', reason: 'Seedance 任务已完成，但没有返回可下载的视频地址。' };
    if (!downloading.has(id)) {
      const job = (async () => {
        mkdirSync(o.outDir, { recursive: true });
        const part = `${file}.part`;
        const d = await http(url, { signal: AbortSignal.timeout(10 * 60_000) });
        if (!d.ok || !d.body) throw fail(`视频下载失败（${d.status}），稍后再查一次。`, 502);
        try { await pipeline(Readable.fromWeb(d.body), createWriteStream(part)); } catch (e) { try { unlinkSync(part); } catch { /* 忽略 */ } throw fail('视频下载中断，稍后再查一次：' + String(e && e.message || e).slice(0, 200), 502); }
        if (!statSync(part).size) { try { unlinkSync(part); } catch { /* 忽略 */ } throw fail('下载到的视频是空文件，稍后再查一次。', 502); }
        require('node:fs').renameSync(part, file);
      })().finally(() => downloading.delete(id));
      downloading.set(id, job);
    }
    await downloading.get(id);
    return { status: 'done', file };
  }

  /**
   * Seed Audio 1.5 出一条配音 / 配乐（同步；断开也计费，所以不自动重发）。音频地址只保留 24 小时，拿到就下载到本机。
   * 没有时长、纯音乐参数：时长和「无人声、无歌词」都写在提示词里（与 LibTV Seed Audio 1.0 同一套提示词）。
   * @param {{prompt:string, references?:string[], loudness?:number}} req  references：参考音色（data:audio/wav|mp3 或 https，≤6 段，每段 ≤15 MB）
   * @returns {Promise<{file:string, model:string, durationMs?:number}>}
   */
  async function arkAudio(req, signal) {
    const c = arkCfg();
    if (!c || !o.outDir) throw notReady();
    const prompt = String((req && req.prompt) || '').trim();
    if (!prompt) throw fail('缺少配音或配乐的描述。', 400);
    // 接口超过 10000 字会悄悄截掉后面的内容：这里直接报错
    if (prompt.length > 10000) throw fail(`配音 / 配乐的文案和描述合计最多 10000 字，本次 ${prompt.length} 字，请精简。`, 400);
    const refs = Array.isArray(req.references) ? req.references : [];
    if (refs.length > 6) throw fail('参考音色最多 6 段。', 400);
    for (const [i, url] of refs.entries()) {
      if (typeof url !== 'string' || !/^(https:\/\/|data:audio\/(wav|x-wav|wave|mp3|mpeg);base64,)/i.test(url)) throw fail(`第 ${i + 1} 段参考音色不是 wav / mp3。`, 400);
      if (url.startsWith('data:') && Math.ceil((url.length - url.indexOf(',') - 1) * 3 / 4) > 15 * 1024 * 1024) throw fail(`第 ${i + 1} 段参考音色超过 15 MB。`, 400);
    }
    const loudness = Math.max(-50, Math.min(100, Math.round(Number(req.loudness ?? 30)) || 0));
    const model = arkInfo().audioModel;
    // BytePlus 上 Seed Audio 的型号 ID 没核实到，不猜：没填就说清楚去哪填
    if (!model) throw fail(`${platformOf(c).name}的配音配乐模型（Seed Audio）还没有设置型号：在 ModelArk 控制台「开通管理」开通 Seed Audio 后，把型号 ID 写进环境变量 BYTEPLUS_AUDIO_MODEL；或者这一步改用 LibTV。`, 400);
    const base = String(c.baseUrl || platformOf(c).base).replace(/\/+$/, '').replace(/\/(images|contents|embeddings)\/[\w/]*$/, '');
    const body = {
      model, output_format: 'wav', watermark: false, audio_config: { sample_rate: 44100, loudness_rate: loudness },
      content: [{ type: 'text', text: prompt }, ...refs.map((url) => ({ type: 'audio_url', audio_url: { url }, role: 'reference_audio' }))],
    };
    const r = await http(`${base}/contents/generations`, { method: 'POST', headers: { Authorization: `Bearer ${c.apiKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal });
    const text = await r.text();
    if (!r.ok) throw seedAudioError(r.status, text, platformOf(c));
    let j = {};
    try { j = JSON.parse(text); } catch { throw fail(`${platformOf(c).name}返回的不是有效的 JSON。`); }
    if (j.error && (j.error.code || j.error.message)) throw seedAudioError(400, text, platformOf(c));
    const url = String((j.content && Array.isArray(j.content.audios) && j.content.audios[0] && j.content.audios[0].url) || '');
    if (!/^https:\/\//i.test(url)) throw fail('Seed Audio 没有返回可下载的音频地址。');
    sweep();
    mkdirSync(o.outDir, { recursive: true });
    const ext = String(j.output_format || 'wav').toLowerCase() === 'mp3' ? 'mp3' : 'wav';
    const file = join(o.outDir, `seedaudio-${String(j.id || Date.now().toString(36)).replace(/[^\w-]/g, '').slice(0, 64)}.${ext}`);
    const d = await http(url, { signal: AbortSignal.timeout(5 * 60_000) });
    if (!d.ok || !d.body) throw fail(`音频下载失败（${d.status}）。`);
    try { await pipeline(Readable.fromWeb(d.body), createWriteStream(file)); } catch (e) { try { unlinkSync(file); } catch { /* 忽略 */ } throw fail('音频下载中断：' + String(e && e.message || e).slice(0, 200)); }
    if (!statSync(file).size) throw fail('下载到的音频是空文件。');
    const durationMs = Number(j.usage && (j.usage.final_duration_ms || j.usage.duration_ms)) || undefined;
    return { file, model: String(j.model || model), ...(durationMs ? { durationMs } : {}) };
  }

  return { state, generate, embed, arkInfo, arkImage, arkVideoCreate, arkVideoStatus, arkAudio };
}

// 与 app/public/model-setup.mjs 的 MODEL_SETUP_MESSAGE 一致（页面靠这句认出「还没配置模型」）
const ARK_NOT_READY = '还没有配置图片和视频的自有模型。请先在「模型配置」里选好服务，并填写服务账号的密钥。';
const VIDEO_RATIOS = new Set(['16:9', '4:3', '1:1', '3:4', '9:16', '21:9']);
const REMOTE_ID = /^[\w.-]{1,128}$/;
/** Seed Audio 报错：并发（每账号 5 路、每分钟 120 次）满了单独说明，调用方稍后自动重试 */
function seedAudioError(status, text, P = PLATFORMS.volcengine) {
  let msg = '', code = '';
  try { const j = JSON.parse(text); msg = (j.error && j.error.message) || j.message || ''; code = (j.error && j.error.code) || ''; } catch { msg = String(text || '').slice(0, 200); }
  if (status === 429 || /concurren|并发|RateLimit|QuotaExceeded/i.test(`${code} ${msg}`)) return fail(`${P.name}配音配乐请求已到并发上限，稍后自动重试。`, 429);
  const blocked = moderationMessage(code, msg);
  if (blocked) return blockedError(blocked.replace('提示词', '文案或描述'));
  return arkError(status, text, '配音配乐模型（Seed Audio 1.5）', P);
}
/**
 * Seedance 各型号的参考图上限和分辨率（官方文档 2026-12）：2.0 / 2.0 fast / 2.0 mini 最多 9 张，2.5 最多 30 张，2.5 flash 最多 10 张；
 * fast、mini 只出 480p / 720p，其它先要 1080p，服务端不认再退 720p。
 */
function seedanceSpec(model) {
  const m = String(model || '').toLowerCase();
  const maxRefs = /seedance-2-5-flash/.test(m) ? 10 : /seedance-2-5/.test(m) ? 30 : 9;
  return { maxRefs, tiers: /fast|mini/.test(m) ? ['720p'] : ['1080p', '720p'] };
}
/** Seedance 失败原因换成用户看得懂的话：真人人脸、内容审核、并发 */
const REAL_FACE = /face|人脸|真人|portrait|real.?person|PrivacyInformation/i;
function seedanceReason(message, code = '') {
  const s = `${code} ${message}`;
  if (REAL_FACE.test(s)) return 'Seedance 判定参考图里有真人人脸，没有生成（不扣费）。' + ((/content\[(\d+)\]/.exec(s) || [])[1] ? `（第 ${Number(/content\[(\d+)\]/.exec(s)[1])} 张参考图）` : '');
  const blocked = moderationMessage(code, message);
  if (blocked) return blocked;
  return 'Seedance 生成失败：' + String(message || code).slice(0, 300);
}
function seedanceError(status, text, P = PLATFORMS.volcengine) {
  let msg = '', code = '';
  try { const j = JSON.parse(text); msg = (j.error && j.error.message) || j.message || ''; code = (j.error && j.error.code) || ''; } catch { msg = String(text || '').slice(0, 200); }
  // 个人账号同时最多 3 个视频任务：并发满了不算失败，调用方排队等前面的完成再提交
  if (status === 429 || /concurren|并发|RateLimit|QuotaExceeded/i.test(`${code} ${msg}`)) return fail(`${P.name}视频任务已到并发上限（个人账号同时最多 3 个），等前面的镜头生成完再提交。`, 429);
  // 「可能含真人」：带上结构化的 code 和被拒的是第几张参考图（content[0] 是文字，content[N] 就是第 N 张图），调用方据此决定去掉哪张重提
  if (status === 400 && REAL_FACE.test(`${code} ${msg}`)) {
    const n = Number((/content\[(\d+)\]/.exec(msg) || [])[1]) || 0;
    return Object.assign(fail(seedanceReason(msg, code), 400), { code: 'REAL_FACE', ...(n ? { image: n } : {}) });
  }
  if (status === 400 && moderationMessage(code, msg)) return blockedError(moderationMessage(code, msg));
  return arkError(status, text, '视频生成模型（Seedance）', P);
}

module.exports = { createMediaGateway, moderationMessage, KINDS, EMBED_MODEL, ARK_NOT_READY, SEED_AUDIO_MODEL, seedanceSpec, seedanceImages, ttsFailureMessage, PLATFORMS };
