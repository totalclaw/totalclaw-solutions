<template>
  <div class="mm-ssp" :data-test="`mm-seg-speaker-${segmentId}`">
    <PersonSearchSelect
      v-model="pickValue"
      class="mm-ssp__select"
      :people="people"
      :extras="speakers"
      :extras-label="$t('本场发言人 / 非员工')"
      :exclude="takenIds"
      :aria-label="$t('这段的发言人')"
      :data-test="`mm-seg-speaker-pick-${segmentId}`"
    />
    <input
      v-if="pick === 'external:'"
      v-model="extName"
      type="text"
      class="mm-ssp__ext"
      maxlength="40"
      :placeholder="$t('称呼，例如「客户 王总」')"
      :aria-label="$t('外部人员的称呼')"
      :data-test="`mm-seg-speaker-ext-${segmentId}`"
      @keydown.enter="onExtEnter"
    />
    <button type="button" class="ss-btn sm primary" :disabled="busy || !changed" :data-test="`mm-seg-speaker-save-${segmentId}`" @click="save">
      <i :class="busy ? 'ri-loader-4-line spin' : 'ri-check-line'"></i>{{ $t('改给这个人') }}
    </button>
    <button type="button" class="ss-link" @click="emit('done', false)">{{ $t('取消') }}</button>
    <p v-if="error" class="ss-note danger"><i class="ri-error-warning-line"></i>{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
/**
 * 会议详情 · 逐段改发言人（主持人，定稿前）：改给本场已有的发言人、任意一位员工、外部人员（填称呼，同名的并到一起）
 * 或标为无效 / 杂音（meeting.segment.speaker）。
 */
import { computed, onMounted, ref } from 'vue';
import { t as i18nT } from '../../i18n';
import { errorMessage, mm, mmBoot } from './shared';
import { askReconfirm, reconfirmAsk } from './mmConfirm';
import { loadPeople, speakerName, type MmMeetingDetail, type MmPeople } from './meetingUi';
import PersonSearchSelect, { type PersonPickExtra } from './PersonSearchSelect.vue';

const props = defineProps<{ detail: MmMeetingDetail; segmentId: string }>();
const emit = defineEmits<{ (e: 'done', changed: boolean): void }>();

const m = computed(() => props.detail.meeting);
const current = computed(() => m.value.segments.find((s) => s.id === props.segmentId)?.speakerLabel || '');
const pick = ref(`label:${current.value}`);
const extName = ref('');
const busy = ref(false);
const error = ref('');
const people = ref<MmPeople>({ depts: [], people: [] });

/** 本场已有的发言人（按标签选；值 = label:S1），再加「新的外部人员」「无效 / 杂音」 */
const speakers = computed<PersonPickExtra[]>(() => {
  const list: PersonPickExtra[] = m.value.speakers.map((s) => ({
    value: `label:${s.label}`,
    label: s.kind === 'external' ? i18nT('{name}（外部人员）', { name: s.externalName || s.label })
      : s.kind === 'ignored' ? i18nT('无效 / 杂音')
        : s.personId ? i18nT('{p0}（{p1}）', { p0: speakerName(props.detail, s.label), p1: s.label }) : s.label,
    sub: s.personId ? props.detail.names[s.personId]?.deptName || '' : '',
  }));
  list.push({ value: 'external:', label: i18nT('新的外部人员（客户 / 嘉宾）…'), sub: i18nT('填称呼') });
  if (!m.value.speakers.some((s) => s.kind === 'ignored')) list.push({ value: 'ignored:', label: i18nT('无效 / 杂音'), sub: i18nT('不进纪要正文、不用确认') });
  return list;
});
/** 本场已经有标签的人不在员工里重复列 */
const takenIds = computed(() => m.value.speakers.filter((s) => !s.kind).map((s) => s.personId).filter(Boolean) as string[]);
/** 选人框的值：发言人标签 / 外部 / 杂音原样（label:S1 / external: / ignored:），员工是 personId；内部 pick 统一成 前缀:值 */
const pickValue = computed({
  get: () => (pick.value.startsWith('person:') ? pick.value.slice('person:'.length) : pick.value),
  set: (v: string) => { pick.value = !v ? '' : /^(label|external|ignored):/.test(v) ? v : `person:${v}`; },
});
const changed = computed(() => {
  if (!pick.value || pick.value === `label:${current.value}`) return false;
  if (pick.value === 'external:') return !!extName.value.trim();
  return true;
});

/** 称呼框里按回车提交；输入法正在拼字时的回车是确认候选字（这时称呼还没进输入框），不提交 */
function onExtEnter(ev: KeyboardEvent): void {
  if (ev.isComposing || ev.keyCode === 229) return;
  void save();
}
async function save(): Promise<void> {
  if (!changed.value || busy.value) return;
  const i = pick.value.indexOf(':');
  const [kind, value] = [pick.value.slice(0, i), pick.value.slice(i + 1)];
  const target = kind === 'label' ? { label: value }
    : kind === 'external' ? { external: extName.value.trim() }
      : kind === 'ignored' ? { ignored: true }
        : { personId: value };
  // 改到已确认的人名下：主持人选要不要请他重新确认（2026-12-05 规则 2）
  const owner = kind === 'person' ? value : kind === 'label' ? m.value.speakers.find((s) => s.label === value && !s.kind)?.personId : undefined;
  let reconfirm: boolean | undefined;
  const ask = reconfirmAsk(m.value, owner, mmBoot.value?.me?.person?.id);
  if (ask && owner) {
    const name = props.detail.names[owner]?.name || people.value.people.find((p) => p.id === owner)?.name || owner;
    const r = await askReconfirm(name, ask, 'speaker', m.value.status === 'pending_review');
    if (r === null) return;
    reconfirm = r;
  }
  busy.value = true;
  error.value = '';
  try {
    await mm('meeting.segment.speaker', { id: m.value.id, segmentId: props.segmentId, ...target, ...(reconfirm === undefined ? {} : { reconfirm }) });
    emit('done', true);
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    busy.value = false;
  }
}

onMounted(async () => {
  try { people.value = await loadPeople(); } catch (e) { error.value = errorMessage(e); }
});
</script>

<style scoped>
.mm-ssp { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin-top: 4px; }
.mm-ssp__select { flex: 0 1 300px; max-width: 100%; }
.mm-ssp__ext { flex: 0 1 200px; min-width: 150px; height: var(--mm-ctl-h-sm, 30px); padding: 0 10px; border-radius: var(--mm-ctl-r-sm, 6px); border: 1px solid var(--mm-line, var(--color-border)); background: var(--mm-ctl-bg, var(--color-bg-input)); color: var(--color-text-primary); font: inherit; font-size: 12.5px; }
.mm-ssp__ext:focus { outline: none; border-color: var(--color-brand); background: var(--mm-ctl-bg-focus, var(--color-bg-card)); box-shadow: var(--mm-ring); }
.mm-ssp .ss-note { flex-basis: 100%; margin: 0; }
.spin { animation: mm-ssp-spin 1s linear infinite; }
@keyframes mm-ssp-spin { to { transform: rotate(360deg); } }
</style>
