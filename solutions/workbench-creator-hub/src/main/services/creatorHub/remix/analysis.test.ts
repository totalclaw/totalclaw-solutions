import { describe, expect, it } from 'vitest';
import {
  assignBroll, chapterize, copiesReference, longestCommon, medianOf, parseSilence, skinCenterX, speechSegments, tokens, topCandidates,
  unsupportedNumbers, verifyChapterScores, verifyHooks, verifyNarration, verifySkeleton,
} from './analysis';
import { parseEncoderList, gpuCandidates, encoderArgs, chooseEncoder, createProgressParser, overallProgress, createThrottle, testEncodeArgs } from './encoders';
import { charBudget, condenseBudget, judgeFit, speechLength, verifyLines, charsPerSec } from './dubbing';
import { snapCenter, wheelScale, wrapLines, layoutCard, coverRect } from './layout';

describe('静音切句', () => {
  it('解析 silencedetect、取补集、长段切开', () => {
    const err = '[silencedetect @ 0x1] silence_start: 0\n[silencedetect @ 0x1] silence_end: 1.2 | silence_duration: 1.2\nsilence_start: 4.5\nsilence_end: 5\nsilence_start: 30';
    const sil = parseSilence(err);
    expect(sil).toEqual([{ start: 0, end: 1.2 }, { start: 4.5, end: 5 }, { start: 30, end: Infinity }]);
    const segs = speechSegments(sil, 31, 0.4, 12);
    expect(segs[0]).toEqual({ start: 1.2, end: 4.5 });
    expect(segs.slice(1).every((s) => s.end - s.start <= 12)).toBe(true);
    expect(segs[segs.length - 1].end).toBe(30);
  });
});

describe('长片拆高光', () => {
  const cues = Array.from({ length: 30 }, (_, i) => ({ start: i * 4 + (i === 10 || i === 20 ? 2 : 0), end: i * 4 + 3, text: `句${i}` }));
  it('按停顿分章，每章不超过上限', () => {
    const ch = chapterize(cues, 120, 20, 50, 1.5);
    expect(ch.length).toBeGreaterThan(1);
    for (const c of ch) expect(c.end - c.start).toBeLessThanOrEqual(53);
    expect(ch[0].start).toBe(0);
    expect(ch.map((c) => c.id)).toEqual(ch.map((_, i) => i + 1));
  });
  it('没有字幕按时间窗口切', () => {
    expect(chapterize([], 180).length).toBe(4);
  });
  it('打分校验：未知 id 丢弃、分数夹到 0–100、漏评的照列', () => {
    const ch = chapterize(cues, 120, 20, 50, 1.5);
    const r = verifyChapterScores(ch, { chapters: [{ id: 1, score: 140, title: '开场' }, { id: 999, score: 50 }, { id: 1, score: 3 }, { id: 2, score: -5 }] });
    expect(r).toHaveLength(ch.length);
    expect(r[0]).toMatchObject({ id: 1, score: 100, title: '开场' });
    expect(r[1].score).toBe(0);
  });
  it('人物居中：肤色像素重心；肤色太少返回 null', () => {
    const w = 20;
    const h = 10;
    const data = new Array(w * h * 4).fill(0);
    for (let y = 0; y < h; y += 1) for (let x = 14; x < 18; x += 1) {
      const i = (y * w + x) * 4;
      data[i] = 220; data[i + 1] = 170; data[i + 2] = 140; data[i + 3] = 255;
    }
    expect(skinCenterX(data, w, h)).toBeCloseTo(0.8, 2);
    expect(skinCenterX(new Array(w * h * 4).fill(0), w, h)).toBeNull();
    expect(medianOf([0.2, null, 0.8, 0.6])).toBe(0.6);
    expect(medianOf([null])).toBeNull();
  });
});

describe('B-Roll 匹配', () => {
  const cands = [
    { path: '/m/coffee-latte.mp4', label: 'coffee latte 咖啡拉花' },
    { path: '/m/mountain.mp4', label: 'mountain 山顶 日出' },
    { path: '/m/coffee2.mp4', label: 'coffee beans 咖啡豆' },
  ];
  it('分词：拉丁按词、中文两字一组', () => {
    expect(tokens('Coffee 咖啡拉花')).toEqual(['coffee', '咖啡', '啡拉', '拉花']);
  });
  it('每镜挑最相关、同一素材不重复、无关的不配', () => {
    const r = assignBroll(['早上做一杯咖啡拉花', '再来一杯咖啡', '天气真好'], cands);
    expect(r[0]?.path).toBe('/m/coffee-latte.mp4');
    expect(r[1]?.path).toBe('/m/coffee2.mp4');
    expect(r[2]).toBeNull();
  });
  it('排除已用素材；候选前 N', () => {
    const r = assignBroll(['咖啡拉花'], cands, new Set(['/m/coffee-latte.mp4']));
    expect(r[0]?.path).toBe('/m/coffee2.mp4');
    expect(topCandidates('山顶日出', cands, 1)[0].path).toBe('/m/mountain.mp4');
  });
});

describe('原创度', () => {
  it('最长公共子串忽略空白标点', () => {
    expect(longestCommon('今天，我们 去爬山', '我们去爬山吧')).toBe(5);
    expect(copiesReference('三个方法让你的视频播放翻倍真的有用', '三个方法让你的视频播放翻倍', 12)).toBe(true);
    expect(copiesReference('我自己的开场白', '三个方法让你的视频播放翻倍', 12)).toBe(false);
  });
});

describe('模型输出校验', () => {
  it('骨架：秒数夹到 1–30、总长不超、第一镜是钩子、少于 2 镜作废', () => {
    const r = verifySkeleton({ hook: '反常识开头', shots: [{ sec: 0.2, role: 'body', line: 'a' }, { sec: 99, role: 'cta' }, { sec: 5, role: 'x' }] }, 40);
    expect(r.shots.map((s) => s.sec)).toEqual([1, 30, 5]);
    expect(r.shots[0].role).toBe('hook');
    expect(r.shots[2].role).toBe('body');
    expect(verifySkeleton({ shots: [{ sec: 3 }] }).shots).toEqual([]);
  });
  it('解说分镜：不越界、不重叠、旁白不超字数', () => {
    const r = verifyNarration({ shots: [{ start: 0, end: 4, line: '一二三四五六七八九十一二三四五六七八九十二十一二十二' }, { start: 3, end: 8, line: 'b' }, { start: 9, end: 99, line: 'c' }, { start: 'x', end: 1 }] }, 12, 4);
    expect(r.map((s) => [s.start, s.end])).toEqual([[0, 4], [4, 8], [9, 12]]);
    expect(Array.from(r[0].line).length).toBe(16);
  });
  it('钩子：去重、镜号越界改 0、时长 1.5–3', () => {
    const r = verifyHooks({ hooks: [{ hook: '你一定没见过', shot: 9, sec: 10 }, { hook: '你一定 没见过' }, { hook: '' }, { hook: '第二个', shot: 1, sec: 1 }] }, 3);
    expect(r).toHaveLength(2);
    expect(r[0]).toMatchObject({ shot: 0, sec: 3 });
    expect(r[1]).toMatchObject({ shot: 1, sec: 1.5 });
  });
});

describe('编码器', () => {
  const out = ' V....D libx264              libx264 H.264\n V....D h264_videotoolbox    VideoToolbox\n V..... h264_nvenc           NVIDIA NVENC\n A....D aac                  AAC';
  it('解析 ffmpeg -encoders；按平台挑 GPU 候选', () => {
    const listed = parseEncoderList(out);
    expect(listed).toEqual(['libx264', 'h264_videotoolbox', 'h264_nvenc']);
    expect(gpuCandidates(listed, 'darwin')).toEqual(['h264_videotoolbox']);
    expect(gpuCandidates(listed, 'win32')).toEqual(['h264_nvenc']);
  });
  it('编码参数与选择', () => {
    expect(encoderArgs('libx264', { preview: false, width: 1080, height: 1920 })).toContain('medium');
    expect(encoderArgs('h264_videotoolbox', { preview: false, width: 1920, height: 1080 })).toContain('10M');
    expect(chooseEncoder(['libx264', 'h264_nvenc'], 'auto')).toBe('h264_nvenc');
    expect(chooseEncoder(['libx264'], 'auto')).toBe('libx264');
    expect(chooseEncoder(['libx264'], 'h264_nvenc')).toBe('libx264');
    expect(testEncodeArgs('h264_qsv')).toContain('h264_qsv');
  });
  it('-progress 解析与总进度', () => {
    const feed = createProgressParser();
    expect(feed('frame=10')).toBeNull();
    expect(feed('out_time_us=2500000')).toBeNull();
    expect(feed('progress=continue')).toEqual({ sec: 2.5, end: false });
    feed('out_time=00:00:03.500000');
    expect(feed('progress=end')).toEqual({ sec: 3.5, end: true });
    expect(overallProgress([1, 1, 2], 1, 0.5)).toBeCloseTo(0.375, 3);
  });
  it('节流：间隔不够或变化太小不推，强制总推', () => {
    let t = 0;
    const ok = createThrottle(500, () => t);
    expect(ok(0.1)).toBe(true);
    t = 100;
    expect(ok(0.5)).toBe(false);
    t = 700;
    expect(ok(0.105)).toBe(false);
    expect(ok(0.3)).toBe(true);
    expect(ok(0.3, true)).toBe(true);
  });
});

describe('译制等长', () => {
  it('字数预算与计数', () => {
    expect(charsPerSec('zh-CN')).toBe(4.4);
    expect(charBudget(2, 'zh')).toBe(8);
    expect(speechLength('你好，世界！', 'zh')).toBe(4);
    expect(speechLength('Hi there', 'en')).toBe(8);
  });
  it('放得下收、超了先精炼、轮次用完轻微加速、再超标出来', () => {
    expect(judgeFit(2.0, 2, 10, 2)).toEqual({ kind: 'fits' });
    expect(judgeFit(3.0, 2, 30, 1)).toEqual({ kind: 'condense', budget: condenseBudget(30, 3, 2) });
    expect(condenseBudget(30, 3, 2)).toBe(19);
    expect(judgeFit(2.2, 2, 10, 0)).toEqual({ kind: 'tempo', tempo: 1.1 });
    expect(judgeFit(3, 2, 10, 0)).toEqual({ kind: 'over', tempo: 1.15 });
  });
  it('译文只收已知 id', () => {
    const m = verifyLines({ lines: [{ id: 'a', text: ' hi  there ' }, { id: 'zz', text: 'x' }, { id: 'b', text: '' }] }, ['a', 'b']);
    expect([...m.entries()]).toEqual([['a', 'hi there']]);
  });
});

describe('画布排版', () => {
  it('磁吸中轴与滚轮缩放', () => {
    expect(snapCenter(0.51)).toEqual({ v: 0.5, snapped: true });
    expect(snapCenter(0.6).snapped).toBe(false);
    expect(wheelScale(1, -100)).toBe(1.06);
    expect(wheelScale(3, -100)).toBe(3);
  });
  it('折行：中文按字、超出行数加省略号', () => {
    const measure = (s: string) => s.length * 10;
    expect(wrapLines('一二三四五六七八', 40, measure)).toEqual(['一二三四', '五六七八']);
    const many = wrapLines('一二三四五六七八九十一二', 40, measure, 2);
    expect(many).toHaveLength(2);
    expect(many[1].endsWith('…')).toBe(true);
    expect(wrapLines('hello wide world', 60, measure)).toEqual(['hello', 'wide', 'world']);
  });
  it('轮播卡放不下会缩字号；铺满裁切框', () => {
    const measure = (s: string, px: number) => s.length * px * 0.9;
    const lay = layoutCard({ title: '标题'.repeat(10), body: '正文'.repeat(80) }, 1080, 1440, measure);
    expect(lay.titleLines.length).toBeGreaterThan(0);
    expect(lay.top).toBeGreaterThan(1440 * 0.4);
    const r = coverRect(1920, 1080, 1080, 1440);
    expect(r.sh).toBe(1080);
    expect(r.sx).toBeGreaterThan(0);
  });
});

describe('数字核对', () => {
  it('原文没有的数字挑出来；千分位写法视为同一个数', () => {
    expect(unsupportedNumbers('3 个技巧，省下 1,200 元', '分享 3 个技巧，一年省 1200 元')).toEqual([]);
    expect(unsupportedNumbers('90% 的人不知道的 5 个方法', '几个好用的方法')).toEqual(['90', '5']);
    expect(unsupportedNumbers('没有数字', '原文 42')).toEqual([]);
    expect(unsupportedNumbers('7 7 7', '')).toEqual(['7']);
  });
});
