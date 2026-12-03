/**
 * 多平台内容运营工作台 · 发布：封面（视频首帧提取、按 4:3 / 16:9 裁成 B 站双封面与 YouTube 缩略图）。
 *
 * 用宿主自带的 ffmpeg（services/ffmpegPath 解析，打包版在运行时目录里）。只处理你自己选的本机文件，
 * 结果写在工作台数据目录 creator-hub/publish/covers/ 下。
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { basename, dirname, extname, join } from 'node:path';
import { t as i18nT } from '@totalclaw/i18n';
import { resolveFfmpegBinary } from '../../ffmpegPath';
import { CreatorHubError } from '../core';
import { mediaTypeOf } from './rules';

export type CoverAspect = 'source' | '4:3' | '16:9';
export const COVER_ASPECTS: readonly CoverAspect[] = ['source', '4:3', '16:9'];

/** 居中裁成目标比例再缩放（逗号在 ffmpeg 滤镜表达式里要转义） */
export function aspectFilter(aspect: CoverAspect): string {
  if (aspect === '4:3') return 'crop=min(iw\\,ih*4/3):min(ih\\,iw*3/4),scale=1440:1080';
  if (aspect === '16:9') return 'crop=min(iw\\,ih*16/9):min(ih\\,iw*9/16),scale=1920:1080';
  return 'scale=min(1920\\,iw):-2';
}

/** 视频取一帧（atSec，默认首帧）或图片重裁，输出 JPG */
export function frameArgs(input: string, out: string, aspect: CoverAspect, atSec = 0): string[] {
  const isVideo = mediaTypeOf(input) === 'video';
  const seek = isVideo && atSec > 0 ? ['-ss', String(Math.min(600, Math.max(0, atSec)))] : [];
  return ['-v', 'error', '-y', ...seek, '-i', input, '-frames:v', '1', '-vf', aspectFilter(aspect), '-q:v', '3', out];
}

export function coverOutPath(dir: string, input: string, aspect: CoverAspect, now: number): string {
  // i18n-ignore：文件名里允许保留的字符范围（含汉字），不是文案
  const stem = basename(input, extname(input)).replace(/[^\w一-龥-]+/g, '_').slice(0, 40) || 'cover';
  const tag = aspect === 'source' ? 'frame' : aspect.replace(':', 'x');
  return join(dir, `${stem}-${tag}-${now.toString(36)}.jpg`);
}

function run(bin: string, args: string[], timeoutMs: number): Promise<{ code: number | null; stderr: string }> {
  return new Promise((resolveRun) => {
    let stderr = '';
    let done = false;
    const child = spawn(bin, args, { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true });
    const timer = setTimeout(() => { try { child.kill('SIGKILL'); } catch { /* 已退出 */ } }, timeoutMs);
    // 按 UTF-8 流式解码：逐块 String(d) 会把跨块的汉字劈成 U+FFFD（ffmpeg 的中文路径 / 报错）
    child.stderr?.setEncoding('utf8');
    child.stderr?.on('data', (d) => { stderr = (stderr + String(d)).slice(-2000); });
    const finish = (code: number | null) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolveRun({ code, stderr });
    };
    child.on('error', (e) => { stderr = String(e?.message || e); finish(-1); });
    child.on('close', (code) => finish(code));
  });
}

/**
 * 做一张封面：视频取帧 / 图片重裁到目标比例。resourcesDir = 打包版 process.resourcesPath（开发态 null，走系统 ffmpeg）。
 */
export async function makeCover(input: string, outDir: string, aspect: CoverAspect, opts: { resourcesDir: string | null; atSec?: number; now: number }): Promise<string> {
  if (!existsSync(input) || !statSync(input).isFile()) throw new CreatorHubError('NOT_FOUND', i18nT('文件不存在：{p0}', { p0: input }));
  const type = mediaTypeOf(input);
  if (type !== 'video' && type !== 'image') throw new CreatorHubError('BAD_FILE', i18nT('只能从视频或图片做封面'));
  const ffmpeg = resolveFfmpegBinary(opts.resourcesDir, 'ffmpeg');
  if (!ffmpeg) throw new CreatorHubError('NO_FFMPEG', i18nT('没有找到 ffmpeg，无法提取封面；可以直接选择一张封面图片'));
  const out = coverOutPath(outDir, input, aspect, opts.now);
  mkdirSync(dirname(out), { recursive: true });
  const r = await run(ffmpeg, frameArgs(input, out, aspect, opts.atSec || 0), 60_000);
  if (r.code !== 0 || !existsSync(out)) {
    throw new CreatorHubError('FFMPEG', i18nT('提取封面失败：{p0}', { p0: r.stderr.trim().split('\n').pop() || String(r.code) }));
  }
  return out;
}
