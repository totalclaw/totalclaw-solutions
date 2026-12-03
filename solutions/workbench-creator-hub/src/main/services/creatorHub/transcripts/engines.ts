/**
 * 文案提取 · 本机能力（宿主模块）：ffmpeg、本机语音转写（faster-whisper）、本机画面识别（系统文字识别）、本机朗读、画布。
 *
 * 全部按需加载（宿主模块里有 electron / 常驻子进程，单测不碰它们）。没有云端语音、没有云端识图：
 * 用不了就如实说哪一项缺、怎么补。
 *
 * E2E：TOTALCLAW_E2E=1 时可用 TOTALCLAW_E2E_CREATOR_HUB_ASR / _OCR 给定固定文字代替真实识别（不碰真实模型）。
 */
import type { EngineStatus } from './types';

export interface AsrResult {
  ok: boolean;
  text?: string;
  uncertain?: boolean;
  language?: string;
  model?: string;
  downgradedFrom?: string;
  error?: string;
  unavailable?: boolean;
}

export interface Engines {
  tools(): Promise<{ ffmpeg: string | null; ffprobe: string | null }>;
  status(model: string): Promise<EngineStatus>;
  transcribe(wav: Buffer, opts: { model: string; language: string; timeoutMs: number }): Promise<AsrResult>;
  ocrAvailable(): boolean;
  ocrImages(paths: string[]): Promise<Map<string, string>>;
  /** 本机朗读一句（一键检测用）；不可用返回 null */
  tts(text: string, lang: string): Promise<Buffer | null>;
  /** 画一张带文字的测试图（一键检测用）；不可用返回 null */
  testImage(lines: string[]): Promise<Buffer | null>;
}

const PREFERRED = 'large-v3';

/** 'auto' = 要 large-v3，没下载就退到已下载的更小一档 */
export function wantedModel(model: string): string {
  return !model || model === 'auto' ? PREFERRED : model;
}

export function hostEngines(isE2E: boolean): Engines {
  const stubAsr = isE2E ? process.env.TOTALCLAW_E2E_CREATOR_HUB_ASR : undefined;
  const stubOcr = isE2E ? process.env.TOTALCLAW_E2E_CREATOR_HUB_OCR : undefined;
  const localAsr = () => import('../../localAsr');
  const whisper = () => import('../../whisperModels');

  return {
    async tools() {
      const asr = await localAsr();
      const { resolveFfmpegPair } = await import('../../ffmpegPath');
      return resolveFfmpegPair(asr.resolveResourcesDir());
    },

    async status(model) {
      const t = await this.tools();
      const base = { platform: process.platform, ffmpeg: t.ffmpeg, ffprobe: t.ffprobe };
      if (stubAsr !== undefined) return { ...base, asrRuntime: true, models: ['stub'], model: 'stub', ocr: stubOcr !== undefined || this.ocrAvailable() };
      const asr = await localAsr();
      const wm = await whisper();
      try { wm.ensureBundledWhisperModels(asr.resolveResourcesDir()); } catch { /* 复制随包模型失败不影响查状态 */ }
      const models = wm.WHISPER_SIZE_ORDER.filter((m) => wm.isWhisperModelCached(m));
      const picked = wm.pickWhisperModel(wm.fallbackChain(wantedModel(model)));
      const cached = wm.isWhisperModelCached(picked.model);
      return {
        ...base,
        asrRuntime: !!asr.resolveLocalAsrPython(),
        models,
        model: cached ? picked.model : null,
        ...(cached && picked.downgradedFrom ? { downgradedFrom: picked.downgradedFrom } : {}),
        ocr: this.ocrAvailable(),
        // 本机朗读：mac / Windows 系统自带（一键检测用它合成测试语音）
        tts: process.platform === 'darwin' || process.platform === 'win32',
      };
    },

    async transcribe(wav, opts) {
      if (stubAsr !== undefined) return { ok: true, text: stubAsr, model: 'stub' };
      const asr = await localAsr();
      const r = await asr.transcribeWavLocal(wav.toString('base64'), {
        model: wantedModel(opts.model),
        ...(opts.language ? { language: opts.language } : {}),
        timeoutMs: opts.timeoutMs,
      });
      return {
        ok: !!r.ok,
        text: r.text,
        uncertain: r.uncertain,
        language: r.language,
        model: r.model,
        downgradedFrom: r.downgradedFrom,
        error: r.error,
        unavailable: r.unavailable,
      };
    },

    ocrAvailable() {
      if (stubOcr !== undefined) return true;
      return process.platform === 'darwin';
    },

    async ocrImages(paths) {
      if (stubOcr !== undefined) return new Map(paths.map((p) => [p, stubOcr]));
      const { ocrImageFiles, ocrAvailable } = await import('../../pdfOcr');
      if (!ocrAvailable()) return new Map();
      return ocrImageFiles(paths);
    },

    async tts(text, lang) {
      try {
        const { synthesizeLocalSpeech } = await import('../../localTts');
        const r = await synthesizeLocalSpeech({ text, lang });
        return r.ok && r.wavBase64 ? Buffer.from(r.wavBase64, 'base64') : null;
      } catch {
        return null;
      }
    },

    async testImage(lines) {
      try {
        const mod = await import('@napi-rs/canvas');
        const canvas = mod.createCanvas(900, 120 + lines.length * 90);
        const g = canvas.getContext('2d');
        g.fillStyle = '#ffffff';
        g.fillRect(0, 0, canvas.width, canvas.height);
        g.fillStyle = '#000000';
        g.font = 'bold 64px sans-serif';
        lines.forEach((l, i) => g.fillText(l, 40, 100 + i * 90));
        return canvas.toBuffer('image/png');
      } catch {
        return null;
      }
    },
  };
}
