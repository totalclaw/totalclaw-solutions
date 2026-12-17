<template>
  <!-- mm-tt 保留给 E2E 定位；样式一律挂在 mm-ttable 上（术语说明 TermTip 的根也叫 mm-tt，同名会吃到这里的表格样式） -->
  <div class="mm-tt mm-ttable" :class="{ ops: actions }">
    <!-- 表头：各列可由调用方放筛选（任务页：任务名称 / 任务负责人 / 部门负责人 / 执行人 / 任务时间（按截止日期筛） / 状态） -->
    <div class="mm-tt__head" data-test="mm-tt-head">
      <span><slot name="head-title">{{ $t('任务') }}</slot></span>
      <span><slot name="head-owner">{{ $t('任务负责人') }}</slot></span>
      <span><slot name="head-lead">{{ $t('部门负责人') }}</slot></span>
      <span><slot name="head-assignee">{{ $t('执行人') }}</slot></span>
      <span><slot name="head-due">{{ $t('任务时间') }}</slot></span>
      <span>{{ $t('进度') }}</span>
      <span><slot name="head-status">{{ $t('状态') }}</slot></span>
      <span v-if="actions">{{ $t('操作') }}</span>
    </div>
    <!-- 空状态：调用方可以用 #empty 写清「这里会出现什么、怎么让它出现」并给一个入口（2.2.0） -->
    <div v-if="!rows.length" class="mm-tt__empty" data-test="mm-tt-empty"><slot name="empty">{{ emptyText || $t('没有任务') }}</slot></div>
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
          <!-- 人名列只写名字（2.6.0，用户 2026-12-11「只显示名字，不显示图标和部门」）；部门放悬停提示 -->
          <span class="mm-tt__name" :title="nameTip(ownersOf(t)[0].name, ownersOf(t)[0].deptName)">{{ ownersOf(t)[0].name }}</span>
          <em v-if="ownersOf(t).length > 1" class="mm-tt__more" :data-test="`mm-task-owner-more-${t.id}`">+{{ ownersOf(t).length - 1 }}</em>
        </template>
        <template v-else>—</template>
      </span>
      <span :data-test="`mm-task-lead-${t.id}`">
        <span v-if="t.deptLeadName" class="mm-tt__name" :title="nameTip(t.deptLeadName, t.deptLeadDeptName)">{{ t.deptLeadName }}</span>
        <span v-else class="mm-tt__name" :title="nameTip(t.assigneeName, t.deptName)">{{ t.assigneeName || '—' }}</span>
      </span>
      <span :data-test="`mm-task-exec-${t.id}`">
        <!-- 还没指派给员工（执行人就是部门负责人自己）：显示「-」（2.3.0 用户定），悬停说明 -->
        <em v-if="t.deptLeadId && t.deptLeadId === t.assigneeId" class="mm-tt__same" :title="$t('还没指派给员工，由部门负责人自己执行')" :data-test="`mm-task-exec-none-${t.id}`">-</em>
        <span v-else class="mm-tt__name" :title="nameTip(t.assigneeName, t.deptName)">{{ t.assigneeName || '—' }}</span>
      </span>
      <!-- 任务时间（2.1.1）：起始日期在上、截止日期在下，都带年份（跨年的任务不会把明年 1 月看成在 12 月前面） -->
      <span class="mm-tt__due" :class="{ bad: t.overdue }" :title="$t('起始 {s} · 截止 {d}', { s: taskStartYmd(t) || '-', d: fmtDue(t.due) })" :data-test="`mm-task-time-${t.id}`">
        <span class="mm-tt__d">{{ taskStartYmd(t) || '-' }}</span>
        <span class="mm-tt__d due">{{ fmtDue(t.due) }}</span>
        <small v-if="t.overdue && t.overdueDays > 0">{{ $t('逾期 {n} 天', { n: t.overdueDays }) }}</small>
      </span>
      <span class="mm-tt__prog">
        <i class="mm-bar" :class="{ bad: t.overdue }"><b :style="{ width: `${pct(t.percent)}%` }"></b></i>
        <em>{{ pct(t.percent) }}%</em>
      </span>
      <!-- 状态标签旁一句话说明（2.2.0）：只在行不是按钮时包 TermTip（按钮里不能再放可聚焦的东西）；包一层不改标签样子 -->
      <span class="mm-tt__status">
        <template v-if="actions">
          <TermTip :term="statusTermOf(t)" pass-click><span class="mm-tag" :class="taskTone(t)">{{ taskShortStatus(t) }}</span></TermTip>
          <TermTip v-if="t.pendingReview" term="word:pendingReview" pass-click><span class="mm-tag warn" :data-test="`mm-task-pending-${t.id}`">{{ $t('进展待审批') }}</span></TermTip>
        </template>
        <template v-else>
          <span class="mm-tag" :class="taskTone(t)">{{ taskShortStatus(t) }}</span>
          <span v-if="t.pendingReview" class="mm-tag warn" :data-test="`mm-task-pending-${t.id}`">{{ $t('进展待审批') }}</span>
        </template>
      </span>
      <!-- 操作（2.1.1）：一个「⋯」，菜单里是「查看详情」和这条任务我现在能做的动作（和详情底部的按钮一致） -->
      <span v-if="actions" class="mm-tt__ops">
        <button
          type="button"
          class="mm-tt__opbtn"
          :class="{ on: rowMenu?.id === t.id }"
          :aria-label="$t('更多操作')"
          :title="$t('更多操作')"
          aria-haspopup="menu"
          :aria-expanded="rowMenu?.id === t.id"
          :data-test="`mm-task-more-${t.id}`"
          @click.stop="openRowMenu(t, $event)"
        ><i class="ri-more-fill" aria-hidden="true"></i></button>
      </span>
    </component>
    <Teleport to="body">
      <div
        v-if="rowMenu && menuTask"
        :ref="setRowMenuEl"
        class="mm-tt-menu"
        role="menu"
        :aria-label="$t('更多操作')"
        :aria-busy="menuLoading"
        :dir="rowMenu.dir"
        :style="rowMenuStyle"
        :data-test="`mm-task-menu-${rowMenu.id}`"
        @keydown="onRowMenuKey"
      >
        <button
          v-for="a in menuItems"
          :key="a.key"
          type="button"
          role="menuitem"
          :class="{ primary: a.primary, danger: a.danger }"
          :data-test="a.key === 'view' ? `mm-task-view-${rowMenu.id}` : `mm-task-menu-${a.key}`"
          @click="pick(a.key)"
        ><i :class="a.icon" aria-hidden="true"></i>{{ a.label }}</button>
        <p v-if="menuLoading" class="mm-tt-menu__wait" data-test="mm-task-menu-loading"><i class="ri-loader-4-line" aria-hidden="true"></i></p>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
/**
 * 任务表（2.1.0：任务 / 任务负责人 / 部门负责人 / 执行人 / 截止 / 进度 / 状态；任务页另有「操作」列）。
 * 2026-12-08：部门负责人后面加一列（2.0.45 是「项目负责人」，用户随即要求改叫「任务负责人」）。2.0.46 起显示任务真正的
 * 任务负责人（确认方案、派发任务的人，可多位：显示第一位 +N，悬停看全部），和系统里其它地方的「任务负责人」同一个意思。
 * 2026-12-02：去掉分组行，平铺一张表；2026-12-05 起按截止日期倒序（orderTasks），状态按表头「状态」筛。
 */
import { computed, ref } from 'vue';
import type { MmTaskView } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import TermTip from './TermTip.vue';
import { errorMessage, fmtDue, mm, mmBoot, useRowMenu } from './shared';
import { mmConfirm } from './mmConfirm';
import { gateDelete, mmObject } from './orgGate';
import { useNotificationStore } from '../../stores/notification';
import { hasOpenObjection, orderTasks, pct, taskShortStatus, taskStartYmd, taskTone, type TaskCan } from './pagesLogic';

const props = withDefaults(defineProps<{
  tasks: MmTaskView[];
  selectedId?: string;
  /** 来源列带上项目名（跨项目列表） */
  showProject?: boolean;
  emptyText?: string;
  /** 末尾加「操作」列（「⋯」菜单：查看详情 + 能做的动作）：任务页用 */
  actions?: boolean;
}>(), { selectedId: '', showProject: false, emptyText: '', actions: false });

/** 行菜单里的动作：view = 查看详情；accept 直接接收；其余打开详情并展开对应表单（raise = 提出异议 / 申请变更） */
export type TaskRowAct = 'accept' | 'raise' | 'progress' | 'complete' | 'assign';
const emit = defineEmits<{ (e: 'select', t: MmTaskView): void; (e: 'view', t: MmTaskView): void; (e: 'act', t: MmTaskView, kind: TaskRowAct): void }>();

const rows = computed(() => orderTasks(props.tasks));

/** 状态说明用哪一条：异议处理中按阶段（待复核 / 待部门回应 / 待裁决），否则按任务状态 */
function statusTermOf(t: MmTaskView): string {
  return hasOpenObjection(t) ? `objection:${t.objection!.stage}` : `task:${t.status}`;
}

/** 来源：项目 · 会议（2.1.0 起都可以没有；都没有时写「独立任务」）；只看会议的表不带项目名 */
/** 人名悬停：名字 · 部门 */
function nameTip(name?: string, dept?: string): string {
  return [name, dept].filter(Boolean).join(' · ');
}
/** 任务名下面那行（2.5.1，用户 2026-12-11「标注清楚 项目：XXX 会议：XXXX」：原来只摆名字，项目叫「会议1」时分不清是项目还是会议） */
function sourceOf(t: MmTaskView): string {
  const parts = [
    props.showProject && t.projectName ? i18nT('项目：{name}', { name: t.projectName }) : '',
    t.meetingTitle ? i18nT('会议：{name}', { name: t.meetingTitle }) : '',
  ].filter(Boolean);
  return parts.length ? parts.join(' · ') : i18nT('独立任务');
}

// ── 行菜单（2.1.1）：先摆「查看详情」，再按 task.get 给的权限补上详情底部那几个动作（只读接口，不改数据）──
const { state: rowMenu, style: rowMenuStyle, setEl: setRowMenuEl, toggle: toggleMenu, close: closeRowMenu, relayout, onKey: onRowMenuKey } = useRowMenu();
const menuTask = computed(() => (rowMenu.value ? rows.value.find((t) => t.id === rowMenu.value!.id) ?? null : null));
const menuCan = ref<{ id: string; can: TaskCan; assignAsLead: boolean } | null>(null);
const menuLoading = ref(false);
let menuSeq = 0;
type MenuKey = 'view' | 'object' | 'change' | 'delete' | Exclude<TaskRowAct, 'raise'>;
const menuItems = computed(() => {
  const out: Array<{ key: MenuKey; icon: string; label: string; primary?: boolean; danger?: boolean }> = [
    { key: 'view', icon: 'ri-file-list-3-line', label: i18nT('查看详情') },
  ];
  const c = menuCan.value && menuCan.value.id === rowMenu.value?.id ? menuCan.value : null;
  if (!c) return out;
  // 顺序、文案和任务详情底部一致
  if (c.can.accept) out.push({ key: 'accept', icon: 'ri-checkbox-circle-line', label: i18nT('接收任务'), primary: true });
  if (c.can.object) out.push({ key: 'object', icon: 'ri-question-answer-line', label: i18nT('提出异议') });
  if (c.can.progress) out.push({ key: 'progress', icon: 'ri-line-chart-line', label: i18nT('更新进度'), primary: true });
  if (c.can.complete) out.push({ key: 'complete', icon: 'ri-check-double-line', label: i18nT('标记完成') });
  if (c.can.change) out.push({ key: 'change', icon: 'ri-edit-2-line', label: i18nT('申请变更') });
  if (c.can.assign) out.push({ key: 'assign', icon: 'ri-user-shared-line', label: c.assignAsLead ? i18nT('转给员工') : i18nT('改派') });
  if (c.can.delete) out.push({ key: 'delete', icon: 'ri-close-circle-line', label: i18nT('取消任务'), danger: true });
  return out;
});
async function openRowMenu(t: MmTaskView, ev: MouseEvent): Promise<void> {
  const my = ++menuSeq;
  menuCan.value = null;
  const opened = await toggleMenu(t.id, ev);
  if (!opened || my !== menuSeq) return;
  menuLoading.value = true;
  void relayout();
  try {
    const r = await mm<{ task: MmTaskView; can?: TaskCan; roles?: { deptLeadId?: string } }>('task.get', { id: t.id });
    if (my !== menuSeq || rowMenu.value?.id !== t.id) return;
    const me = mmBoot.value?.me.person?.id || '';
    const lead = r.roles?.deptLeadId || r.task?.deptLeadId || r.task?.assigneeId || '';
    menuCan.value = { id: t.id, can: r.can ?? {}, assignAsLead: !!me && lead === me };
  } catch {
    // 取不到权限：菜单里只留「查看详情」，详情里照样能操作
  } finally {
    if (my === menuSeq) {
      menuLoading.value = false;
      void relayout();
    }
  }
}
function pick(key: MenuKey): void {
  const t = menuTask.value;
  if (!t) return;
  // 焦点先回到「⋯」：打开的详情弹窗关掉后焦点回到这里
  closeRowMenu();
  if (key === 'view') emit('view', t);
  else if (key === 'delete') void removeTask(t);
  else emit('act', t, key === 'object' || key === 'change' ? 'raise' : key);
}

/** 取消还没接收的任务（2.16.0，菜单名用户定为「取消任务」）：标成「已取消」留痕；任务页 / 看板收到 changed 事件自己刷新 */
async function removeTask(t: MmTaskView): Promise<void> {
  const tip = i18nT('确定取消任务「{title}」？取消后任务标为「已取消」，执行人会收到通知。', { title: t.title });
  if (!(await gateDelete(i18nT('取消任务'), () => mmConfirm(tip, { danger: true, okText: i18nT('取消任务') }), mmObject('task', t.id)))) return;
  const notif = useNotificationStore();
  try {
    await mm('task.delete', { id: t.id });
    notif.success(i18nT('已取消任务'));
  } catch (e) {
    notif.error(errorMessage(e));
  }
}

/** 任务负责人：主进程给的 owners（带部门）；老版本主进程没有 owners 时退回 ownerName（只有名字） */
function ownersOf(t: MmTaskView): Array<{ name: string; deptName?: string }> {
  if (t.owners?.length) return t.owners;
  return t.ownerName ? [{ name: t.ownerName }] : [];
}
</script>

<style scoped>
.mm-ttable { display: grid; font-size: 13px; overflow-x: auto; }
.mm-tt__head, .mm-tt__row { display: grid; grid-template-columns: minmax(130px, 2fr) repeat(3, minmax(96px, 1.1fr)) minmax(136px, 156px) minmax(88px, 1fr) minmax(88px, 136px); align-items: center; gap: 12px; padding: 0 14px; min-width: 848px; box-sizing: border-box; }
.mm-ttable.ops .mm-tt__head, .mm-ttable.ops .mm-tt__row { grid-template-columns: minmax(130px, 2fr) repeat(3, minmax(96px, 1.1fr)) minmax(136px, 156px) minmax(88px, 1fr) minmax(88px, 136px) 52px; min-width: 900px; }
/* 2.5.0 右侧会议助手占了 360px：1440 宽的窗口里任务表约 937px 宽，原来最小 980px 会横向滚 43px。人名、进度、状态列的最小宽度收一点（任务时间列不动：表头筛选值「近 7 天」要完整显示），最小 900px */
.mm-tt__same { font-style: normal; font-size: 12px; color: var(--color-text-muted); }
.mm-tt__status { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
.mm-tt__row > span { min-width: 0; }
.mm-tt__owner { display: flex; align-items: center; gap: 6px; }
.mm-tt__name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-tt__more { flex: 0 0 auto; font-style: normal; font-size: 11.5px; color: var(--color-text-muted); }
.mm-tt__head > span { min-width: 0; display: flex; align-items: center; }
.mm-tt__opbtn {
  width: 28px; height: 28px; display: inline-grid; place-items: center; padding: 0; border: 1px solid transparent;
  border-radius: var(--radius-3); background: transparent; color: var(--color-text-secondary); font-size: 16px; cursor: pointer;
  transition: transform var(--mm-t-fast) var(--mm-ease-out), border-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease;
}
.mm-tt__row:hover .mm-tt__opbtn { border-color: var(--mm-line-soft, var(--color-border-subtle)); background: var(--color-bg-card); }
.mm-tt__opbtn:hover, .mm-tt__opbtn.on { border-color: color-mix(in srgb, var(--color-brand) 48%, var(--color-border)); color: var(--color-brand); background: var(--color-brand-subtle); }
.mm-tt__opbtn:active { transform: scale(0.95); }
.mm-tt__opbtn:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 1px; }
.mm-tt-menu { position: fixed; z-index: 1100; min-width: 150px; padding: 5px; display: grid; gap: 1px; border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-4); background: var(--color-bg-elevated, var(--color-bg-card)); box-shadow: var(--mm-shadow-pop); }
.mm-tt-menu button { display: flex; align-items: center; gap: 8px; min-height: 32px; padding: 0 11px; border: none; border-radius: var(--radius-3); background: none; font: inherit; font-size: 13px; color: var(--color-text-primary); text-align: start; white-space: nowrap; cursor: pointer; }
.mm-tt-menu button i { font-size: 15px; color: var(--color-text-secondary); }
.mm-tt-menu button.primary, .mm-tt-menu button.primary i { color: var(--color-brand); font-weight: 600; }
.mm-tt-menu button.danger, .mm-tt-menu button.danger i { color: var(--color-danger); }
.mm-tt-menu button:hover:not(:disabled), .mm-tt-menu button:focus-visible { background: var(--color-bg-hover); outline: none; }
.mm-tt-menu button:disabled { opacity: .5; cursor: not-allowed; }
.mm-tt-menu__wait { margin: 0; padding: 4px 12px; color: var(--color-text-muted); font-size: 13px; }
.mm-tt-menu__wait i { display: inline-block; animation: mm-tt-spin .85s linear infinite; }
@keyframes mm-tt-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .mm-tt__opbtn:active { transform: none; }
  .mm-tt-menu__wait i { animation: none; }
}
.mm-tt__head {
  position: sticky; top: 0; z-index: 2;
  height: 38px; color: var(--color-text-muted); font-size: 12px; font-weight: 500;
  background: color-mix(in srgb, var(--color-bg-hover) 62%, var(--color-bg-card));
  border-bottom: 1px solid var(--mm-line-soft, var(--color-border-subtle));
  border-radius: var(--radius-4) var(--radius-4) 0 0;
}
.mm-tt__row {
  position: relative; min-height: 58px; padding-block: 8px; border: none; border-bottom: 1px solid var(--mm-line-soft, var(--color-border-subtle));
  background: var(--color-bg-card); text-align: left; cursor: pointer; font: inherit; color: var(--color-text-primary); width: 100%;
  transition: background-color var(--mm-t-fast) ease;
}
.mm-tt__row:last-of-type { border-bottom-color: transparent; }
.mm-tt__row:hover { background: color-mix(in srgb, var(--color-bg-hover) 62%, transparent); }
.mm-tt__row.on { background: color-mix(in srgb, var(--color-brand) 8%, transparent); }
.mm-tt__row.ended { color: var(--color-text-secondary); }
.mm-tt__row:focus-visible { outline: 2px solid var(--color-brand); outline-offset: -2px; }
.mm-tt__title { display: grid; gap: 2px; min-width: 0; }
.mm-tt__title strong { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-tt__title small { color: var(--color-text-muted); font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-tt__due { display: grid; gap: 1px; font-variant-numeric: tabular-nums; line-height: 1.35; font-size: 12.5px; }
.mm-tt__d { white-space: nowrap; }
.mm-tt__due.bad .due, .mm-tt__due.bad small { color: var(--color-danger); }
.mm-tt__due small { font-size: 11.5px; font-weight: 600; }
.mm-tt__prog { display: flex; align-items: center; gap: 8px; }
.mm-tt__prog em { font-style: normal; color: var(--color-text-muted); font-size: 12px; font-variant-numeric: tabular-nums; min-width: 32px; }
.mm-bar { flex: 1; max-width: 96px; height: 5px; border-radius: 3px; background: var(--color-bg-hover); overflow: hidden; display: block; }
.mm-bar b { display: block; height: 100%; border-radius: 3px; background: var(--color-brand); }
.mm-bar.bad b { background: var(--color-danger); }
.mm-tag { display: inline-flex; align-items: center; padding: 2px 8px; border-radius: var(--radius-3); font-size: 11.5px; font-weight: 600; white-space: nowrap; background: var(--color-bg-hover); color: var(--color-text-secondary); }
.mm-tag.bad { background: color-mix(in srgb, var(--color-danger) 10%, transparent); color: var(--color-danger); }
.mm-tag.warn { background: color-mix(in srgb, var(--color-warning) 14%, transparent); color: var(--color-warning); }
.mm-tag.brand { background: color-mix(in srgb, var(--color-brand) 10%, transparent); color: var(--color-brand); }
.mm-tag.ok { background: color-mix(in srgb, var(--color-success) 13%, transparent); color: var(--color-success); }
.mm-tag.muted { opacity: .72; }
.mm-tt__empty { margin: 0; padding: 36px 16px; text-align: center; color: var(--color-text-muted); font-size: 13px; }
</style>
