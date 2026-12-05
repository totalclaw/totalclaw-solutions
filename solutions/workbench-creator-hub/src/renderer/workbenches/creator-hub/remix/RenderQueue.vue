<template>
  <div class="rx-queue" data-test="rx-queue">
    <div class="ch-row wrap">
      <span class="ch-muted">{{ $t('渲染一次跑一个，其余排队；试看会插到最前面。') }}</span>
      <span class="grow"></span>
      <small class="ch-muted">{{ $t('缓存（试看、配音、工作文件）：{p0}', { p0: cacheBytes === null ? '…' : fmtBytes(cacheBytes) }) }}</small>
      <button type="button" class="ch-btn sm ghost" :disabled="clearing" data-test="rx-cache-clear" @click="clearCache"><i class="ri-delete-bin-6-line"></i>{{ $t('清理缓存') }}</button>
      <button type="button" class="ch-btn sm ghost" :disabled="!active.length" @click="cancelAll"><i class="ri-stop-circle-line"></i>{{ $t('全部取消') }}</button>
    </div>
    <p v-if="!list.length" class="ch-empty">{{ $t('还没有渲染记录') }}</p>
    <div v-else class="ch-table-wrap">
      <table class="ch-table compact">
        <thead><tr><th>{{ $t('二创工程') }}</th><th>{{ $t('类型') }}</th><th>{{ $t('状态') }}</th><th>{{ $t('进度') }}</th><th>{{ $t('时间') }}</th><th></th></tr></thead>
        <tbody>
          <tr v-for="r in list" :key="r.id" :data-test="`rx-render-${r.state}`">
            <td><a href="#" @click.prevent="emit('open', r.projectId)">{{ r.projectName }}</a></td>
            <td>{{ kindLabel(r.kind) }}</td>
            <td>
              <span class="ch-chip" :class="r.state">{{ renderStateLabel(r.state) }}</span>
              <small v-if="r.error" class="ch-msg bad rx-err" :title="errorMessage(r.error)">{{ errorMessage(r.error) }}</small>
            </td>
            <td>
              <template v-if="r.state === 'running'">
                <progress :value="r.progress" max="1"></progress> {{ Math.round(r.progress * 100) }}%
                <small class="ch-muted">{{ r.stage }}</small>
              </template>
              <small v-else-if="r.state === 'done' && r.sec" class="ch-muted">{{ $t('{p0} 秒成片', { p0: r.sec.toFixed(1) }) }} · {{ r.encoder }}</small>
            </td>
            <td><small>{{ fmtTime(r.at) }}</small></td>
            <td class="rx-acts">
              <button v-if="r.state === 'running' || r.state === 'queued'" type="button" class="ch-btn xs" @click="cancel(r.id)">{{ $t('取消') }}</button>
              <template v-if="r.state === 'done' && r.output">
                <button type="button" class="ch-btn xs ghost" @click="rx('open', { path: r.output }).catch(onErr)">{{ $t('播放') }}</button>
                <button type="button" class="ch-btn xs ghost" @click="rx('reveal', { path: r.output }).catch(onErr)">{{ $t('在文件夹中显示') }}</button>
              </template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { t as i18nT } from '../../../i18n';
import { useHub } from '../console/hubContext';
import { errorMessage, fmtTime } from '../shared';
import { fmtBytes, renderStateLabel, rx, type RenderRecord } from './api';

const props = defineProps<{ renders: RenderRecord[] }>();
const emit = defineEmits<{ open: [id: string]; reload: [] }>();
const ctx = useHub();

const live = ref<Record<string, RenderRecord>>({});
const list = computed(() => props.renders.map((r) => live.value[r.id] || r));
const active = computed(() => list.value.filter((r) => r.state === 'running' || r.state === 'queued'));
const cacheBytes = ref<number | null>(null);
const clearing = ref(false);

function onErr(e: unknown): void { ctx.toast('error', errorMessage(e)); }
function kindLabel(k: string): string {
  return k === 'preview' ? i18nT('试看') : k === 'full' ? i18nT('成片') : k === 'jianying' ? i18nT('剪映草稿') : i18nT('图文卡');
}
async function cancel(id: string): Promise<void> {
  await rx('cancel', { id }).catch(onErr);
  emit('reload');
}
async function cancelAll(): Promise<void> {
  for (const r of active.value) await rx('cancel', { id: r.id }).catch(() => {});
  emit('reload');
}
async function loadCache(): Promise<void> {
  cacheBytes.value = (await rx<{ bytes: number }>('cache.info').catch(() => ({ bytes: 0 }))).bytes;
}
async function clearCache(): Promise<void> {
  if (!(await ctx.confirm(i18nT('清理试看文件、配音缓存和工作文件？正在渲染的工程不受影响；成片不会删。')))) return;
  clearing.value = true;
  try {
    const r = await rx<{ freed: number }>('cache.clear');
    ctx.toast('success', i18nT('已清理 {p0}', { p0: fmtBytes(r.freed) }));
    await loadCache();
    emit('reload');
  } catch (e) { onErr(e); } finally { clearing.value = false; }
}

let off: (() => void) | null = null;
onMounted(() => {
  void loadCache();
  off = ctx.on('remix.progress', (r: RenderRecord) => {
    if (!r?.id) return;
    live.value = { ...live.value, [r.id]: r };
    if (!props.renders.some((x) => x.id === r.id) || r.state === 'done' || r.state === 'failed' || r.state === 'cancelled') emit('reload');
  });
});
onBeforeUnmount(() => off?.());
</script>

<style scoped>
.rx-queue { display: flex; flex-direction: column; gap: 10px; }
.grow { flex: 1; }
.rx-acts { white-space: nowrap; }
.rx-err { display: block; max-width: 260px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
progress { width: 80px; vertical-align: middle; }
.ch-chip.failed { color: var(--color-danger, #d33); }
.ch-chip.done { color: var(--color-success, #1a7f37); }
</style>
