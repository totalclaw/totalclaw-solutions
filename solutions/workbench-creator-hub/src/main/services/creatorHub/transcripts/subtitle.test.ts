import { describe, expect, it } from 'vitest';
import { fmtClock, fmtSrtTime, parseSrt, parseSubtitle, parseTimestamp, parseVtt, tidySegments, toSrt } from './subtitle';

describe('时间格式', () => {
  it('解析各种写法', () => {
    expect(parseTimestamp('00:01:02,345')).toBeCloseTo(62.345);
    expect(parseTimestamp('01:02.5')).toBeCloseTo(62.5);
    expect(parseTimestamp('1:00:00.000')).toBe(3600);
    expect(parseTimestamp('abc')).toBeNull();
    expect(parseTimestamp('00:61:00,000')).toBeNull();
  });
  it('SRT 时间与界面时间', () => {
    expect(fmtSrtTime(62.345)).toBe('00:01:02,345');
    expect(fmtSrtTime(3661.0005)).toBe('01:01:01,001');
    expect(fmtSrtTime(-1)).toBe('00:00:00,000');
    expect(fmtClock(65)).toBe('1:05');
    expect(fmtClock(3723)).toBe('1:02:03');
  });
});

describe('SRT', () => {
  it('容 BOM、CRLF、样式标签、多行、缺序号', () => {
    const srt = '﻿1\r\n00:00:01,000 --> 00:00:02,500\r\n<i>大家好</i>\r\n{\\an8}欢迎回来\r\n\r\n00:00:03,000 --> 00:00:04,000\r\n今天聊选题\r\n\r\n3\r\n00:00:05,000 --> 00:00:06,000\r\n最后一句\r\n';
    const segs = parseSrt(srt);
    expect(segs).toEqual([
      { start: 1, end: 2.5, text: '大家好 欢迎回来' },
      { start: 3, end: 4, text: '今天聊选题' },
      { start: 5, end: 6, text: '最后一句' },
    ]);
  });
  it('写出再读回一致', () => {
    const segs = [{ start: 0.5, end: 2, text: '第一句' }, { start: 2, end: 3.25, text: 'second line' }];
    const out = toSrt(segs);
    expect(out).toContain('1\n00:00:00,500 --> 00:00:02,000\n第一句');
    expect(parseSrt(out)).toEqual(segs);
  });
  it('结束不早于开始（写出时至少 0.2 秒）', () => {
    expect(toSrt([{ start: 5, end: 5, text: 'x' }])).toContain('00:00:05,000 --> 00:00:05,200');
  });
});

describe('WebVTT', () => {
  it('跳过头、NOTE / STYLE 块、cue id 与 cue 设置', () => {
    const vtt = 'WEBVTT\nKind: captions\n\nNOTE 这是注释\n\nSTYLE\n::cue { color: red }\n\nintro\n00:01.000 --> 00:02.000 line:0 position:20%\n<c.yellow>Hello</c> world\n\n00:00:02.000 --> 00:00:03.500\n第二句\n';
    expect(parseVtt(vtt)).toEqual([
      { start: 1, end: 2, text: 'Hello world' },
      { start: 2, end: 3.5, text: '第二句' },
    ]);
    expect(parseSubtitle(vtt)).toHaveLength(2);
  });
});

describe('tidySegments', () => {
  it('合并相同文字、只留滚动字幕的新增部分、排序', () => {
    const out = tidySegments([
      { start: 4, end: 5, text: '你好 世界 今天' },
      { start: 1, end: 2, text: '你好' },
      { start: 2, end: 3, text: '你好' },
      { start: 3, end: 4, text: '你好 世界' },
      { start: 6, end: 7, text: '   ' },
    ]);
    expect(out).toEqual([
      { start: 1, end: 3, text: '你好' },
      { start: 3, end: 4, text: '世界' },
      { start: 4, end: 5, text: '今天' },
    ]);
  });
});
