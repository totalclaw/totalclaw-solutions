/**
 * 视频二创 · 剪映草稿导出：工程 → draft_content.json + draft_meta_info.json（多轨、非破坏：素材引用你本机原文件）。
 *
 * 轨道：主视频轨（分镜，含原声音量 / 倍速 / 景别缩放）+ 文字轨（字幕、标题框、图层文字）+ 音频轨（配音逐句、配乐）。
 * 剪映的转场 / 调色 / 运镜各版本格式差异大，不导出（在剪映里加）；视频轨首尾相接，字幕按成片时间轴换算到草稿时间轴。
 * 时间单位：微秒。纯函数（写盘在 runner.ts）。
 */
import { CANVAS, timeline, type RemixProject, type SubtitleCue } from './model';
import type { ProbeInfo } from './plan';

const US = 1_000_000;
const us = (sec: number) => Math.max(0, Math.round(sec * US));

export interface JianyingInput {
  project: RemixProject;
  probes: Record<string, ProbeInfo>;
  /** 已合成好的配音段（绝对路径 + 成片时间轴上的开始秒 + 时长） */
  voice: Array<{ file: string; start: number; dur: number }>;
  draftName: string;
  draftDir: string;
  draftRoot: string;
  now: number;
  os: 'mac' | 'windows';
  uuid: () => string;
}

/** 成片时间（有转场重叠）→ 草稿时间（视频首尾相接） */
export function timeMapper(p: RemixProject): (t: number) => number {
  const { entries } = timeline(p);
  const jyStarts: number[] = [];
  let acc = 0;
  for (const e of entries) { jyStarts.push(acc); acc += e.dur; }
  return (t: number) => {
    if (!entries.length) return t;
    let k = entries.length - 1;
    for (let i = 0; i < entries.length; i += 1) {
      if (t < entries[i].start + entries[i].dur - entries[i].xfade || i === entries.length - 1) { k = i; break; }
    }
    return Math.max(0, jyStarts[k] + (t - entries[k].start));
  };
}

function rgb(hex: string): [number, number, number] {
  const h = /^#([0-9a-f]{6})$/i.exec(hex)?.[1] || 'FFFFFF';
  return [0, 2, 4].map((i) => Math.round((parseInt(h.slice(i, i + 2), 16) / 255) * 10000) / 10000) as [number, number, number];
}

function emptyMaterials(): Record<string, unknown[]> {
  const keys = ['ai_translates', 'audio_balances', 'audio_effects', 'audio_fades', 'audio_track_indexes', 'audios', 'beats', 'canvases', 'chromas', 'color_curves',
    'digital_humans', 'drafts', 'effects', 'flowers', 'green_screens', 'handwrites', 'hsl', 'images', 'log_color_wheels', 'loudnesses', 'manual_deformations',
    'masks', 'material_animations', 'material_colors', 'multi_language_refs', 'placeholders', 'plugin_effects', 'primary_color_wheels', 'realtime_denoises',
    'shapes', 'smart_crops', 'smart_relights', 'sound_channel_mappings', 'speeds', 'stickers', 'tail_leaders', 'text_templates', 'texts', 'time_marks',
    'transitions', 'video_effects', 'video_trackings', 'videos', 'vocal_beautifys', 'vocal_separations'];
  return Object.fromEntries(keys.map((k) => [k, []]));
}

function segmentBase(id: string, materialId: string, start: number, dur: number, refs: string[]): Record<string, unknown> {
  return {
    id, material_id: materialId, target_timerange: { start: us(start), duration: us(dur) }, source_timerange: null,
    speed: 1, volume: 1, extra_material_refs: refs, visible: true, render_index: 0, track_render_index: 0, enable_adjust: true,
    enable_color_curves: true, enable_color_wheels: true, enable_lut: true, enable_adjust_mask: false, reverse: false, intensifies_audio: false,
    is_placeholder: false, is_tone_modify: false, keyframe_refs: [], last_nonzero_volume: 1, cartoon: false, uniform_scale: { on: true, value: 1 },
    clip: { alpha: 1, flip: { horizontal: false, vertical: false }, rotation: 0, scale: { x: 1, y: 1 }, transform: { x: 0, y: 0 } },
    hdr_settings: null, common_keyframes: [], group_id: '', template_id: '', template_scene: 'default', track_attribute: 0, responsive_layout: { enable: false, horizontal_pos_layout: 0, size_layout: 0, target_follow: '', vertical_pos_layout: 0 },
  };
}

export function buildJianyingDraft(input: JianyingInput): { content: Record<string, unknown>; meta: Record<string, unknown>; total: number } {
  const p = input.project;
  const { w, h } = CANVAS[p.aspect];
  const { entries } = timeline(p);
  const map = timeMapper(p);
  const m = emptyMaterials();
  const videoSegs: unknown[] = [];
  const textSegs: unknown[] = [];
  const voiceSegs: unknown[] = [];
  const bgmSegs: unknown[] = [];
  const draftMaterials: unknown[] = [];
  const videoMatByPath = new Map<string, string>();
  const nowUs = input.now * 1000;

  const addVideoMaterial = (path: string, kind: 'video' | 'image'): string => {
    const key = `${kind}:${path}`;
    const hit = videoMatByPath.get(key);
    if (hit) return hit;
    const id = input.uuid();
    const pr = input.probes[path];
    const name = path.split(/[\\/]/).pop() || path;
    const dur = kind === 'image' ? 10800 * US : us(pr?.duration || 0);
    m.videos.push({
      id, type: kind === 'image' ? 'photo' : 'video', path, material_name: name, duration: dur, width: pr?.width || w, height: pr?.height || h,
      category_name: 'local', category_id: '', check_flag: 63487, crop: { lower_left_x: 0, lower_left_y: 1, lower_right_x: 1, lower_right_y: 1, upper_left_x: 0, upper_left_y: 0, upper_right_x: 1, upper_right_y: 0 },
      crop_ratio: 'free', crop_scale: 1, has_audio: !!pr?.hasAudio, local_material_id: '', media_path: '', source_platform: 0, extra_type_option: 0,
    });
    draftMaterials.push({
      create_time: Math.floor(input.now / 1000), duration: dur, extra_info: name, file_Path: path, height: pr?.height || h, id: input.uuid(),
      import_time: Math.floor(input.now / 1000), import_time_ms: nowUs, item_source: 1, md5: '', metetype: kind === 'image' ? 'photo' : 'video',
      roughcut_time_range: { duration: -1, start: -1 }, sub_time_range: { duration: -1, start: -1 }, type: 0, width: pr?.width || w,
    });
    videoMatByPath.set(key, id);
    return id;
  };

  // 主视频轨
  let acc = 0;
  for (const e of entries) {
    const s = e.shot;
    const picPath = s.visual || s.src;
    const picKind = s.visual ? s.visualKind || 'video' : s.kind;
    const matId = addVideoMaterial(picPath, picKind);
    const speedId = input.uuid();
    const sp = picKind === 'video' && !s.visual ? s.speed : 1;
    m.speeds.push({ id: speedId, type: 'speed', mode: 0, speed: sp, curve_speed: null });
    const refs = [speedId];
    if (s.fit === 'blur') {
      const canvasId = input.uuid();
      m.canvases.push({ id: canvasId, type: 'canvas_blur', blur: 0.375, color: '', image: '', image_id: '', image_name: '', album_image: '', source_platform: 0, team_id: '' });
      refs.push(canvasId);
    }
    const pr = input.probes[picPath];
    let scale = s.zoom;
    let tx = 0;
    let ty = 0;
    if (s.fit === 'crop' && pr?.width && pr?.height) {
      const fitK = Math.min(w / pr.width, h / pr.height);
      const coverK = Math.max(w / pr.width, h / pr.height);
      scale = (coverK / fitK) * s.zoom;
      const sw = pr.width * fitK * scale;
      const sh = pr.height * fitK * scale;
      tx = ((0.5 - s.focusX) * (sw - w) * 2) / w;
      ty = -((0.5 - s.focusY) * (sh - h) * 2) / h;
    }
    const srcIn = s.visual ? s.visualIn || 0 : s.in;
    const seg = segmentBase(input.uuid(), matId, acc, e.dur, refs);
    seg.source_timerange = picKind === 'image' ? { start: 0, duration: us(e.dur) } : { start: us(srcIn), duration: us(e.dur * sp) };
    seg.speed = sp;
    seg.volume = s.visual || s.mute ? 0 : Math.round(s.volume * p.audio.originalVolume * 1000) / 1000;
    seg.clip = { alpha: 1, flip: { horizontal: false, vertical: false }, rotation: 0, scale: { x: scale, y: scale }, transform: { x: Math.round(tx * 10000) / 10000, y: Math.round(ty * 10000) / 10000 } };
    videoSegs.push(seg);
    acc += e.dur;
  }
  const total = acc;

  // 文字：字幕 / 标题 / 图层
  const addText = (text: string, start: number, dur: number, x: number, y: number, size: number, color: string, bold = true): void => {
    if (!text.trim() || dur <= 0.05) return;
    const id = input.uuid();
    const len = Array.from(text).length;
    const content = { text, styles: [{ range: [0, len], size, bold, fill: { alpha: 1, content: { render_type: 'solid', solid: { alpha: 1, color: rgb(color) } } }, font: { id: '', path: '' }, strokes: [{ content: { render_type: 'solid', solid: { alpha: 1, color: [0, 0, 0] } }, width: 0.08 }] }] };
    m.texts.push({
      id, type: 'text', content: JSON.stringify(content), font_size: size, text_color: color, alignment: 1, line_spacing: 0.02, typesetting: 0,
      check_flag: 7, global_alpha: 1, has_shadow: false, letter_spacing: 0, text_size: 30, border_width: 0.08, border_color: '#000000', words: { start_time: [], end_time: [], text: [] },
    });
    const seg = segmentBase(input.uuid(), id, start, dur, []);
    seg.clip = { alpha: 1, flip: { horizontal: false, vertical: false }, rotation: 0, scale: { x: 1, y: 1 }, transform: { x: Math.round((x * 2 - 1) * 10000) / 10000, y: Math.round((1 - y * 2) * 10000) / 10000 } };
    textSegs.push(seg);
  };
  const st = p.subtitles.style;
  if (st.enabled) {
    p.subtitles.cues.forEach((c: SubtitleCue) => {
      const a = map(c.start);
      const b = Math.min(total, map(c.end));
      const text = st.mode === 'bilingual' && c.text2 ? `${c.text}\n${c.text2}` : c.text;
      addText(text, a, b - a, st.x, st.y, Math.round(8 * st.scale), st.color);
    });
  }
  if (p.title.enabled && p.title.text.trim()) {
    const dur = p.title.durationSec > 0 ? Math.min(total, map(p.title.durationSec)) : total;
    addText([p.title.text, p.title.sub].filter(Boolean).join('\n'), 0, dur, p.title.x, p.title.y, Math.round(12 * p.title.scale), p.title.color);
  }
  for (const l of p.layers) if (l.visible && l.text.trim()) addText(l.text, 0, total, l.x, l.y, Math.round((l.kind === 'text' ? 9 : 6) * l.scale), l.color);

  // 音频：配音逐句 + 配乐
  const addAudio = (path: string, start: number, dur: number, srcStart: number, volume: number, segs: unknown[], name: string): void => {
    if (dur <= 0.05) return;
    const id = input.uuid();
    m.audios.push({ id, type: 'extract_music', name, path, duration: us(dur + srcStart), category_name: 'local', check_flag: 1, local_material_id: '', music_id: input.uuid(), source_platform: 0, wave_points: [] });
    const speedId = input.uuid();
    m.speeds.push({ id: speedId, type: 'speed', mode: 0, speed: 1, curve_speed: null });
    const seg = segmentBase(input.uuid(), id, start, dur, [speedId]);
    seg.source_timerange = { start: us(srcStart), duration: us(dur) };
    seg.volume = volume;
    seg.clip = null;
    segs.push(seg);
    draftMaterials.push({
      create_time: Math.floor(input.now / 1000), duration: us(dur), extra_info: name, file_Path: path, height: 0, id: input.uuid(), import_time: Math.floor(input.now / 1000),
      import_time_ms: nowUs, item_source: 1, md5: '', metetype: 'music', roughcut_time_range: { duration: -1, start: -1 }, sub_time_range: { duration: -1, start: -1 }, type: 0, width: 0,
    });
  };
  input.voice.forEach((v, i) => addAudio(v.file, Math.min(total, map(v.start)), Math.min(v.dur, Math.max(0, total - map(v.start))), 0, p.audio.voice.volume, voiceSegs, `voice-${i + 1}`));
  if (p.audio.bgm.path && p.audio.bgm.volume > 0) {
    const bp = input.probes[p.audio.bgm.path];
    const avail = bp?.duration ? Math.max(0, bp.duration - p.audio.bgm.offset) : total;
    addAudio(p.audio.bgm.path, 0, Math.min(total, avail || total), p.audio.bgm.offset, p.audio.bgm.volume, bgmSegs, p.audio.bgm.path.split(/[\\/]/).pop() || 'bgm');
  }

  const track = (type: 'video' | 'text' | 'audio', segments: unknown[], name = '') => ({ id: input.uuid(), type, attribute: 0, flag: 0, is_default_name: !name, name, segments });
  const tracks = [track('video', videoSegs)];
  if (voiceSegs.length) tracks.push(track('audio', voiceSegs, 'voice'));
  if (bgmSegs.length) tracks.push(track('audio', bgmSegs, 'bgm'));
  if (textSegs.length) tracks.push(track('text', textSegs));

  const draftId = input.uuid();
  const content: Record<string, unknown> = {
    canvas_config: { width: w, height: h, ratio: 'original' },
    color_space: 0,
    config: {
      adjust_max_index: 1, attachment_info: [], combination_max_index: 1, export_range: null, extract_audio_last_index: 1, lyrics_recognition_id: '', lyrics_sync: true,
      lyrics_taskinfo: [], maintrack_adsorb: true, material_save_mode: 0, original_sound_last_index: 1, record_audio_last_index: 1, sticker_max_index: 1,
      subtitle_recognition_id: '', subtitle_sync: true, subtitle_taskinfo: [], system_font_list: [], video_mute: false, zoom_info_params: null,
    },
    cover: null, create_time: 0, duration: us(total), extra_info: null, fps: 30.0, free_render_index_mode_on: false, group_container: null, id: draftId,
    keyframe_graph_list: [], keyframes: { adjusts: [], audios: [], effects: [], filters: [], handwrites: [], stickers: [], texts: [], videos: [] },
    last_modified_platform: { app_id: 3704, app_source: 'lv', app_version: '5.9.0', device_id: '', hard_disk_id: '', mac_address: '', os: input.os, os_version: '' },
    materials: m, mutable_config: null, name: '', new_version: '110.0.0',
    platform: { app_id: 3704, app_source: 'lv', app_version: '5.9.0', device_id: '', hard_disk_id: '', mac_address: '', os: input.os, os_version: '' },
    relationships: [], render_index_track_mode_on: false, retouch_cover: null, source: 'default', static_cover_image_path: '', time_marks: null,
    tracks, update_time: 0, version: 360000,
  };
  const meta: Record<string, unknown> = {
    cloud_package_completed_time: '', draft_cloud_capcut_purchase_info: '', draft_cloud_last_action_download: false, draft_cloud_materials: [], draft_cloud_purchase_info: '',
    draft_cloud_template_id: '', draft_cloud_tutorial_info: '', draft_cloud_videocut_purchase_info: '', draft_cover: '', draft_deeplink_url: '',
    draft_enterprise_info: { draft_enterprise_extra: '', draft_enterprise_id: '', draft_enterprise_name: '', enterprise_material: [] },
    draft_fold_path: input.draftDir, draft_id: draftId, draft_is_ai_packaging_used: false, draft_is_ai_shorts: false, draft_is_ai_translate: false,
    draft_is_article_video_draft: false, draft_is_from_deeplink: 'false', draft_is_invisible: false,
    draft_materials: [{ type: 0, value: draftMaterials }, { type: 1, value: [] }, { type: 2, value: [] }, { type: 3, value: [] }, { type: 6, value: [] }, { type: 7, value: [] }, { type: 8, value: [] }],
    draft_materials_copied_info: [], draft_name: input.draftName, draft_new_version: '', draft_removable_storage_device: '', draft_root_path: input.draftRoot,
    draft_segment_extra_info: [], draft_timeline_materials_size_: 0, draft_type: '', tm_draft_cloud_completed: '', tm_draft_cloud_modified: 0,
    tm_draft_create: nowUs, tm_draft_modified: nowUs, tm_draft_removed: 0, tm_duration: us(total),
  };
  return { content, meta, total };
}

/** 剪映草稿目录的常见位置（按系统）；找到第一个存在的 */
export function jianyingDraftCandidates(platform: string, home: string, localAppData: string): string[] {
  if (platform === 'darwin') {
    return [
      `${home}/Movies/JianyingPro/User Data/Projects/com.lveditor.draft`,
      `${home}/Movies/CapCut/User Data/Projects/com.lveditor.draft`,
    ];
  }
  if (platform === 'win32') {
    const base = localAppData || `${home}\\AppData\\Local`;
    return [
      `${base}\\JianyingPro\\User Data\\Projects\\com.lveditor.draft`,
      `${base}\\CapCut\\User Data\\Projects\\com.lveditor.draft`,
    ];
  }
  return [];
}

/** 草稿文件夹名：去掉文件系统不认的字符，限长 */
export function safeDraftName(name: string, stamp: string): string {
  // eslint-disable-next-line no-control-regex
  const clean = String(name || '').replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').replace(/\s+/g, ' ').trim().replace(/^[. ]+|[. ]+$/g, '');
  return `${(clean || 'Remix').slice(0, 48)}_${stamp}`;
}
