<template>
  <div class="ch-card rx-ai" data-test="rx-ai-panel">
    <h4><i class="ri-magic-line"></i>{{ $t('AI 修片') }}</h4>
    <textarea v-model="instruction" class="ch-in" rows="2" maxlength="1000" :placeholder="$t('用一句话说想怎么改，如：第二镜改成近景、转场都换成溶解、标题改得更口语')" data-test="rx-ai-instruction" @keydown.enter.ctrl.prevent="edit"></textarea>
    <div class="ch-row wrap">
      <button type="button" class="ch-btn sm pri" :disabled="!!busy || !instruction.trim()" data-test="rx-ai-edit" @click="edit"><i :class="busy === 'edit' ? 'ri-loader-4-line spin' : 'ri-send-plane-line'"></i>{{ $t('生成修改') }}</button>
      <button type="button" class="ch-btn sm" :disabled="!!busy" data-test="rx-ai-director" @click="director"><i :class="busy === 'dir' ? 'ri-loader-4-line spin' : 'ri-movie-2-line'"></i>{{ $t('AI 导演建议') }}</button>
      <button type="button" class="ch-btn sm" :disabled="!!busy" data-test="rx-ai-look" @click="look"><i :class="busy === 'look' ? 'ri-loader-4-line spin' : 'ri-eye-line'"></i>{{ $t('看图辅助') }}</button>
    </div>
    <p class="ch-muted rx-ai-hint">{{ $t('AI 只起草修改，先给你看改了什么，你点「采用」才写进工程。文案里出现原文和你的指令都没有的数字会被拦下。') }}</p>
    <p v-if="lookNote" class="ch-note warn">{{ lookNote }}</p>

    <ul v-if="tips.length" class="ch-list rx-tips">
      <li v-for="(tip, i) in tips" :key="i">
        <span>{{ tip.text }}</span>
        <button v-if="tip.changes" type="button" class="ch-btn xs" @click="previewOps(tip.ops)">{{ $t('看改动（{n} 处）', { n: tip.changes }) }}</button>
        <small v-else class="ch-muted">{{ $t('需要你手动调整') }}</small>
      </li>
    </ul>

    <div v-if="pending" class="rx-diff" data-test="rx-ai-diff">
      <p v-if="pending.explain" class="rx-explain">{{ pending.explain }}</p>
      <p v-if="!pending.changes.length" class="ch-empty">{{ $t('没有可执行的改动') }}</p>
      <table v-else class="ch-table compact">
        <tbody>
          <tr v-for="(c, i) in pending.changes" :key="i">
            <td>{{ where(c) }}</td>
            <td class="rx-before">{{ show(c.before) }}</td>
            <td><i class="ri-arrow-right-line"></i></td>
            <td class="rx-after">{{ c.op === 'remove' ? $t('删除') : c.op === 'move' ? $t('移到第 {n} 镜', { n: (c.to ?? 0) + 1 }) : c.op === 'duplicate' ? $t('复制一份') : show(c.after) }}</td>
          </tr>
        </tbody>
      </table>
      <p v-if="unverified" class="ch-note warn">{{ $t('有 {n} 处改动含原文没有的数字，没有采用', { n: unverified }) }}</p>
      <p v-if="otherSkipped" class="ch-muted">{{ $t('另有 {n} 处改动不合法或没变化，已忽略', { n: otherSkipped }) }}</p>
      <div class="ch-row">
        <span class="grow"></span>
        <button type="button" class="ch-btn sm ghost" @click="pending = null">{{ $t('不要') }}</button>
        <button type="button" class="ch-btn sm pri" :disabled="!pending.changes.length" data-test="rx-ai-accept" @click="accept">{{ $t('采用') }}</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { t as i18nT } from '../../../i18n';
import { TaskCancelled, useHub } from '../console/hubContext';
import { errorMessage, serverNotice } from '../shared';
import type { RemixProject } from '../../../../main/services/creatorHub/remix/model';
import type { PatchChange, PatchOp, PatchResult } from '../../../../main/services/creatorHub/remix/patch';
import { colorLabel, fitLabel, motionLabel, runOp, rx, transitionLabel } from './api';

const props = defineProps<{ project: RemixProject }>();
const emit = defineEmits<{ apply: [p: RemixProject] }>();
const ctx = useHub();

const instruction = ref('');
const busy = ref<'' | 'edit' | 'dir' | 'look'>('');
const tips = ref<Array<{ text: string; ops: PatchOp[]; changes: number }>>([]);
const pending = ref<(PatchResult & { explain?: string }) | null>(null);
const lookNote = ref('');
const unverified = computed(() => pending.value?.skipped.filter((s) => s.reason === 'unverified').length || 0);
const otherSkipped = computed(() => (pending.value?.skipped.length || 0) - unverified.value);

async function edit(): Promise<void> {
  if (!instruction.value.trim()) return;
  busy.value = 'edit';
  try {
    await rx('save', { project: props.project });
    pending.value = await rx<PatchResult & { explain: string }>('ai.edit', { id: props.project.id, instruction: instruction.value });
  } catch (e) { ctx.toast('error', errorMessage(e)); } finally { busy.value = ''; }
}
async function director(): Promise<void> {
  busy.value = 'dir';
  try {
    await rx('save', { project: props.project });
    tips.value = (await rx<{ suggestions: Array<{ text: string; ops: PatchOp[]; changes: number }> }>('ai.director', { id: props.project.id })).suggestions;
    if (!tips.value.length) ctx.toast('info', i18nT('AI 导演这次没有建议'));
  } catch (e) { ctx.toast('error', errorMessage(e)); } finally { busy.value = ''; }
}
async function previewOps(ops: PatchOp[]): Promise<void> {
  try {
    await rx('save', { project: props.project });
    pending.value = await rx<PatchResult>('ai.applyOps', { id: props.project.id, ops });
  } catch (e) { ctx.toast('error', errorMessage(e)); }
}
async function look(): Promise<void> {
  busy.value = 'look';
  lookNote.value = '';
  try {
    await rx('save', { project: props.project });
    const r = await runOp<{ available: boolean; reason?: string; result?: PatchResult }>(ctx, i18nT('看图辅助：{p0}', { p0: props.project.name }), 'ai.look', { id: props.project.id }, props.project.id);
    if (!r.available) lookNote.value = serverNotice(r.reason, i18nT('看图模型不可用'));
    else if (r.result) pending.value = { ...r.result, explain: i18nT('看图模型给每一镜写了画面说明（写进镜头的「画面说明」，AI 导演和修片会参考）') };
  } catch (e) {
    if (!(e instanceof TaskCancelled)) ctx.toast('error', errorMessage(e));
  } finally { busy.value = ''; }
}
async function accept(): Promise<void> {
  if (!pending.value) return;
  try {
    const saved = await rx<RemixProject>('save', { project: pending.value.project });
    emit('apply', saved);
    pending.value = null;
    instruction.value = '';
    ctx.toast('success', i18nT('已采用'));
  } catch (e) { ctx.toast('error', errorMessage(e)); }
}

const FIELD_LABEL: Record<string, () => string> = {
  in: () => i18nT('起点'), out: () => i18nT('终点'), speed: () => i18nT('倍速'), color: () => i18nT('调色'), transition: () => i18nT('转场'), transitionSec: () => i18nT('转场秒数'),
  fit: () => i18nT('画幅重构'), zoom: () => i18nT('景别'), motion: () => i18nT('运镜'), mute: () => i18nT('去掉原声'), volume: () => i18nT('音量'), text: () => i18nT('台词'),
  note: () => i18nT('画面说明'), enabled: () => i18nT('启用'), focusX: () => i18nT('画面中心'), sub: () => i18nT('副标题'), style: () => i18nT('样式'), durationSec: () => i18nT('显示秒数'),
  bg: () => i18nT('底色'), y: () => i18nT('上下位置'), scale: () => i18nT('大小'), mode: () => i18nT('模式'), highlight: () => i18nT('高亮色'), box: () => i18nT('底框'),
  originalVolume: () => i18nT('原声音量'), loudnorm: () => i18nT('响度标准化'), bgmVolume: () => i18nT('配乐音量'), bgmDuck: () => i18nT('侧链闪避'), voiceEnabled: () => i18nT('配音'),
  voiceRate: () => i18nT('语速'), voiceGender: () => i18nT('配音声音'), aspect: () => i18nT('画幅'), platform: () => i18nT('平台'), clean: () => i18nT('纯净无框'), caption: () => i18nT('发布文案'), name: () => i18nT('工程名'),
};
function where(c: PatchChange): string {
  const t = c.target === 'shot' ? i18nT('第 {n} 镜', { n: (c.index ?? 0) + 1 }) : c.target === 'title' ? i18nT('标题框') : c.target === 'subtitles' ? i18nT('字幕') : c.target === 'audio' ? i18nT('声音') : i18nT('二创工程');
  const f = c.field ? (FIELD_LABEL[c.field]?.() || c.field) : '';
  return f ? `${t} · ${f}` : t;
}
function show(v: unknown): string {
  if (v === undefined || v === null || v === '') return '—';
  if (typeof v === 'boolean') return v ? i18nT('开启') : i18nT('关闭');
  if (typeof v === 'string') {
    const label = colorLabel(v) !== v ? colorLabel(v) : transitionLabel(v) !== v ? transitionLabel(v) : motionLabel(v) !== v ? motionLabel(v) : v === 'blur' || v === 'crop' || v === 'fit' ? fitLabel(v) : v;
    return label.length > 80 ? `${label.slice(0, 80)}…` : label;
  }
  return String(v);
}
</script>

<style scoped>
.rx-ai { display: flex; flex-direction: column; gap: 8px; }
.rx-ai h4 { margin: 0; font-size: 14px; display: flex; gap: 4px; align-items: center; }
.rx-ai-hint { font-size: 12px; }
.grow { flex: 1; }
.rx-tips li { display: flex; gap: 8px; align-items: center; justify-content: space-between; }
.rx-diff { border-top: 1px dashed var(--color-border); padding-top: 8px; display: flex; flex-direction: column; gap: 6px; }
.rx-explain { margin: 0; font-size: 12px; }
.rx-before { color: var(--color-text-secondary); text-decoration: line-through; max-width: 120px; }
.rx-after { font-weight: 600; max-width: 140px; }
</style>
