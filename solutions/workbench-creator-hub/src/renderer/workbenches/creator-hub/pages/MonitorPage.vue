<template>
  <section class="ch-page" data-test="ch-monitor">
    <Teleport defer to="#ch-page-actions">
      <button type="button" class="ch-btn sm ghost" @click="hub.reload()"><i class="ri-refresh-line"></i>{{ $t('刷新') }}</button>
    </Teleport>

    <p class="ch-note">
      <i class="ri-shield-check-line"></i>
      <span>{{ $t('只读对方公开主页上能看到的内容：每读一屏先过风控闸门，屏与屏之间有间隔，页面一出现验证就停下。只记标题、作者、数字和链接；别人的作品不下载、不转发。') }}</span>
    </p>

    <div class="ch-kpis">
      <div class="ch-kpi"><small>{{ $t('主页监控') }}</small><strong>{{ profiles.length }}</strong></div>
      <div class="ch-kpi"><small>{{ $t('自动检查中') }}</small><strong>{{ profiles.filter((m) => m.intervalHours > 0 && !m.pausedReason).length }}</strong></div>
      <div class="ch-kpi"><small>{{ $t('读取出错暂停') }}</small><strong :class="{ warn: pausedCount }">{{ pausedCount }}</strong></div>
      <div class="ch-kpi"><small>{{ $t('当前方案最短间隔') }}</small><strong>{{ $t('{n} 小时', { n: hub.boot.value?.limits.minIntervalHours || 1 }) }}</strong></div>
    </div>

    <nav class="ch-tabs" role="tablist">
      <button type="button" :class="{ on: tab === 'list' }" data-tab="list" @click="tab = 'list'"><i class="ri-radar-line"></i> {{ $t('监控列表') }}<small v-if="profiles.length">{{ profiles.length }}</small></button>
      <button type="button" :class="{ on: tab === 'records' }" data-tab="records" @click="tab = 'records'"><i class="ri-file-list-3-line"></i> {{ $t('作品记录') }}</button>
    </nav>

    <MonitorList v-if="tab === 'list'" kind="profile" @records="showRecords" />
    <MonitorRecords v-else kind="profile" :focus="recFocus" />
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { inScope, useHub } from '../console/hubContext';
import MonitorList from '../collect/MonitorList.vue';
import MonitorRecords from '../collect/MonitorRecords.vue';

const hub = useHub();
const tab = ref<'list' | 'records'>('list');
const recFocus = ref('');
const profiles = computed(() => (hub.boot.value?.monitors || []).filter((m) => m.kind === 'profile' && inScope(hub.platform.value, m.platform)));
const pausedCount = computed(() => profiles.value.filter((m) => m.pausedReason).length);
function showRecords(id: string): void {
  recFocus.value = id;
  tab.value = 'records';
}
</script>

<style scoped>
.ch-kpi strong.warn { color: var(--color-warning); }
</style>
