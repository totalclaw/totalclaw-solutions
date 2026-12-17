<template>
  <TModal :open="true" :title="$t('新建任务')" icon="ri-task-line" size="lg" @close="emit('close')">
    <div class="mm-tcd" data-test="mm-task-create-dialog">
      <label class="ss-field"><span>{{ $t('任务名称') }}</span><input v-model="form.title" type="text" maxlength="200" :placeholder="$t('如：主控芯片到货跟踪')" data-test="mm-tcd-title" /></label>
      <label class="ss-field"><span>{{ $t('交付标准') }}</span><textarea v-model="form.standard" rows="2" maxlength="2000" :placeholder="$t('做到什么程度算完成')" data-test="mm-tcd-standard"></textarea></label>

      <div class="mm-tcd__cols">
        <!-- 任务时间（2.1.1）：起始 + 截止（按年-月-日显示），下面自动算出共几天（含首尾两天） -->
        <div class="mm-tcd__f">
          <div class="mm-tcd__dates">
            <label class="ss-field"><span>{{ $t('起始日期') }}</span><DateInput v-model="form.start" data-test="mm-tcd-start" /></label>
            <label class="ss-field"><span>{{ $t('截止日期') }}</span><DateInput v-model="form.due" required :min="dueMin" :invalid="!!dateErr" data-test="mm-tcd-due" /></label>
          </div>
          <small v-if="dateErr" class="mm-tcd__bad" role="alert" data-test="mm-tcd-days">{{ dateErr }}</small>
          <small v-else-if="days" class="ss-muted" data-test="mm-tcd-days">{{ $t('共 {n} 天', { n: days }) }}</small>
        </div>
        <div class="ss-field">
          <span>{{ $t('责任部门') }}</span>
          <OptionSelect v-model="form.deptId" :options="deptOpts" icon="ri-building-line" :placeholder="$t('选择或搜索部门')" :aria-label="$t('责任部门')" data-test="mm-tcd-dept" />
        </div>
      </div>

      <!--
        两个负责人都有默认（部门负责人 / 你自己），平时不用动：收成一行选人框，要换再点开搜。不放说明小字（2.1.1 用户定）；
        角色名悬停 / 点一下出一句话说明（2.2.0，和任务详情同一套术语说明，不占版面）
      -->
      <div class="mm-tcd__cols">
        <div class="mm-tcd__f">
          <span><TermTip term="role:lead">{{ $t('部门负责人') }}</TermTip></span>
          <PersonSearchSelect
            v-model="form.assigneeId"
            :people="peopleData"
            clearable
            :pinned="deptMemberIds"
            :pinned-label="deptName"
            :aria-label="$t('部门负责人')"
            data-test="mm-tcd-assignee"
          />
        </div>
        <div class="mm-tcd__f">
          <span><TermTip term="role:owner">{{ $t('任务负责人') }}</TermTip></span>
          <PersonSearchSelect
            v-model:values="form.extraOwnerIds"
            multiple
            :people="peopleData"
            :exclude="meId ? [meId] : []"
            :placeholder="$t('默认是你；需要的话再加几位')"
            :aria-label="$t('任务负责人')"
            data-test="mm-tcd-owners"
          />
        </div>
      </div>

      <!-- 所属项目 / 会议：直接摆出来，默认空（2.1.1 用户定：不再收成分组）；2.3.0 按名称模糊搜索 -->
      <div class="mm-tcd__cols">
        <div class="ss-field">
          <span>{{ $t('所属项目') }}</span>
          <OptionSelect v-model="form.projectId" :options="projectOpts" clearable icon="ri-folder-3-line" :placeholder="$t('不挂项目（可搜索）')" :aria-label="$t('所属项目')" data-test="mm-tcd-project" />
        </div>
        <div class="ss-field">
          <span>{{ $t('所属会议') }}</span>
          <OptionSelect v-model="form.meetingId" :options="meetingOpts" clearable icon="ri-team-line" :placeholder="$t('不关联会议（可搜索）')" :aria-label="$t('所属会议')" data-test="mm-tcd-meeting" />
        </div>
      </div>

      <p v-if="error" class="ss-note danger" data-test="mm-tcd-error"><i class="ri-error-warning-line"></i>{{ error }}</p>
    </div>
    <template #footer>
      <button type="button" class="ss-btn" @click="emit('close')">{{ $t('取消') }}</button>
      <button type="button" class="ss-btn primary" :disabled="busy || !canSubmit" data-test="mm-tcd-submit" @click="submit">
        <i :class="busy ? 'ri-loader-4-line spin' : 'ri-send-plane-line'"></i>{{ $t('建好并下发') }}
      </button>
    </template>
  </TModal>
</template>

<script setup lang="ts">
/**
 * 在任务页直接建任务（2.1.0 需求 4）：所有人都能建；可以不挂项目也不挂会议；建好直接下发给部门负责人（待接收）。
 * 部门负责人不选 = 责任部门的默认负责人（主进程按通讯录 / 记住的下发人挑）。
 * 2.3.0 项目 / 会议 / 部门换成可搜索的选择框（OptionSelect）。2.15.0 删掉「AI分析建议」（用户：「原来 AI分析建议 不要了 删除」）。
 *
 * 渐进式披露（2.1.1）：必填只有名称、截止（已预填）、责任部门。两个负责人都有默认，收成一行选人框；
 * 所属项目 / 会议直接摆出来、默认空；字段旁不放说明小字（用户定）。
 */
import { computed, onMounted, reactive, ref, watch } from 'vue';
import type { MmDept, MmPerson, MmTaskView } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import TModal from '../../components/TModal.vue';
import PersonSearchSelect from './PersonSearchSelect.vue';
import DateInput from './DateInput.vue';
import TermTip from './TermTip.vue';
import OptionSelect, { type OptionSelectItem } from './OptionSelect.vue';
import { errorMessage, mm, mmBoot } from './shared';
import { addDaysYmd, taskDays } from './pagesLogic';

const emit = defineEmits<{ (e: 'close'): void; (e: 'created', t: MmTaskView): void }>();

const meId = computed(() => mmBoot.value?.me.person?.id || '');
const people = ref<MmPerson[]>([]);
const depts = ref<MmDept[]>([]);
const projects = ref<Array<{ id: string; name: string }>>([]);
const meetings = ref<Array<{ id: string; title: string }>>([]);
const busy = ref(false);
const error = ref('');

const ymdOf = (d: Date): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = ymdOf(new Date());
const inAWeek = ymdOf(new Date(Date.now() + 7 * 86_400_000));

const form = reactive({
  title: '', standard: '', start: today, due: inAWeek, deptId: '', assigneeId: '',
  /** 除你以外再加的任务负责人（你自己总在里面，不用选） */
  extraOwnerIds: [] as string[],
  projectId: '', meetingId: '',
});
const ownerIds = computed(() => [...new Set([...(meId.value ? [meId.value] : []), ...form.extraOwnerIds])]);
/** 截止日期最早能选：今天，开始日期在今天之后就从开始日期起 */
const dueMin = computed(() => (form.start && form.start > today ? form.start : today));
const days = computed(() => taskDays(form.start, form.due));
const dateErr = computed(() => (form.start && form.due && form.due < form.start ? i18nT('截止日期不能早于起始日期') : ''));
// 开始日期挪到截止日期后面：截止日期跟着挪，保持原来的天数
watch(() => form.start, (s, old) => {
  if (!s || !form.due || form.due >= s) return;
  const keep = taskDays(old, form.due) ?? 1;
  form.due = addDaysYmd(s, keep - 1);
});
const canSubmit = computed(() => !!form.title.trim() && !!form.due && !!form.deptId && !dateErr.value);

const deptOpts = computed<OptionSelectItem[]>(() => depts.value.map((d) => ({ id: d.id, label: d.name })));
const projectOpts = computed<OptionSelectItem[]>(() => projects.value.map((p) => ({ id: p.id, label: p.name })));
const meetingOpts = computed<OptionSelectItem[]>(() => meetings.value.map((m) => ({ id: m.id, label: m.title })));
const peopleData = computed(() => ({ depts: depts.value, people: people.value }));
const deptName = computed(() => depts.value.find((d) => d.id === form.deptId)?.name || '');
/** 选了责任部门：这个部门的人排在选人框最前面 */
const deptMemberIds = computed(() => (form.deptId ? people.value.filter((p) => p.deptId === form.deptId && !p.left).map((p) => p.id) : []));
onMounted(async () => {
  try {
    const [r, ps, ms] = await Promise.all([
      mm<{ depts: MmDept[]; people: MmPerson[] }>('people.list'),
      mm<Array<{ id: string; name: string; status: string }>>('project.list', { status: 'active' }).catch(() => []),
      mm<Array<{ id: string; title: string }>>('meeting.list', {}).catch(() => []),
    ]);
    people.value = r?.people ?? [];
    depts.value = r?.depts ?? [];
    projects.value = (ps ?? []).map((p) => ({ id: p.id, name: p.name }));
    meetings.value = (ms ?? []).map((m) => ({ id: m.id, title: m.title }));
  } catch (e) {
    error.value = errorMessage(e);
  }
});

async function submit(): Promise<void> {
  busy.value = true;
  error.value = '';
  try {
    const t = await mm<MmTaskView>('task.create', {
      title: form.title.trim(), standard: form.standard.trim(), due: form.due, deptId: form.deptId,
      ...(form.start ? { start: form.start } : {}),
      ...(form.assigneeId ? { assigneeId: form.assigneeId } : {}),
      ownerIds: ownerIds.value, projectId: form.projectId, meetingId: form.meetingId,
    });
    emit('created', t);
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    busy.value = false;
  }
}
</script>

<style scoped>
.mm-tcd { display: grid; gap: 14px; }
.mm-tcd__cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; }
.mm-tcd__dates { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.mm-tcd__dates .ss-field { min-width: 0; }
.mm-tcd__bad { color: var(--color-danger); font-size: 12px; }
/* 两个负责人的标签和其它字段（.ss-field）一个样式 */
.mm-tcd__f { display: grid; gap: 4px; align-content: start; font-size: 12.5px; }
.mm-tcd__f > span { color: var(--color-text-secondary); }
.mm-tcd__f small { margin: 0; font-size: 12px; }
.spin { animation: mm-tcd-spin 1s linear infinite; }
@keyframes mm-tcd-spin { to { transform: rotate(360deg); } }
</style>
