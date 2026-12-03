<template>
  <div class="trp" data-test="tr-picker">
    <div class="ch-seg wrap" :aria-label="$t('素材来源')">
      <button v-for="tb in tabs" :key="tb.id" type="button" :class="{ on: tab === tb.id }" :data-tab="tb.id" @click="tab = tb.id">
        <i :class="tb.icon"></i> {{ tb.label }}<small v-if="tb.count !== undefined">{{ tb.count }}</small>
      </button>
    </div>
    <p class="ch-muted trp-rule">{{ $t('只收你本人的作品与本机文件；关键词采集 / 主页监控来的别人的作品不在这里。') }}</p>

    <!-- 本地文件 -->
    <div v-if="tab === 'local'" class="trp-pane">
      <div class="ch-drop trp-drop">
        <i class="ri-folder-open-line"></i>
        <p>{{ $t('视频 MP4 / MOV、音频 MP3 / M4A / WAV、图片 JPG / PNG，可多选') }}</p>
        <button type="button" class="ch-btn pri" :disabled="picking" data-test="tr-pick-files" @click="pickFiles">
          <i :class="picking ? 'ri-loader-4-line spin' : 'ri-file-add-line'"></i>{{ $t('选择本地文件') }}
        </button>
      </div>
    </div>

    <!-- 下载记录 -->
    <div v-else-if="tab === 'downloads'" class="trp-pane">
      <p v-if="!downloadsInScope.length" class="ch-empty">{{ loadingSources ? $t('加载中…') : $t('还没有下载完成的作品（在「下载管理」里粘贴你本人作品的链接下载）') }}</p>
      <div v-else class="ch-table-wrap trp-list">
        <table class="ch-table compact">
          <tbody>
            <tr v-for="d in downloadsInScope" :key="d.id || d.path">
              <td class="trp-title" :title="d.path">{{ d.title || baseName(d.path) }}</td>
              <td><span v-if="d.platform" class="ch-chip">{{ platformName(d.platform) }}</span></td>
              <td><span v-if="d.done" class="ch-chip sent">{{ $t('已提过') }}</span></td>
              <td class="trp-act">
                <button type="button" class="ch-btn xs" :disabled="has(`dl:${d.id}`)" @click="add({ key: `dl:${d.id}`, label: d.title || baseName(d.path), kind: d.kind || 'video', platform: d.platform, src: { downloadId: d.id, title: d.title } })">
                  {{ has(`dl:${d.id}`) ? $t('已加入') : $t('加入') }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 汇总库 -->
    <div v-else-if="tab === 'library'" class="trp-pane">
      <p v-if="!libraryReady" class="ch-note">{{ $t('汇总预览库还没就绪：可以先用本地文件或下载记录。') }}</p>
      <p v-else-if="!libraryInScope.length" class="ch-empty">{{ $t('汇总库里还没有你本人的、已在本机的作品') }}</p>
      <div v-else class="ch-table-wrap trp-list">
        <table class="ch-table compact">
          <tbody>
            <tr v-for="li in libraryInScope" :key="li.id">
              <td class="trp-title" :title="li.title">{{ li.title || li.id }}</td>
              <td><span v-if="li.platform" class="ch-chip">{{ platformName(li.platform) }}</span> <span class="ch-chip">{{ kindLabel(li.kind) }}</span></td>
              <td><span v-if="li.done" class="ch-chip sent">{{ $t('已提过') }}</span></td>
              <td class="trp-act">
                <button type="button" class="ch-btn xs" :disabled="has(`li:${li.id}`)" @click="add({ key: `li:${li.id}`, label: li.title || li.id, kind: li.kind, platform: li.platform, src: { itemId: li.id, title: li.title } })">
                  {{ has(`li:${li.id}`) ? $t('已加入') : $t('加入') }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 本账号文字动态 -->
    <div v-else-if="tab === 'works'" class="trp-pane">
      <p v-if="!textWorks.length" class="ch-empty">{{ $t('还没有读到本账号的文字动态（X / Facebook）：先在「本账号作品」里读一次') }}</p>
      <div v-else class="ch-table-wrap trp-list">
        <table class="ch-table compact">
          <tbody>
            <tr v-for="w in textWorks" :key="`${w.platform}:${w.id}`">
              <td class="trp-title" :title="w.title">{{ w.title }}</td>
              <td><span class="ch-chip">{{ platformName(w.platform) }}</span></td>
              <td class="trp-act">
                <button type="button" class="ch-btn xs" :disabled="has(`wk:${w.platform}:${w.id}`)" @click="add({ key: `wk:${w.platform}:${w.id}`, label: w.title, kind: 'text', platform: w.platform, src: { workId: w.id, platform: w.platform } })">
                  {{ has(`wk:${w.platform}:${w.id}`) ? $t('已加入') : $t('加入') }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 粘贴文字 -->
    <div v-else class="trp-pane ch-form">
      <label class="ch-field">
        <span>{{ $t('标题（可不填）') }}</span>
        <input v-model="pasteTitle" class="ch-in" maxlength="200" />
      </label>
      <label class="ch-field">
        <span>{{ $t('文字（你自己的口播稿 / 文案，最多 2 万字）') }}</span>
        <textarea v-model="pasteText" class="ch-in" rows="6" maxlength="20000" data-test="tr-paste"></textarea>
      </label>
      <div><button type="button" class="ch-btn" :disabled="!pasteText.trim()" @click="addPaste"><i class="ri-add-line"></i>{{ $t('加入') }}</button></div>
    </div>

    <p v-if="error" class="ch-msg bad" role="alert">{{ error }}</p>

    <!-- 已选 -->
    <div class="trp-picked" data-test="tr-picked">
      <div class="ch-row">
        <strong>{{ $t('待提取 {n} 条', { n: modelValue.length }) }}</strong>
        <span class="grow"></span>
        <button v-if="modelValue.length" type="button" class="ch-btn xs ghost" @click="emit('update:modelValue', [])">{{ $t('清空') }}</button>
      </div>
      <p v-if="!modelValue.length" class="ch-muted">{{ $t('从上面选素材，可以一次选多条（最多 50 条）') }}</p>
      <ul v-else class="trp-chips">
        <li v-for="s in modelValue" :key="s.key" class="ch-chip">
          <i :class="kindIcon(s.kind)"></i>
          <span class="trp-chip-label" :title="s.label">{{ s.label }}</span>
          <button type="button" class="trp-x" :aria-label="$t('移除')" @click="removeOne(s.key)"><i class="ri-close-line"></i></button>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * 文案提取 · 第 1 步选素材：本地文件 / 本工作台下载记录 / 汇总库（你本人的）/ 本账号文字动态 / 粘贴文字。
 * 选中的放进 v-model（页面持有）；同一素材不重复加。
 */
import { computed, onMounted, ref } from 'vue';
import { t as i18nT } from '../../../i18n';
import type { CreatorHubBoot } from '../../../../shared/creatorHub/types';
import { inScope, type PlatformScope } from '../console/hubContext';
import { baseName } from '../library/media';
import { errorMessage, platformName } from '../shared';
import { trApi, type DownloadSource, type LibrarySourceRow, type PickedSource } from './api';

const props = defineProps<{ modelValue: PickedSource[]; boot: CreatorHubBoot | null; scope: PlatformScope }>();
const emit = defineEmits<{ (e: 'update:modelValue', v: PickedSource[]): void }>();

type Tab = 'local' | 'downloads' | 'library' | 'works' | 'paste';
const tab = ref<Tab>('local');
const picking = ref(false);
const loadingSources = ref(false);
const error = ref('');
const downloads = ref<DownloadSource[]>([]);
const library = ref<LibrarySourceRow[]>([]);
const libraryReady = ref(false);
const pasteTitle = ref('');
const pasteText = ref('');

const downloadsInScope = computed(() => downloads.value.filter((d) => inScope(props.scope, d.platform)));
const libraryInScope = computed(() => library.value.filter((x) => inScope(props.scope, x.platform)));
const textWorks = computed(() => {
  const b = props.boot;
  if (!b) return [];
  return (['twitter', 'facebook'] as const)
    .filter((p) => inScope(props.scope, p))
    .flatMap((p) => b.works?.[p]?.items || [])
    .filter((w) => typeof w.title === 'string' && w.title.trim().length >= 4)
    .slice(0, 200);
});

const tabs = computed(() => [
  { id: 'local' as Tab, icon: 'ri-hard-drive-2-line', label: i18nT('本地文件') },
  { id: 'downloads' as Tab, icon: 'ri-download-2-line', label: i18nT('下载记录'), count: downloadsInScope.value.length },
  { id: 'library' as Tab, icon: 'ri-stack-line', label: i18nT('汇总库（本人）'), count: libraryInScope.value.length },
  { id: 'works' as Tab, icon: 'ri-chat-quote-line', label: i18nT('本账号文字动态'), count: textWorks.value.length },
  { id: 'paste' as Tab, icon: 'ri-clipboard-line', label: i18nT('粘贴文字') },
]);

function kindLabel(k: string): string {
  if (k === 'images' || k === 'image') return i18nT('图集');
  if (k === 'text') return i18nT('文字');
  if (k === 'audio') return i18nT('音频');
  return i18nT('视频');
}

function kindIcon(k: string): string {
  if (k === 'images' || k === 'image') return 'ri-image-2-line';
  if (k === 'text') return 'ri-file-text-line';
  if (k === 'audio') return 'ri-music-2-line';
  return 'ri-film-line';
}

function has(key: string): boolean {
  return props.modelValue.some((x) => x.key === key);
}

function add(s: PickedSource): void {
  if (has(s.key)) return;
  if (props.modelValue.length >= 50) {
    error.value = i18nT('一次最多 50 条');
    return;
  }
  error.value = '';
  emit('update:modelValue', [...props.modelValue, s]);
}

function removeOne(key: string): void {
  emit('update:modelValue', props.modelValue.filter((x) => x.key !== key));
}

async function pickFiles(): Promise<void> {
  picking.value = true;
  error.value = '';
  try {
    const r = await trApi.pick();
    const next = [...props.modelValue];
    for (const f of r.files) {
      const key = `f:${f.path}`;
      if (next.some((x) => x.key === key) || next.length >= 50) continue;
      next.push({ key, label: f.name, kind: f.kind, src: { mediaPath: f.path } });
    }
    emit('update:modelValue', next);
    if (r.skipped) error.value = i18nT('{n} 个文件不支持或读不到，已跳过', { n: r.skipped });
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    picking.value = false;
  }
}

function addPaste(): void {
  const text = pasteText.value.trim();
  if (!text) return;
  const key = `t:${Date.now()}`;
  add({ key, label: pasteTitle.value.trim() || text.slice(0, 30), kind: 'text', src: { text, title: pasteTitle.value.trim() } });
  pasteText.value = '';
  pasteTitle.value = '';
}

async function loadSources(): Promise<void> {
  loadingSources.value = true;
  try {
    const r = await trApi.sources();
    downloads.value = r.downloads;
    library.value = r.library;
    libraryReady.value = r.libraryReady;
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    loadingSources.value = false;
  }
}

onMounted(() => { void loadSources(); });
defineExpose({ reload: loadSources });
</script>

<style scoped>
.trp { display: grid; gap: 10px; }
.trp-rule { margin: 0; font-size: 12px; }
.trp-pane { display: grid; gap: 8px; }
.trp-drop { display: grid; justify-items: center; gap: 8px; padding: 18px; text-align: center; }
.trp-drop i { font-size: 26px; color: var(--color-text-secondary); }
.trp-drop p { margin: 0; }
.trp-list { max-height: 260px; overflow-y: auto; }
.trp-title { max-width: 420px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.trp-act { text-align: end; white-space: nowrap; }
.trp-picked { display: grid; gap: 6px; padding-top: 8px; border-top: 1px dashed var(--color-border); }
.trp-chips { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px; }
.trp-chips .ch-chip { display: inline-flex; align-items: center; gap: 4px; max-width: 280px; }
.trp-chip-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.trp-x { border: 0; background: none; padding: 0; cursor: pointer; color: var(--color-text-secondary); display: inline-flex; }
.trp-x:hover { color: var(--color-danger); }
.grow { flex: 1; }
</style>
