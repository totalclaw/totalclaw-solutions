<template>
  <div class="mm-acc" :data-test="`mm-asst-create-${action.type}`">
    <ul v-if="hints.length" class="mm-acc__hints" data-test="mm-asst-hints">
      <li v-for="h in hints" :key="h"><i class="ri-information-line" aria-hidden="true"></i>{{ h }}</li>
    </ul>

    <!-- 建任务：和「新建任务」对话框同一套字段；所属项目 / 会议是正在看的那个，可以去掉 -->
    <template v-if="action.type === 'create_task'">
      <template v-if="!readonly">
        <label class="ss-field"><span>{{ $t('任务名称') }}</span><input v-model="form.title" type="text" maxlength="200" :placeholder="$t('要做什么')" data-test="mm-asst-ct-title" /></label>
        <div class="mm-acc__cols">
          <div class="ss-field"><span>{{ $t('下发给') }}</span>
            <PersonSearchSelect
              v-model="form.assigneeId"
              :people="peopleData"
              clearable
              :pinned="deptMemberIds"
              :pinned-label="deptName"
              :placeholder="defaultLeadText"
              :aria-label="$t('下发给')"
              :disabled="busy"
              data-test="mm-asst-ct-assignee"
            />
          </div>
          <!-- 起始 + 截止：和「新建任务」对话框一样，起始默认今天、能改；截止最早从起始那天起 -->
          <div class="ss-field"><span>{{ $t('起始日期') }}</span><DateInput v-model="startModel" :disabled="busy" :aria-label="$t('起始日期')" data-test="mm-asst-ct-start" /></div>
          <div class="ss-field"><span>{{ $t('截止日期') }}</span><DateInput v-model="dueModel" required :min="dueMin" :invalid="!!form.start && !!form.due && form.due < form.start" :disabled="busy" :aria-label="$t('截止日期')" data-test="mm-asst-ct-due" /></div>
        </div>
        <div class="mm-acc__cols">
          <div class="ss-field"><span>{{ $t('责任部门') }}</span>
            <OptionSelect v-model="form.deptId" :options="deptOpts" icon="ri-building-line" :placeholder="$t('选择或搜索部门')" :aria-label="$t('责任部门')" :disabled="busy" data-test="mm-asst-ct-dept" />
          </div>
          <div class="ss-field"><span>{{ $t('所属项目') }}</span>
            <OptionSelect v-model="form.projectId" :options="projectOpts" clearable icon="ri-folder-3-line" :placeholder="$t('不挂项目（可搜索）')" :aria-label="$t('所属项目')" :disabled="busy" data-test="mm-asst-ct-project" />
          </div>
        </div>
        <div v-if="meetingOpts.length || form.meetingId" class="ss-field"><span>{{ $t('所属会议') }}</span>
          <OptionSelect v-model="form.meetingId" :options="meetingOpts" clearable icon="ri-team-line" :placeholder="$t('不关联会议（可搜索）')" :aria-label="$t('所属会议')" :disabled="busy" data-test="mm-asst-ct-meeting" />
        </div>
        <label class="ss-field"><span>{{ $t('交付标准（可不填）') }}</span><textarea v-model="form.standard" rows="2" maxlength="2000" :placeholder="$t('做到什么程度算完成')" :disabled="busy" data-test="mm-asst-ct-standard"></textarea></label>
      </template>
      <p v-else class="mm-acc__sum" data-test="mm-asst-ct-summary">
        {{ $t('「{title}」· 下发给 {name} · 截止 {due}', { title: form.title || '-', name: nameOf(form.assigneeId) || defaultLeadName || '-', due: form.due || '-' }) }}
      </p>
    </template>

    <!-- 建会议 -->
    <template v-else-if="action.type === 'create_meeting'">
      <template v-if="!readonly">
        <label class="ss-field"><span>{{ $t('会议主题') }}</span><input v-model="form.title" type="text" maxlength="80" :disabled="busy" data-test="mm-asst-cm-title" /></label>
        <div class="mm-acc__cols">
          <div class="ss-field"><span>{{ $t('会议时间') }}</span>
            <div class="mm-acc__dt">
              <DateInput v-model="timeDate" required :disabled="busy" :aria-label="$t('会议时间')" data-test="mm-asst-cm-date" />
              <input v-model="timeClock" type="time" required :disabled="busy" :aria-label="$t('会议时间')" data-test="mm-asst-cm-clock" />
            </div>
          </div>
          <div class="ss-field"><span>{{ $t('主持人') }}</span>
            <PersonSearchSelect v-model="form.hostId" :people="peopleData" :aria-label="$t('主持人')" :disabled="busy" data-test="mm-asst-cm-host" />
          </div>
        </div>
        <div class="ss-field"><span>{{ $t('参会人') }}</span>
          <PersonSearchSelect v-model:values="attendees" multiple :people="peopleData" :exclude="form.hostId ? [form.hostId] : []" :placeholder="$t('搜索姓名、拼音、部门，添加参会人')" :aria-label="$t('参会人')" :disabled="busy" data-test="mm-asst-cm-attendees" />
        </div>
        <div class="ss-field"><span>{{ $t('关联项目') }}</span>
          <OptionSelect v-model:values="projectIds" multiple clearable :options="projectOpts" icon="ri-folder-3-line" :placeholder="$t('不挂项目（可搜索）')" :aria-label="$t('关联项目')" :disabled="busy" data-test="mm-asst-cm-projects" />
        </div>
      </template>
      <p v-else class="mm-acc__sum" data-test="mm-asst-cm-summary">{{ $t('「{title}」· {time} · 主持人 {host}', { title: form.title || '-', time: (form.time || '-').replace('T', ' '), host: nameOf(form.hostId) || '-' }) }}</p>
    </template>

    <!-- 建项目 -->
    <template v-else-if="action.type === 'create_project'">
      <template v-if="!readonly">
        <label class="ss-field"><span>{{ $t('项目名称') }}</span><input v-model="form.name" type="text" maxlength="100" :disabled="busy" data-test="mm-asst-cp-name" /></label>
        <div class="mm-acc__cols">
          <div class="ss-field"><span>{{ $t('项目负责人') }}</span>
            <PersonSearchSelect v-model="form.ownerId" :people="peopleData" :aria-label="$t('项目负责人')" :disabled="busy" data-test="mm-asst-cp-owner" />
          </div>
          <div class="ss-field"><span>{{ $t('项目成员') }}</span>
            <PersonSearchSelect v-model:values="members" multiple :people="peopleData" :exclude="form.ownerId ? [form.ownerId] : []" :aria-label="$t('项目成员')" :disabled="busy" data-test="mm-asst-cp-members" />
          </div>
        </div>
        <label class="ss-field"><span>{{ $t('项目说明（可不填）') }}</span><textarea v-model="form.desc" rows="2" maxlength="2000" :disabled="busy" data-test="mm-asst-cp-desc"></textarea></label>
      </template>
      <p v-else class="mm-acc__sum" data-test="mm-asst-cp-summary">{{ $t('「{name}」· 负责人 {owner}', { name: form.name || '-', owner: nameOf(form.ownerId) || '-' }) }}</p>
    </template>
  </div>
</template>

<script setup lang="ts">
/**
 * 会议助手的「建任务 / 建会议 / 建项目」确认卡（2.13.0）：后台按原话填好草稿，这里每一项都能改；
 * 点「建好并下发 / 创建」由 MeetingAssistant 走原来的 task.create / meeting.create / project.create（权限和手动建一样）。
 * 原话里的英文 / 拼音名字（「liuyanze」）后台对不上时，这里按拼音再对一次，对上唯一的人就填上并提示核对。
 */
import { computed, onMounted, ref } from 'vue';
import type { MmPeople } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import PersonSearchSelect from './PersonSearchSelect.vue';
import DateInput from './DateInput.vue';
import OptionSelect, { type OptionSelectItem } from './OptionSelect.vue';
import { loadPeople } from './meetingUi';
import { addDaysYmd, taskDays } from './pagesLogic';
import { matchByPinyin, type AssistForm, type CreateAction } from './assistActions';

const props = defineProps<{ action: CreateAction; form: AssistForm; /** 已执行 / 取消：只显示摘要 */ readonly?: boolean; /** 正在执行 */ busy?: boolean }>();

const pad = (n: number): string => String(n).padStart(2, '0');
const now = new Date();
const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

const people = ref<MmPeople>({ depts: [], people: [] });
const peopleData = computed(() => people.value);
const pinyinNote = ref('');
const hints = computed(() => [...props.action.hints, ...(pinyinNote.value ? [pinyinNote.value] : [])]);

function nameOf(id: string | undefined): string {
  if (!id) return '';
  const a = props.action as { names?: Record<string, string> };
  return a.names?.[id] || people.value.people.find((p) => p.id === id)?.name || '';
}

// ── 建任务 ──
const deptOpts = computed<OptionSelectItem[]>(() => people.value.depts.map((d) => ({ id: d.id, label: d.name })));
const projectOpts = computed<OptionSelectItem[]>(() => (props.action.type === 'create_project' ? [] : props.action.options.projects.map((p) => ({ id: p.id, label: p.name }))));
const meetingOpts = computed<OptionSelectItem[]>(() => (props.action.type === 'create_task' ? props.action.options.meetings.map((m) => ({ id: m.id, label: m.title })) : []));
const deptName = computed(() => people.value.depts.find((d) => d.id === props.form.deptId)?.name || '');
const deptMemberIds = computed(() => (props.form.deptId ? people.value.people.filter((p) => p.deptId === props.form.deptId && !p.left).map((p) => p.id) : []));
/** 没选「下发给」：由责任部门的默认负责人接（通讯录里的第一位负责人；和后台 deptDefaultAssignee 一样，没有负责人时后台另找，这里不猜） */
const defaultLeadName = computed(() => {
  if (props.form.assigneeId || !props.form.deptId) return '';
  const first = people.value.depts.find((x) => x.id === props.form.deptId)?.leaderIds[0];
  return first && people.value.people.some((p) => p.id === first && !p.left) ? nameOf(first) : '';
});
const defaultLeadText = computed(() => (defaultLeadName.value ? i18nT('默认：{name}（部门负责人）', { name: defaultLeadName.value }) : i18nT('选人，或只选责任部门')));
const dueModel = computed({
  get: () => props.form.due || '',
  set: (v: string) => { props.form.due = v; },
});
/** 截止日期最早能选：今天，起始日期在今天之后就从起始日期起（同新建任务对话框） */
const dueMin = computed(() => (props.form.start && props.form.start > today ? props.form.start : today));
// 起始日期挪到截止日期后面：截止日期跟着挪，保持原来的天数（同新建任务对话框）
const startModel = computed({
  get: () => props.form.start || '',
  set: (v: string) => {
    const old = props.form.start || '';
    props.form.start = v;
    if (!v || !props.form.due || props.form.due >= v) return;
    const keep = taskDays(old, props.form.due) ?? 1;
    props.form.due = addDaysYmd(v, keep - 1);
  },
});

// ── 建会议 ──
const timeDate = computed({
  get: () => (props.form.time || '').slice(0, 10),
  set: (d: string) => { props.form.time = `${d}T${(props.form.time || '').slice(11, 16) || '09:00'}`; },
});
const timeClock = computed({
  get: () => (props.form.time || '').slice(11, 16),
  set: (v: string) => { props.form.time = `${(props.form.time || '').slice(0, 10) || today}T${v || '09:00'}`; },
});
const attendees = computed({ get: () => props.form.attendeeIds ?? [], set: (v: string[]) => { props.form.attendeeIds = v; } });
const projectIds = computed({ get: () => props.form.projectIds ?? [], set: (v: string[]) => { props.form.projectIds = v; } });
const members = computed({ get: () => props.form.memberIds ?? [], set: (v: string[]) => { props.form.memberIds = v; } });

onMounted(async () => {
  try {
    people.value = await loadPeople();
  } catch { /* 选人框自己会再取 */ }
  if (props.readonly) return;
  // 选了人、没选部门：部门跟着那个人（和后台一样）
  if (props.action.type === 'create_task' && props.form.assigneeId && !props.form.deptId) {
    props.form.deptId = people.value.people.find((p) => p.id === props.form.assigneeId)?.deptId || '';
  }
  await pinyinRetry();
});

/** 英文 / 拼音名字按拼音再对一次（pinyin-pro 按需加载，加载不了就算了） */
async function pinyinRetry(): Promise<void> {
  const u = props.action.unresolved;
  const latin = (x: string | undefined): x is string => !!x && /^[\sA-Za-z.'-]+$/.test(x.trim());
  const want = [...(latin(u.person) ? [u.person] : []), ...(u.people ?? []).filter(latin)];
  if (!want.length || !people.value.people.length) return;
  let toPinyin: ((name: string) => string[]) | null = null;
  try {
    const m = await import('pinyin-pro');
    const fn = (m as any).pinyin as (s: string, o: Record<string, unknown>) => string[];
    toPinyin = (name: string) => fn(name, { toneType: 'none', type: 'array' });
  } catch { return; }
  const found: string[] = [];
  for (const said of want) {
    const id = matchByPinyin(said, people.value.people, toPinyin);
    if (!id) continue;
    if (props.action.type === 'create_task' && said === u.person && !props.form.assigneeId) {
      props.form.assigneeId = id;
      if (!props.form.deptId) props.form.deptId = people.value.people.find((p) => p.id === id)?.deptId || '';
    } else if (props.action.type === 'create_project') {
      if (said === u.person && props.form.ownerId === props.action.draft.ownerId) props.form.ownerId = id;
      else if (props.form.ownerId !== id && !(props.form.memberIds ?? []).includes(id)) props.form.memberIds = [...(props.form.memberIds ?? []), id];
    } else if (props.action.type === 'create_meeting') {
      if (!(props.form.attendeeIds ?? []).includes(id)) props.form.attendeeIds = [...(props.form.attendeeIds ?? []), id];
    } else continue;
    found.push(i18nT('「{said}」按拼音对上了{name}', { said, name: nameOf(id) }));
  }
  if (found.length) pinyinNote.value = i18nT('{list}，请核对', { list: found.join(i18nT('；')) });
}
</script>

<style scoped>
.mm-acc { display: grid; gap: 10px; margin-top: 4px; }
.mm-acc__cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 160px), 1fr)); gap: 10px; }
.mm-acc .ss-field { min-width: 0; }
.mm-acc__dt { display: grid; grid-template-columns: 1fr 92px; gap: 6px; }
.mm-acc__hints { margin: 0; padding: 8px 10px; list-style: none; display: grid; gap: 4px; font-size: 12px; color: var(--color-text-secondary); background: color-mix(in srgb, var(--color-warning, #d97706) 8%, transparent); border-radius: var(--radius-3, 6px); }
.mm-acc__hints li { display: flex; gap: 6px; align-items: flex-start; }
.mm-acc__hints i { margin-top: 2px; color: var(--color-warning, #d97706); }
.mm-acc__sum { margin: 0; font-size: 12.5px; color: var(--color-text-secondary); }
</style>
