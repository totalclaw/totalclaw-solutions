<template>
  <div class="mm-pc">
    <button v-if="!open" type="button" class="ss-btn sm mm-pc__run" data-test="mm-assist-precheck-run" @click="run">
      <i class="ri-sparkling-2-line" aria-hidden="true"></i>{{ $t('终审前检查') }}
    </button>
    <AssistCard
      v-else
      :title="$t('终审前检查')"
      :busy="busy"
      :busy-text="$t('AI 正在核对纪要…')"
      :error="error"
      can-regenerate
      closable
      test-id="mm-assist-precheck"
      @regenerate="run"
      @close="close"
    >
      <template v-if="r">
        <p v-if="!r.items.length" class="mm-pc__ok" data-test="mm-assist-precheck-ok"><i class="ri-checkbox-circle-line" aria-hidden="true"></i>{{ $t('没发现问题') }}</p>
        <ul v-else class="mm-pc__list">
          <li v-for="(it, i) in r.items" :key="i" :data-test="`mm-assist-precheck-item-${i}`">
            <span class="mm-pc__kind" :class="it.kind">{{ kindLabel(it.kind) }}</span>
            <span class="mm-pc__text">{{ it.text }}</span>
            <span v-if="it.decisionId || it.segmentIds.length" class="mm-pc__jumps">
              <button
                v-if="decisionOf(it.decisionId)"
                type="button"
                class="mm-cite"
                :disabled="!decisionOf(it.decisionId)!.segmentIds.length"
                :title="decisionOf(it.decisionId)!.text"
                :data-test="`mm-assist-precheck-decision-${it.decisionId}`"
                @click="jumpDecision(it.decisionId!)"
              ><i class="ri-flag-line" aria-hidden="true"></i><q>{{ $t('决议：{text}', { text: short(decisionOf(it.decisionId)!.text) }) }}</q></button>
              <button
                v-for="sid in it.segmentIds.filter((x) => segById.has(x))"
                :key="sid"
                type="button"
                class="mm-cite"
                :title="segById.get(sid)!.text"
                :data-test="`mm-cite-${sid}`"
                @click="emit('jump', sid)"
              ><i class="ri-chat-quote-line" aria-hidden="true"></i><span>{{ segHead(sid) }}</span><q>{{ short(segById.get(sid)!.text) }}</q></button>
            </span>
          </li>
        </ul>
      </template>
      <template #footer>
        <small class="ss-muted">{{ $t('只是提醒；要改就改那一段或退回给发言人，审核通过还是用原来的按钮') }}</small>
      </template>
    </AssistCard>
  </div>
</template>

<script setup lang="ts">
/**
 * 终审前检查（2.2.0 智能体助手，只出建议）：主持人终审时点了才调 assist.meeting.precheck，
 * 列出决议没有负责人、日期 / 数字对不上、发言人没把握、有人说不是自己说的等问题，每条能跳到对应的段落 / 决议。
 * 不改任何数据：通过、退回、修改都还是原来的按钮。换会议时结果清掉。
 */
import { computed, ref, watch } from 'vue';
import type { MmAssistPrecheck, MmAssistPrecheckItem, MmDecision, MmSegment } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import { errorMessage, fmtClock, mm } from './shared';
import { speakerName, type MmMeetingDetail } from './meetingUi';
import AssistCard from './AssistCard.vue';

const props = defineProps<{ detail: MmMeetingDetail }>();
const emit = defineEmits<{ (e: 'jump', segmentId: string): void }>();

const KIND_LABEL: Record<MmAssistPrecheckItem['kind'], string> = {
  decision_no_owner: i18nT('决议没有负责人'),
  date_conflict: i18nT('日期对不上'),
  number_conflict: i18nT('数字对不上'),
  speaker_uncertain: i18nT('发言人没把握'),
  segment_disputed: i18nT('有人说不是自己说的'),
  other: i18nT('其它'),
};

const open = ref(false);
const busy = ref(false);
const error = ref('');
const r = ref<MmAssistPrecheck | null>(null);
let seq = 0;

const segById = computed(() => new Map<string, MmSegment>(props.detail.meeting.segments.map((s) => [s.id, s])));
const decisionById = computed(() => new Map<string, MmDecision>(props.detail.meeting.decisions.map((x) => [x.id, x])));

function kindLabel(k: string): string { return KIND_LABEL[k as MmAssistPrecheckItem['kind']] || KIND_LABEL.other; }
function decisionOf(id: string | undefined): MmDecision | undefined { return id ? decisionById.value.get(id) : undefined; }
function short(text: string | undefined, max = 30): string {
  const t = String(text || '').trim();
  return t.length > max ? `${t.slice(0, max)}…` : t;
}
function segHead(id: string): string {
  const s = segById.value.get(id);
  return s ? `${speakerName(props.detail, s.speakerLabel)} · ${fmtClock(s.start)}` : id;
}
/** 决议在纪要里不单列：跳到它依据的第一段 */
function jumpDecision(id: string): void {
  const sid = decisionOf(id)?.segmentIds.find((x) => segById.value.has(x));
  if (sid) emit('jump', sid);
}

async function run(): Promise<void> {
  const my = ++seq;
  open.value = true;
  busy.value = true;
  error.value = '';
  try {
    const res = await mm<MmAssistPrecheck>('assist.meeting.precheck', { id: props.detail.meeting.id });
    if (my !== seq) return;
    const items = Array.isArray(res?.items) ? res.items : [];
    r.value = { items: items.filter(Boolean).map((it) => ({ ...it, segmentIds: Array.isArray(it.segmentIds) ? it.segmentIds : [] })) };
  } catch (e) {
    if (my === seq) error.value = errorMessage(e);
  } finally {
    if (my === seq) busy.value = false;
  }
}
function close(): void {
  seq++;
  open.value = false;
  busy.value = false;
  error.value = '';
  r.value = null;
}
watch(() => props.detail.meeting.id, close);
</script>

<style scoped>
.mm-pc { display: grid; gap: 8px; min-width: 0; }
.mm-pc__run { justify-self: start; display: inline-flex; align-items: center; gap: 5px; }
.mm-pc__ok { margin: 0; display: inline-flex; align-items: center; gap: 6px; color: var(--color-success); }
.mm-pc__list { margin: 0; padding: 0; list-style: none; display: grid; gap: 8px; }
.mm-pc__list li { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; line-height: 1.6; }
.mm-pc__kind { padding: 0 8px; border-radius: var(--radius-2); font-size: 11.5px; line-height: 20px; font-weight: 600; white-space: nowrap; background: color-mix(in srgb, var(--color-warning) 16%, transparent); color: var(--color-warning); }
.mm-pc__kind.other { background: var(--color-bg-hover); color: var(--color-text-secondary); }
.mm-pc__text { flex: 1 1 240px; min-width: 0; }
.mm-pc__jumps { display: flex; flex-wrap: wrap; gap: 4px; width: 100%; }
.mm-cite { display: inline-flex; align-items: center; gap: 4px; max-width: 100%; min-width: 0; padding: 1px 8px; border: 1px solid var(--color-border); border-radius: var(--radius-pill); background: var(--color-bg-card); color: var(--color-text-secondary); font: inherit; font-size: 12px; line-height: 20px; cursor: pointer; }
.mm-cite:hover:not(:disabled), .mm-cite:focus-visible { color: var(--color-brand); border-color: color-mix(in srgb, var(--color-brand) 50%, var(--color-border)); outline: none; }
.mm-cite:disabled { cursor: default; opacity: .7; }
.mm-cite q { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 260px; color: var(--color-text-primary); }
</style>
