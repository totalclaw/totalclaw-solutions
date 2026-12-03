import { describe, expect, it } from 'vitest';
import {
  FrameEnergy, firstSecondsText, hasAudio, hasRealVideo, mergeOcrFrames, ocrStep, parseFfmpegInfo, parseWavHeader, pcmRange, pickSubtitleStream,
  planChunks, silencesFromFrames, splitSentences, textSimilarity, toneWav, wavFromPcm,
} from './segments';

const FFMPEG_I = `Input #0, mov,mp4,m4a,3gp,3g2,mj2, from 'a.mp4':
  Metadata:
    major_brand     : isom
  Duration: 00:01:23.45, start: 0.000000, bitrate: 1234 kb/s
  Stream #0:0[0x1](und): Video: h264 (High) (avc1 / 0x31637661), yuv420p(tv), 720x1280, 1100 kb/s, 30 fps (default)
  Stream #0:1[0x2](eng): Audio: aac (LC) (mp4a / 0x6134706D), 44100 Hz, stereo, fltp, 128 kb/s (default)
  Stream #0:2[0x3](eng): Subtitle: mov_text (tx3g / 0x67337874), 0 kb/s
  Stream #0:3[0x4](chi): Subtitle: mov_text (tx3g / 0x67337874), 0 kb/s
  Stream #0:4: Subtitle: hdmv_pgs_subtitle, 1920x1080
At least one output file must be specified`;

describe('ffmpeg -i 解析', () => {
  it('时长、各流、语言', () => {
    const info = parseFfmpegInfo(FFMPEG_I);
    expect(info.durationSec).toBeCloseTo(83.45);
    expect(info.streams.map((s) => [s.index, s.type, s.codec, s.lang])).toEqual([
      [0, 'video', 'h264', undefined],
      [1, 'audio', 'aac', 'eng'],
      [2, 'subtitle', 'mov_text', 'eng'],
      [3, 'subtitle', 'mov_text', 'chi'],
      [4, 'subtitle', 'hdmv_pgs_subtitle', undefined],
    ]);
    expect(hasAudio(info)).toBe(true);
    expect(hasRealVideo(info)).toBe(true);
  });
  it('中文字幕优先；图片字幕不算', () => {
    const info = parseFfmpegInfo(FFMPEG_I);
    expect(pickSubtitleStream(info.streams)?.index).toBe(3);
    expect(pickSubtitleStream(info.streams.filter((s) => s.index === 4))).toBeNull();
  });
  it('mp3 的封面图不算画面', () => {
    const info = parseFfmpegInfo(`  Duration: 00:00:10.00, start: 0.025057, bitrate: 128 kb/s
  Stream #0:0: Audio: mp3, 44100 Hz, stereo, fltp, 128 kb/s
  Stream #0:1: Video: mjpeg (Baseline), yuvj420p(pc), 500x500, 90k tbr, 90k tbn (attached pic)`);
    expect(hasAudio(info)).toBe(true);
    expect(hasRealVideo(info)).toBe(false);
  });
});

/** 按「秒数 + 响度」造帧序列 */
function frames(parts: Array<[number, number]>): number[] {
  const out: number[] = [];
  for (const [sec, db] of parts) for (let i = 0; i < Math.round(sec / 0.02); i += 1) out.push(db);
  return out;
}

describe('按停顿切段', () => {
  it('自适应门限找出停顿', () => {
    const f = frames([[2, -20], [0.6, -60], [3, -22], [0.2, -60], [1, -21]]);
    const s = silencesFromFrames(f);
    expect(s).toHaveLength(1);
    expect(s[0].start).toBeCloseTo(2, 1);
    expect(s[0].end).toBeCloseTo(2.6, 1);
  });
  it('一直在说（起伏小）不切；几乎全静音 = 全是停顿', () => {
    expect(silencesFromFrames(frames([[10, -35]]))).toEqual([]);
    expect(silencesFromFrames(frames([[3, -70]]))).toEqual([{ start: 0, end: 3 }]);
  });
  it('相邻有声段拼到 15 秒内、超长硬切、两头留余量', () => {
    const chunks = planChunks(40, [{ start: 5, end: 5.5 }, { start: 12, end: 16 }]);
    // 0–5 与 5.5–12 间隔 0.5 秒且合计 12 秒 → 拼成一段；16–40 有 24 秒 → 硬切两段
    expect(chunks).toEqual([
      { start: 0, end: 12.15 },
      { start: 15.85, end: 28.15 },
      { start: 27.85, end: 40 },
    ]);
  });
  it('没有停顿：整段按 15 秒硬切；全静音：没有段', () => {
    expect(planChunks(31, [])).toHaveLength(3);
    expect(planChunks(5, [{ start: 0, end: 5 }])).toEqual([]);
    expect(planChunks(0, [])).toEqual([]);
  });
});

describe('拆句对轨', () => {
  it('中文按句末标点拆，时间按字数分', () => {
    const s = splitSentences('今天聊三个选题。第一个最重要！', 10, 20);
    expect(s.map((x) => x.text)).toEqual(['今天聊三个选题。', '第一个最重要！']);
    expect(s[0].start).toBe(10);
    expect(s[0].end).toBeCloseTo(10 + (10 * 8) / 15, 2);
    expect(s[1].end).toBe(20);
  });
  it('没有标点的长句按空格 / 长度切成字幕长度', () => {
    const text = '大家好欢迎来到我的频道 今天我们来聊一聊怎么做短视频的选题和脚本 这个问题很多人都问过我';
    const s = splitSentences(text, 0, 9);
    expect(s.length).toBeGreaterThan(1);
    for (const x of s) expect(x.text.replace(/\s/g, '').length).toBeLessThanOrEqual(22);
    expect(s.map((x) => x.text).join('')).toBe(text.replace(/\s/g, ''));
    expect(s[s.length - 1].end).toBe(9);
  });
  it('英文按句号拆，不在小数点拆', () => {
    const s = splitSentences('Price went up 3.5 percent. That is big. Really', 0, 6);
    expect(s.map((x) => x.text)).toEqual(['Price went up 3.5 percent.', 'That is big.', 'Really']);
  });
  it('空文字没有段', () => {
    expect(splitSentences('  ', 0, 1)).toEqual([]);
  });
});

describe('画面文字合并', () => {
  it('去掉每帧都有的水印，相邻相同文字合成一段', () => {
    const f = [
      { t: 0, text: '@小明的账号\n第一句字幕' },
      { t: 1, text: '@小明的账号\n第一句字幕' },
      { t: 2, text: '@小明的账号\n第一句字幕。' },
      { t: 3, text: '@小明的账号' },
      { t: 4, text: '@小明的账号\n第二句完全不同的话' },
      { t: 5, text: '@小明的账号\n第二句完全不同的话' },
    ];
    expect(mergeOcrFrames(f, 1)).toEqual([
      { start: 0, end: 3, text: '第一句字幕。' },
      { start: 4, end: 6, text: '第二句完全不同的话' },
    ]);
  });
  it('相似度', () => {
    expect(textSimilarity('第一句字幕', '第一句字幕')).toBe(1);
    expect(textSimilarity('第一句字幕', '第一句字幕。')).toBeGreaterThan(0.8);
    expect(textSimilarity('完全不同', '另外的话')).toBeLessThan(0.3);
  });
  it('采样间隔随时长拉开', () => {
    expect(ocrStep(30)).toBe(1);
    expect(ocrStep(120)).toBe(1.5);
    expect(ocrStep(600)).toBe(5);
    expect(ocrStep(0)).toBe(2);
  });
});

describe('WAV', () => {
  it('写出再解析；带 LIST 块也能找到 data', () => {
    const pcm = Buffer.alloc(3200);
    const wav = wavFromPcm(pcm, 16000);
    expect(parseWavHeader(wav)).toEqual({ sampleRate: 16000, channels: 1, bitsPerSample: 16, dataOffset: 44, dataLength: 3200 });
    const list = Buffer.concat([Buffer.from('LIST'), Buffer.from([4, 0, 0, 0]), Buffer.from('INFO')]);
    const withList = Buffer.concat([wav.subarray(0, 36), list, wav.subarray(36)]);
    expect(parseWavHeader(withList)?.dataOffset).toBe(56);
    expect(parseWavHeader(Buffer.from('nope'))).toBeNull();
  });
  it('长度字段是 0（流式写出）按文件大小算', () => {
    const wav = wavFromPcm(Buffer.alloc(100), 16000);
    wav.writeUInt32LE(0, 40);
    expect(parseWavHeader(wav)?.dataLength).toBe(100);
  });
  it('秒 → 字节区间按帧对齐、不越界', () => {
    const h = { sampleRate: 16000, channels: 1, bitsPerSample: 16, dataOffset: 44, dataLength: 32000 };
    expect(pcmRange(h, 0.5, 0.75)).toEqual({ offset: 44 + 16000, length: 8000 });
    expect(pcmRange(h, 0.9, 5)).toEqual({ offset: 44 + 28800, length: 3200 });
  });
  it('测试音的响度帧', () => {
    const wav = toneWav(1);
    const h = parseWavHeader(wav)!;
    const fe = new FrameEnergy(h.sampleRate);
    const pcm = wav.subarray(h.dataOffset);
    fe.push(new Int16Array(pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + pcm.length)));
    const f = fe.finish();
    expect(f).toHaveLength(50);
    expect(Math.min(...f)).toBeGreaterThan(-20);
  });
});

describe('前 3 秒', () => {
  it('有时间取前 3 秒；没时间取第一段', () => {
    const segs = [{ start: 0, end: 1.5, text: 'A' }, { start: 1.5, end: 3.2, text: 'B' }, { start: 3.2, end: 5, text: 'C' }];
    expect(firstSecondsText(segs, 3, true)).toBe('A B');
    expect(firstSecondsText(segs, 3, false)).toBe('A');
    expect(firstSecondsText([], 3, true)).toBe('');
  });
});
