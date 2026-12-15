<template>
  <div class="mm-sr" data-test="mm-roles">
    <header class="mm-sp__head">
      <div>
        <h3>{{ $t('角色权限') }}</h3>
        <p v-if="!orgManaged">{{ $t('菜单对所有人相同，按钮按角色显示；所有人都能新建项目、会议和任务。这里设的系统级角色只有两类：管理员（系统设置、切换当前身份）和管理层（看全公司的看板）；项目负责人、主持人、发言人、任务负责人、部门负责人、执行人都按项目 / 会议 / 任务自动产生。') }}</p>
      </div>
    </header>
    <p v-if="error" class="ss-note danger"><i class="ri-error-warning-line"></i>{{ error }}</p>

    <!-- 2.9.0：在组织里由「企业管理 → 工作台权限」决定，这里只说明、不能改 -->
    <div v-if="orgManaged" class="ss-note info mm-sr__org" data-test="mm-roles-org">
      <i class="ri-building-line" aria-hidden="true"></i>
      <div>
        <p>{{ $t('你的组织在「企业管理 → 工作台权限」里统一管理这个工作台，这里的管理员和管理层不起作用，也不能改。') }}</p>
        <ul>
          <li>{{ $t('页签：授权的范围选了哪些页面，就显示哪些（首页都有）。') }}</li>
          <li>{{ $t('管理员：「设置」页上的角色有「指派」的人（内置角色里是负责人），能进系统设置、切换当前身份。') }}</li>
          <li>{{ $t('看板：「看板」页上的角色有「读取明细」的人看全公司；其余只有部门负责人能看，看自己负责的部门。') }}</li>
        </ul>
      </div>
    </div>

    <div v-else class="mm-sr__cols">
      <section class="mm-sr__card">
        <h4>{{ $t('管理员（{n}）', { n: form.adminIds.length }) }}</h4>
        <p class="ss-muted">{{ $t('管理员可以进入系统设置、代办与演示时切换当前身份，也可以新建项目。至少保留一位。') }}</p>
        <PersonPicker v-model="form.adminIds" :people="people" :depts="depts" :max-height="260" />
      </section>
      <section class="mm-sr__card">
        <h4>{{ $t('管理层（{n}）', { n: form.managerIds.length }) }}</h4>
        <p class="ss-muted">{{ $t('能在「看板」里看全公司各部门、各任务的进展（管理员默认也能看）；部门负责人不用设，自动能看自己负责的部门。') }}</p>
        <PersonPicker v-model="form.managerIds" :people="people" :depts="depts" :max-height="260" />
      </section>
    </div>
    <p v-if="removingSelf && !orgManaged" class="ss-note warn"><i class="ri-alert-line"></i>{{ $t('你把自己从管理员里去掉了：保存后将无法再进入系统设置。') }}</p>
    <div v-if="!orgManaged" class="ss-actions">
      <button type="button" class="ss-btn primary" :disabled="busy || !dirty || !form.adminIds.length" data-test="mm-roles-save" @click="save"><i :class="busy ? 'ri-loader-4-line spin' : 'ri-save-line'"></i>{{ $t('保存') }}</button>
      <button v-if="dirty" type="button" class="ss-link" @click="reset">{{ $t('撤销修改') }}</button>
    </div>
  </div>
</template>

<script setup lang="ts">
/** 角色权限：管理员与管理层（settings.save；2.1.0 起所有人都能建项目，「可新建项目的人」不再需要） */
import { computed, reactive, ref, watch } from 'vue';
import type { MmDept, MmPerson, MmSettings } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import { useDialog } from '../../composables/useDialog';
import { useNotificationStore } from '../../stores/notification';
import PersonPicker from './PersonPicker.vue';
import { errorMessage, mm, mmBoot } from './shared';

const props = defineProps<{ settings: MmSettings; people: MmPerson[]; depts: MmDept[] }>();
const emit = defineEmits<{ (e: 'saved', s?: MmSettings): void }>();

const dialog = useDialog();
const notif = useNotificationStore();
const busy = ref(false);
const error = ref('');
const form = reactive({ adminIds: [] as string[], managerIds: [] as string[] });

const same = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));
const dirty = computed(() => !same(form.adminIds, props.settings.adminIds) || !same(form.managerIds, props.settings.managerIds ?? []));
const myId = computed(() => mmBoot.value?.me.person?.id || '');
/** 页签、管理员由企业管理决定（2.9.0） */
const orgManaged = computed(() => !!mmBoot.value?.me.orgPages);
const removingSelf = computed(() => !!myId.value && props.settings.adminIds.includes(myId.value) && !form.adminIds.includes(myId.value));

/**
 * 表单上一次是按哪份设置带出来的。设置对象每次刷新都是新的（别处保存、后台事件都会让设置页重拉）：
 * 原来设置一换就把两份名单都重置，刚勾的人没保存就没了。现在只把没动过的那份名单换成新值。
 */
let base = { adminIds: [...props.settings.adminIds], managerIds: [...(props.settings.managerIds ?? [])] };
function reset(): void {
  base = { adminIds: [...props.settings.adminIds], managerIds: [...(props.settings.managerIds ?? [])] };
  form.adminIds = [...base.adminIds];
  form.managerIds = [...base.managerIds];
}
reset();
watch(() => props.settings, (s) => {
  const next = { adminIds: [...s.adminIds], managerIds: [...(s.managerIds ?? [])] };
  for (const k of ['adminIds', 'managerIds'] as const) if (same(form[k], base[k])) form[k] = [...next[k]];
  base = next;
});

async function save(): Promise<void> {
  if (removingSelf.value && !(await dialog.confirm({ title: i18nT('去掉自己的管理员'), message: i18nT('保存后你将无法再进入系统设置，确定吗？'), danger: true }))) return;
  busy.value = true;
  error.value = '';
  try {
    const r = await mm<MmSettings>('settings.save', { patch: { adminIds: form.adminIds, managerIds: form.managerIds } });
    // 存进去了：表单里的不再算「没保存的修改」，接下来设置刷新时两份名单跟着已保存的值走
    base = { adminIds: [...form.adminIds], managerIds: [...form.managerIds] };
    notif.success(i18nT('角色权限已保存'));
    emit('saved', r);
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    busy.value = false;
  }
}
</script>

<style scoped>
.mm-sr { display: grid; gap: 16px; }
.mm-sp__head { display: flex; align-items: flex-start; gap: 16px; flex-wrap: wrap; }
.mm-sp__head > div:first-child { flex: 1; min-width: 260px; display: grid; gap: 6px; }
.mm-sp__head h3 { margin: 0; font-size: 18px; }
.mm-sp__head p { margin: 0; color: var(--color-text-secondary); font-size: 13px; line-height: 1.6; max-width: 80ch; }
.mm-sr__org { align-items: flex-start; }
.mm-sr__org p { margin: 0 0 6px; }
.mm-sr__org ul { margin: 0; padding-left: 18px; display: grid; gap: 4px; }
.mm-sr__cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 24px; }
.mm-sr__card { display: grid; gap: 8px; align-content: start; }
.mm-sr__card h4 { margin: 0; font-size: 14px; font-weight: 650; }
.mm-sr__card .ss-muted { margin: 0; }
.spin { animation: mm-sr-spin 1s linear infinite; }
@keyframes mm-sr-spin { to { transform: rotate(360deg); } }
</style>
