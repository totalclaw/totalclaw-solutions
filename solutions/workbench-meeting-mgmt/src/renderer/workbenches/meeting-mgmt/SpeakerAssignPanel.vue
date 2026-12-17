<template>
  <section ref="rootEl" class="mm-sa" :class="{ quiet: correcting, flat: inDialog }" data-test="mm-speaker-assign">
    <header class="mm-sa__head">
      <h4 v-if="!inDialog">{{ correcting ? $t('更正发言人') : $t('指认发言人') }}</h4>
      <span class="ss-muted">{{ correcting ? $t('声纹认错了：试听后整组改给正确的人；只是个别段认错，在下面的纪要里逐段改') : unknown.length ? $t('{n} 位没认出来 · 试听片段后选人；客户、嘉宾标「外部人员」，杂音标「无效」', { n: unknown.length }) : $t('发言人都已认出') }}</span>
      <span class="mm-grow"></span>
      <button v-if="correcting && !inDialog" type="button" class="ss-link" :aria-expanded="open" data-test="mm-speaker-toggle" @click="open = !open">{{ open ? $t('收起') : $t('展开') }}<i :class="open ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'"></i></button>
    </header>
    <p v-if="!detail.my.isHost && !correcting" class="ss-note"><i class="ri-time-line"></i>{{ $t('等待主持人 {name} 指认发言人', { name: hostName }) }}</p>

    <template v-if="open">
    <article v-for="s in rows" :key="s.label" class="mm-sa__row" :class="{ unknown: !isResolved(s), ignored: s.kind === 'ignored' }" :data-test="`mm-speaker-${s.label}`">
      <div class="mm-sa__who">
        <span class="mm-sa__label">{{ s.label }}</span>
        <small>{{ $t('{n} 段 · 约 {t}', { n: s.count, t: fmtClock(s.seconds) }) }}</small>
        <span v-if="s.uncertain" class="ss-chip warn mm-sa__unsure-chip" :data-test="`mm-speaker-uncertain-${s.label}`">{{ $t('零散短句') }}</span>
      </div>
      <div class="mm-sa__sample">
        <p v-if="s.uncertain && !isResolved(s)" class="ss-note warn mm-sa__unsure" :data-test="`mm-speaker-uncertain-hint-${s.label}`"><i class="ri-error-warning-line"></i>{{ $t('这些是声音太短、和本场谁都不像的零散短句，系统分不清是谁，可能来自不同的人。请逐段试听，在下面的纪要里逐段改发言人；都是杂音就整组标「无效」。') }}</p>
        <p v-for="(x, i) in s.samples" :key="i">{{ x }}</p>
        <audio v-if="clips[s.label]" :src="clips[s.label]" controls autoplay preload="auto" class="mm-sa__audio" @play="pauseOtherAudio($event.target)"></audio>
      </div>
      <div class="mm-sa__ops">
        <!-- 文字记录导入的会议没有录音，不给「试听」（B-105） -->
        <button v-if="hasAudio" type="button" class="ss-btn sm" :disabled="!!clipBusy[s.label]" :data-test="`mm-speaker-clip-${s.label}`" @click="listen(s.label)">
          <i :class="clipBusy[s.label] ? 'ri-loader-4-line spin' : 'ri-play-circle-line'"></i>{{ $t('试听') }}
        </button>
        <button
          type="button"
          class="ss-btn sm"
          :disabled="!hasAudio || !!exporting || !s.count"
          :title="hasAudio ? $t('导出这位发言人的全部 {n} 段录音（按时间顺序合成一个文件）', { n: s.count }) : $t('这场会议是文字记录导入的，没有录音可以导出')"
          :data-test="`mm-speaker-export-${s.label}`"
          @click="exportSpeaker(s.label)"
        >
          <i :class="exporting === s.label ? 'ri-loader-4-line spin' : 'ri-scissors-cut-line'"></i>{{ $t('导出') }}
        </button>
        <template v-if="isResolved(s) && editing !== s.label">
          <span v-if="s.kind === 'external'" class="ss-chip brand" :data-test="`mm-speaker-ext-${s.label}`">{{ $t('外部人员 · {name}', { name: s.externalName || s.label }) }}</span>
          <span v-else-if="s.kind === 'ignored'" class="ss-chip muted" :data-test="`mm-speaker-ign-${s.label}`">{{ $t('无效 / 杂音') }}</span>
          <span v-else class="ss-chip ok">{{ nameOf(s.personId!) }}<template v-if="s.matchedBy === 'voiceprint' && s.score != null"> · {{ $t('声纹 {p}', { p: s.score.toFixed(2) }) }}</template><template v-else-if="s.matchedBy === 'nickname'"> · {{ $t('昵称匹配') }}</template></span>
          <span v-if="s.personId && detail.names[s.personId]?.left" class="ss-chip warn">{{ $t('已离职') }}</span>
          <button v-if="detail.my.isHost && canAssign" type="button" class="ss-link" :data-test="`mm-speaker-edit-${s.label}`" @click="startEdit(s)">{{ $t('更正') }}</button>
        </template>
        <template v-else-if="detail.my.isHost && canAssign">
          <div class="mm-sa__modes" role="radiogroup" :aria-label="$t('这位发言人是')">
            <button v-for="k in KINDS" :key="k.key" type="button" role="radio" :aria-checked="modeOf(s.label) === k.key" :class="{ on: modeOf(s.label) === k.key }" :data-test="`mm-speaker-mode-${k.key}-${s.label}`" @click="modes[s.label] = k.key">{{ k.title }}</button>
          </div>
          <template v-if="modeOf(s.label) === 'person'">
            <PersonSearchSelect
              :model-value="picks[s.label] || ''"
              @update:model-value="(v: string) => (picks[s.label] = v)"
              class="mm-sa__select"
              :people="people"
              :pinned="m.attendeeIds"
              :pinned-label="$t('本场参会人')"
              :names="detail.names"
              :hint="(id: string) => (takenBy(id, s.label) ? $t('（已指认给 {l}）', { l: takenBy(id, s.label) }) : '')"
              :aria-label="$t('选择发言人…')"
              :data-test="`mm-speaker-pick-${s.label}`"
            />
            <button type="button" class="ss-btn sm primary" :disabled="!picks[s.label] || busy === s.label" :data-test="`mm-speaker-save-${s.label}`" @click="assign(s.label)">
              <i :class="busy === s.label ? 'ri-loader-4-line spin' : 'ri-check-line'"></i>{{ $t('确认') }}
            </button>
          </template>
          <template v-else-if="modeOf(s.label) === 'external'">
            <input v-model="extNames[s.label]" type="text" class="mm-sa__ext" maxlength="40" :placeholder="$t('称呼，例如「客户 王总」')" :aria-label="$t('外部人员的称呼')" :data-test="`mm-speaker-ext-input-${s.label}`" @keydown.enter="onExtEnter($event, s.label)" />
            <button type="button" class="ss-btn sm primary" :disabled="!(extNames[s.label] || '').trim() || busy === s.label" :data-test="`mm-speaker-ext-save-${s.label}`" @click="mark(s.label, 'external')">
              <i :class="busy === s.label ? 'ri-loader-4-line spin' : 'ri-check-line'"></i>{{ $t('确认') }}
            </button>
          </template>
          <template v-else>
            <span class="ss-muted mm-sa__hint">{{ $t('不进纪要正文、不用确认') }}</span>
            <button type="button" class="ss-btn sm" :disabled="busy === s.label" :data-test="`mm-speaker-ign-save-${s.label}`" @click="mark(s.label, 'ignored')">
              <i :class="busy === s.label ? 'ri-loader-4-line spin' : 'ri-volume-mute-line'"></i>{{ $t('标为无效') }}
            </button>
          </template>
          <button v-if="editing === s.label" type="button" class="ss-link" @click="editing = ''">{{ $t('取消') }}</button>
        </template>
        <span v-else class="ss-chip warn">{{ $t('未识别') }}</span>
      </div>
    </article>
    <p v-if="exported" class="ss-note ok" data-test="mm-speaker-export-result"><i class="ri-checkbox-circle-line"></i><span>{{ $t('已导出 {name}（{n} 段，时长 {t}）', { name: exported.name, n: exported.segments, t: fmtClock(exported.durationSec) }) }}</span><small v-if="exported.note" class="ss-muted">{{ exported.note }}</small></p>
    <p v-if="error" class="ss-note danger"><i class="ri-error-warning-line"></i>{{ error }}</p>
    <small class="ss-muted">{{ correcting ? $t('改给别人后，新的发言人要重新确认，其他人的确认保留；外部人员和杂音不用确认，也不会拿来学声纹。') : $t('只和本场参会人比对声纹；没来得及加进参会人的人也能直接选。客户、嘉宾等外部人员填个称呼即可；杂音、空调声标「无效」。全部指认完自动进入发言确认，系统通知每位员工发言人核对本人发言。') }}</small>
    </template>
  </section>
</template>

<script setup lang="ts">
/**
 * 会议详情 · 指认发言人：未识别发言人试听片段（meeting.speaker.clip）后选人（meeting.speaker.assign）。
 * 待确认 / 终审时是「更正发言人」（声纹认错了整组改）。可选本场参会人，也可选其他员工。
 * 2026-12-02 起会议详情里不再内嵌：从顶部提示条右侧的「指认发言人 / 更正发言人」按钮打开弹窗（SpeakerAssignDialog，inDialog=true：
 * 标题在弹窗头上、不折叠、去掉外框）。
 */
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import type { MmSpeakerSlot } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import { useNotificationStore } from '../../stores/notification';
import { errorMessage, fmtClock, mm, mmBoot } from './shared';
import { gateExportAudio, mmObject } from './orgGate';
import { askReconfirm, reconfirmAsk } from './mmConfirm';
import { loadPeople, type MmMeetingDetail, type MmPeople } from './meetingUi';
import PersonSearchSelect from './PersonSearchSelect.vue';

const props = defineProps<{ detail: MmMeetingDetail; inDialog?: boolean }>();
const emit = defineEmits<{ (e: 'changed'): void }>();

const rootEl = ref<HTMLElement | null>(null);
type Mode = 'person' | 'external' | 'ignored';
const KINDS: Array<{ key: Mode; title: string }> = [
  { key: 'person', title: i18nT('员工') },
  { key: 'external', title: i18nT('外部人员') },
  { key: 'ignored', title: i18nT('无效 / 杂音') },
];
const clips = reactive<Record<string, string>>({});
/** 试听片段对应的段落组合：主持人逐段改过发言人后片段就变了，旧的不能再放 */
const clipSig = reactive<Record<string, string>>({});
const picks = reactive<Record<string, string>>({});
const modes = reactive<Record<string, Mode>>({});
const extNames = reactive<Record<string, string>>({});
const clipBusy = reactive<Record<string, boolean>>({});
const busy = ref('');
/** 正在导出哪位发言人的录音（label） */
const exporting = ref('');
const exported = ref<{ name: string; segments: number; durationSec: number; note?: string } | null>(null);
const notif = useNotificationStore();
const editing = ref('');
const error = ref('');
let unmounted = false;

const m = computed(() => props.detail.meeting);
/** 待确认 / 终审：更正模式（默认收起） */
const correcting = computed(() => m.value.status !== 'pending_assign');
const open = ref(!correcting.value || !!props.inDialog);
const canAssign = computed(() => props.detail.projectStatus === 'active' && ['pending_assign', 'pending_confirm', 'pending_review'].includes(m.value.status));
const people = ref<MmPeople>({ depts: [], people: [] });
onMounted(async () => { try { people.value = await loadPeople(); } catch { /* 拿不到全员名单就只列参会人 */ } });
onBeforeUnmount(() => { unmounted = true; pauseOtherAudio(); });
watch(() => m.value.id, () => {
  pauseOtherAudio();
  for (const o of [clips, clipSig, picks, clipBusy, modes, extNames] as Array<Record<string, unknown>>) Object.keys(o).forEach((k) => { delete o[k]; });
  editing.value = '';
  error.value = '';
});
/** 每个标签现在有哪些段（改过发言人后试听片段要重新取） */
function segSig(label: string): string {
  return m.value.segments.filter((x) => x.speakerLabel === label).map((x) => x.id).join(',');
}
watch(() => m.value.speakers.map((s) => `${s.label}:${segSig(s.label)}`).join('|'), () => {
  for (const label of Object.keys(clips)) if (clipSig[label] !== segSig(label)) { delete clips[label]; delete clipSig[label]; }
});
/** 有录音文件才能导出（文字记录导入的会议没有） */
const hasAudio = computed(() => m.value.files.some((f) => (f.kind === 'audio' || f.kind === 'video') && !!f.path));
const hostName = computed(() => props.detail.names[m.value.hostId]?.name || '');
const nameOf = (id: string) => props.detail.names[id]?.name || id;

function isResolved(s: MmSpeakerSlot): boolean {
  return !!s.personId || s.kind === 'external' || s.kind === 'ignored';
}
function modeOf(label: string): Mode {
  return modes[label] || 'person';
}

/** 未识别的排前面；每位给两句样本话帮主持人认人 */
const rows = computed(() => {
  const list = m.value.speakers.map((s) => {
    const segs = m.value.segments.filter((x) => x.speakerLabel === s.label).sort((a, b) => a.start - b.start);
    const samples = segs.filter((x) => x.text.trim()).slice(0, 2).map((x) => (x.text.length > 60 ? `${x.text.slice(0, 60)}…` : x.text));
    const seconds = segs.reduce((n, x) => n + Math.max(0, x.end - x.start), 0);
    return { ...s, count: segs.length, seconds, samples };
  });
  return [...list.filter((s) => !isResolved(s)), ...list.filter((s) => isResolved(s))];
});
const unknown = computed(() => rows.value.filter((s) => !isResolved(s)));

function takenBy(personId: string, exceptLabel: string): string {
  return m.value.speakers.find((s) => s.personId === personId && s.label !== exceptLabel)?.label || '';
}
function startEdit(s: MmSpeakerSlot): void {
  editing.value = s.label;
  picks[s.label] = s.personId || '';
  modes[s.label] = s.kind === 'external' ? 'external' : s.kind === 'ignored' ? 'ignored' : 'person';
  extNames[s.label] = s.externalName || '';
}
/** 外部人员称呼的默认值：文字记录里的昵称（不是 S3 这种编号）直接拿来用 */
watch(() => m.value.speakers.map((s) => s.label).join('|'), () => {
  for (const s of m.value.speakers) if (extNames[s.label] === undefined && !/^S\d+$/.test(s.label)) extNames[s.label] = s.externalName || s.label;
}, { immediate: true });
function pauseOtherAudio(except?: EventTarget | null): void {
  rootEl.value?.querySelectorAll('audio').forEach((a) => {
    if (a !== except) a.pause();
  });
}
async function listen(label: string): Promise<void> {
  if (clipBusy[label]) return;
  pauseOtherAudio();
  const meetingId = m.value.id;
  if (clips[label] && clipSig[label] !== segSig(label)) { delete clips[label]; delete clipSig[label]; }
  if (clips[label]) { // 已经有了：重新挂一次让它从头播
    const url = clips[label];
    clips[label] = '';
    setTimeout(() => { if (!unmounted && m.value.id === meetingId) clips[label] = url; }, 0);
    return;
  }
  clipBusy[label] = true;
  error.value = '';
  try {
    const r = await mm<{ dataUrl: string }>('meeting.speaker.clip', { id: meetingId, label });
    if (unmounted || m.value.id !== meetingId) return;
    if (!r?.dataUrl) throw new Error(i18nT('这位发言人没有可试听的片段'));
    pauseOtherAudio();
    clips[label] = r.dataUrl;
    clipSig[label] = segSig(label);
  } catch (e) {
    if (!unmounted && m.value.id === meetingId) error.value = errorMessage(e);
  } finally {
    delete clipBusy[label];
  }
}
/**
 * 导出这位发言人的全部片段：和「转写原文 → 选择发言导出」同一条主进程通道（meeting.exportClips），
 * 从原始录音按时间轴截取、按时间顺序合成一个文件，先弹保存框。方便把认不出的人发给同事听。
 */
async function exportSpeaker(label: string): Promise<void> {
  if (!hasAudio.value || exporting.value) return;
  const segmentIds = m.value.segments.filter((x) => x.speakerLabel === label).sort((a, b) => a.start - b.start).map((x) => x.id);
  if (!segmentIds.length) return;
  if (!(await gateExportAudio(i18nT('导出发言人录音'), mmObject('meeting', m.value.id)))) return;
  exporting.value = label;
  error.value = '';
  try {
    const r = await mm<{ name: string; segments: number; durationSec: number; note?: string } | null>('meeting.exportClips', { id: m.value.id, segmentIds, withText: false });
    if (!r) return; // 保存框取消
    exported.value = r;
    notif.success(i18nT('已导出：{name}', { name: r.name }));
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    exporting.value = '';
  }
}

/** 称呼框里按回车提交；输入法正在拼字时的回车是确认候选字（这时称呼还没进输入框），不提交 */
function onExtEnter(ev: KeyboardEvent, label: string): void {
  if (ev.isComposing || ev.keyCode === 229) return;
  void mark(label, 'external');
}
async function mark(label: string, kind: 'external' | 'ignored'): Promise<void> {
  const name = (extNames[label] || '').trim();
  if (kind === 'external' && !name) return;
  // 这位还在提交中（称呼框里回车连按；按钮这时是禁用的，回车拦不住）：不再发第二次
  if (busy.value === label) return;
  busy.value = label;
  error.value = '';
  try {
    await mm('meeting.speaker.mark', { id: m.value.id, label, kind, ...(kind === 'external' ? { name } : {}) });
    editing.value = '';
    emit('changed');
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    busy.value = '';
  }
}
async function assign(label: string): Promise<void> {
  const personId = picks[label];
  if (!personId) return;
  // 改到已确认的人名下：主持人选要不要请他重新确认（2026-12-05 规则 2）；还没确认的人不用问
  let reconfirm: boolean | undefined;
  const ask = reconfirmAsk(m.value, personId, mmBoot.value?.me?.person?.id);
  if (ask) {
    const name = props.detail.names[personId]?.name || people.value.people.find((p) => p.id === personId)?.name || personId;
    const r = await askReconfirm(name, ask, 'speaker', m.value.status === 'pending_review');
    if (r === null) return;
    reconfirm = r;
  }
  busy.value = label;
  error.value = '';
  try {
    await mm('meeting.speaker.assign', { id: m.value.id, label, personId, ...(reconfirm === undefined ? {} : { reconfirm }) });
    editing.value = '';
    emit('changed');
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    busy.value = '';
  }
}
</script>

<style scoped>
.mm-sa { display: grid; gap: 10px; padding: 16px 18px; border: 1px solid color-mix(in srgb, var(--color-warning) 40%, var(--color-border)); border-radius: var(--radius-5); background: color-mix(in srgb, var(--color-warning) 5%, var(--color-bg-card)); }
.mm-sa__head { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; }
.mm-sa__head h4 { margin: 0; font-size: 15px; }
.mm-sa.quiet { border-color: var(--color-border); background: var(--color-bg-card); }
.mm-sa.flat { padding: 0; border: none; border-radius: 0; background: transparent; }
.mm-sa__head .ss-link { display: inline-flex; align-items: center; gap: 2px; }
.mm-grow { flex: 1; }
.mm-sa__row { display: grid; grid-template-columns: 110px minmax(0, 1fr) auto; gap: 12px; align-items: center; padding: 10px 12px; border-radius: var(--radius-4); background: var(--color-bg-card); border: 1px solid var(--mm-line-soft, var(--color-border-subtle)); }
.mm-sa__row.unknown { border-color: color-mix(in srgb, var(--color-warning) 44%, var(--color-border)); }
.mm-sa__row.ignored { opacity: .72; }
.mm-sa__modes { display: inline-flex; padding: 3px; border-radius: var(--radius-4); background: color-mix(in srgb, var(--color-bg-hover) 85%, transparent); }
.mm-sa__modes button { height: 26px; padding: 0 10px; border: none; border-radius: var(--radius-3); background: transparent; color: var(--color-text-secondary); font: inherit; font-size: 12px; font-weight: 500; cursor: pointer; transition: transform var(--mm-t-fast) var(--mm-ease-out), background-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease, box-shadow var(--mm-t-fast) ease; }
.mm-sa__modes button:hover:not(.on) { color: var(--color-text-primary); }
.mm-sa__modes button.on { background: var(--color-bg-card); color: var(--color-brand); font-weight: 600; box-shadow: var(--shadow-sm); }
.mm-sa__ext { flex: 0 1 220px; min-width: 160px; height: var(--mm-ctl-h-sm, 30px); padding: 0 10px; border-radius: var(--mm-ctl-r-sm, 6px); border: 1px solid var(--mm-line, var(--color-border)); background: var(--mm-ctl-bg, var(--color-bg-input)); color: var(--color-text-primary); font: inherit; font-size: 12.5px; }
.mm-sa__ext:focus { outline: none; border-color: var(--color-brand); background: var(--mm-ctl-bg-focus, var(--color-bg-card)); box-shadow: var(--mm-ring); }
.mm-sa__hint { font-size: 12px; }
@media (max-width: 900px) { .mm-sa__row { grid-template-columns: minmax(0, 1fr); } }
.mm-sa__who { display: grid; gap: 2px; }
.mm-sa__label { font-weight: 800; font-size: 15px; }
.mm-sa__who small { color: var(--color-text-secondary); font-size: 11.5px; }
.mm-sa__sample { display: grid; gap: 4px; min-width: 0; }
.mm-sa__sample p { margin: 0; padding-inline-start: 8px; border-inline-start: 2px solid var(--color-border); font-size: 12.5px; color: var(--color-text-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-sa__sample p.mm-sa__unsure { white-space: normal; border-inline-start: 0; padding: 6px 8px; border-radius: 6px; display: flex; gap: 6px; align-items: flex-start; background: color-mix(in srgb, var(--color-warning) 14%, transparent); color: var(--color-warning); }
.mm-sa__unsure-chip { justify-self: start; }
.mm-sa__audio { height: 32px; width: 100%; max-width: 360px; }
.mm-sa__ops { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }
.mm-sa__select { flex: 0 1 280px; min-width: 200px; }
.spin { animation: mm-spin 1s linear infinite; }
@keyframes mm-spin { to { transform: rotate(360deg); } }
</style>
