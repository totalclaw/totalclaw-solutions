/**
 * 文案提取 · 一键检测（L04）：在本机生成一小段测试素材，把 ffmpeg、本机语音转写、本机画面识别三条链路各跑一遍。
 *
 * 不联网、不用你的文件：测试语音用系统朗读合成一句（没有就用一段测试音），测试图用画布画几个字。
 */
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { getLocale, t as i18nT } from '@totalclaw/i18n';
import type { Engines } from './engines';
import { extractAudioWav, ffmpegVersion, readWavHeader, readWavSlice, runProcess } from './media';
import { toneWav } from './segments';
import type { ChainTest, SetupTest, TranscriptSettings } from './types';

function errText(e: unknown): string {
  return String((e as Error)?.message || e || '').slice(0, 200);
}

export async function runSetupTest(engines: Engines, settings: TranscriptSettings): Promise<SetupTest> {
  const dir = mkdtempSync(join(tmpdir(), 'ch-trtest-'));
  try {
    const tools = await engines.tools();
    const tone = join(dir, 'tone.wav');
    writeFileSync(tone, toneWav(1.5));

    // ① ffmpeg：把测试音转成 16k 单声道（与正式提取同一条命令）
    let ffmpeg: ChainTest;
    if (!tools.ffmpeg) {
      ffmpeg = { ok: false, detail: i18nT('找不到 ffmpeg：字幕直读、语音转写、关键帧识别都要用它。请重新安装应用，或在电脑上装好 ffmpeg 后重启') };
    } else {
      const t0 = Date.now();
      try {
        await extractAudioWav(tools.ffmpeg, tone, join(dir, 'tone16.wav'));
        const h = readWavHeader(join(dir, 'tone16.wav'));
        const ver = await ffmpegVersion(tools.ffmpeg).catch(() => '');
        ffmpeg = h && h.sampleRate === 16000
          ? { ok: true, detail: i18nT('正常：{p0}', { p0: ver || tools.ffmpeg }), ms: Date.now() - t0 }
          : { ok: false, detail: i18nT('ffmpeg 转换测试音失败') };
      } catch (e) {
        ffmpeg = { ok: false, detail: i18nT('ffmpeg 转换测试音失败：{p0}', { p0: errText(e) }) };
      }
    }

    // ② 本机语音转写：系统朗读一句 → 同一套转换 → 本机 Whisper
    let asr: ChainTest;
    const status = await engines.status(settings.model);
    if (!status.asrRuntime) {
      asr = { ok: false, detail: i18nT('本机语音转写运行时不可用（Python + faster-whisper）：请在「设置 → AI 模型 → 语音识别」里检查，或重新安装应用') };
    } else if (!status.model) {
      asr = { ok: false, detail: i18nT('还没有可用的本机语音模型：请到「设置 → AI 模型 → 语音识别」下载（推荐 large-v3，最少 base）') };
    } else {
      const zh = getLocale() === 'zh-CN';
      // i18n-ignore：合成测试语音用的固定句子，按界面语言二选一
      const phrase = zh ? '你好，这是文案提取的测试语音。' : 'Hello, this is a transcript test.';
      const speech = await engines.tts(phrase, zh ? 'zh-CN' : 'en-US');
      const src = join(dir, 'speech.wav');
      writeFileSync(src, speech || toneWav(1.5));
      const t0 = Date.now();
      try {
        let wav: Buffer;
        if (tools.ffmpeg) {
          const out = join(dir, 'speech16.wav');
          await extractAudioWav(tools.ffmpeg, src, out);
          const h = readWavHeader(out);
          if (!h) throw new Error('wav');
          wav = readWavSlice(out, h, 0, h.dataLength / (h.sampleRate * h.channels * 2));
        } else {
          wav = speech || toneWav(1.5);
        }
        const r = await engines.transcribe(wav, { model: settings.model, language: '', timeoutMs: 180_000 });
        const model = r.model || status.model;
        if (!r.ok) asr = { ok: false, detail: i18nT('本机语音转写失败：{p0}', { p0: r.error || '' }) };
        else if (!speech) asr = { ok: true, detail: i18nT('链路能跑通（模型 {p0}）；这台电脑没有系统朗读，测试用的是一段测试音，所以没有文字', { p0: model }), ms: Date.now() - t0 };
        else if (r.text?.trim()) asr = { ok: true, text: r.text.trim(), detail: i18nT('识别出：「{p0}」（模型 {p1}）', { p0: r.text.trim().slice(0, 60), p1: model }), ms: Date.now() - t0 };
        else asr = { ok: false, detail: i18nT('链路能跑通，但测试语音没识别出文字（模型 {p0}）', { p0: model }) };
      } catch (e) {
        asr = { ok: false, detail: i18nT('本机语音转写失败：{p0}', { p0: errText(e) }) };
      }
    }

    // ③ 本机画面识别：画一张带字的图 →（有 ffmpeg 就按关键帧同样转成 JPG）→ 系统文字识别
    let ocr: ChainTest;
    if (!engines.ocrAvailable()) {
      ocr = { ok: false, detail: i18nT('本机画面识别目前只在 macOS 上可用（系统自带的文字识别）；这台电脑上视频只能靠字幕和语音提文案，图片提不了') };
    } else {
      // i18n-ignore：画进测试图里给识别用的固定文字
      const png = await engines.testImage(['TotalClaw OCR 2026', '文案提取 测试']);
      if (!png) {
        ocr = { ok: false, detail: i18nT('生成测试图失败') };
      } else {
        const t0 = Date.now();
        try {
          let img = join(dir, 'test.png');
          writeFileSync(img, png);
          if (tools.ffmpeg) {
            const jpg = join(dir, 'frame.jpg');
            const r = await runProcess(tools.ffmpeg, ['-v', 'error', '-nostdin', '-y', '-i', img, '-frames:v', '1', '-q:v', '3', jpg], { timeoutMs: 60_000 });
            if (r.code === 0) img = jpg;
          }
          const text = ((await engines.ocrImages([img])).get(img) || '').replace(/\s+/g, ' ').trim();
          ocr = /2026|totalclaw/i.test(text)
            ? { ok: true, text, detail: i18nT('识别出：「{p0}」', { p0: text.slice(0, 60) }), ms: Date.now() - t0 }
            : { ok: false, text, detail: text ? i18nT('识别结果不对：「{p0}」', { p0: text.slice(0, 60) }) : i18nT('测试图没有识别出文字') };
        } catch (e) {
          ocr = { ok: false, detail: i18nT('本机画面识别失败：{p0}', { p0: errText(e) }) };
        }
      }
    }
    return { ffmpeg, asr, ocr, at: Date.now() };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
