/** 视频导演台：数据整理、提交前检查、字幕与时间线、模型网关、任务恢复、真实 ffmpeg 合成。 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const req = createRequire(import.meta.url);
const B = '../solutions/workbench-video-director/src/main/';
const S = req(`${B}story.cjs`);
const R = req(`${B}render.cjs`);
const { createModels } = req(`${B}models.cjs`);
const { createDirector } = req(`${B}director.cjs`);
const t = (s, p) => s.replace(/\{(\w+)\}/g, (m, k) => (p && p[k] != null ? String(p[k]) : m));
const log = { warn() {}, info() {} };
const ffmpeg = spawnSync('ffmpeg', ['-version']).status === 0 ? 'ffmpeg' : '';
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const until = async (fn, ms = 20000) => { const end = Date.now() + ms; for (;;) { const v = fn(); if (v) return v; if (Date.now() > end) throw new Error('timeout'); await new Promise((r) => setTimeout(r, 20)); } };

const FULL = { image: { usable: true, caps: { imageRefs: true } }, video: { usable: true, caps: { videoRefs: true, endFrame: true, minSeconds: 4, maxSeconds: 15 } }, tts: { usable: true, caps: {} }, music: { usable: true, caps: {} } };

test('字幕：长旁白拆成多屏，时间连续、总长等于旁白；小数点和英文词不拆开', () => {
  const cues = S.captionCues('天刚亮，城市慢慢醒来。第一家早餐店亮起了灯，热气从蒸笼里冒出来，一天就这样开始了。', 8, '9:16');
  assert.ok(cues.length >= 3);
  assert.equal(cues[0].from, 0);
  assert.equal(cues.at(-1).to, 8);
  cues.slice(1).forEach((c, i) => assert.equal(c.from, cues[i].to));
  assert.ok(cues.every((c) => c.text.length <= 18 && c.text));
  const en = S.captionCues('Prices went up 3.5 percent this year, and nobody noticed until the very end of the season.', 6, '16:9');
  assert.ok(en.some((c) => c.text.includes('3.5 percent')));
  assert.equal(en.map((c) => c.text).join(' ').replace(/[,.]/g, ''), 'Prices went up 35 percent this year and nobody noticed until the very end of the season');
  assert.deepEqual(S.captionCues('', 5, '16:9'), []);
});

test('AI 改分镜：保留镜头的素材不丢，漏写的字段不被清空，新增和删除生效', () => {
  const p = S.newProject({ idea: 'x' });
  p.refs = [{ id: 'ref_a', name: '小林', kind: 'character', desc: '', images: [], imageId: '' }];
  p.shots = [S.newShot({ title: 'A', visual: '远景', narration: '你好' }), S.newShot({ title: 'B', visual: '近景' })];
  p.shots[0].images = [{ id: 'tak_1', file: 'media/a.png' }]; p.shots[0].imageId = 'tak_1';
  const out = S.shotsFromModel({ shots: [{ title: '新', visual: '航拍', refs: ['小林', '不存在'] }, { id: p.shots[0].id, duration: 8 }] }, p, t, p.shots);
  assert.equal(out.length, 2);
  assert.deepEqual(out[0].refIds, ['ref_a']);
  assert.equal(out[1].id, p.shots[0].id);
  assert.equal(out[1].imageId, 'tak_1');
  assert.equal(out[1].visual, '远景');
  assert.equal(out[1].narration, '你好');
  assert.equal(out[1].duration, 8);
  assert.throws(() => S.shotsFromModel({ shots: [] }, p, t), /没有给出分镜/);
});

test('提交前检查：没配模型、没写描述、时长超出、尾帧条件都说清楚', () => {
  const p = S.newProject({});
  p.shots = [S.newShot({ visual: '海边', duration: 20 }), S.newShot({})];
  const [a, b] = p.shots;
  assert.deepEqual([S.check(p, a, 'image', { usable: false, note: '没配', caps: {} }, t).fix, S.check(p, b, 'image', FULL.image, t).fix], ['model', 'text']);
  const c = S.check(p, a, 'video', FULL.video, t);
  assert.ok(c.ok);
  assert.ok(c.notes.some((n) => n.includes('一次最多 15 秒')));
  assert.equal(S.videoSeconds(a, FULL.video.caps), 15);
  a.images = [{ id: 'i', file: 'media/i.png' }]; a.imageId = 'i'; a.endFrame = true;
  assert.ok(S.check(p, a, 'video', FULL.video, t).notes.some((n) => n.includes('下一镜还没有图片')));
  b.images = [{ id: 'j', file: 'media/j.png' }]; b.imageId = 'j';
  assert.deepEqual(S.videoPlan(p, a, FULL.video.caps), { mode: 'first', first: 'media/i.png', end: 'media/j.png', refs: [] });
  assert.equal(S.check(p, b, 'tts', FULL.tts, t).ok, false);
});

test('时间线：旁白比镜头长就延长；没画面的镜头列出来不进成片；SRT 时间累加', () => {
  const p = S.newProject({});
  p.shots = [S.newShot({ duration: 3, narration: '第一句。' }), S.newShot({}), S.newShot({ duration: 2, narration: '第二句。' })];
  for (const i of [0, 2]) { p.shots[i].images = [{ id: 'x', file: 'a.png' }]; p.shots[i].imageId = 'x'; }
  p.shots[0].voice = { file: 'v.mp3', duration: 4.7, source: 'ai', text: '第一句。' };
  const tl = S.timeline(p);
  assert.equal(tl.items[0].dur, 5);
  assert.deepEqual(tl.missing.map((x) => x.index), [2]);
  assert.equal(tl.total, 7);
  assert.match(S.srt(tl), /2\n00:00:05,000 --> 00:00:07,000\n第二句/);
  assert.equal(S.voiceStale(p.shots[0]), false);
  p.shots[0].narration = '改了';
  assert.equal(S.voiceStale(p.shots[0]), true);
});

const kinds = (over) => ['image', 'video', 'tts', 'music'].map((kind) => ({ kind, activeProvider: null, providers: [{ id: 'fal', label: 'fal.ai', configured: false }], ...(over[kind] || {}) }));

test('模型网关：状态不含密钥；没配置时说明；自定义图片服务不带参考图；fal 首尾帧用 startend', async () => {
  const seen = [];
  const custom = { activeProvider: 'mine', activeModel: 'm1', providers: [{ id: 'mine', label: '我的服务', custom: true, configured: true, keys: [{ masked: 'sk-***' }] }] };
  const make = (over) => createModels({ t, log, readState: () => kinds(over), runFal: async (q) => { seen.push(q); return { files: ['/x/a.png'], model: 'm1' }; }, tts: async () => ({ ok: false, error: 'HTTP 500' }) });
  const none = make({}).state();
  assert.ok(none.every((x) => !x.usable && x.note));
  const m = make({ image: custom });
  assert.ok(!JSON.stringify(m.state()).includes('sk-'));
  assert.equal(m.state()[0].caps.imageRefs, false);
  await m.generate({ kind: 'image', prompt: 'p', ratio: '9:16', refs: ['data:image/jpeg;base64,xx'], outDir: '/x' });
  assert.equal(seen[0].capability, 't2i');
  assert.deepEqual([seen[0].width, seen[0].height], [1440, 2560]);
  const fal = { activeProvider: 'fal', providers: [{ id: 'fal', label: 'fal.ai', configured: true }] };
  await make({ video: fal }).generate({ kind: 'video', prompt: 'p', ratio: '16:9', seconds: 5, first: 'data:a', end: 'data:b', outDir: '/x' });
  assert.equal(seen[1].capability, 'startend');
  assert.equal(seen[1].endImageUrl, 'data:b');
  const edge = { activeProvider: 'edge', providers: [{ id: 'edge', label: 'Edge', configured: true }] };
  assert.equal(make({ tts: edge }).state().find((x) => x.kind === 'tts').usable, false); // 旧宿主的配音通道不认内置引擎
  let ttsCalls = 0;
  const M = createModels({ t: (k, p) => k.replace(/\{(\w+)\}/g, (_, x) => p[x]), log: { warn() {}, info() {} }, readState: () => [{ kind: 'tts', ...edge }], ttsReady: () => true, tts: async () => { ttsCalls += 1; return { ok: false, error: "[404:tts_backend_unknown] unknown TTS backend 'edge'" }; } });
  assert.equal(M.state().find((x) => x.kind === 'tts').usable, true);
  await assert.rejects(M.generate({ kind: 'tts', text: 'x' }), /Edge.*换一个服务/);
  assert.equal(M.state().find((x) => x.kind === 'tts').usable, false); // 知道用不了以后不再显示可用
  assert.equal(ttsCalls, 1);
  await assert.rejects(make({ tts: { activeProvider: 'v', providers: [{ id: 'v', label: 'V', configured: true, custom: true }] } }).generate({ kind: 'tts', text: 'x' }), /配音没有成功/);
  await assert.rejects(make({}).generate({ kind: 'video', prompt: 'p' }), /还没有配置/);
});

test('Seedance 直连：带首尾帧建任务、记任务编号、下载；凭编号继续查不会重复建任务；审核和下载中断分开说', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'vd-sd-'));
  const calls = [];
  let poll = 0;
  let mode = 'ok';
  const res = (status, body) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });
  const fetch = async (url, init = {}) => {
    calls.push([init.method || 'GET', url]);
    if (init.method === 'POST') { const b = JSON.parse(init.body); assert.deepEqual(b.content.slice(1).map((x) => x.role), ['first_frame', 'last_frame']); return mode === 'blocked' ? res(400, { error: { code: 'InputTextSensitiveContentDetected', message: 'x' } }) : res(200, { id: 'cgt-1' }); }
    if (url.includes('/tasks/')) return ++poll < 2 ? res(200, { status: 'running' }) : res(200, { status: 'succeeded', content: { video_url: 'https://cdn.example/v.mp4' } });
    return mode === 'broken' ? res(500, '') : res(200, 'video-bytes');
  };
  const m = createModels({ t, log, fetch, sleep: async () => {}, runFal: async () => ({}), seedance: () => ({ apiKey: 'k' }), readState: () => kinds({ video: { activeProvider: 'seedance', activeModel: 'doubao-seedance-2-0-fast-260128', providers: [{ id: 'seedance', label: 'Seedance', configured: true }] } }) });
  const ids = [];
  const q = { kind: 'video', prompt: 'p', ratio: '16:9', seconds: 5, first: 'data:image/jpeg;base64,a', end: 'data:image/jpeg;base64,b', outDir: dir };
  const r = await m.generate(q, { onTask: (id) => ids.push(id) });
  assert.equal(readFileSync(r.file, 'utf8'), 'video-bytes');
  assert.deepEqual(ids, ['cgt-1']);
  mode = 'broken';
  await assert.rejects(m.generate({ ...q, taskId: 'cgt-1' }), (e) => e.code === 'UNKNOWN' && /继续查询/.test(e.message));
  assert.equal(calls.filter(([x]) => x === 'POST').length, 1);
  mode = 'blocked';
  await assert.rejects(m.generate(q), /内容审核/);
  assert.ok(m.canResume());
  rmSync(dir, { recursive: true, force: true });
});

function bench({ models, llm, pick = [], root = mkdtempSync(join(tmpdir(), 'vd-')) } = {}) {
  const at = (rel) => join(root, rel);
  const d = createDirector({
    t, root: 'video-director', version: '1', log, emit() {}, dataPath: at,
    readJson: (rel, dflt) => (existsSync(at(rel)) ? JSON.parse(readFileSync(at(rel), 'utf8')) : dflt),
    writeJson: (rel, v) => { mkdirSync(dirname(at(rel)), { recursive: true }); writeFileSync(at(rel), JSON.stringify(v)); },
    models: models || { state: () => ['image', 'video', 'tts', 'music'].map((kind) => ({ kind, label: kind, service: 'S', note: '', ...FULL[kind] })), generate: async () => { throw new Error('x'); }, canResume: () => true },
    llm, ffmpeg: () => ffmpeg, dialog: { open: async () => pick.splice(0), save: async () => join(root, 'saved.mp4') }, shell: { reveal() {} },
  });
  return { d, h: d.handlers, root, done: () => rmSync(root, { recursive: true, force: true }) };
}
const settled = (b, id) => until(() => { const p = b.h['project.get']({ id }); return p.jobs.every((j) => !['queued', 'running'].includes(j.status)) && p; }, 60000);

test('写脚本 → 拆分镜 → AI 修改 → 撤销；失败的任务留下原因；项目 id 不能跳出数据目录', async () => {
  const replies = [{ refs: [{ kind: 'character', name: '小林', desc: '短发' }], shots: [{ title: '一', visual: 'v1', narration: 'n1', refs: ['小林'] }, { title: '二', visual: 'v2' }] }];
  const llm = { text: async () => '第一段\n\n第二段', json: async () => { if (!replies.length) throw new Error('模型挂了'); return replies.shift(); }, label: () => 'm', options: async () => ({ options: [] }) };
  const b = bench({ llm });
  const { id } = b.h['project.create']({ idea: '面包店' });
  b.h['script.write']({ id });
  let p = await settled(b, id);
  assert.equal(p.script, '第一段\n\n第二段');
  b.h['shots.write']({ id });
  p = await settled(b, id);
  assert.deepEqual([p.shots.length, p.refs.length, p.shots[0].refIds.length], [2, 1, 1]);
  replies.push({ shots: [{ id: p.shots[1].id }] });
  b.h['shots.revise']({ id, instruction: '删掉第一镜' });
  p = await settled(b, id);
  assert.deepEqual(p.shots.map((s) => s.title), ['二']);
  p = b.h['shots.undo']({ id });
  assert.deepEqual(p.shots.map((s) => s.title), ['一', '二']);
  b.h['shots.revise']({ id, instruction: 'x' });
  p = await settled(b, id);
  assert.equal(p.jobs.find((j) => j.kind === 'revise').error, '模型挂了');
  assert.equal(p.shots.length, 2);
  assert.throws(() => b.h['project.get']({ id: '../../x' }), /找不到/);
  b.done();
});

test('重启后没跑完的任务标成不确定、不自动重提；有任务编号的可以继续查询', () => {
  const b = bench();
  const { id } = b.h['project.create']({ idea: 'a' });
  b.h['shot.add']({ id });
  const f = join(b.root, 'video-director/projects', id, 'project.json');
  const raw = JSON.parse(readFileSync(f, 'utf8'));
  const sid = raw.shots[0].id;
  raw.jobs = [{ id: 'job_a', kind: 'video', targetId: sid, status: 'running', remoteId: 'cgt-9' }, { id: 'job_b', kind: 'image', targetId: sid, status: 'running' }, { id: 'job_c', kind: 'tts', targetId: sid, status: 'queued' }];
  writeFileSync(f, JSON.stringify(raw));
  b.d.recover();
  const p = b.h['project.get']({ id });
  assert.deepEqual(p.jobs.map((j) => j.status), ['unknown', 'unknown', 'cancelled']);
  assert.match(p.jobs[0].error, /继续查询/);
  assert.match(p.jobs[1].error, /再次计费/);
  assert.throws(() => b.h['job.resume']({ id, jobId: 'job_b' }), /没有可以继续查询/);
  b.done();
});

test('整条流程（真实 ffmpeg）：生成图片和配音、导入带声音的视频、文字卡、字幕、淡入淡出、配乐 → MP4 规格和时长正确', { skip: !ffmpeg && '需要 ffmpeg' }, async () => {
  const src = mkdtempSync(join(tmpdir(), 'vd-src-'));
  const mk = (name, ...a) => { const f = join(src, name); const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...a, f]); assert.equal(r.status, 0, String(r.stderr)); return f; };
  const img = mk('gen.png', '-f', 'lavfi', '-i', 'testsrc=s=640x360:d=1', '-frames:v', '1');
  const clip = mk('clip.mp4', '-f', 'lavfi', '-i', 'testsrc=s=320x240:r=24:d=1', '-f', 'lavfi', '-i', 'sine=d=1', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest');
  const wav = mk('v.wav', '-f', 'lavfi', '-i', 'sine=f=300:d=2.2');
  const bgm = mk('bgm.mp3', '-f', 'lavfi', '-i', 'sine=f=200:d=1');
  let peak = 0;
  let now = 0;
  const models = {
    state: () => ['image', 'video', 'tts', 'music'].map((kind) => ({ kind, label: kind, service: 'S', note: '', ...FULL[kind] })),
    canResume: () => true,
    generate: async (q) => {
      now++; peak = Math.max(peak, now);
      await new Promise((r) => setTimeout(r, 30));
      now--;
      if (q.kind === 'tts') return { audio: readFileSync(wav), mimeType: 'audio/wav', model: 'v' };
      const out = mk(`copy-${Math.random()}.png`, '-i', img);
      return { file: out, model: 'm' };
    },
  };
  const pick = [];
  const b = bench({ models, pick });
  const { id } = b.h['project.create']({ idea: 'a', ratio: '9:16', script: '第一段的旁白。\n第二段的旁白。\n第三段的旁白。' });
  let p = b.h['shots.split']({ id });
  const [s1, s2, s3] = p.shots.map((s) => s.id);
  for (const s of [s1, s2, s3]) b.h['shot.patch']({ id, shotId: s, patch: { duration: 1.5, transition: 'fade' } });
  const batch = b.h['take.batch']({ id, kind: 'image' });
  assert.equal(batch.started, 3);
  await settled(b, id);
  assert.equal(peak, 2);
  assert.ok(existsSync(b.h['project.get']({ id }).shots[0].images[0].thumbPath));
  b.h['take.generate']({ id, shotId: s1, kind: 'tts' });
  await settled(b, id);
  pick.push(clip);
  p = await b.h['take.import']({ id, shotId: s2 });
  assert.equal(p.shots[1].show, 'video');
  b.h['shot.patch']({ id, shotId: s2, patch: { duration: 2 } }); // 比素材长：停在最后一帧
  p = await b.h['take.lastFrame']({ id, shotId: s3 });
  assert.equal(p.shots[2].images.length, 2);
  p = await b.h['take.card']({ id, shotId: s3, png: PNG, text: '完' });
  assert.equal(p.shots[2].images.length, 3);
  pick.push(bgm);
  await b.h['music.import']({ id });
  pick.push(join(src, 'none.txt'));
  await assert.rejects(b.h['take.import']({ id, shotId: s1 }), /不支持这种文件/);
  p = b.h['project.get']({ id });
  assert.throws(() => b.h['export.start']({ id, quality: 'draft', overlays: {} }), /再点一次导出/);
  const overlays = Object.fromEntries(p.timeline.items.map((x) => [x.id, x.cues.map(() => PNG)]));
  b.h['export.start']({ id, quality: 'draft', overlays });
  p = await settled(b, id);
  assert.equal(p.jobs.find((j) => j.kind === 'export').error, '');
  assert.equal(p.exports.length, 1);
  const info = await R.probe(ffmpeg, p.exports[0].path);
  assert.deepEqual([info.width, info.height, info.hasAudio], [540, 960, true]);
  assert.ok(Math.abs(info.duration - p.timeline.total) < 0.1, `${info.duration} / ${p.timeline.total}`);
  assert.ok(Math.abs(p.timeline.total - (2.5 + 2 + 1.5)) < 0.05);
  const saved = await b.h['export.save']({ id, exportId: p.exports[0].id });
  assert.ok(existsSync(saved.path));
  b.h['project.remove']({ id });
  assert.equal(b.h['project.list']().length, 0);
  b.done();
  rmSync(src, { recursive: true, force: true });
});
