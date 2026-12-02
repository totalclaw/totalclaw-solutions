<template>
  <div class="mm-tc" data-test="mm-transcript-clips">
    <div class="mm-tc__head">
      <b>{{ $t('转写原文') }}</b>
      <span class="mm-tc__grow"></span>
      <label v-if="transcript.length" class="mm-tc__text" :class="{ off: !hasAudio }">
        <input v-model="withText" type="checkbox" :disabled="!hasAudio" data-test="mm-clip-with-text" />{{ $t('同时导出文字') }}
      </label>
      <button
        v-if="transcript.length"
        type="button"
        class="ss-btn sm"
        :class="{ on: picking }"
        :disabled="!hasAudio"
        :title="hasAudio ? '' : noAudioText"
        data-test="mm-clip-select-toggle"
        @click="togglePicking"
      >
        <i class="ri-checkbox-multiple-line"></i>{{ picking ? $t('退出选择') : $t('选择发言导出') }}
      </button>
      <button v-if="hasAudio" type="button" class="ss-btn sm" :disabled="exportingAll || !!busy" data-test="mm-transcript-export-audio" @click="emit('exportAudio')">
        <i :class="exportingAll ? 'ri-loader-4-line spin' : 'ri-download-2-line'"></i>{{ $t('导出录音') }}
      </button>
    </div>
    <p v-if="transcript.length && !hasAudio" class="mm-tc__note" data-test="mm-clip-no-audio"><i class="ri-information-line"></i>{{ noAudioText }}</p>

    <div v-if="picking" class="mm-tc__bar" data-test="mm-clip-bar">
      <select v-model="speakerFilter" class="mm-tc__sel" :aria-label="$t('按发言人筛选')" data-test="mm-clip-speaker">
        <option value="">{{ $t('全部发言人（{n} 段）', { n: transcript.length }) }}</option>
        <option v-for="sp in speakers" :key="sp.name" :value="sp.name">{{ $t('{name}（{n} 段）', { name: sp.name, n: sp.count }) }}</option>
      </select>
      <button type="button" class="ss-btn sm" :disabled="!visible.length" data-test="mm-clip-all" @click="selectVisible">
        {{ speakerFilter ? $t('全选 {name} 的 {n} 段', { name: speakerFilter, n: visible.length }) : $t('全选 {n} 段', { n: visible.length }) }}
      </button>
      <span class="mm-tc__count" data-test="mm-clip-count">{{ $t('已选 {n} 段 · 共 {t}', { n: selectedList.length, t: fmtClock(selectedSec) }) }}</span>
      <button v-if="selectedList.length" type="button" class="ss-link" data-test="mm-clip-clear" @click="clearSelection">{{ $t('清空选择') }}</button>
      <span class="mm-tc__grow"></span>
      <button type="button" class="ss-btn sm primary" :disabled="!selectedList.length || !!busy || !hasAudio" data-test="mm-clip-export" @click="exportSelected">
        <i :class="busy === 'many' ? 'ri-loader-4-line spin' : 'ri-scissors-cut-line'"></i>{{ $t('导出所选 {n} 段', { n: selectedList.length }) }}
      </button>
    </div>
    <p v-if="result" class="ss-note" :class="result.note ? 'warn' : 'ok'" data-test="mm-clip-result">
      <i :class="result.note ? 'ri-alert-line' : 'ri-checkbox-circle-line'"></i>
      <span>{{ $t('已导出 {name}（{n} 段，时长 {t}）', { name: result.name, n: result.segments, t: fmtClock(result.durationSec) }) }}<template v-if="result.textName">{{ $t('，文字：{name}', { name: result.textName }) }}</template></span>
      <small v-if="result.note" class="mm-tc__why" data-test="mm-clip-note">{{ result.note }}</small>
    </p>
    <p v-if="error" class="ss-note danger" data-test="mm-clip-error"><i class="ri-error-warning-line"></i>{{ error }}</p>

    <p v-if="!transcript.length" class="mm-tc__empty">{{ $t('还没有转写内容') }}</p>
    <ol v-else class="mm-raw" :class="{ picking }" data-test="mm-transcript">
      <li v-for="s in visible" :key="s.id" :class="{ on: picked.has(s.id) }" :data-test="`mm-clip-row-${s.id}`">
        <input v-if="picking" type="checkbox" :checked="picked.has(s.id)" :aria-label="$t('选择这段发言')" :data-test="`mm-clip-pick-${s.id}`" @change="togglePick(s.id)" />
        <time>{{ fmtClock(s.start) }}</time>
        <b>{{ speakerName(d, s.speakerLabel) }}</b>
        <span>{{ s.originalText || s.text }}</span>
        <button
          type="button"
          class="ss-link mm-tc__one"
          :disabled="!hasAudio || !!busy"
          :title="hasAudio ? $t('导出这段时间的录音（{a} - {b}）', { a: fmtClock(s.start), b: fmtClock(s.end) }) : noAudioText"
          :data-test="`mm-clip-one-${s.id}`"
          @click="exportOne(s.id)"
        ><i :class="busy === s.id ? 'ri-loader-4-line spin' : 'ri-scissors-cut-line'"></i>{{ $t('导出这段') }}</button>
      </li>
    </ol>
  </div>
</template>

<script setup lang="ts">
/**
 * 会议详情「转写原文」：按发言导出录音（2.0.13）。
 *   - 每段「导出这段」；「选择发言导出」进入勾选：按发言人筛选、全选当前列表（= 某个发言人的全部发言）、勾选跨筛选保留；
 *   - 「同时导出文字」：生成同名 .txt；
 *   - 文字记录导入的会议没有录音：按钮置灰并说明原因。
 * 截取、拼接、保存框都在主进程（meeting.exportClips，只在电脑端）。
 */
import { computed, ref, watch } from 'vue';
import type { MmMeetingDetail } from './meetingUi';
import { speakerName } from './meetingUi';
import { errorMessage, fmtClock, mm } from './shared';
import { t as i18nT } from '../../i18n';
import { useNotificationStore } from '../../stores/notification';
import { clipSelectionSec, speakerGroups, visibleSegments } from './pagesLogic';

const props = defineProps<{ d: MmMeetingDetail; hasAudio: boolean; exportingAll?: boolean }>();
const emit = defineEmits<{ (e: 'exportAudio'): void }>();

const notif = useNotificationStore();
const noAudioText = i18nT('这场会议是文字记录导入的，没有录音可以导出');
const picking = ref(false);
const picked = ref<Set<string>>(new Set());
const speakerFilter = ref('');
const withText = ref(false);
const busy = ref<string>('');
const error = ref('');
const result = ref<{ name: string; segments: number; durationSec: number; note?: string; textName?: string } | null>(null);

const transcript = computed(() => [...props.d.meeting.segments].sort((a, b) => a.start - b.start));
const nameOf = (label: string): string => speakerName(props.d, label);
const speakers = computed(() => speakerGroups(transcript.value, nameOf));
const visible = computed(() => (picking.value ? visibleSegments(transcript.value, nameOf, speakerFilter.value) : transcript.value));
const selectedList = computed(() => transcript.value.filter((s) => picked.value.has(s.id)));
const selectedSec = computed(() => clipSelectionSec(selectedList.value));

// 换了会议 / 重新转写后段落变了：选择里去掉已经不存在的段
watch(() => props.d.meeting.segments.map((s) => s.id).join(','), () => {
  const ids = new Set(props.d.meeting.segments.map((s) => s.id));
  const next = new Set([...picked.value].filter((id) => ids.has(id)));
  if (next.size !== picked.value.size) picked.value = next;
});
watch(() => props.d.meeting.id, () => { picked.value = new Set(); speakerFilter.value = ''; picking.value = false; result.value = null; error.value = ''; });

function togglePicking(): void {
  picking.value = !picking.value;
  if (!picking.value) speakerFilter.value = '';
}
function togglePick(id: string): void {
  const next = new Set(picked.value);
  if (next.has(id)) next.delete(id); else next.add(id);
  picked.value = next;
}
function selectVisible(): void {
  const next = new Set(picked.value);
  for (const s of visible.value) next.add(s.id);
  picked.value = next;
}
function clearSelection(): void {
  picked.value = new Set();
}

async function run(segmentIds: string[], key: string): Promise<void> {
  if (!props.hasAudio || busy.value || !segmentIds.length) return;
  busy.value = key;
  error.value = '';
  try {
    const r = await mm<{ name: string; segments: number; durationSec: number; note?: string; textName?: string } | null>('meeting.exportClips', {
      id: props.d.meeting.id, segmentIds, withText: withText.value,
    });
    if (!r) return; // 保存框取消
    result.value = r;
    notif.success(i18nT('已导出：{name}', { name: r.name }));
  } catch (e) {
    error.value = errorMessage(e);
    notif.error(error.value);
  } finally {
    busy.value = '';
  }
}
function exportOne(id: string): Promise<void> {
  return run([id], id);
}
function exportSelected(): Promise<void> {
  return run(selectedList.value.map((s) => s.id), 'many');
}
</script>

<style scoped>
.mm-tc { display: grid; gap: 10px; }
.mm-tc__head { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; font-size: var(--font-size-md); }
.mm-tc__grow { flex: 1; }
.mm-tc__text { display: inline-flex; align-items: center; gap: 5px; font-size: 12.5px; color: var(--color-text-secondary); cursor: pointer; }
.mm-tc__text.off { opacity: .5; cursor: not-allowed; }
.mm-tc__text input { margin: 0; accent-color: var(--color-brand); }
.ss-btn.on { border-color: var(--color-brand); color: var(--color-brand); }
.mm-tc__note { margin: 0; display: flex; align-items: center; gap: 6px; padding: 8px 12px; border-radius: var(--radius-4); background: var(--color-bg-hover); color: var(--color-text-secondary); font-size: 12.5px; }
.mm-tc__bar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 8px 12px; border-radius: var(--radius-4); background: var(--color-brand-subtle, color-mix(in srgb, var(--color-brand) 8%, transparent)); font-size: 12.5px; position: sticky; top: 0; z-index: 2; }
.mm-tc__sel { height: 30px; max-width: 240px; padding: 0 8px; border: 1px solid var(--color-border); border-radius: var(--radius-3); background: var(--color-bg-card); color: var(--color-text-primary); font: inherit; font-size: 12.5px; }
.mm-tc__why { display: block; width: 100%; color: var(--color-text-secondary); }
.mm-tc__count { color: var(--color-brand); font-variant-numeric: tabular-nums; }
.mm-tc__empty { margin: 0; padding: 12px 14px; border-radius: var(--radius-4); background: var(--color-bg-hover); color: var(--color-text-secondary); font-size: 12.5px; }
.mm-raw { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; font-size: var(--font-size-md); line-height: 1.6; }
.mm-raw li { display: grid; grid-template-columns: 64px auto minmax(0, 1fr) auto; gap: 10px; align-items: baseline; padding: 4px 0; border-bottom: 1px dashed var(--color-border); }
.mm-raw.picking li { grid-template-columns: 18px 64px auto minmax(0, 1fr) auto; }
.mm-raw li.on { background: color-mix(in srgb, var(--color-brand) 6%, transparent); }
.mm-raw li input { margin: 0; align-self: center; accent-color: var(--color-brand); }
.mm-raw time { color: var(--color-text-secondary); font-variant-numeric: tabular-nums; font-size: var(--font-size-sm); }
.mm-raw b { white-space: nowrap; }
.mm-tc__one { white-space: nowrap; font-size: 12px; display: inline-flex; align-items: center; gap: 3px; opacity: .75; }
.mm-raw li:hover .mm-tc__one { opacity: 1; }
.mm-tc__one:disabled { opacity: .35; cursor: not-allowed; }
.spin { animation: mm-tc-spin 1s linear infinite; }
@keyframes mm-tc-spin { to { transform: rotate(360deg); } }
</style>
