<template>
  <div class="chr" :data-test="`monx-records-${kind}`">
    <div class="ch-row chr-toolbar">
      <select v-model="monitorId" class="ch-in chr-narrow" :aria-label="$t('监控')">
        <option value="">{{ $t('全部监控') }}</option>
        <option v-for="m in monitors" :key="m.id" :value="m.id">{{ platformName(m.platform) }} · {{ m.query.slice(0, 40) }}</option>
      </select>
      <input v-model="q" class="ch-in chr-search" :placeholder="$t('多个词用空格分开，全部命中；-词 表示排除')" data-test="monx-records-q" />
      <label class="ch-check"><input v-model="onlyNew" type="checkbox" />{{ $t('只看新作品') }}</label>
      <span class="grow"></span>
      <span class="ch-muted">{{ $t('{n} 条', { n: total }) }}</span>
      <button type="button" class="ch-btn sm" :disabled="!total || exporting" data-test="monx-export" @click="exportXlsx"><i :class="exporting ? 'ri-loader-4-line spin' : 'ri-file-excel-2-line'"></i>{{ selected.length ? $t('导出所选') : $t('导出 Excel') }}</button>
      <button type="button" class="ch-btn sm ghost" :disabled="loading" @click="load"><i :class="loading ? 'ri-loader-4-line spin' : 'ri-refresh-line'"></i></button>
    </div>
    <p class="ch-note">
      <i class="ri-information-line"></i>
      <span>{{ $t('这里只记标题、作者、页面上看得到的数字和链接，不下载别人的作品。「带去发布」只对你本人账号的作品开放。') }}</span>
    </p>

    <div v-if="selected.length" class="chr-batch">
      <strong>{{ $t('已选 {n} 条', { n: selected.length }) }}</strong>
      <button type="button" class="ch-btn sm danger" data-test="monx-records-delete" @click="removeSelected"><i class="ri-delete-bin-line"></i>{{ $t('删除记录') }}</button>
      <button type="button" class="ch-btn sm ghost" @click="selected = []">{{ $t('取消选择') }}</button>
    </div>

    <div v-if="!items.length" class="ch-empty">{{ loading ? $t('加载中…') : $t('还没有作品记录：监控跑过之后，符合条件的作品会记在这里') }}</div>
    <div v-else class="ch-table-wrap">
      <table class="ch-table compact">
        <thead>
          <tr>
            <th><input type="checkbox" :checked="allSelected" :aria-label="$t('全选')" @change="toggleAll" /></th>
            <th>{{ $t('平台') }}</th>
            <th>{{ $t('标题') }}</th>
            <th>{{ $t('作者') }}</th>
            <th>{{ $t('点赞') }}</th>
            <th>{{ $t('评论') }}</th>
            <th>{{ $t('发布时间') }}</th>
            <th>{{ $t('类型') }}</th>
            <th>{{ $t('发现时间') }}</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <template v-for="r in items" :key="r.id">
            <tr :data-record="r.id">
              <td><input v-model="selected" type="checkbox" :value="r.id" /></td>
              <td><span class="ch-chip">{{ platformName(r.platform) }}</span></td>
              <td class="chr-title">
                <a href="#" class="ellipsis" :title="r.title" @click.prevent="open = open === r.id ? '' : r.id">{{ r.title }}</a>
                <span v-if="r.isNew" class="ch-chip new">{{ $t('新') }}</span>
                <span v-else class="ch-chip muted">{{ $t('历史') }}</span>
              </td>
              <td>{{ r.author || '—' }}<small v-if="r.authorId" class="ch-muted"> {{ r.authorId }}</small></td>
              <td>{{ numText(r.likes, r.raw.likes) }}</td>
              <td>{{ numText(r.comments, r.raw.comments) }}</td>
              <td>{{ r.publishedAt || '—' }}</td>
              <td>{{ kindLabel(r.media) }}</td>
              <td>{{ fmtTime(r.at) }}</td>
              <td class="chr-actions">
                <button v-if="r.url" type="button" class="ch-btn xs ghost" :title="$t('在内置浏览器打开原页面')" @click="openOriginal(r)"><i class="ri-external-link-line"></i></button>
                <button v-if="r.own" type="button" class="ch-btn xs" :data-test="`monx-forward-${r.id}`" @click="forward(r)"><i class="ri-send-plane-line"></i>{{ $t('带去发布') }}</button>
              </td>
            </tr>
            <tr v-if="open === r.id" class="chr-detail">
              <td colspan="10">
                <dl>
                  <dt>{{ $t('监控对象') }}</dt><dd>{{ r.query }}</dd>
                  <dt>{{ $t('标题') }}</dt><dd>{{ r.title }}</dd>
                  <dt v-if="r.url">{{ $t('链接') }}</dt><dd v-if="r.url"><code>{{ r.url }}</code></dd>
                  <dt>{{ $t('页面原文数字') }}</dt>
                  <dd>{{ $t('点赞 {a} · 评论 {b} · 播放 {c}', { a: r.raw.likes || '—', b: r.raw.comments || '—', c: r.raw.plays || '—' }) }}</dd>
                </dl>
                <p v-if="r.likes === null || r.comments === null || r.plays === null" class="ch-muted">{{ $t('标「未核实」的数字在页面原文里对不上，没有采用。') }}</p>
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
import type { MonitorKind } from '../../../../shared/creatorHub/types';
import { inScope, useHub } from '../console/hubContext';
import { errorMessage, fmtNum, fmtTime, hub as call, platformName } from '../shared';
import { openForUser } from '../pageIo';
import { COLLECT_CONTEXT, kindLabel, type MonitorRecord } from './labels';

type Row = MonitorRecord & { own?: boolean };

const props = defineProps<{ kind: MonitorKind; focus?: string }>();
const hub = useHub();

const monitors = computed(() => (hub.boot.value?.monitors || []).filter((m) => m.kind === props.kind && inScope(hub.platform.value, m.platform)));
const monitorId = ref(props.focus || '');
watch(() => props.focus, (v) => { if (v !== undefined) monitorId.value = v; });
const q = ref('');
const onlyNew = ref(false);
const items = ref<Row[]>([]);
const total = ref(0);
const loading = ref(false);
const exporting = ref(false);
const open = ref('');
const selected = ref<string[]>([]);

function filterPayload(): Record<string, unknown> {
  const ids = monitorId.value ? [monitorId.value] : monitors.value.map((m) => m.id);
  return { monitorIds: ids.length ? ids : ['-'], q: q.value.trim(), onlyNew: onlyNew.value };
}

async function load(): Promise<void> {
  loading.value = true;
  try {
    const r = await call<{ items: Row[]; total: number }>('monx.records', { ...filterPayload(), limit: 1000 });
    items.value = r.items;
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
watch([monitorId, q, onlyNew, () => monitors.value.length, () => hub.boot.value?.ext?.collect?.recent?.[0]?.at], () => {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => { void load(); }, 250);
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
  if (!(await hub.confirm(i18nT('删除 {n} 条作品记录？', { n: selected.value.length }), { danger: true }))) return;
  try {
    const r = await call<{ removed: number }>('monx.records.remove', { ids: selected.value });
    hub.toast('success', i18nT('已删除 {n} 条', { n: r.removed }));
    selected.value = [];
    await load();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

async function exportXlsx(): Promise<void> {
  exporting.value = true;
  try {
    const r = await call<{ file: string; rows: number }>('monx.export', selected.value.length ? { ids: selected.value } : filterPayload());
    if (r.file) hub.toast('success', i18nT('已导出 {n} 行：{p0}', { n: r.rows, p0: r.file }));
  } catch (e) {
    hub.toast('error', errorMessage(e));
  } finally {
    exporting.value = false;
  }
}

async function openOriginal(r: Row): Promise<void> {
  const def = hub.boot.value?.platforms.find((p) => p.id === r.platform);
  if (!def || !r.url) return;
  try {
    await openForUser(def.monitorBrowser, r.platform, r.url, COLLECT_CONTEXT);
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

async function forward(r: Row): Promise<void> {
  try {
    const f = await call<{ platform: string; url?: string; title: string }>('monx.forward', { id: r.id });
    hub.go('publish', { url: f.url, title: f.title, platform: f.platform });
  } catch (e) {
    hub.toast('warn', errorMessage(e));
  }
}
</script>

<style scoped>
.chr { display: flex; flex-direction: column; gap: 10px; }
.chr-search { width: 300px; }
.chr-narrow { width: auto; min-width: 160px; max-width: 280px; }
.chr-batch { position: sticky; top: 0; z-index: 3; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 8px 12px; border: 1px solid color-mix(in srgb, var(--color-brand) 40%, var(--color-border)); border-radius: var(--radius-4); background: color-mix(in srgb, var(--color-brand) 6%, var(--color-bg-card)); }
.chr-title { max-width: 360px; }
.chr-title a { color: var(--color-text-primary, inherit); text-decoration: none; margin-inline-end: 6px; }
.chr-title a:hover { color: var(--color-brand); }
.chr-actions { white-space: nowrap; }
.chr-detail dl { display: grid; grid-template-columns: max-content 1fr; gap: 4px 12px; margin: 0; font-size: 12.5px; }
.chr-detail dt { color: var(--color-text-secondary); }
.chr-detail dd { margin: 0; word-break: break-all; }
.ch-btn.danger { color: var(--color-danger); }
</style>
