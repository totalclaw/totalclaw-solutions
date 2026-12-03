/**
 * 视频二创 · 自然语言修片：模型只返回「改动清单」（白名单里的字段），这里逐条校验后在副本上套用，
 * 生成差异列表给你预览；你点「应用」才落盘。不在白名单里的改动、越界的镜号一律拒收并列出原因。
 */
import { normalizeProject, type RemixProject } from './model';

export type PatchTarget = 'shot' | 'title' | 'subtitles' | 'audio' | 'project';
export interface PatchOp {
  op: 'set' | 'remove' | 'move' | 'duplicate';
  target: PatchTarget;
  index?: number;
  to?: number;
  field?: string;
  value?: unknown;
}

export const SHOT_FIELDS = ['in', 'out', 'speed', 'color', 'transition', 'transitionSec', 'fit', 'zoom', 'motion', 'mute', 'volume', 'text', 'note', 'enabled', 'focusX'] as const;
export const TITLE_FIELDS = ['enabled', 'text', 'sub', 'style', 'durationSec', 'color', 'bg', 'y', 'scale'] as const;
export const SUBTITLE_FIELDS = ['enabled', 'mode', 'y', 'scale', 'color', 'highlight', 'box'] as const;
export const AUDIO_FIELDS = ['originalVolume', 'loudnorm', 'bgmVolume', 'bgmDuck', 'voiceEnabled', 'voiceRate', 'voiceGender'] as const;
export const PROJECT_FIELDS = ['aspect', 'platform', 'clean', 'caption', 'name'] as const;

const FIELDS: Record<PatchTarget, readonly string[]> = {
  shot: SHOT_FIELDS, title: TITLE_FIELDS, subtitles: SUBTITLE_FIELDS, audio: AUDIO_FIELDS, project: PROJECT_FIELDS,
};

export interface PatchChange {
  op: PatchOp['op'];
  target: PatchTarget;
  index?: number;
  to?: number;
  field?: string;
  before?: unknown;
  after?: unknown;
}
export interface PatchSkip {
  op: unknown;
  reason: 'bad_op' | 'bad_target' | 'bad_field' | 'bad_index' | 'no_change' | 'unverified';
}
export interface PatchResult {
  project: RemixProject;
  changes: PatchChange[];
  skipped: PatchSkip[];
}

function audioGet(p: RemixProject, f: string): unknown {
  switch (f) {
    case 'originalVolume': return p.audio.originalVolume;
    case 'loudnorm': return p.audio.loudnorm;
    case 'bgmVolume': return p.audio.bgm.volume;
    case 'bgmDuck': return p.audio.bgm.duck;
    case 'voiceEnabled': return p.audio.voice.enabled;
    case 'voiceRate': return p.audio.voice.rate;
    case 'voiceGender': return p.audio.voice.gender;
    default: return undefined;
  }
}
function audioSet(p: any, f: string, v: unknown): void {
  switch (f) {
    case 'originalVolume': p.audio.originalVolume = v; break;
    case 'loudnorm': p.audio.loudnorm = v; break;
    case 'bgmVolume': p.audio.bgm.volume = v; break;
    case 'bgmDuck': p.audio.bgm.duck = v; break;
    case 'voiceEnabled': p.audio.voice.enabled = v; break;
    case 'voiceRate': p.audio.voice.rate = v; break;
    case 'voiceGender': p.audio.voice.gender = v; break;
    default: break;
  }
}

function readField(p: RemixProject, op: PatchOp): unknown {
  switch (op.target) {
    case 'shot': return (p.shots[op.index as number] as any)?.[op.field as string];
    case 'title': return (p.title as any)[op.field as string];
    case 'subtitles': return (p.subtitles.style as any)[op.field as string];
    case 'audio': return audioGet(p, op.field as string);
    default: return (p as any)[op.field as string];
  }
}

/** 模型的原始输出 → 结构化改动（形状不对的丢进 skipped） */
export function parseOps(raw: unknown): { ops: PatchOp[]; skipped: PatchSkip[] } {
  const list: any[] = Array.isArray((raw as any)?.ops) ? (raw as any).ops : Array.isArray(raw) ? (raw as any[]) : [];
  const ops: PatchOp[] = [];
  const skipped: PatchSkip[] = [];
  for (const it of list.slice(0, 60)) {
    const op = it?.op;
    const target = it?.target;
    if (!['set', 'remove', 'move', 'duplicate'].includes(op)) { skipped.push({ op: it, reason: 'bad_op' }); continue; }
    if (!(target in FIELDS)) { skipped.push({ op: it, reason: 'bad_target' }); continue; }
    if (op !== 'set' && target !== 'shot') { skipped.push({ op: it, reason: 'bad_target' }); continue; }
    if (op === 'set' && !FIELDS[target as PatchTarget].includes(String(it?.field))) { skipped.push({ op: it, reason: 'bad_field' }); continue; }
    const o: PatchOp = { op, target };
    if (it?.index !== undefined) o.index = Math.floor(Number(it.index));
    if (it?.to !== undefined) o.to = Math.floor(Number(it.to));
    if (op === 'set') { o.field = String(it.field); o.value = it.value; }
    ops.push(o);
  }
  return { ops, skipped };
}

/**
 * 在副本上逐条套用；镜号以套用前的工程为准（删除 / 移动按从后往前的顺序做，免得前面的操作把后面的镜号挪了）。
 * 每条记 before / after（after 取收口后的真实值：模型给的 speed=10 会被夹成 4，预览里看到的就是 4）。
 */
export function applyPatch(base: RemixProject, ops: PatchOp[], now: number): PatchResult {
  const draft: any = JSON.parse(JSON.stringify(base));
  const changes: PatchChange[] = [];
  const skipped: PatchSkip[] = [];
  const n = base.shots.length;
  const sets = ops.filter((o) => o.op === 'set');
  const structural = ops.filter((o) => o.op !== 'set');
  // 先改字段（镜号对应原工程）
  for (const o of sets) {
    if (o.target === 'shot' && (!Number.isInteger(o.index) || (o.index as number) < 0 || (o.index as number) >= n)) { skipped.push({ op: o, reason: 'bad_index' }); continue; }
    const before = readField(base, o);
    if (o.target === 'shot') draft.shots[o.index as number][o.field as string] = o.value;
    else if (o.target === 'title') draft.title[o.field as string] = o.value;
    else if (o.target === 'subtitles') draft.subtitles.style[o.field as string] = o.value;
    else if (o.target === 'audio') audioSet(draft, o.field as string, o.value);
    else draft[o.field as string] = o.value;
    changes.push({ op: 'set', target: o.target, index: o.index, field: o.field, before });
  }
  // 再做结构改动：按原镜号从大到小，避免互相影响
  const ids: string[] = draft.shots.map((s: any) => s.id);
  const byIndex = (i: number) => draft.shots.find((s: any) => s.id === ids[i]);
  const sorted = [...structural].sort((a, b) => (b.index ?? -1) - (a.index ?? -1));
  for (const o of sorted) {
    const i = o.index as number;
    if (!Number.isInteger(i) || i < 0 || i >= n || !byIndex(i)) { skipped.push({ op: o, reason: 'bad_index' }); continue; }
    const cur = draft.shots.indexOf(byIndex(i));
    if (o.op === 'remove') {
      draft.shots.splice(cur, 1);
      changes.push({ op: 'remove', target: 'shot', index: i });
    } else if (o.op === 'duplicate') {
      const copy = { ...draft.shots[cur], id: `${draft.shots[cur].id}d${Math.random().toString(36).slice(2, 5)}` };
      draft.shots.splice(cur + 1, 0, copy);
      changes.push({ op: 'duplicate', target: 'shot', index: i });
    } else {
      const to = o.to as number;
      if (!Number.isInteger(to) || to < 0 || to >= draft.shots.length) { skipped.push({ op: o, reason: 'bad_index' }); continue; }
      const [s] = draft.shots.splice(cur, 1);
      draft.shots.splice(to, 0, s);
      changes.push({ op: 'move', target: 'shot', index: i, to });
    }
  }
  const project = normalizeProject({ ...draft, updatedAt: now }, now);
  // after 用收口后的值；改了等于没改的去掉
  const finalChanges: PatchChange[] = [];
  for (const c of changes) {
    if (c.op !== 'set') { finalChanges.push(c); continue; }
    const id = c.target === 'shot' ? base.shots[c.index as number]?.id : '';
    const target = c.target === 'shot' ? project.shots.find((s) => s.id === id) : null;
    const after = c.target === 'shot'
      ? (target as any)?.[c.field as string]
      : readField(project, { op: 'set', target: c.target, field: c.field });
    if (c.target === 'shot' && !target) { finalChanges.push({ ...c, after: undefined }); continue; }
    if (JSON.stringify(after) === JSON.stringify(c.before)) { skipped.push({ op: c, reason: 'no_change' }); continue; }
    finalChanges.push({ ...c, after });
  }
  return { project, changes: finalChanges, skipped };
}

/** 给模型看的工程摘要（不带本机路径，只带文件名；镜号从 0 起） */
export function projectBrief(p: RemixProject): unknown {
  const base = (s: string) => s.split(/[\\/]/).pop() || s;
  return {
    name: p.name, platform: p.platform, aspect: p.aspect, clean: p.clean,
    title: { enabled: p.title.enabled, text: p.title.text, sub: p.title.sub, style: p.title.style, durationSec: p.title.durationSec },
    subtitles: { enabled: p.subtitles.style.enabled, mode: p.subtitles.style.mode, cues: p.subtitles.cues.length },
    audio: { originalVolume: p.audio.originalVolume, loudnorm: p.audio.loudnorm, bgm: !!p.audio.bgm.path, bgmVolume: p.audio.bgm.volume, voiceEnabled: p.audio.voice.enabled },
    shots: p.shots.map((s, i) => ({
      index: i, file: base(s.visual || s.src), kind: s.kind, in: s.in, out: s.out, speed: s.speed, color: s.color, fit: s.fit, zoom: s.zoom,
      motion: s.motion, transition: s.transition, mute: s.mute, enabled: s.enabled, text: s.text.slice(0, 200), note: s.note.slice(0, 200),
    })),
  };
}
