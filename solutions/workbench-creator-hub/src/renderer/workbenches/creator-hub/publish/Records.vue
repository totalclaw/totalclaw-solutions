<template>
  <div class="rec" data-test="pub-records">
    <div class="ch-row wrap">
      <div class="ch-seg wrap" :aria-label="$t('筛选')" data-test="pub-rec-filter">
        <button v-for="f in filters" :key="f.id" type="button" :class="{ on: filter === f.id }" :data-filter="f.id" @click="filter = f.id">
          {{ f.label }}<small>{{ countOf(f.id) }}</small>
        </button>
      </div>
      <span class="grow"></span>
      <template v-if="filter !== 'archived'">
        <select v-model="cleanState" class="ch-in rec-sel" :aria-label="$t('按状态清理')">
          <option value="">{{ $t('按状态清理…') }}</option>
          <option value="done">{{ $t('归档已发布 / 已存草稿的') }}</option>
          <option value="failed">{{ $t('归档未完成的') }}</option>
          <option value="cancelled">{{ $t('归档已取消的') }}</option>
        </select>
        <button type="button" class="ch-btn sm ghost" :disabled="!cleanState" data-test="pub-rec-clean" @click="cleanByState">{{ $t('归档') }}</button>
      </template>
      <button v-else type="button" class="ch-btn sm ghost" :disabled="!posts.length" data-test="pub-rec-purge" @click="purge">{{ $t('清空归档') }}</button>
    </div>

    <div v-if="selected.size" class="ch-note rec-batch">
      <span>{{ $t('已选 {n} 条', { n: selected.size }) }}</span>
      <template v-if="filter === 'archived'">
        <button type="button" class="ch-btn xs" @click="unarchive">{{ $t('恢复') }}</button>
      </template>
      <template v-else>
        <button type="button" class="ch-btn xs" data-test="pub-rec-archive" @click="archiveSel">{{ $t('归档') }}</button>
        <button type="button" class="ch-btn xs" @click="requeueSel">{{ $t('重新入队') }}</button>
      </template>
      <button type="button" class="ch-btn xs" data-test="pub-rec-delete" @click="removeSel">{{ $t('删除') }}</button>
      <button type="button" class="ch-btn xs ghost" @click="selected.clear()">{{ $t('取消选择') }}</button>
    </div>

    <p v-if="error" class="ch-msg bad" role="alert">{{ error }}</p>
    <p v-if="!loading && !shown.length" class="ch-empty" data-test="pub-rec-empty">{{ filter === 'archived' ? $t('归档是空的') : $t('还没有这类发布记录') }}</p>

    <ul class="rec-list">
      <li v-for="p in shown" :key="p.id" class="ch-card rec-item" :data-id="p.id">
        <div class="rec-row">
          <input type="checkbox" :checked="selected.has(p.id)" :aria-label="$t('选择')" @change="toggle(p.id)" />
          <div class="rec-main" @click="open = open === p.id ? '' : p.id">
            <strong>{{ p.content.title || p.content.body.slice(0, 40) || $t('未命名') }}</strong>
            <small class="ch-muted">{{ kindLabel(p.content.kind) }} · {{ p.action === 'draft' ? $t('存到平台草稿箱') : $t('发布') }} · {{ fmtTime(p.updatedAt) }}</small>
            <span class="rec-chips">
              <span v-for="t in p.targets" :key="t.accountId || t.platform" class="ch-chip" :class="stateTone(t.state)" :data-platform="t.platform" :data-account="t.accountId || t.platform">
                {{ accountName(boot, t.accountId || t.platform) }} · {{ stateLabel(t.state) }}<template v-if="t.state === 'scheduled' && t.at"> · {{ fmtTime(t.at) }}</template>
              </span>
            </span>
          </div>
          <div class="rec-actions">
            <button v-if="editable(p)" type="button" class="ch-btn xs" data-test="pub-rec-edit" @click="$emit('edit', p)"><i class="ri-edit-line"></i>{{ $t('编辑') }}</button>
            <button type="button" class="ch-btn xs ghost" data-test="pub-rec-copy" @click="duplicate(p)"><i class="ri-file-copy-line"></i>{{ $t('复制为新内容') }}</button>
            <button v-if="canQueue(p)" type="button" class="ch-btn xs ghost" data-test="pub-rec-requeue" @click="requeue(p)"><i class="ri-calendar-schedule-line"></i>{{ $t('排期') }}</button>
            <button v-if="p.targets.some((t) => t.state === 'scheduled')" type="button" class="ch-btn xs ghost" @click="cancel(p)">{{ $t('取消排期') }}</button>
            <button type="button" class="ch-btn xs ghost" @click="open = open === p.id ? '' : p.id"><i :class="open === p.id ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'"></i></button>
          </div>
        </div>
        <div v-if="open === p.id" class="rec-targets">
          <TargetCard v-for="t in p.targets" :key="t.accountId || t.platform" :post="p" :target="t" :boot="boot" @changed="load" @run="(id) => $emit('run', id)" />
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import type { CreatorHubBoot } from '../../../../shared/creatorHub/types';
import type { PubPost, TargetState } from '../../../../main/services/creatorHub/publish/store';
import { inScope, useHub } from '../console/hubContext';
import { accountName, errorMessage, fmtTime, hub } from '../shared';
import { kindLabel, stateLabel, stateTone } from './labels';
import { parseLocal, toLocalInput } from './model';
import TargetCard from './TargetCard.vue';

type FilterId = 'all' | 'scheduled' | 'todo' | 'drafts' | 'done' | 'archived';

const props = defineProps<{ boot: CreatorHubBoot; refreshKey: number; focus?: string }>();
const emit = defineEmits<{ edit: [post: PubPost]; run: [runId: string]; changed: [] }>();
const ctx = useHub();

const posts = ref<PubPost[]>([]);
const loading = ref(false);
const error = ref('');
const filter = ref<FilterId>('all');
const open = ref('');
const selected = reactive(new Set<string>());
const cleanState = ref<'' | 'done' | 'failed' | 'cancelled'>('');

const filters = computed(() => [
  { id: 'all' as const, label: i18nT('全部') },
  { id: 'todo' as const, label: i18nT('等你处理') },
  { id: 'scheduled' as const, label: i18nT('排期中') },
  { id: 'drafts' as const, label: i18nT('本地草稿') },
  { id: 'done' as const, label: i18nT('已完成') },
  { id: 'archived' as const, label: i18nT('已归档') },
]);

const has = (p: PubPost, states: TargetState[]) => p.targets.some((t) => states.includes(t.state));
function matches(p: PubPost, f: FilterId): boolean {
  switch (f) {
    case 'scheduled': return has(p, ['scheduled']);
    case 'todo': return has(p, ['ready', 'preparing', 'handback', 'review', 'failed']);
    case 'drafts': return p.targets.every((t) => t.state === 'draft');
    case 'done': return p.targets.every((t) => ['published', 'drafted', 'cancelled'].includes(t.state));
    default: return true;
  }
}
const scoped = computed(() => posts.value.filter((p) => p.targets.some((t) => inScope(ctx.platform.value, t.platform))));
const shown = computed(() => (filter.value === 'archived' ? scoped.value : scoped.value.filter((p) => matches(p, filter.value))));
const archivedCount = ref(0);
function countOf(f: FilterId): number {
  if (f === 'archived') return filter.value === 'archived' ? scoped.value.length : archivedCount.value;
  return filter.value === 'archived' ? 0 : scoped.value.filter((p) => matches(p, f)).length;
}

const editable = (p: PubPost) => p.targets.every((t) => ['draft', 'scheduled', 'ready', 'failed', 'cancelled'].includes(t.state));
const canQueue = (p: PubPost) => has(p, ['draft', 'failed', 'cancelled', 'drafted', 'ready']);

async function load(): Promise<void> {
  loading.value = true;
  error.value = '';
  try {
    const r = await hub<{ posts: PubPost[]; archivedCount: number }>('pub.list', { archived: filter.value === 'archived' });
    posts.value = r.posts;
    archivedCount.value = r.archivedCount;
    for (const id of [...selected]) if (!r.posts.some((p) => p.id === id)) selected.delete(id);
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    loading.value = false;
  }
  emit('changed');
}

function toggle(id: string): void {
  if (selected.has(id)) selected.delete(id);
  else selected.add(id);
}

async function act(fn: () => Promise<unknown>, ok?: string): Promise<void> {
  try {
    await fn();
    if (ok) ctx.toast('success', ok);
  } catch (e) {
    ctx.toast('error', errorMessage(e));
  }
  await load();
}

async function duplicate(p: PubPost): Promise<void> {
  try {
    const copy = await hub<PubPost>('pub.duplicate', { id: p.id });
    await load();
    emit('edit', copy);
  } catch (e) {
    ctx.toast('error', errorMessage(e));
  }
}

async function askTime(): Promise<number | null> {
  const v = await ctx.prompt(i18nT('计划时间（如 {p0}）', { p0: toLocalInput(Date.now() + 3_600_000).replace('T', ' ') }), toLocalInput(Date.now() + 3_600_000).replace('T', ' '));
  if (v === null) return null;
  const t = parseLocal(v.trim().replace(' ', 'T'));
  if (!Number.isFinite(t)) { ctx.toast('error', i18nT('时间格式不对')); return null; }
  return t;
}

async function requeue(p: PubPost): Promise<void> {
  const at = await askTime();
  if (at === null) return;
  await act(() => hub('pub.enqueue', { id: p.id, schedule: { mode: 'at', at } }), i18nT('已排期'));
}

async function requeueSel(): Promise<void> {
  const at = await askTime();
  if (at === null) return;
  let ok = 0;
  const errs: string[] = [];
  for (const id of selected) {
    try { await hub('pub.enqueue', { id, schedule: { mode: 'at', at } }); ok += 1; } catch (e) { errs.push(errorMessage(e)); }
  }
  if (errs.length) ctx.toast('warn', errs[0]);
  if (ok) ctx.toast('success', i18nT('已重新排期 {n} 条', { n: ok }));
  selected.clear();
  await load();
}

async function cancel(p: PubPost): Promise<void> {
  const platforms = p.targets.filter((t) => t.state === 'scheduled').map((t) => t.accountId || t.platform);
  await act(() => hub('pub.cancel', { id: p.id, platforms }), i18nT('已取消排期'));
}

async function removeSel(): Promise<void> {
  if (!(await ctx.confirm(i18nT('删除选中的 {n} 条发布记录？还在等你处理的不会删。', { n: selected.size }), { danger: true }))) return;
  await act(async () => {
    const r = await hub<{ removed: number; kept: number }>('pub.remove', { ids: [...selected] });
    selected.clear();
    ctx.toast(r.kept ? 'warn' : 'success', r.kept ? i18nT('删除了 {n} 条，{m} 条还在等你处理没删', { n: r.removed, m: r.kept }) : i18nT('删除了 {n} 条', { n: r.removed }));
  });
}

async function archiveSel(): Promise<void> {
  await act(async () => { await hub('pub.archive', { ids: [...selected] }); selected.clear(); }, i18nT('已归档'));
}
async function unarchive(): Promise<void> {
  await act(async () => { await hub('pub.unarchive', { ids: [...selected] }); selected.clear(); }, i18nT('已恢复'));
}
async function cleanByState(): Promise<void> {
  const states = cleanState.value === 'done' ? ['published', 'drafted'] : cleanState.value === 'failed' ? ['failed'] : ['cancelled'];
  await act(async () => {
    const r = await hub<{ count: number }>('pub.archive', { states });
    ctx.toast('success', i18nT('已归档 {n} 条（可在「已归档」里恢复）', { n: r.count }));
  });
  cleanState.value = '';
}
async function purge(): Promise<void> {
  if (!(await ctx.confirm(i18nT('清空归档后不能恢复，确定吗？'), { danger: true }))) return;
  await act(() => hub('pub.purge'), i18nT('归档已清空'));
}

watch(filter, () => { selected.clear(); void load(); });
watch(() => props.refreshKey, () => { void load(); });
watch(() => props.focus, (id) => { if (id) open.value = id; }, { immediate: true });
onMounted(load);
defineExpose({ load });
</script>

<style scoped>
.rec { display: flex; flex-direction: column; gap: 10px; }
.grow { flex: 1; }
.rec-sel { width: auto; }
.rec-batch { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.rec-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.rec-row { display: flex; gap: 10px; align-items: flex-start; }
.rec-main { flex: 1; display: flex; flex-direction: column; gap: 4px; cursor: pointer; min-width: 0; }
.rec-chips { display: flex; flex-wrap: wrap; gap: 4px; }
.rec-actions { display: flex; gap: 4px; flex-wrap: wrap; justify-content: flex-end; }
.rec-targets { display: grid; grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); gap: 8px; margin-top: 10px; }
</style>
