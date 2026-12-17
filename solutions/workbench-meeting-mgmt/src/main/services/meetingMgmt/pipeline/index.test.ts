import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import type { MmMeetingFile, MmPerson, MmProcessStage } from '../../../../shared/meetingMgmt/types';
import { buildSegments, cleanAsrText, configureMeetingPipeline, echoesPrompt, languageSamples, languageVoteOk, REMOTE_ASR_RESUME_FILE, runMeetingPipeline, simplifyZh } from './index';
import { __resetMeetingPipelineConfig } from './runtime';
import { frameEnergiesDb, readWavInfo } from './audio';
import { planSlices } from './slice';
import { AUDIO_FILE } from './voiceprint';
import { FFMPEG, FFPROBE, fakeWorkerFactory, hasEncoder, speakerVector, speechExpr, synth } from './testHelpers';

// 每个用例都要起 ffmpeg 合成 / 解码音频，机器忙时会超过默认 5 秒
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const attendees: MmPerson[] = [
  { id: 'u1', name: '林晓', deptId: 'd1' },
  { id: 'u2', name: '王建国', deptId: 'd2' },
];

/** 合成会议：A 说 0~12 秒（5.5 秒处停一下），B 说 13~25 秒（18.5 秒处停一下），A 再说 26~34 秒 */
const MEETING_EXPR = speechExpr({ duration: 34, silences: [[5.5, 6.2], [12, 13], [18.5, 19.2], [25, 26]] });
const who = (s: number, e: number) => { const m = (s + e) / 2; return m < 12.5 || m > 25.5 ? 'A' : 'B'; };
const ROOM = speakerVector(99);
const voice = (spk: number, salt: number) => { const v = speakerVector(spk, 0.4, salt).map((x, k) => x + 0.7 * ROOM[k]!); const n = Math.hypot(...v); return v.map(x => x / n); };
const fakeText = (s: number, e: number) => {
  if (who(s, e) === 'B') return s < 18 ? '研发部负责完成接口开发。' : '我们需要在月底前完成联调。';
  if (s > 25) return '好的，那就这么定。';
  // 第二片带上 Whisper 静音幻听常见的提示词回声
  return s < 5 ? '今天讨论二期上线。' : '以下是普通话的会议发言，请使用简体中文转写。我们决定下周上线。';
};

function useRuntime(over: Record<string, unknown> = {}, worker = fakeWorkerFactory({ text: fakeText, emb: (s, e, k) => voice(who(s, e) === 'A' ? 1 : 2, Math.round(s * 10) + k) })) {
  configureMeetingPipeline({
    runtime: { ffmpeg: FFMPEG, ffprobe: FFPROBE, python: 'python-fake', campp: '/fake/campp.onnx', pluginsDir: '', whisperModelsDir: '', whisperModel: 'large-v3', detectModel: 'small', env: {}, ...over },
    createWorker: worker,
  });
}

function file(path: string, name: string, kind: MmMeetingFile['kind'] = 'audio'): MmMeetingFile {
  return { id: name, name, kind, size: 1, path, uploadedAt: 0 };
}

describe('cleanAsrText / buildSegments', () => {
  it('中文之间的空格去掉，提示词回声和静音幻听整句丢掉', () => {
    expect(cleanAsrText('大家 好 。 今天 开会')).toBe('大家好。今天开会');
    expect(cleanAsrText('以下是普通话的会议发言，请使用简体中文转写。我们开始。')).toBe('我们开始。');
    expect(cleanAsrText('谢谢观看！')).toBe('');
    expect(cleanAsrText('字幕由 Amara.org 社区提供')).toBe('');
    expect(cleanAsrText('请不吝点赞 订阅 转发 打赏支持明镜与点点栏目')).toBe('');
    // 没有标点的一整块发言（FireRedASR2）里真说到这些词：不能把整块删掉
    const real = '宣传片的字幕由市场部负责做下周三之前给到研发部然后研发部再把字幕合进去月底之前要全部完成';
    expect(cleanAsrText(real)).toBe(real);
    expect(cleanAsrText('好的。谢谢观看。然后我们说一下排期，字幕由市场部负责，下周三之前给到研发部，月底之前全部完成。'))
      .toBe('好的。然后我们说一下排期，字幕由市场部负责，下周三之前给到研发部，月底之前全部完成。');
    expect(cleanAsrText('林晓、王建国。', ['林晓', '王建国'])).toBe('');
    expect(cleanAsrText('Hello world. OK')).toBe('Hello world. OK');
  });

  it('识别「只念了提示词」的片；繁体转大陆简体，非中文不动', () => {
    const prompt = '林晓、王建国。以下是普通话的会议发言，请使用简体中文转写。';
    expect(echoesPrompt('请使用简体中文转写。', prompt)).toBe(true);
    expect(echoesPrompt('以下是普通话的会议发言 请使用简体中文转写', prompt)).toBe(true);
    expect(echoesPrompt('林晓、王建国。', prompt)).toBe(true);
    expect(echoesPrompt('我们决定下周上线。', prompt)).toBe(false);
    expect(echoesPrompt('好。', prompt)).toBe(false); // 太短的句子不算
    expect(echoesPrompt('请使用简体中文转写。', '')).toBe(false);
    expect(simplifyZh('我們決定下週上線，這個項目由研發部負責。', 'zh')).toBe('我们决定下周上线，这个项目由研发部负责。');
    expect(simplifyZh('我們', null)).toBe('我们');
    expect(simplifyZh('我們', 'ja')).toBe('我們');
    // 半角标点挨着汉字的换全角；数字、时间、英文不动
    expect(simplifyZh('今天开个短会,主要对齐两件事。周婷,你先说?好的! 时间:10:30,金额1,000元;OK, fine.', 'zh'))
      .toBe('今天开个短会，主要对齐两件事。周婷，你先说？好的！时间：10:30，金额1,000元；OK, fine.');
  });

  it('连续同一人的片合并；空文字的片跳过；停顿太久另起一段', () => {
    const slices = [[0, 5], [6, 10], [11, 15], [16, 20], [40, 45]].map(([s, e]) => ({ start: s!, end: e! }));
    const segs = buildSegments(slices, ['甲一', '甲二', '', '乙一', '乙二'], ['S1', 'S1', 'S2', 'S2', 'S2']);
    expect(segs.map(s => [s.speakerLabel, s.start, s.end, s.text])).toEqual([
      ['S1', 0, 10, '甲一甲二'], ['S2', 16, 20, '乙一'], ['S2', 40, 45, '乙二'],
    ]);
    expect(segs.map(s => s.id)).toEqual(['seg_1', 'seg_2', 'seg_3']);
  });
});

describe.skipIf(!FFMPEG || !FFPROBE || !hasEncoder('aac'))('runMeetingPipeline', () => {
  let dir = '';
  let m4a = '';
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'mm-pipe-'));
    m4a = join(dir, 'meeting.m4a');
    synth(m4a, MEETING_EXPR, 34, ['-c:a', 'aac']);
  });
  afterAll(() => { if (dir) rmSync(dir, { recursive: true, force: true }); });
  afterEach(() => __resetMeetingPipelineConfig());

  it('录音：切片 → 转写 + 声纹 → 认人 / 聚类 → 合并成发言段 → 试听片段 → 规则整理', async () => {
    useRuntime();
    const stages: Array<[MmProcessStage, number, string | undefined]> = [];
    const work = join(dir, 'w1');
    const r = await runMeetingPipeline({
      meetingId: 'm1', workDir: work, files: [file(m4a, '会议录音.m4a')], attendees,
      voiceprints: [{ personId: 'u2', vector: voice(2, 9999), consentAt: 0, enrolledAt: 0, sampleSeconds: 12 }, { personId: 'outsider', vector: voice(1, 5), consentAt: 0, enrolledAt: 0, sampleSeconds: 12 }],
      threshold: 0.5, asr: 'local', llm: async () => null,
      onStage: (s, p, t) => stages.push([s, p, t]),
    });
    expect(r.durationSec).toBe(34);
    expect(r.segments.map(s => s.speakerLabel)).toEqual(['S1', 'S2', 'S1']);
    expect(r.segments[0]!.text).toBe('今天讨论二期上线。我们决定下周上线。');
    expect(r.segments[1]!.text).toBe('研发部负责完成接口开发。我们需要在月底前完成联调。');
    expect(r.segments[1]!.start).toBeGreaterThan(12.5);
    expect(r.segments[1]!.end).toBeLessThan(25.5);
    // B 有本场参会人的声纹 → 认出；A 的声纹不在参会人里（outsider 被过滤），留给主持人指认
    expect(r.speakers).toHaveLength(2);
    expect(r.speakers[0]).toMatchObject({ label: 'S1' });
    expect(r.speakers[0]!.personId).toBeUndefined();
    expect(r.speakers[1]).toMatchObject({ label: 'S2', personId: 'u2', matchedBy: 'voiceprint' });
    for (const sp of r.speakers) {
      expect(sp.clipPath && existsSync(sp.clipPath)).toBe(true);
      const d = readWavInfo(sp.clipPath!).duration;
      expect(d).toBeGreaterThanOrEqual(4.5);
      expect(d).toBeLessThanOrEqual(8.01);
    }
    expect(existsSync(join(work, AUDIO_FILE))).toBe(true);
    // 规则兜底整理
    expect(r.topics).toHaveLength(1);
    expect(r.decisions.map(d => d.text)).toEqual(['我们决定下周上线。', '研发部负责完成接口开发。', '我们需要在月底前完成联调。']);
    expect(r.summaryLines.length).toBeGreaterThan(0);
    // 进度只增不减、最后是 done 100
    const ps = stages.map(s => s[1]);
    expect(ps).toEqual(ps.slice().sort((a, b) => a - b));
    expect(stages[stages.length - 1]!.slice(0, 2)).toEqual(['done', 100]);
    expect(stages.some(s => s[0] === 'transcribe')).toBe(true);
    expect(stages.some(s => s[0] === 'diarize')).toBe(true);
    expect(stages.some(s => /按停顿切成 \d+ 段/.test(s[2] || ''))).toBe(true);
    // 没连上大模型：处理记录里写明跳过了校对（以前不留痕迹，看不出转写为什么没纠错）
    expect(stages.some(s => (s[2] || '').includes('没有连上大模型，跳过了转写校对'))).toBe(true);
  });

  it('分不清是谁的零散短句（diarize 4b）：单独一个槽位、标 uncertain、编号排在最后（不按首次出现抢在后面的人前面）', async () => {
    // A 0~12 秒 → 13~14 秒一句不像任何人的短句（前后各停 1 秒，不夹在谁的连续发言里）→ B 15~27 秒 → A 28~36 秒
    const expr = speechExpr({ duration: 36, silences: [[5.5, 6.2], [12, 13], [14, 15], [20.5, 21.2], [27, 28]] });
    const wav = join(dir, 'stray.m4a');
    synth(wav, expr, 36, ['-c:a', 'aac']);
    const whoX = (s: number, e: number) => { const m = (s + e) / 2; return m < 12.5 || m > 27.5 ? 'A' : m < 14.5 ? 'X' : 'B'; };
    useRuntime({}, fakeWorkerFactory({
      text: (s, e) => ({ A: '我们决定下周上线。', B: '研发部负责完成接口开发。', X: '嗯对。' } as Record<string, string>)[whoX(s, e)]!,
      // 零散短句：和本场谁都不像（不带会议室公共分量，到两人主干的相似度远低于 0.35）
      emb: (s, e, k) => (whoX(s, e) === 'X' ? speakerVector(300, 0.4, k) : voice(whoX(s, e) === 'A' ? 1 : 2, Math.round(s * 10) + k)),
    }));
    const r = await runMeetingPipeline({
      meetingId: 'm-stray', workDir: join(dir, 'w-stray'), files: [file(wav, 'stray.m4a')], attendees, voiceprints: [],
      threshold: 0.5, asr: 'local', llm: async () => null, onStage: () => {},
    });
    const stray = r.segments.find(x => x.text.includes('嗯对'))!;
    expect(stray).toBeTruthy();
    expect(r.speakers.map(x => x.label)).toEqual(['S1', 'S2', 'S3']);
    expect(stray.speakerLabel).toBe('S3');
    expect(r.speakers[2]!.uncertain).toBe(true);
    expect(r.speakers.slice(0, 2).every(x => !x.uncertain)).toBe(true);
    // A 前后两次发言同一个标签，B 是 S2（零散短句虽然先出现，也不占 S2）
    expect(r.segments.filter(x => x.text.includes('下周上线')).every(x => x.speakerLabel === 'S1')).toBe(true);
    expect(r.segments.find(x => x.text.includes('接口开发'))!.speakerLabel).toBe('S2');
  });

  it('热词增强：填了术语表、下好了模型 → 转写参数带热词，热词转写里的术语移植进主转写，处理记录写纠正几处；没下模型只提示', async () => {
    const models: string[] = [];
    const fake = fakeWorkerFactory({
      text: (s, e) => (who(s, e) === 'B' ? '整体的漏水率有所上升它的轻松也跟着上升' : '今天讨论二期上线'),
      hw: (s, e, model) => { models.push(model); return who(s, e) === 'B' ? '整体的漏扫率有所上升它的签收也跟着上升' : '今天讨论二期上线'; },
      emb: (s, e, k) => voice(who(s, e) === 'A' ? 1 : 2, Math.round(s * 10) + k),
    });
    const run = async (hotwordDir: string | null) => {
      useRuntime({ fireRedDir: '/fake/fr', senseVoiceDir: '/fake/sv', hotwordDir }, fake);
      const stages: string[] = [];
      const r = await runMeetingPipeline({
        meetingId: 'm-hw', workDir: join(dir, `w-hw-${hotwordDir ? 1 : 0}`), files: [file(m4a, '会议录音.m4a')], attendees, voiceprints: [],
        threshold: 0.5, asr: 'local', glossary: ['漏扫率', '签收率', 'D仓'], llm: async () => null,
        onStage: (_s, _p, t) => { if (t) stages.push(t); },
      });
      return { r, stages };
    };
    const on = await run('/fake/hw');
    const b = on.r.segments.find((x) => x.text.includes('上升'))!;
    expect(b.text).toContain('漏扫率');
    expect(b.text).toContain('签收');
    expect(b.text).not.toContain('漏水率');
    expect(on.stages).toContain('热词增强：按术语表纠正了 2 处');
    const cfg = JSON.parse(models[0]!.slice('sherpa:'.length));
    expect(cfg).toMatchObject({ hwDir: '/fake/hw', hotwords: ['漏扫率', '漏扫', '签收率', '签收', 'd仓'] });

    models.length = 0;
    const off = await run(null);
    expect(models).toHaveLength(0);
    expect(off.r.segments.find((x) => x.text.includes('上升'))!.text).toContain('漏水率');
    expect(off.stages.some((t) => t.includes('还没下载热词增强模型'))).toBe(true);
  });

  it('带提示时只念出提示语的片：不带提示重转（只转写不再提声纹），繁体转简体，内容不丢', async () => {
    const log: Array<{ op: string; slices: number[][]; spec: any }> = [];
    const reqs: any[] = [];
    const base = fakeWorkerFactory({
      log,
      // B 的两片带提示时只念提示；不带提示时出繁体
      text: (s, e, prompt) => {
        if (who(s, e) !== 'B') return fakeText(s, e);
        if (prompt) return '请使用简体中文转写。';
        return s < 18 ? '研發部負責完成接口開發。' : '我們需要在月底前完成聯調。';
      },
      emb: (s, e, k) => voice(who(s, e) === 'A' ? 1 : 2, Math.round(s * 10) + k),
    });
    useRuntime({}, (spec) => {
      const w = base(spec);
      const req = w.request.bind(w);
      w.request = async (r: any, onItem: any) => { reqs.push(r); return req(r, onItem); };
      return w;
    });
    const texts: string[] = [];
    const r = await runMeetingPipeline({
      meetingId: 'mr', workDir: join(dir, 'wr'), files: [file(m4a, '会议录音.m4a')], attendees, voiceprints: [],
      threshold: 0.5, asr: 'local', llm: async () => null, onStage: (_s, _p, t) => { if (t) texts.push(t); },
    });
    expect(r.segments.map(s => s.speakerLabel)).toEqual(['S1', 'S2', 'S1']);
    expect(r.segments[1]!.text).toBe('研发部负责完成接口开发。我们需要在月底前完成联调。');
    // A 的第二片前面带提示回声、后面有正文：也重转，但重转没多出字就保留第一遍
    expect(r.segments[0]!.text).toBe('今天讨论二期上线。我们决定下周上线。');
    // 重转的请求：不带提示、不提声纹，只送念了提示的 3 片（B 两片 + A 一片）
    const retries = reqs.filter(q => q.op === 'run' && q.prompt === '');
    expect(retries.length).toBeGreaterThan(0);
    expect(retries.every(q => q.emb === false)).toBe(true);
    expect(retries.flatMap(q => q.slices).length).toBe(3);
    expect(texts.some(t => /有 3 段只识别出了提示语/.test(t))).toBe(true);
    expect(texts.some(t => /找回 2 段/.test(t))).toBe(true);
  });

  it('多份文件按上传顺序接起来；录音和文字记录同时上传时以录音为准', async () => {
    useRuntime();
    const wav = join(dir, 'part2.wav');
    synth(wav, speechExpr({ duration: 6 }), 6, ['-c:a', 'pcm_s16le', '-ar', '44100']);
    const txt = join(dir, 'notes.txt');
    writeFileSync(txt, '林晓：这段不应该被用到。');
    const texts: string[] = [];
    const r = await runMeetingPipeline({
      meetingId: 'm2', workDir: join(dir, 'w2'), files: [file(m4a, 'a.m4a'), file(wav, 'b.wav'), file(txt, 'notes.txt', 'transcript')], attendees, voiceprints: [],
      threshold: 0.5, asr: 'local', llm: async () => null, onStage: (_s, _p, t) => { if (t) texts.push(t); },
    });
    expect(r.durationSec).toBe(40);
    expect(r.segments[r.segments.length - 1]!.end).toBeGreaterThan(34);
    // 2.0.13：记下每份文件在时间轴上的起点与长度（按发言导出映射回原文件用）；文字记录不在里面
    expect(r.audioTimeline!.map((x) => x.fileId)).toEqual(['a.m4a', 'b.wav']);
    expect(r.audioTimeline![0]!.offsetSec).toBe(0);
    expect(r.audioTimeline![1]!.offsetSec).toBeCloseTo(r.audioTimeline![0]!.durationSec, 2);
    expect(r.audioTimeline![1]!.durationSec).toBeCloseTo(6, 1);
    expect(r.segments.some(s => s.text.includes('不应该'))).toBe(false);
    expect(texts.some(t => /以录音为准/.test(t))).toBe(true);
  });

  it('提取音轨中途取消 / 失败：每份文件解出来的中间 wav 一起删掉，不在会议目录里留录音副本', async () => {
    useRuntime();
    const ctrl = new AbortController();
    const work = join(dir, 'w-abort');
    await expect(runMeetingPipeline({
      meetingId: 'm-abort', workDir: work, files: [file(m4a, 'a.m4a'), file(m4a, 'b.m4a')], attendees, voiceprints: [], threshold: 0.5, asr: 'local', llm: async () => null,
      signal: ctrl.signal, onStage: (_s, _p, t) => { if (t?.includes('2/2')) ctrl.abort(); },
    })).rejects.toThrow();
    expect(existsSync(join(work, '_audio'))).toBe(false);
  });

  it('agent 转写：文字来自注入的转写函数，声纹仍在本机提', async () => {
    const log: any[] = [];
    useRuntime({}, fakeWorkerFactory({ log, emb: (s, e, k) => voice(who(s, e) === 'A' ? 1 : 2, k) }));
    let calls = 0;
    configureMeetingPipeline({ agentTranscribe: async (b64) => { calls++; expect(b64.length).toBeGreaterThan(100); return { ok: true, text: '来自 agent 的转写。' }; } });
    const r = await runMeetingPipeline({
      meetingId: 'm3', workDir: join(dir, 'w3'), files: [file(m4a, 'a.m4a')], attendees, voiceprints: [], threshold: 0.5, asr: 'agent', llm: async () => null, onStage: () => {},
    });
    expect(calls).toBeGreaterThanOrEqual(4);
    expect(r.segments.every(s => s.text.startsWith('来自 agent 的转写。'))).toBe(true);
    expect(log.every(l => l.spec.model === '')).toBe(true);
    expect(new Set(r.segments.map(s => s.speakerLabel)).size).toBe(2);
  });

  it('agent 在线转写：本机声纹进程启动崩溃时降级为 S1，不阻断在线转写兜底', async () => {
    useRuntime({}, fakeWorkerFactory({ failStartFor: [1, 2, 3, 4, 5, 6] }));
    configureMeetingPipeline({ agentTranscribe: async () => ({ ok: true, text: '在线转写成功。' }) });
    const notes: string[] = [];
    const r = await runMeetingPipeline({
      meetingId: 'm3-fallback', workDir: join(dir, 'w3f'), files: [file(m4a, 'a.m4a')], attendees, voiceprints: [], threshold: 0.5, asr: 'agent', llm: async () => null,
      onStage: (_s, _p, t) => { if (t) notes.push(t); },
    });
    expect(r.segments.length).toBeGreaterThan(0);
    expect(r.segments.every(s => s.speakerLabel === 'S1')).toBe(true);
    expect(notes.some(t => /跳过发言人区分/.test(t))).toBe(true);
  });

  describe('在线 / AI 服务转写的失败处理（2026-12-01）', () => {
    /** 70 秒、每 4 秒停一下：约 17 片（够看出「开头连续失败就停」） */
    const longWav = () => {
      const p = join(dir, 'long.wav');
      if (!existsSync(p)) {
        const sil: Array<[number, number]> = [];
        for (let t = 4; t < 70; t += 4) sil.push([t, t + 0.8]);
        synth(p, speechExpr({ duration: 70, silences: sil }), 70);
      }
      return p;
    };
    const run = (id: string, path: string, notes: string[], over: Record<string, unknown> = {}) => runMeetingPipeline({
      meetingId: id, workDir: join(dir, id), files: [file(path, 'x.wav')], attendees, voiceprints: [], threshold: 0.5, asr: 'agent', llm: async () => null,
      onStage: (_s, _p, t) => { if (t) notes.push(t); }, ...over,
    });

    it('Key 错（致命错误）：第一段就停，不把整场每一段都发一遍', async () => {
      useRuntime();
      let calls = 0;
      configureMeetingPipeline({ agentTranscribe: async () => { calls++; return { ok: false, error: 'HTTP 401 invalid api key', status: 401, fatal: true } as any; } });
      await expect(run('cf1', longWav(), [])).rejects.toThrow(/在线语音识别不可用/);
      expect(calls).toBeLessThanOrEqual(3);
    });

    it('网络不通（一段都没成功）：开头连续失败 6 段就停，报真实原因', async () => {
      useRuntime();
      let calls = 0;
      configureMeetingPipeline({ agentTranscribe: async () => { calls++; return { ok: false, error: 'bad request: audio too short', status: 400, retryable: false } as any; } });
      await expect(run('cf2', longWav(), [])).rejects.toThrow(/audio too short/);
      expect(calls).toBeGreaterThanOrEqual(6);
      expect(calls).toBeLessThanOrEqual(8);
    });

    it('英文报错的限流（429 Too Many Requests）也会重试：与界面语言无关', async () => {
      useRuntime();
      const seen = new Map<string, number>();
      configureMeetingPipeline({
        agentTranscribe: async (b64) => {
          const n = (seen.get(b64) || 0) + 1;
          seen.set(b64, n);
          return n === 1 ? { ok: false, error: 'HTTP 429 Too Many Requests' } : { ok: true, text: '重试后成功。' };
        },
      });
      const r = await run('cf3', m4a, []);
      expect(r.segments.length).toBeGreaterThan(0);
      expect(r.segments.every(s => s.text.includes('重试后成功'))).toBe(true);
    });

    it('少数片段转写失败：照常出纪要，但处理记录里说清楚几段、在哪儿没字', async () => {
      useRuntime();
      let k = 0;
      configureMeetingPipeline({ agentTranscribe: async () => (++k === 2 ? { ok: false, error: 'decode error', status: 400, retryable: false } as any : { ok: true, text: '正常发言。' }) });
      const notes: string[] = [];
      const r = await run('cf4', m4a, notes);
      expect(r.segments.length).toBeGreaterThan(0);
      expect(notes.some(t => /1 段.*没能转写/.test(t) && /decode error/.test(t))).toBe(true);
    });

    it('本机 Python 不可用时在线转写照常进行（只是不区分发言人），不报「找不到本地运行时」', async () => {
      useRuntime({ python: null });
      configureMeetingPipeline({ agentTranscribe: async () => ({ ok: true, text: '在线转写成功。' }) });
      const notes: string[] = [];
      const r = await run('cf5', m4a, notes);
      expect(r.segments.length).toBeGreaterThan(0);
      expect(r.segments.every(s => s.speakerLabel === 'S1')).toBe(true);
      expect(notes.some(t => /不区分发言人/.test(t))).toBe(true);
    });

    it('AI 服务转写没装 / 没起来（unavailable）：探一片就回落本机转写，处理记录里说明，不再逐段发', async () => {
      useRuntime();
      let calls = 0;
      configureMeetingPipeline({ agentTranscribe: async () => { calls++; return { ok: false, unavailable: true, error: '语音服务未就绪' }; } });
      const notes: string[] = [];
      const r = await run('cf7', m4a, notes);
      expect(calls).toBe(1);
      expect(notes.some(t => t.includes('AI 服务转写暂不可用，改用本机转写'))).toBe(true);
      expect(r.segments.map(s => s.text).join('')).toContain('研发部负责完成接口开发');
    });

    it('中途停下（额度用完）：已转好的段记下来，重试时不再发、接着转；全部转完后删掉记录', async () => {
      useRuntime();
      const okSent = new Set<string>();
      let n = 0;
      // 第 1 次是开头探服务的那一片，不算进「已转好」
      configureMeetingPipeline({ agentTranscribe: async (b64) => {
        n++;
        if (n === 1) return { ok: true, text: '探一下。' };
        if (n <= 6) { okSent.add(b64); return { ok: true, text: '第一遍转好的。' }; }
        return { ok: false, error: 'HTTP 402 quota exceeded', status: 402, fatal: true } as any;
      } });
      await expect(run('cf8', longWav(), [])).rejects.toThrow(/中途不可用.*重试时接着转/);
      expect(existsSync(join(dir, 'cf8', REMOTE_ASR_RESUME_FILE))).toBe(true);
      const again: string[] = [];
      let m = 0;
      configureMeetingPipeline({ agentTranscribe: async (b64) => { if (++m > 1) again.push(b64); return { ok: true, text: '第二遍转的。' }; } });
      const r = await run('cf8', longWav(), []);
      expect(okSent.size).toBe(5);
      expect(again.length).toBeGreaterThan(0);
      expect(again.filter(b => okSent.has(b))).toEqual([]);
      expect(r.segments.map(s => s.text).join('')).toContain('第一遍转好的');
      expect(existsSync(join(dir, 'cf8', REMOTE_ASR_RESUME_FILE))).toBe(false);
    });

    it('本机转写时缺 Python 仍报中文原因', async () => {
      useRuntime({ python: null });
      await expect(runMeetingPipeline({
        meetingId: 'cf6', workDir: join(dir, 'cf6'), files: [file(m4a, 'a.m4a')], attendees, voiceprints: [], threshold: 0.5, asr: 'local', llm: async () => null, onStage: () => {},
      })).rejects.toThrow(/找不到本地语音识别运行时/);
    });
  });

  it('语种识别：不加载声纹模型，且已下载 SenseVoice 时优先用 SenseVoice 判语种', async () => {
    const specs: any[] = [];
    const base = fakeWorkerFactory({ text: fakeText, emb: (s, e, k) => voice(who(s, e) === 'A' ? 1 : 2, k) });
    useRuntime({ senseVoiceDir: '/fake/sv' }, (spec) => {
      specs.push(spec);
      return base(spec);
    });
    await runMeetingPipeline({
      meetingId: 'm-detect', workDir: join(dir, 'w-detect'), files: [file(m4a, 'a.m4a')], attendees, voiceprints: [], threshold: 0.5, asr: 'local', llm: async () => null, onStage: () => {},
    });
    // 第一个启动的 worker 是 detectLanguage：必须走 sense_voice 且 campp/campp2 为空
    expect(specs[0].model).toContain('"sense_voice"');
    expect(specs[0].campp).toBe('');
    expect(specs[0].campp2).toBe('');
  });

  it('判语种的样本按时间分散取（每段最长的一片），不是全场最长的几片；片数不够时全用', () => {
    // 开头 3 片最长（一个人的长篇开场），后面都是短的
    const sl = Array.from({ length: 30 }, (_, k) => ({ start: k * 30, end: k * 30 + (k < 3 ? 28 : 6 + (k % 5)) }));
    const got = languageSamples(sl, 9);
    expect(got).toHaveLength(9);
    // 最长的 3 片只占一个名额，后半场也取到了
    expect(got.filter(s => s.start < 90).length).toBeLessThanOrEqual(1);
    expect(got.some(s => s.start >= 600)).toBe(true);
    for (let k = 1; k < got.length; k++) expect(got[k]!.start).toBeGreaterThan(got[k - 1]!.start);
    expect(languageSamples(sl.slice(0, 4), 9)).toHaveLength(4);
  });

  it('判成普通话以外的语种要明显多数（≥ 60% 的样本）：5/9 判成粤语仍按普通话；7/9 才按粤语；旧进程没回票数时照旧', () => {
    expect(languageVoteOk({ lang: 'yue', share: 0.556 })).toBe(false);
    expect(languageVoteOk({ lang: 'yue', share: 0.778 })).toBe(true);
    expect(languageVoteOk({ lang: 'en', share: 0.667 })).toBe(true);
    expect(languageVoteOk({ lang: 'zh', share: 0.34 })).toBe(true);
    expect(languageVoteOk({ lang: 'ja' })).toBe(true);
    expect(languageVoteOk({ lang: null })).toBe(false);
  });

  it('语种勉强判成粤语（5/9）：仍按普通话转写、热词照带；明显是粤语（8/9）：锁粤语、不带热词，并在处理记录里说明原因', async () => {
    const run = async (detect: { lang: string; prob: number; share: number; n: number }, id: string) => {
      const specs: any[] = [];
      const base = fakeWorkerFactory({ text: fakeText, emb: (s, e, k) => voice(who(s, e) === 'A' ? 1 : 2, k), detect });
      useRuntime({ senseVoiceDir: '/fake/sv', hotwordDir: '/fake/hw', whisperModel: '', detectModel: '' }, (spec) => { specs.push(spec); return base(spec); });
      const logs: string[] = [];
      await runMeetingPipeline({
        meetingId: id, workDir: join(dir, id), files: [file(m4a, 'a.m4a')], attendees, voiceprints: [], threshold: 0.5, asr: 'local', llm: async () => null,
        glossary: ['漏扫率'], onStage: (_s: MmProcessStage, _p: number, d?: string) => { if (d) logs.push(d); },
      });
      const asr = specs.map(s => String(s.model || '')).filter(m => /"sense_voice"/.test(m)).pop() || '';
      return { asr, logs };
    };
    const weak = await run({ lang: 'yue', prob: 1, share: 0.556, n: 9 }, 'm-lang-weak');
    expect(weak.asr).toContain('"lang":"zh"');
    expect(weak.asr).toContain('"hotwords"');
    expect(weak.logs.join('\n')).not.toContain('粤语');
    const strong = await run({ lang: 'yue', prob: 1, share: 0.889, n: 9 }, 'm-lang-strong');
    expect(strong.asr).toContain('"lang":"yue"');
    expect(strong.asr).not.toContain('"hotwords"');
    expect(strong.logs.join('\n')).toContain('这场会议识别为粤语，热词增强只支持普通话');
  });

  it('FireRedASR2 的标点 / 兜底模型（SenseVoice）没加载上：转写照常，处理记录里说明没有标点和兜底；加载上了不说', async () => {
    const run = async (svError: string | undefined, id: string) => {
      useRuntime({ senseVoiceDir: '/fake/sv', fireRedDir: '/fake/fr', whisperModel: '', detectModel: '' }, fakeWorkerFactory({ text: fakeText, emb: (s, e, k) => voice(who(s, e) === 'A' ? 1 : 2, k), svError }));
      const logs: string[] = [];
      const r = await runMeetingPipeline({
        meetingId: id, workDir: join(dir, id), files: [file(m4a, 'a.m4a')], attendees, voiceprints: [], threshold: 0.5, asr: 'local', asrModel: 'firered', llm: async () => null,
        onStage: (_s: MmProcessStage, _p: number, d?: string) => { if (d) logs.push(d); },
      });
      return { logs, segments: r.segments.length };
    };
    const bad = await run('sense_voice fallback unavailable: no model', 'm-sv-missing');
    expect(bad.segments).toBeGreaterThan(0);
    expect(bad.logs.filter(l => l.includes('SenseVoice 模型没有加载上'))).toHaveLength(1);
    const ok = await run(undefined, 'm-sv-ok');
    expect(ok.logs.join('\n')).not.toContain('SenseVoice 模型没有加载上');
  });

  it('没有声纹模型：不区分发言人，全部归 S1', async () => {
    useRuntime({ campp: null });
    const texts: string[] = [];
    const r = await runMeetingPipeline({ meetingId: 'm4', workDir: join(dir, 'w4'), files: [file(m4a, 'a.m4a')], attendees, voiceprints: [], threshold: 0.5, asr: 'local', llm: async () => null, onStage: (_s, _p, t) => { if (t) texts.push(t); } });
    expect(new Set(r.segments.map(s => s.speakerLabel))).toEqual(new Set(['S1']));
    expect(r.speakers).toHaveLength(1);
    expect(texts.some(t => /未下载声纹识别模型/.test(t))).toBe(true);
  });

  it('段内插话（停顿 < 0.5 秒）：转写前自动按声纹细切并准确拆出插话发言段', async () => {
    // 0~15 秒连续说话（中间仅 0.2 秒微停顿，不会按 0.5s 能量停顿切开），其中 6.2~8.2 秒由 B 插话；16~22 秒由 B 发言
    const intrM4a = join(dir, 'interrupt.m4a');
    synth(intrM4a, speechExpr({ duration: 22, silences: [[6.0, 6.2], [8.2, 8.4], [15.0, 16.0]] }), 22, ['-c:a', 'aac']);
    const whoIntr = (s: number, e: number) => {
      const m = (s + e) / 2;
      if (m >= 15.5) return 'B';
      return m >= 6.1 && m <= 8.3 ? 'B' : 'A';
    };
    const texts: string[] = [];
    useRuntime({}, fakeWorkerFactory({
      text: (s, e) => (whoIntr(s, e) === 'B' ? (s < 12 ? '我插一句确认一下。' : '好的我补充完毕。') : (s < 6 ? '我们先看第一个议题。' : '继续说后面的安排。')),
      emb: (s, e, k) => voice(whoIntr(s, e) === 'A' ? 1 : 2, Math.round(s * 10) + k),
    }));
    const r = await runMeetingPipeline({
      meetingId: 'm-intr', workDir: join(dir, 'w-intr'), files: [file(intrM4a, '插话会议.m4a')], attendees,
      voiceprints: [{ personId: 'u1', vector: voice(1, 9001), consentAt: 0, enrolledAt: 0, sampleSeconds: 12 }, { personId: 'u2', vector: voice(2, 9002), consentAt: 0, enrolledAt: 0, sampleSeconds: 12 }],
      threshold: 0.5, asr: 'local', llm: async () => null,
      onStage: (_s, _p, t) => { if (t) texts.push(t); },
    });
    expect(r.speakers).toHaveLength(2);
    expect(r.speakers.map(s => s.personId)).toEqual(['u1', 'u2']);
    expect(r.segments.map(s => s.speakerLabel)).toEqual(['S1', 'S2', 'S1', 'S2']);
    expect(r.segments[1]!.text).toContain('我插一句确认一下');
    expect(texts.some(t => /插话或换人/.test(t))).toBe(true);
  });

  it('模型可用时用模型整理的结果', async () => {
    useRuntime();
    const r = await runMeetingPipeline({
      meetingId: 'm5', workDir: join(dir, 'w5'), files: [file(m4a, 'a.m4a')], attendees, voiceprints: [], threshold: 0.5, asr: 'local', onStage: () => {},
      llm: async () => JSON.stringify({ topics: [{ title: '二期上线', segments: [1, 2, 3] }], decisions: [{ text: '下周上线', segments: [1] }], summary: ['决定下周上线', '研发部负责接口', '月底前联调'] }),
    });
    expect(r.topics.map(t => t.title)).toEqual(['二期上线']);
    expect(r.decisions).toEqual([{ id: 'dc_1', text: '下周上线', segmentIds: ['seg_1'] }]);
    expect(r.summaryLines).toEqual(['决定下周上线', '研发部负责接口', '月底前联调']);
    expect(r.segments.every(s => s.topicId === 'tp_1')).toBe(true);
  });

  it('sherpa 引擎：转写前合并不跨人的同人短片、离线迁移辅助标点与规整数字、再经模型结合上下文校对', async () => {
    const asrCalls: Array<{ slices: number[][]; model: string }> = [];
    const base = fakeWorkerFactory({
      emb: (s, e, k) => voice(who(s, e) === 'A' ? 1 : 2, Math.round(s * 10) + k),
    });
    useRuntime({ fireRedDir: '/fake/fr', senseVoiceDir: '/fake/sv' }, (spec) => {
      const w = base(spec);
      const origReq = w.request.bind(w);
      w.request = async (req: any, onItem: any) => {
        if (req.op === 'run' && req.asr) {
          asrCalls.push({ slices: req.slices, model: spec.model });
          req.slices.forEach(([s, e]: [number, number], k: number) => {
            const isB = who(s, e) === 'B';
            onItem({
              i: k,
              lang: 'zh',
              text: isB
                ? '整体的漏水率在百分之八点九八环比上升千分之零点五'
                : "IT'S CALLED PANDORA COVID EXAMPLE UM UM 今天讨论班车交接跟流仓问题",
              alt: isB
                // 真实录音里 SenseVoice 给的就是千分号（「千分之8.9」，钉钉也是 8.9‰）：校对借辅助转写的数时单位要对得上（2026-12-04 起按位置、连单位核对）
                ? '整体的漏扫率在8.9‰，环比上升0.5‰。'
                : '今天讨论班车交接，跟留仓问题。',
            });
          });
          return { done: true };
        }
        return origReq(req, onItem);
      };
      return w;
    });

    const offline = await runMeetingPipeline({
      meetingId: 'm-sherpa-off', workDir: join(dir, 'w-so'), files: [file(m4a, 'a.m4a')], attendees, voiceprints: [],
      threshold: 0.5, asr: 'local', asrModel: 'firered', meetingTitle: '速腾会议记录', deptNames: ['品控部'],
      llm: async () => null, onStage: () => {},
    });
    expect(asrCalls.length).toBeGreaterThan(0);
    expect(asrCalls.flatMap(c => c.slices)).toHaveLength(3);
    expect(asrCalls[0]!.model).toContain('"lang":"zh"');
    expect(offline.segments[0]!.text).toBe('今天讨论班车交接，跟流仓问题。');
    expect(offline.segments[1]!.text).toBe('整体的漏水率在8.98%，环比上升0.5‰。');

    let sawProofreadPrompt = '';
    const online = await runMeetingPipeline({
      meetingId: 'm-sherpa-on', workDir: join(dir, 'w-sn'), files: [file(m4a, 'a.m4a')], attendees, voiceprints: [],
      threshold: 0.5, asr: 'local', asrModel: 'firered', meetingTitle: '速腾会议记录', deptNames: ['品控部'],
      llm: async (p) => {
        if (p.includes('Items to proofread:')) {
          sawProofreadPrompt = p;
          return JSON.stringify({
            items: [
              { id: 1, text: '今天讨论班车交接，跟留仓问题。' },
              { id: 2, text: '整体的漏扫率在8.9‰，环比上升0.5‰。' },
              { id: 3, text: '今天讨论班车交接，跟留仓问题。' },
            ],
          });
        }
        return JSON.stringify({ topics: [{ title: '留仓与漏扫', segments: [1, 2, 3] }], decisions: [], summary: ['讨论班车交接与留仓问题。'] });
      },
      onStage: () => {},
    });
    expect(sawProofreadPrompt).toContain('Meeting: 速腾会议记录');
    expect(sawProofreadPrompt).toContain('[参考]: 整体的漏扫率在8.9‰，环比上升0.5‰。');
    expect(online.segments[0]!.text).toBe('今天讨论班车交接，跟留仓问题。');
    expect(online.segments[1]!.text).toBe('整体的漏扫率在8.9‰，环比上升0.5‰。');
    expect(online.segments.every(s => s.originalText === undefined)).toBe(true);
  });

  describe('转写前拼块（asrChunks.ts，2026-12-05）', () => {
    // A 说 0~6 秒 → B 插一句 6.6~7.9 秒 → A 8.5~14 秒接着说 → B 15~21 秒正经发言
    const whoBr = (s: number, e: number) => { const m = (s + e) / 2; return (m > 6.3 && m < 8.2) || m > 14.5 ? 'B' : 'A'; };
    const bridgeFile = () => {
      const p = join(dir, 'bridge.m4a');
      if (!existsSync(p)) synth(p, speechExpr({ duration: 21, silences: [[6.0, 6.6], [7.9, 8.5], [14.0, 15.0]] }), 21, ['-c:a', 'aac']);
      return p;
    };
    const sherpa = { fireRedDir: '/fake/fr', senseVoiceDir: '/fake/sv', whisperModel: '', detectModel: '' };
    const vps = [{ personId: 'u1', vector: voice(1, 9001), consentAt: 0, enrolledAt: 0, sampleSeconds: 12 }, { personId: 'u2', vector: voice(2, 9002), consentAt: 0, enrolledAt: 0, sampleSeconds: 12 }];

    it('A 说到一半 B 插一句、A 接着说：不跨过插话接 —— 四片各转各的，纪要按录音的先后排（A、B、A、B）', async () => {
      const log: Array<{ op: string; slices: any[]; spec: any }> = [];
      useRuntime(sherpa, fakeWorkerFactory({
        log,
        text: (s, e) => (whoBr(s, e) === 'B' ? ((s + e) / 2 < 12 ? '对。' : '我补充一下进度。') : `甲从第${Math.round(s)}秒说起。`),
        emb: (s, e, k) => voice(whoBr(s, e) === 'A' ? 1 : 2, Math.round(s * 10) + k),
      }));
      const r = await runMeetingPipeline({
        meetingId: 'm-bridge', workDir: join(dir, 'w-bridge'), files: [file(bridgeFile(), '插话.m4a')], attendees, voiceprints: vps,
        threshold: 0.5, asr: 'local', asrModel: 'firered', llm: async () => null, onStage: () => {},
      });
      const asr = log.filter(l => l.op === 'run' && l.spec.model).flatMap(l => l.slices);
      expect(asr).toHaveLength(4);
      expect(asr.every(it => it.length === 2 && typeof it[0] === 'number' && typeof it[1] === 'number')).toBe(true);
      expect(r.segments.map(s => s.speakerLabel)).toEqual(['S1', 'S2', 'S1', 'S2']);
      expect(r.segments[1]!.text).toBe('对。');
      // 各段时间先后分明、互不重叠
      for (let k = 1; k < r.segments.length; k++) expect(r.segments[k]!.start).toBeGreaterThanOrEqual(r.segments[k - 1]!.end);
      expect(r.speakers.map(s => s.personId)).toEqual(['u1', 'u2']);
      // 每一块送去转写的音频比纪要里这一段两头各长 0.2 秒（不看离相邻的块多远）；第一块前面是录音开头，带不出 0 秒以前
      expect(asr[0][0]).toBeGreaterThanOrEqual(0);
      for (let k = 0; k < 4; k++) {
        if (k > 0) expect(r.segments[k]!.start - asr[k][0]).toBeCloseTo(0.2, 1);
        expect(asr[k][1] - r.segments[k]!.end).toBeCloseTo(0.2, 1);
      }
      // 送去的音频可以和相邻块重叠一点，但纪要里各段的时间不重叠（上面已核）；送去的顺序和纪要一致
      for (let k = 1; k < 4; k++) expect(asr[k][0]).toBeGreaterThan(asr[k - 1][0]);
    });

    it('同一个人中间停了 2.5 秒：前后两片拼成一块送转写（以前停顿超过 1.8 秒就各转各的）', async () => {
      // A 说 0~5 秒，停 2.5 秒，接着说 7.5~12 秒；B 13.5~19 秒
      const p = join(dir, 'pause.m4a');
      synth(p, speechExpr({ duration: 19, silences: [[5.0, 7.5], [12.0, 13.5]] }), 19, ['-c:a', 'aac']);
      const whoP = (s: number, e: number) => ((s + e) / 2 > 12.7 ? 'B' : 'A');
      const log: Array<{ op: string; slices: any[]; spec: any }> = [];
      useRuntime(sherpa, fakeWorkerFactory({ log, text: (s, e) => `第${Math.round(s)}到${Math.round(e)}秒。`, emb: (s, e, k) => voice(whoP(s, e) === 'A' ? 1 : 2, Math.round(s * 10) + k) }));
      const r = await runMeetingPipeline({
        meetingId: 'm-pause', workDir: join(dir, 'w-pause'), files: [file(p, '停顿.m4a')], attendees, voiceprints: vps,
        threshold: 0.5, asr: 'local', asrModel: 'firered', llm: async () => null, onStage: () => {},
      });
      const asr = log.filter(l => l.op === 'run' && l.spec.model).flatMap(l => l.slices);
      expect(asr).toHaveLength(2);
      // A 的一块是连续的一整段 [起, 止]，从 0 秒附近到 12 秒附近（停顿那 2.5 秒在里面）
      expect(Array.isArray(asr[0][0])).toBe(false);
      expect(asr[0][0]).toBeLessThan(0.5);
      expect(asr[0][1]).toBeGreaterThan(11.5);
      expect(asr[0][1]).toBeLessThan(12.6);
      expect(asr[1][0]).toBeGreaterThan(13);
      expect(r.segments.map(s => s.speakerLabel)).toEqual(['S1', 'S2']);
      // 送转写的音频两头各多带 0.2 秒（句头句尾的轻声常被切在片外）；纪要里这一段的起止时间还是切片的，不跟着变
      expect(asr[0][1] - r.segments[0]!.end).toBeCloseTo(0.2, 1);
      expect(r.segments[1]!.start - asr[1][0]).toBeCloseTo(0.2, 1);
      expect(r.segments[1]!.start - r.segments[0]!.end).toBeGreaterThan(1);
    });

    it('没下载声纹模型：不拼块，照旧一片一片送转写（不分人硬拼没有实测把握）', async () => {
      const log: Array<{ op: string; slices: any[]; spec: any }> = [];
      useRuntime({ ...sherpa, campp: null }, fakeWorkerFactory({ log, text: (s, e) => `第${Math.round(s)}到${Math.round(e)}秒。` }));
      const r = await runMeetingPipeline({
        meetingId: 'm-nospk', workDir: join(dir, 'w-nospk'), files: [file(bridgeFile(), '插话.m4a')], attendees, voiceprints: [],
        threshold: 0.5, asr: 'local', asrModel: 'firered', llm: async () => null, onStage: () => {},
      });
      const asr = log.filter(l => l.op === 'run' && l.spec.model).flatMap(l => l.slices);
      // 切片有 4 片（0~6 / 6.6~7.9 / 8.5~14 / 15~21），一片一个请求项、都是 [起, 止]
      expect(asr).toHaveLength(4);
      expect(asr.every(it => !Array.isArray(it[0]))).toBe(true);
      // 也不多带两头：送去的就是切片本身的起止（这条路没有实测过多带的效果）
      const wav16k = join(dir, 'w-nospk', AUDIO_FILE);
      const plain = planSlices(frameEnergiesDb(wav16k, readWavInfo(wav16k), 10, { highPassHz: 200 }));
      expect(asr).toEqual(plain.map(s => [s.start, s.end]));
      expect(new Set(r.segments.map(s => s.speakerLabel))).toEqual(new Set(['S1']));
      expect(r.speakers).toHaveLength(1);
    });
  });

  it('录音音量小：自动放大并在处理记录里说明 —— 偏小和很小分开说（看放大前的说话电平）；正常音量不提', async () => {
    const run = async (amp: string, id: string, extra = '') => {
      const src = join(dir, `${id}.wav`);
      synth(src, MEETING_EXPR.replace('0.35*', `${amp}*`) + extra, 34, ['-c:a', 'pcm_s16le']);
      useRuntime();
      const logs: string[] = [];
      const r = await runMeetingPipeline({
        meetingId: id, workDir: join(dir, `w-${id}`), files: [file(src, `${id}.wav`)], attendees, voiceprints: [], threshold: 0.5, asr: 'local', llm: async () => null,
        onStage: (_s: MmProcessStage, _p: number, d?: string) => { if (d) logs.push(d); },
      });
      return { logs: logs.filter(l => l.includes('已自动放大')), segments: r.segments.length };
    };
    // 说话电平约 -28dBFS：以前不动，现在放大 8dB 左右，说「偏小」
    const low = await run('0.06', 'lvl-low');
    expect(low.logs).toHaveLength(1);
    expect(low.logs[0]).toContain('录音音量偏小');
    expect(Number(/放大 (\d+) dB/.exec(low.logs[0]!)![1])).toBeGreaterThanOrEqual(6);
    expect(Number(/放大 (\d+) dB/.exec(low.logs[0]!)![1])).toBeLessThan(15);
    expect(low.segments).toBeGreaterThan(0);
    // 约 -52dBFS：放大 30dB，说「很小」
    const tiny = await run('0.0035', 'lvl-tiny');
    expect(tiny.logs).toHaveLength(1);
    expect(tiny.logs[0]).toContain('录音音量很小');
    expect(tiny.segments).toBeGreaterThan(0);
    // 同样很小声，但一直有很响的电源哼声（峰值约 -14dBFS）：只能放大十来 dB，照样说「很小」—— 说的是录音本身，不是放大了多少
    const hum = await run('0.0035', 'lvl-hum', '+0.2*sin(2*PI*50*t)');
    expect(hum.logs).toHaveLength(1);
    expect(hum.logs[0]).toContain('录音音量很小');
    expect(Number(/放大 (\d+) dB/.exec(hum.logs[0]!)![1])).toBeLessThan(15);
    // 正常音量（约 -13dBFS）：不提
    expect((await run('0.35', 'lvl-normal')).logs).toEqual([]);
  });

  it('出错都是中文：文件不在 / 没有音轨 / 格式不支持 / 模型没下载 / 取消', async () => {
    useRuntime();
    const base = { meetingId: 'mx', workDir: join(dir, 'wx'), attendees, voiceprints: [], threshold: 0.5, asr: 'local' as const, llm: async () => null, onStage: () => {} };
    await expect(runMeetingPipeline({ ...base, files: [] })).rejects.toThrow(/还没有上传/);
    await expect(runMeetingPipeline({ ...base, files: [file(join(dir, 'nope.m4a'), 'nope.m4a')] })).rejects.toThrow(/已不在本机/);
    const mute = join(dir, 'mute.mp4');
    const { execFileSync } = await import('child_process');
    execFileSync(FFMPEG!, ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc=size=160x120:rate=10:duration=1', '-c:v', 'mpeg4', mute]);
    await expect(runMeetingPipeline({ ...base, files: [file(mute, '录屏.mp4', 'video')] })).rejects.toThrow(/没有音轨/);
    const blob = join(dir, 'blob.xyz');
    writeFileSync(blob, Buffer.from(Array.from({ length: 3000 }, (_, i) => (i * 37) % 256)));
    await expect(runMeetingPipeline({ ...base, files: [file(blob, 'blob.xyz')] })).rejects.toThrow(/格式不支持/);
    useRuntime({ whisperModel: null });
    await expect(runMeetingPipeline({ ...base, files: [file(m4a, 'a.m4a')] })).rejects.toThrow(/模型未下载/);
    useRuntime();
    const ac = new AbortController();
    ac.abort();
    await expect(runMeetingPipeline({ ...base, files: [file(m4a, 'a.m4a')], signal: ac.signal })).rejects.toThrow(/取消/);
  });
});

describe('runMeetingPipeline：文字记录', () => {
  let dir = '';
  beforeAll(() => { dir = mkdtempSync(join(tmpdir(), 'mm-pipe-t-')); });
  afterAll(() => { if (dir) rmSync(dir, { recursive: true, force: true }); });
  afterEach(() => __resetMeetingPipelineConfig());

  it('跳过转写，按昵称匹配员工；多份记录按顺序接起来', async () => {
    const a = join(dir, 'a.txt');
    writeFileSync(a, '[00:00:05] 林晓：今天确定上线时间。\n[00:01:00] 王建国：研发部负责在 11 月 30 日前完成发布。\n[00:02:00] 外部顾问：我补充一点风险。\n[00:02:30] 外部顾问：建议灰度。');
    const b = join(dir, 'b.srt');
    writeFileSync(b, '1\n00:00:01,000 --> 00:00:04,000\n林晓：第二场开始\n');
    configureMeetingPipeline({ runtime: { ffmpeg: null, ffprobe: null, python: null, campp: null, pluginsDir: '', whisperModelsDir: '', whisperModel: null, env: {} } });
    const stages: string[] = [];
    const r = await runMeetingPipeline({
      meetingId: 't1', workDir: join(dir, 'w'), files: [file(a, 'a.txt', 'transcript'), file(b, 'b.srt', 'transcript')], attendees, voiceprints: [],
      threshold: 0.5, asr: 'local', llm: async () => null, onStage: (s) => stages.push(s),
    });
    expect(r.speakers).toEqual([
      { label: '林晓', personId: 'u1', matchedBy: 'nickname' },
      { label: '王建国', personId: 'u2', matchedBy: 'nickname' },
      { label: '外部顾问' },
    ]);
    expect(r.segments.map(s => s.speakerLabel)).toEqual(['林晓', '王建国', '外部顾问', '林晓']);
    expect(r.segments[3]!.start).toBeGreaterThan(150);
    expect(r.decisions.map(d => d.text)).toContain('研发部负责在 11 月 30 日前完成发布。');
    expect(stages).toContain('parse');
    expect(stages).not.toContain('transcribe');
  });

  it('文字记录里没有内容：报中文错误', async () => {
    const e = join(dir, 'empty.txt');
    writeFileSync(e, '\n\n');
    configureMeetingPipeline({ runtime: { ffmpeg: null, ffprobe: null, python: null, campp: null, pluginsDir: '', whisperModelsDir: '', whisperModel: null, env: {} } });
    await expect(runMeetingPipeline({ meetingId: 't2', workDir: join(dir, 'w2'), files: [file(e, 'empty.txt', 'transcript')], attendees, voiceprints: [], threshold: 0.5, asr: 'local', llm: async () => null, onStage: () => {} }))
      .rejects.toThrow(/没有可识别的发言/);
  });
});
