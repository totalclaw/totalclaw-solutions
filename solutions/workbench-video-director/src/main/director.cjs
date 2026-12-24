/**
 * 视频导演台主进程逻辑：项目存取、生成队列、版本、合成。宿主能力由 index.cjs 注入。
 * 每个项目一个文件夹：<数据目录>/projects/<id>/{project.json, media/…, exports/…}
 */
const { existsSync, mkdirSync, readdirSync, copyFileSync, writeFileSync, rmSync, statSync, renameSync } = require('node:fs');
const { join, extname, basename, resolve, sep } = require('node:path');
const S = require('./story.cjs');
const R = require('./render.cjs');

const IMAGE_EXT = ['png', 'jpg', 'jpeg', 'webp', 'bmp'];
const VIDEO_EXT = ['mp4', 'mov', 'm4v', 'webm'];
const AUDIO_EXT = ['mp3', 'wav', 'm4a', 'aac', 'ogg', 'flac'];
const PARALLEL = 2;
const MAX_JOBS = 60;

/**
 * @param {{t:Function, root:string, dataPath:(rel:string)=>string, readJson:Function, writeJson:Function, emit:Function, log:any, version:string,
 *   models:{state:Function, generate:Function, canResume:Function}, llm:null|{text:Function, json:Function, label:Function, options:Function},
 *   ffmpeg:()=>string, dialog:{open:Function, save:Function}, shell:{reveal:Function, open:Function}}} o
 */
function createDirector(o) {
  const { t, models } = o;
  const err = (m) => new Error(m);
  const rel = (pid, ...x) => [o.root, 'projects', pid, ...x].join('/');
  const abs = (pid, ...x) => o.dataPath(rel(pid, ...x));
  const okId = (id) => typeof id === 'string' && /^[a-z]{3}_[a-z0-9]{6,24}$/.test(id);
  const running = new Map(); // jobId → {ctrl, pid}
  const queue = [];
  let active = 0;
  let closed = false;

  // ── 存取 ────────────────────────────────────────────
  function load(pid) {
    const p = okId(pid) ? o.readJson(rel(pid, 'project.json'), null) : null;
    if (!p) throw err(t('找不到这个项目，可能已经删除'));
    return p;
  }
  function save(p) {
    p.updatedAt = Date.now();
    o.writeJson(rel(p.id, 'project.json'), p);
    o.emit('changed', { id: p.id });
    return view(p);
  }
  /** 读 → 改 → 存，全程同步，几个任务同时完成也不会互相覆盖 */
  function mutate(pid, fn) { const p = load(pid); const r = fn(p); save(p); return r; }
  const shotOf = (p, id) => { const s = p.shots.find((x) => x.id === id); if (!s) throw err(t('找不到这个镜头，可能已经删除')); return s; };
  const refOf = (p, id) => { const r = p.refs.find((x) => x.id === id); if (!r) throw err(t('找不到这个参考素材，可能已经删除')); return r; };

  /** 给界面的样子：补上提交前检查、时间线、过期提示和预览路径 */
  function view(p) {
    const st = models.state();
    const m = (k) => st.find((x) => x.kind === k);
    const full = (f) => (f ? abs(p.id, f) : '');
    const take = (x) => ({ ...x, path: full(x.file), thumbPath: full(x.thumb) });
    const tl = S.timeline(p);
    return {
      ...p,
      undo: p.undo ? { at: p.undo.at, label: p.undo.label } : null,
      refs: p.refs.map((r) => ({ ...r, images: r.images.map(take) })),
      shots: p.shots.map((s) => ({
        ...s, images: s.images.map(take), videos: s.videos.map(take), voice: s.voice ? take(s.voice) : null, voiceStale: S.voiceStale(s), length: S.nominalShot(s),
        check: { image: S.check(p, s, 'image', m('image'), t), video: S.check(p, s, 'video', m('video'), t), tts: S.check(p, s, 'tts', m('tts'), t) },
      })),
      music: p.music ? take(p.music) : null,
      exports: p.exports.map(take),
      timeline: { items: tl.items.map((i) => ({ ...i, file: full(i.file), thumbPath: full(i.thumb) })), missing: tl.missing, total: tl.total },
    };
  }

  function list() {
    const dir = o.dataPath(`${o.root}/projects`);
    if (!existsSync(dir)) return [];
    return readdirSync(dir).filter(okId).map((id) => { try { return o.readJson(rel(id, 'project.json'), null); } catch { return null; } }).filter(Boolean)
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map((p) => {
        const tl = S.timeline(p);
        const cover = tl.items[0];
        return { id: p.id, title: p.title, ratio: p.ratio, idea: p.idea.slice(0, 80), shots: p.shots.length, ready: tl.items.length, total: tl.total, exports: p.exports.length, running: p.jobs.filter((j) => j.status === 'running' || j.status === 'queued').length, cover: cover ? { kind: cover.kind, path: abs(p.id, cover.file), thumbPath: cover.thumb ? abs(p.id, cover.thumb) : '' } : null, updatedAt: p.updatedAt };
      });
  }

  // ── 任务队列：媒体任务最多同时跑 2 个；文字和合成任务直接跑 ─────────────
  const isLive = (j) => j.status === 'running' || j.status === 'queued';
  function findLive(p, kind, targetId) { return p.jobs.find((j) => j.kind === kind && j.targetId === targetId && isLive(j)); }
  const TEXT = ['script', 'shots', 'revise', 'polish'];
  /** 整个分镜会被换掉的任务和其它任务不能同时跑 */
  const REPLACES = ['shots', 'revise'];

  function start(p, job, fn) {
    if (findLive(p, job.kind, job.targetId || '')) throw err(t('这一项正在生成，请等它完成或先停止'));
    const j = { id: S.uid('job'), targetId: '', status: 'queued', error: '', at: Date.now(), ...job };
    p.jobs = [...p.jobs.filter((x) => isLive(x) || !(x.kind === j.kind && x.targetId === j.targetId)), j].slice(-MAX_JOBS);
    save(p);
    const entry = { ctrl: new AbortController(), pid: p.id };
    running.set(j.id, entry);
    const work = async () => {
      const set = (patch) => { try { mutate(p.id, (q) => { const x = q.jobs.find((y) => y.id === j.id); if (x) Object.assign(x, patch); }); } catch { /* 项目已删除 */ } };
      try {
        if (entry.ctrl.signal.aborted) throw Object.assign(err(t('已停止')), { code: 'CANCELLED' });
        set({ status: 'running' });
        await fn({ signal: entry.ctrl.signal, set, jobId: j.id });
        set({ status: 'done', progress: null });
      } catch (e) {
        const stopped = entry.ctrl.signal.aborted;
        if (!stopped) o.log.warn('任务失败', { kind: j.kind, error: String((e && e.stderr) || (e && e.message) || e).slice(-600) });
        set({ status: stopped ? 'cancelled' : e && e.code === 'UNKNOWN' ? 'unknown' : 'failed', progress: null, error: stopped ? '' : message(e, j.kind) });
      } finally {
        running.delete(j.id);
      }
    };
    if (TEXT.includes(j.kind) || j.kind === 'export') void work();
    else { queue.push(work); pump(); }
    return j.id;
  }
  function pump() {
    while (!closed && active < PARALLEL && queue.length) {
      active++;
      void queue.shift()().finally(() => { active--; pump(); });
    }
  }
  /** 给用户看的失败原因：宿主和网关给的已经是人话；ffmpeg / 系统错误换成说得清的一句，原文进日志 */
  function message(e, kind) {
    if (e && (e.stderr !== undefined || /^E[A-Z]+$/.test(String(e.code || '')))) return kind === 'export' ? t('合成失败。请检查磁盘空间，或换掉打不开的素材后重试') : t('处理素材文件失败，请换一个文件再试');
    return String((e && e.message) || e || t('未知错误')).slice(0, 300);
  }

  /** 上次退出时还没跑完的任务：结果不确定，不自动重新提交（会重复计费） */
  function recover() {
    for (const { id } of list()) {
      const p = o.readJson(rel(id, 'project.json'), null);
      if (!p || !p.jobs.some((j) => isLive(j) && !running.has(j.id))) continue;
      for (const j of p.jobs) {
        if (!isLive(j) || running.has(j.id)) continue;
        if (['image', 'video', 'music', 'tts', 'refimage'].includes(j.kind) && j.status === 'running') {
          j.status = 'unknown';
          j.error = j.remoteId ? t('上次退出时还在生成，点「继续查询」取回结果') : t('上次退出时还在生成，不确定有没有完成。重新生成可能会再次计费');
        } else { j.status = 'cancelled'; j.error = ''; }
      }
      o.writeJson(rel(id, 'project.json'), p);
    }
  }

  // ── 文字模型 ──────────────────────────────────────────
  function needLlm() { if (!o.llm) throw err(t('当前版本的 App 不支持在这里调用文字模型，请升级 App')); return o.llm; }
  const snapshot = (p, label) => { p.undo = p.shots.length ? { at: Date.now(), label, shots: p.shots, refs: p.refs } : null; };
  /** 换掉整个分镜前：正在给镜头生成的任务结果会没地方放 */
  function noLiveMedia(p) { if (p.jobs.some((j) => isLive(j) && (['image', 'video', 'tts'].includes(j.kind) || REPLACES.includes(j.kind)))) throw err(t('还有镜头正在生成，请等它们完成或先停止，再改整个分镜')); }

  // ── 素材 ────────────────────────────────────────────
  /** 画面素材按扩展名分图片 / 视频；都不是就把两类都列出来 */
  function visualKind(f) {
    const e = extOf(f);
    if (VIDEO_EXT.includes(e)) return 'video';
    if (IMAGE_EXT.includes(e)) return 'image';
    throw err(t('不支持这种文件（{name}），请选 {list}', { name: basename(f), list: [...IMAGE_EXT, ...VIDEO_EXT].join(' / ') }));
  }
  const mediaName = (prefix, ext) => `media/${prefix}-${S.uid('med').slice(4)}.${ext}`;
  const extOf = (f) => extname(f).slice(1).toLowerCase();
  function ff() { const b = o.ffmpeg(); if (!b) throw err(t('没有找到视频处理组件（ffmpeg），请在 App 的设置里修复视频组件后重试')); return b; }

  /** 收进项目文件夹（move：生成结果直接搬；否则复制用户的原文件），并确认它真的能打开 */
  async function adopt(pid, src, kind, move) {
    const allow = kind === 'image' ? IMAGE_EXT : kind === 'video' ? VIDEO_EXT : AUDIO_EXT;
    const ext = extOf(src);
    if (!allow.includes(ext)) throw err(t('不支持这种文件（{name}），请选 {list}', { name: basename(src), list: allow.join(' / ') }));
    const info = await R.probe(ff(), src);
    if (kind === 'audio' ? !(info.hasAudio && info.duration > 0) : !info.hasVideo) throw err(t('打不开这个文件：{name}', { name: basename(src) }));
    const file = mediaName(kind, ext);
    mkdirSync(abs(pid, 'media'), { recursive: true });
    if (move) { try { renameSync(src, abs(pid, file)); } catch { copyFileSync(src, abs(pid, file)); rmSync(src, { force: true }); } } else copyFileSync(src, abs(pid, file));
    return { file, thumb: kind === 'audio' ? '' : await thumbOf(pid, file, kind === 'video'), duration: info.duration, width: info.width, height: info.height };
  }
  async function thumbOf(pid, file, isVideo) {
    const out = file.replace(/\.\w+$/, '.thumb.jpg');
    return (await R.thumb(ff(), abs(pid, file), abs(pid, out), isVideo)) ? out : '';
  }
  const takeOf = (a, source, extra = {}) => ({ id: S.uid('tak'), source, at: Date.now(), ...a, ...extra });
  function addTake(target, kind, take) {
    if (kind === 'video') { target.videos.unshift(take); target.videoId = take.id; target.trimStart = 0; target.show = 'video'; } else { target.images.unshift(take); target.imageId = take.id; }
  }
  const dataUrls = (p, files) => Promise.all(files.map((f) => R.toDataUrl(ff(), abs(p.id, f))));

  /** 生成一张图 / 一段视频 / 一条配音。任务开始时重新读项目：排队期间用户可能改过描述 */
  function generate(pid, sid, kind, resumeId) {
    const p = load(pid);
    const s = shotOf(p, sid);
    if (p.jobs.some((j) => isLive(j) && REPLACES.includes(j.kind))) throw err(t('AI 正在改分镜，请等它完成'));
    const c = S.check(p, s, kind, models.state().find((x) => x.kind === kind), t);
    if (!c.ok) throw err(c.reason);
    return start(p, { kind, targetId: sid, ...(resumeId ? { remoteId: resumeId } : {}) }, async ({ signal, set }) => {
      const q = load(pid);
      const x = shotOf(q, sid);
      const outDir = abs(pid, 'incoming');
      let take;
      if (kind === 'tts') {
        const text = x.narration;
        const r = await models.generate({ kind, text, outDir }, { signal });
        mkdirSync(outDir, { recursive: true });
        const tmp = join(outDir, `${S.uid('tts')}.${/wav/.test(r.mimeType) ? 'wav' : /ogg|opus/.test(r.mimeType) ? 'ogg' : /mp4|m4a/.test(r.mimeType) ? 'm4a' : /aac/.test(r.mimeType) ? 'aac' : 'mp3'}`);
        writeFileSync(tmp, r.audio);
        take = takeOf(await adopt(pid, tmp, 'audio', true), 'ai', { model: r.model, text });
        mutate(pid, (n) => { shotOf(n, sid).voice = take; });
        return;
      }
      const st = models.state().find((y) => y.kind === kind);
      let r;
      let prompt;
      if (kind === 'image') {
        const refs = st.caps.imageRefs ? S.refsOf(q, x).map(S.refImage).filter(Boolean).slice(0, 6) : [];
        prompt = S.imagePrompt(q, x, refs.length > 0);
        r = await models.generate({ kind, prompt, ratio: q.ratio, refs: await dataUrls(q, refs.map((y) => y.file)), outDir }, { signal });
      } else {
        const plan = S.videoPlan(q, x, st.caps);
        prompt = S.videoPrompt(q, x, plan.mode);
        const [first, end] = resumeId ? [] : await Promise.all([plan.first, plan.end].map((f) => (f ? R.toDataUrl(ff(), abs(pid, f)) : '')));
        r = await models.generate({ kind, prompt, ratio: q.ratio, seconds: S.videoSeconds(x, st.caps), first, end, refs: resumeId ? [] : await dataUrls(q, plan.refs), outDir, taskId: resumeId }, { signal, onTask: (id) => set({ remoteId: id }) });
      }
      take = takeOf(await adopt(pid, r.file, kind, true), 'ai', { model: r.model, prompt });
      mutate(pid, (n) => addTake(shotOf(n, sid), kind, take));
    });
  }

  async function pick(kind, multi) {
    const ext = kind === 'visual' ? [...IMAGE_EXT, ...VIDEO_EXT] : kind === 'image' ? IMAGE_EXT : kind === 'audio' ? AUDIO_EXT : VIDEO_EXT;
    return o.dialog.open({ title: t('选择文件'), extensions: ext, multi: !!multi });
  }

  const exportsTmp = (pid, jid) => abs(pid, 'incoming', jid);
  function pngOf(dataUrl) {
    const m = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ''));
    if (!m || m[1].length > 30e6) throw err(t('图片内容不对，请重试'));
    return Buffer.from(m[1], 'base64');
  }

  const handlers = {
    async meta() {
      const st = models.state();
      let options = [];
      if (o.llm) { try { options = (await o.llm.options()).options; } catch (e) { o.log.warn('读取文字模型清单失败', { error: e && e.message }); } }
      return { version: o.version, models: st, text: { ready: !!o.llm, label: o.llm ? o.llm.label() : '', chosen: settings().textModel || '', options }, ffmpeg: !!o.ffmpeg() };
    },
    models: () => models.state(),
    'settings.text': ({ model }) => { o.writeJson(`${o.root}/settings.json`, { ...settings(), textModel: S.str(model, 200) }); return true; },

    'project.list': () => list(),
    'project.get': ({ id }) => view(load(id)),
    'project.create': (a) => save(S.newProject({ ...a, title: S.str(a && a.title, 60) || S.str(a && a.idea, 60).split('\n')[0].slice(0, 20) || t('未命名短片') })),
    'project.patch': ({ id, patch }) => { const p = load(id); S.patchProject(p, patch || {}); return save(p); },
    'project.remove': ({ id }) => {
      load(id);
      for (const e of running.values()) if (e.pid === id) e.ctrl.abort();
      rmSync(abs(id), { recursive: true, force: true });
      o.emit('changed', { id });
      return list();
    },

    'script.write': ({ id }) => {
      const p = load(id);
      if (!p.idea) throw err(t('先写下你想拍什么'));
      const llm = needLlm();
      start(p, { kind: 'script' }, async () => {
        const text = (await llm.text(S.scriptPrompt(p))).replace(/^```\w*\n?|```$/g, '').trim();
        if (!text) throw err(t('模型没有返回内容，请重试'));
        mutate(id, (q) => { q.prevScript = q.script; q.script = S.str(text, 20000); });
      });
      return view(load(id));
    },
    'script.restore': ({ id }) => { const p = load(id); if (typeof p.prevScript === 'string') [p.script, p.prevScript] = [p.prevScript, p.script]; return save(p); },
    'shots.write': ({ id }) => {
      const p = load(id);
      if (!p.script) throw err(t('先写好脚本，再拆分镜'));
      noLiveMedia(p);
      const llm = needLlm();
      start(p, { kind: 'shots' }, async () => {
        const json = await llm.json(S.shotsPrompt(p));
        mutate(id, (q) => {
          const refs = [...q.refs, ...S.refsFromModel(json, q)];
          const shots = S.shotsFromModel(json, { ...q, refs }, t);
          snapshot(q, 'shots');
          q.refs = refs; q.shots = shots;
        });
      });
      return view(load(id));
    },
    'shots.split': ({ id }) => {
      const p = load(id);
      noLiveMedia(p);
      const shots = S.splitScript(p.script, p.seconds);
      if (!shots.length) throw err(t('先写好脚本，再拆分镜'));
      snapshot(p, 'shots');
      p.shots = shots;
      return save(p);
    },
    'shots.revise': ({ id, instruction }) => {
      const p = load(id);
      const ask = S.str(instruction, 1000);
      if (!ask) throw err(t('先写下你想怎么改'));
      if (!p.shots.length) throw err(t('还没有分镜'));
      noLiveMedia(p);
      const llm = needLlm();
      start(p, { kind: 'revise' }, async () => {
        const json = await llm.json(S.revisePrompt(p, ask));
        mutate(id, (q) => { const shots = S.shotsFromModel(json, q, t, q.shots); snapshot(q, 'revise'); q.shots = shots; });
      });
      return view(load(id));
    },
    'shots.undo': ({ id }) => {
      const p = load(id);
      noLiveMedia(p);
      if (!p.undo) throw err(t('没有可以撤销的修改'));
      const u = p.undo;
      snapshot(p, 'undo');
      p.shots = u.shots; p.refs = u.refs;
      return save(p);
    },
    'shot.add': ({ id, after }) => {
      const p = load(id);
      if (p.shots.length >= S.MAX_SHOTS) throw err(t('一个项目最多 {n} 个镜头', { n: S.MAX_SHOTS }));
      const at = after ? p.shots.findIndex((s) => s.id === after) + 1 : p.shots.length;
      const s = S.newShot({});
      p.shots.splice(at, 0, s);
      return { project: save(p), shotId: s.id };
    },
    'shot.patch': ({ id, shotId, patch }) => { const p = load(id); S.patchShot(p, shotOf(p, shotId), patch || {}); return save(p); },
    'shot.move': ({ id, shotId, to }) => {
      const p = load(id);
      const s = shotOf(p, shotId);
      p.shots.splice(p.shots.indexOf(s), 1);
      p.shots.splice(Math.max(0, Math.min(p.shots.length, Number(to) || 0)), 0, s);
      return save(p);
    },
    'shot.remove': ({ id, shotId }) => {
      const p = load(id);
      const s = shotOf(p, shotId);
      if (p.jobs.some((j) => isLive(j) && (j.targetId === shotId || REPLACES.includes(j.kind)))) throw err(t('这一镜正在生成，请先停止再删除'));
      snapshot(p, 'remove');
      p.shots = p.shots.filter((x) => x !== s);
      return save(p);
    },
    'shot.polish': ({ id, shotId }) => {
      const p = load(id);
      const s = shotOf(p, shotId);
      if (!s.visual && !s.action) throw err(t('先写画面描述'));
      const llm = needLlm();
      start(p, { kind: 'polish', targetId: shotId }, async () => {
        const j = await llm.json(S.polishPrompt(p, s));
        mutate(id, (q) => { const x = shotOf(q, shotId); x.before = { visual: x.visual, action: x.action }; if (S.str(j.visual)) x.visual = S.str(j.visual, 2000); if (S.str(j.action)) x.action = S.str(j.action, 1000); });
      });
      return view(load(id));
    },
    'shot.unpolish': ({ id, shotId }) => { const p = load(id); const s = shotOf(p, shotId); if (s.before) { Object.assign(s, s.before); delete s.before; } return save(p); },

    'ref.add': ({ id, kind }) => { const p = load(id); const r = { id: S.uid('ref'), kind: S.REF_KINDS.includes(kind) ? kind : 'character', name: '', desc: '', images: [], imageId: '' }; p.refs.push(r); return { project: save(p), refId: r.id }; },
    'ref.patch': ({ id, refId, patch }) => { const p = load(id); const r = refOf(p, refId); if ('name' in patch) r.name = S.str(patch.name, 40); if ('desc' in patch) r.desc = S.str(patch.desc, 600); if (S.REF_KINDS.includes(patch.kind)) r.kind = patch.kind; return save(p); },
    'ref.remove': ({ id, refId }) => {
      const p = load(id);
      refOf(p, refId);
      snapshot(p, 'remove');
      p.refs = p.refs.filter((r) => r.id !== refId);
      p.shots = p.shots.map((s) => ({ ...s, refIds: s.refIds.filter((x) => x !== refId) }));
      return save(p);
    },
    'ref.generate': ({ id, refId }) => {
      const p = load(id);
      const r = refOf(p, refId);
      const m = models.state().find((x) => x.kind === 'image');
      if (!m.usable) throw err(m.note);
      if (!r.desc) throw err(t('先写清楚外观描述'));
      start(p, { kind: 'refimage', targetId: refId }, async ({ signal }) => {
        const q = load(id);
        const x = refOf(q, refId);
        const prompt = S.refPrompt(q, x);
        const g = await models.generate({ kind: 'image', prompt, ratio: x.kind === 'character' ? '3:4' : x.kind === 'prop' ? '1:1' : q.ratio, refs: [], outDir: abs(id, 'incoming') }, { signal });
        const take = takeOf(await adopt(id, g.file, 'image', true), 'ai', { model: g.model, prompt });
        mutate(id, (n) => addTake(refOf(n, refId), 'image', take));
      });
      return view(load(id));
    },
    'ref.import': async ({ id, refId }) => {
      const [f] = await pick('image');
      if (!f) return view(load(id));
      const take = takeOf(await adopt(id, f, 'image'), 'upload', { name: basename(f) });
      const p = load(id);
      const r = refOf(p, refId);
      addTake(r, 'image', take);
      if (!r.name) r.name = basename(f, extname(f)).slice(0, 40);
      return save(p);
    },

    'take.generate': ({ id, shotId, kind }) => { generate(id, shotId, ['image', 'video', 'tts'].includes(kind) ? kind : 'image'); return view(load(id)); },
    /** 只补还没有的；返回真正提交了几个、跳过的原因 */
    'take.batch': ({ id, kind }) => {
      const p = load(id);
      const has = (s) => (kind === 'tts' ? !s.narration || (s.voice && !S.voiceStale(s)) : kind === 'image' ? s.images.length || s.videos.length : s.videos.length);
      let started = 0;
      const skipped = [];
      p.shots.forEach((s, i) => {
        if (has(s) || findLive(p, kind, s.id)) return;
        try { generate(id, s.id, kind); started++; } catch (e) { skipped.push({ index: i + 1, reason: e.message }); }
      });
      return { project: view(load(id)), started, skipped };
    },
    'take.import': async ({ id, shotId, kind }) => {
      const [f] = await pick(kind === 'audio' ? 'audio' : 'visual');
      if (!f) return view(load(id));
      const k = kind === 'audio' ? 'audio' : visualKind(f);
      const take = takeOf(await adopt(id, f, k), 'upload', { name: basename(f) });
      const p = load(id);
      const s = shotOf(p, shotId);
      if (k === 'audio') s.voice = take;
      else { addTake(s, k, take); if (k === 'image') s.show = 'image'; else s.duration = Math.min(60, Math.max(1, Math.round(take.duration * 10) / 10)) || s.duration; }
      return save(p);
    },
    /** 一次选多个文件，按选择顺序各建一镜 */
    'shots.import': async ({ id }) => {
      const files = await pick('visual', true);
      const failed = [];
      for (const f of files) {
        try {
          const k = visualKind(f);
          const take = takeOf(await adopt(id, f, k), 'upload', { name: basename(f) });
          mutate(id, (p) => {
            if (p.shots.length >= S.MAX_SHOTS) throw err(t('一个项目最多 {n} 个镜头', { n: S.MAX_SHOTS }));
            const s = S.newShot({ title: basename(f, extname(f)), duration: k === 'video' ? take.duration : 4 });
            addTake(s, k, take);
            if (k === 'image') s.show = 'image';
            p.shots.push(s);
          });
        } catch (e) { failed.push(message(e)); }
      }
      return { project: view(load(id)), added: files.length - failed.length, failed };
    },
    /** 界面画好的文字卡 */
    'take.card': async ({ id, shotId, png, text }) => {
      const file = mediaName('card', 'png');
      const data = pngOf(png);
      mkdirSync(abs(id, 'media'), { recursive: true });
      writeFileSync(abs(id, file), data);
      const thumb = await thumbOf(id, file, false);
      const p = load(id);
      const s = shotOf(p, shotId);
      addTake(s, 'image', takeOf({ file, thumb }, 'card', { name: S.str(text, 80) }));
      s.show = 'image';
      s.motion = 'none';
      return save(p);
    },
    /** 用上一镜的最后一帧作这一镜的图片：两镜动作能接上 */
    'take.lastFrame': async ({ id, shotId }) => {
      const p = load(id);
      const i = p.shots.indexOf(shotOf(p, shotId));
      const prev = i > 0 && S.picked(p.shots[i - 1], 'video');
      if (!prev) throw err(t('上一镜还没有视频'));
      const before = p.shots[i - 1];
      const file = mediaName('frame', 'png');
      const info = await R.probe(ff(), abs(id, prev.file));
      await R.lastFrame(ff(), abs(id, prev.file), abs(id, file), Math.min(info.duration, before.trimStart + S.nominalShot(before)));
      const thumb = await thumbOf(id, file, false);
      const q = load(id);
      addTake(shotOf(q, shotId), 'image', takeOf({ file, thumb }, 'frame', {}));
      return save(q);
    },
    'take.pick': ({ id, shotId, refId, kind, takeId }) => {
      const p = load(id);
      const x = refId ? refOf(p, refId) : shotOf(p, shotId);
      const arr = kind === 'video' ? x.videos : x.images;
      if (!arr.some((k) => k.id === takeId)) throw err(t('这个版本已经不在了'));
      if (kind === 'video') { x.videoId = takeId; x.trimStart = 0; x.show = 'video'; } else x.imageId = takeId;
      return save(p);
    },
    /** 只从列表移除；文件留到项目删除，撤销和旧成片都可能还要用 */
    'take.remove': ({ id, shotId, refId, kind, takeId }) => {
      const p = load(id);
      const x = refId ? refOf(p, refId) : shotOf(p, shotId);
      if (kind === 'audio') x.voice = null;
      else if (kind === 'video') { x.videos = x.videos.filter((k) => k.id !== takeId); if (x.videoId === takeId) x.videoId = (x.videos[0] || {}).id || ''; } else { x.images = x.images.filter((k) => k.id !== takeId); if (x.imageId === takeId) x.imageId = (x.images[0] || {}).id || ''; }
      return save(p);
    },

    'music.import': async ({ id }) => {
      const [f] = await pick('audio');
      if (!f) return view(load(id));
      const a = await adopt(id, f, 'audio');
      const p = load(id);
      p.music = takeOf(a, 'upload', { name: basename(f), volume: p.music ? p.music.volume : 0.25 });
      return save(p);
    },
    'music.generate': ({ id, prompt }) => {
      const p = load(id);
      const m = models.state().find((x) => x.kind === 'music');
      if (!m.usable) throw err(m.note);
      const want = S.str(prompt, 500);
      if (!want) throw err(t('先写想要什么感觉的配乐'));
      start(p, { kind: 'music' }, async ({ signal }) => {
        const r = await models.generate({ kind: 'music', prompt: `${want}\n纯音乐，无人声。`, seconds: Math.round(Math.min(180, Math.max(10, S.timeline(load(id)).total || p.seconds))), outDir: abs(id, 'incoming') }, { signal });
        const a = await adopt(id, r.file, 'audio', true);
        mutate(id, (q) => { q.music = takeOf(a, 'ai', { name: want.slice(0, 40), model: r.model, volume: q.music ? q.music.volume : 0.25 }); });
      });
      return view(load(id));
    },
    'music.remove': ({ id }) => { const p = load(id); p.music = null; return save(p); },

    'job.cancel': ({ id, jobId }) => { const e = running.get(jobId); if (e && e.pid === id) e.ctrl.abort(); return view(load(id)); },
    'job.dismiss': ({ id, jobId }) => { const p = load(id); p.jobs = p.jobs.filter((j) => j.id !== jobId || isLive(j)); return save(p); },
    'job.resume': ({ id, jobId }) => {
      const j = load(id).jobs.find((x) => x.id === jobId);
      if (!j || !j.remoteId || isLive(j)) throw err(t('这条任务没有可以继续查询的编号'));
      if (!models.canResume()) throw err(t('视频服务已经换过，查不到原来的任务。请把默认视频服务换回去再查'));
      generate(id, j.targetId, 'video', j.remoteId);
      return view(load(id));
    },

    /** overlays：{镜头id: [字幕图 data URL…]}，顺序与时间线的 cues 一致 */
    'export.start': ({ id, quality, overlays }) => {
      const p = load(id);
      const tl = S.timeline(p);
      if (!tl.items.length) throw err(t('还没有任何画面，先给镜头配上图片或视频'));
      const bin = ff();
      const q = quality === 'draft' ? 'draft' : 'full';
      const [w, h] = S.RATIOS[p.ratio];
      const k = q === 'draft' ? 0.5 : 1;
      const tag = S.uid('exp');
      const capDir = exportsTmp(id, `${tag}-cap`);
      const segments = tl.items.map((it, i) => {
        const s = shotOf(p, it.id);
        const next = tl.items[i + 1] && shotOf(p, tl.items[i + 1].id);
        const png = (overlays && overlays[it.id]) || [];
        if (it.cues.length !== png.length) throw err(t('内容刚刚有改动，请再点一次导出'));
        mkdirSync(capDir, { recursive: true });
        const cues = it.cues.map((c, j) => { const f = join(capDir, `${i}-${j}.png`); writeFileSync(f, pngOf(png[j])); return { ...c, png: f }; });
        if (!existsSync(abs(id, it.file))) throw err(t('第 {n} 镜的素材文件不见了，请重新选择画面', { n: it.index }));
        return { kind: it.kind, file: abs(id, it.file), dur: it.dur, trimStart: s.trimStart, motion: s.motion, clipVolume: s.clipVolume, voice: s.voice ? abs(id, s.voice.file) : '', cues, fadeIn: i > 0 && s.transition === 'fade', fadeOut: !!next && next.transition === 'fade' };
      });
      start(p, { kind: 'export', progress: 0 }, async ({ signal, set }) => {
        try {
          const file = `exports/${tag}.mp4`;
          const r = await R.render({ ffmpeg: bin, segments, music: p.music ? { file: abs(id, p.music.file), volume: p.music.volume } : null, W: w * k, H: h * k, fit: p.fit, quality: q, tmp: exportsTmp(id, tag), out: abs(id, file), signal, onProgress: (d, n) => set({ progress: d / n }) });
          const text = S.srt(tl);
          if (text) writeFileSync(abs(id, `exports/${tag}.srt`), text);
          mutate(id, (n) => { n.exports.unshift({ id: tag, file, srt: text ? `exports/${tag}.srt` : '', quality: q, width: w * k, height: h * k, duration: r.duration, shots: segments.length, size: statSync(abs(id, file)).size, at: Date.now() }); });
        } finally { rmSync(capDir, { recursive: true, force: true }); }
      });
      return view(load(id));
    },
    'export.save': async ({ id, exportId, srt }) => {
      const p = load(id);
      const x = p.exports.find((e) => e.id === exportId);
      const src = x && (srt ? x.srt : x.file);
      if (!src || !existsSync(abs(id, src))) throw err(t('文件已经不在了，请重新导出'));
      const to = await o.dialog.save({ title: t('保存到'), name: `${(p.title || 'video').replace(/[\\/:*?"<>|\n]/g, '_')}.${srt ? 'srt' : 'mp4'}` });
      if (!to) return { path: '' };
      if (resolve(to).startsWith(resolve(abs(id)) + sep)) throw err(t('请换一个项目以外的文件夹'));
      copyFileSync(abs(id, src), to);
      return { path: to };
    },
    'export.reveal': ({ path }) => { if (existsSync(String(path || ''))) o.shell.reveal(String(path)); return true; },
    'export.remove': ({ id, exportId }) => {
      const p = load(id);
      const x = p.exports.find((e) => e.id === exportId);
      if (x) { rmSync(abs(id, x.file), { force: true }); if (x.srt) rmSync(abs(id, x.srt), { force: true }); p.exports = p.exports.filter((e) => e !== x); }
      return save(p);
    },
  };
  function settings() { return o.readJson(`${o.root}/settings.json`, {}) || {}; }

  return {
    handlers, recover, settings,
    /** 停用（升级 / 卸载）：停掉还在跑的任务，记成已停止 */
    async stop() {
      closed = true;
      queue.length = 0;
      for (const e of running.values()) e.ctrl.abort();
      const end = Date.now() + 3000;
      while (running.size && Date.now() < end) await new Promise((r) => setTimeout(r, 50));
    },
  };
}

module.exports = { createDirector };
