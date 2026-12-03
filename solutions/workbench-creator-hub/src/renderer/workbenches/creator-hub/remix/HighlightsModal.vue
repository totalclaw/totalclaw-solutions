<template>
  <TModal :open="open" :title="$t('长片拆高光')" icon="ri-scissors-2-line" size="lg" :description="$t('把你自己的一条长视频（直播回放、访谈、课程）按说话内容切成章节，AI 给每章 0–100 打分，勾选后一键拆成多个竖屏短视频工程。')" @close="emit('close')">
    <div class="ch-form" data-test="rx-highlights">
      <div class="ch-row wrap">
        <button type="button" class="ch-btn sm" data-test="rx-hl-pick" @click="pickFile"><i class="ri-film-line"></i>{{ file ? baseName(file) : $t('选择你的长视频') }}</button>
        <label class="ch-check"><input v-model="useAsr" type="checkbox" />{{ $t('没有逐字稿时本机识别（较慢）') }}</label>
        <span class="grow"></span>
        <button type="button" class="ch-btn sm pri" :disabled="!file || busy" data-test="rx-hl-analyze" @click="analyze"><i :class="busy ? 'ri-loader-4-line spin' : 'ri-bar-chart-2-line'"></i>{{ $t('切章节并打分') }}</button>
      </div>
      <p v-if="result?.reason" class="ch-note warn">{{ result.reason }}</p>
      <p v-if="result" class="ch-muted">{{ $t('时长 {p0}，字幕来源：{p1}', { p0: fmtSec(result.duration), p1: sourceLabel(result.source) }) }}</p>

      <table v-if="result && result.chapters.length" class="ch-table compact">
        <thead><tr><th></th><th>{{ $t('时间') }}</th><th>{{ $t('分数') }}</th><th>{{ $t('标题') }}</th><th>{{ $t('理由 / 开头原文') }}</th></tr></thead>
        <tbody>
          <tr v-for="c in sorted" :key="c.id">
            <td><input v-model="chosen[c.id]" type="checkbox" :data-test="`rx-hl-pick-${c.id}`" /></td>
            <td>{{ fmtSec(c.start) }}–{{ fmtSec(c.end) }}</td>
            <td><b v-if="c.score !== null" :class="{ hot: c.score >= 75 }">{{ c.score }}</b><span v-else class="ch-muted">—</span></td>
            <td><input v-model="titles[c.id]" class="ch-in" maxlength="40" /></td>
            <td class="rx-cell-text ch-muted">{{ c.reason || c.text.slice(0, 60) }}</td>
          </tr>
        </tbody>
      </table>

      <div v-if="result" class="ch-row wrap">
        <label class="ch-field"><span>{{ $t('平台') }}</span>
          <select v-model="platform" class="ch-in"><option v-for="id in PLATFORM_OPTIONS" :key="id" :value="id">{{ id === 'generic' ? $t('通用') : platformName(id) }}</option></select>
        </label>
        <label class="ch-field"><span>{{ $t('画幅') }}</span>
          <select v-model="aspect" class="ch-in"><option v-for="a in ASPECTS" :key="a" :value="a">{{ a }}</option></select>
        </label>
      </div>
      <p v-if="result" class="ch-muted">{{ $t('转竖屏时会尝试把人物放到画面中间：按画面里肤色区域的位置估算（不做人脸识别），估不出来就居中；估算结果可在分镜台本里拖「画面中心」调整。') }}</p>
      <p v-if="created" class="ch-msg">{{ created }}</p>
    </div>
    <template #footer>
      <button type="button" class="ch-btn sm pri" :disabled="!pickCount || creating" data-test="rx-hl-create" @click="create">
        <i :class="creating ? 'ri-loader-4-line spin' : 'ri-scissors-cut-line'"></i>{{ $t('拆成 {n} 个工程', { n: pickCount }) }}
      </button>
    </template>
  </TModal>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import TModal from '../../../components/TModal.vue';
import { t as i18nT } from '../../../i18n';
import { TaskCancelled, useHub } from '../console/hubContext';
import { errorMessage, platformName } from '../shared';
import { ASPECTS, type Aspect, type SubtitleCue, type TargetPlatform } from '../../../../main/services/creatorHub/remix/model';
import { PLATFORM_OPTIONS, baseName, fmtSec, runOp, rx } from './api';

interface Chap { id: number; start: number; end: number; text: string; score: number | null; title: string; reason: string }
interface Result { chapters: Chap[]; scored: boolean; reason?: string; duration: number; cues: SubtitleCue[]; source: string }

const props = defineProps<{ open: boolean; initialFile?: string; transcriptId?: string }>();
const emit = defineEmits<{ close: []; created: [] }>();
const ctx = useHub();

const file = ref(props.initialFile || '');
const useAsr = ref(true);
const busy = ref(false);
const creating = ref(false);
const result = ref<Result | null>(null);
const chosen = reactive<Record<number, boolean>>({});
const titles = reactive<Record<number, string>>({});
const platform = ref<TargetPlatform>(ctx.platform.value === 'all' ? 'douyin' : (ctx.platform.value as TargetPlatform));
const aspect = ref<Aspect>('9:16');
const created = ref('');

const sorted = computed(() => [...(result.value?.chapters || [])].sort((a, b) => (b.score ?? -1) - (a.score ?? -1) || a.start - b.start));
const pickCount = computed(() => Object.values(chosen).filter(Boolean).length);

function sourceLabel(s: string): string {
  return s === 'transcript' ? i18nT('文案提取的逐字稿') : s === 'asr' ? i18nT('本机识别') : i18nT('无（只按时间切）');
}
async function pickFile(): Promise<void> {
  const r = await rx<{ paths: string[] }>('pick', { kind: 'video' }).catch(() => ({ paths: [] as string[] }));
  if (r.paths[0]) { file.value = r.paths[0]; result.value = null; }
}
async function analyze(): Promise<void> {
  busy.value = true;
  created.value = '';
  try {
    const r = await runOp<Result>(ctx, i18nT('长片拆高光：{p0}', { p0: baseName(file.value) }), 'highlights.analyze', { path: file.value, transcriptId: props.transcriptId || '', asr: useAsr.value });
    result.value = r;
    for (const k of Object.keys(chosen)) delete chosen[Number(k)];
    r.chapters.forEach((c) => {
      titles[c.id] = c.title;
      chosen[c.id] = c.score !== null && c.score >= 75;
    });
  } catch (e) {
    if (!(e instanceof TaskCancelled)) ctx.toast('error', errorMessage(e));
  } finally { busy.value = false; }
}
async function create(): Promise<void> {
  if (!result.value) return;
  creating.value = true;
  try {
    const chapters = result.value.chapters.filter((c) => chosen[c.id]).map((c) => ({ start: c.start, end: c.end, title: titles[c.id] || '' }));
    const r = await runOp<{ projects: Array<{ id: string; name: string }>; centered: number }>(ctx, i18nT('生成高光工程'), 'highlights.create', {
      path: file.value, chapters, cues: result.value.cues, platform: platform.value, aspect: aspect.value,
    });
    created.value = r.centered ? i18nT('已生成 {n} 个工程；其中 {m} 个没估出人物位置，按画面中间裁', { n: r.projects.length, m: r.centered }) : i18nT('已生成 {n} 个工程', { n: r.projects.length });
    emit('created');
  } catch (e) {
    if (!(e instanceof TaskCancelled)) ctx.toast('error', errorMessage(e));
  } finally { creating.value = false; }
}
</script>

<style scoped>
.grow { flex: 1; }
.hot { color: var(--color-brand); }
.rx-cell-text { max-width: 300px; font-size: 12px; }
</style>
