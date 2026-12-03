<template>
  <div class="rx-tab" data-test="rx-tab-canvas-body">
    <p class="ch-note">{{ $t('左边预览就是画布：标题框、字幕、角标、引导条都能直接拖，靠近中线自动吸附，双击改字，滚轮缩放。这里调细节。') }}</p>

    <div class="ch-card">
      <div class="ch-row wrap">
        <h4>{{ $t('标题框') }}</h4>
        <label class="ch-check"><input v-model="title.enabled" type="checkbox" data-test="rx-title-enabled" />{{ $t('显示') }}</label>
        <span class="grow"></span>
        <button type="button" class="ch-btn xs" :disabled="titlesBusy" data-test="rx-ai-titles" @click="suggestTitles"><i :class="titlesBusy ? 'ri-loader-4-line spin' : 'ri-magic-line'"></i>{{ $t('AI 起几个标题') }}</button>
      </div>
      <div v-if="titleIdeas.length" class="rx-ideas">
        <button v-for="(t, i) in titleIdeas" :key="i" type="button" class="ch-chip" @click="useTitle(t)">{{ t }}</button>
      </div>
      <div class="ch-row wrap">
        <label class="ch-field grow"><span>{{ $t('主标题') }}</span><input v-model="title.text" class="ch-in" maxlength="120" data-test="rx-title-text" @input="title.enabled = !!title.text.trim() || title.enabled" /></label>
        <label class="ch-field grow"><span>{{ $t('副标题') }}</span><input v-model="title.sub" class="ch-in" maxlength="120" /></label>
      </div>
      <div class="ch-row wrap">
        <div class="ch-seg">
          <button type="button" :class="{ on: title.style === 'bar' }" @click="title.style = 'bar'">{{ $t('色条') }}</button>
          <button type="button" :class="{ on: title.style === 'card' }" @click="title.style = 'card'">{{ $t('卡片') }}</button>
          <button type="button" :class="{ on: title.style === 'plain' }" @click="title.style = 'plain'">{{ $t('纯文字') }}</button>
        </div>
        <label class="ch-field"><span>{{ $t('文字色') }}</span><input v-model="title.color" type="color" class="ch-in rx-color" /></label>
        <label class="ch-field"><span>{{ $t('底色') }}</span><input v-model="title.bg" type="color" class="ch-in rx-color" /></label>
        <label class="ch-field"><span>{{ $t('大小') }}</span><input v-model.number="title.scale" type="range" min="0.4" max="3" step="0.05" /></label>
        <label class="ch-field"><span>{{ $t('显示秒数（0 = 全程）') }}</span><input v-model.number="title.durationSec" type="number" class="ch-in rx-num" min="0" step="0.5" /></label>
      </div>
    </div>

    <div class="ch-card">
      <div class="ch-row wrap">
        <h4>{{ $t('图层') }}</h4>
        <label class="ch-check"><input v-model="project.clean" type="checkbox" />{{ $t('纯净无框') }}</label>
        <span class="grow"></span>
        <button type="button" class="ch-btn xs" data-test="rx-layer-add-badge" @click="add('badge')"><i class="ri-price-tag-3-line"></i>{{ $t('角标') }}</button>
        <button type="button" class="ch-btn xs" @click="add('guide')"><i class="ri-arrow-down-circle-line"></i>{{ $t('引导条') }}</button>
        <button type="button" class="ch-btn xs" @click="add('text')"><i class="ri-text"></i>{{ $t('文字') }}</button>
        <button type="button" class="ch-btn xs" @click="addImage"><i class="ri-image-add-line"></i>{{ $t('图片') }}</button>
      </div>
      <p v-if="!project.layers.length" class="ch-empty">{{ $t('还没有图层。品牌套件可在「画幅与模板」里一键套用。') }}</p>
      <div v-for="(l, i) in project.layers" :key="l.id" class="rx-layer-row" :data-test="`rx-layer-${i}`">
        <span class="ch-chip">{{ kindLabel(l.kind) }}</span>
        <input v-if="l.kind !== 'image'" v-model="l.text" class="ch-in grow" maxlength="120" />
        <span v-else class="grow ch-muted">{{ baseName(l.image) }}</span>
        <input v-if="l.kind !== 'image'" v-model="l.color" type="color" class="ch-in rx-color" :aria-label="$t('文字色')" />
        <input v-if="l.kind === 'badge' || l.kind === 'guide'" v-model="l.bg" type="color" class="ch-in rx-color" :aria-label="$t('底色')" />
        <input v-model.number="l.opacity" type="range" min="0.1" max="1" step="0.05" :aria-label="$t('不透明度')" class="rx-op" />
        <label class="ch-check"><input v-model="l.visible" type="checkbox" />{{ $t('显示') }}</label>
        <button type="button" class="ch-btn xs ghost" :aria-label="$t('居中')" @click="l.x = 0.5"><i class="ri-align-center"></i></button>
        <button type="button" class="ch-btn xs ghost" :aria-label="$t('删除')" @click="project.layers.splice(i, 1)"><i class="ri-delete-bin-line"></i></button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { t as i18nT } from '../../../i18n';
import { useHub } from '../console/hubContext';
import { errorMessage } from '../shared';
import { LIMITS, newId, safeAreaFor, type LayerKind, type RemixProject } from '../../../../main/services/creatorHub/remix/model';
import { baseName, rx } from './api';

const props = defineProps<{ project: RemixProject }>();
const ctx = useHub();
const title = computed(() => props.project.title);

function kindLabel(k: LayerKind): string {
  return k === 'badge' ? i18nT('角标') : k === 'guide' ? i18nT('引导条') : k === 'image' ? i18nT('图片') : i18nT('文字');
}
function add(kind: LayerKind, image = ''): void {
  if (props.project.layers.length >= LIMITS.layers) { ctx.toast('warn', i18nT('图层最多 {n} 个', { n: LIMITS.layers })); return; }
  const safe = safeAreaFor(props.project.platform, props.project.aspect);
  const pos = kind === 'badge' ? { x: safe.left + 0.14, y: safe.top + 0.04 } : kind === 'guide' ? { x: 0.5, y: 1 - safe.bottom - 0.05 } : { x: 0.5, y: 0.5 };
  props.project.layers.push({
    id: newId('l'), kind, image,
    text: kind === 'badge' ? i18nT('@你的账号') : kind === 'guide' ? i18nT('关注我，看更多') : kind === 'text' ? i18nT('双击改字') : '',
    ...pos, scale: 1, color: '#FFFFFF', bg: kind === 'guide' ? '#E8352E' : '#111111', opacity: 1, visible: true,
  });
}
async function addImage(): Promise<void> {
  const r = await rx<{ paths: string[] }>('pick', { kind: 'image', multi: false }).catch(() => ({ paths: [] as string[] }));
  if (r.paths[0]) add('image', r.paths[0]);
}

const titleIdeas = ref<string[]>([]);
const titlesBusy = ref(false);
async function suggestTitles(): Promise<void> {
  titlesBusy.value = true;
  try {
    await rx('save', { project: props.project });
    const r = await rx<{ titles: string[]; dropped: number }>('ai.titles', { id: props.project.id });
    titleIdeas.value = r.titles;
    if (!r.titles.length) ctx.toast('warn', i18nT('先在分镜台本里写几句台词，AI 才有依据'));
    else if (r.dropped) ctx.toast('info', i18nT('有 {n} 个含原文没有的数字，已丢弃', { n: r.dropped }));
  } catch (e) { ctx.toast('error', errorMessage(e)); } finally { titlesBusy.value = false; }
}
function useTitle(t: string): void {
  props.project.title.text = t;
  props.project.title.enabled = true;
}
</script>

<style scoped>
.rx-tab { display: flex; flex-direction: column; gap: 12px; }
.rx-tab h4 { margin: 0; font-size: 14px; }
.grow { flex: 1; }
.rx-color { width: 46px; padding: 2px; }
.rx-num { width: 80px; }
.rx-op { width: 80px; }
.rx-ideas { display: flex; flex-wrap: wrap; gap: 6px; margin: 6px 0; }
.rx-ideas .ch-chip { cursor: pointer; }
.rx-layer-row { display: flex; align-items: center; gap: 6px; margin-top: 6px; }
</style>
