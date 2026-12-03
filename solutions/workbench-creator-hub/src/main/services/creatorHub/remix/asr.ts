/**
 * 视频二创 · 自动字幕：
 *   ① 这条素材在「文案提取」里已经提过（带时间的段落）→ 直接用；
 *   ② 否则本机识别：静音检测切成句 → 每句截 16k WAV → 本机语音模型转文字（不上传）。
 * 本机识别不出时间戳，按静音切句得到的起止就是字幕时间（句内不再细分）。
 */
import { readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { t as i18nT } from '@totalclaw/i18n';
import { transcribeWavLocal } from '../../localAsr';
import type { ProcRegistry } from '../../charityContent/media';
import { CreatorHubError } from '../core';
import { speechSegments } from './analysis';
import type { TimedSegment } from './subtitles';
export { segmentsToCues, timedSegmentsOf, type TimedSegment } from './subtitles';
import { cutWav, detectSilence, type Tools } from './tools';

/** 本机识别一个文件里 [from, to] 这段（源文件时间） */
export async function transcribeSpan(
  tools: Tools, file: string, from: number, to: number, workDir: string, opts: { language?: string; registry?: ProcRegistry; onProgress?: (i: number, n: number) => void },
): Promise<{ segments: TimedSegment[]; model?: string; downgradedFrom?: string }> {
  const silences = await detectSilence(tools, file, opts.registry);
  const all = speechSegments(silences, to, 0.4, 12).filter((s) => s.end > from && s.start < to).map((s) => ({ start: Math.max(from, s.start), end: Math.min(to, s.end) }));
  const segments: TimedSegment[] = [];
  let model: string | undefined;
  let downgradedFrom: string | undefined;
  for (let i = 0; i < all.length; i += 1) {
    if (opts.registry?.signal.aborted) throw new CreatorHubError('CANCELLED', i18nT('已取消'));
    opts.onProgress?.(i, all.length);
    const g = all[i];
    const wav = join(workDir, `asr-${i}.wav`);
    if (!(await cutWav(tools, file, g.start, g.end - g.start, wav, opts.registry))) continue;
    const r = await transcribeWavLocal(readFileSync(wav).toString('base64'), { language: opts.language || undefined, timeoutMs: 120_000 });
    rmSync(wav, { force: true });
    if (r.unavailable) throw new CreatorHubError('ASR_UNAVAILABLE', i18nT('本机语音识别不可用：请先在「文案提取」里下载语音模型，或导入现成的 SRT / VTT 字幕'));
    if (!r.ok) continue;
    model = r.model || model;
    downgradedFrom = r.downgradedFrom || downgradedFrom;
    const text = String(r.text || '').trim();
    if (text) segments.push({ start: g.start, end: g.end, text });
  }
  return { segments, model, downgradedFrom };
}
