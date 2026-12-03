<template>
  <div class="rx-tab" data-test="rx-tab-subs-body">
    <div class="ch-card">
      <div class="ch-row wrap">
        <h4>{{ $t('字幕内容') }}</h4>
        <span class="grow"></span>
        <button type="button" class="ch-btn sm pri" :disabled="!!busy" data-test="rx-asr" @click="runAsr"><i :class="busy === 'asr' ? 'ri-loader-4-line spin' : 'ri-mic-line'"></i>{{ $t('自动识别字幕') }}</button>
        <button type="button" class="ch-btn sm" :disabled="!!busy" data-test="rx-subs-import" @click="importSubs('replace')"><i class="ri-file-upload-line"></i>{{ $t('导入 SRT / VTT') }}</button>
        <button type="button" class="ch-btn sm" :disabled="!!busy || !project.subtitles.cues.length" @click="importSubs('second')"><i class="ri-translate"></i>{{ $t('导入译文作第二行') }}</button>
        <button type="button" class="ch-btn sm" :disabled="!!busy || !project.subtitles.cues.length" data-test="rx-subs-translate" @click="translateOpen = true"><i class="ri-translate-2"></i>{{ $t('AI 翻译成双语') }}</button>
      </div>
      <div class="ch-row wrap rx-subs-opts">
        <label class="ch-check"><input v-model="toShots" type="checkbox" />{{ $t('识别 / 导入后，把字幕填进还没写台词的镜头') }}</label>
        <label class="ch-field inline"><span>{{ $t('识别语言') }}</span>
          <select v-model="asrLang" class="ch-in"><option value="auto">{{ $t('自动') }}</option><option v-for="l in LANG_OPTIONS" :key="l.id" :value="l.id">{{ l.label() }}</option></select>
        </label>
        <span class="grow"></span>
        <div class="ch-seg">
          <button type="button" :disabled="!project.subtitles.cues.length" @click="exportSubs('srt', 'both')">SRT</button>
          <button type="button" :disabled="!project.subtitles.cues.length" @click="exportSubs('vtt', 'both')">VTT</button>
          <button type="button" :disabled="!hasSecond" @click="exportSubs('srt', 'text')">{{ $t('只导原文') }}</button>
          <button type="button" :disabled="!hasSecond" @click="exportSubs('srt', 'text2')">{{ $t('只导译文') }}</button>
        </div>
      </div>
      <p class="ch-muted">{{ $t('识别全在本机做（声音不上传）；如果素材在「文案提取」里已经有带时间的逐字稿，会直接用它。导入译文时按时间重叠自动对齐到每一句。') }}</p>
      <p v-if="asrNote" class="ch-note">{{ asrNote }}</p>
    </div>

    <div class="ch-card">
      <h4>{{ $t('字幕样式') }}</h4>
      <div class="ch-row wrap">
        <label class="ch-check"><input v-model="style.enabled" type="checkbox" data-test="rx-subs-enabled" />{{ $t('烧录字幕') }}</label>
        <div class="ch-seg">
          <button type="button" :class="{ on: style.mode === 'plain' }" @click="style.mode = 'plain'">{{ $t('普通') }}</button>
          <button type="button" :class="{ on: style.mode === 'karaoke' }" data-test="rx-subs-karaoke" @click="style.mode = 'karaoke'">{{ $t('逐字高亮') }}</button>
          <button type="button" :class="{ on: style.mode === 'bilingual' }" data-test="rx-subs-bilingual" @click="style.mode = 'bilingual'">{{ $t('双语双行') }}</button>
        </div>
        <label class="ch-check"><input v-model="style.box" type="checkbox" />{{ $t('底框') }}</label>
      </div>
      <div class="ch-row wrap">
        <label class="ch-field"><span>{{ $t('文字色') }}</span><input v-model="style.color" type="color" class="ch-in rx-color" /></label>
        <label v-if="style.mode === 'karaoke'" class="ch-field"><span>{{ $t('高亮色') }}</span><input v-model="style.highlight" type="color" class="ch-in rx-color" /></label>
        <label class="ch-field"><span>{{ $t('描边色') }}</span><input v-model="style.outline" type="color" class="ch-in rx-color" /></label>
        <label v-if="style.mode === 'bilingual'" class="ch-field"><span>{{ $t('第二行颜色') }}</span><input v-model="style.color2" type="color" class="ch-in rx-color" /></label>
        <label class="ch-field"><span>{{ $t('大小') }}</span><input v-model.number="style.scale" type="range" min="0.5" max="2" step="0.05" /></label>
        <label class="ch-field"><span>{{ $t('上下位置') }}</span><input v-model.number="style.y" type="range" min="0.1" max="0.95" step="0.01" /></label>
      </div>
      <p class="ch-muted">{{ $t('字幕会自动夹进平台安全区；也可以在左边预览里直接拖。') }}</p>
    </div>

    <div class="ch-card">
      <div class="ch-row">
        <h4>{{ $t('逐句编辑（{n} 句）', { n: project.subtitles.cues.length }) }}</h4>
        <span class="grow"></span>
        <button type="button" class="ch-btn xs" @click="addCue"><i class="ri-add-line"></i>{{ $t('加一句') }}</button>
        <button v-if="project.subtitles.cues.length" type="button" class="ch-btn xs ghost" @click="clearCues">{{ $t('清空') }}</button>
      </div>
      <p v-if="!project.subtitles.cues.length" class="ch-empty">{{ $t('还没有字幕') }}</p>
      <div v-else class="ch-table-wrap rx-cues">
        <table class="ch-table compact">
          <thead><tr><th>{{ $t('开始') }}</th><th>{{ $t('结束') }}</th><th>{{ $t('原文') }}</th><th v-if="style.mode === 'bilingual' || hasSecond">{{ $t('第二行') }}</th><th></th></tr></thead>
          <tbody>
            <tr v-for="(c, i) in shown" :key="i">
              <td><input v-model.number="c.start" type="number" class="ch-in rx-t" min="0" step="0.1" /></td>
              <td><input v-model.number="c.end" type="number" class="ch-in rx-t" :min="c.start" step="0.1" /></td>
              <td><input v-model="c.text" class="ch-in" maxlength="500" /></td>
              <td v-if="style.mode === 'bilingual' || hasSecond"><input v-model="c.text2" class="ch-in" maxlength="500" /></td>
              <td><button type="button" class="ch-btn xs ghost" :aria-label="$t('删除')" @click="project.subtitles.cues.splice(project.subtitles.cues.indexOf(c), 1)"><i class="ri-close-line"></i></button></td>
            </tr>
          </tbody>
        </table>
        <button v-if="project.subtitles.cues.length > limit" type="button" class="ch-btn xs ghost" @click="limit += 200">{{ $t('再显示 200 句') }}</button>
      </div>
    </div>

    <TModal :open="translateOpen" :title="$t('AI 翻译成双语字幕')" icon="ri-translate-2" size="sm" :description="$t('逐句翻译进第二行，时间不动。漏译的句子留空，不会编。想让配音也换成译文，用「配音与音乐」里的「双语等长译制」。')" @close="translateOpen = false">
      <label class="ch-field"><span>{{ $t('译成') }}</span>
        <select v-model="translateLang" class="ch-in"><option v-for="l in LANG_OPTIONS" :key="l.id" :value="l.id">{{ l.label() }}</option></select>
      </label>
      <template #footer>
        <button type="button" class="ch-btn sm ghost" @click="translateOpen = false">{{ $t('取消') }}</button>
        <button type="button" class="ch-btn sm pri" data-test="rx-subs-translate-go" @click="translate">{{ $t('开始翻译') }}</button>
      </template>
    </TModal>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import TModal from '../../../components/TModal.vue';
import { t as i18nT } from '../../../i18n';
import { TaskCancelled, useHub } from '../console/hubContext';
import { errorMessage } from '../shared';
import { projectDuration, type RemixProject } from '../../../../main/services/creatorHub/remix/model';
import { LANG_OPTIONS, runOp, rx } from './api';

const props = defineProps<{ project: RemixProject; transcriptId?: string }>();
const emit = defineEmits<{ replace: [p: RemixProject] }>();
const ctx = useHub();

const style = computed(() => props.project.subtitles.style);
const hasSecond = computed(() => props.project.subtitles.cues.some((c) => c.text2));
const limit = ref(200);
const shown = computed(() => props.project.subtitles.cues.slice(0, limit.value));
const busy = ref<'' | 'asr' | 'tr'>('');
const toShots = ref(true);
const asrLang = ref('auto');
const asrNote = ref('');
const translateOpen = ref(false);
const translateLang = ref('en-US');

async function runAsr(): Promise<void> {
  busy.value = 'asr';
  asrNote.value = '';
  try {
    await rx('save', { project: props.project });
    const r = await runOp<{ project: RemixProject; count: number; fromTranscript: number; model?: string; downgradedFrom?: string }>(
      ctx, i18nT('识别字幕：{p0}', { p0: props.project.name }), 'asr',
      { id: props.project.id, toShots: toShots.value, language: asrLang.value, ...(props.transcriptId ? { transcriptId: props.transcriptId } : {}) }, props.project.id,
    );
    emit('replace', r.project);
    const bits = [i18nT('识别出 {n} 句', { n: r.count })];
    if (r.fromTranscript) bits.push(i18nT('其中 {n} 个素材直接用了「文案提取」里的逐字稿', { n: r.fromTranscript }));
    if (r.model) bits.push(i18nT('本机模型：{p0}', { p0: r.model }));
    if (r.downgradedFrom) bits.push(i18nT('（{p0} 不可用，已降级）', { p0: r.downgradedFrom }));
    asrNote.value = bits.join(i18nT('；'));
    if (!r.count) ctx.toast('warn', i18nT('没有识别到人声（素材可能没有说话，或去掉了原声）'));
  } catch (e) {
    if (!(e instanceof TaskCancelled)) ctx.toast('error', errorMessage(e));
  } finally { busy.value = ''; }
}
async function importSubs(mode: 'replace' | 'second'): Promise<void> {
  try {
    await rx('save', { project: props.project });
    const r = await rx<{ project: RemixProject; count: number; total?: number }>('subs.import', { id: props.project.id, mode, toShots: toShots.value });
    if (!r.count && mode === 'replace') return;
    emit('replace', r.project);
    ctx.toast('success', mode === 'second' ? i18nT('对上了 {a}/{b} 句', { a: r.count, b: r.total || 0 }) : i18nT('导入了 {n} 句', { n: r.count }));
  } catch (e) { ctx.toast('error', errorMessage(e)); }
}
async function exportSubs(kind: 'srt' | 'vtt', which: 'both' | 'text' | 'text2'): Promise<void> {
  try {
    await rx('save', { project: props.project });
    const r = await rx<{ file: string }>('subs.export', { id: props.project.id, kind, which });
    if (r.file) ctx.toast('success', i18nT('已导出：{p0}', { p0: r.file }));
  } catch (e) { ctx.toast('error', errorMessage(e)); }
}
async function translate(): Promise<void> {
  translateOpen.value = false;
  busy.value = 'tr';
  try {
    await rx('save', { project: props.project });
    const r = await runOp<{ project: RemixProject; missing: number }>(ctx, i18nT('翻译字幕：{p0}', { p0: props.project.name }), 'subs.translate', { id: props.project.id, lang: translateLang.value }, props.project.id);
    emit('replace', r.project);
    ctx.toast(r.missing ? 'warn' : 'success', r.missing ? i18nT('有 {n} 句没译出来，留空了，请手动补', { n: r.missing }) : i18nT('已译成双语字幕'));
  } catch (e) {
    if (!(e instanceof TaskCancelled)) ctx.toast('error', errorMessage(e));
  } finally { busy.value = ''; }
}
function addCue(): void {
  const cues = props.project.subtitles.cues;
  const last = cues[cues.length - 1];
  const start = last ? last.end : 0;
  cues.push({ start, end: Math.min(start + 2, Math.max(start + 0.5, projectDuration(props.project))), text: '' });
}
async function clearCues(): Promise<void> {
  if (await ctx.confirm(i18nT('清空全部字幕？'), { danger: true })) props.project.subtitles.cues.splice(0);
}
</script>

<style scoped>
.rx-tab { display: flex; flex-direction: column; gap: 12px; }
.rx-tab h4 { margin: 0; font-size: 14px; }
.grow { flex: 1; }
.rx-subs-opts { margin-top: 8px; }
.rx-color { width: 52px; padding: 2px; }
.rx-cues { max-height: 420px; overflow: auto; }
.rx-t { width: 76px; }
.ch-field.inline { display: inline-flex; align-items: center; gap: 6px; }
</style>
