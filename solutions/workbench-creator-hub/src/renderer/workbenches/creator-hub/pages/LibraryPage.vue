<template>
  <section class="ch-page" data-test="ch-library">
    <Teleport defer to="#ch-page-actions">
      <button type="button" class="ch-btn sm" data-test="lib-upload-video" @click="upload('video')"><i class="ri-video-upload-line"></i>{{ $t('上传本地视频') }}</button>
      <button type="button" class="ch-btn sm" data-test="lib-upload-images" @click="upload('images')"><i class="ri-image-add-line"></i>{{ $t('上传图集') }}</button>
      <button type="button" class="ch-btn sm ghost" :disabled="loading" @click="load"><i :class="loading ? 'ri-loader-4-line spin' : 'ri-refresh-line'"></i>{{ $t('刷新') }}</button>
    </Teleport>

    <p v-if="error" class="ch-msg bad" role="alert">{{ error }}</p>

    <div class="ch-card chl-filters">
      <div class="ch-row">
        <div class="ch-seg wrap" :aria-label="$t('来源')" data-test="lib-sources">
          <button v-for="s in sourceTabs" :key="s.id" type="button" :class="{ on: filter.source === s.id }" :data-source="s.id" @click="filter.source = s.id">
            {{ s.label }}<small>{{ counts[s.id] || 0 }}</small>
          </button>
        </div>
        <div class="ch-seg" :aria-label="$t('类型')">
          <button v-for="k in kindTabs" :key="k.id" type="button" :class="{ on: filter.kind === k.id }" :data-kind="k.id" @click="filter.kind = k.id">{{ k.label }}</button>
        </div>
      </div>
      <div class="ch-row">
        <label class="chl-inline">
          <span>{{ $t('点赞 ≥') }}</span>
          <input v-model.number="filter.minLikes" type="number" min="0" step="100" class="ch-in chl-num" data-test="lib-min-likes" />
        </label>
        <label class="ch-check"><input v-model="filter.localOnly" type="checkbox" data-test="lib-local-only" />{{ $t('仅本地已就绪') }}</label>
        <label class="ch-check" :title="data?.transcriptsReady ? '' : $t('文案提取功能接入后可用')">
          <input v-model="filter.transcribedOnly" type="checkbox" :disabled="!data?.transcriptsReady" data-test="lib-transcribed-only" />{{ $t('仅已提文案') }}
        </label>
        <input v-model="filter.keyword" class="ch-in grow" :placeholder="$t('搜索标题、作者、平台')" data-test="lib-keyword" />
        <select v-model="filter.sort" class="ch-in chl-sort" :aria-label="$t('排序')">
          <option value="new">{{ $t('最新在前') }}</option>
          <option value="likes">{{ $t('点赞最多在前') }}</option>
        </select>
        <button v-if="filterActive" type="button" class="ch-btn xs ghost" @click="resetFilter">{{ $t('清除筛选') }}</button>
      </div>
      <p v-if="data && !data.collectReady" class="ch-muted">{{ $t('关键词采集的结果会在采集功能接入后自动汇入这里。') }}</p>
    </div>

    <nav class="ch-tabs" :aria-label="$t('视图')">
      <button type="button" :class="{ on: view === 'gallery' }" data-view="gallery" @click="view = 'gallery'"><i class="ri-gallery-view-2"></i> {{ $t('画廊') }}</button>
      <button type="button" :class="{ on: view === 'list' }" data-view="list" @click="view = 'list'"><i class="ri-list-unordered"></i> {{ $t('列表') }}</button>
      <span class="grow"></span>
      <small class="ch-muted chl-tip">{{ $t('共 {n} 条 · J / K 上下切换，回车预览', { n: filtered.length }) }}</small>
    </nav>

    <p v-if="!loading && !filtered.length" class="ch-empty" data-test="lib-empty">
      {{ items.length ? $t('没有符合条件的内容，换个筛选条件试试') : $t('库里还没有内容：读取本账号作品、建主页监控、粘贴链接下载，或上传本地文件后会出现在这里') }}
    </p>

    <!-- 画廊 -->
    <div v-if="view === 'gallery' && filtered.length" class="chl-grid" data-test="lib-gallery">
      <article
        v-for="(it, i) in visible"
        :key="it.id"
        class="chl-card"
        :class="{ focus: i === focusIdx }"
        :data-id="it.id"
        tabindex="0"
        @click="openPreview(i)"
        @keydown.enter.prevent="openPreview(i)"
      >
        <div class="chl-thumb">
          <img v-if="thumbOf(it).kind === 'img'" :src="thumbOf(it).src" alt="" loading="lazy" />
          <video v-else-if="thumbOf(it).kind === 'video'" :src="thumbOf(it).src" preload="metadata" muted playsinline></video>
          <span v-else class="chl-ph"><i :class="it.kind === 'images' ? 'ri-image-2-line' : it.kind === 'text' ? 'ri-file-text-line' : 'ri-film-line'"></i></span>
          <em v-if="it.kind === 'images' && it.images && it.images.length > 1" class="chl-count"><i class="ri-stack-line"></i>{{ it.images.length }}</em>
          <em v-if="isLocalReady(it)" class="chl-local" :title="$t('已在本机')"><i class="ri-hard-drive-2-fill"></i></em>
        </div>
        <div class="chl-meta">
          <p class="chl-title" :title="it.title">{{ it.title }}</p>
          <p class="chl-sub">
            <span v-if="it.platform" class="ch-chip">{{ platformName(it.platform) }}</span>
            <span class="ch-chip">{{ sourceLabel(it.source) }}</span>
            <span v-if="isTranscribed(it)" class="ch-chip sent">{{ $t('已提文案') }}</span>
          </p>
          <p class="chl-sub ch-muted">
            <span v-if="it.author" class="ellipsis">{{ it.author }}</span>
            <span v-if="typeof it.likes === 'number'"><i class="ri-heart-3-line"></i>{{ fmtNum(it.likes) }}</span>
            <span v-else-if="it.metric">{{ it.metric }}</span>
            <span class="grow"></span>
            <span>{{ fmtTime(it.at) }}</span>
          </p>
        </div>
      </article>
    </div>

    <!-- 紧凑列表 -->
    <div v-if="view === 'list' && filtered.length" class="ch-table-wrap" data-test="lib-list">
      <div v-if="selected.length" class="ch-row chl-batch">
        <span class="ch-muted">{{ $t('已选 {n} 条', { n: selected.length }) }}</span>
        <button type="button" class="ch-btn sm" :disabled="!selectedLocal.length" @click="batchTranscripts">{{ $t('带去提文案（{n}）', { n: selectedLocal.length }) }}</button>
        <button type="button" class="ch-btn sm ghost" @click="selected = []">{{ $t('取消选择') }}</button>
      </div>
      <table class="ch-table compact">
        <thead>
          <tr>
            <th><input type="checkbox" :checked="allVisibleSelected" :aria-label="$t('全选')" @change="toggleAll" /></th>
            <th>{{ $t('标题') }}</th><th>{{ $t('平台') }}</th><th>{{ $t('来源') }}</th><th>{{ $t('作者') }}</th><th>{{ $t('数据') }}</th><th>{{ $t('本地') }}</th><th>{{ $t('时间') }}</th><th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(it, i) in visible" :key="it.id" :class="{ 'chl-focus': i === focusIdx }" :data-id="it.id">
            <td><input v-model="selected" type="checkbox" :value="it.id" /></td>
            <td class="title"><a href="#" @click.prevent="openPreview(i)">{{ it.title }}</a></td>
            <td>{{ it.platform ? platformName(it.platform) : '—' }}</td>
            <td><span class="ch-chip">{{ sourceLabel(it.source) }}</span></td>
            <td class="ellipsis">{{ it.author || '—' }}</td>
            <td>{{ typeof it.likes === 'number' ? fmtNum(it.likes) : it.metric || '—' }}</td>
            <td>
              <i v-if="isLocalReady(it)" class="ri-checkbox-circle-fill chl-ok" :title="$t('已在本机')"></i>
              <span v-else class="ch-muted">—</span>
              <span v-if="isTranscribed(it)" class="ch-chip sent">{{ $t('文案') }}</span>
            </td>
            <td>{{ fmtTime(it.at) }}</td>
            <td class="ops">
              <button type="button" class="ch-btn xs" @click="openPreview(i)">{{ $t('预览') }}</button>
              <button v-if="isLocalReady(it)" type="button" class="ch-btn xs ghost" :title="$t('在文件夹中显示')" @click="reveal(it)"><i class="ri-folder-open-line"></i></button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="filtered.length > visible.length" class="ch-row chl-more">
      <button type="button" class="ch-btn sm" @click="shown += PAGE_SIZE">{{ $t('再显示 {n} 条（共 {m} 条）', { n: Math.min(PAGE_SIZE, filtered.length - visible.length), m: filtered.length }) }}</button>
    </div>

    <MediaPreview v-if="previewItem" :item="previewItem" :index="previewIdx" :total="filtered.length" @close="previewIdx = -1" @prev="move(-1)" @next="move(1)">
      <template #info>
        <div class="chl-info">
          <p class="chl-info-row">
            <span v-if="previewItem.platform" class="ch-chip">{{ platformName(previewItem.platform) }}</span>
            <span class="ch-chip">{{ sourceLabel(previewItem.source) }}</span>
            <span class="ch-chip">{{ kindLabel(previewItem.kind) }}</span>
            <span v-if="isTranscribed(previewItem)" class="ch-chip sent">{{ $t('已提文案') }}</span>
          </p>
          <p class="chl-info-title">{{ previewItem.title }}</p>
          <dl class="chl-dl">
            <template v-if="previewItem.author"><dt>{{ $t('作者') }}</dt><dd>{{ previewItem.author }}</dd></template>
            <template v-if="typeof previewItem.likes === 'number'"><dt>{{ $t('点赞') }}</dt><dd>{{ fmtNum(previewItem.likes) }}</dd></template>
            <template v-if="previewItem.metric"><dt>{{ $t('页面上的数字') }}</dt><dd>{{ previewItem.metric }}</dd></template>
            <template v-if="previewItem.publishedAt"><dt>{{ $t('发布时间') }}</dt><dd>{{ previewItem.publishedAt }}</dd></template>
            <dt>{{ $t('入库时间') }}</dt><dd>{{ fmtTime(previewItem.at) }}</dd>
            <template v-if="previewMedia.length"><dt>{{ $t('本机文件') }}</dt><dd class="chl-path" :title="previewMedia.join('\n')">{{ previewMedia.length > 1 ? $t('{n} 个文件', { n: previewMedia.length }) : previewMedia[0] }}</dd></template>
          </dl>
        </div>
      </template>
      <template #actions>
        <button type="button" class="ch-btn sm pri" :disabled="!previewMedia.length" :title="previewMedia.length ? '' : $t('先保存到本机')" data-test="lib-to-publish" @click="toPublish(previewItem)"><i class="ri-send-plane-line"></i>{{ $t('带去群发') }}</button>
        <button type="button" class="ch-btn sm" :disabled="!previewMedia.length && !previewItem.url" data-test="lib-to-transcripts" @click="toTranscripts(previewItem)"><i class="ri-file-text-line"></i>{{ $t('提文案') }}</button>
        <button type="button" class="ch-btn sm" :disabled="!previewMedia.length" data-test="lib-to-remix" @click="toRemix(previewItem)"><i class="ri-scissors-cut-line"></i>{{ $t('去二创') }}</button>
        <button v-if="previewMedia.length" type="button" class="ch-btn sm ghost" data-test="lib-reveal" @click="reveal(previewItem)"><i class="ri-folder-open-line"></i>{{ $t('在文件夹中显示') }}</button>
        <button v-if="!previewMedia.length && previewItem.source === 'own' && previewItem.url" type="button" class="ch-btn sm ghost" @click="toDownload(previewItem)"><i class="ri-download-2-line"></i>{{ $t('保存到本机') }}</button>
        <button v-if="previewItem.url" type="button" class="ch-btn sm ghost" @click="openOnPlatform(previewItem)"><i class="ri-external-link-line"></i>{{ $t('打开作品页') }}</button>
        <button v-if="previewItem.source === 'upload'" type="button" class="ch-btn sm ghost chl-danger" @click="removeUpload(previewItem)"><i class="ri-delete-bin-6-line"></i>{{ $t('移出库') }}</button>
      </template>
      <div v-if="previewItem.source === 'own'" class="chl-comments">
        <h4 class="ch-h4">{{ $t('这条作品下读到的评论') }}</h4>
        <p v-if="!comments.length" class="ch-muted">{{ $t('还没有读到这条作品的评论（到「评论监控」读取）') }}</p>
        <ul v-else class="ch-list">
          <li v-for="(c, ci) in comments" :key="ci"><strong>{{ c.author }}</strong><span class="grow">{{ c.text }}</span><small class="ch-muted">{{ c.time }}</small></li>
        </ul>
      </div>
      <p v-else-if="previewItem.source === 'monitor' || previewItem.source === 'collect'" class="ch-muted">{{ $t('别人的作品只看公开信息，不采集评论、不下载。') }}</p>
    </MediaPreview>
  </section>
</template>

<script setup lang="ts">
/**
 * 汇总预览库（C01–C06）：本账号作品、关键词采集、主页监控、下载、本地上传五个来源汇成一个库。
 *   - 画廊 / 紧凑列表；按平台视角、来源、视频 / 图集、点赞门槛、仅本地已就绪、仅已提文案、关键词组合筛选；
 *   - 沉浸式预览：同屏播放本地视频、翻阅图集，本账号作品显示读到的评论；
 *   - J / K 连续审阅（预览开着时切换上 / 下一条，关着时移动焦点，回车打开）；
 *   - 在文件夹中显示；一键带去群发 / 提文案 / 二创。
 * 同一作品页在多个来源里出现时，「全部」视图合并成一条（缺的本机文件 / 封面从别的来源补）。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import type { LibraryItem, LibrarySource } from '../../../../shared/creatorHub/types';
import type { LibraryListResult } from '../../../../main/services/creatorHub/library/dto';
import { useHub } from '../console/hubContext';
import { contextFor, openForUser } from '../pageIo';
import { errorMessage, fmtNum, fmtTime, hub as call, platformName } from '../shared';
import { DEFAULT_FILTER, filterItems, isLocalReady, isTypingTarget, localMedia, sourceCounts, step, type KindFilter, type LibraryFilter, type SourceFilter } from '../library/filter';
import { isVideoFile, mediaUrl } from '../library/media';
import MediaPreview from '../library/MediaPreview.vue';

const PAGE_SIZE = 60;

const hub = useHub();
const data = ref<LibraryListResult | null>(null);
const loading = ref(false);
const error = ref('');
const view = ref<'gallery' | 'list'>('gallery');
const filter = reactive<LibraryFilter>({ ...DEFAULT_FILTER });
const shown = ref(PAGE_SIZE);
const focusIdx = ref(-1);
const previewIdx = ref(-1);
const selected = ref<string[]>([]);
const comments = ref<Array<{ author: string; text: string; time: string }>>([]);

const items = computed<LibraryItem[]>(() => data.value?.items || []);
const transcribed = computed(() => new Set(data.value?.transcribed || []));
const filtered = computed(() => filterItems(items.value, { ...filter, scope: hub.platform.value }, transcribed.value, platformName));
const visible = computed(() => filtered.value.slice(0, shown.value));
const counts = computed(() => sourceCounts(items.value, hub.platform.value));
const filterActive = computed(() => filter.source !== 'all' || filter.kind !== 'all' || filter.minLikes > 0 || filter.localOnly || filter.transcribedOnly || !!filter.keyword.trim() || filter.sort !== 'new');
const previewItem = computed(() => (previewIdx.value >= 0 ? filtered.value[previewIdx.value] || null : null));
const previewMedia = computed(() => (previewItem.value ? localMedia(previewItem.value) : []));
const selectedItems = computed(() => filtered.value.filter((x) => selected.value.includes(x.id)));
const selectedLocal = computed(() => selectedItems.value.filter((x) => isLocalReady(x)));
const allVisibleSelected = computed(() => visible.value.length > 0 && visible.value.every((x) => selected.value.includes(x.id)));

const sourceTabs = computed<Array<{ id: SourceFilter; label: string }>>(() => [
  { id: 'all', label: i18nT('全部') },
  { id: 'own', label: i18nT('本账号作品') },
  { id: 'collect', label: i18nT('关键词采集') },
  { id: 'monitor', label: i18nT('主页监控') },
  { id: 'download', label: i18nT('下载') },
  { id: 'upload', label: i18nT('本地上传') },
]);
const kindTabs = computed<Array<{ id: KindFilter; label: string }>>(() => [
  { id: 'all', label: i18nT('全部类型') },
  { id: 'video', label: i18nT('视频') },
  { id: 'images', label: i18nT('图集') },
  { id: 'text', label: i18nT('图文') },
]);

function sourceLabel(s: LibrarySource): string {
  switch (s) {
    case 'own': return i18nT('本账号作品');
    case 'collect': return i18nT('关键词采集');
    case 'monitor': return i18nT('主页监控');
    case 'download': return i18nT('下载');
    default: return i18nT('本地上传');
  }
}
function kindLabel(k: LibraryItem['kind']): string {
  return k === 'images' ? i18nT('图集') : k === 'text' ? i18nT('图文') : i18nT('视频');
}

function isTranscribed(it: LibraryItem): boolean {
  return transcribed.value.has(it.id);
}

function thumbOf(it: LibraryItem): { kind: 'img' | 'video' | 'none'; src: string } {
  if (it.cover) return { kind: 'img', src: mediaUrl(it.cover) };
  if (it.images?.length) return { kind: 'img', src: mediaUrl(it.images[0]) };
  if (it.localPath && isVideoFile(it.localPath)) return { kind: 'video', src: `${mediaUrl(it.localPath)}#t=0.5` };
  if (it.localPath) return { kind: 'img', src: mediaUrl(it.localPath) };
  return { kind: 'none', src: '' };
}

function resetFilter(): void {
  Object.assign(filter, { ...DEFAULT_FILTER });
}

watch(() => [filter.source, filter.kind, filter.minLikes, filter.localOnly, filter.transcribedOnly, filter.keyword, filter.sort, hub.platform.value], () => {
  shown.value = PAGE_SIZE;
  focusIdx.value = -1;
  previewIdx.value = -1;
});

let firstLoad = true;
async function load(): Promise<void> {
  loading.value = true;
  try {
    data.value = await call<LibraryListResult>('library.list', {});
    error.value = '';
    // 跨页带入：别的页面带着 item 跳来就直接打开那一条（只在进页面时一次）
    const want = firstLoad ? hub.query.value.item : '';
    firstLoad = false;
    if (want) {
      const i = filtered.value.findIndex((x) => x.id === want);
      if (i >= 0) openPreview(i);
    }
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    loading.value = false;
  }
}

async function upload(kind: 'video' | 'images'): Promise<void> {
  try {
    const r = await call<{ added: number; skipped?: number }>('library.upload', { kind });
    if (!r.added && !r.skipped) return;
    hub.toast(r.added ? 'success' : 'info', r.added ? i18nT('已加入 {n} 条本地素材（文件留在原处）', { n: r.added }) : i18nT('这些文件已经在库里了'));
    await load();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

async function reveal(it: LibraryItem): Promise<void> {
  try {
    await call('library.reveal', { id: it.id, path: localMedia(it)[0] || '' });
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

async function removeUpload(it: LibraryItem): Promise<void> {
  if (!(await hub.confirm(i18nT('把「{p0}」移出库？只移除记录，文件留在原处。', { p0: it.title })))) return;
  try {
    await call('library.removeUpload', { id: it.id });
    previewIdx.value = -1;
    await load();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

function toPublish(it: LibraryItem): void {
  const media = localMedia(it);
  if (!media.length) return;
  previewIdx.value = -1;
  hub.go('publish', { media: media.join('\n'), title: it.title, caption: it.title, item: it.id });
}
function toTranscripts(it: LibraryItem): void {
  previewIdx.value = -1;
  hub.go('transcripts', { item: it.id, media: localMedia(it).join('\n'), ...(it.url ? { url: it.url } : {}) });
}
function toRemix(it: LibraryItem): void {
  const media = localMedia(it);
  if (!media.length) return;
  previewIdx.value = -1;
  hub.go('remix', { item: it.id, media: media.join('\n') });
}
function toDownload(it: LibraryItem): void {
  previewIdx.value = -1;
  hub.go('downloads', { url: it.url, ...(it.platform ? { platform: it.platform } : {}) });
}
function batchTranscripts(): void {
  const list = selectedLocal.value;
  if (!list.length) return;
  hub.go('transcripts', { media: list.flatMap((x) => localMedia(x)).join('\n'), ...(list.length === 1 ? { item: list[0].id } : {}) });
}
async function openOnPlatform(it: LibraryItem): Promise<void> {
  if (!it.url) return;
  const def = it.platform ? hub.boot.value?.platforms.find((p) => p.id === it.platform) : undefined;
  try {
    // 用单独的「查看」标签打开，不占用读本账号数据的那个标签；YouTube 本人作品走外部 Chrome（Google 封内嵌登录）
    await openForUser(def?.browser === 'external' && it.source === 'own' ? 'external' : 'embedded', it.platform || 'web', it.url, contextFor(it.platform || 'web', 'watch'));
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

function toggleAll(): void {
  if (allVisibleSelected.value) selected.value = selected.value.filter((id) => !visible.value.some((x) => x.id === id));
  else selected.value = [...new Set([...selected.value, ...visible.value.map((x) => x.id)])];
}

function openPreview(i: number): void {
  focusIdx.value = i;
  previewIdx.value = i;
}

/** J / K：预览开着时切换预览的那一条；关着时移动焦点 */
function move(delta: number): void {
  const len = filtered.value.length;
  if (previewIdx.value >= 0) {
    previewIdx.value = step(previewIdx.value, delta, len);
    focusIdx.value = previewIdx.value;
  } else {
    focusIdx.value = step(focusIdx.value, delta, len);
  }
  if (focusIdx.value >= shown.value) shown.value = focusIdx.value + 1;
  void nextTick(() => {
    const id = filtered.value[focusIdx.value]?.id;
    if (id && previewIdx.value < 0) document.querySelector(`[data-test="ch-library"] [data-id="${CSS.escape(id)}"]`)?.scrollIntoView({ block: 'nearest' });
  });
}

function onKey(e: KeyboardEvent): void {
  if (isTypingTarget(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (k === 'j') {
    e.preventDefault();
    move(1);
  } else if (k === 'k') {
    e.preventDefault();
    move(-1);
  } else if (e.key === 'Enter' && previewIdx.value < 0 && focusIdx.value >= 0 && !(e.target as HTMLElement | null)?.closest?.('button,a,[tabindex]')) {
    e.preventDefault();
    openPreview(focusIdx.value);
  }
}

watch(previewItem, async (it) => {
  comments.value = [];
  if (!it || it.source !== 'own') return;
  try {
    const r = await call<{ items: Array<{ author: string; text: string; time: string }> }>('library.comments', { id: it.id });
    if (previewItem.value?.id === it.id) comments.value = r.items || [];
  } catch { /* 评论只是参考 */ }
});

let offDl: (() => void) | null = null;
let reloadTimer: ReturnType<typeof setTimeout> | null = null;
onMounted(() => {
  void load();
  window.addEventListener('keydown', onKey);
  // 链接下载存好文件后，库里跟着刷新（防抖）
  offDl = hub.on('library.dl.progress', () => {
    if (reloadTimer) clearTimeout(reloadTimer);
    reloadTimer = setTimeout(() => { reloadTimer = null; void load(); }, 3000);
  });
});
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey);
  offDl?.();
  if (reloadTimer) clearTimeout(reloadTimer);
});
</script>

<style scoped>
.chl-filters { gap: 8px; }
.chl-inline { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; color: var(--color-text-secondary); }
.chl-num { width: 96px; }
.chl-sort { width: auto; }
.chl-tip { align-self: center; padding-inline-end: 4px; }
.chl-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 200px), 1fr)); gap: 12px; }
.chl-card { border: 1px solid var(--color-border); border-radius: var(--radius-5); background: var(--color-bg-card); overflow: hidden; cursor: pointer; display: grid; grid-template-rows: auto 1fr; outline: none; transition: box-shadow .12s, border-color .12s; }
.chl-card:hover { border-color: color-mix(in srgb, var(--color-brand) 45%, var(--color-border)); }
.chl-card.focus, .chl-card:focus-visible { border-color: var(--color-brand); box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-brand) 25%, transparent); }
.chl-thumb { position: relative; aspect-ratio: 3 / 4; background: var(--color-bg-hover); display: flex; align-items: center; justify-content: center; overflow: hidden; }
.chl-thumb img, .chl-thumb video { width: 100%; height: 100%; object-fit: cover; display: block; pointer-events: none; }
.chl-ph { font-size: 34px; color: var(--color-text-secondary); opacity: .5; }
.chl-count, .chl-local { position: absolute; top: 6px; font-style: normal; font-size: 11px; padding: 1px 6px; border-radius: var(--radius-pill); background: rgba(15, 23, 42, .65); color: #fff; display: inline-flex; gap: 3px; align-items: center; }
.chl-count { inset-inline-end: 6px; }
.chl-local { inset-inline-start: 6px; color: #86efac; }
.chl-meta { padding: 8px 10px; display: grid; gap: 5px; min-width: 0; }
.chl-title { margin: 0; font-size: 13px; line-height: 1.45; display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.chl-sub { margin: 0; display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; font-size: 11.5px; min-width: 0; }
.chl-sub i { margin-inline-end: 2px; }
.chl-batch { padding: 6px 0; }
.chl-focus td { background: color-mix(in srgb, var(--color-brand) 7%, transparent); }
.chl-ok { color: var(--color-success); }
.chl-more { justify-content: center; }
.chl-info { display: grid; gap: 8px; }
.chl-info-row { margin: 0; display: flex; flex-wrap: wrap; gap: 4px; }
.chl-info-title { margin: 0; font-size: 14px; font-weight: 600; line-height: 1.5; }
.chl-dl { margin: 0; display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 4px 10px; font-size: 12.5px; }
.chl-dl dt { color: var(--color-text-secondary); }
.chl-dl dd { margin: 0; overflow-wrap: anywhere; }
.chl-path { font-family: var(--font-mono, monospace); font-size: 11.5px; }
.chl-comments { display: grid; gap: 6px; }
.chl-danger { color: var(--color-danger); }
</style>
