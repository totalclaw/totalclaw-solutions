<template>
  <div class="trs" data-test="tr-setup">
    <div class="trs-head">
      <strong><i class="ri-cpu-line"></i>{{ $t('本机识别引擎') }}</strong>
      <span class="ch-chip" :class="ok(status?.ffmpeg)">ffmpeg {{ status?.ffmpeg ? '✓' : '✗' }}</span>
      <span class="ch-chip" :class="ok(status?.asrRuntime && status?.model)">
        {{ $t('语音转写') }} {{ status?.model ? status.model : '✗' }}
      </span>
      <span class="ch-chip" :class="ok(status?.ocr)">{{ $t('画面识别') }} {{ status?.ocr ? '✓' : '✗' }}</span>
      <span class="grow"></span>
      <button type="button" class="ch-btn sm" :disabled="testing" data-test="tr-setup-test" @click="runTest">
        <i :class="testing ? 'ri-loader-4-line spin' : 'ri-stethoscope-line'"></i>{{ testing ? $t('检测中…') : $t('一键检测') }}
      </button>
      <button type="button" class="ch-btn sm ghost" @click="open = !open">
        <i :class="open ? 'ri-arrow-up-s-line' : 'ri-settings-3-line'"></i>{{ open ? $t('收起') : $t('设置') }}
      </button>
    </div>

    <p v-if="error" class="ch-msg bad" role="alert">{{ error }}</p>
    <ul v-if="hints.length" class="ch-list trs-hints">
      <li v-for="h in hints" :key="h" class="ch-note warn">{{ h }}</li>
    </ul>

    <div v-if="test" class="trs-test" data-test="tr-setup-result">
      <div v-for="row in testRows" :key="row.key" class="trs-test-row" :class="row.r.ok ? 'ok' : 'bad'">
        <i :class="row.r.ok ? 'ri-checkbox-circle-line' : 'ri-close-circle-line'"></i>
        <strong>{{ row.label }}</strong>
        <span>{{ row.r.detail }}</span>
        <q v-if="row.r.text" class="ch-muted">{{ row.r.text }}</q>
        <small v-if="row.r.ms" class="ch-muted">{{ (row.r.ms / 1000).toFixed(1) }}s</small>
      </div>
      <small class="ch-muted">{{ $t('测试素材在本机现场生成（合成语音 / 画一张带字的图），不联网、不上传。') }}</small>
    </div>

    <div v-if="open" class="ch-form trs-form">
      <label class="ch-field">
        <span>{{ $t('默认提取方式') }}</span>
        <select v-model="form.mode" class="ch-in" @change="save">
          <option value="auto">{{ $t('自动：字幕 → 语音 → 画面') }}</option>
          <option value="subtitle">{{ $t('只读字幕') }}</option>
          <option value="asr">{{ $t('只用语音转写') }}</option>
          <option value="ocr">{{ $t('只用画面识别') }}</option>
        </select>
      </label>
      <label class="ch-field">
        <span>{{ $t('语音模型') }}</span>
        <select v-model="form.model" class="ch-in" @change="save">
          <option value="auto">{{ $t('自动（优先 large-v3，没下载就用已有的）') }}</option>
          <option v-for="m in ['large-v3', 'medium', 'small', 'base', 'tiny']" :key="m" :value="m">
            {{ m }}{{ status?.models.includes(m) ? '' : $t('（未下载）') }}
          </option>
        </select>
      </label>
      <label class="ch-field">
        <span>{{ $t('语种') }}</span>
        <select v-model="form.language" class="ch-in" @change="save">
          <option value="">{{ $t('自动识别') }}</option>
          <option v-for="l in langs" :key="l.id" :value="l.id">{{ l.label }}</option>
        </select>
      </label>
      <label class="ch-check"><input v-model="form.autoPolish" type="checkbox" @change="save" />{{ $t('提取完自动精校（用模型加标点、改错字，原话不动）') }}</label>
      <label class="ch-check"><input v-model="form.sidecar" type="checkbox" @change="save" />{{ $t('下载目录里的作品：在视频旁边写 .transcript.md / .srt') }}</label>
      <label class="ch-check"><input v-model="form.sidecarLocal" type="checkbox" @change="save" />{{ $t('其它位置的本地文件也写（默认关：不往你的文件夹里放东西）') }}</label>
      <small class="ch-muted">{{ $t('语音模型在「设置 → AI 模型 → 语音识别」里下载。全部在本机处理，不调云端语音、不上传文件。') }}</small>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * 文案提取 · 本机引擎状态与一键检测（L04）。
 * 一键检测：本机现场生成测试素材（朗读一句 / 测试音、画一张带字的图），分别跑 ffmpeg、语音转写、画面识别三条链路。
 */
import { computed, reactive, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import { errorMessage } from '../shared';
import { trApi, type EngineStatus, type SetupTest, type TranscriptSettings } from './api';

const props = defineProps<{ settings: TranscriptSettings | null }>();
const emit = defineEmits<{ (e: 'saved', s: TranscriptSettings): void; (e: 'status', s: EngineStatus): void }>();

const status = ref<EngineStatus | null>(null);
const test = ref<SetupTest | null>(null);
const testing = ref(false);
const error = ref('');
const open = ref(false);
const form = reactive<TranscriptSettings>({ mode: 'auto', model: 'auto', language: '', autoPolish: true, sidecar: true, sidecarLocal: false });

watch(() => props.settings, (s) => { if (s) Object.assign(form, s); }, { immediate: true, deep: true });

// i18n-ignore：各语言的自称，不翻译
const langs = computed(() => [
  { id: 'zh', label: i18nT('中文') }, { id: 'en', label: 'English' }, { id: 'ja', label: '日本語' }, { id: 'ko', label: '한국어' },
  { id: 'ar', label: 'العربية' }, { id: 'vi', label: 'Tiếng Việt' }, { id: 'ms', label: 'Bahasa Melayu' }, { id: 'es', label: 'Español' },
  { id: 'fr', label: 'Français' }, { id: 'de', label: 'Deutsch' }, { id: 'ru', label: 'Русский' }, { id: 'pt', label: 'Português' },
  { id: 'id', label: 'Bahasa Indonesia' }, { id: 'th', label: 'ไทย' },
]);

const hints = computed(() => {
  const s = status.value;
  if (!s) return [];
  const out: string[] = [];
  if (!s.ffmpeg) out.push(i18nT('没找到本机 ffmpeg：视频 / 音频提不了文案（图片和文字不受影响）。请重新安装或更新应用。'));
  if (!s.asrRuntime) out.push(i18nT('本机语音转写组件不可用：只能读字幕或识别画面文字。'));
  else if (!s.model) out.push(i18nT('还没有下载语音模型：去「设置 → AI 模型 → 语音识别」下载一个（推荐 large-v3，电脑慢选 small）。'));
  else if (s.downgradedFrom) out.push(i18nT('{p0} 还没下载，暂时用已有的 {p1}；准确率会低一些。', { p0: s.downgradedFrom, p1: s.model }));
  if (!s.ocr) out.push(i18nT('画面文字识别目前只在 macOS 上可用：其它系统的图片 / 无声视频提不了文字。'));
  return out;
});

const testRows = computed(() => (test.value
  ? [
      { key: 'ffmpeg', label: 'ffmpeg', r: test.value.ffmpeg },
      { key: 'asr', label: i18nT('语音转写'), r: test.value.asr },
      { key: 'ocr', label: i18nT('画面识别'), r: test.value.ocr },
    ]
  : []));

function ok(v: unknown): string {
  return v ? 'sent' : 'warn';
}

async function refresh(): Promise<void> {
  try {
    status.value = await trApi.setup();
    emit('status', status.value);
  } catch (e) {
    error.value = errorMessage(e);
  }
}

async function runTest(): Promise<void> {
  testing.value = true;
  error.value = '';
  try {
    test.value = await trApi.test();
    await refresh();
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    testing.value = false;
  }
}

async function save(): Promise<void> {
  error.value = '';
  try {
    const s = await trApi.saveSettings({ ...form });
    Object.assign(form, s);
    emit('saved', s);
    await refresh();
  } catch (e) {
    error.value = errorMessage(e);
  }
}

void refresh();
defineExpose({ refresh });
</script>

<style scoped>
.trs { display: grid; gap: 10px; }
.trs-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.trs-head strong { display: inline-flex; align-items: center; gap: 6px; }
.grow { flex: 1; }
.trs-hints { margin: 0; padding: 0; list-style: none; display: grid; gap: 6px; }
.trs-test { display: grid; gap: 6px; padding: 10px 12px; border: 1px solid var(--color-border); border-radius: var(--radius-5); background: var(--color-bg-card); }
.trs-test-row { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; font-size: 13px; }
.trs-test-row.ok i { color: var(--color-success); }
.trs-test-row.bad i { color: var(--color-danger); }
.trs-form { display: grid; gap: 10px; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); align-items: end; }
.trs-form .ch-check, .trs-form small { grid-column: 1 / -1; }
</style>
