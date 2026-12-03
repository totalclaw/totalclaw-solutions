<template>
  <div class="tra" data-test="tr-analysis">
    <div class="ch-row">
      <strong>{{ $t('套用模板') }}</strong>
      <small class="ch-muted">{{ $t('只用已提好的文字重新分析，不会重新转写') }}</small>
    </div>
    <div class="ch-seg wrap" :aria-label="$t('模板')">
      <button v-for="tp in templates" :key="tp.id" type="button" :class="{ on: template === tp.id }" :data-template="tp.id" @click="template = tp.id">{{ tp.name }}</button>
      <button type="button" class="tra-manage" :class="{ on: managing }" @click="managing = !managing"><i class="ri-add-line"></i>{{ $t('自定义预设') }}</button>
    </div>

    <!-- 自定义预设管理 -->
    <div v-if="managing" class="ch-form tra-presets">
      <div v-for="p in presets" :key="p.id" class="ch-row tra-preset-row">
        <strong>{{ p.name }}</strong>
        <small class="ch-muted tra-preset-ins">{{ p.instruction }}</small>
        <span class="grow"></span>
        <button type="button" class="ch-btn xs ghost" @click="editPreset(p)">{{ $t('编辑') }}</button>
        <button type="button" class="ch-btn xs ghost" @click="emit('remove-preset', p.id)">{{ $t('删除') }}</button>
      </div>
      <label class="ch-field"><span>{{ $t('预设名称') }}</span><input v-model="presetForm.name" class="ch-in" maxlength="40" :placeholder="$t('如：提炼 5 个标题')" /></label>
      <label class="ch-field"><span>{{ $t('要求') }}</span><textarea v-model="presetForm.instruction" class="ch-in" rows="3" maxlength="2000" :placeholder="$t('如：根据逐字稿写 5 个不同角度的标题，每个 20 字内')"></textarea></label>
      <div class="ch-row">
        <button type="button" class="ch-btn sm" :disabled="!presetForm.name.trim() || !presetForm.instruction.trim()" @click="savePreset">{{ presetForm.id ? $t('保存预设') : $t('新增预设') }}</button>
        <button v-if="presetForm.id" type="button" class="ch-btn sm ghost" @click="resetPresetForm">{{ $t('取消编辑') }}</button>
      </div>
    </div>

    <div v-if="template === 'rewrite'" class="tra-platforms">
      <span class="ch-muted">{{ $t('改写到：') }}</span>
      <label v-for="p in platformList" :key="p.id" class="ch-check"><input v-model="platforms" type="checkbox" :value="p.id" />{{ platformName(p.id) }}</label>
      <small class="ch-muted">{{ $t('不选 = 你已登录的其它平台（最多 4 个）') }}</small>
    </div>
    <div class="ch-row">
      <input v-model="extra" class="ch-in grow" maxlength="1000" :placeholder="$t('补充要求（可不填，如：面向宝妈人群、语气更轻松）')" data-test="tr-extra" />
      <button type="button" class="ch-btn pri" :disabled="busy || !template" data-test="tr-run-template" @click="run">
        <i :class="busy ? 'ri-loader-4-line spin' : 'ri-sparkling-line'"></i>{{ busy ? $t('生成中…') : $t('生成') }}
      </button>
    </div>
    <p v-if="template === 'viral' && !item.platform" class="ch-muted">{{ $t('本地文件没有平台评论可对照；本账号作品会自动带上你作品下读到的评论。') }}</p>

    <!-- 结果 -->
    <p v-if="!analyses.length" class="ch-empty">{{ $t('还没有分析结果') }}</p>
    <article v-for="a in analyses" :key="a.id" class="tra-card" :data-analysis="a.template">
      <header class="ch-row">
        <strong>{{ a.name }}</strong>
        <small class="ch-muted">{{ fmtTime(a.at) }}</small>
        <small v-if="a.extra" class="ch-muted tra-extra" :title="a.extra">{{ a.extra }}</small>
        <span class="grow"></span>
        <button type="button" class="ch-btn xs ghost" @click="copy(a.text)"><i class="ri-file-copy-line"></i>{{ $t('复制') }}</button>
        <button type="button" class="ch-btn xs ghost" @click="emit('remove', a.id)"><i class="ri-delete-bin-line"></i></button>
      </header>
      <ul v-if="a.warnings?.length" class="ch-list tra-warn">
        <li v-for="w in a.warnings" :key="w" class="ch-note warn">{{ w }}</li>
      </ul>

      <!-- 二创改写：每个平台一张卡，带入发布 -->
      <div v-if="a.template === 'rewrite' && rewriteVersions(a).length" class="tra-versions">
        <section v-for="v in rewriteVersions(a)" :key="v.platform" class="tra-version">
          <div class="ch-row">
            <span class="ch-chip">{{ platformName(v.platform) }}</span>
            <strong class="tra-vtitle">{{ v.title }}</strong>
          </div>
          <p class="tra-body">{{ v.body }}</p>
          <p v-if="v.tags.length" class="ch-muted">{{ v.tags.map((t) => `#${t}`).join(' ') }}</p>
          <p v-if="v.unverifiedNumbers.length" class="ch-note warn">{{ $t('原文没有的数字：{p0}，发布前请核对', { p0: v.unverifiedNumbers.join(', ') }) }}</p>
          <div class="ch-row">
            <button type="button" class="ch-btn xs" @click="copy(captionOf(v))"><i class="ri-file-copy-line"></i>{{ $t('复制') }}</button>
            <button type="button" class="ch-btn xs pri" data-test="tr-to-publish-version" @click="emit('publish', { caption: captionOf(v), title: v.title })"><i class="ri-send-plane-line"></i>{{ $t('带入发布') }}</button>
          </div>
        </section>
      </div>
      <!-- eslint-disable-next-line vue/no-v-html -- renderMarkdown 出口已过 HTML 净化 -->
      <div v-else class="tra-md" v-html="md(a.text)"></div>
    </article>
  </div>
</template>

<script setup lang="ts">
/**
 * 文案提取 · 第 3 步整理的模板区（L07–L09、L14）：
 * 爆款结构拆解 / 分镜逐字脚本表 / 跨平台二创改写 / 自定义预设；随时重新分析，不重新转写。
 * 结果里的原话主进程已逐条回逐字稿核对，对不上的去掉并写进提示；改写稿里原文没有的数字单独标出。
 */
import { computed, reactive, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import { renderMarkdown } from '../../../utils/markdown';
import type { CreatorPlatformDef } from '../../../../shared/creatorHub/platforms';
import { fmtTime, platformName } from '../shared';
import type { Analysis, TranscriptItem, TranscriptPreset } from './api';

interface RewriteVersion { platform: string; title: string; body: string; tags: string[]; unverifiedNumbers: string[] }

const props = defineProps<{ item: TranscriptItem; presets: TranscriptPreset[]; platformList: CreatorPlatformDef[]; busy?: boolean }>();
const emit = defineEmits<{
  (e: 'run', v: { template: string; extra: string; platforms: string[] }): void;
  (e: 'remove', analysisId: string): void;
  (e: 'save-preset', p: { id?: string; name: string; instruction: string }): void;
  (e: 'remove-preset', id: string): void;
  (e: 'publish', v: { caption: string; title: string }): void;
  (e: 'copied'): void;
}>();

const template = ref('viral');
const extra = ref('');
const platforms = ref<string[]>([]);
const managing = ref(false);
const presetForm = reactive({ id: '', name: '', instruction: '' });

const templates = computed(() => [
  { id: 'viral', name: i18nT('爆款结构拆解') },
  { id: 'shots', name: i18nT('分镜逐字脚本表') },
  { id: 'rewrite', name: i18nT('跨平台二创改写') },
  ...props.presets.map((p) => ({ id: `preset:${p.id}`, name: p.name })),
]);
watch(() => props.presets, () => {
  if (!templates.value.some((t) => t.id === template.value)) template.value = 'viral';
});

const analyses = computed<Analysis[]>(() => props.item.analyses || []);

function rewriteVersions(a: Analysis): RewriteVersion[] {
  const v = (a.data as { versions?: unknown } | undefined)?.versions;
  return Array.isArray(v) ? (v as RewriteVersion[]).filter((x) => x && typeof x.platform === 'string') : [];
}

function captionOf(v: RewriteVersion): string {
  return [v.title, v.body, v.tags.map((t) => `#${t}`).join(' ')].filter((x) => x && x.trim()).join('\n\n');
}

function md(text: string): string {
  return renderMarkdown(text);
}

function run(): void {
  emit('run', { template: template.value, extra: extra.value.trim(), platforms: template.value === 'rewrite' ? [...platforms.value] : [] });
}

function editPreset(p: TranscriptPreset): void {
  Object.assign(presetForm, { id: p.id, name: p.name, instruction: p.instruction });
}

function resetPresetForm(): void {
  Object.assign(presetForm, { id: '', name: '', instruction: '' });
}

function savePreset(): void {
  emit('save-preset', { ...(presetForm.id ? { id: presetForm.id } : {}), name: presetForm.name.trim(), instruction: presetForm.instruction.trim() });
  resetPresetForm();
}

async function copy(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    emit('copied');
  } catch { /* 剪贴板不可用时不打扰 */ }
}
</script>

<style scoped>
.tra { display: grid; gap: 10px; }
.tra-manage { display: inline-flex; align-items: center; gap: 4px; }
.tra-presets { padding: 10px 12px; border: 1px dashed var(--color-border); border-radius: var(--radius-5); display: grid; gap: 8px; }
.tra-preset-row { align-items: baseline; }
.tra-preset-ins { max-width: 420px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tra-platforms { display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; }
.tra-card { border: 1px solid var(--color-border); border-radius: var(--radius-5); padding: 10px 12px; display: grid; gap: 8px; background: var(--color-bg-card); }
.tra-extra { max-width: 260px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tra-warn { margin: 0; padding: 0; list-style: none; display: grid; gap: 4px; }
.tra-versions { display: grid; gap: 10px; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); }
.tra-version { border: 1px solid var(--color-border); border-radius: var(--radius-4); padding: 8px 10px; display: grid; gap: 6px; }
.tra-vtitle { overflow-wrap: anywhere; }
.tra-body { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; }
.tra-md { overflow-x: auto; line-height: 1.6; }
.tra-md :deep(table) { border-collapse: collapse; font-size: 12.5px; }
.tra-md :deep(th), .tra-md :deep(td) { border: 1px solid var(--color-border); padding: 4px 6px; vertical-align: top; }
.tra-md :deep(blockquote) { margin: 4px 0; padding-inline-start: 10px; border-inline-start: 3px solid var(--color-border); color: var(--color-text-secondary); }
.grow { flex: 1; }
</style>
