<template>
  <TModal :open="true" :title="$t('新建任务')" icon="ri-task-line" size="lg" @close="emit('close')">
    <div class="mm-tcd" data-test="mm-task-create-dialog">
      <label class="ss-field"><span>{{ $t('任务名称') }}</span><input v-model="form.title" type="text" maxlength="200" :placeholder="$t('如：主控芯片到货跟踪')" data-test="mm-tcd-title" /></label>
      <label class="ss-field"><span>{{ $t('交付标准') }}</span><textarea v-model="form.standard" rows="2" maxlength="2000" :placeholder="$t('做到什么程度算完成')" data-test="mm-tcd-standard"></textarea></label>

      <div class="mm-tcd__cols">
        <label class="ss-field"><span>{{ $t('截止日期') }}</span><input v-model="form.due" type="date" :min="today" data-test="mm-tcd-due" /></label>
        <label class="ss-field">
          <span>{{ $t('责任部门') }}</span>
          <select v-model="form.deptId" data-test="mm-tcd-dept">
            <option value="">{{ $t('请选择') }}</option>
            <option v-for="d in depts" :key="d.id" :value="d.id">{{ d.name }}</option>
          </select>
        </label>
      </div>

      <div class="mm-tcd__cols">
        <div class="mm-tcd__f">
          <span>{{ $t('部门负责人（接下这个任务的人）') }}</span>
          <small class="ss-muted">{{ defaultLeadText }}</small>
          <PersonPicker v-model="form.assigneeId" :people="people" :depts="depts" :multiple="false" :max-height="180" />
        </div>
        <div class="mm-tcd__f">
          <span>{{ $t('任务负责人（{n} 位）', { n: ownerIds.length }) }}</span>
          <small class="ss-muted">{{ $t('派活、验收、复核异议；你自己默认是任务负责人') }}</small>
          <PersonPicker v-model="form.ownerIds" :people="people" :depts="depts" :locked="meId ? [meId] : []" :locked-hint="$t('你')" :max-height="180" />
        </div>
      </div>

      <div class="mm-tcd__cols">
        <label class="ss-field">
          <span>{{ $t('关联项目（可不选）') }}</span>
          <select v-model="form.projectId" data-test="mm-tcd-project">
            <option value="">{{ $t('不挂项目') }}</option>
            <option v-for="p in projects" :key="p.id" :value="p.id">{{ p.name }}</option>
          </select>
        </label>
        <label class="ss-field">
          <span>{{ $t('关联会议（可不选）') }}</span>
          <select v-model="form.meetingId" data-test="mm-tcd-meeting">
            <option value="">{{ $t('不关联会议') }}</option>
            <option v-for="m in meetings" :key="m.id" :value="m.id">{{ m.title }}</option>
          </select>
        </label>
      </div>

      <section class="mm-tcd__support" data-test="mm-tcd-support">
        <header>
          <span><i class="ri-sparkling-2-line" aria-hidden="true"></i>{{ $t('任务理解与支持') }}</span>
          <small class="ss-muted">{{ $t('怎么理解、怎么做、注意什么、交付前自查什么；随任务一起下发给接收人') }}</small>
          <button type="button" class="ss-btn sm" :disabled="genBusy || !form.title.trim()" data-test="mm-tcd-support-gen" @click="generate">
            <i :class="genBusy ? 'ri-loader-4-line spin' : 'ri-magic-line'"></i>{{ form.support ? $t('重新生成') : $t('AI 生成建议') }}
          </button>
        </header>
        <textarea v-model="form.support" rows="7" maxlength="6000" :placeholder="$t('可以让 AI 生成后再改，也可以自己写；不填也能建')" data-test="mm-tcd-support-text"></textarea>
        <p v-if="genError" class="ss-note warn"><i class="ri-alert-line"></i>{{ genError }}</p>
      </section>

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
 * 「任务理解与支持」可以让 AI 生成（task.support.generate，不保存）再改，随 task.create 一起提交。
 */
import { computed, onMounted, reactive, ref } from 'vue';
import type { MmDept, MmPerson, MmTaskView } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import TModal from '../../components/TModal.vue';
import PersonPicker from './PersonPicker.vue';
import { errorMessage, mm, mmBoot } from './shared';

const emit = defineEmits<{ (e: 'close'): void; (e: 'created', t: MmTaskView): void }>();

const meId = computed(() => mmBoot.value?.me.person?.id || '');
const people = ref<MmPerson[]>([]);
const depts = ref<MmDept[]>([]);
const projects = ref<Array<{ id: string; name: string }>>([]);
const meetings = ref<Array<{ id: string; title: string }>>([]);
const busy = ref(false);
const error = ref('');
const genBusy = ref(false);
const genError = ref('');

const ymdOf = (d: Date): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = ymdOf(new Date());
const inAWeek = ymdOf(new Date(Date.now() + 7 * 86_400_000));

const form = reactive({
  title: '', standard: '', due: inAWeek, deptId: '', assigneeId: '', ownerIds: [] as string[],
  projectId: '', meetingId: '', support: '',
});
const ownerIds = computed(() => [...new Set([...(meId.value ? [meId.value] : []), ...form.ownerIds])]);
const canSubmit = computed(() => !!form.title.trim() && !!form.due && !!form.deptId);

/** 不选部门负责人时会给谁：通讯录里这个部门的第一位在职负责人 */
const defaultLeadText = computed(() => {
  if (form.assigneeId) return i18nT('已指定');
  const d = depts.value.find((x) => x.id === form.deptId);
  if (!d) return i18nT('先选责任部门；不选人就给部门的负责人');
  const lead = (d.leaderIds || []).map((id) => people.value.find((p) => p.id === id)).find((p) => p && !p.left);
  return lead ? i18nT('不选就给部门负责人 {name}', { name: lead.name }) : i18nT('这个部门还没设负责人，请直接选人');
});

onMounted(async () => {
  if (meId.value) form.ownerIds = [meId.value];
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

async function generate(): Promise<void> {
  genBusy.value = true;
  genError.value = '';
  try {
    const r = await mm<{ support: string }>('task.support.generate', {
      title: form.title, standard: form.standard, due: form.due, deptId: form.deptId, meetingId: form.meetingId,
    });
    form.support = r?.support || '';
  } catch (e) {
    genError.value = errorMessage(e);
  } finally {
    genBusy.value = false;
  }
}

async function submit(): Promise<void> {
  busy.value = true;
  error.value = '';
  try {
    const t = await mm<MmTaskView>('task.create', {
      title: form.title.trim(), standard: form.standard.trim(), due: form.due, deptId: form.deptId,
      ...(form.assigneeId ? { assigneeId: form.assigneeId } : {}),
      ownerIds: ownerIds.value, projectId: form.projectId, meetingId: form.meetingId,
      support: form.support.trim(),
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
.mm-tcd__f { display: grid; gap: 6px; align-content: start; font-size: 13px; }
.mm-tcd__f > span { font-weight: 600; }
.mm-tcd__f small { margin: 0; font-size: 12px; }
.mm-tcd__support { display: grid; gap: 8px; padding: 12px; border: 1px solid var(--color-border-subtle); border-radius: var(--radius-4); background: color-mix(in srgb, var(--color-brand) 4%, var(--color-bg-card)); }
.mm-tcd__support header { display: flex; align-items: center; gap: 8px 10px; flex-wrap: wrap; }
.mm-tcd__support header > span { display: inline-flex; align-items: center; gap: 6px; font-weight: 600; font-size: 13.5px; }
.mm-tcd__support header > small { flex: 1; min-width: 200px; font-size: 12px; }
.mm-tcd__support textarea { width: 100%; box-sizing: border-box; font-size: 13px; line-height: 1.6; resize: vertical; }
.spin { animation: mm-tcd-spin 1s linear infinite; }
@keyframes mm-tcd-spin { to { transform: rotate(360deg); } }
</style>
