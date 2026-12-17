<template>
  <div class="mm-aoc" :data-test="`mm-asst-obj-${action.type}`">
    <ul v-if="hints.length" class="mm-aoc__hints" data-test="mm-asst-hints">
      <li v-for="h in hints" :key="h"><i class="ri-information-line" aria-hidden="true"></i>{{ h }}</li>
    </ul>

    <template v-if="action.type === 'assign_task'">
      <p class="mm-aoc__meta">{{ action.mode === 'executor'
        ? $t('你是这个任务的部门负责人：转给同事执行，他交的进展由你审批。')
        : $t('换一位部门负责人接这个任务（部门跟着他走），他重新接收。') }}</p>
      <div v-if="editable" class="mm-aoc__row">
        <span class="mm-aoc__from">{{ $t('{name} →', { name: action.fromName || '-' }) }}</span>
        <PersonSearchSelect v-model="toModel" :people="peopleData" :placeholder="$t('选择指派给谁')" :aria-label="$t('指派给')" :disabled="busy" data-test="mm-asst-assign-to" />
      </div>
      <p v-else class="mm-aoc__meta">{{ $t('{a} → {b}', { a: action.fromName || '-', b: nameOf(form.toId) || '-' }) }}</p>
      <input v-if="editable" v-model="form.note" type="text" maxlength="200" class="mm-aoc__in" :placeholder="$t('给对方的话（可不填）')" :disabled="busy" data-test="mm-asst-assign-note" />
    </template>

    <template v-else-if="action.type === 'accept_task'">
      <p class="mm-aoc__meta">{{ $t('截止 {due} · 任务负责人 {names}', { due: action.due, names: action.ownerNames.join($t('、')) || '-' }) }}</p>
      <p class="mm-aoc__meta">{{ $t('接收后开始计时；有不同意见请在任务页提异议。') }}</p>
    </template>

    <template v-else-if="action.type === 'update_progress'">
      <div v-if="editable" class="mm-aoc__seg" role="radiogroup">
        <button type="button" role="radio" :aria-checked="form.kind !== 'complete'" :class="{ on: form.kind !== 'complete' }" :disabled="busy" data-test="mm-asst-progress-kind-progress" @click="form.kind = 'progress'">{{ $t('更新进度') }}</button>
        <button type="button" role="radio" :aria-checked="form.kind === 'complete'" :class="{ on: form.kind === 'complete' }" :disabled="busy || !action.canComplete" :title="action.canComplete ? '' : $t('任务还没开始，要先提交一次进度，之后才能标记完成')" data-test="mm-asst-progress-kind-complete" @click="form.kind = 'complete'">{{ $t('标记完成') }}</button>
      </div>
      <label v-if="editable && form.kind !== 'complete'" class="mm-aoc__row">
        <span>{{ $t('进度 {a}% →', { a: action.current }) }}</span>
        <input v-model.number="form.percent" type="number" min="0" max="100" step="1" class="mm-aoc__pct" :disabled="busy" :aria-label="$t('进度')" data-test="mm-asst-progress-percent" />
        <span>%</span>
      </label>
      <p v-else-if="!editable" class="mm-aoc__meta">{{ form.kind === 'complete' ? $t('标记完成') : $t('进度 {a}% → {b}%', { a: action.current, b: form.percent ?? 0 }) }}</p>
      <textarea v-if="editable" v-model="form.note" rows="2" maxlength="2000" class="mm-aoc__in" :placeholder="$t('进展说明')" :disabled="busy" data-test="mm-asst-progress-note"></textarea>
      <p v-else-if="form.note" class="mm-aoc__quote">{{ form.note }}</p>
      <p v-if="action.needsReview" class="mm-aoc__meta">{{ $t('交了以后要部门负责人审批，通过后才生效。') }}</p>
    </template>

    <template v-else-if="action.type === 'set_task_start'">
      <div v-if="editable" class="mm-aoc__row">
        <span>{{ $t('开始日期 {a} →', { a: action.before || '-' }) }}</span>
        <DateInput v-model="startModel" :max="action.due" :disabled="busy" :aria-label="$t('开始日期')" data-test="mm-asst-start" />
      </div>
      <p v-else class="mm-aoc__meta">{{ $t('开始日期 {a} → {b}', { a: action.before || '-', b: form.start || '-' }) }}</p>
      <p class="mm-aoc__meta">{{ $t('截止日期 {due}（不变）；清空 = 按下发那天算。', { due: action.due }) }}</p>
    </template>

    <template v-else-if="action.type === 'request_change'">
      <p class="mm-aoc__meta">{{ action.kind === 'objection'
        ? $t('提出异议：任务负责人复核，同意后按你的建议调整。')
        : $t('申请变更：任务负责人复核，同意后按你的建议调整；不同意你可以接受或提交项目负责人裁决。') }}</p>
      <template v-if="editable">
        <div class="mm-aoc__seg" role="radiogroup" :aria-label="$t('针对什么')">
          <button v-for="x in TARGETS" :key="x.id" type="button" role="radio" :aria-checked="form.target === x.id" :class="{ on: form.target === x.id }" :disabled="busy" :data-test="`mm-asst-change-target-${x.id}`" @click="form.target = x.id">{{ x.label }}</button>
        </div>
        <div v-if="form.target === 'time'" class="mm-aoc__row">
          <span>{{ $t('截止日 {a} → 建议', { a: action.due }) }}</span>
          <DateInput v-model="suggestedModel" :disabled="busy" :aria-label="$t('建议的截止日')" data-test="mm-asst-change-due" />
        </div>
        <textarea v-model="form.reason" rows="2" maxlength="2000" class="mm-aoc__in" :placeholder="$t('原因（必填，任务负责人会看到）')" :disabled="busy" data-test="mm-asst-change-reason"></textarea>
        <textarea v-model="form.suggestion" rows="2" maxlength="2000" class="mm-aoc__in" :placeholder="$t('建议怎么调整（可不填）')" :disabled="busy" data-test="mm-asst-change-suggestion"></textarea>
      </template>
      <p v-else class="mm-aoc__quote">{{ form.reason }}</p>
    </template>

    <template v-else-if="action.type === 'delete_meeting'">
      <p class="mm-aoc__danger" data-test="mm-asst-delete-what">
        <i class="ri-error-warning-line" aria-hidden="true"></i>{{ action.taskCount
          ? $t('将删除会议「{title}」（{date}）的 {f} 个文件、纪要，以及关联的 {n} 项任务和通知，无法恢复。', { title: action.meetingTitle, date: action.date, f: action.fileCount, n: action.taskCount })
          : $t('将删除会议「{title}」（{date}）的 {f} 个文件、纪要和相关通知，无法恢复。', { title: action.meetingTitle, date: action.date, f: action.fileCount }) }}
      </p>
      <label v-if="editable" class="mm-aoc__ack"><input v-model="form.ack" type="checkbox" :disabled="busy" data-test="mm-asst-delete-ack" />{{ $t('我知道删除后不能恢复') }}</label>
    </template>

    <template v-else-if="action.type === 'retry_meeting'">
      <p v-if="action.error" class="mm-aoc__meta">{{ $t('上次失败：{error}', { error: action.error }) }}</p>
      <p class="mm-aoc__meta">{{ $t('用原来的文件重新处理，处理完会通知你。') }}</p>
    </template>

    <template v-else-if="action.type === 'edit_project_members'">
      <PersonSearchSelect v-if="editable" v-model:values="membersModel" multiple :people="peopleData" :exclude="[action.ownerId]" :aria-label="$t('项目成员')" :disabled="busy" data-test="mm-asst-members" />
      <p v-if="added.length" class="mm-aoc__meta" data-test="mm-asst-members-added">{{ $t('加入：{list}', { list: added.join($t('、')) }) }}</p>
      <p v-if="removed.length" class="mm-aoc__meta" data-test="mm-asst-members-removed">{{ $t('移出：{list}', { list: removed.join($t('、')) }) }}</p>
      <p class="mm-aoc__meta">{{ $t('项目负责人 {name} 不能移出；有没完成事项的成员也不能移出。', { name: nameOf(action.ownerId) || '-' }) }}</p>
    </template>

    <template v-else-if="action.type === 'close_project'">
      <p v-if="action.openItems" class="mm-aoc__meta warn">{{ $t('还有 {n} 项没完成（会议、任务或异议），检查不会通过，项目留在进行中，未完成事项会列在项目页。', { n: action.openItems }) }}</p>
      <ul v-if="action.openItems && action.items?.length" class="mm-aoc__list" data-test="mm-asst-close-items">
        <li v-for="x in action.items" :key="`${x.kind}:${x.id}`">{{ x.who ? $t('{title} · {reason} · 负责人 {who}', { title: x.title, reason: x.reason, who: x.who }) : $t('{title} · {reason}', { title: x.title, reason: x.reason }) }}</li>
      </ul>
      <p v-else-if="!action.openItems" class="mm-aoc__meta">{{ $t('检查通过后项目进入结项中，自动生成总结报告，你审核通过后归档（只读）。') }}</p>
    </template>

    <p v-else-if="action.type === 'generate_report'" class="mm-aoc__meta">{{ $t('按项目现在的会议和任务生成一份进度汇总报告，要一两分钟。') }}</p>
  </div>
</template>

<script setup lang="ts">
/**
 * 会议助手按名字办事的确认卡（2.13.0）：指派、接收、进度、开始日期、申请变更、删会议、重新处理、成员、结项、汇总报告。
 * 卡片上能改的改 form；点了由 MeetingAssistant 走原来的动作（runSpec），删除另过「我知道不能恢复」和统一权限。
 */
import { computed, onMounted, ref } from 'vue';
import type { MmPeople } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import PersonSearchSelect from './PersonSearchSelect.vue';
import DateInput from './DateInput.vue';
import { loadPeople } from './meetingUi';
import { matchByPinyin, type AssistForm, type ObjectAction } from './assistActions';

const props = defineProps<{ action: ObjectAction; form: AssistForm; /** 还能改（待确认） */ editable?: boolean; busy?: boolean }>();

const TARGETS = [
  { id: 'time' as const, label: i18nT('时间节点') },
  { id: 'content' as const, label: i18nT('任务内容') },
  { id: 'requirement' as const, label: i18nT('执行要求') },
];

const people = ref<MmPeople>({ depts: [], people: [] });
const peopleData = computed(() => people.value);
const pinyinNote = ref('');
const hints = computed(() => [...('hints' in props.action ? props.action.hints : []), ...(pinyinNote.value ? [pinyinNote.value] : [])]);

function nameOf(id: string | undefined): string {
  if (!id) return '';
  const a = props.action as { names?: Record<string, string>; toId?: string; toName?: string };
  if (a.toId === id && a.toName) return a.toName;
  return a.names?.[id] || people.value.people.find((p) => p.id === id)?.name || '';
}
const toModel = computed({ get: () => props.form.toId || '', set: (v: string) => { props.form.toId = v; } });
const startModel = computed({ get: () => props.form.start || '', set: (v: string) => { props.form.start = v; } });
const suggestedModel = computed({ get: () => props.form.suggestedDue || '', set: (v: string) => { props.form.suggestedDue = v; } });
const membersModel = computed({ get: () => props.form.memberIds ?? [], set: (v: string[]) => { props.form.memberIds = [...new Set([...(props.action.type === 'edit_project_members' ? [props.action.ownerId] : []), ...v])]; } });
const added = computed(() => (props.action.type === 'edit_project_members'
  ? (props.form.memberIds ?? []).filter((id) => !(props.action as { beforeIds: string[] }).beforeIds.includes(id)).map(nameOf) : []));
const removed = computed(() => (props.action.type === 'edit_project_members'
  ? (props.action.beforeIds).filter((id) => !(props.form.memberIds ?? []).includes(id)).map(nameOf) : []));

onMounted(async () => {
  try { people.value = await loadPeople(); } catch { /* 选人框自己会再取 */ }
  if (!props.editable || props.action.type !== 'assign_task' || props.form.toId) return;
  // 原话里的英文 / 拼音名字（「liuyanze」）：按拼音再对一次
  const said = props.action.unresolved.person;
  if (!said || !/^[\sA-Za-z.'-]+$/.test(said.trim())) return;
  try {
    const m = await import('pinyin-pro');
    const fn = (m as any).pinyin as (s: string, o: Record<string, unknown>) => string[];
    const id = matchByPinyin(said, people.value.people, (name) => fn(name, { toneType: 'none', type: 'array' }));
    if (id) {
      props.form.toId = id;
      pinyinNote.value = i18nT('{list}，请核对', { list: i18nT('「{said}」按拼音对上了{name}', { said, name: nameOf(id) }) });
    }
  } catch { /* 拼音库不可用 */ }
});
</script>

<style scoped>
.mm-aoc { display: grid; gap: 8px; margin-top: 4px; }
.mm-aoc__hints { margin: 0; padding: 8px 10px; list-style: none; display: grid; gap: 4px; font-size: 12px; color: var(--color-text-secondary); background: color-mix(in srgb, var(--color-warning, #d97706) 8%, transparent); border-radius: var(--radius-3, 6px); }
.mm-aoc__hints li { display: flex; gap: 6px; align-items: flex-start; }
.mm-aoc__hints i { margin-top: 2px; color: var(--color-warning, #d97706); }
.mm-aoc__meta { margin: 0; font-size: 12.5px; color: var(--color-text-secondary); }
.mm-aoc__meta.warn { color: var(--color-warning, #d97706); }
.mm-aoc__row { display: flex; align-items: center; gap: 8px; font-size: 12.5px; flex-wrap: wrap; }
.mm-aoc__row > :last-child { min-width: 0; }
.mm-aoc__from { color: var(--color-text-secondary); white-space: nowrap; }
.mm-aoc__pct { width: 72px; }
.mm-aoc__in { width: 100%; box-sizing: border-box; font: inherit; font-size: 12.5px; }
.mm-aoc__seg { display: inline-flex; gap: 0; border: 1px solid var(--color-border-subtle); border-radius: var(--radius-3, 6px); overflow: hidden; width: fit-content; }
.mm-aoc__seg button { border: 0; background: transparent; padding: 4px 10px; font-size: 12.5px; cursor: pointer; color: var(--color-text-secondary); }
.mm-aoc__seg button.on { background: color-mix(in srgb, var(--color-brand) 12%, transparent); color: var(--color-brand); font-weight: 600; }
.mm-aoc__seg button:disabled { opacity: .5; cursor: not-allowed; }
.mm-aoc__danger { margin: 0; display: flex; gap: 6px; font-size: 12.5px; color: var(--color-danger); }
.mm-aoc__quote { margin: 0; padding: 6px 10px; border-left: 3px solid var(--color-border-subtle); font-size: 12.5px; white-space: pre-wrap; }
.mm-aoc__ack { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; }
.mm-aoc__list { margin: 0; padding-left: 18px; font-size: 12px; color: var(--color-text-secondary); display: grid; gap: 2px; }
</style>
