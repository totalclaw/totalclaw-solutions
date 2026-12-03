<template>
  <div class="tre" data-test="tr-editor">
    <div class="tre-meta">
      <input v-model="title" class="ch-in tre-title" maxlength="200" :aria-label="$t('标题')" data-test="tr-title" />
      <span v-if="item.platform" class="ch-chip">{{ platformName(item.platform) }}</span>
      <span class="ch-chip">{{ methodLabel(item.method) }}</span>
      <span v-if="item.raw?.model" class="ch-chip">{{ item.raw.model }}</span>
      <span v-if="item.raw?.durationSec" class="ch-chip">{{ clock(item.raw.durationSec) }}</span>
      <span v-if="item.raw?.reusedFrom" class="ch-chip">{{ $t('复用了同一文件之前的结果') }}</span>
    </div>
    <ul v-if="item.notes?.length" class="ch-list tre-notes">
      <li v-for="n in item.notes" :key="n" class="ch-note warn">{{ n }}</li>
    </ul>

    <div class="ch-cols tre-cols">
      <!-- 左：媒体 + 逐字稿（点时间跳到那里播放） -->
      <section class="tre-left">
        <div v-if="mediaSrc" class="tre-media">
          <video v-if="item.kind === 'video'" ref="player" :src="mediaSrc" controls preload="metadata" @timeupdate="onTime" @error="mediaError = true"></video>
          <audio v-else-if="item.kind === 'audio'" ref="player" :src="mediaSrc" controls preload="metadata" @timeupdate="onTime" @error="mediaError = true"></audio>
          <template v-else-if="item.kind === 'image'">
            <img :src="imageSrc" alt="" />
            <div v-if="(item.images?.length || 0) > 1" class="tre-thumbs">
              <button v-for="(p, i) in item.images" :key="p" type="button" :class="{ on: i === imageIdx }" @click="imageIdx = i">{{ i + 1 }}</button>
            </div>
          </template>
          <p v-if="mediaError" class="ch-muted">{{ $t('这个格式不能在页面里预览（不影响文案）') }}</p>
        </div>

        <div class="ch-row tre-seg-head">
          <strong>{{ item.method === 'ocr' ? $t('画面文字') : $t('逐字稿') }}</strong>
          <small class="ch-muted">{{ $t('{n} 段', { n: segs.length }) }}</small>
          <span class="grow"></span>
          <button type="button" class="ch-btn xs ghost" :class="{ on: editSegs }" data-test="tr-edit-segs" @click="editSegs = !editSegs">
            <i class="ri-edit-line"></i>{{ editSegs ? $t('完成编辑') : $t('改逐字稿') }}
          </button>
        </div>
        <p v-if="timed && canSeek" class="ch-muted tre-tip">{{ $t('点时间跳到视频那一处播放') }}</p>
        <ol class="tre-segs" data-test="tr-segments">
          <li v-for="(s, i) in segs" :key="i" :class="{ active: i === activeIdx }">
            <button v-if="timed" type="button" class="tre-time" :disabled="!canSeek" :data-start="s.start" @click="seek(s.start)">{{ clock(s.start) }}</button>
            <input v-if="editSegs" v-model="s.text" class="ch-in tre-seg-in" maxlength="2000" />
            <span v-else class="tre-seg-text">{{ s.text }}</span>
          </li>
        </ol>
      </section>

      <!-- 右：精校文案 -->
      <section class="tre-right">
        <div class="ch-row">
          <strong>{{ $t('精校文案') }}</strong>
          <small class="ch-muted">{{ polishedByLabel }}</small>
          <span class="grow"></span>
          <small class="ch-muted">{{ $t('{n} 字', { n: polished.replace(/\s+/g, '').length }) }}</small>
        </div>
        <textarea v-model="polished" class="ch-in tre-polished" rows="16" data-test="tr-polished" :placeholder="$t('还没有精校稿：可以点「重新精校」，或直接在这里写')"></textarea>
        <div class="ch-row">
          <input v-model="polishExtra" class="ch-in grow" maxlength="300" :placeholder="$t('精校补充要求（可不填，如：保留口头禅）')" />
          <button type="button" class="ch-btn sm" :disabled="busy" data-test="tr-repolish" @click="emit('repolish', polishExtra)">
            <i :class="busy ? 'ri-loader-4-line spin' : 'ri-magic-line'"></i>{{ $t('重新精校') }}
          </button>
          <button type="button" class="ch-btn sm ghost" :disabled="busy" @click="useRaw">{{ $t('用逐字稿覆盖') }}</button>
        </div>
        <div class="ch-row">
          <button type="button" class="ch-btn sm pri" :disabled="busy || !dirty" data-test="tr-save" @click="save">
            <i class="ri-save-3-line"></i>{{ $t('保存修改') }}
          </button>
          <button v-if="dirty" type="button" class="ch-btn sm ghost" :disabled="busy" @click="resetForm">{{ $t('放弃修改') }}</button>
          <small v-if="dirty" class="ch-muted">{{ $t('有没保存的修改') }}</small>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * 文案提取 · 第 3 步整理的编辑区（L11）：媒体预览 + 逐字稿（点时间跳播）+ 精校文案编辑。
 * 媒体走宿主 totalclaw-media:// 协议（支持拖进度条）；不支持的格式只是不能预览，不影响文案。
 */
import { computed, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import { mediaUrl } from '../library/media';
import { platformName } from '../shared';
import type { TranscriptItem } from './api';

const props = defineProps<{ item: TranscriptItem; busy?: boolean }>();
const emit = defineEmits<{
  (e: 'save', patch: { title: string; polished: string; segments: Array<{ start: number; end: number; text: string }> }): void;
  (e: 'repolish', extra: string): void;
  (e: 'dirty', v: boolean): void;
}>();

const title = ref('');
const polished = ref('');
const segs = ref<Array<{ start: number; end: number; text: string }>>([]);
const editSegs = ref(false);
const polishExtra = ref('');
const activeIdx = ref(-1);
const imageIdx = ref(0);
const mediaError = ref(false);
const player = ref<HTMLMediaElement | null>(null);

function resetForm(): void {
  title.value = props.item.title;
  polished.value = props.item.polished || '';
  segs.value = (props.item.raw?.segments || []).map((s) => ({ ...s }));
  editSegs.value = false;
}

// 换了一条 / 主进程回来新结果：按内容重置（不按对象引用，免得刷新列表冲掉正在编辑的内容）
watch(() => [props.item.id, props.item.updatedAt], () => { resetForm(); mediaError.value = false; imageIdx.value = 0; }, { immediate: true });

const timed = computed(() => !!props.item.raw?.timed);
const canSeek = computed(() => (props.item.kind === 'video' || props.item.kind === 'audio') && !!mediaSrc.value && !mediaError.value);
const mediaSrc = computed(() => mediaUrl(props.item.mediaPath));
const imageSrc = computed(() => mediaUrl(props.item.images?.[imageIdx.value] || props.item.mediaPath));

const dirty = computed(() => {
  if (title.value !== props.item.title) return true;
  if (polished.value !== (props.item.polished || '')) return true;
  const orig = props.item.raw?.segments || [];
  return segs.value.length !== orig.length || segs.value.some((s, i) => s.text !== orig[i]?.text);
});
watch(dirty, (v) => emit('dirty', v), { immediate: true });

const polishedByLabel = computed(() => {
  switch (props.item.polishedBy) {
    case 'ai': return i18nT('模型精校，原话已核对');
    case 'user': return i18nT('你改过');
    case 'raw': return i18nT('未精校');
    default: return '';
  }
});

function methodLabel(m?: string): string {
  switch (m) {
    case 'subtitle': return i18nT('字幕直读');
    case 'asr': return i18nT('本机语音转写');
    case 'ocr': return i18nT('本机画面识别');
    case 'text': return i18nT('原文文字');
    default: return '—';
  }
}

function clock(sec: number): string {
  const t = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(t / 3600);
  const m = Math.floor(t / 60) % 60;
  const s = String(t % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

function seek(sec: number): void {
  const p = player.value;
  if (!p) return;
  try {
    p.currentTime = Math.max(0, sec);
    void p.play().catch(() => undefined);
  } catch { /* 还没加载出元数据 */ }
}

function onTime(): void {
  const t = player.value?.currentTime ?? 0;
  const list = segs.value;
  let idx = -1;
  for (let i = 0; i < list.length; i += 1) {
    if (list[i].start <= t + 0.05) idx = i;
    else break;
  }
  activeIdx.value = idx;
}

function useRaw(): void {
  polished.value = segs.value.map((s) => s.text).join('\n');
}

function save(): void {
  emit('save', { title: title.value, polished: polished.value, segments: segs.value.map((s) => ({ ...s })) });
}

defineExpose({ dirty, resetForm });
</script>

<style scoped>
.tre { display: grid; gap: 10px; }
.tre-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.tre-title { flex: 1 1 260px; font-weight: 600; }
.tre-notes { margin: 0; padding: 0; list-style: none; display: grid; gap: 4px; }
.tre-cols { align-items: start; }
.tre-left, .tre-right { display: grid; gap: 8px; min-width: 0; }
.tre-media video, .tre-media audio, .tre-media img { width: 100%; max-height: 360px; border-radius: var(--radius-5); background: #000; object-fit: contain; }
.tre-media audio { background: none; }
.tre-thumbs { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 4px; }
.tre-thumbs button { border: 1px solid var(--color-border); background: var(--color-bg-card); border-radius: var(--radius-4); padding: 0 8px; cursor: pointer; }
.tre-thumbs button.on { border-color: var(--color-brand); color: var(--color-brand); }
.tre-seg-head { align-items: center; }
.tre-tip { margin: 0; font-size: 12px; }
.tre-segs { list-style: none; margin: 0; padding: 0; max-height: 420px; overflow-y: auto; display: grid; gap: 2px; border: 1px solid var(--color-border); border-radius: var(--radius-5); }
.tre-segs li { display: flex; gap: 8px; align-items: baseline; padding: 4px 8px; }
.tre-segs li.active { background: var(--color-bg-hover); }
.tre-time { border: 0; background: none; color: var(--color-brand); font-variant-numeric: tabular-nums; cursor: pointer; padding: 0; min-width: 44px; text-align: start; }
.tre-time:disabled { color: var(--color-text-secondary); cursor: default; }
.tre-seg-text { white-space: pre-wrap; word-break: break-word; }
.tre-seg-in { flex: 1; }
.tre-polished { width: 100%; resize: vertical; line-height: 1.6; }
.grow { flex: 1; }
</style>
