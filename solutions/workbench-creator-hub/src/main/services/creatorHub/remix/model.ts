/**
 * 视频二创 · 工程模型（主进程与渲染层共用的纯数据与纯函数：不 import electron / node / i18n）。
 *
 * 一个工程 = 你自己的素材（本机视频 / 图片）按分镜排好 + 画幅 + 标题框 + 字幕 + 配音 / 配乐 + 画布图层。
 * 渲染是「工程 → ffmpeg 参数」的纯函数（plan.ts），这里只管数据形状、校验与时间轴计算。
 *
 * 界面传来的工程一律经 normalizeProject 收口：数值夹到合法范围、颜色只认 #RRGGBB、路径只收绝对路径字符串、
 * 条数与文字长度有上限。文件存不存在由主进程渲染前再查（normalize 不碰磁盘）。
 */
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';

export type Aspect = '9:16' | '3:4' | '4:5' | '1:1' | '16:9';
export const ASPECTS: readonly Aspect[] = ['9:16', '3:4', '4:5', '1:1', '16:9'];
export const CANVAS: Record<Aspect, { w: number; h: number }> = {
  '9:16': { w: 1080, h: 1920 },
  '3:4': { w: 1080, h: 1440 },
  '4:5': { w: 1080, h: 1350 },
  '1:1': { w: 1080, h: 1080 },
  '16:9': { w: 1920, h: 1080 },
};

export type TargetPlatform = CreatorPlatformId | 'generic';
export const TARGET_PLATFORMS: readonly TargetPlatform[] = [
  'douyin', 'xiaohongshu', 'rednote', 'kuaishou', 'wxchannels', 'tiktok', 'bilibili', 'instagram', 'twitter', 'facebook', 'youtube', 'generic',
];

/** 画面上会被平台界面（标题栏、头像、点赞列、文案区、进度条）盖住的边距，占画布的比例 */
export interface SafeArea { top: number; bottom: number; left: number; right: number }

/** 竖屏（9:16）全屏流里各平台界面的遮挡范围（按各平台当前 App 界面量的经验值，偏保守） */
const VERTICAL_SAFE: Record<TargetPlatform, SafeArea> = {
  douyin: { top: 0.11, bottom: 0.21, left: 0.04, right: 0.15 },
  kuaishou: { top: 0.11, bottom: 0.21, left: 0.04, right: 0.15 },
  tiktok: { top: 0.1, bottom: 0.22, left: 0.04, right: 0.16 },
  wxchannels: { top: 0.09, bottom: 0.2, left: 0.04, right: 0.13 },
  xiaohongshu: { top: 0.08, bottom: 0.17, left: 0.04, right: 0.11 },
  rednote: { top: 0.08, bottom: 0.17, left: 0.04, right: 0.11 },
  instagram: { top: 0.12, bottom: 0.2, left: 0.04, right: 0.14 },
  facebook: { top: 0.12, bottom: 0.21, left: 0.04, right: 0.14 },
  youtube: { top: 0.09, bottom: 0.19, left: 0.04, right: 0.14 },
  bilibili: { top: 0.08, bottom: 0.15, left: 0.04, right: 0.1 },
  twitter: { top: 0.06, bottom: 0.14, left: 0.04, right: 0.08 },
  generic: { top: 0.08, bottom: 0.16, left: 0.05, right: 0.08 },
};
/** 横屏播放器：底部进度条 / 控件，顶部标题 */
const LANDSCAPE_SAFE: SafeArea = { top: 0.07, bottom: 0.13, left: 0.04, right: 0.04 };

/** 平台建议画幅（发到这个平台时默认选它） */
export const RECOMMENDED_ASPECT: Record<TargetPlatform, Aspect> = {
  douyin: '9:16', kuaishou: '9:16', tiktok: '9:16', wxchannels: '9:16', youtube: '9:16', instagram: '9:16', facebook: '9:16',
  xiaohongshu: '3:4', rednote: '3:4', bilibili: '16:9', twitter: '16:9', generic: '9:16',
};

export function safeAreaFor(platform: TargetPlatform, aspect: Aspect): SafeArea {
  if (aspect === '16:9') return { ...LANDSCAPE_SAFE };
  const v = VERTICAL_SAFE[platform] || VERTICAL_SAFE.generic;
  if (aspect === '9:16') return { ...v };
  // 3:4 / 4:5 / 1:1 多在信息流里以卡片显示，遮挡比全屏少
  const r = (n: number, k: number) => Math.round(n * k * 1000) / 1000;
  return { top: r(v.top, 0.6), bottom: r(v.bottom, 0.6), left: v.left, right: r(v.right, 0.5) };
}

/** 一个点（画布比例坐标）是否落在安全区内 */
export function insideSafe(safe: SafeArea, x: number, y: number): boolean {
  return x >= safe.left && x <= 1 - safe.right && y >= safe.top && y <= 1 - safe.bottom;
}

/** 把一个框（中心 + 宽高，比例坐标）推进安全区；框比安全区还大时贴着安全区中心 */
export function clampIntoSafe(safe: SafeArea, cx: number, cy: number, w: number, h: number): { x: number; y: number } {
  const fit = (c: number, half: number, lo: number, hi: number) => {
    if (hi - lo <= half * 2) return (lo + hi) / 2;
    return Math.min(hi - half, Math.max(lo + half, c));
  };
  return { x: round4(fit(cx, w / 2, safe.left, 1 - safe.right)), y: round4(fit(cy, h / 2, safe.top, 1 - safe.bottom)) };
}

export type FitMode = 'blur' | 'crop' | 'fit';
export const FIT_MODES: readonly FitMode[] = ['blur', 'crop', 'fit'];
export type Motion = 'none' | 'zoomIn' | 'zoomOut' | 'panLeft' | 'panRight';
export const MOTIONS: readonly Motion[] = ['none', 'zoomIn', 'zoomOut', 'panLeft', 'panRight'];
export type ColorGrade = 'none' | 'vivid' | 'warm' | 'cool' | 'mono' | 'film' | 'bright';
export const COLOR_GRADES: readonly ColorGrade[] = ['none', 'vivid', 'warm', 'cool', 'mono', 'film', 'bright'];
export type Transition = 'none' | 'fade' | 'dissolve' | 'slideleft' | 'slideright' | 'wipeleft' | 'wiperight' | 'circleopen' | 'smoothup';
export const TRANSITIONS: readonly Transition[] = ['none', 'fade', 'dissolve', 'slideleft', 'slideright', 'wipeleft', 'wiperight', 'circleopen', 'smoothup'];
/** 景别：用放大倍数表达（全景 1.0 → 特写 1.8） */
export const SHOT_SIZES: Record<'wide' | 'full' | 'medium' | 'close' | 'extreme', number> = { wide: 1, full: 1.15, medium: 1.3, close: 1.55, extreme: 1.8 };

export interface Shot {
  id: string;
  /** 画面与原声来源（你自己的本机视频 / 图片，绝对路径） */
  src: string;
  kind: 'video' | 'image';
  /** 源文件里的起止秒（图片：out - in = 显示时长） */
  in: number;
  out: number;
  /** B-Roll：画面换成这个文件，声音仍用 src（空 = 不换） */
  visual?: string;
  visualKind?: 'video' | 'image';
  visualIn?: number;
  fit: FitMode;
  /** 裁切 / 放大时画面中心（0–1） */
  focusX: number;
  focusY: number;
  /** 景别放大倍数 1–2 */
  zoom: number;
  motion: Motion;
  speed: number;
  color: ColorGrade;
  /** 进入下一镜的转场 */
  transition: Transition;
  transitionSec: number;
  /** 去掉这一镜的原声 */
  mute: boolean;
  volume: number;
  /** 这一镜的台词 / 旁白（配音、字幕、配素材都用它） */
  text: string;
  /** 画面说明（看图辅助 / 看片写解说写进来，给 AI 修片参考） */
  note: string;
  enabled: boolean;
}

export type TitleStyle = 'bar' | 'card' | 'plain';
export interface TitleBox {
  enabled: boolean;
  text: string;
  sub: string;
  x: number;
  y: number;
  scale: number;
  color: string;
  bg: string;
  style: TitleStyle;
  /** 显示多久（秒），0 = 全程 */
  durationSec: number;
}

export type SubtitleMode = 'plain' | 'karaoke' | 'bilingual';
export interface SubtitleStyle {
  enabled: boolean;
  mode: SubtitleMode;
  x: number;
  y: number;
  scale: number;
  color: string;
  /** 动态高亮（卡拉 OK）走过的字的颜色 */
  highlight: string;
  outline: string;
  /** 字幕底框 */
  box: boolean;
  /** 双语第二行的颜色 */
  color2: string;
}

export interface SubtitleCue {
  start: number;
  end: number;
  text: string;
  /** 第二语言（双语字幕 / 译制） */
  text2?: string;
}

export interface Bgm {
  path: string;
  volume: number;
  /** 侧链闪避：有人声时自动压低配乐 */
  duck: boolean;
  fadeIn: number;
  fadeOut: number;
  /** 从配乐第几秒开始 */
  offset: number;
}

/** auto = 宿主统一配音通道；local = 本机系统音色；clone = 你本人的复刻音色；elevenlabs / minimax = 用你自己的密钥直连这两家的预置音色 */
export type VoiceProvider = 'auto' | 'local' | 'clone' | 'elevenlabs' | 'minimax';
export const VOICE_PROVIDERS: readonly VoiceProvider[] = ['auto', 'local', 'clone', 'elevenlabs', 'minimax'];
export interface VoiceSegment {
  id: string;
  /** 成片时间轴上的开始秒 */
  start: number;
  text: string;
  /** 合成好的音频（本机缓存）与实测时长 */
  file?: string;
  dur?: number;
  /** 句子在时间槽里放不下时用的轻微加速（≤ 1.15） */
  tempo?: number;
  /** 时间槽（译制时 = 原句时长） */
  slot?: number;
}
export interface Voiceover {
  enabled: boolean;
  /** 台词来自分镜（每镜 text）还是字幕（cues） */
  source: 'shots' | 'cues';
  /** 用字幕的哪一行（text = 原文，text2 = 译文） */
  field: 'text' | 'text2';
  provider: VoiceProvider;
  /** clone：本人复刻音色 id；local：本机音色 id；auto：高保真通道音色名（空 = 按语言默认） */
  voiceId: string;
  lang: string;
  rate: number;
  gender: 'female' | 'male';
  volume: number;
  /** 有配音时原声压到多少（0–1） */
  duckOriginal: number;
  /** 字幕跟着配音走（合成后按实测时长重排字幕） */
  subtitlesFollow: boolean;
  segments: VoiceSegment[];
}

export interface AudioMix {
  originalVolume: number;
  /** 响度标准化到 -14 LUFS（各平台主流目标） */
  loudnorm: boolean;
  bgm: Bgm;
  voice: Voiceover;
}

export type LayerKind = 'badge' | 'guide' | 'text' | 'image';
export interface Layer {
  id: string;
  kind: LayerKind;
  text: string;
  /** image / badge 可用本机图片（品牌角标） */
  image: string;
  x: number;
  y: number;
  scale: number;
  color: string;
  bg: string;
  opacity: number;
  visible: boolean;
}

export interface RenderOutput {
  path: string;
  at: number;
  kind: 'full' | 'preview';
  sec: number;
  encoder: string;
}

export type OriginKind = 'blank' | 'quick' | 'replica' | 'highlight' | 'narrate' | 'hook' | 'recipe' | 'dub';
export interface RemixProject {
  v: 1;
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  platform: TargetPlatform;
  aspect: Aspect;
  shots: Shot[];
  title: TitleBox;
  subtitles: { style: SubtitleStyle; cues: SubtitleCue[] };
  audio: AudioMix;
  layers: Layer[];
  /** 纯净无框：标题、角标、引导条不画底框，只留描边文字 */
  clean: boolean;
  /** 发布用的文案草稿（送去发布时带过去） */
  caption: string;
  outputs: RenderOutput[];
  origin?: { kind: OriginKind; ref?: string; note?: string };
  /** 多钩子裂变：同一组变体共享 */
  hookGroup?: string;
}

export const LIMITS = {
  shots: 200,
  cues: 3000,
  layers: 20,
  text: 2000,
  name: 80,
  caption: 3000,
  segments: 600,
  outputs: 20,
  maxSec: 3 * 3600,
} as const;

// ── 基础校验工具 ──

export function round4(n: number): number {
  return Math.round(n * 10000) / 10000;
}
export function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}
export function num(v: unknown, def: number, lo: number, hi: number): number {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN;
  if (!Number.isFinite(n)) return def;
  return Math.min(hi, Math.max(lo, n));
}
export function str(v: unknown, max: number, def = ''): string {
  if (typeof v !== 'string') return def;
  // 去掉控制字符（保留换行 / 制表）
  // eslint-disable-next-line no-control-regex
  return v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').slice(0, max);
}
export function color(v: unknown, def: string): string {
  return typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v.toUpperCase() : def;
}
export function pick<T extends string>(v: unknown, list: readonly T[], def: T): T {
  return typeof v === 'string' && (list as readonly string[]).includes(v) ? (v as T) : def;
}
/** 只收绝对路径（posix 或 Windows 盘符 / UNC），拒绝换行与 NUL */
export function absPath(v: unknown): string {
  if (typeof v !== 'string' || !v || v.length > 1024 || /[\r\n\0]/.test(v)) return '';
  if (v.startsWith('/') || /^[A-Za-z]:[\\/]/.test(v) || v.startsWith('\\\\')) return v;
  return '';
}
export function newId(prefix = ''): string {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}
function idOf(v: unknown, prefix: string): string {
  return typeof v === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(v) ? v : newId(prefix);
}

const VIDEO_EXT = /\.(mp4|mov|m4v|webm|mkv|avi|flv|ts|mts|3gp)$/i;
const IMAGE_EXT = /\.(jpe?g|png|webp|bmp|gif|heic|heif|tiff?)$/i;
const AUDIO_EXT = /\.(mp3|wav|m4a|aac|flac|ogg|opus)$/i;
export function mediaKindOf(path: string): 'video' | 'image' | 'audio' | 'other' {
  if (VIDEO_EXT.test(path)) return 'video';
  if (IMAGE_EXT.test(path)) return 'image';
  if (AUDIO_EXT.test(path)) return 'audio';
  return 'other';
}

// ── 默认值 ──

export function defaultTitle(): TitleBox {
  return { enabled: false, text: '', sub: '', x: 0.5, y: 0.2, scale: 1, color: '#FFFFFF', bg: '#E8352E', style: 'bar', durationSec: 0 };
}
export function defaultSubtitleStyle(): SubtitleStyle {
  return { enabled: true, mode: 'karaoke', x: 0.5, y: 0.74, scale: 1, color: '#FFFFFF', highlight: '#FFD400', outline: '#000000', box: false, color2: '#FFE7A8' };
}
export function defaultAudio(): AudioMix {
  return {
    originalVolume: 1,
    loudnorm: true,
    bgm: { path: '', volume: 0.25, duck: true, fadeIn: 1, fadeOut: 2, offset: 0 },
    voice: { enabled: false, source: 'shots', field: 'text', provider: 'auto', voiceId: '', lang: 'auto', rate: 1, gender: 'female', volume: 1, duckOriginal: 0.2, subtitlesFollow: true, segments: [] },
  };
}
export function defaultShot(src: string, kind: 'video' | 'image', inSec: number, outSec: number): Shot {
  return {
    id: newId('s'), src, kind, in: inSec, out: outSec, fit: 'blur', focusX: 0.5, focusY: 0.5, zoom: 1,
    motion: kind === 'image' ? 'zoomIn' : 'none', speed: 1, color: 'none', transition: 'none', transitionSec: 0.5,
    mute: false, volume: 1, text: '', note: '', enabled: true,
  };
}
export function blankProject(name: string, now: number, platform: TargetPlatform = 'douyin'): RemixProject {
  return {
    v: 1, id: newId('p'), name: name || 'Remix', createdAt: now, updatedAt: now, platform, aspect: RECOMMENDED_ASPECT[platform],
    shots: [], title: defaultTitle(), subtitles: { style: defaultSubtitleStyle(), cues: [] }, audio: defaultAudio(), layers: [],
    clean: false, caption: '', outputs: [],
  };
}

// ── 收口 ──

function normShot(raw: any): Shot | null {
  const src = absPath(raw?.src);
  if (!src) return null;
  const kind = raw?.kind === 'image' ? 'image' : 'video';
  const inS = num(raw?.in, 0, 0, LIMITS.maxSec);
  let outS = num(raw?.out, inS + (kind === 'image' ? 3 : 5), 0, LIMITS.maxSec);
  if (outS - inS < 0.1) outS = inS + 0.1;
  const visual = absPath(raw?.visual);
  const s: Shot = {
    id: idOf(raw?.id, 's'),
    src,
    kind,
    in: round3(inS),
    out: round3(outS),
    fit: pick(raw?.fit, FIT_MODES, 'blur'),
    focusX: round4(num(raw?.focusX, 0.5, 0, 1)),
    focusY: round4(num(raw?.focusY, 0.5, 0, 1)),
    zoom: round3(num(raw?.zoom, 1, 1, 2)),
    motion: pick(raw?.motion, MOTIONS, 'none'),
    speed: round3(num(raw?.speed, 1, 0.25, 4)),
    color: pick(raw?.color, COLOR_GRADES, 'none'),
    transition: pick(raw?.transition, TRANSITIONS, 'none'),
    transitionSec: round3(num(raw?.transitionSec, 0.5, 0.1, 2)),
    mute: raw?.mute === true,
    volume: round3(num(raw?.volume, 1, 0, 2)),
    text: str(raw?.text, LIMITS.text),
    note: str(raw?.note, 600),
    enabled: raw?.enabled !== false,
  };
  if (visual) {
    s.visual = visual;
    s.visualKind = raw?.visualKind === 'image' || mediaKindOf(visual) === 'image' ? 'image' : 'video';
    s.visualIn = round3(num(raw?.visualIn, 0, 0, LIMITS.maxSec));
  }
  return s;
}

function normCue(raw: any): SubtitleCue | null {
  const start = num(raw?.start, NaN, 0, LIMITS.maxSec);
  const end = num(raw?.end, NaN, 0, LIMITS.maxSec);
  const text = str(raw?.text, 500).trim();
  const text2 = str(raw?.text2, 500).trim();
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start || (!text && !text2)) return null;
  return { start: round3(start), end: round3(end), text, ...(text2 ? { text2 } : {}) };
}

function normLayer(raw: any): Layer | null {
  const kind = pick<LayerKind>(raw?.kind, ['badge', 'guide', 'text', 'image'], 'text');
  const text = str(raw?.text, 200);
  const image = absPath(raw?.image);
  if (!text.trim() && !image) return null;
  return {
    id: idOf(raw?.id, 'l'), kind, text, image,
    x: round4(num(raw?.x, 0.5, 0, 1)), y: round4(num(raw?.y, 0.5, 0, 1)), scale: round3(num(raw?.scale, 1, 0.3, 4)),
    color: color(raw?.color, '#FFFFFF'), bg: color(raw?.bg, '#000000'), opacity: round3(num(raw?.opacity, 1, 0.1, 1)), visible: raw?.visible !== false,
  };
}

function normSegment(raw: any): VoiceSegment | null {
  const text = str(raw?.text, 800).trim();
  if (!text) return null;
  const file = absPath(raw?.file);
  const dur = num(raw?.dur, NaN, 0, 600);
  const slot = num(raw?.slot, NaN, 0, 600);
  const tempo = num(raw?.tempo, NaN, 0.8, 1.25);
  return {
    id: idOf(raw?.id, 'v'),
    start: round3(num(raw?.start, 0, 0, LIMITS.maxSec)),
    text,
    ...(file ? { file } : {}),
    ...(Number.isFinite(dur) ? { dur: round3(dur) } : {}),
    ...(Number.isFinite(slot) ? { slot: round3(slot) } : {}),
    ...(Number.isFinite(tempo) ? { tempo: round3(tempo) } : {}),
  };
}

export function normalizeProject(raw: any, now: number): RemixProject {
  const base = blankProject('', now);
  const p: any = raw && typeof raw === 'object' ? raw : {};
  const platform = pick(p.platform, TARGET_PLATFORMS, 'douyin');
  const t = p.title || {};
  const ss = p.subtitles?.style || {};
  const a = p.audio || {};
  const b = a.bgm || {};
  const v = a.voice || {};
  const shots = (Array.isArray(p.shots) ? p.shots : []).slice(0, LIMITS.shots).map(normShot).filter((x: Shot | null): x is Shot => !!x);
  const cues = (Array.isArray(p.subtitles?.cues) ? p.subtitles.cues : []).slice(0, LIMITS.cues).map(normCue).filter((x: SubtitleCue | null): x is SubtitleCue => !!x)
    .sort((x: SubtitleCue, y: SubtitleCue) => x.start - y.start);
  const out: RemixProject = {
    v: 1,
    id: idOf(p.id, 'p'),
    name: str(p.name, LIMITS.name).trim() || 'Remix',
    createdAt: num(p.createdAt, now, 0, 9e15),
    updatedAt: num(p.updatedAt, now, 0, 9e15),
    platform,
    aspect: pick(p.aspect, ASPECTS, RECOMMENDED_ASPECT[platform]),
    shots,
    title: {
      enabled: t.enabled === true,
      text: str(t.text, 120),
      sub: str(t.sub, 120),
      x: round4(num(t.x, base.title.x, 0, 1)),
      y: round4(num(t.y, base.title.y, 0, 1)),
      scale: round3(num(t.scale, 1, 0.4, 3)),
      color: color(t.color, base.title.color),
      bg: color(t.bg, base.title.bg),
      style: pick<TitleStyle>(t.style, ['bar', 'card', 'plain'], 'bar'),
      durationSec: round3(num(t.durationSec, 0, 0, LIMITS.maxSec)),
    },
    subtitles: {
      style: {
        enabled: ss.enabled !== false,
        mode: pick<SubtitleMode>(ss.mode, ['plain', 'karaoke', 'bilingual'], 'karaoke'),
        x: round4(num(ss.x, 0.5, 0, 1)),
        y: round4(num(ss.y, base.subtitles.style.y, 0, 1)),
        scale: round3(num(ss.scale, 1, 0.4, 3)),
        color: color(ss.color, '#FFFFFF'),
        highlight: color(ss.highlight, '#FFD400'),
        outline: color(ss.outline, '#000000'),
        box: ss.box === true,
        color2: color(ss.color2, '#FFE7A8'),
      },
      cues,
    },
    audio: {
      originalVolume: round3(num(a.originalVolume, 1, 0, 2)),
      loudnorm: a.loudnorm !== false,
      bgm: {
        path: absPath(b.path),
        volume: round3(num(b.volume, 0.25, 0, 1.5)),
        duck: b.duck !== false,
        fadeIn: round3(num(b.fadeIn, 1, 0, 10)),
        fadeOut: round3(num(b.fadeOut, 2, 0, 10)),
        offset: round3(num(b.offset, 0, 0, LIMITS.maxSec)),
      },
      voice: {
        enabled: v.enabled === true,
        source: v.source === 'cues' ? 'cues' : 'shots',
        field: v.field === 'text2' ? 'text2' : 'text',
        provider: pick<VoiceProvider>(v.provider, VOICE_PROVIDERS, 'auto'),
        voiceId: str(v.voiceId, 200),
        lang: typeof v.lang === 'string' && /^(auto|[a-z]{2,3}(-[A-Za-z0-9]{2,8})?)$/.test(v.lang) ? v.lang : 'auto',
        rate: round3(num(v.rate, 1, 0.5, 2)),
        gender: v.gender === 'male' ? 'male' : 'female',
        volume: round3(num(v.volume, 1, 0, 2)),
        duckOriginal: round3(num(v.duckOriginal, 0.2, 0, 1)),
        subtitlesFollow: v.subtitlesFollow !== false,
        segments: (Array.isArray(v.segments) ? v.segments : []).slice(0, LIMITS.segments).map(normSegment).filter((x: VoiceSegment | null): x is VoiceSegment => !!x)
          .sort((x: VoiceSegment, y: VoiceSegment) => x.start - y.start),
      },
    },
    layers: (Array.isArray(p.layers) ? p.layers : []).slice(0, LIMITS.layers).map(normLayer).filter((x: Layer | null): x is Layer => !!x),
    clean: p.clean === true,
    caption: str(p.caption, LIMITS.caption),
    outputs: (Array.isArray(p.outputs) ? p.outputs : []).map((o: any) => ({
      path: absPath(o?.path), at: num(o?.at, 0, 0, 9e15), kind: o?.kind === 'preview' ? 'preview' : 'full', sec: round3(num(o?.sec, 0, 0, LIMITS.maxSec)), encoder: str(o?.encoder, 40),
    })).filter((o: RenderOutput) => !!o.path).slice(-LIMITS.outputs) as RenderOutput[],
  };
  if (p.origin && typeof p.origin === 'object') {
    out.origin = {
      kind: pick<OriginKind>(p.origin.kind, ['blank', 'quick', 'replica', 'highlight', 'narrate', 'hook', 'recipe', 'dub'], 'blank'),
      ...(typeof p.origin.ref === 'string' ? { ref: str(p.origin.ref, 200) } : {}),
      ...(typeof p.origin.note === 'string' ? { note: str(p.origin.note, 400) } : {}),
    };
  }
  if (typeof p.hookGroup === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(p.hookGroup)) out.hookGroup = p.hookGroup;
  return out;
}

// ── 时间轴 ──

export function shotDuration(s: Pick<Shot, 'in' | 'out' | 'speed'>): number {
  return Math.max(0.1, (s.out - s.in) / (s.speed || 1));
}

export interface TimelineEntry {
  shot: Shot;
  index: number;
  start: number;
  dur: number;
  /** 进入下一镜的转场时长（已按前后两镜长度夹过；最后一镜 0） */
  xfade: number;
}

/** 转场最多占相邻两镜较短那镜的 40%（太长会把短镜头吃没） */
export function clampTransition(sec: number, a: number, b: number): number {
  const cap = Math.min(a, b) * 0.4;
  return round3(Math.max(0, Math.min(sec, cap, 2)));
}

export function timeline(p: Pick<RemixProject, 'shots'>): { entries: TimelineEntry[]; total: number } {
  const shots = p.shots.filter((s) => s.enabled);
  const entries: TimelineEntry[] = [];
  let t = 0;
  shots.forEach((shot, i) => {
    const dur = round3(shotDuration(shot));
    const next = shots[i + 1];
    const xf = next && shot.transition !== 'none' ? clampTransition(shot.transitionSec, dur, shotDuration(next)) : 0;
    entries.push({ shot, index: i, start: round3(t), dur, xfade: xf });
    t += dur - xf;
  });
  return { entries, total: round3(Math.max(0, t)) };
}

/** 成片总时长 */
export function projectDuration(p: Pick<RemixProject, 'shots'>): number {
  return timeline(p).total;
}

/**
 * 截取成片时间轴上的一段（5 秒极速试看用）：只留与窗口重叠的分镜、按窗口裁好入出点；
 * 字幕 / 配音段 / 标题框 / 配乐起点都平移到窗口起点。
 */
export function sliceProject(p: RemixProject, from: number, len: number): RemixProject {
  const { entries } = timeline(p);
  const to = from + len;
  const shots: Shot[] = [];
  for (const e of entries) {
    const end = e.start + e.dur;
    if (end <= from + 0.01 || e.start >= to - 0.01) continue;
    const headCut = Math.max(0, from - e.start);
    const tailEnd = Math.min(end, to) - e.start;
    const sp = e.shot.speed || 1;
    shots.push({
      ...e.shot,
      in: round3(e.shot.in + headCut * sp),
      out: round3(e.shot.in + tailEnd * sp),
      ...(e.shot.visual ? { visualIn: round3((e.shot.visualIn || 0) + headCut * sp) } : {}),
    });
  }
  if (shots.length) shots[shots.length - 1] = { ...shots[shots.length - 1], transition: 'none' };
  const shift = (x: number) => round3(x - from);
  const cues = p.subtitles.cues
    .filter((c) => c.end > from && c.start < to)
    .map((c) => ({ ...c, start: Math.max(0, shift(c.start)), end: Math.min(len, shift(c.end)) }))
    .filter((c) => c.end > c.start);
  const segments = p.audio.voice.segments
    .filter((s) => s.start < to && s.start + (s.dur || 0) > from)
    .filter((s) => s.start >= from - 0.01)
    .map((s) => ({ ...s, start: shift(s.start) }));
  const title = { ...p.title };
  if (title.enabled && title.durationSec > 0) {
    const left = title.durationSec - from;
    if (left <= 0) title.enabled = false;
    else title.durationSec = round3(left);
  }
  return {
    ...p,
    shots,
    title,
    subtitles: { style: p.subtitles.style, cues },
    audio: { ...p.audio, bgm: { ...p.audio.bgm, offset: round3(p.audio.bgm.offset + from), fadeIn: from > 0 ? 0 : p.audio.bgm.fadeIn }, voice: { ...p.audio.voice, segments } },
  };
}

/** 把分镜的台词按时间轴摊成配音段（每镜开头后 0.15 秒起念） */
export function shotVoiceLines(p: Pick<RemixProject, 'shots'>): Array<{ id: string; start: number; text: string; slot: number }> {
  return timeline(p).entries
    .filter((e) => e.shot.text.trim())
    .map((e) => ({ id: `sh-${e.shot.id}`, start: round3(e.start + 0.15), text: e.shot.text.trim(), slot: round3(Math.max(0.5, e.dur - 0.25)) }));
}

/** 字幕 → 配音段（译制用 text2） */
export function cueVoiceLines(cues: SubtitleCue[], field: 'text' | 'text2'): Array<{ id: string; start: number; text: string; slot: number }> {
  return cues
    .map((c, i) => ({ id: `cu-${i}`, start: c.start, text: String((field === 'text2' ? c.text2 : c.text) || '').trim(), slot: round3(c.end - c.start) }))
    .filter((x) => x.text);
}

/** 工程概要（列表 / 索引用，不带大字段） */
export interface ProjectSummary {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  platform: TargetPlatform;
  aspect: Aspect;
  shots: number;
  sec: number;
  cover: string;
  lastOutput: string;
  origin?: OriginKind;
  hookGroup?: string;
}

export function summarize(p: RemixProject): ProjectSummary {
  const first = p.shots.find((s) => s.enabled);
  const lastFull = [...p.outputs].reverse().find((o) => o.kind === 'full');
  return {
    id: p.id, name: p.name, createdAt: p.createdAt, updatedAt: p.updatedAt, platform: p.platform, aspect: p.aspect,
    shots: p.shots.length, sec: projectDuration(p), cover: first ? (first.visual || first.src) : '', lastOutput: lastFull?.path || '',
    ...(p.origin ? { origin: p.origin.kind } : {}), ...(p.hookGroup ? { hookGroup: p.hookGroup } : {}),
  };
}

/** 最近工程搜索：名称 / 台词 / 文案里包含关键词（不区分大小写），按更新时间倒序 */
export function searchProjects(list: ProjectSummary[], q: string): ProjectSummary[] {
  const k = q.trim().toLowerCase();
  const sorted = [...list].sort((a, b) => b.updatedAt - a.updatedAt);
  return k ? sorted.filter((x) => x.name.toLowerCase().includes(k)) : sorted;
}

// ── 配方（不带素材的工程模板）与品牌套件 ──

export interface Recipe {
  id: string;
  name: string;
  createdAt: number;
  platform: TargetPlatform;
  aspect: Aspect;
  title: TitleBox;
  subtitleStyle: SubtitleStyle;
  audio: { originalVolume: number; loudnorm: boolean; bgm: Bgm; voice: Omit<Voiceover, 'segments'> };
  layers: Layer[];
  clean: boolean;
  shotDefaults: Pick<Shot, 'fit' | 'color' | 'transition' | 'transitionSec' | 'motion'>;
}

export function recipeFromProject(p: RemixProject, name: string, now: number): Recipe {
  const first = p.shots[0];
  const { segments: _seg, ...voice } = p.audio.voice;
  return {
    id: newId('r'), name: str(name, LIMITS.name).trim() || p.name, createdAt: now, platform: p.platform, aspect: p.aspect,
    title: { ...p.title, text: p.title.text, sub: p.title.sub }, subtitleStyle: { ...p.subtitles.style },
    audio: { originalVolume: p.audio.originalVolume, loudnorm: p.audio.loudnorm, bgm: { ...p.audio.bgm }, voice },
    layers: p.layers.map((l) => ({ ...l })), clean: p.clean,
    shotDefaults: { fit: first?.fit || 'blur', color: first?.color || 'none', transition: first?.transition || 'none', transitionSec: first?.transitionSec || 0.5, motion: first?.motion || 'none' },
  };
}

export function normalizeRecipe(raw: any, now: number): Recipe | null {
  if (!raw || typeof raw !== 'object') return null;
  const asProject = normalizeProject({
    platform: raw.platform, aspect: raw.aspect, title: raw.title, subtitles: { style: raw.subtitleStyle, cues: [] },
    audio: { ...(raw.audio || {}), voice: { ...(raw.audio?.voice || {}), segments: [] } }, layers: raw.layers, clean: raw.clean,
    shots: [{ src: '/x', kind: 'video', in: 0, out: 1, ...(raw.shotDefaults || {}) }],
  }, now);
  const sd = asProject.shots[0];
  const { segments: _seg, ...voice } = asProject.audio.voice;
  return {
    id: idOf(raw.id, 'r'), name: str(raw.name, LIMITS.name).trim() || 'Recipe', createdAt: num(raw.createdAt, now, 0, 9e15),
    platform: asProject.platform, aspect: asProject.aspect, title: asProject.title, subtitleStyle: asProject.subtitles.style,
    audio: { originalVolume: asProject.audio.originalVolume, loudnorm: asProject.audio.loudnorm, bgm: asProject.audio.bgm, voice },
    layers: asProject.layers, clean: asProject.clean,
    shotDefaults: { fit: sd.fit, color: sd.color, transition: sd.transition, transitionSec: sd.transitionSec, motion: sd.motion },
  };
}

/** 把配方套到工程上（素材、字幕内容、台词不动） */
export function applyRecipe(p: RemixProject, r: Recipe): RemixProject {
  return {
    ...p,
    platform: r.platform,
    aspect: r.aspect,
    title: { ...r.title, text: p.title.text || r.title.text, sub: p.title.sub || r.title.sub },
    subtitles: { style: { ...r.subtitleStyle }, cues: p.subtitles.cues },
    audio: { originalVolume: r.audio.originalVolume, loudnorm: r.audio.loudnorm, bgm: { ...r.audio.bgm }, voice: { ...r.audio.voice, segments: p.audio.voice.segments } },
    layers: r.layers.map((l) => ({ ...l, id: newId('l') })),
    clean: r.clean,
    shots: p.shots.map((s) => ({ ...s, ...r.shotDefaults, motion: s.kind === 'image' && r.shotDefaults.motion === 'none' ? s.motion : r.shotDefaults.motion })),
  };
}

export interface BrandKit {
  id: string;
  name: string;
  /** 角标文字（如账号名 / 品牌名） */
  badgeText: string;
  /** 角标图片（已复制进工作台数据目录） */
  badgeImage: string;
  corner: 'tl' | 'tr' | 'bl' | 'br';
  color: string;
  bg: string;
  /** 底部引导条文字（如「关注我，每天一个干货」） */
  guideText: string;
  titleBg: string;
}

export function normalizeBrandKit(raw: any): BrandKit | null {
  if (!raw || typeof raw !== 'object') return null;
  const badgeText = str(raw.badgeText, 40).trim();
  const badgeImage = absPath(raw.badgeImage);
  const guideText = str(raw.guideText, 60).trim();
  if (!badgeText && !badgeImage && !guideText) return null;
  return {
    id: idOf(raw.id, 'b'), name: str(raw.name, 40).trim() || badgeText || 'Brand', badgeText, badgeImage,
    corner: pick(raw.corner, ['tl', 'tr', 'bl', 'br'] as const, 'tl'), color: color(raw.color, '#FFFFFF'), bg: color(raw.bg, '#111111'),
    guideText, titleBg: color(raw.titleBg, '#E8352E'),
  };
}

/** 品牌套件 → 图层：角标放在安全区内的角上，引导条贴安全区底边 */
export function brandLayers(kit: BrandKit, safe: SafeArea): Layer[] {
  const out: Layer[] = [];
  if (kit.badgeText || kit.badgeImage) {
    const left = kit.corner === 'tl' || kit.corner === 'bl';
    const top = kit.corner === 'tl' || kit.corner === 'tr';
    out.push({
      id: newId('l'), kind: 'badge', text: kit.badgeText, image: kit.badgeImage,
      x: round4(left ? safe.left + 0.1 : 1 - safe.right - 0.1), y: round4(top ? safe.top + 0.03 : 1 - safe.bottom - 0.03),
      scale: 1, color: kit.color, bg: kit.bg, opacity: 0.92, visible: true,
    });
  }
  if (kit.guideText) {
    out.push({ id: newId('l'), kind: 'guide', text: kit.guideText, image: '', x: 0.5, y: round4(1 - safe.bottom - 0.035), scale: 1, color: kit.color, bg: kit.bg, opacity: 0.88, visible: true });
  }
  return out;
}
