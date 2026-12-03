<template>
  <section class="ch-page" data-test="ch-audit">
    <Teleport defer to="#ch-page-actions">
      <button type="button" class="ch-btn sm" @click="exportAudit"><i class="ri-file-excel-2-line"></i>{{ $t('导出 Excel') }}</button>
    </Teleport>
    <div class="ch-row ch-toolbar">
      <input v-model="q" class="ch-in search" :placeholder="$t('搜索动作、详情')" />
      <select v-model="group" class="ch-in narrow" :aria-label="$t('类别')">
        <option value="">{{ $t('全部类别') }}</option>
        <option v-for="g in groups" :key="g.id" :value="g.id">{{ g.label }}</option>
      </select>
      <span class="ch-muted">{{ $t('共 {n} 条（最多保留最近 300 条）', { n: filtered.length }) }}</span>
    </div>
    <div class="ch-table-wrap">
      <table class="ch-table compact">
        <thead><tr><th>{{ $t('时间') }}</th><th>{{ $t('平台') }}</th><th>{{ $t('动作') }}</th><th>{{ $t('详情') }}</th></tr></thead>
        <tbody>
          <tr v-for="(a, i) in paged" :key="i">
            <td>{{ fmtTime(a.at) }}</td>
            <td>{{ a.platform ? platformName(a.platform) : '—' }}</td>
            <td>{{ auditKindLabel(a.kind) }}</td>
            <td class="title">{{ a.detail }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="filtered.length > PAGE" class="ch-row">
      <button type="button" class="ch-btn xs" :disabled="pageNo === 0" @click="pageNo -= 1">{{ $t('上一页') }}</button>
      <span class="ch-muted">{{ pageNo + 1 }} / {{ Math.ceil(filtered.length / PAGE) }}</span>
      <button type="button" class="ch-btn xs" :disabled="(pageNo + 1) * PAGE >= filtered.length" @click="pageNo += 1">{{ $t('下一页') }}</button>
    </div>
    <p v-if="!filtered.length" class="ch-empty">{{ $t('还没有记录') }}</p>
  </section>
</template>

<script setup lang="ts">
/** 操作审计：每个读页面、发布、规则修改、风控处理都留一条，可筛选与导出。 */
import { computed, onMounted, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import type { AuditEntry } from '../../../../shared/creatorHub/types';
import { inScope, useHub } from '../console/hubContext';
import { auditKindLabel } from '../console/auditLabels';
import { errorMessage, fmtTime, hub as call, platformName } from '../shared';

const hub = useHub();
const PAGE = 100;
const items = ref<AuditEntry[]>([...(hub.boot.value?.audit || [])]);
const q = ref('');
const group = ref('');
const pageNo = ref(0);

const GROUPS: Array<{ id: string; label: string; test: (k: string) => boolean }> = [
  { id: 'account', label: i18nT('账号与登录'), test: (k) => /^(login|profile|account|insight)\./.test(k) },
  { id: 'read', label: i18nT('读作品 / 评论 / 监控'), test: (k) => /^(works|comments|monitor|monx|collect|danmaku|cm|dm)\./.test(k) },
  { id: 'publish', label: i18nT('发布'), test: (k) => /^(publish|pub)\./.test(k) },
  { id: 'content', label: i18nT('资料库 / 下载 / 文案 / 二创'), test: (k) => /^(download|library|dl|tr|remix)(\.|$)/.test(k) },
  { id: 'rules', label: i18nT('规则与 AI'), test: (k) => /^(rules|ai)\./.test(k) },
  { id: 'risk', label: i18nT('风控'), test: (k) => /^risk\./.test(k) },
  { id: 'system', label: i18nT('设置 / 通知 / 导出'), test: (k) => /^(notify|webhook|report|config|diag|task|settings)\./.test(k) },
];
const groups = GROUPS;

const filtered = computed(() => {
  const needle = q.value.trim().toLowerCase();
  const g = GROUPS.find((x) => x.id === group.value);
  return items.value.filter((a) => inScope(hub.platform.value, a.platform)
    && (!g || g.test(a.kind))
    && (!needle || `${a.kind} ${auditKindLabel(a.kind)} ${a.detail}`.toLowerCase().includes(needle)));
});
const paged = computed(() => filtered.value.slice(pageNo.value * PAGE, (pageNo.value + 1) * PAGE));
watch([q, group], () => { pageNo.value = 0; });

async function load(): Promise<void> {
  try {
    const r = await call<{ items: AuditEntry[] }>('audit.list');
    items.value = r.items;
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

async function exportAudit(): Promise<void> {
  try {
    const r = await call<{ file: string; rows: number }>('report.export', { sheets: ['audit'], pick: true, platform: hub.platform.value });
    if (r.file) hub.toast('success', i18nT('已导出 {n} 行：{p0}', { n: r.rows, p0: r.file }));
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

onMounted(load);
</script>

<style scoped>
.ch-toolbar .search { width: 220px; }
.ch-in.narrow { width: auto; min-width: 140px; }
</style>
