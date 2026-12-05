<template>
  <div class="mm-sa" data-test="mm-ai">
    <header class="mm-sp__head">
      <div>
        <h3>{{ $t('AI 能力配置') }}</h3>
        <p>{{ $t('转写、声纹识别、执行方案和总结报告用到的 AI。文字类 AI 用你在应用里选的模型；模型不可用时都有确定性兜底，流程不会断。报告里的数字由系统计算，模型只写叙述。') }}</p>
      </div>
    </header>
    <p v-if="error" class="ss-note danger"><i class="ri-error-warning-line"></i>{{ error }}</p>

    <section class="mm-sa__block">
      <h4>{{ $t('转写') }}</h4>
      <AsrModelPicker />
      <p class="ss-muted">{{ $t('录音和录屏都按停顿切片后逐段转写；文字记录（txt / docx / srt / vtt 等）跳过转写。') }}</p>
      <label class="ss-field">
        <span>{{ $t('转写术语表（热词）') }}</span>
        <textarea v-model="form.glossary" rows="4" data-test="mm-ai-glossary" :placeholder="$t('一行一个，例如：漏扫率、错分率、签收率、D仓、中班')"></textarea>
      </label>
      <p class="ss-muted">{{ $t('公司自己的指标名、仓号、班次、产品名、客户名等。语音识别常把这类词听成读音相近的别的词（「漏扫率」听成「漏水率」）：下好热词增强模型后，转写时就按这张表识别；连上大模型时，校对还会再按它改一遍。') }}</p>
      <div v-if="hw.loaded" class="mm-sa__hw" data-test="mm-ai-hotword">
        <template v-if="hw.ready">
          <span class="ss-chip ok" data-test="mm-ai-hotword-ready"><i class="ri-check-line"></i>{{ $t('热词增强模型已就绪') }}</span>
          <small class="ss-muted">{{ $t('转写时按术语表识别行业词，不用等大模型校对；术语表为空时不起作用。') }}</small>
        </template>
        <template v-else>
          <span class="ss-chip warn">{{ $t('热词增强模型未下载') }}</span>
          <small class="ss-muted">{{ $t('下载后（约 {n} MB），本机转写时就按术语表识别行业词，比只靠大模型校对准；录音不出这台电脑。', { n: hw.sizeMb }) }}</small>
          <button type="button" class="ss-btn sm" :disabled="hw.installing" data-test="mm-ai-hotword-install" @click="installHotword">
            <i :class="hw.installing ? 'ri-loader-4-line spin' : 'ri-download-2-line'"></i>{{ hw.installing ? $t('正在下载…') : $t('下载') }}
          </button>
        </template>
        <div v-if="hw.installing && hw.pct !== null" class="mm-sa__hwbar"><i :style="{ width: `${hw.pct}%` }"></i></div>
        <small v-if="hw.line" class="ss-muted mono" data-test="mm-ai-hotword-log">{{ hw.line }}</small>
        <p v-if="hw.error" class="ss-note danger"><i class="ri-error-warning-line"></i>{{ errorText(hw.error, $t('下载失败')) }}</p>
      </div>
    </section>

    <section class="mm-sa__block">
      <h4>{{ $t('声纹识别') }}</h4>
      <label class="mm-sa__range">
        <span>{{ $t('相似度下限') }}</span>
        <input v-model.number="form.voiceprintThreshold" type="range" min="0.3" max="0.9" step="0.01" data-test="mm-ai-threshold" />
        <b>{{ Number(form.voiceprintThreshold).toFixed(2) }}</b>
      </label>
      <p class="ss-muted">{{ $t('只和本场参会人的声纹比对；低于下限的发言人留给主持人试听后指认。调高更严（指认更多），调低更松（可能认错）。默认 0.55。') }}</p>
    </section>

    <section class="mm-sa__block">
      <h4>{{ $t('提示词') }} <small>{{ $t('留空 = 用内置提示词') }}</small></h4>
      <label class="ss-field"><span>{{ $t('纪要整理（按议题 / 时间线整理、识别决议、3 行摘要）') }}</span><textarea v-model="form.organizePrompt" rows="4" :placeholder="$t('留空使用内置')"></textarea></label>
      <label class="ss-field"><span>{{ $t('执行方案（从决议拆任务：每项一个责任部门、执行事项、交付标准、建议完成时间）') }}</span><textarea v-model="form.planPrompt" rows="4" :placeholder="$t('留空使用内置')"></textarea></label>
      <label class="ss-field"><span>{{ $t('项目总结（概况、关键决策、任务完成情况、变更与裁决记录）') }}</span><textarea v-model="form.summaryPrompt" rows="4" :placeholder="$t('留空使用内置')"></textarea></label>
    </section>

    <div class="ss-actions">
      <button type="button" class="ss-btn primary" :disabled="busy || !dirty" data-test="mm-ai-save" @click="save"><i :class="busy ? 'ri-loader-4-line spin' : 'ri-save-line'"></i>{{ $t('保存') }}</button>
      <button v-if="dirty" type="button" class="ss-link" @click="reset">{{ $t('撤销修改') }}</button>
    </div>
  </div>
</template>

<script setup lang="ts">
/** AI 能力配置：转写模型（AsrModelPicker 自己存）、转写术语表、声纹相似度下限、三段提示词（settings.save { patch: { ai } }） */
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import type { MmModelDownloadState, MmSettings } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import { useNotificationStore } from '../../stores/notification';
import AsrModelPicker from './AsrModelPicker.vue';
import { errorMessage, errorText, mm, onMmEvent } from './shared';

const props = defineProps<{ settings: MmSettings }>();
const emit = defineEmits<{ (e: 'saved', s?: MmSettings): void }>();

const notif = useNotificationStore();
const busy = ref(false);
const error = ref('');
const form = reactive({ voiceprintThreshold: 0.55, glossary: '', planPrompt: '', summaryPrompt: '', organizePrompt: '' });

function snapshot(s: MmSettings) {
  const ai = s.ai ?? { asr: 'local', voiceprintThreshold: 0.55 };
  return {
    voiceprintThreshold: Number.isFinite(ai.voiceprintThreshold) ? ai.voiceprintThreshold : 0.55,
    glossary: ai.glossary ?? '',
    planPrompt: ai.planPrompt ?? '', summaryPrompt: ai.summaryPrompt ?? '', organizePrompt: ai.organizePrompt ?? '',
  };
}
// ── 热词增强模型（SeACo-Paraformer，方案自带的固定版本，从自建 CDN 下）：状态 + 下载 ──
const hw = reactive({ loaded: false, ready: false, id: 'asr-meeting-seaco-hotword', sizeMb: 337, installing: false, pct: null as number | null, line: '', error: '' });
function applyHwDownload(dl: MmModelDownloadState | undefined): boolean {
  if (!dl) return false;
  const busy = dl.activeId === hw.id || (dl.queue || []).includes(hw.id);
  const was = hw.installing;
  hw.installing = busy;
  if (busy) {
    hw.line = dl.line || i18nT('正在下载…');
    hw.pct = typeof dl.percent === 'number' ? dl.percent : null;
    hw.error = '';
  } else if (was) {
    hw.pct = null;
    if (dl.error) { hw.error = errorText(dl.error, i18nT('下载失败')); hw.line = ''; } else hw.line = dl.line || i18nT('下载完成');
  }
  return was && !busy;
}
async function loadHotword(): Promise<void> {
  try {
    const st = await mm<any>('setup.status');
    hw.ready = !!st?.models?.hotword;
    if (st?.recommend?.hotwordInstallId) hw.id = st.recommend.hotwordInstallId;
    if (st?.recommend?.hotwordSizeMb) hw.sizeMb = st.recommend.hotwordSizeMb;
    applyHwDownload(st?.modelDownload);
    hw.loaded = true;
  } catch {
    hw.loaded = false; // 查不到（权限 / 旧环境）就不显示这一块
  }
}
async function installHotword(): Promise<void> {
  hw.error = '';
  hw.installing = true;
  hw.pct = 0;
  hw.line = i18nT('开始下载…');
  try {
    applyHwDownload(await mm<MmModelDownloadState>('model.download.start', { ids: [hw.id] }));
  } catch (e) {
    hw.installing = false;
    hw.error = errorMessage(e);
  }
}
let unsubHw: (() => void) | null = null;
onMounted(() => {
  void loadHotword();
  unsubHw = onMmEvent((ev) => {
    if (ev.type !== 'model_download') return;
    if (applyHwDownload(ev.status)) void loadHotword();
  });
});
onBeforeUnmount(() => { try { unsubHw?.(); } catch { /* */ } });

const dirty = computed(() => JSON.stringify(snapshot(props.settings)) !== JSON.stringify({ ...form, voiceprintThreshold: Number(form.voiceprintThreshold) }));
/**
 * 表单上一次是按哪份设置带出来的。设置对象每次刷新都是新的（别处保存、换了转写模型、手机端有人确认发言都会让设置页重拉）：
 * 原来设置一换就整张表重置，术语表写到一半就没了。现在只把没动过的字段（表单里的值还等于上次带出的值）换成新值，改了没保存的留着。
 */
let base = snapshot(props.settings);
function reset(): void {
  base = snapshot(props.settings);
  Object.assign(form, base);
}
reset();
watch(() => props.settings, (s) => {
  const next = snapshot(s);
  for (const k of ['glossary', 'planPrompt', 'summaryPrompt', 'organizePrompt'] as const) if (form[k] === base[k]) form[k] = next[k];
  if (Number(form.voiceprintThreshold) === base.voiceprintThreshold) form.voiceprintThreshold = next.voiceprintThreshold;
  base = next;
});

async function save(): Promise<void> {
  busy.value = true;
  error.value = '';
  try {
    const th = Math.max(0, Math.min(1, Number(form.voiceprintThreshold) || 0.55));
    // 转写方式不在这里存（AsrModelPicker 走 asr.* 动作），省得把它改回去
    const ai: Partial<MmSettings['ai']> = {
      voiceprintThreshold: Math.round(th * 100) / 100,
      glossary: form.glossary.trim(),
      // 空串 = 用内置（不用 undefined：JSON 往返会丢字段，主进程深合并时清不掉旧提示词）
      planPrompt: form.planPrompt.trim(),
      summaryPrompt: form.summaryPrompt.trim(),
      organizePrompt: form.organizePrompt.trim(),
    };
    const r = await mm<MmSettings>('settings.save', { patch: { ai } });
    notif.success(i18nT('AI 能力配置已保存'));
    // 存进去了：表单里的不再算「没保存的修改」，接下来设置刷新时整张表跟着已保存的值走（末尾空行、取整以保存结果为准）
    base = { ...form, voiceprintThreshold: Number(form.voiceprintThreshold) };
    emit('saved', r);
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    busy.value = false;
  }
}
</script>

<style scoped>
.mm-sa { display: grid; gap: 18px; }
.mm-sp__head { display: flex; align-items: flex-start; gap: 16px; flex-wrap: wrap; }
.mm-sp__head > div:first-child { flex: 1; min-width: 260px; display: grid; gap: 6px; }
.mm-sp__head h3 { margin: 0; font-size: 18px; }
.mm-sp__head p { margin: 0; color: var(--color-text-secondary); font-size: 13px; line-height: 1.6; max-width: 80ch; }
.mm-sa__block { display: grid; gap: 10px; padding-bottom: 18px; border-bottom: 1px solid var(--color-border-subtle); }
.mm-sa__block h4 { margin: 0; font-size: 14.5px; display: flex; gap: 8px; align-items: baseline; }
.mm-sa__block h4 small { font-weight: 400; font-size: 12.5px; color: var(--color-text-secondary); }
.mm-sa__block .ss-muted { margin: 0; }
.mm-sa__opts { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr)); gap: 10px; }
.mm-sa__opts label { position: relative; display: grid; gap: 4px; padding: 12px 14px; border: 1px solid var(--color-border); border-radius: var(--radius-5); cursor: pointer; }
.mm-sa__opts label.on { border-color: var(--color-brand); background: var(--color-brand-subtle); }
.mm-sa__opts label:focus-within { outline: 2px solid var(--color-brand); outline-offset: 2px; }
.mm-sa__opts input { position: absolute; opacity: 0; pointer-events: none; }
.mm-sa__opts strong { font-size: 13.5px; }
.mm-sa__opts small { font-size: 12px; color: var(--color-text-secondary); line-height: 1.5; }
.mm-sa__range { display: flex; align-items: center; gap: 12px; font-size: 13px; max-width: 480px; }
.mm-sa__range input { flex: 1; accent-color: var(--color-brand); }
.mm-sa__range b { font-variant-numeric: tabular-nums; min-width: 36px; }
.mm-sa__hw { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; padding: 10px 12px; border: 1px solid var(--color-border); border-radius: var(--radius-5); }
.mm-sa__hw small { flex: 1 1 260px; line-height: 1.5; }
.mm-sa__hw .ss-note { flex-basis: 100%; margin: 0; }
.mm-sa__hwbar { flex-basis: 100%; height: 4px; border-radius: 2px; background: var(--color-border-subtle); overflow: hidden; }
.mm-sa__hwbar i { display: block; height: 100%; background: var(--color-brand); transition: width .3s; }
.spin { animation: mm-sa-spin 1s linear infinite; }
@keyframes mm-sa-spin { to { transform: rotate(360deg); } }
</style>
