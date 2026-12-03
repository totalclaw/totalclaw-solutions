<template>
  <div class="clr" data-test="collect-results">
    <div class="ch-row clr-toolbar">
      <select v-model="platform" class="ch-in clr-narrow" :aria-label="$t('平台')">
        <option value="">{{ $t('全部平台') }}</option>
        <option v-for="p in job.platforms" :key="p" :value="p">{{ platformName(p) }}</option>
      </select>
      <select v-model="keyword" class="ch-in clr-narrow" :aria-label="$t('关键词')">
        <option value="">{{ $t('全部关键词') }}</option>
        <option v-for="k in job.keywords" :key="k" :value="k">{{ k }}</option>
      </select>
      <input v-model="q" class="ch-in clr-search" :placeholder="$t('多个词用空格分开，全部命中；-词 表示排除')" data-test="collect-results-q" />
      <span class="grow"></span>
      <span class="ch-muted">{{ $t('显示 {n} / 共 {m} 条', { n: items.length, m: total }) }}</span>
      <button type="button" class="ch-btn sm ghost" :disabled="loading" @click="load"><i :class="loading ? 'ri-loader-4-line spin' : 'ri-refresh-line'"></i></button>
    </div>

    <div v-if="skippedText" class="ch-muted clr-skip">{{ skippedText }}</div>

    <div v-if="selected.length" class="clr-batch">
      <strong>{{ $t('已选 {n} 条', { n: selected.length }) }}</strong>
      <button type="button" class="ch-btn sm danger" data-test="collect-results-delete" @click="removeSelected"><i class="ri-delete-bin-line"></i>{{ $t('删掉这些') }}</button>
      <button type="button" class="ch-btn sm ghost" @click="selected = []">{{ $t('取消选择') }}</button>
    </div>

    <div v-if="!items.length" class="ch-empty">{{ loading ? $t('加载中…') : total ? $t('没有符合筛选的结果') : $t('还没有结果：先在上一步开始采集') }}</div>
    <div v-else class="ch-table-wrap">
      <table class="ch-table compact">
        <thead>
          <tr>
            <th><input type="checkbox" :checked="allSelected" :aria-label="$t('全选')" @change="toggleAll" /></th>
            <th>{{ $t('平台') }}</th>
            <th>{{ $t('关键词') }}</th>
            <th>{{ $t('标题') }}</th>
            <th>{{ $t('作者') }}</th>
            <th>{{ $t('点赞') }}</th>
            <th>{{ $t('评论') }}</th>
            <th>{{ $t('播放') }}</th>
            <th>{{ $t('发布时间') }}</th>
            <th>{{ $t('类型') }}</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <template v-for="it in items" :key="it.id">
            <tr :data-item="it.id">
              <td><input v-model="selected" type="checkbox" :value="it.id" /></td>
              <td><span class="ch-chip">{{ platformName(it.platform) }}</span></td>
              <td class="clr-kw">{{ it.keyword }}</td>
              <td class="clr-title"><a href="#" class="ellipsis" :title="it.title" @click.prevent="open = open === it.id ? '' : it.id">{{ it.title }}</a></td>
              <td>{{ it.author || '—' }}<small v-if="it.authorId" class="ch-muted"> {{ it.authorId }}</small></td>
              <td>{{ numText(it.likes, it.raw.likes) }}</td>
              <td>{{ numText(it.comments, it.raw.comments) }}</td>
              <td>{{ numText(it.plays, it.raw.plays) }}</td>
              <td>{{ it.publishedAt || '—' }}</td>
              <td>{{ kindLabel(it.kind) }}</td>
              <td><button v-if="it.url" type="button" class="ch-btn xs ghost" :title="$t('在内置浏览器打开原页面')" :data-test="`collect-open-${it.id}`" @click="openOriginal(it)"><i class="ri-external-link-line"></i></button></td>
            </tr>
            <tr v-if="open === it.id" class="clr-detail" data-test="collect-detail">
              <td colspan="11">
                <dl>
                  <dt>{{ $t('标题') }}</dt><dd>{{ it.title }}</dd>
                  <dt>{{ $t('作者') }}</dt><dd>{{ it.author || '—' }} <span v-if="it.authorId" class="ch-muted">{{ it.authorId }}</span></dd>
                  <dt v-if="it.url">{{ $t('链接') }}</dt><dd v-if="it.url"><code>{{ it.url }}</code></dd>
                  <dt>{{ $t('页面原文数字') }}</dt>
                  <dd>{{ $t('点赞 {a} · 评论 {b} · 播放 {c}', { a: it.raw.likes || '—', b: it.raw.comments || '—', c: it.raw.plays || '—' }) }}</dd>
                  <dt>{{ $t('采集') }}</dt><dd>{{ $t('第 {n} 屏 · {p0}', { n: it.screen, p0: fmtTime(it.at) }) }}</dd>
                  <dt v-if="it.unverified.length">{{ $t('未核实') }}</dt><dd v-if="it.unverified.length">{{ it.unverified.map(unverifiedLabel).join($t('、')) }}</dd>
                </dl>
                <p class="ch-muted">{{ $t('只记页面上看得到的内容，不下载别人的作品；要细看请点右侧按钮在内置浏览器里打开原页面。') }}</p>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import { useHub } from '../console/hubContext';
import { errorMessage, fmtNum, fmtTime, hub as call, platformName } from '../shared';
import { openForUser } from '../pageIo';
import { COLLECT_CONTEXT, kindLabel, skipLabel, unverifiedLabel, type CollectItem, type CollectJob } from './labels';

const props = defineProps<{ job: CollectJob }>();
const emit = defineEmits<{ (e: 'changed'): void }>();
const hub = useHub();

const platform = ref('');
const keyword = ref('');
const q = ref('');
const items = ref<CollectItem[]>([]);
const total = ref(0);
const loading = ref(false);
const open = ref('');
const selected = ref<string[]>([]);

async function load(): Promise<void> {
  loading.value = true;
  try {
    const r = await call<{ items: CollectItem[]; total: number }>('collect.items', { id: props.job.id, platform: platform.value, keyword: keyword.value, q: q.value.trim() });
    items.value = r.items.slice().sort((a, b) => b.at - a.at);
    total.value = r.total;
    selected.value = selected.value.filter((id) => r.items.some((x) => x.id === id));
  } catch (e) {
    hub.toast('error', errorMessage(e));
  } finally {
    loading.value = false;
  }
}
onMounted(load);
let timer: ReturnType<typeof setTimeout> | null = null;
watch([platform, keyword, q, () => props.job.id, () => props.job.items], () => {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => { void load(); }, 250);
});

const skippedText = computed(() => {
  const s = Object.entries(props.job.skipped || {}).filter(([, n]) => n > 0);
  if (!s.length) return '';
  return i18nT('按筛选略过：{p0}', { p0: s.map(([k, n]) => `${skipLabel(k)} ${n}`).join(' · ') });
});

const allSelected = computed(() => items.value.length > 0 && items.value.every((r) => selected.value.includes(r.id)));
function toggleAll(): void {
  selected.value = allSelected.value ? [] : items.value.map((r) => r.id);
}

function numText(v: number | null | undefined, raw?: string): string {
  if (v === null) return i18nT('未核实');
  if (typeof v === 'number') return raw || fmtNum(v);
  return '—';
}

async function removeSelected(): Promise<void> {
  if (!(await hub.confirm(i18nT('从结果里删掉 {n} 条？', { n: selected.value.length }), { danger: true }))) return;
  try {
    const r = await call<{ removed: number }>('collect.items.remove', { id: props.job.id, ids: selected.value });
    hub.toast('success', i18nT('已删除 {n} 条', { n: r.removed }));
    selected.value = [];
    emit('changed');
    await load();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

async function openOriginal(it: CollectItem): Promise<void> {
  const def = hub.boot.value?.platforms.find((p) => p.id === it.platform);
  if (!def || !it.url) return;
  try {
    await openForUser(def.monitorBrowser, it.platform, it.url, COLLECT_CONTEXT);
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

defineExpose({ selected, reload: load });
</script>

<style scoped>
.clr { display: flex; flex-direction: column; gap: 10px; }
.clr-narrow { width: auto; min-width: 120px; max-width: 220px; }
.clr-search { width: 280px; }
.clr-skip { font-size: 12.5px; }
.clr-batch { position: sticky; top: 0; z-index: 3; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 8px 12px; border: 1px solid color-mix(in srgb, var(--color-brand) 40%, var(--color-border)); border-radius: var(--radius-4); background: color-mix(in srgb, var(--color-brand) 6%, var(--color-bg-card)); }
.clr-kw { max-width: 140px; }
.clr-title { max-width: 360px; }
.clr-title a { color: inherit; text-decoration: none; }
.clr-title a:hover { color: var(--color-brand); }
.clr-detail dl { display: grid; grid-template-columns: max-content 1fr; gap: 4px 12px; margin: 0; font-size: 12.5px; }
.clr-detail dt { color: var(--color-text-secondary); }
.clr-detail dd { margin: 0; word-break: break-all; }
.ch-btn.danger { color: var(--color-danger); }
</style>
