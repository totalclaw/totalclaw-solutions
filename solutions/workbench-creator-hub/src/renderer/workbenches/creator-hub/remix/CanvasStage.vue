<template>
  <div class="rx-stage-wrap" :style="{ maxWidth: maxWidth }">
    <div
      ref="stage"
      class="rx-stage"
      :style="{ aspectRatio: `${canvas.w} / ${canvas.h}` }"
      data-test="rx-stage"
      @pointermove="onMove"
      @pointerup="endDrag"
      @pointerleave="endDrag"
    >
      <!-- 画面：按当前播放位置取对应镜头的那一帧，画幅重构方式、景别、调色都用 CSS 近似（所见即所得的预览，成片以渲染为准） -->
      <template v-if="frame">
        <template v-if="frame.kind === 'video' && frame.playable">
          <video v-if="frame.fit === 'blur'" ref="bgVideo" class="rx-bg" :src="frame.url" muted preload="auto" :style="{ filter: `blur(12px) brightness(0.8) ${gradeFilter}` }"></video>
          <video ref="fgVideo" class="rx-fg" :src="frame.url" muted preload="auto" :style="fgStyle"></video>
        </template>
        <template v-else-if="frame.kind === 'image'">
          <img v-if="frame.fit === 'blur'" class="rx-bg" :src="frame.url" alt="" :style="{ filter: `blur(12px) brightness(0.8) ${gradeFilter}` }" />
          <img class="rx-fg" :src="frame.url" alt="" :style="fgStyle" />
        </template>
        <div v-else class="rx-noprev">{{ $t('这个格式不能在界面里预览（可以正常出片）') }}</div>
      </template>
      <div v-else class="rx-noprev">{{ $t('还没有镜头') }}</div>

      <!-- 安全区：被平台头像栏 / 文案区 / 按钮盖住的地方打上阴影 -->
      <template v-if="showSafe">
        <div class="rx-unsafe" :style="{ left: 0, top: 0, right: 0, height: pct(safe.top) }"></div>
        <div class="rx-unsafe" :style="{ left: 0, bottom: 0, right: 0, height: pct(safe.bottom) }"></div>
        <div class="rx-unsafe" :style="{ left: 0, top: pct(safe.top), bottom: pct(safe.bottom), width: pct(safe.left) }"></div>
        <div class="rx-unsafe" :style="{ right: 0, top: pct(safe.top), bottom: pct(safe.bottom), width: pct(safe.right) }"></div>
        <div class="rx-safe" :style="{ left: pct(safe.left), top: pct(safe.top), right: pct(safe.right), bottom: pct(safe.bottom) }"><span>{{ $t('安全区') }}</span></div>
      </template>

      <div v-if="snapX" class="rx-guide v"></div>
      <div v-if="snapY" class="rx-guide h"></div>

      <!-- 标题框 -->
      <div
        v-if="project.title.enabled && project.title.text && titleVisible"
        class="rx-el rx-title"
        :class="[`st-${project.clean ? 'plain' : project.title.style}`, { sel: selected === 'title' }]"
        :style="elPos(project.title.x, project.title.y)"
        data-test="rx-el-title"
        @pointerdown="startDrag($event, 'title')"
        @dblclick="edit('title')"
        @wheel.prevent="onWheel($event, 'title')"
      >
        <div class="main" :style="{ fontSize: px(titleFontPx(canvas.w, canvas.h, project.title.scale)), color: project.title.color, background: project.clean || project.title.style === 'plain' ? 'transparent' : project.title.bg }">{{ project.title.text }}</div>
        <div v-if="project.title.sub" class="sub" :style="{ fontSize: px(titleSubFontPx(canvas.w, canvas.h, project.title.scale)), color: project.title.style === 'bar' ? '#fff' : project.title.color, background: project.clean || project.title.style !== 'bar' ? 'transparent' : 'rgba(0,0,0,.72)' }">{{ project.title.sub }}</div>
      </div>

      <!-- 画布图层 -->
      <div
        v-for="l in visibleLayers"
        :key="l.id"
        class="rx-el rx-layer"
        :class="[`k-${l.kind}`, { sel: selected === l.id, clean: project.clean }]"
        :style="{ ...elPos(l.x, l.y), opacity: l.opacity }"
        :data-test="`rx-el-${l.kind}`"
        @pointerdown="startDrag($event, l.id)"
        @dblclick="edit(l.id)"
        @wheel.prevent="onWheel($event, l.id)"
      >
        <img v-if="l.image" :src="mediaUrl(l.image)" alt="" :style="{ height: l.kind === 'image' ? 'auto' : px(layerFontPx('badge', canvas.w, canvas.h, l.scale) * 1.8), width: l.kind === 'image' ? px(imageLayerWidth(canvas.w, l.scale)) : 'auto' }" />
        <span v-if="l.text && l.kind !== 'image'" :style="{ fontSize: px(layerFontPx(l.kind, canvas.w, canvas.h, l.scale)), color: l.color, background: project.clean || l.kind === 'text' ? 'transparent' : l.bg }">{{ l.text }}</span>
      </div>

      <!-- 字幕（当前时间那句；没有就放一句示例，方便摆位置） -->
      <div
        v-if="project.subtitles.style.enabled"
        class="rx-el rx-sub"
        :class="{ sel: selected === 'subs', box: project.subtitles.style.box }"
        :style="elPos(project.subtitles.style.x, project.subtitles.style.y)"
        data-test="rx-el-subs"
        @pointerdown="startDrag($event, 'subs')"
        @wheel.prevent="onWheel($event, 'subs')"
      >
        <div :style="{ fontSize: px(subtitleFontPx(canvas.w, canvas.h, project.subtitles.style.scale)), color: project.subtitles.style.mode === 'karaoke' ? project.subtitles.style.highlight : project.subtitles.style.color }">{{ cue?.text || $t('字幕示例：拖动摆放位置') }}</div>
        <div v-if="project.subtitles.style.mode === 'bilingual'" class="second" :style="{ fontSize: px(subtitleFontPx(canvas.w, canvas.h, project.subtitles.style.scale) * 0.72), color: project.subtitles.style.color2 }">{{ cue?.text2 || 'Subtitle line 2' }}</div>
      </div>

      <textarea
        v-if="editing"
        ref="editor"
        v-model="editText"
        class="rx-inline-edit"
        :style="editPos"
        @blur="commitEdit"
        @keydown.enter.exact.prevent="commitEdit"
        @keydown.esc.prevent="editing = ''"
      ></textarea>
    </div>
    <div class="rx-stage-tip">
      <small class="ch-muted">{{ $t('拖动摆位置（靠近中线会吸附），双击改字，滚轮缩放。') }}</small>
      <label class="ch-check"><input v-model="showSafe" type="checkbox" data-test="rx-safe-toggle" />{{ $t('显示 {p0} 安全区', { p0: platformLabel }) }}</label>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { CANVAS, safeAreaFor, timeline, type RemixProject } from '../../../../main/services/creatorHub/remix/model';
import { imageLayerWidth, layerFontPx, snapCenter, titleFontPx, titleSubFontPx, wheelScale } from '../../../../main/services/creatorHub/remix/layout';
import { subtitleFontPx } from '../../../../main/services/creatorHub/remix/subtitles';
import { platformName } from '../shared';
import { mediaUrl, playable } from './api';

const props = withDefaults(defineProps<{ project: RemixProject; time: number; maxWidth?: string }>(), { maxWidth: '360px' });
const emit = defineEmits<{ changed: [] }>();

const stage = ref<HTMLElement | null>(null);
const fgVideo = ref<HTMLVideoElement | null>(null);
const bgVideo = ref<HTMLVideoElement | null>(null);
const editor = ref<HTMLTextAreaElement | null>(null);
const showSafe = ref(true);
const selected = ref('');
const snapX = ref(false);
const snapY = ref(false);
const stageW = ref(360);

const canvas = computed(() => CANVAS[props.project.aspect]);
const safe = computed(() => safeAreaFor(props.project.platform, props.project.aspect));
const platformLabel = computed(() => (props.project.platform === 'generic' ? '' : platformName(props.project.platform)));
const visibleLayers = computed(() => props.project.layers.filter((l) => l.visible));
const titleVisible = computed(() => !props.project.title.durationSec || props.time <= props.project.title.durationSec);
const cue = computed(() => props.project.subtitles.cues.find((c) => props.time >= c.start && props.time < c.end) || props.project.subtitles.cues[0]);

const frame = computed(() => {
  const { entries } = timeline(props.project);
  if (!entries.length) return null;
  const e = entries.find((x) => props.time >= x.start && props.time < x.start + x.dur) || entries[entries.length - 1];
  const s = e.shot;
  const file = s.visual || s.src;
  const kind = s.visual ? s.visualKind || 'video' : s.kind;
  const local = Math.max(0, props.time - e.start) * (s.visual ? 1 : s.speed);
  const at = (s.visual ? s.visualIn || 0 : s.in) + local;
  return { file, kind, at, url: mediaUrl(file), playable: playable(file), fit: s.fit, zoom: s.zoom, fx: s.focusX, fy: s.focusY, color: s.color };
});

const gradeFilter = computed(() => {
  switch (frame.value?.color) {
    case 'vivid': return 'saturate(1.35) contrast(1.05)';
    case 'warm': return 'sepia(0.18) saturate(1.15)';
    case 'cool': return 'hue-rotate(-12deg) saturate(0.95) brightness(1.02)';
    case 'mono': return 'grayscale(1) contrast(1.05)';
    case 'film': return 'contrast(0.92) saturate(0.85) sepia(0.12)';
    case 'bright': return 'brightness(1.12) contrast(1.03)';
    default: return '';
  }
});
const fgStyle = computed(() => {
  const f = frame.value;
  if (!f) return {};
  const cover = f.fit === 'crop';
  return {
    objectFit: cover ? 'cover' : 'contain',
    objectPosition: `${f.fx * 100}% ${f.fy * 100}%`,
    transform: f.zoom !== 1 ? `scale(${f.zoom})` : undefined,
    transformOrigin: `${f.fx * 100}% ${f.fy * 100}%`,
    filter: gradeFilter.value || undefined,
    background: f.fit === 'fit' ? '#000' : undefined,
  } as Record<string, string | undefined>;
});

function seek(): void {
  const f = frame.value;
  if (!f || f.kind !== 'video') return;
  for (const v of [fgVideo.value, bgVideo.value]) {
    if (!v) continue;
    const go = () => { try { v.currentTime = f.at; } catch { /* 还没加载好 */ } };
    if (v.readyState >= 1) go();
    else v.addEventListener('loadedmetadata', go, { once: true });
  }
}
watch(() => [frame.value?.url, frame.value?.at], () => { void nextTick(seek); }, { immediate: true });

watch(stage, (el) => {
  if (!el) return;
  const ro = new ResizeObserver(() => { stageW.value = el.clientWidth || 360; });
  ro.observe(el);
  stageW.value = el.clientWidth || 360;
});

/** 画布像素 → 预览像素 */
function px(canvasPx: number): string {
  return `${(canvasPx * stageW.value) / canvas.value.w}px`;
}
function pct(v: number): string {
  return `${(v * 100).toFixed(2)}%`;
}
function elPos(x: number, y: number): Record<string, string> {
  return { left: pct(x), top: pct(y) };
}

// ── 拖动 / 吸附 / 缩放 / 双击改字 ──

interface DragState { key: string; sx: number; sy: number; ox: number; oy: number }
let drag: DragState | null = null;

function posOf(key: string): { x: number; y: number } | null {
  const p = props.project;
  if (key === 'title') return p.title;
  if (key === 'subs') return p.subtitles.style;
  return p.layers.find((l) => l.id === key) || null;
}
function startDrag(ev: PointerEvent, key: string): void {
  const pos = posOf(key);
  if (!pos || ev.button !== 0) return;
  selected.value = key;
  drag = { key, sx: ev.clientX, sy: ev.clientY, ox: pos.x, oy: pos.y };
  (ev.currentTarget as HTMLElement).setPointerCapture?.(ev.pointerId);
}
function onMove(ev: PointerEvent): void {
  if (!drag || !stage.value) return;
  const rect = stage.value.getBoundingClientRect();
  const pos = posOf(drag.key);
  if (!pos) return;
  const nx = snapCenter(Math.max(0.02, Math.min(0.98, drag.ox + (ev.clientX - drag.sx) / rect.width)));
  const ny = snapCenter(Math.max(0.02, Math.min(0.98, drag.oy + (ev.clientY - drag.sy) / rect.height)));
  pos.x = Math.round(nx.v * 10000) / 10000;
  pos.y = Math.round(ny.v * 10000) / 10000;
  snapX.value = nx.snapped;
  snapY.value = ny.snapped;
}
function endDrag(): void {
  if (drag) emit('changed');
  drag = null;
  snapX.value = false;
  snapY.value = false;
}
function onWheel(ev: WheelEvent, key: string): void {
  const p = props.project;
  selected.value = key;
  if (key === 'title') p.title.scale = wheelScale(p.title.scale, ev.deltaY);
  else if (key === 'subs') p.subtitles.style.scale = wheelScale(p.subtitles.style.scale, ev.deltaY, 0.5, 2);
  else {
    const l = p.layers.find((x) => x.id === key);
    if (l) l.scale = wheelScale(l.scale, ev.deltaY);
  }
  emit('changed');
}

const editing = ref('');
const editText = ref('');
const editPos = computed(() => {
  const pos = editing.value ? posOf(editing.value) : null;
  return pos ? { left: pct(Math.max(0.05, pos.x - 0.4)), top: pct(Math.max(0.02, pos.y - 0.05)), width: '80%' } : {};
});
function edit(key: string): void {
  const p = props.project;
  editing.value = key;
  editText.value = key === 'title' ? p.title.text : p.layers.find((l) => l.id === key)?.text || '';
  void nextTick(() => { editor.value?.focus(); editor.value?.select(); });
}
function commitEdit(): void {
  const key = editing.value;
  if (!key) return;
  const p = props.project;
  const text = editText.value.trim();
  if (key === 'title') p.title.text = text.slice(0, 120);
  else {
    const l = p.layers.find((x) => x.id === key);
    if (l) l.text = text.slice(0, 120);
  }
  editing.value = '';
  emit('changed');
}

defineExpose({ select: (k: string) => { selected.value = k; } });
</script>

<style scoped>
.rx-stage-wrap { width: 100%; margin: 0 auto; }
.rx-stage { position: relative; width: 100%; background: #111; border-radius: var(--radius-5); overflow: hidden; user-select: none; touch-action: none; }
.rx-bg, .rx-fg { position: absolute; inset: 0; width: 100%; height: 100%; }
.rx-bg { object-fit: cover; transform: scale(1.1); }
.rx-noprev { position: absolute; inset: 0; display: grid; place-items: center; color: #aaa; font-size: 12px; padding: 12px; text-align: center; }
.rx-unsafe { position: absolute; background: rgba(255, 64, 64, 0.16); pointer-events: none; }
.rx-safe { position: absolute; border: 1px dashed rgba(255, 255, 255, 0.55); pointer-events: none; }
.rx-safe span { position: absolute; left: 4px; top: 2px; font-size: 10px; color: rgba(255, 255, 255, 0.75); }
.rx-guide { position: absolute; background: #2ee6ff; pointer-events: none; }
.rx-guide.v { left: 50%; top: 0; bottom: 0; width: 1px; }
.rx-guide.h { top: 50%; left: 0; right: 0; height: 1px; }
.rx-el { position: absolute; transform: translate(-50%, -50%); cursor: move; text-align: center; max-width: 84%; line-height: 1.25; font-weight: 700; }
.rx-el.sel { outline: 1px dashed #2ee6ff; outline-offset: 3px; }
.rx-title .main { display: inline-block; padding: 0.15em 0.45em; border-radius: 0.2em; font-weight: 800; white-space: pre-wrap; }
.rx-title .sub { display: inline-block; margin-top: 0.2em; padding: 0.1em 0.4em; border-radius: 0.2em; font-weight: 600; }
.rx-title.st-plain .main, .rx-title.st-plain .sub, .rx-layer.clean span, .rx-sub div { -webkit-text-stroke: 0.06em rgba(0, 0, 0, 0.85); paint-order: stroke fill; }
.rx-title.st-card { background: transparent; }
.rx-layer { display: flex; align-items: center; gap: 0.4em; white-space: nowrap; }
.rx-layer span { padding: 0.2em 0.7em; border-radius: 999px; }
.rx-layer.k-text span { white-space: pre-wrap; }
.rx-sub { width: 84%; }
.rx-sub.box div { background: rgba(0, 0, 0, 0.6); display: inline-block; padding: 0 0.3em; }
.rx-inline-edit { position: absolute; z-index: 5; min-height: 3em; font-size: 14px; border-radius: var(--radius-4); border: 1px solid var(--color-brand); padding: 4px 6px; }
.rx-stage-tip { display: flex; justify-content: space-between; gap: 8px; align-items: center; margin-top: 6px; flex-wrap: wrap; }
</style>
