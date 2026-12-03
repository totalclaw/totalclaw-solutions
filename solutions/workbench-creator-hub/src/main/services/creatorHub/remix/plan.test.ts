import { describe, expect, it } from 'vitest';
import { blankProject, defaultShot, type RemixProject } from './model';
import {
  atempoChain, buildPlan, checkSources, colorFilter, composeStep, duckRatio, effectiveSpan, fitGraph, joinStep, layoutVoice, motionFilter, outputSize,
  shotStep, voiceTrackArgs, type PlanInput, type ProbeInfo,
} from './plan';
import { timeline } from './model';

const NOW = 1_700_000_000_000;
const V: ProbeInfo = { duration: 20, width: 1920, height: 1080, hasAudio: true, hasVideo: true };
const IMG: ProbeInfo = { duration: 0, width: 800, height: 800, hasAudio: false, hasVideo: true };

function proj(shots: Array<Partial<ReturnType<typeof defaultShot>>>): RemixProject {
  const p = blankProject('t', NOW);
  p.shots = shots.map((s, i) => ({ ...defaultShot(`/v/${i}.mp4`, 'video', 0, 4), ...s }));
  return p;
}
const probes = (p: RemixProject): Record<string, ProbeInfo> => Object.fromEntries(p.shots.flatMap((s) => [s.src, s.visual].filter(Boolean).map((f) => [f as string, /\.(png|jpg)$/.test(f as string) ? IMG : V])));
const arg = (args: string[], flag: string) => args[args.indexOf(flag) + 1];

function input(p: RemixProject, extra: Partial<PlanInput> = {}): PlanInput {
  return {
    project: p, probes: probes(p), workDir: '/w', output: '/out/a.mp4', preview: false,
    encoder: { name: 'libx264', args: ['-c:v', 'libx264', '-crf', '20'] }, assName: '', fontsName: '', overlays: [], voiceTrack: '', ...extra,
  };
}

describe('小工具', () => {
  it('atempo 拆级', () => {
    expect(atempoChain(1)).toEqual([]);
    expect(atempoChain(1.5)).toEqual(['atempo=1.5']);
    expect(atempoChain(4)).toEqual(['atempo=2', 'atempo=2']);
    expect(atempoChain(0.25)).toEqual(['atempo=0.5', 'atempo=0.5']);
    expect(atempoChain(3)).toEqual(['atempo=2', 'atempo=1.5']);
  });
  it('试看尺寸长边 640、偶数', () => {
    expect(outputSize('9:16', true)).toEqual({ w: 360, h: 640 });
    expect(outputSize('4:5', true)).toEqual({ w: 512, h: 640 });
    expect(outputSize('16:9', false)).toEqual({ w: 1920, h: 1080 });
  });
  it('调色 / 运镜 / 侧链比例', () => {
    expect(colorFilter('none')).toBe('');
    expect(colorFilter('mono')).toContain('hue=s=0');
    expect(motionFilter('none', 1080, 1920, 90)).toBe('');
    expect(motionFilter('zoomIn', 1080, 1920, 90)).toContain('s=1080x1920');
    expect(duckRatio(0)).toBe(20);
    expect(duckRatio(0.25)).toBe(4);
    expect(duckRatio(0.9)).toBe(2);
  });
  it('画幅重构三种方式', () => {
    const s = { fit: 'blur' as const, zoom: 1, focusX: 0.5, focusY: 0.5 };
    expect(fitGraph('i', 'o', s, 1080, 1920)).toContain('boxblur');
    expect(fitGraph('i', 'o', { ...s, fit: 'crop', focusX: 0.3 }, 1080, 1920)).toContain('crop=1080:1920:(iw-1080)*0.3');
    expect(fitGraph('i', 'o', { ...s, fit: 'fit' }, 1080, 1920)).toContain('pad=1080:1920');
  });
});

describe('素材检查与入出点', () => {
  it('缺文件 / 入点超过时长', () => {
    const p = proj([{}, { in: 25, out: 30 }, { src: '/missing.mp4' }]);
    const pr = probes(p);
    delete pr['/missing.mp4'];
    expect(checkSources(p, pr)).toEqual([{ index: 1, problem: 'in_after_end' }, { index: 2, problem: 'missing' }]);
  });
  it('出点夹到源时长', () => {
    const s = { ...defaultShot('/a.mp4', 'video', 18, 30), speed: 2 };
    expect(effectiveSpan(s, V)).toEqual({ inSec: 18, srcSec: 2, dur: 1 });
  });
});

describe('单镜中间片', () => {
  it('视频镜：-ss/-t、倍速、原声 atempo、输出 -t 成片时长', () => {
    const p = proj([{ in: 2, out: 6, speed: 2, color: 'warm', motion: 'zoomIn' }]);
    const e = timeline(p).entries[0];
    const st = shotStep(e, probes(p), 1080, 1920, '/w', false);
    expect(arg(st.args, '-ss')).toBe('2');
    expect(arg(st.args, '-t')).toBe('4');
    const fc = arg(st.args, '-filter_complex');
    expect(fc).toContain('setpts=(PTS-STARTPTS)/2');
    expect(fc).toContain('atempo=2');
    expect(fc).toContain('colorbalance');
    expect(fc).toContain('zoompan');
    expect(st.args[st.args.lastIndexOf('-t') + 1]).toBe('2');
    expect(st.out).toBe('/w/shot-000.mkv');
    expect(st.sec).toBe(2);
  });
  it('静音镜 / 没声音的素材用 anullsrc', () => {
    const p = proj([{ mute: true }]);
    const st = shotStep(timeline(p).entries[0], probes(p), 1080, 1920, '/w', true);
    expect(st.args).toContain('anullsrc=r=48000:cl=stereo');
    expect(arg(st.args, '-filter_complex')).toContain('[1:a]aformat');
    expect(arg(st.args, '-preset')).toBe('ultrafast');
  });
  it('图片镜：-loop 1', () => {
    const p = proj([{ src: '/p/a.png', kind: 'image', in: 0, out: 3 }]);
    const st = shotStep(timeline(p).entries[0], probes(p), 1080, 1920, '/w', false);
    expect(st.args.slice(0, st.args.indexOf('-i'))).toContain('-loop');
  });
  it('B-Roll：画面来自 visual，声音仍取原片', () => {
    const p = proj([{ visual: '/b/x.mp4', visualKind: 'video', visualIn: 1 }]);
    const st = shotStep(timeline(p).entries[0], probes(p), 1080, 1920, '/w', false);
    const inputs = st.args.filter((_, i) => st.args[i - 1] === '-i');
    expect(inputs).toEqual(['/b/x.mp4', '/v/0.mp4']);
    expect(arg(st.args, '-filter_complex')).toContain('[1:a]');
  });
});

describe('拼接', () => {
  it('没有转场：concat 清单 + 流复制', () => {
    const p = proj([{}, {}]);
    const { entries, total } = timeline(p);
    const j = joinStep(entries, ['/w/a.mkv', "/w/it's.mkv"], total, '/w', false)!;
    expect(j.args).toContain('copy');
    expect(j.writes?.[0].content).toBe("file '/w/a.mkv'\nfile '/w/it'\\''s.mkv'\n");
  });
  it('有转场：xfade offset = 已拼长度 - 转场', () => {
    const p = proj([{ transition: 'fade', transitionSec: 1 }, { transition: 'none' }, { transition: 'slideleft', transitionSec: 0.5 }, {}]);
    const { entries, total } = timeline(p);
    const j = joinStep(entries, entries.map((_, i) => `/w/${i}.mkv`), total, '/w', false)!;
    const fc = arg(j.args, '-filter_complex');
    expect(fc).toContain('xfade=transition=fade:duration=1:offset=3');
    expect(fc).toContain('concat=n=2:v=1:a=1');
    // 4 + 3 + 4 = 11 已拼，再转场 0.5 → offset 10.5
    expect(fc).toContain('xfade=transition=slideleft:duration=0.5:offset=10.5');
    expect(fc).toContain('acrossfade=d=1');
    expect(total).toBe(14.5);
  });
  it('只有一镜不拼', () => {
    const p = proj([{}]);
    const { entries, total } = timeline(p);
    expect(joinStep(entries, ['/w/a.mkv'], total, '/w', false)).toBeNull();
  });
});

describe('合成', () => {
  it('图层 + 字幕 + 配音闪避原声 + 配乐侧链 + -14 LUFS', () => {
    const p = proj([{}]);
    p.audio.bgm = { ...p.audio.bgm, path: '/m/bgm.mp3', volume: 0.3, offset: 5 };
    p.audio.voice.duckOriginal = 0.25;
    const st = composeStep(input(p, { assName: 'subs.ass', fontsName: 'fonts', overlays: [{ file: '/w/title.png', from: 0, to: 3 }, { file: '/w/layers.png', from: 0, to: 0 }], voiceTrack: '/w/voice.wav' }), '/w/body.mkv', 4, 1080, 1920);
    const fc = arg(st.args, '-filter_complex');
    expect(fc).toContain("enable='between(t,0,3)'");
    expect(fc).toContain('ass=subs.ass:fontsdir=fonts');
    expect(fc).toContain('sidechaincompress=threshold=0.02:ratio=4');
    expect(fc).toContain('[bgm][skey]sidechaincompress');
    expect(fc).toContain('loudnorm=I=-14');
    expect(st.args).toContain('-stream_loop');
    expect(arg(st.args, '-ss')).toBe('5');
    expect(st.cwd).toBe('/w');
    expect(st.args[st.args.length - 1]).toBe('/out/a.mp4');
    expect(st.args).toContain('+faststart');
  });
  it('不做响度标准化时用限幅器；没有配音 / 配乐只走原声', () => {
    const p = proj([{}]);
    p.audio.loudnorm = false;
    const fc = arg(composeStep(input(p), '/w/b.mkv', 4, 1080, 1920).args, '-filter_complex');
    expect(fc).toContain('alimiter');
    expect(fc).not.toContain('amix');
  });
});

describe('整套计划', () => {
  it('N 镜 → N 个中间片 + 拼接 + 合成', () => {
    const p = proj([{}, {}, {}]);
    const plan = buildPlan(input(p));
    expect(plan.steps.map((s) => s.kind)).toEqual(['shot', 'shot', 'shot', 'join', 'compose']);
    expect(plan.total).toBe(12);
    expect(plan.steps[4].args).toContain('/w/body.mkv');
  });
  it('没有分镜报错', () => {
    expect(() => buildPlan(input(blankProject('x', NOW)))).toThrow();
  });
});

describe('配音轨', () => {
  it('前一句没念完后一句顺延', () => {
    expect(layoutVoice([{ start: 0, dur: 2 }, { start: 1, dur: 1 }, { start: 5, dur: 1 }])).toEqual([0, 2.12, 5]);
  });
  it('句间补静音', () => {
    const args = voiceTrackArgs(['/a.wav', '/b.wav'], [1, 3], [1, 1], '/v.wav');
    const fc = arg(args, '-filter_complex');
    expect(fc).toContain('aevalsrc=0|0:s=48000:d=1,');
    expect(fc).toContain('concat=n=4:v=0:a=1');
  });
});
