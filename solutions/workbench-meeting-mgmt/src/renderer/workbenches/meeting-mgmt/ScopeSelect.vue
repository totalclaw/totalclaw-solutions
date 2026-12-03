<template>
  <div class="mm-scope" :data-test="testId">
    <label class="mm-select">
      <span>{{ $t('项目：') }}</span>
      <select :value="modelValue.projectId" :data-test="`${testId}-project`" @change="setProject(($event.target as HTMLSelectElement).value)">
        <option value="">{{ $t('全部') }}</option>
        <option v-for="o in options.projects" :key="o.id" :value="o.id">{{ $t('{p0}（{p1}）', { p0: o.label, p1: o.count }) }}</option>
      </select>
      <i class="ri-arrow-down-s-line" aria-hidden="true"></i>
    </label>
    <label class="mm-select">
      <span>{{ $t('会议：') }}</span>
      <select :value="modelValue.meetingId" :disabled="!options.meetings.length" :data-test="`${testId}-meeting`" @change="setMeeting(($event.target as HTMLSelectElement).value)">
        <option value="">{{ $t('全部') }}</option>
        <option v-for="o in options.meetings" :key="o.id" :value="o.id">{{ $t('{p0}（{p1}）', { p0: o.label, p1: o.count }) }}</option>
      </select>
      <i class="ri-arrow-down-s-line" aria-hidden="true"></i>
    </label>
    <button v-if="modelValue.projectId || modelValue.meetingId" type="button" class="ss-link" :data-test="`${testId}-clear`" @click="emit('update:modelValue', { projectId: '', meetingId: '' })">{{ $t('清除') }}</button>
  </div>
</template>

<script setup lang="ts">
/**
 * 首页「待处理 / 待跟进」上方的筛选：按具体的项目、会议（只列手上有事项的，带件数）。
 * 会议只列所选项目下的；换项目时，原来选的会议不在新项目里就清掉；数据刷新后选中的项目 / 会议没有事项了也清掉。
 */
import { computed, watch } from 'vue';
import { scopeOptions, type ScopeFilter, type ScopeTagged } from './meetingUi';

const props = defineProps<{ items: ScopeTagged[]; modelValue: ScopeFilter; testId: string }>();
const emit = defineEmits<{ (e: 'update:modelValue', v: ScopeFilter): void }>();

const options = computed(() => scopeOptions(props.items, props.modelValue.projectId));

function setProject(projectId: string): void {
  const keep = !!props.modelValue.meetingId && scopeOptions(props.items, projectId).meetings.some((m) => m.id === props.modelValue.meetingId);
  emit('update:modelValue', { projectId, meetingId: keep ? props.modelValue.meetingId : '' });
}
function setMeeting(meetingId: string): void {
  emit('update:modelValue', { ...props.modelValue, meetingId });
}

watch(options, (o) => {
  const { projectId, meetingId } = props.modelValue;
  const badP = !!projectId && !o.projects.some((p) => p.id === projectId);
  const badM = !!meetingId && !o.meetings.some((m) => m.id === meetingId);
  if (badP || badM) emit('update:modelValue', { projectId: badP ? '' : projectId, meetingId: badP || badM ? '' : meetingId });
});
</script>

<style scoped>
.mm-scope { display: inline-flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.mm-select {
  position: relative; display: inline-flex; align-items: center; height: 30px; padding: 0 28px 0 11px;
  border: 1px solid var(--color-border); border-radius: var(--radius-pill); background: var(--color-bg-card); font-size: 12.5px; color: var(--color-text-secondary);
}
.mm-select select { appearance: none; border: none; outline: none; background: transparent; font: inherit; color: var(--color-text-primary); cursor: pointer; max-width: 200px; text-overflow: ellipsis; }
.mm-select select:disabled { cursor: default; color: var(--color-text-secondary); }
.mm-select i { position: absolute; inset-inline-end: 9px; pointer-events: none; font-size: 15px; }
.mm-select:focus-within { border-color: var(--color-brand); }
.mm-scope .ss-link { font-size: 12.5px; }
</style>
