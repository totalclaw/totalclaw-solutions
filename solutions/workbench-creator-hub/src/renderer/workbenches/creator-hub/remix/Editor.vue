<template>
  <div class="rx-editor" data-test="rx-editor">
    <div class="rx-ed-head">
      <button type="button" class="ch-btn sm ghost" data-test="rx-back" @click="emit('back')"><i class="ri-arrow-left-line"></i>{{ $t('工程列表') }}</button>
      <input v-model="p.name" class="ch-in rx-name" maxlength="80" :aria-label="$t('工程名')" data-test="rx-name" />
      <span class="ch-chip">{{ p.aspect }}</span>
      <span class="ch-chip">{{ $t('{p0} 秒 · {n} 镜', { p0: total.toFixed(1), n: p.shots.filter((s) => s.enabled).length }) }}</span>
      <small class="ch-muted" data-test="rx-save-state">{{ saveState }}</small>
      <span class="grow"></span>
      <button type="button" class="ch-btn sm" data-test="rx-ai-open" @click="aiOpen = !aiOpen"><i class="ri-magic-line"></i>{{ $t('AI 修片 / 导演') }}</button>
    </div>

    <div class="rx-ed-body">
      <aside class="rx-ed-preview">
        <CanvasStage :project="p" :time="time" max-width="340px" @changed="touch" />
        <div class="rx-ed-scrub">
          <input v-model.number="time" type="range" min="0" :max="Math.max(0.1, total)" step="0.05" :aria-label="$t('预览位置')" data-test="rx-scrub" />
          <small>{{ fmtSec(time) }} / {{ fmtSec(total) }}</small>
        </div>
        <AiPanel v-if="aiOpen" :project="p" @apply="replace" />
      </aside>

      <section class="rx-ed-main">
        <div class="ch-tabs" role="tablist">
          <button v-for="t in tabs" :key="t.id" type="button" role="tab" :class="{ on: tab === t.id }" :data-test="`rx-tab-${t.id}`" @click="tab = t.id">
            <i :class="t.icon"></i>{{ t.label }}
          </button>
        </div>
        <TabFormat v-if="tab === 'format'" :project="p" :listing="listing" @replace="replace" @reload="emit('reload')" />
        <TabShots v-else-if="tab === 'shots'" :project="p" :listing="listing" :time="time" @replace="replace" @seek="(t: number) => (time = t)" @open-project="(id: string) => emit('open', id)" />
        <TabSubs v-else-if="tab === 'subs'" :project="p" @replace="replace" />
        <TabAudio v-else-if="tab === 'audio'" :project="p" :listing="listing" @replace="replace" @reload="emit('reload')" />
        <TabCanvas v-else-if="tab === 'canvas'" :project="p" @changed="touch" />
        <TabExport v-else :project="p" :listing="listing" :time="time" @replace="replace" @reload="emit('reload')" @flush="flush" />
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import { useHub } from '../console/hubContext';
import { errorMessage } from '../shared';
import { projectDuration, type RemixProject } from '../../../../main/services/creatorHub/remix/model';
import AiPanel from './AiPanel.vue';
import { fmtSec, rx, type RemixListing } from './api';
import CanvasStage from './CanvasStage.vue';
import TabAudio from './TabAudio.vue';
import TabCanvas from './TabCanvas.vue';
import TabExport from './TabExport.vue';
import TabFormat from './TabFormat.vue';
import TabShots from './TabShots.vue';
import TabSubs from './TabSubs.vue';

const props = defineProps<{ project: RemixProject; listing: RemixListing; initialTab?: string }>();
const emit = defineEmits<{ back: []; reload: []; open: [id: string] }>();
const ctx = useHub();

const p = reactive<RemixProject>(JSON.parse(JSON.stringify(props.project)));
const time = ref(0);
const aiOpen = ref(false);
const tab = ref(props.initialTab || 'format');
const tabs = [
  { id: 'format', icon: 'ri-aspect-ratio-line', label: i18nT('画幅与模板') },
  { id: 'shots', icon: 'ri-film-line', label: i18nT('分镜台本') },
  { id: 'subs', icon: 'ri-closed-captioning-line', label: i18nT('字幕') },
  { id: 'audio', icon: 'ri-music-2-line', label: i18nT('配音与音乐') },
  { id: 'canvas', icon: 'ri-layout-masonry-line', label: i18nT('画布') },
  { id: 'export', icon: 'ri-upload-2-line', label: i18nT('导出') },
];
const total = computed(() => projectDuration(p));
watch(total, (t) => { if (time.value > t) time.value = Math.max(0, t - 0.05); });

// ── 自动保存（停手 0.8 秒后存；主进程回来的工程直接替换、不再回存） ──
const saveState = ref(i18nT('已保存'));
let timer: ReturnType<typeof setTimeout> | null = null;
let applying = false;
let dirty = false;
async function flush(): Promise<void> {
  if (timer) { clearTimeout(timer); timer = null; }
  if (!dirty) return;
  dirty = false;
  saveState.value = i18nT('保存中…');
  try {
    const saved = await rx<RemixProject>('save', { project: p });
    // 只回填主进程说了算的字段（成片记录 / 更新时间），不打断正在输入的内容
    applying = true;
    p.outputs = saved.outputs;
    p.updatedAt = saved.updatedAt;
    void nextTick(() => { applying = false; });
    saveState.value = dirty ? i18nT('有改动未保存') : i18nT('已自动保存');
  } catch (e) {
    dirty = true;
    saveState.value = i18nT('保存失败：{p0}', { p0: errorMessage(e) });
  }
}
function touch(): void {
  if (applying) return;
  dirty = true;
  saveState.value = i18nT('有改动未保存');
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => { void flush(); }, 800);
}
watch(p, touch, { deep: true });

/** 主进程返回了新的工程（识别字幕 / 合成配音 / AI 修改确认后…）：整份替换 */
function replace(next: RemixProject): void {
  if (timer) { clearTimeout(timer); timer = null; }
  applying = true;
  dirty = false;
  Object.assign(p, JSON.parse(JSON.stringify(next)));
  void nextTick(() => { applying = false; });
  saveState.value = i18nT('已保存');
}

// 渲染完成：成片记录由主进程写进工程，这里刷一下
const off = ctx.on('remix.progress', (r: any) => {
  if (r?.projectId === p.id && r.state === 'done') {
    void rx<RemixProject>('get', { id: p.id }).then((x) => { applying = true; p.outputs = x.outputs; void nextTick(() => { applying = false; }); }).catch(() => {});
  }
});
onBeforeUnmount(() => { off(); void flush(); });
defineExpose({ flush, replace });
</script>

<style scoped>
.rx-editor { display: flex; flex-direction: column; gap: 10px; }
.rx-ed-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.rx-ed-head .grow { flex: 1; }
.rx-name { max-width: 280px; font-weight: 600; }
.rx-ed-body { display: grid; grid-template-columns: minmax(240px, 360px) 1fr; gap: 14px; align-items: start; }
.rx-ed-preview { position: sticky; top: 8px; display: flex; flex-direction: column; gap: 8px; }
.rx-ed-scrub { display: flex; align-items: center; gap: 8px; }
.rx-ed-scrub input { flex: 1; }
.rx-ed-main { min-width: 0; display: flex; flex-direction: column; gap: 10px; }
@media (max-width: 900px) {
  .rx-ed-body { grid-template-columns: 1fr; }
  .rx-ed-preview { position: static; }
}
</style>
