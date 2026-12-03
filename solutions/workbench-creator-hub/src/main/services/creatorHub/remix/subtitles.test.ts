import { describe, expect, it } from 'vitest';
import { safeAreaFor, defaultSubtitleStyle, blankProject, defaultShot } from './model';
import {
  alignCuesToShots, assColor, assTimecode, buildAss, cuesForSpan, cuesFromVoice, formatSubtitleFile, formatTimecode, karaokeLine, karaokeTokens,
  parseSubtitleFile, parseTimecode, scriptOf, segmentsToCues, splitBilingual, splitForScreen, textWidth, timedSegmentsOf,
} from './subtitles';

describe('时间码', () => {
  it('SRT / VTT / 纯秒数', () => {
    expect(parseTimecode('01:02:03,456')).toBeCloseTo(3723.456, 3);
    expect(parseTimecode('02:03.5')).toBeCloseTo(123.5, 3);
    expect(parseTimecode('3.25')).toBe(3.25);
    expect(parseTimecode('abc')).toBeNaN();
    expect(formatTimecode(3723.456)).toBe('01:02:03,456');
    expect(formatTimecode(1.5, '.')).toBe('00:00:01.500');
    expect(assTimecode(61.234)).toBe('0:01:01.23');
  });
});

describe('SRT / VTT 读写', () => {
  it('SRT：双语两行识别成 text / text2，单语多行合并', () => {
    const srt = '﻿1\r\n00:00:01,000 --> 00:00:02,500\r\n今天去爬山\r\nHiking today\r\n\r\n2\r\n00:00:03,000 --> 00:00:04,000\r\n<i>第二</i>\r\n句\r\n\r\n3\r\n00:00:05,000 --> 00:00:04,000\r\n坏的\r\n';
    const cues = parseSubtitleFile(srt);
    expect(cues).toEqual([
      { start: 1, end: 2.5, text: '今天去爬山', text2: 'Hiking today' },
      { start: 3, end: 4, text: '第二 句' },
    ]);
  });
  it('VTT：跳过头、NOTE、时间后的定位设置', () => {
    const vtt = 'WEBVTT\n\nNOTE 这是备注\n\nintro\n00:01.000 --> 00:02.000 align:start position:10%\nمرحبا\nHello\n\n00:00:03.000 --> 00:00:04.000\nok\n';
    const cues = parseSubtitleFile(vtt);
    expect(cues).toHaveLength(2);
    expect(cues[0]).toEqual({ start: 1, end: 2, text: 'مرحبا', text2: 'Hello' });
  });
  it('导出后再导入一致', () => {
    const cues = [{ start: 0.5, end: 1.75, text: '你好', text2: 'Hello' }, { start: 2, end: 3, text: 'one' }];
    for (const kind of ['srt', 'vtt'] as const) expect(parseSubtitleFile(formatSubtitleFile(cues, kind))).toEqual(cues);
    expect(formatSubtitleFile(cues, 'srt', 'text2')).toBe('1\n00:00:00,500 --> 00:00:01,750\nHello\n');
  });
  it('同一书写系统的两行不当双语', () => {
    expect(splitBilingual(['第一行', '第二行'])).toEqual({ text: '第一行 第二行' });
    expect(scriptOf('abc 你好你好')).toBe('cjk');
  });
});

describe('对齐分镜', () => {
  it('字幕按中点落到分镜', () => {
    const r = alignCuesToShots(
      [{ start: 0, end: 1, text: 'a' }, { start: 1, end: 2, text: 'b' }, { start: 5, end: 6, text: 'c' }, { start: 30, end: 31, text: 'late' }],
      [{ start: 0, dur: 3 }, { start: 3, dur: 2 }, { start: 5, dur: 3 }],
    );
    expect(r).toEqual(['a b', undefined, 'c late']);
  });
});

describe('切短句', () => {
  it('按标点断，不超过宽度', () => {
    const parts = splitForScreen('今天我们去山里走一走，看看秋天的颜色，顺便拍一点素材。', 10);
    expect(parts.length).toBeGreaterThan(1);
    for (const p of parts) expect(textWidth(p)).toBeLessThanOrEqual(10);
    expect(parts.join('')).toContain('秋天的颜色');
  });
  it('英文按词断', () => {
    const parts = splitForScreen('this is a fairly long english sentence that needs wrapping', 10);
    for (const p of parts) expect(p.split(' ').every((w) => w.length > 0)).toBe(true);
  });
  it('时长按字宽比例摊开、首尾对齐', () => {
    const cues = cuesForSpan('一二三四五六，七八九十', 2, 6, 6, 'one to ten');
    expect(cues[0].start).toBe(2);
    expect(cues[cues.length - 1].end).toBe(6);
    expect(cues[0].text2).toBe('one to ten');
  });
  it('配音实测 → 字幕', () => {
    const cues = cuesFromVoice([{ start: 1, text: '你好', dur: 1.2 }, { start: 3, text: '没测', dur: 0 }], 12);
    expect(cues).toEqual([{ start: 1, end: 2.2, text: '你好' }]);
  });
});

describe('ASS', () => {
  it('颜色转 &HAABBGGRR', () => {
    expect(assColor('#FF8000')).toBe('&H000080FF');
    expect(assColor('#000000', 0x80)).toBe('&H80000000');
  });
  it('卡拉 OK：中文按字、英文按词，厘秒之和等于整句', () => {
    expect(karaokeTokens('Hi 你好').map((x) => x.t)).toEqual(['Hi ', '你', '好']);
    const line = karaokeLine('今天 hiking', 2);
    const sum = [...line.matchAll(/\\kf(\d+)/g)].reduce((n, m) => n + Number(m[1]), 0);
    expect(sum).toBe(200);
  });
  it('花括号与反斜杠不会被当成 ASS 指令', () => {
    const ass = buildAss([{ start: 0, end: 1, text: 'a{\\b1}b' }], { ...defaultSubtitleStyle(), mode: 'plain' }, { width: 1080, height: 1920, font: 'X', safe: safeAreaFor('douyin', '9:16') });
    expect(ass).not.toContain('{\\b1}');
  });
  it('位置夹进安全区；双语两行', () => {
    const safe = safeAreaFor('douyin', '9:16');
    const ass = buildAss([{ start: 0, end: 2, text: '你好', text2: 'Hello' }], { ...defaultSubtitleStyle(), mode: 'bilingual', y: 0.99 }, { width: 1080, height: 1920, font: 'PingFang SC', safe });
    const m = /\\pos\((\d+),(\d+)\)/.exec(ass)!;
    expect(Number(m[2])).toBeLessThanOrEqual(Math.round((1 - safe.bottom) * 1920));
    expect(ass).toContain('{\\rSecond}Hello');
    expect(ass).toContain('PlayResY: 1920');
  });
});

describe('逐字稿段落 → 成片字幕', () => {
  it('只认带真实时间的段落', () => {
    expect(timedSegmentsOf({ raw: { timed: false, segments: [{ start: 0, end: 1, text: 'a' }] } })).toEqual([]);
    expect(timedSegmentsOf({ raw: { timed: true, segments: [{ start: 0, end: 1, text: ' 你好 ' }, { start: 2, end: 1, text: '倒挂' }, { start: 3, end: 4, text: '' }] } }))
      .toEqual([{ start: 0, end: 1, text: '你好' }]);
    expect(timedSegmentsOf(null)).toEqual([]);
  });
  it('按入出点与倍速换算到时间轴，镜头外的话不进字幕', () => {
    const p = blankProject('t', 1, 'douyin');
    const a = defaultShot('/v/a.mp4', 'video', 10, 20);
    a.speed = 2;
    const b = defaultShot('/v/b.mp4', 'video', 0, 4);
    b.mute = true;
    p.shots = [a, b];
    const bySrc = new Map([
      ['/v/a.mp4', [{ start: 0, end: 5, text: '镜头外' }, { start: 12, end: 14, text: '第一句' }, { start: 18, end: 22, text: '一二三四' }]],
      ['/v/b.mp4', [{ start: 0, end: 4, text: '静音镜头' }]],
    ]);
    const cues = segmentsToCues(p, bySrc);
    expect(cues.map((c) => c.text).join('')).not.toContain('镜头外');
    expect(cues.map((c) => c.text).join('')).not.toContain('静音镜头');
    const first = cues.find((c) => c.text.includes('第一句'))!;
    expect(first.start).toBeCloseTo(1, 3);
    expect(first.end).toBeCloseTo(2, 3);
    // 18–22 只有 18–20 在镜头里：按比例只留前一半文字
    const cut = cues.find((c) => c.text.startsWith('一'))!;
    expect(cut.text).toBe('一二');
    expect(cut.end).toBeLessThanOrEqual(5);
  });
});
