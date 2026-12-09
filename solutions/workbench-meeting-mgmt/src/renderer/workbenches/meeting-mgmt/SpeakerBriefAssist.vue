<template>
  <div class="mm-ab">
    <button v-if="!open" type="button" class="ss-btn sm mm-ab__run" data-test="mm-assist-brief-run" @click="run">
      <i class="ri-sparkling-2-line" aria-hidden="true"></i>{{ $t('AI 帮我过一遍我的发言') }}
    </button>
    <AssistCard
      v-else
      :title="$t('我的发言要点')"
      :busy="busy"
      :busy-text="$t('AI 正在读你的发言…')"
      :error="error"
      can-regenerate
      closable
      test-id="mm-assist-brief"
      @regenerate="run"
      @close="close"
    >
      <template v-if="r">
        <section class="mm-ab__sec" data-test="mm-assist-brief-points">
          <h5>{{ $t('我说的要点') }}</h5>
          <p v-if="!r.points.length" class="ss-muted">{{ $t('没有找到要点') }}</p>
          <ul v-else>
            <li v-for="(p, i) in r.points" :key="`p${i}`">
              <span>{{ p.text }}</span>
              <span v-if="p.citations.length" class="mm-cites">
                <button v-for="(c, j) in p.citations" :key="j" type="button" class="mm-cite" :title="c.quote" :data-test="`mm-cite-${c.segmentId}`" @click="emit('jump', c.segmentId)">
                  <i class="ri-chat-quote-line" aria-hidden="true"></i><span>{{ citeHead(c) }}</span><q>{{ short(c.quote) }}</q>
                </button>
              </span>
            </li>
          </ul>
        </section>
        <section class="mm-ab__sec" data-test="mm-assist-brief-assigned">
          <h5>{{ $t('交给我的事') }}</h5>
          <p v-if="!r.assigned.length" class="ss-muted">{{ $t('会上没有交给你的事') }}</p>
          <ul v-else>
            <li v-for="(p, i) in r.assigned" :key="`a${i}`">
              <span>{{ p.text }}</span>
              <span v-if="p.citations.length" class="mm-cites">
                <button v-for="(c, j) in p.citations" :key="j" type="button" class="mm-cite" :title="c.quote" :data-test="`mm-cite-${c.segmentId}`" @click="emit('jump', c.segmentId)">
                  <i class="ri-chat-quote-line" aria-hidden="true"></i><span>{{ citeHead(c) }}</span><q>{{ short(c.quote) }}</q>
                </button>
              </span>
            </li>
          </ul>
        </section>
        <section v-if="r.suspicious.length" class="mm-ab__sec" data-test="mm-assist-brief-suspicious">
          <h5>{{ $t('建议重点核对') }}</h5>
          <ul>
            <li v-for="s in r.suspicious" :key="s.segmentId">
              <button type="button" class="mm-cite warn" :data-test="`mm-assist-brief-check-${s.segmentId}`" @click="emit('jump', s.segmentId)">
                <i class="ri-focus-3-line" aria-hidden="true"></i><span>{{ segHead(s.segmentId) }}</span><q v-if="segText(s.segmentId)">{{ short(segText(s.segmentId)) }}</q>
              </button>
              <small class="mm-ab__why">{{ s.reason }}</small>
            </li>
          </ul>
        </section>
      </template>
      <template #footer>
        <small class="ss-muted">{{ $t('只是帮你过一遍；有错直接改那一段，核对完点上方的「确认我的发言」') }}</small>
      </template>
    </AssistCard>
  </div>
</template>

<script setup lang="ts">
/**
 * 发言确认前的「AI 帮我过一遍我的发言」（2.2.0 智能体助手，只出草稿）：
 * 点了才调 assist.meeting.brief，列出我说的要点、交给我的事（都带原话引用）和建议重点核对的段落。
 * 点引用 / 核对项 = 在下面的发言里定位并高亮那一段（emit jump，由会议详情传给发言列表）。
 * 不改任何数据：确认还是用原来的「确认我的发言」。换会议时结果清掉。
 */
import { computed, ref, watch } from 'vue';
import type { MmAssistCitation, MmAssistSpeakerBrief, MmSegment } from '../../../shared/meetingMgmt/types';
import { errorMessage, fmtClock, mm } from './shared';
import { speakerName, type MmMeetingDetail } from './meetingUi';
import AssistCard from './AssistCard.vue';

const props = defineProps<{ detail: MmMeetingDetail }>();
const emit = defineEmits<{ (e: 'jump', segmentId: string): void }>();

const open = ref(false);
const busy = ref(false);
const error = ref('');
const r = ref<MmAssistSpeakerBrief | null>(null);
let seq = 0;

const segById = computed(() => new Map<string, MmSegment>(props.detail.meeting.segments.map((s) => [s.id, s])));

function short(text: string | undefined, max = 36): string {
  const t = String(text || '').trim();
  return t.length > max ? `${t.slice(0, max)}…` : t;
}
function segHead(id: string): string {
  const s = segById.value.get(id);
  return s ? `${speakerName(props.detail, s.speakerLabel)} · ${fmtClock(s.start)}` : id;
}
function segText(id: string): string { return segById.value.get(id)?.text || ''; }
function citeHead(c: MmAssistCitation): string {
  const s = segById.value.get(c.segmentId);
  const who = c.speakerName || (s ? speakerName(props.detail, s.speakerLabel) : '');
  const at = typeof c.start === 'number' ? c.start : s?.start;
  return [who, typeof at === 'number' ? fmtClock(at) : ''].filter(Boolean).join(' · ');
}

function normalize(x: Partial<MmAssistSpeakerBrief> | null | undefined): MmAssistSpeakerBrief {
  const items = (v: unknown) => (Array.isArray(v) ? v : []).map((p: any) => ({ text: String(p?.text || ''), citations: Array.isArray(p?.citations) ? p.citations : [] }));
  return {
    points: items(x?.points),
    assigned: items(x?.assigned),
    suspicious: (Array.isArray(x?.suspicious) ? x!.suspicious : []).filter((s) => s && s.segmentId),
  };
}

async function run(): Promise<void> {
  const my = ++seq;
  open.value = true;
  busy.value = true;
  error.value = '';
  try {
    const res = await mm<MmAssistSpeakerBrief>('assist.meeting.brief', { id: props.detail.meeting.id });
    if (my !== seq) return;
    r.value = normalize(res);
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
.mm-ab { display: grid; gap: 8px; min-width: 0; }
.mm-ab__run { justify-self: start; display: inline-flex; align-items: center; gap: 5px; }
.mm-ab__sec { display: grid; gap: 4px; }
.mm-ab__sec h5 { margin: 4px 0 0; font-size: 12.5px; color: var(--color-text-secondary); font-weight: 700; }
.mm-ab__sec ul { margin: 0; padding-inline-start: 18px; display: grid; gap: 6px; }
.mm-ab__sec li { line-height: 1.6; }
.mm-ab__why { display: block; color: var(--color-text-secondary); font-size: 12px; }
.mm-cites { display: inline-flex; flex-wrap: wrap; gap: 4px; margin-inline-start: 6px; vertical-align: middle; }
.mm-cite { display: inline-flex; align-items: center; gap: 4px; max-width: 100%; min-width: 0; padding: 1px 8px; border: 1px solid var(--color-border); border-radius: var(--radius-pill); background: var(--color-bg-card); color: var(--color-text-secondary); font: inherit; font-size: 12px; line-height: 20px; cursor: pointer; }
.mm-cite:hover, .mm-cite:focus-visible { color: var(--color-brand); border-color: color-mix(in srgb, var(--color-brand) 50%, var(--color-border)); outline: none; }
.mm-cite.warn { border-color: color-mix(in srgb, var(--color-warning) 45%, var(--color-border)); }
.mm-cite q { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 260px; color: var(--color-text-primary); }
</style>
