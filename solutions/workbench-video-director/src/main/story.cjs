/**
 * 项目数据的纯逻辑：默认值、模型返回内容的整理、脚本拆镜头、提示词拼接、提交前检查、时间线与字幕。
 * 不碰文件、网络和宿主，便于单测。t 由入口注入（宿主词典）。
 */
const RATIOS = { '16:9': [1920, 1080], '9:16': [1080, 1920], '1:1': [1080, 1080], '4:3': [1440, 1080], '3:4': [1080, 1440] };
const MOTIONS = ['none', 'in', 'out', 'left', 'right'];
const REF_KINDS = ['character', 'scene', 'prop', 'style'];
const MAX_SHOTS = 80;
const FPS = 30;

const str = (v, max = 4000) => (typeof v === 'string' || typeof v === 'number' ? String(v) : '').trim().slice(0, max);
const num = (v, min, max, dflt) => { const n = Number(v); return v !== null && v !== '' && Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : dflt; };
const uid = (p) => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

function newShot(s = {}) {
  return {
    id: uid('sht'),
    title: str(s.title, 80),
    visual: str(s.visual, 2000),
    action: str(s.action, 1000),
    narration: str(s.narration, 1000),
    caption: str(s.caption, 1000),
    duration: Math.round(num(s.duration, 1, 60, 5) * 10) / 10,
    refIds: [],
    transition: s.transition === 'fade' ? 'fade' : 'cut',
    motion: MOTIONS.includes(s.motion) ? s.motion : 'in',
    firstFrame: true,
    endFrame: false,
    clipVolume: 0.6,
    trimStart: 0,
    show: 'video',
    images: [],
    videos: [],
    imageId: '',
    videoId: '',
    voice: null,
  };
}

function newProject(p = {}) {
  const now = Date.now();
  return {
    schema: 1,
    id: uid('prj'),
    title: str(p.title, 60),
    ratio: RATIOS[p.ratio] ? p.ratio : '16:9',
    fit: 'cover',
    style: str(p.style, 300),
    idea: str(p.idea, 4000),
    seconds: num(p.seconds, 5, 600, 30),
    script: str(p.script, 20000),
    captions: true,
    refs: [],
    shots: [],
    undo: null,
    music: null,
    exports: [],
    jobs: [],
    createdAt: now,
    updatedAt: now,
  };
}

/** 用户能改的项目字段（其余字段只由对应操作写） */
function patchProject(p, patch) {
  if ('title' in patch) p.title = str(patch.title, 60);
  if ('ratio' in patch && RATIOS[patch.ratio]) p.ratio = patch.ratio;
  if ('fit' in patch) p.fit = patch.fit === 'contain' ? 'contain' : 'cover';
  if ('style' in patch) p.style = str(patch.style, 300);
  if ('idea' in patch) p.idea = str(patch.idea, 4000);
  if ('seconds' in patch) p.seconds = num(patch.seconds, 5, 600, p.seconds);
  if ('script' in patch) p.script = str(patch.script, 20000);
  if ('captions' in patch) p.captions = !!patch.captions;
  if ('musicVolume' in patch && p.music) p.music.volume = num(patch.musicVolume, 0, 1, p.music.volume);
}

function patchShot(p, s, patch) {
  for (const [k, max] of [['title', 80], ['visual', 2000], ['action', 1000], ['caption', 1000]]) if (k in patch) s[k] = str(patch[k], max);
  if ('narration' in patch) s.narration = str(patch.narration, 1000);
  if ('duration' in patch) s.duration = Math.round(num(patch.duration, 1, 60, s.duration) * 10) / 10;
  if ('transition' in patch) s.transition = patch.transition === 'fade' ? 'fade' : 'cut';
  if ('motion' in patch && MOTIONS.includes(patch.motion)) s.motion = patch.motion;
  if ('clipVolume' in patch) s.clipVolume = num(patch.clipVolume, 0, 1, s.clipVolume);
  if ('trimStart' in patch) s.trimStart = num(patch.trimStart, 0, 600, s.trimStart);
  if ('firstFrame' in patch) s.firstFrame = !!patch.firstFrame;
  if ('endFrame' in patch) s.endFrame = !!patch.endFrame;
  if ('show' in patch) s.show = patch.show === 'image' ? 'image' : 'video';
  if ('refIds' in patch && Array.isArray(patch.refIds)) s.refIds = p.refs.map((r) => r.id).filter((id) => patch.refIds.includes(id));
}

const picked = (s, kind) => (kind === 'image' ? s.images.find((x) => x.id === s.imageId) : s.videos.find((x) => x.id === s.videoId)) || null;
/** 成片里这一镜用什么画面：优先选中的视频；用户改成「用图片」或没有视频时用图片 */
function visualOf(s) {
  const image = picked(s, 'image');
  const video = picked(s, 'video');
  if (s.show === 'image' && image) return { kind: 'image', take: image };
  if (video) return { kind: 'video', take: video };
  return image ? { kind: 'image', take: image } : null;
}
/** 配音是按旧旁白生成的：旁白改了要提醒重新配（上传的录音不判） */
const voiceStale = (s) => !!(s.voice && s.voice.source === 'ai' && s.voice.text !== s.narration);

const nominalShot = (s) => Math.max(s.duration, s.voice ? s.voice.duration + 0.3 : 0);
const frames = (sec) => Math.max(1, Math.round(sec * FPS));

/** 旁白 / 字幕拆成一屏一屏：按句读断开，太长再按长度断；时间按字数分 */
function captionCues(text, seconds, ratio) {
  const src = String(text || '').replace(/\s+/g, ' ').trim();
  if (!src || !(seconds > 0)) return [];
  const wide = /[\u3400-\u9fff\u3040-\u30ff\uac00-\ud7af]/.test(src);
  const [w, h] = RATIOS[ratio] || RATIOS['16:9'];
  const max = Math.round((w >= h ? 20 : 13) * (wide ? 1 : 2.1));
  const parts = src.match(/[^，。！？；、,.!?;…\n]+[，。！？；、,.!?;…\n”"’')）】]*/g) || [src];
  const out = [];
  const pushLong = (s) => {
    let rest = s.trim();
    while (rest.length > max * 1.3) {
      let cut = wide ? max : rest.lastIndexOf(' ', max);
      if (cut < max * 0.4) cut = max;
      out.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trim();
    }
    if (rest) out.push(rest);
  };
  let cur = '';
  // 小数点、缩写里的句点不是断句：片段之间原文没有空白就并回去
  for (const raw of parts) {
    const joinable = cur && (cur + raw).trim().length <= max && (!/[。！？!?…]\s*$/.test(cur) || cur.trim().length < 5);
    const midWord = cur && /[.,]$/.test(cur) && /^[A-Za-z0-9]/.test(raw);
    if (joinable || midWord) cur += raw; else { if (cur) pushLong(cur); cur = raw; }
  }
  if (cur) pushLong(cur);
  const clean = out.map((s) => s.replace(/[，。；、,;]+$/, '').trim()).filter(Boolean);
  const total = clean.reduce((n, s) => n + s.length, 0) || 1;
  let at = 0;
  return clean.map((s, i) => {
    const from = at;
    at = i === clean.length - 1 ? seconds : at + (seconds * s.length) / total;
    return { text: s, from: Math.round(from * 100) / 100, to: Math.round(at * 100) / 100 };
  });
}

/** 时间线：每镜的起止、画面、字幕；画面缺了的镜头列在 missing，不进成片 */
function timeline(p) {
  let at = 0;
  const items = [];
  const missing = [];
  p.shots.forEach((s, i) => {
    const v = visualOf(s);
    if (!v) { missing.push({ id: s.id, index: i + 1, title: s.title }); return; }
    const dur = frames(nominalShot(s)) / FPS;
    const words = s.caption || s.narration;
    const spoken = s.voice && !s.caption ? Math.min(dur, s.voice.duration) : dur;
    items.push({ id: s.id, index: i + 1, title: s.title, from: at, dur, kind: v.kind, file: v.take.file, thumb: v.take.thumb || '', cues: p.captions ? captionCues(words, spoken, p.ratio) : [] });
    at += dur;
  });
  return { items, missing, total: at };
}

const stamp = (sec) => {
  const ms = Math.round(sec * 1000);
  const pad = (n, l = 2) => String(n).padStart(l, '0');
  return `${pad(Math.floor(ms / 3600000))}:${pad(Math.floor(ms / 60000) % 60)}:${pad(Math.floor(ms / 1000) % 60)},${pad(ms % 1000, 3)}`;
};
function srt(tl) {
  let n = 0;
  return tl.items.flatMap((it) => it.cues.map((c) => `${++n}\n${stamp(it.from + c.from)} --> ${stamp(it.from + c.to)}\n${c.text}\n`)).join('\n');
}

/** 没有文字模型也能往下走：按段落（没有分段就按句子）把脚本拆成镜头 */
function splitScript(script, seconds) {
  const text = String(script || '').trim();
  let parts = text.split(/\n+/).map((s) => s.trim()).filter(Boolean);
  if (parts.length === 1) parts = (parts[0].match(/[^。！？!?.]+[。！？!?.]*/g) || parts).map((s) => s.trim()).filter(Boolean);
  parts = parts.slice(0, MAX_SHOTS);
  const total = parts.reduce((n, s) => n + s.length, 0) || 1;
  return parts.map((s) => {
    const body = s.replace(/^(镜头|场景|第)?\s*[\d一二三四五六七八九十]+\s*(镜|幕|场)?\s*[:：.、)）]\s*/, '');
    return newShot({ title: /^[^\s]{16}/.test(body) || body.length <= 16 ? body.slice(0, 16) : body.slice(0, 29).replace(/\s+\S*$/, ''), visual: body, narration: body, duration: num((seconds || 30) * (s.length / total), 3, 12, 5) });
  });
}

/** 模型给的分镜 → 镜头。existing 用来在「让 AI 修改」时保住没改动镜头的素材 */
function shotsFromModel(json, p, t, existing = []) {
  const list = Array.isArray(json) ? json : (json && (json.shots || json.storyboard || json.list)) || [];
  if (!Array.isArray(list) || !list.length) throw new Error(t('模型没有给出分镜，请重试，或在「模型」里换一个文字模型'));
  const byName = new Map(p.refs.map((r) => [r.name, r.id]));
  const taken = new Set();
  return list.slice(0, MAX_SHOTS).map((raw) => {
    const s = raw && typeof raw === 'object' ? raw : { visual: raw };
    const old = existing.find((x) => x.id === s.id && !taken.has(x.id));
    const fresh = newShot({
      title: s.title, visual: s.visual || s.scene || s.description, action: s.action || s.motion || s.camera,
      narration: s.narration || s.voiceover || s.dialogue, duration: s.duration || s.seconds, transition: s.transition, caption: '',
    });
    const refIds = (Array.isArray(s.refs) ? s.refs : []).map((n) => byName.get(String(n).trim())).filter(Boolean);
    if (!old) return { ...fresh, refIds };
    taken.add(old.id);
    // 漏写的字段沿用原来的，不能当成「清空」
    const keep = (k, given) => (given === undefined || given === null ? old[k] : fresh[k]);
    return {
      ...old,
      title: keep('title', s.title), visual: keep('visual', s.visual), action: keep('action', s.action), narration: keep('narration', s.narration),
      duration: keep('duration', s.duration), transition: keep('transition', s.transition), refIds: Array.isArray(s.refs) ? refIds : old.refIds,
    };
  });
}

/** 模型给的角色 / 场景设定 → 参考素材（同名的不重复加） */
function refsFromModel(json, p) {
  const list = (json && (json.refs || json.assets || json.characters)) || [];
  const have = new Set(p.refs.map((r) => r.name));
  return (Array.isArray(list) ? list : []).slice(0, 12).map((r) => ({
    id: uid('ref'), kind: REF_KINDS.includes(r && r.kind) ? r.kind : 'character', name: str(r && r.name, 40), desc: str(r && (r.desc || r.description), 600), images: [], imageId: '',
  })).filter((r) => r.name && !have.has(r.name) && have.add(r.name));
}

const JSON_ONLY = '只输出一个 JSON 对象，不要解释，不要 Markdown 代码块。';
const SAME_LANG = '所有文字使用与用户内容相同的语言。';

function scriptPrompt(p) {
  return [
    '你是短片编剧。根据下面的想法写一份可以直接拍的短片脚本。',
    `片长约 ${p.seconds} 秒，画幅 ${p.ratio}。${p.style ? `画面风格：${p.style}。` : ''}`,
    '要求：一段对应一个画面，每段 1–3 句，写清看得见的画面、人物动作和要说的旁白；开头 3 秒就要抓人；不写镜头编号，不写标题，不编造用户没给的数据、奖项、价格或功效。',
    SAME_LANG,
    '直接输出脚本正文，段与段之间空一行。',
    `\n用户的想法：\n${p.idea}`,
  ].join('\n');
}

function shotsPrompt(p) {
  return [
    '你是分镜导演。把下面的脚本拆成分镜，并列出需要保持前后一致的角色、场景、道具。',
    `全片约 ${p.seconds} 秒，画幅 ${p.ratio}，每镜 3–10 秒，各镜时长相加接近全片时长。${p.style ? `画面风格：${p.style}。` : ''}`,
    'shots 每项：title（10 字内）；visual（静止画面：主体、外貌服装、环境、光线、景别、构图，单独看这一条也能画出来，不写「同上」）；action（这几秒里主体怎么动、镜头怎么动）；narration（旁白原文，没有就给空字符串，正常语速下能在 duration 内读完）；duration（秒，数字）；transition（"cut" 或 "fade"）；refs（用到的角色 / 场景 / 道具名称数组，名称必须出自 refs）。',
    'refs 每项：kind（"character"、"scene" 或 "prop"）；name；desc（固定外观的描述，用来画设定图）。只列出现两次以上、必须长得一样的，没有就给空数组。',
    p.refs.length ? `已有的参考素材（沿用这些名称，不要重复列出）：${JSON.stringify(p.refs.map((r) => ({ kind: r.kind, name: r.name, desc: r.desc })))}` : '',
    '画面里不要安排需要看清的文字。不编造脚本里没有的事实。',
    SAME_LANG,
    JSON_ONLY,
    '格式：{"refs":[{"kind":"character","name":"","desc":""}],"shots":[{"title":"","visual":"","action":"","narration":"","duration":5,"transition":"cut","refs":[]}]}',
    `\n脚本：\n${p.script}`,
  ].filter(Boolean).join('\n');
}

function revisePrompt(p, instruction) {
  const shots = p.shots.map((s) => ({ id: s.id, title: s.title, visual: s.visual, action: s.action, narration: s.narration, duration: s.duration, transition: s.transition, refs: s.refIds.map((id) => (p.refs.find((r) => r.id === id) || {}).name).filter(Boolean) }));
  return [
    '你是分镜导演。按用户的要求修改下面的分镜。',
    '返回修改后的完整分镜，顺序就是播放顺序。保留的镜头必须带原来的 id，没被要求改的字段原样返回；新增的镜头不要写 id；要删掉的镜头不返回。',
    `全片约 ${p.seconds} 秒，画幅 ${p.ratio}。可用的参考素材名称：${JSON.stringify(p.refs.map((r) => r.name))}`,
    SAME_LANG,
    JSON_ONLY,
    '格式：{"shots":[{"id":"","title":"","visual":"","action":"","narration":"","duration":5,"transition":"cut","refs":[]}]}',
    `\n用户的要求：\n${instruction}`,
    `\n现在的分镜：\n${JSON.stringify(shots)}`,
  ].join('\n');
}

function polishPrompt(p, s) {
  return [
    '你是分镜导演。把这一镜的画面描述和动作改写得更具体，让图片模型和视频模型更容易画对。不改变剧情、人物和旁白，不加入需要看清的文字。',
    `画幅 ${p.ratio}。${p.style ? `画面风格：${p.style}。` : ''}`,
    SAME_LANG,
    JSON_ONLY,
    '格式：{"visual":"","action":""}',
    `\n这一镜：\n${JSON.stringify({ visual: s.visual, action: s.action, narration: s.narration, seconds: s.duration })}`,
  ].join('\n');
}

const refsOf = (p, s) => s.refIds.map((id) => p.refs.find((r) => r.id === id)).filter(Boolean);
const refImage = (r) => r.images.find((x) => x.id === r.imageId) || null;
const KIND_WORD = { character: '角色', scene: '场景', prop: '道具', style: '风格' };

/** withImages：参考图会一起发给模型，提示词里要说明第几张是谁 */
function imagePrompt(p, s, withImages) {
  const refs = refsOf(p, s);
  let n = 0;
  const lines = refs.map((r) => (withImages && refImage(r) ? `图${++n}是${KIND_WORD[r.kind]}「${r.name}」，外观保持一致。${r.desc}` : `${KIND_WORD[r.kind]}「${r.name}」：${r.desc}`));
  return [s.visual, ...lines, p.style ? `画面风格：${p.style}` : '', '单幅完整画面，不要拼图，不要出现文字、字幕和水印。'].filter(Boolean).join('\n');
}
function refPrompt(p, r) {
  const how = r.kind === 'character' ? '角色设定图，全身正面站立，纯色浅色背景，五官和服装清楚' : r.kind === 'prop' ? '道具设定图，单个物体居中，纯色浅色背景' : r.kind === 'scene' ? '场景设定图，空镜，没有人物' : '画面风格参考图';
  return [`${how}。`, `「${r.name}」：${r.desc}`, p.style ? `画面风格：${p.style}` : '', '不要出现文字和水印。'].filter(Boolean).join('\n');
}
function videoPrompt(p, s, mode) {
  const refs = refsOf(p, s);
  return [
    mode === 'first' ? '从给定的首帧开始，人物外观、服装和环境保持不变。' : '',
    s.action, mode === 'first' && s.action ? '' : s.visual,
    ...(mode === 'first' ? [] : refs.map((r, i) => (mode === 'refs' ? `图${i + 1}是${KIND_WORD[r.kind]}「${r.name}」，外观保持一致。` : `${KIND_WORD[r.kind]}「${r.name}」：${r.desc}`))),
    p.style ? `画面风格：${p.style}` : '', '不要出现字幕和水印。',
  ].filter(Boolean).join('\n');
}

/** 视频用什么作参考：选中的图片作首帧（可加下一镜的图作尾帧）→ 参考素材图 → 只用文字 */
function videoPlan(p, s, caps) {
  const image = picked(s, 'image');
  if (s.firstFrame && image) {
    const next = p.shots[p.shots.indexOf(s) + 1];
    const end = s.endFrame && caps.endFrame && next ? picked(next, 'image') : null;
    return { mode: 'first', first: image.file, end: end ? end.file : '', refs: [] };
  }
  const refs = caps.videoRefs ? refsOf(p, s).filter(refImage) : [];
  return refs.length ? { mode: 'refs', first: '', end: '', refs: refs.map((r) => refImage(r).file).slice(0, 4), only: refs.slice(0, 4) } : { mode: 'text', first: '', end: '', refs: [] };
}
/** 实际请求的时长：模型只收整数秒，并夹在它支持的区间里；成片里仍按镜头时长裁切 */
const videoSeconds = (s, caps) => Math.min(caps.maxSeconds, Math.max(caps.minSeconds, Math.ceil(nominalShot(s))));

/**
 * 提交前检查：能不能生成、不能的话缺什么、能的话有哪些要知道的。
 * @returns {{ok:boolean, reason:string, fix:''|'model'|'text', notes:string[]}}
 */
function check(p, s, kind, model, t) {
  const no = (reason, fix) => ({ ok: false, reason, fix, notes: [] });
  if (!model || !model.usable) return no((model && model.note) || t('还没有配置可用的模型'), 'model');
  const notes = [];
  if (kind === 'tts') return s.narration ? { ok: true, reason: '', fix: '', notes } : no(t('这一镜没有旁白'), 'text');
  if (kind === 'image') {
    if (!s.visual) return no(t('先写画面描述'), 'text');
    if (!model.caps.imageRefs && refsOf(p, s).some(refImage)) notes.push(t('当前图片服务不收参考图，这次只用文字描述角色和场景'));
    return { ok: true, reason: '', fix: '', notes };
  }
  const plan = videoPlan(p, s, model.caps);
  if (plan.mode !== 'first' && !s.visual && !s.action) return no(t('先写画面描述，或先选一张图片作首帧'), 'text');
  if (plan.mode === 'text') notes.push(t('没有首帧和参考图，只按文字生成，前后镜头的人物可能不一致'));
  if (s.endFrame && plan.mode === 'first' && !plan.end) notes.push(model.caps.endFrame ? t('下一镜还没有图片，这次不带尾帧') : t('当前视频服务不支持尾帧，这次只用首帧'));
  const want = nominalShot(s);
  const sec = videoSeconds(s, model.caps);
  if (sec < want) notes.push(t('模型一次最多 {max} 秒，这一镜要 {want} 秒，后面会停在最后一帧', { max: sec, want: Math.round(want * 10) / 10 }));
  else if (sec > want + 0.99) notes.push(t('模型一次至少 {min} 秒，成片里只用前 {want} 秒', { min: sec, want: Math.round(want * 10) / 10 }));
  return { ok: true, reason: '', fix: '', notes };
}

module.exports = {
  RATIOS, MOTIONS, REF_KINDS, FPS, MAX_SHOTS, str, num, uid, newShot, newProject, patchProject, patchShot, picked, visualOf, voiceStale, nominalShot, frames,
  captionCues, timeline, srt, splitScript, shotsFromModel, refsFromModel, scriptPrompt, shotsPrompt, revisePrompt, polishPrompt,
  imagePrompt, refPrompt, videoPrompt, videoPlan, videoSeconds, refsOf, refImage, check,
};
