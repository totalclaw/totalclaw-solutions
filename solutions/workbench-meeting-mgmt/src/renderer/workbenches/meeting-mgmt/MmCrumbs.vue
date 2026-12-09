<template>
  <nav v-if="items.length" class="mm-crumbs" :aria-label="$t('所在位置')" data-test="mm-crumbs">
    <template v-for="(c, i) in items" :key="`${c.kind}:${c.id}`">
      <i v-if="i" class="ri-arrow-right-s-line mm-crumbs__sep" aria-hidden="true"></i>
      <span v-if="i === items.length - 1 && !c.clickable" class="mm-crumbs__cur" :data-test="`mm-crumb-${c.kind}`">
        <i :class="ICON[c.kind]" aria-hidden="true"></i>{{ c.label }}
      </span>
      <button
        v-else
        type="button"
        class="mm-crumbs__link"
        :title="c.label"
        :data-test="`mm-crumb-${c.kind}`"
        @click="openLink({ kind: c.kind, id: c.id })"
      ><i :class="ICON[c.kind]" aria-hidden="true"></i>{{ c.label }}</button>
    </template>
  </nav>
</template>

<script setup lang="ts">
/**
 * 归属路径（2.2.0 连接层）：详情页顶部统一一条「项目 › 会议 › 任务」，没挂的那一级不传就不显示，每一级点了跳过去。
 * 最后一级是当前页（不可点），除非显式 clickable。一场会关联多个项目时，调用方把项目逐个放在前面。
 */
import type { MmLinkKind } from '../../../shared/meetingMgmt/types';
import { openLink } from './shared';

export interface MmCrumb { kind: MmLinkKind; id: string; label: string; clickable?: boolean }
defineProps<{ items: MmCrumb[] }>();

const ICON: Record<MmLinkKind, string> = {
  project: 'ri-folder-3-line',
  project_summary: 'ri-file-text-line',
  report: 'ri-bar-chart-box-line',
  meeting: 'ri-team-line',
  meeting_plan: 'ri-list-check-3',
  task: 'ri-checkbox-circle-line',
};
</script>

<style scoped>
.mm-crumbs { display: flex; align-items: center; flex-wrap: wrap; gap: 2px 4px; min-width: 0; font-size: 12.5px; color: var(--color-text-secondary); }
.mm-crumbs__sep { font-size: 14px; opacity: .6; }
.mm-crumbs__link, .mm-crumbs__cur { display: inline-flex; align-items: center; gap: 4px; max-width: 260px; min-width: 0; padding: 2px 6px; border-radius: var(--radius-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-crumbs__link { border: 0; background: transparent; color: var(--color-text-secondary); font: inherit; cursor: pointer; }
.mm-crumbs__link:hover { color: var(--color-brand); background: var(--color-bg-hover); }
.mm-crumbs__link:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 1px; }
.mm-crumbs__cur { color: var(--color-text-primary); font-weight: 600; }
.mm-crumbs i { flex: none; }
</style>
