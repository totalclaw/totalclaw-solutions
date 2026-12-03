<template>
  <section class="ch-page rx-page" data-test="ch-remix">
    <Teleport defer to="#ch-page-actions">
      <button v-if="editing" type="button" class="ch-btn sm ghost" @click="closeEditor"><i class="ri-arrow-left-line"></i>{{ $t('工程列表') }}</button>
      <button type="button" class="ch-btn sm ghost" :disabled="loading" @click="load"><i :class="loading ? 'ri-loader-4-line spin' : 'ri-refresh-line'"></i>{{ $t('刷新') }}</button>
    </Teleport>

    <p v-if="error" class="ch-msg bad" role="alert">{{ error }}</p>
    <p v-if="listing && !listing.tools.ok" class="ch-note warn" data-test="rx-no-ffmpeg">{{ $t('没有找到视频处理组件（ffmpeg），暂时不能生成工程和出片。请在「诊断」里修复运行环境后再试。') }}</p>

    <Editor
      v-if="editing && listing"
      :key="editing.id"
      :project="editing"
      :listing="listing"
      :initial-tab="editorTab"
      @back="closeEditor"
      @reload="load"
      @open="openProject"
    />

    <template v-else-if="listing">
      <div v-if="handoff.transcript && !handoff.media.length && !handoff.item" class="ch-note rx-handoff">
        {{ $t('从「文案提取」带来了一条文案：可以用它做结构复刻（只学结构、用你自己的素材），或整理成图文卡。') }}
        <button type="button" class="ch-btn xs" @click="tool = 'replica'">{{ $t('结构复刻') }}</button>
        <button type="button" class="ch-btn xs" @click="tool = 'cards'">{{ $t('图文卡') }}</button>
      </div>

      <div class="ch-tabs" role="tablist">
        <button type="button" role="tab" :class="{ on: view === 'quick' }" data-test="rx-view-quick" @click="view = 'quick'"><i class="ri-flashlight-line"></i>{{ $t('一键二创') }}</button>
        <button type="button" role="tab" :class="{ on: view === 'projects' }" data-test="rx-view-projects" @click="view = 'projects'"><i class="ri-folder-video-line"></i>{{ $t('工程（{n}）', { n: listing.projects.length }) }}</button>
        <button type="button" role="tab" :class="{ on: view === 'tools' }" data-test="rx-view-tools" @click="view = 'tools'"><i class="ri-tools-line"></i>{{ $t('工具箱') }}</button>
        <button type="button" role="tab" :class="{ on: view === 'queue' }" data-test="rx-view-queue" @click="view = 'queue'">
          <i class="ri-play-list-2-line"></i>{{ $t('渲染队列') }}<span v-if="activeRenders" class="ch-chip">{{ activeRenders }}</span>
        </button>
      </div>

      <QuickFlow
        v-if="view === 'quick'"
        :key="quickKey"
        :listing="listing"
        :initial-media="handoff.item ? [] : handoff.media"
        :item-id="handoff.item"
        :transcript-id="handoff.transcript"
        :title="handoff.title"
        @open="openProject"
        @reload="load"
      />
      <ProjectList v-else-if="view === 'projects'" :listing="listing" @open="openProject" @reload="load" />
      <div v-else-if="view === 'tools'" class="rx-tools">
        <button v-for="t in tools" :key="t.id" type="button" class="ch-card rx-tool" :data-test="`rx-tool-${t.id}`" @click="tool = t.id">
          <i :class="t.icon"></i>
          <b>{{ t.title }}</b>
          <small class="ch-muted">{{ t.desc }}</small>
        </button>
        <div class="ch-card rx-tool static">
          <i class="ri-information-line"></i>
          <b>{{ $t('在工程编辑器里') }}</b>
          <small class="ch-muted">{{ $t('智能配空镜、多钩子裂变在「分镜台本」；双语等长译制、本人声音复刻在「配音与音乐」；AI 修片 / 导演在编辑器右上角。') }}</small>
        </div>
      </div>
      <RenderQueue v-else :renders="listing.renders" @open="openProject" @reload="load" />
    </template>
    <p v-else-if="loading" class="ch-empty"><i class="ri-loader-4-line spin"></i>{{ $t('加载中…') }}</p>

    <ReplicaModal v-if="tool === 'replica'" :open="true" :transcript-id="handoff.transcript" :item-id="handoff.item" :initial-media="handoff.item ? [] : handoff.media" @close="tool = ''" @created="onCreated" />
    <HighlightsModal v-if="tool === 'highlights'" :open="true" :initial-file="handoff.item ? '' : handoff.media.find(isVideo)" :transcript-id="handoff.transcript" @close="tool = ''" @created="load" />
    <NarrateModal v-if="tool === 'narrate'" :open="true" :initial-file="handoff.item ? '' : handoff.media.find(isVideo)" @close="tool = ''" @created="onCreated" />
    <CardsModal v-if="tool === 'cards'" :open="true" :transcript-id="handoff.transcript" @close="tool = ''" />
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import { useHub } from '../console/hubContext';
import { errorMessage } from '../shared';
import type { RemixProject } from '../../../../main/services/creatorHub/remix/model';
import { rx, type RemixListing } from '../remix/api';
import CardsModal from '../remix/CardsModal.vue';
import Editor from '../remix/Editor.vue';
import HighlightsModal from '../remix/HighlightsModal.vue';
import NarrateModal from '../remix/NarrateModal.vue';
import ProjectList from '../remix/ProjectList.vue';
import QuickFlow from '../remix/QuickFlow.vue';
import RenderQueue from '../remix/RenderQueue.vue';
import ReplicaModal from '../remix/ReplicaModal.vue';

const hub = useHub();

const listing = ref<RemixListing | null>(null);
const loading = ref(false);
const error = ref('');
const view = ref<'quick' | 'projects' | 'tools' | 'queue'>('quick');
const editing = ref<RemixProject | null>(null);
const editorTab = ref('format');
const tool = ref<'' | 'replica' | 'highlights' | 'narrate' | 'cards'>('');
const quickKey = ref(0);
const handoff = ref<{ media: string[]; item: string; transcript: string; title: string }>({ media: [], item: '', transcript: '', title: '' });

const tools = [
  { id: 'replica' as const, icon: 'ri-stack-line', title: i18nT('爆款结构复刻'), desc: i18nT('学参考作品的钩子和分镜节奏，用你的素材做原创') },
  { id: 'highlights' as const, icon: 'ri-scissors-2-line', title: i18nT('长片拆高光'), desc: i18nT('长视频按章节打分，一键拆成多个短视频') },
  { id: 'narrate' as const, icon: 'ri-eye-2-line', title: i18nT('看片写解说'), desc: i18nT('没台词的素材：看画面写卡准秒数的旁白') },
  { id: 'cards' as const, icon: 'ri-gallery-view-2', title: i18nT('图文轮播卡'), desc: i18nT('3:4 种草卡 / 4:5 轮播卡') },
];
const activeRenders = computed(() => (listing.value?.renders || []).filter((r) => r.state === 'running' || r.state === 'queued').length);

function isVideo(p: string): boolean {
  return /\.(mp4|mov|m4v|webm|mkv|avi)$/i.test(p);
}

async function load(): Promise<void> {
  loading.value = true;
  try {
    listing.value = await rx<RemixListing>('list', {});
    error.value = '';
  } catch (e) {
    error.value = errorMessage(e);
  } finally { loading.value = false; }
}
async function openProject(id: string, tab?: string): Promise<void> {
  try {
    editing.value = await rx<RemixProject>('get', { id });
    editorTab.value = tab || 'format';
  } catch (e) {
    hub.toast('error', errorMessage(e));
    void load();
  }
}
function closeEditor(): void {
  editing.value = null;
  view.value = 'projects';
  void load();
}
function onCreated(id: string): void {
  tool.value = '';
  void load();
  void openProject(id, 'shots');
}

function applyQuery(q: Record<string, string | undefined>): void {
  const media = (q.media || '').split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 50);
  if (!media.length && !q.item && !q.transcript) return;
  handoff.value = { media, item: q.item || '', transcript: q.transcript || '', title: q.title || '' };
  editing.value = null;
  view.value = 'quick';
  quickKey.value += 1;
}
watch(() => hub.query.value, (q) => applyQuery(q || {}), { deep: true });

let off: (() => void) | null = null;
onMounted(async () => {
  await load();
  applyQuery(hub.query.value || {});
  // 渲染结束时刷新列表（成片入口、渲染中标记）
  off = hub.on('remix.progress', (r: { state?: string }) => {
    if (r?.state === 'done' || r?.state === 'failed' || r?.state === 'cancelled') void load();
  });
});
onBeforeUnmount(() => off?.());
</script>

<style scoped>
.rx-page { display: flex; flex-direction: column; gap: 12px; }
.rx-handoff { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.rx-tools { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px; }
.rx-tool { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; text-align: left; cursor: pointer; border: 1px solid var(--color-border); }
.rx-tool:hover { border-color: var(--color-brand); }
.rx-tool.static { cursor: default; }
.rx-tool.static:hover { border-color: var(--color-border); }
.rx-tool i { font-size: 22px; color: var(--color-brand); }
</style>
