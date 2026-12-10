<template>
  <div class="mm-scope" :data-test="testId">
    <FilterMenu
      :model-value="modelValue.projectId"
      :label="$t('项目')"
      :options="options.projects"
      searchable
      :data-test="`${testId}-project`"
      @update:model-value="setProject"
    />
    <FilterMenu
      :model-value="modelValue.meetingId"
      :label="$t('会议')"
      :options="options.meetings"
      :disabled="!options.meetings.length"
      searchable
      :data-test="`${testId}-meeting`"
      @update:model-value="setMeeting"
    />
    <button v-if="modelValue.projectId || modelValue.meetingId" type="button" class="ss-link" :data-test="`${testId}-clear`" @click="emit('update:modelValue', { projectId: '', meetingId: '' })">{{ $t('清除') }}</button>
  </div>
</template>

<script setup lang="ts">
/**
 * 首页「待处理 / 待跟进」上方的筛选：按具体的项目、会议（只列手上有事项的，带件数）。
 * 2.3.0：和任务页、看板同一个筛选控件（FilterMenu 胶囊），点开就能按名称模糊搜索（原来是系统下拉，项目 / 会议多了找不到）。
 * 会议只列所选项目下的；换项目时，原来选的会议不在新项目里就清掉；数据刷新后选中的项目 / 会议没有事项了也清掉。
 */
import { computed, watch } from 'vue';
import FilterMenu from './FilterMenu.vue';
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
.mm-scope { display: inline-flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; }
.mm-scope .ss-link { font-size: 12.5px; }
</style>
