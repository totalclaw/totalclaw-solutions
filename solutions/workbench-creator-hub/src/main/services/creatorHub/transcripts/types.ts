/**
 * 文案提取 · 数据结构（纯类型，主进程与渲染层共用；渲染层只 import type）。
 *
 * 索引文件 creator-hub/transcripts.json：{ version, items, settings, presets }。
 * items 的字段名是约定（MCP 只读服务会宽松读取）：id / title / itemId / mediaPath / platform / sha256 / createdAt / updatedAt /
 * status / stage / error / method / raw.segments[{start,end,text}] / polished / analyses[{template,text,at}]。
 */
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';

export type TranscriptStatus = 'queued' | 'running' | 'done' | 'failed';
/** 文字从哪来：内封 / 同名字幕、本机语音转写、本机画面识别、本身就是文字 */
export type TranscriptMethod = 'subtitle' | 'asr' | 'ocr' | 'text';
export type TranscriptKind = 'video' | 'audio' | 'image' | 'text';
/** 提取方式：auto = 字幕 → 语音 → 画面依次兜底；其余 = 只用这一种 */
export type ExtractMode = 'auto' | 'subtitle' | 'asr' | 'ocr';
/** 素材来源：本地文件 / 汇总库条目 / 本工作台下载记录 / 本账号作品（纯文字动态）/ 粘贴的文字 */
export type TranscriptSource = 'local' | 'library' | 'download' | 'work' | 'paste';

export const BUILTIN_TEMPLATES = ['polish', 'viral', 'shots', 'rewrite'] as const;
export type BuiltinTemplate = typeof BUILTIN_TEMPLATES[number];

export interface Segment {
  /** 秒；没有时间信息的（图片 / 文字）为 0 */
  start: number;
  end: number;
  text: string;
}

export interface TranscriptRaw {
  segments: Segment[];
  /** 段落有没有真实时间（图片、文字没有） */
  timed: boolean;
  language?: string;
  /** 本机语音转写用的模型 */
  model?: string;
  /** 要的模型没下载、退到了更小的那档 */
  downgradedFrom?: string;
  durationSec?: number;
  /** 字幕来自哪里（内封轨 / 同名字幕文件路径） */
  subtitleSource?: string;
  /** 同一媒体（SHA-256 相同）复用了哪条的结果 */
  reusedFrom?: string;
  /** 转写有低置信片段 */
  uncertain?: boolean;
}

export interface Analysis {
  id: string;
  /** polish / viral / shots / rewrite / preset:<id> */
  template: string;
  /** 生成时的模板名（预设删了也能看懂） */
  name: string;
  /** Markdown 文本（导出、MCP 读取用） */
  text: string;
  /** 结构化结果（界面画表用；自定义预设没有） */
  data?: unknown;
  at: number;
  extra?: string;
  /** 核对时去掉的东西（引文对不上原文、数字原文没有…） */
  warnings?: string[];
}

export interface TranscriptItem {
  id: string;
  title: string;
  /** 汇总库条目 id（LibraryItem.id） */
  itemId?: string;
  /** 本机媒体文件（视频 / 音频 / 图片第一张） */
  mediaPath?: string;
  /** 图集的全部图片 */
  images?: string[];
  platform?: CreatorPlatformId;
  sha256?: string;
  createdAt: number;
  updatedAt: number;
  status: TranscriptStatus;
  stage?: string;
  /** 0–1 */
  progress?: number;
  error?: string;
  method?: TranscriptMethod;
  kind: TranscriptKind;
  source: TranscriptSource;
  mode: ExtractMode;
  /** 提取完自动套用的模板（polish 以外的） */
  template?: string;
  /** 跳过指纹复用，强制重新提取 */
  force?: boolean;
  /** 纯文字素材的原文 */
  textInput?: string;
  /** 本账号作品 id（纯文字动态） */
  workId?: string;
  raw?: TranscriptRaw;
  polished?: string;
  /** ai = 模型精校；user = 你改过；raw = 没精校（模型不可用 / 关了） */
  polishedBy?: 'ai' | 'user' | 'raw';
  analyses?: Analysis[];
  /** 本工作台写过的旁路文件（.transcript.md / .srt）：下次读同名字幕时跳过它们，也不会覆盖你自己的文件 */
  sidecars?: string[];
  /** 提示（精校稿与原文差异大、模型退档…） */
  notes?: string[];
  cancelled?: boolean;
  /** 页面上的数字原文（汇总库带来的，如「1.2万赞」），拆解时作参考 */
  metric?: string;
}

export interface TranscriptSettings {
  mode: ExtractMode;
  /** auto = 优先 large-v3，没下载就用已有的更小一档 */
  model: string;
  /** '' = 自动识别语种 */
  language: string;
  /** 提取完自动精校 */
  autoPolish: boolean;
  /** 下载目录里的作品：提取完在旁边写 .transcript.md / .srt */
  sidecar: boolean;
  /** 其它位置的本地文件也写（默认关：不往你的文件夹里塞东西） */
  sidecarLocal: boolean;
}

export interface TranscriptPreset {
  id: string;
  name: string;
  instruction: string;
  createdAt: number;
}

export interface TranscriptIndex {
  version: 1;
  items: TranscriptItem[];
  settings: TranscriptSettings;
  presets: TranscriptPreset[];
}

/** 列表用的摘要（不带逐字稿） */
export interface TranscriptSummary {
  id: string;
  title: string;
  itemId?: string;
  mediaPath?: string;
  platform?: CreatorPlatformId;
  status: TranscriptStatus;
  stage?: string;
  progress?: number;
  error?: string;
  method?: TranscriptMethod;
  kind: TranscriptKind;
  source: TranscriptSource;
  createdAt: number;
  updatedAt: number;
  chars: number;
  segments: number;
  durationSec?: number;
  analyses: number;
  cancelled?: boolean;
  reused?: boolean;
}

export interface EngineStatus {
  platform: string;
  ffmpeg: string | null;
  ffprobe: string | null;
  /** 本机语音转写的运行时（Python + faster-whisper） */
  asrRuntime: boolean;
  /** 已下载的语音模型（从大到小） */
  models: string[];
  /** 这次会用的模型 */
  model: string | null;
  downgradedFrom?: string;
  ocr: boolean;
  /** 本机朗读（一键检测用它合成一句测试语音；没有就用测试音） */
  tts?: boolean;
}

export interface ChainTest {
  ok: boolean;
  /** 人话结论 */
  detail: string;
  text?: string;
  ms?: number;
}

export interface SetupTest {
  ffmpeg: ChainTest;
  asr: ChainTest;
  ocr: ChainTest;
  at: number;
}

export interface SourceInput {
  /** 本机文件（本页选的 / 下载目录 / 汇总库里的） */
  mediaPath?: string;
  /** 汇总库条目 id */
  itemId?: string;
  /** 下载记录 id */
  downloadId?: string;
  /** 本账号作品（纯文字动态）：平台 + 作品 id */
  workId?: string;
  platform?: string;
  /** 粘贴的文字 */
  text?: string;
  title?: string;
}

export interface TranscriptProgressEvent {
  id: string;
  status: TranscriptStatus;
  stage?: string;
  progress?: number;
  error?: string;
}
