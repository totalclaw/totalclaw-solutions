<template>
  <Teleport to="body">
    <div class="mm-dialog-overlay" role="dialog" aria-modal="true" :aria-label="$t('创建会议')" data-test="mm-create-dialog" @mousedown="downOnOverlay = $event.target === $event.currentTarget" @mouseup="onOverlayUp">
      <section class="mm-cd">
        <header class="mm-cd__head">
          <h3>{{ $t('创建会议') }}</h3>
          <button type="button" class="mm-cd__x" :title="$t('关闭')" @click="close"><i class="ri-close-line"></i></button>
        </header>

        <div class="mm-cd__body">
          <p v-if="loadError" class="ss-note danger"><i class="ri-error-warning-line"></i>{{ loadError }}</p>
          <!-- 一句话建会议（2.2.0）：AI 只把结果填进下面的表单，建不建还是点「创建会议」 -->
          <MeetingDraftAssist @fill="applyDraft" />
          <!-- 渐进式披露（2.1.1）：必填的主题 / 时间 / 参会人在前，可选的所属项目放最后 -->
          <label class="ss-field">
            <span>{{ $t('会议主题') }} <b class="req">*</b></span>
            <input v-model="form.title" type="text" maxlength="80" :placeholder="$t('例如：A2 量产导入第 5 次周例会')" data-test="mm-create-title" />
          </label>
          <div class="mm-cd__row">
            <label class="ss-field">
              <span>{{ $t('会议时间') }} <b class="req">*</b></span>
              <!-- 2.1.1：日期按「年-月-日」显示（系统自带的日期时间框按地区显示，有的机器上是「08.12.2026」），时间单独一个框 -->
              <div class="mm-cd__dt">
                <DateInput v-model="timeDate" required :aria-label="$t('会议时间')" data-test="mm-create-time" />
                <input v-model="timeClock" type="time" required :aria-label="$t('会议时间')" data-test="mm-create-clock" />
              </div>
            </label>
            <div class="ss-field">
              <span>{{ $t('来源') }}</span>
              <div class="mm-cd__seg" role="radiogroup">
                <button
                  v-for="s in SOURCES"
                  :key="s"
                  type="button"
                  role="radio"
                  :aria-checked="form.source === s"
                  :class="{ on: form.source === s }"
                  :data-test="`mm-create-source-${s}`"
                  @click="form.source = s"
                >{{ MEETING_SOURCE_LABEL[s] }}</button>
              </div>
            </div>
          </div>
          <div class="ss-field">
            <span>{{ $t('主持人') }}</span>
            <PersonSearchSelect v-model="form.hostId" :people="people" :aria-label="$t('主持人')" data-test="mm-create-host" />
          </div>

          <!-- 参会人（2.3.0 重做）：一个搜索框选人（姓名 / 拼音 / 部门 / 职务），已选的人是框里的小标签；下面一排部门可以整组加入 / 去掉；主持人固定参会 -->
          <div class="ss-field">
            <span>{{ $t('参会人') }} <b class="req">*</b><small class="ss-muted" data-test="mm-create-count">{{ $t('已选 {n} 人', { n: attendeeCount }) }}</small></span>
            <PersonSearchSelect
              v-model:values="pickedList"
              multiple
              :people="people"
              :exclude="form.hostId ? [form.hostId] : []"
              :placeholder="$t('搜索姓名、拼音、部门，添加参会人')"
              :aria-label="$t('参会人')"
              data-test="mm-create-attendees"
            />
            <div class="mm-cd__hostline" data-test="mm-create-host-fixed">
              <i class="ri-lock-2-line" aria-hidden="true"></i>
              <span v-if="hostName">{{ $t('主持人 {name} 固定参会', { name: hostName }) }}</span>
              <span v-else>{{ $t('主持人固定参会') }}</span>
            </div>
            <div v-if="deptGroups.length" class="mm-cd__depts" role="group" :aria-label="$t('按部门添加')">
              <span class="mm-cd__depts-label">{{ $t('按部门添加') }}</span>
              <button
                v-for="g in deptsShown"
                :key="g.id"
                type="button"
                class="mm-cd__dept"
                :class="deptState(g.people)"
                :aria-pressed="deptState(g.people) === 'all'"
                :title="deptState(g.people) === 'all' ? $t('点一下把这个部门的人都去掉') : $t('点一下把这个部门的人都加进来')"
                :data-test="`mm-create-dept-${g.id || 'other'}`"
                @click="toggleDept(g.people)"
              >
                <i :class="deptState(g.people) === 'all' ? 'ri-checkbox-circle-fill' : deptState(g.people) === 'some' ? 'ri-indeterminate-circle-line' : 'ri-add-circle-line'" aria-hidden="true"></i>
                <span>{{ g.name }}</span><small>{{ deptPicked(g.people) ? `${deptPicked(g.people)}/${g.people.length}` : g.people.length }}</small>
              </button>
              <button v-if="deptGroups.length > DEPT_LIMIT" type="button" class="ss-link mm-cd__dept-more" data-test="mm-create-dept-more" @click="deptsAll = !deptsAll">
                {{ deptsAll ? $t('收起') : $t('还有 {n} 个部门', { n: deptGroups.length - DEPT_LIMIT }) }}
              </button>
            </div>
            <p v-if="loaded && !deptGroups.length" class="mm-cd__none">{{ $t('组织里还没有人员') }}</p>
          </div>

          <!-- 所属项目：可不选、可多选；可搜索（2.3.0 从一排勾选框改成多选搜索框）；没有进行中的项目就不显示这一项 -->
          <div v-if="projects.length" class="ss-field" data-test="mm-create-projects-field">
            <span>{{ $t('所属项目') }}</span>
            <OptionSelect
              v-model:values="form.projectIds"
              multiple
              :options="projectOpts"
              icon="ri-folder-3-line"
              :placeholder="$t('不挂项目（可搜索、可多选）')"
              :aria-label="$t('所属项目')"
              data-test="mm-create-projects"
            />
          </div>

          <p v-if="error" class="ss-note danger"><i class="ri-error-warning-line"></i>{{ error }}</p>
        </div>

        <footer class="mm-cd__foot">
          <span class="mm-grow"></span>
          <button type="button" class="ss-btn" @click="close">{{ $t('取消') }}</button>
          <button type="button" class="ss-btn primary" :disabled="busy" data-test="mm-create-submit" @click="submit">
            <i :class="busy ? 'ri-loader-4-line spin' : 'ri-add-line'"></i>{{ $t('创建会议') }}
          </button>
        </footer>
      </section>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
/**
 * 新建会议弹窗：所属项目（只列进行中的项目）、主题、时间、来源（线下 / 腾讯会议 / Zoom）、
 * 主持人（默认自己，可改）、参会人（多选，按部门分组 + 搜索）。提交 meeting.create。
 * 2.2.0：顶上一行「一句话说清楚要开什么会」+「AI 帮我填」（MeetingDraftAssist）只把草稿填进这些字段，不建会议。
 * 2.3.0（用户 2026-12-09：原来的大勾选树和一排项目勾选框样式不合理）：参会人改成一个可搜索的多选框 + 一排「按部门添加」
 * （整组加入 / 去掉，显示已选几人），主持人固定参会；所属项目改成可搜索的多选框。
 */
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import type { MmAssistMeetingDraft, MmMeeting, MmMeetingSource } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import { useNotificationStore } from '../../stores/notification';
import { MEETING_SOURCE_LABEL, errorMessage, mm, mmBoot } from './shared';
import { fromLocalInput, groupPeopleByDept, loadPeople, toLocalInput, type MmPeople } from './meetingUi';
import PersonSearchSelect from './PersonSearchSelect.vue';
import OptionSelect, { type OptionSelectItem } from './OptionSelect.vue';
import DateInput from './DateInput.vue';
import MeetingDraftAssist from './MeetingDraftAssist.vue';

const props = defineProps<{ projectId?: string }>();
const emit = defineEmits<{ (e: 'close'): void; (e: 'created', id: string): void }>();

const SOURCES: MmMeetingSource[] = ['offline', 'tencent', 'zoom'];

const notif = useNotificationStore();
const projects = ref<Array<{ id: string; name: string; status: string }>>([]);
const people = ref<MmPeople>({ depts: [], people: [] });
const loaded = ref(false);
const loadError = ref('');
const error = ref('');
const busy = ref(false);
const picked = ref<Set<string>>(new Set());
/** 部门一排默认露几个 */
const DEPT_LIMIT = 8;
const deptsAll = ref(false);

/** 默认时间：下一个整点 */
function nextHour(): number {
  const d = new Date();
  d.setMinutes(0, 0, 0);
  d.setHours(d.getHours() + 1);
  return d.getTime();
}
/** 会议时间拆成日期 + 时间两个框；form.time 仍是 YYYY-MM-DDTHH:mm */
const timeDate = computed({
  get: () => form.time.slice(0, 10),
  set: (d: string) => { form.time = `${d}T${form.time.slice(11, 16) || '09:00'}`; },
});
const timeClock = computed({
  get: () => form.time.slice(11, 16),
  set: (v: string) => { form.time = `${form.time.slice(0, 10)}T${v || '00:00'}`; },
});
const form = reactive({
  // 2.1.0 起会议可以不挂项目，也可以关联多个项目
  projectIds: (props.projectId ? [props.projectId] : []) as string[],
  title: '',
  time: toLocalInput(nextHour()),
  source: 'offline' as MmMeetingSource,
  hostId: mmBoot.value?.me?.person?.id || '',
});

const deptGroups = computed(() => groupPeopleByDept(people.value));
const deptsShown = computed(() => (deptsAll.value ? deptGroups.value : deptGroups.value.slice(0, DEPT_LIMIT)));
/** 多选框的值（不含主持人：主持人固定参会，单独显示） */
const pickedList = computed<string[]>({
  get: () => people.value.people.filter((p) => picked.value.has(p.id) && p.id !== form.hostId).map((p) => p.id)
    .concat([...picked.value].filter((id) => id !== form.hostId && !people.value.people.some((p) => p.id === id))),
  set: (ids: string[]) => { picked.value = new Set(ids.filter((id) => id !== form.hostId)); },
});
const hostName = computed(() => people.value.people.find((p) => p.id === form.hostId)?.name || '');
const projectOpts = computed<OptionSelectItem[]>(() => projects.value.map((p) => ({ id: p.id, label: p.name })));
function deptPicked(list: MmPeople['people']): number {
  return list.filter((p) => picked.value.has(p.id) || p.id === form.hostId).length;
}
function deptState(list: MmPeople['people']): 'all' | 'some' | 'none' {
  const n = deptPicked(list);
  return n === 0 ? 'none' : n === list.length ? 'all' : 'some';
}
const selectedPeople = computed(() => {
  const ids = new Set(picked.value);
  if (form.hostId) ids.add(form.hostId);
  return people.value.people.filter((p) => ids.has(p.id));
});
const attendeeCount = computed(() => selectedPeople.value.length);

function toggleDept(list: MmPeople['people']): void {
  const next = new Set(picked.value);
  const all = list.every((p) => next.has(p.id) || p.id === form.hostId);
  for (const p of list) {
    if (p.id === form.hostId) continue;
    if (all) next.delete(p.id); else next.add(p.id);
  }
  picked.value = next;
}

/**
 * 「AI 帮我填」的草稿填进表单（只填，不提交）：主题有才换；时间说不清（null）不动；主持人、参会人只认组织里有的人；
 * 所属项目只认这里列得出来的进行中项目（列表还没拿到时先照填）。参会人按这句话重来，不和之前勾的合并。
 */
function applyDraft(r: MmAssistMeetingDraft): void {
  const knownPerson = (id: string) => !people.value.people.length || people.value.people.some((p) => p.id === id);
  if (r.title.trim()) form.title = r.title.trim().slice(0, 80);
  if (typeof r.time === 'number' && Number.isFinite(r.time)) form.time = toLocalInput(r.time);
  if (r.hostId && knownPerson(r.hostId)) form.hostId = r.hostId;
  picked.value = new Set(r.attendeeIds.filter((id) => id !== form.hostId && knownPerson(id)));
  form.projectIds = r.projectIds.filter((id) => !loaded.value || projects.value.some((p) => p.id === id));
  error.value = '';
}

function close(): void {
  if (!busy.value) emit('close');
}
/**
 * 点遮罩关闭：要在遮罩上按下、也在遮罩上松开才算。原来用 click.self —— 在输入框里拖选文字、拖到遮罩上松手，
 * 浏览器把 click 派给两者的共同祖先（就是遮罩），弹窗就关了，填了一半的表单全没了。
 */
const downOnOverlay = ref(false);
function onOverlayUp(ev: MouseEvent): void {
  const hit = downOnOverlay.value && ev.target === ev.currentTarget;
  downOnOverlay.value = false;
  if (hit) close();
}
function onKey(ev: KeyboardEvent): void {
  // 输入法正在拼字时的 Esc 是取消候选字，不是关弹窗
  if (ev.key === 'Escape' && !ev.isComposing && ev.keyCode !== 229) close();
}

async function submit(): Promise<void> {
  if (busy.value) return;
  error.value = '';
  const time = fromLocalInput(form.time);
  if (!form.title.trim()) { error.value = i18nT('请填写会议主题'); return; }
  if (!Number.isFinite(time)) { error.value = i18nT('请填写会议时间'); return; }
  if (!form.hostId) { error.value = i18nT('请选择主持人'); return; }
  const attendeeIds = [...new Set([form.hostId, ...picked.value])];
  if (attendeeIds.length < 2) { error.value = i18nT('请至少再选一位参会人'); return; }
  busy.value = true;
  try {
    const mt = await mm<MmMeeting>('meeting.create', {
      projectIds: form.projectIds, title: form.title.trim(), time, source: form.source, hostId: form.hostId, attendeeIds,
    });
    notif.success(i18nT('会议已创建，下一步上传会议文件'));
    emit('created', mt.id);
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    busy.value = false;
  }
}

onMounted(async () => {
  document.addEventListener('keydown', onKey);
  try {
    const [ps, pp] = await Promise.all([
      mm<Array<{ id: string; name: string; status: string }>>('project.list', { status: 'active' }),
      loadPeople(),
    ]);
    projects.value = (Array.isArray(ps) ? ps : []).filter((p) => !p.status || p.status === 'active');
    people.value = pp;
    // 只剩一个进行中的项目时默认勾上（从项目里点「新建会议」进来的已经带着那个项目）
    if (!form.projectIds.length && projects.value.length === 1) form.projectIds = [projects.value[0].id];
  } catch (e) {
    loadError.value = errorMessage(e);
  } finally {
    loaded.value = true;
  }
});
onBeforeUnmount(() => document.removeEventListener('keydown', onKey));
</script>

<style scoped>
.mm-cd__dt { display: grid; grid-template-columns: minmax(0, 1fr) 104px; gap: 6px; }
.mm-dialog-overlay { position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center; padding: 24px; background: color-mix(in srgb, var(--color-bg-overlay) 88%, #101326 12%); backdrop-filter: var(--overlay-blur); }
.mm-cd { width: min(720px, 100%); max-height: calc(100vh - 48px); display: grid; grid-template-rows: auto minmax(0, 1fr) auto; border-radius: var(--radius-6); background: var(--color-bg-card); border: 1px solid var(--mm-line, var(--color-border)); box-shadow: var(--mm-shadow-modal); }
.mm-cd__head { display: flex; align-items: center; padding: 16px 20px; border-bottom: 1px solid var(--mm-line-soft, var(--color-border-subtle)); }
.mm-cd__head h3 { margin: 0; font-size: 17px; font-weight: 700; letter-spacing: -.015em; flex: 1; }
.mm-cd__x { width: 30px; height: 30px; display: inline-grid; place-items: center; border: none; border-radius: var(--radius-3); background: transparent; color: var(--color-text-secondary); font-size: 19px; cursor: pointer; transition: transform var(--mm-t-fast) var(--mm-ease-out), background-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease; }
.mm-cd__x:hover { background: var(--color-bg-hover); color: var(--color-text-primary); }
.mm-cd__body { display: grid; gap: 14px; padding: 16px 20px; overflow-y: auto; min-height: 0; }
.mm-cd__row { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; }
.req { color: var(--color-danger); }
.ss-field small { margin-inline-start: 6px; }
.mm-cd__seg { display: inline-flex; padding: 3px; border-radius: var(--mm-ctl-r, 8px); background: color-mix(in srgb, var(--color-bg-hover) 85%, transparent); height: var(--mm-ctl-h, 34px); box-sizing: border-box; }
.mm-cd__seg button { flex: 1; padding: 0 12px; border: none; border-radius: var(--mm-ctl-r-sm, 6px); background: transparent; color: var(--color-text-secondary); font: inherit; font-size: 13px; font-weight: 500; cursor: pointer; transition: background-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease, box-shadow var(--mm-t-fast) ease; }
.mm-cd__seg button:hover:not(.on) { color: var(--color-text-primary); }
.mm-cd__seg button.on { background: var(--color-bg-card); color: var(--color-brand); font-weight: 600; box-shadow: var(--shadow-sm); }
.mm-cd__hostline { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--color-text-secondary); }
.mm-cd__hostline i { font-size: 13px; color: var(--color-text-muted); }
.mm-cd__depts { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; padding: 10px 12px; border-radius: var(--radius-4); background: color-mix(in srgb, var(--color-bg-hover) 55%, transparent); }
.mm-cd__depts-label { font-size: 12px; color: var(--color-text-secondary); margin-inline-end: 2px; }
.mm-cd__dept {
  display: inline-flex; align-items: center; gap: 5px; height: 28px; padding: 0 10px; border-radius: var(--radius-pill);
  border: 1px solid var(--mm-line, var(--color-border)); background: var(--color-bg-card); color: var(--color-text-primary); font: inherit; font-size: 12.5px; cursor: pointer;
  transition: border-color .15s, background .15s, color .15s;
}
.mm-cd__dept i { font-size: 14px; color: var(--color-text-muted); }
.mm-cd__dept small { font-size: 11.5px; color: var(--color-text-secondary); font-variant-numeric: tabular-nums; }
.mm-cd__dept:hover { border-color: color-mix(in srgb, var(--color-brand) 45%, var(--color-border)); }
.mm-cd__dept.some { border-color: color-mix(in srgb, var(--color-brand) 40%, var(--color-border)); }
.mm-cd__dept.some i { color: var(--color-brand); }
.mm-cd__dept.all { border-color: var(--color-brand); background: color-mix(in srgb, var(--color-brand) 10%, var(--color-bg-card)); color: var(--color-brand); }
.mm-cd__dept.all i, .mm-cd__dept.all small { color: var(--color-brand); }
.mm-cd__dept:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 1px; }
.mm-cd__dept-more { font-size: 12px; }
.mm-grow { flex: 1; }
.mm-cd__none { margin: 6px 0; color: var(--color-text-secondary); font-size: 12.5px; }
.mm-cd__foot { display: flex; align-items: center; gap: 8px; padding: 14px 20px; border-top: 1px solid var(--mm-line-soft, var(--color-border-subtle)); flex-wrap: wrap; }
.spin { animation: mm-spin .85s linear infinite; }
@keyframes mm-spin { to { transform: rotate(360deg); } }
</style>
