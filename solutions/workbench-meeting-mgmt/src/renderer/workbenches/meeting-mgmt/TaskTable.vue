<template>
  <div class="mm-tt" :class="{ ops: actions }">
    <!-- 表头：各列可由调用方放筛选（任务页：任务名称 / 任务负责人 / 部门负责人 / 执行人 / 截止 / 状态） -->
    <div class="mm-tt__head" data-test="mm-tt-head">
      <span><slot name="head-title">{{ $t('任务') }}</slot></span>
      <span><slot name="head-owner">{{ $t('任务负责人') }}</slot></span>
      <span><slot name="head-lead">{{ $t('部门负责人') }}</slot></span>
      <span><slot name="head-assignee">{{ $t('执行人') }}</slot></span>
      <span><slot name="head-due">{{ $t('截止') }}</slot></span>
      <span>{{ $t('进度') }}</span>
      <span><slot name="head-status">{{ $t('状态') }}</slot></span>
      <span v-if="actions">{{ $t('操作') }}</span>
    </div>
    <p v-if="!rows.length" class="mm-tt__empty">{{ emptyText || $t('没有任务') }}</p>
    <!-- 有操作列时整行不能再是 <button>（按钮里不能套按钮）：点行照样打开，键盘走「查看详情」 -->
    <component
      :is="actions ? 'div' : 'button'"
      v-for="t in rows"
      :key="t.id"
      :type="actions ? undefined : 'button'"
      class="mm-tt__row"
      :class="{ on: t.id === selectedId, ended: t.status === 'done' || t.status === 'cancelled' }"
      :data-test="`mm-task-row-${t.id}`"
      @click="emit('select', t)"
    >
      <span class="mm-tt__title">
        <strong>{{ t.title }}</strong>
        <small>{{ sourceOf(t) }}</small>
      </span>
      <span class="mm-tt__owner" :data-test="`mm-task-owner-${t.id}`" :title="ownersOf(t).map((o) => o.name).join('、')">
        <template v-if="ownersOf(t).length">
          <PersonChip :name="ownersOf(t)[0].name" :dept="ownersOf(t)[0].deptName" />
          <em v-if="ownersOf(t).length > 1" class="mm-tt__more" :data-test="`mm-task-owner-more-${t.id}`">+{{ ownersOf(t).length - 1 }}</em>
        </template>
        <template v-else>—</template>
      </span>
      <span :data-test="`mm-task-lead-${t.id}`">
        <PersonChip v-if="t.deptLeadName" :name="t.deptLeadName" :dept="t.deptLeadDeptName" />
        <PersonChip v-else :name="t.assigneeName" :dept="t.deptName" />
      </span>
      <span :data-test="`mm-task-exec-${t.id}`">
        <!-- 执行人就是部门负责人自己（没转给员工）时不重复显示人名 -->
        <em v-if="t.deptLeadId && t.deptLeadId === t.assigneeId" class="mm-tt__same">{{ $t('部门负责人自己') }}</em>
        <PersonChip v-else :name="t.assigneeName" :dept="t.deptName" />
      </span>
      <span class="mm-tt__due" :class="{ bad: t.overdue }">
        {{ fmtDue(t.due) }}
        <small v-if="t.overdue && t.overdueDays > 0">{{ $t('逾期 {n} 天', { n: t.overdueDays }) }}</small>
      </span>
      <span class="mm-tt__prog">
        <i class="mm-bar" :class="{ bad: t.overdue }"><b :style="{ width: `${pct(t.percent)}%` }"></b></i>
        <em>{{ pct(t.percent) }}%</em>
      </span>
      <span class="mm-tt__status">
        <span class="mm-tag" :class="taskTone(t)">{{ taskShortStatus(t) }}</span>
        <span v-if="t.pendingReview" class="mm-tag warn" :data-test="`mm-task-pending-${t.id}`">{{ $t('进展待审批') }}</span>
      </span>
      <span v-if="actions" class="mm-tt__ops">
        <button type="button" class="ss-link" :data-test="`mm-task-view-${t.id}`" @click.stop="emit('view', t)"><i class="ri-file-list-3-line" aria-hidden="true"></i>{{ $t('查看详情') }}</button>
      </span>
    </component>
  </div>
</template>

<script setup lang="ts">
/**
 * 任务表（2.1.0：任务 / 任务负责人 / 部门负责人 / 执行人 / 截止 / 进度 / 状态；任务页另有「操作」列）。
 * 2026-12-08：部门负责人后面加一列（2.0.45 是「项目负责人」，用户随即要求改叫「任务负责人」）。2.0.46 起显示任务真正的
 * 任务负责人（确认方案、派发任务的人，可多位：显示第一位 +N，悬停看全部），和系统里其它地方的「任务负责人」同一个意思。
 * 2026-12-02：去掉分组行，平铺一张表；2026-12-05 起按截止日期倒序（orderTasks），状态按表头「状态」筛。
 */
import { computed } from 'vue';
import type { MmTaskView } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import PersonChip from './PersonChip.vue';
import { fmtDue } from './shared';
import { orderTasks, pct, taskShortStatus, taskTone } from './pagesLogic';

const props = withDefaults(defineProps<{
  tasks: MmTaskView[];
  selectedId?: string;
  /** 来源列带上项目名（跨项目列表） */
  showProject?: boolean;
  emptyText?: string;
  /** 末尾加「操作」列（查看详情）：任务页用 */
  actions?: boolean;
}>(), { selectedId: '', showProject: false, emptyText: '', actions: false });

const emit = defineEmits<{ (e: 'select', t: MmTaskView): void; (e: 'view', t: MmTaskView): void }>();

const rows = computed(() => orderTasks(props.tasks));

/** 来源：项目 · 会议（2.1.0 起都可以没有；都没有时写「独立任务」）；只看会议的表不带项目名 */
function sourceOf(t: MmTaskView): string {
  const parts = (props.showProject ? [t.projectName, t.meetingTitle] : [t.meetingTitle]).filter(Boolean);
  return parts.length ? parts.join(' · ') : i18nT('独立任务');
}

/** 任务负责人：主进程给的 owners（带部门）；老版本主进程没有 owners 时退回 ownerName（只有名字） */
function ownersOf(t: MmTaskView): Array<{ name: string; deptName?: string }> {
  if (t.owners?.length) return t.owners;
  return t.ownerName ? [{ name: t.ownerName }] : [];
}
</script>

<style scoped>
.mm-tt { display: grid; font-size: 13px; }
.mm-tt__head, .mm-tt__row { display: grid; grid-template-columns: minmax(170px, 2fr) repeat(3, minmax(108px, 1.1fr)) minmax(86px, 120px) minmax(110px, 1fr) minmax(96px, 136px); align-items: center; gap: 12px; padding: 0 16px; }
.mm-tt.ops .mm-tt__head, .mm-tt.ops .mm-tt__row { grid-template-columns: minmax(170px, 2fr) repeat(3, minmax(108px, 1.1fr)) minmax(86px, 120px) minmax(110px, 1fr) minmax(96px, 136px) 92px; }
/* 七八列放不下时整张表横向滚动（不挤压成一团、也不撑破页面） */
.mm-tt { overflow-x: auto; }
.mm-tt__head, .mm-tt__row { min-width: 980px; }
.mm-tt.ops .mm-tt__head, .mm-tt.ops .mm-tt__row { min-width: 1080px; }
.mm-tt__same { font-style: normal; font-size: 12px; color: var(--color-text-secondary); }
.mm-tt__status { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
.mm-tt__row > span { min-width: 0; }
.mm-tt__owner { display: flex; align-items: center; gap: 6px; }
.mm-tt__more { flex: 0 0 auto; font-style: normal; font-size: 12px; color: var(--color-text-secondary); }
.mm-tt__head > span { min-width: 0; display: flex; align-items: center; }
.mm-tt__ops .ss-link { display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; font-size: 12.5px; }
.mm-tt__head { height: 40px; color: var(--color-text-secondary); font-size: 12.5px; background: var(--color-bg-hover); border-radius: var(--radius-3) var(--radius-3) 0 0; }
.mm-tt__row { min-height: 62px; padding-block: 8px; border: none; border-bottom: 1px solid var(--color-border-subtle); background: var(--color-bg-card); text-align: left; cursor: pointer; font: inherit; color: var(--color-text-primary); width: 100%; transition: background-color .12s; }
.mm-tt__row:hover { background: var(--color-bg-hover); }
.mm-tt__row.on { background: var(--color-brand-subtle); }
.mm-tt__row.ended { color: var(--color-text-secondary); }
.mm-tt__row:focus-visible { outline: 2px solid var(--color-brand); outline-offset: -2px; }
.mm-tt__title { display: grid; gap: 3px; min-width: 0; }
.mm-tt__title strong { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-tt__title small { color: var(--color-text-secondary); font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-tt__due { display: grid; gap: 2px; font-variant-numeric: tabular-nums; }
.mm-tt__due.bad { color: var(--color-danger); }
.mm-tt__due small { font-size: 12px; font-weight: 600; }
.mm-tt__prog { display: flex; align-items: center; gap: 10px; }
.mm-tt__prog em { font-style: normal; color: var(--color-text-secondary); font-size: 12.5px; font-variant-numeric: tabular-nums; min-width: 34px; }
.mm-bar { flex: 1; max-width: 96px; height: 6px; border-radius: 3px; background: var(--color-bg-hover); overflow: hidden; display: block; }
.mm-bar b { display: block; height: 100%; border-radius: 3px; background: var(--color-brand); }
.mm-bar.bad b { background: var(--color-danger); }
.mm-tag { display: inline-flex; align-items: center; padding: 2px 9px; border-radius: var(--radius-2); font-size: 12px; font-weight: 700; white-space: nowrap; background: var(--color-bg-hover); color: var(--color-text-secondary); }
.mm-tag.bad { background: color-mix(in srgb, var(--color-danger) 12%, transparent); color: var(--color-danger); }
.mm-tag.warn { background: color-mix(in srgb, var(--color-warning) 16%, transparent); color: var(--color-warning); }
.mm-tag.brand { background: color-mix(in srgb, var(--color-brand) 12%, transparent); color: var(--color-brand); }
.mm-tag.ok { background: color-mix(in srgb, var(--color-success) 14%, transparent); color: var(--color-success); }
.mm-tag.muted { opacity: .75; }
.mm-tt__empty { margin: 0; padding: 28px 16px; text-align: center; color: var(--color-text-secondary); font-size: 12.5px; }
</style>
