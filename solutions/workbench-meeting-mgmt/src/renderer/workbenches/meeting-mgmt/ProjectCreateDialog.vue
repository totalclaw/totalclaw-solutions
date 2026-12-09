<template>
  <TModal :open="open" :title="$t('新建项目')" icon="ri-folder-add-line" size="lg" @close="onShellClose">
    <div ref="formEl" class="mm-pcd" data-test="mm-project-create">
      <label class="ss-field"><span>{{ $t('项目名称') }}</span><input v-model="form.name" type="text" maxlength="60" :placeholder="$t('如：A2 量产导入项目')" data-test="mm-pc-name" /></label>
      <label class="ss-field"><span>{{ $t('项目说明') }}</span><textarea v-model="form.desc" rows="3" :placeholder="$t('项目目标、范围、关键节点')" data-test="mm-pc-desc"></textarea></label>
      <!-- 负责人默认是你、成员之后会自动加入：都收成一行选人框，要改再点开搜（不再常开两整棵通讯录） -->
      <div class="mm-pcd__cols">
        <div class="mm-pcd__f">
          <span>{{ $t('项目负责人') }}</span>
          <PersonSearchSelect :model-value="form.ownerId" :people="peopleData" :aria-label="$t('项目负责人')" data-test="mm-pc-owner" @update:model-value="setOwner" />
        </div>
        <div class="mm-pcd__f">
          <span>{{ $t('项目成员（{n} 人）', { n: memberIds.length }) }}</span>
          <PersonSearchSelect
            v-model:values="form.extraMemberIds"
            multiple
            :people="peopleData"
            :exclude="form.ownerId ? [form.ownerId] : []"
            :placeholder="$t('添加成员（可选）')"
            :aria-label="$t('项目成员')"
            data-test="mm-pc-members"
          />
        </div>
      </div>
      <p class="ss-muted">{{ $t('项目负责人自动成为成员；之后会议的主持人、参会人、任务负责人和接收任务的部门负责人也会自动加入。') }}</p>
      <p v-if="error" class="ss-note danger"><i class="ri-error-warning-line"></i>{{ error }}</p>
    </div>
    <template #footer>
      <button type="button" class="ss-btn" @click="emit('close')">{{ $t('取消') }}</button>
      <button type="button" class="ss-btn primary" :disabled="busy || !form.name.trim() || !form.ownerId" data-test="mm-pc-submit" @click="submit">
        <i :class="busy ? 'ri-loader-4-line spin' : 'ri-check-line'"></i>{{ $t('创建项目') }}
      </button>
    </template>
  </TModal>
</template>

<script setup lang="ts">
/**
 * 新建项目弹窗：名称、说明、项目负责人、项目成员（project.create）
 * 渐进式披露（2.1.1）：负责人默认是你、成员之后开会派任务会自动加入，两个都收成一行选人框。
 */
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue';
import type { MmDept, MmPerson, MmProject } from '../../../shared/meetingMgmt/types';
import TModal from '../../components/TModal.vue';
import PersonSearchSelect from './PersonSearchSelect.vue';
import { errorMessage, mm, mmBoot } from './shared';

const props = defineProps<{ open: boolean }>();
const emit = defineEmits<{ (e: 'close'): void; (e: 'created', p: MmProject): void }>();

const people = ref<MmPerson[]>([]);
const depts = ref<MmDept[]>([]);
const busy = ref(false);
const error = ref('');
/** extraMemberIds：负责人以外的成员（负责人总是成员，不在这里选） */
const form = reactive({ name: '', desc: '', ownerId: '', extraMemberIds: [] as string[] });
const peopleData = computed(() => ({ depts: depts.value, people: people.value }));

/** 提交的成员 = 负责人 + 另外选的 */
const memberIds = computed(() => [...new Set([...(form.ownerId ? [form.ownerId] : []), ...form.extraMemberIds])]);

/** 换负责人：新负责人不再算「另外选的」；原负责人留下当成员（和以前一样，换了负责人原来的人不会被踢出去） */
function setOwner(id: string): void {
  const old = form.ownerId;
  if (!id || id === old) return;
  form.ownerId = id;
  const rest = form.extraMemberIds.filter((x) => x !== id);
  form.extraMemberIds = old && !rest.includes(old) ? [old, ...rest] : rest;
}

watch(() => props.open, async (open) => {
  if (!open) return;
  const me = mmBoot.value?.me.person?.id || '';
  Object.assign(form, { name: '', desc: '', ownerId: me, extraMemberIds: [] });
  error.value = '';
  try {
    const r = await mm<{ depts: MmDept[]; people: MmPerson[] }>('people.list');
    people.value = r?.people ?? [];
    depts.value = r?.depts ?? [];
  } catch (e) {
    error.value = errorMessage(e);
  }
}, { immediate: true });

/**
 * 外壳（宿主的通用弹层）点遮罩认的是 click、Esc 不看输入法：在输入框里拖选文字拖到遮罩上松手、拼字时按 Esc 取消候选字，
 * 都会把弹窗关掉，重新打开表单是空的。外壳是全应用共用的，这里自己挡这两种误关：
 * 记下最近一次操作是不是「鼠标按在表单里」或「拼字时的按键」，是的话外壳紧跟着发来的关闭不算。
 * （点遮罩、点 ×、平时按 Esc 之前都会先有一次不在表单里的按下 / 不在拼字的按键，照常关；「取消」按钮不经过外壳。）
 */
const formEl = ref<HTMLElement | null>(null);
let holdOpen = false;
function onDocDown(ev: MouseEvent): void {
  holdOpen = !!formEl.value && ev.target instanceof Node && formEl.value.contains(ev.target);
}
function onDocKey(ev: KeyboardEvent): void {
  holdOpen = ev.isComposing || ev.keyCode === 229;
}
function onShellClose(): void {
  if (!holdOpen) emit('close');
}
function watchGestures(on: boolean): void {
  document.removeEventListener('mousedown', onDocDown, true);
  document.removeEventListener('keydown', onDocKey, true);
  holdOpen = false;
  if (!on) return;
  document.addEventListener('mousedown', onDocDown, true);
  document.addEventListener('keydown', onDocKey, true);
}
watch(() => props.open, (open) => watchGestures(open), { immediate: true });
onBeforeUnmount(() => watchGestures(false));

async function submit(): Promise<void> {
  busy.value = true;
  error.value = '';
  try {
    const p = await mm<MmProject>('project.create', { name: form.name.trim(), desc: form.desc.trim(), ownerId: form.ownerId, memberIds: memberIds.value });
    emit('created', p);
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    busy.value = false;
  }
}
</script>

<style scoped>
.mm-pcd { display: grid; gap: 14px; }
.mm-pcd__cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr)); gap: 14px; }
.mm-pcd .ss-muted { margin: 0; }
.mm-pcd__f { display: grid; gap: 6px; align-content: start; font-size: 12.5px; }
.mm-pcd__f > span { color: var(--color-text-secondary); }
.spin { animation: mm-pcd-spin 1s linear infinite; }
@keyframes mm-pcd-spin { to { transform: rotate(360deg); } }
</style>
