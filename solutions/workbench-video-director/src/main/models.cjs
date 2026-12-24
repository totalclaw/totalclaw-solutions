/**
 * 模型网关：图片 / 视频 / 配音 / 配乐全部用 qiye-app「模型配置」里设好的服务和密钥，本方案不存任何密钥。
 *   - 图片、配乐、多数视频服务、自定义服务、fal：宿主 runFalJob（按设置里的默认服务走）
 *   - 视频默认是豆包 Seedance（火山方舟 / BytePlus）：宿主没有给方案开放它的直连函数，这里按宿主同一套请求直连
 *   - 配音：宿主 ttsRouter
 * 宿主函数由 index.cjs 注入，便于单测。密钥只在主进程里用，state() 只给界面服务名称和能不能用。
 */
const { mkdirSync, createWriteStream, statSync, unlinkSync } = require('node:fs');
const { join } = require('node:path');
const { pipeline } = require('node:stream/promises');
const { Readable } = require('node:stream');

const SOLUTION_ID = 'workbench-video-director';
const SEEDANCE = {
  seedance: { name: '火山方舟', base: 'https://ark.cn-beijing.volces.com/api/v3', model: 'doubao-seedance-2-0-fast-260128' },
  'byteplus-seedance': { name: 'BytePlus ModelArk', base: 'https://ark.ap-southeast.bytepluses.com/api/v3', model: 'dreamina-seedance-2-0-fast-260128' },
};
const DONE = new Set(['succeeded', 'success', 'completed', 'done']);
const FAILED = new Set(['failed', 'error', 'cancelled', 'canceled', 'expired']);
const BLOCKED = /Sensitive|敏感|违规|审核不通过|未通过审核|content.?polic|policy.?violation|moderation|nsfw|risk.?control/i;
const KINDS = ['image', 'video', 'tts', 'music'];
const SIZE = { '16:9': [2560, 1440], '9:16': [1440, 2560], '1:1': [2048, 2048], '4:3': [2304, 1728], '3:4': [1728, 2304] };

/**
 * @param {{t:Function, readState?:()=>any[], readyDirect?:(kind:string)=>string|null, runFal?:Function, tts?:Function,
 *   ttsReady?:()=>boolean, seedance?:(id:string)=>{apiKey:string, baseUrl?:string, model?:string}|null, log:any, fetch?:Function, sleep?:Function, pollMs?:number, maxWaitMs?:number}} o
 */
function createModels(o) {
  const { t, log } = o;
  const http = o.fetch || ((u, init) => fetch(u, init));
  const sleep = o.sleep || ((ms) => new Promise((r) => setTimeout(r, ms)));
  const fail = (message, code) => Object.assign(new Error(message), { code: code || 'MODEL' });
  const labels = () => ({ image: t('图片生成'), video: t('视频生成'), tts: t('配音（语音合成）'), music: t('配乐（音乐生成）') });

  const seedanceCfg = (id) => { try { const c = SEEDANCE[id] && o.seedance && o.seedance(id); return c && String(c.apiKey || '').trim() ? c : null; } catch { return null; } };
  const direct = (kind) => { try { return (o.readyDirect && o.readyDirect(kind)) || ''; } catch { return ''; } };
  const read = () => { try { return (o.readState && o.readState()) || []; } catch (e) { log.warn('读取媒体模型配置失败', { error: e && e.message }); return []; } };

  /** 能不能配音以宿主配音通道自己的判断为准（内置引擎由它转给 agent 合成）；旧宿主没有这个查询，只认自定义服务和 fal */
  let ttsUnknown = ''; // agent 明确说不认识的引擎：别再显示「可以用」，换了默认服务自动恢复
  function ttsReady(active, falReady) {
    if (active && active.id === ttsUnknown) return false;
    if (o.ttsReady) { try { return !!o.ttsReady(); } catch { /* 旧宿主没有这个查询 */ } }
    return !!(active && active.configured && active.custom) || falReady;
  }

  /** 这一类实际会走哪条路：seedance（这里直连）/ custom / direct / fal / ''（不能用） */
  function route(kind, raw) {
    const k = raw.find((x) => x.kind === kind) || {};
    const providers = k.providers || [];
    const active = providers.find((p) => p.id === k.activeProvider) || null;
    const falReady = !!(providers.find((p) => p.id === 'fal') || {}).configured;
    if (kind === 'tts') return { active, model: k.activeModel, via: o.tts && ttsReady(active, falReady) ? 'tts' : '', falReady };
    if (kind === 'video' && active && seedanceCfg(active.id)) return { active, model: k.activeModel, via: 'seedance', falReady };
    if (!o.runFal) return { active, via: '', falReady };
    if (active && active.custom && active.configured) return { active, model: k.activeModel, via: 'custom', falReady };
    if (active && active.id !== 'fal' && direct(kind) === active.id) return { active, model: k.activeModel, via: 'direct', falReady };
    return { active, model: active && active.id === 'fal' ? k.activeModel : '', via: falReady ? 'fal' : '', falReady };
  }

  function caps(kind, r) {
    const id = (r.active && r.active.id) || '';
    if (kind === 'image') return { imageRefs: r.via === 'fal' || (r.via === 'direct' && /seedream/.test(id)) };
    if (kind === 'video') {
      if (r.via === 'seedance') return { videoRefs: true, endFrame: true, minSeconds: 4, maxSeconds: 15 };
      return { videoRefs: r.via !== 'custom', endFrame: r.via !== 'custom', minSeconds: r.via === 'custom' ? 1 : 5, maxSeconds: 10 };
    }
    return {};
  }

  function state() {
    const raw = read();
    const L = labels();
    return KINDS.map((kind) => {
      const r = route(kind, raw);
      let note = '';
      if (!r.via) note = r.active && r.active.configured ? t('默认的「{name}」不能在这里直接调用，请到「模型配置」换一个服务设为默认', { name: r.active.label }) : t('「{kind}」还没有配置，请到「模型配置」里选一个服务并填好密钥', { kind: L[kind] });
      else if (r.via === 'fal' && r.active && r.active.id !== 'fal') note = t('默认的「{name}」不能在这里直接调用，会改用已配置的 fal', { name: r.active.label });
      return { kind, label: L[kind], service: r.via === 'fal' ? 'fal' : (r.active && r.active.label) || '', model: String(r.model || ''), usable: !!r.via, note, caps: caps(kind, r) };
    });
  }

  function blocked(message, code) {
    const s = `${code || ''} ${message || ''}`;
    if (!BLOCKED.test(s)) return null;
    if (/InputImage|input image|reference image|参考图/i.test(s)) return fail(t('参考图没有通过模型服务的内容审核，请换一张图再生成'), 'CONTENT_BLOCKED');
    return fail(t('提示词或画面没有通过模型服务的内容审核，请改一下描述再生成'), 'CONTENT_BLOCKED');
  }

  /**
   * @param {{kind:string, prompt?:string, text?:string, ratio?:string, seconds?:number, first?:string, end?:string, refs?:string[], outDir:string, taskId?:string}} req 图片都是 data URL
   * @param {{signal?:AbortSignal, onTask?:(id:string)=>void}} ctl
   * @returns {Promise<{file?:string, audio?:Buffer, mimeType?:string, model:string}>}
   */
  async function generate(req, ctl = {}) {
    const r = route(req.kind, read());
    if (!r.via) throw fail(state().find((s) => s.kind === req.kind).note, 'NOT_CONFIGURED');
    try {
      if (req.kind === 'tts') return await speak(req, ctl);
      if (r.via === 'seedance') return await seedance(r, req, ctl);
      return await viaHost(r, req, ctl);
    } catch (e) {
      if (ctl.signal && ctl.signal.aborted) throw e;
      throw (e && e.code !== 'CONTENT_BLOCKED' && blocked(e.message, e.code)) || e;
    }
  }

  async function speak(req, ctl) {
    const r = await o.tts({ text: req.text, timeoutMs: 120000, solutionId: SOLUTION_ID, preferDefault: true, signal: ctl.signal });
    if (!r || !r.ok || !r.audioBase64) {
      log.warn('配音失败', { provider: r && r.provider, error: String((r && r.error) || '').slice(0, 300) });
      if (/tts_backend_unknown/.test(String((r && r.error) || ''))) {
        const a = route('tts', read()).active;
        if (a) { ttsUnknown = a.id; throw fail(state().find((s) => s.kind === 'tts').note, 'NOT_CONFIGURED'); }
      }
      throw blocked(r && r.error) || fail(t('配音没有成功，请到「模型配置 → 语音合成」检查默认服务，或上传录好的旁白'), 'TTS');
    }
    return { audio: Buffer.from(r.audioBase64, 'base64'), mimeType: r.mimeType || 'audio/mpeg', model: String(r.voice || r.provider || '') };
  }

  async function viaHost(r, req, ctl) {
    const c = caps(req.kind, r);
    const base = { prompt: req.prompt, num: 1, solutionId: SOLUTION_ID, outDir: req.outDir };
    let q;
    if (req.kind === 'image') {
      const [width, height] = SIZE[req.ratio] || SIZE['16:9'];
      const refs = c.imageRefs ? req.refs || [] : [];
      q = { ...base, capability: refs.length ? 'edit' : 't2i', aspect: req.ratio, ...(r.via === 'fal' ? {} : { width, height }), ...(refs.length ? { imageUrls: refs } : {}) };
    } else if (req.kind === 'music') q = { ...base, capability: 'music', duration: req.seconds };
    else {
      const v = { ...base, aspect: req.ratio, duration: req.seconds };
      const refs = c.videoRefs ? req.refs || [] : [];
      if (req.first && req.end && c.endFrame && r.via === 'fal') q = { ...v, capability: 'startend', startImageUrl: req.first, endImageUrl: req.end };
      else if (req.first) q = { ...v, capability: 'i2v', imageUrl: req.first, ...(req.end && c.endFrame ? { endImageUrl: req.end } : {}) };
      else if (refs.length) q = { ...v, capability: 'ref2v', refImageUrls: refs };
      else q = { ...v, capability: 't2v' };
    }
    const res = await o.runFal(q, { signal: ctl.signal });
    const file = (res.files || []).find(Boolean);
    if (!file) throw fail(t('服务返回成功，但没有拿到文件，请重试'));
    return { file, model: String(res.model || r.active && r.active.label || '') };
  }

  function arkError(status, text, name) {
    let msg = '';
    let code = '';
    try { const j = JSON.parse(text); msg = String((j.error && j.error.message) || j.message || ''); code = String((j.error && j.error.code) || j.code || ''); } catch { msg = String(text || '').slice(0, 200); }
    log.warn('Seedance 返回错误', { status, code, detail: msg.slice(0, 300) });
    if (/face|人脸|真人|portrait|real.?person|PrivacyInformation/i.test(`${code} ${msg}`)) return fail(t('模型判定参考图里有真人人脸，没有生成。请换成不含真人的图片'), 'CONTENT_BLOCKED');
    const b = blocked(msg, code);
    if (b) return b;
    if (status === 404) return fail(t('{name}账号没有开通这个视频模型，或型号写错了，请到「模型配置」核对', { name }), 'NOT_CONFIGURED');
    if (status === 401 || status === 403) return fail(t('{name}密钥无效，请到「模型配置」核对', { name }), 'NOT_CONFIGURED');
    if (status === 402 || /insufficient|余额|balance|overdue|arrear|欠费/i.test(msg)) return fail(t('{name}账户余额不足，充值后再试', { name }), 'QUOTA');
    if (status === 429) return fail(t('{name}请求太频繁或额度用完，稍后再试', { name }), 'QUOTA');
    return fail(t('{name}返回错误（{status}），请稍后重试', { name, status }));
  }

  /** 建任务 → 记下任务编号（onTask，断线后凭它接着查，不重复建、不重复计费）→ 轮询 → 下载 */
  async function seedance(r, req, ctl) {
    const P = SEEDANCE[r.active.id];
    const c = seedanceCfg(r.active.id);
    const base = String(c.baseUrl || P.base).replace(/\/+$/, '').replace(/\/(images|contents)\/[\w/]*$/, '');
    const model = String(r.model || c.model || P.model).trim();
    const headers = { Authorization: `Bearer ${c.apiKey}`, 'Content-Type': 'application/json' };
    const { signal } = ctl;
    let id = req.taskId || '';
    if (!id) {
      const pic = (url, role) => ({ type: 'image_url', image_url: { url }, role });
      const images = req.first ? [pic(req.first, 'first_frame'), ...(req.end ? [pic(req.end, 'last_frame')] : [])] : (req.refs || []).map((u) => pic(u, 'reference_image'));
      const tiers = /fast|mini/i.test(model) ? ['720p'] : ['1080p', '720p'];
      for (const [i, resolution] of tiers.entries()) {
        const res = await http(`${base}/contents/generations/tasks`, { method: 'POST', headers, signal, body: JSON.stringify({ model, content: [{ type: 'text', text: req.prompt.slice(0, 1500) }, ...images], ratio: req.ratio, duration: req.seconds, resolution, watermark: false }) });
        const text = await res.text();
        if (res.ok) { try { const j = JSON.parse(text); id = String(j.id || j.task_id || ''); } catch { /* 下面报错 */ } break; }
        if (res.status === 400 && i < tiers.length - 1 && /resolution|分辨率|1080/i.test(text)) continue;
        throw arkError(res.status, text, P.name);
      }
      if (!id) throw fail(t('{name}没有返回任务编号，请到它的控制台确认有没有建任务，再决定要不要重试', { name: P.name }), 'UNKNOWN');
      if (ctl.onTask) ctl.onTask(id);
    }
    const one = `${base}/contents/generations/tasks/${encodeURIComponent(id)}`;
    const deadline = Date.now() + (o.maxWaitMs || 20 * 60000);
    let url = '';
    let misses = 0;
    while (!url) {
      if (signal && signal.aborted) {
        http(one, { method: 'DELETE', headers }).catch(() => {}); // 还在排队的能取消；已经开始画的取消不掉
        throw fail(t('已停止'), 'CANCELLED');
      }
      if (Date.now() > deadline) throw fail(t('等了很久还没有结果，任务可能还在跑，稍后点「继续查询」'), 'UNKNOWN');
      let j = null;
      try {
        const res = await http(one, { headers, signal });
        const text = await res.text();
        if (res.status === 404) throw fail(t('{name}找不到这条任务（可能已过期），请重新生成', { name: P.name }));
        if (!res.ok && res.status < 500 && res.status !== 429) throw arkError(res.status, text, P.name);
        if (res.ok) j = JSON.parse(text);
        misses = res.ok ? 0 : misses + 1;
      } catch (e) {
        if (e && e.code) { if (['MODEL', 'NOT_CONFIGURED', 'QUOTA', 'CONTENT_BLOCKED'].includes(e.code)) throw e; }
        if (signal && signal.aborted) continue;
        misses++;
      }
      if (misses >= 12) throw fail(t('一直连不上模型服务，任务可能还在跑，网络恢复后点「继续查询」'), 'UNKNOWN');
      const st = String((j && j.status) || '').toLowerCase();
      if (FAILED.has(st)) throw arkError(400, JSON.stringify({ error: j.error || { message: st } }), P.name);
      if (DONE.has(st)) {
        url = String((j.content && j.content.video_url) || j.video_url || '');
        if (!/^https:\/\//i.test(url)) throw fail(t('任务已完成，但没有拿到可以下载的视频地址'));
        break;
      }
      await sleep(o.pollMs || 5000);
    }
    mkdirSync(req.outDir, { recursive: true });
    const file = join(req.outDir, `seedance-${id.replace(/[^\w-]/g, '').slice(0, 60)}.mp4`);
    try {
      const d = await http(url, { signal });
      if (!d.ok || !d.body) throw new Error(`HTTP ${d.status}`);
      await pipeline(Readable.fromWeb(d.body), createWriteStream(file));
      if (!statSync(file).size) throw new Error('empty');
    } catch (e) {
      try { unlinkSync(file); } catch { /* 没写出来 */ }
      if (signal && signal.aborted) throw fail(t('已停止'), 'CANCELLED');
      log.warn('视频下载失败', { error: String((e && e.message) || e).slice(0, 200) });
      throw fail(t('视频已经生成，但下载中断了，点「继续查询」再取一次'), 'UNKNOWN');
    }
    return { file, model };
  }

  /** 这条视频任务断线后能不能凭编号接着查 */
  const canResume = () => route('video', read()).via === 'seedance';
  return { state, generate, canResume };
}

module.exports = { createModels };
