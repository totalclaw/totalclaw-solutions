<template>
  <section class="mm-side" :class="{ wide, flat, preview }" data-test="mm-decisions">
    <h5>
      <i v-if="flat" class="ri-file-list-3-line mm-side__ico" aria-hidden="true"></i>
      {{ flat ? (isPreFinal ? $t('摘要（草稿）') : $t('摘要')) : isPreFinal ? $t('纪要摘要（草稿）') : $t('纪要摘要') }}
      <span v-if="preview" class="mm-side__pv" data-test="mm-summary-preview">{{ $t('预览') }}</span>
      <span class="mm-grow"></span>
      <template v-if="(editable || fixable) && !editing && !preview">
        <button type="button" class="ss-link" :disabled="!!busy" data-test="mm-minutes-edit" @click="startEdit"><i class="ri-pencil-line"></i>{{ $t('编辑') }}</button>
        <button v-if="editable" type="button" class="ss-link" :disabled="!!busy || !m.segments.length" data-test="mm-minutes-reorganize" @click="reorganize"><i :class="busy === 'ai' ? 'ri-loader-4-line spin' : 'ri-sparkling-line'"></i>{{ $t('AI 重新整理') }}</button>
      </template>
    </h5>

    <p v-if="editable && m.minutesStale && !editing" class="ss-note warn mm-stale" data-test="mm-minutes-stale">
      <i class="ri-refresh-line"></i>
      <span>{{ $t('发言人改过了，议题、决议和摘要里可能还写着原来的人，定稿前请 AI 重新整理或手动核对') }}</span>
      <button type="button" class="ss-btn sm primary" :disabled="!!busy || !m.segments.length" data-test="mm-minutes-stale-reorganize" @click="reorganize"><i :class="busy === 'ai' ? 'ri-loader-4-line spin' : 'ri-sparkling-line'"></i>{{ $t('AI 重新整理') }}</button>
    </p>
    <template v-if="!editing">
      <!-- 只显示纪要摘要（2026-12-05 用户定：不再列「AI 识别的决议事项」；决议数据还在，生成任务时照常用） -->
      <div v-if="m.summaryLines.length && (!isPreFinal || editable)" data-test="mm-summary">
        <ul class="mm-summary"><li v-for="(l, i) in m.summaryLines" :key="i">{{ l }}</li></ul>
      </div>
      <p v-else class="ss-muted">{{ isPreFinal ? $t('处理完成后在这里生成纪要摘要') : $t('没有纪要摘要') }}</p>
      <small v-if="preview" class="ss-muted">{{ $t('这是纪要助手改过的摘要，在右边点「应用到纪要」才保存。') }}</small>
      <small v-else-if="editable" class="ss-muted">{{ $t('AI 初稿，定稿前请核对：摘要会进纪要通知。发言人改过后可「AI 重新整理」。') }}</small>
      <small v-else-if="isPreFinal" class="ss-muted">{{ $t('终审通过后可选择「生成任务」或「无需生成任务」') }}</small>
      <small v-else-if="fixable" class="ss-muted">{{ $t('纪要已定稿：发现错字可以编辑修正。') }}</small>
    </template>

    <div v-else class="mm-mde" data-test="mm-minutes-editor">
      <h6>{{ $t('纪要摘要（最多 3 行）') }}</h6>
      <input v-for="(_, i) in draft.summary" :key="i" v-model="draft.summary[i]" type="text" maxlength="200" :aria-label="$t('摘要第 {n} 行', { n: i + 1 })" :data-test="`mm-summary-input-${i}`" />
      <div class="ss-actions">
        <button type="button" class="ss-btn sm primary" :disabled="!!busy" data-test="mm-minutes-save" @click="save"><i :class="busy === 'save' ? 'ri-loader-4-line spin' : 'ri-check-line'"></i>{{ $t('保存') }}</button>
        <button type="button" class="ss-link" :disabled="!!busy" @click="editing = false">{{ $t('取消') }}</button>
      </div>
    </div>
    <p v-if="note" class="ss-note"><i class="ri-information-line"></i>{{ note }}</p>
    <p v-if="error" class="ss-note danger"><i class="ri-error-warning-line"></i>{{ error }}</p>
  </section>
</template>

<script setup lang="ts">
/**
 * 会议详情 · 纪要摘要（2026-12-05 起只显示摘要，不再列「AI 识别的决议事项」；决议数据还在，生成任务时照常用）。
 * 2.3.0：会议详情里放进「会议纪要」整体卡片（flat）；纪要助手改好的摘要先在这里预览（preview，不给编辑）。
 * 主持人定稿前（待指认 / 待确认 / 终审）可手改摘要（meeting.minutes.save 只带 summaryLines，不动决议），或按当前发言人和改过的文字让 AI 重新整理（meeting.minutes.reorganize）。
 */
import { computed, reactive, ref } from 'vue';
import { t as i18nT } from '../../i18n';
import { errorMessage, mm } from './shared';
import type { MmMeetingDetail } from './meetingUi';

const props = withDefaults(defineProps<{
  detail: MmMeetingDetail;
  /** 纪要内容页签里铺满宽度 */
  wide?: boolean;
  /** 2.3.0：放在「会议纪要」整体卡片里，不要自己的边框 */
  flat?: boolean;
  /** 2.3.0：显示的是纪要助手改过、还没应用的摘要（不给编辑） */
  preview?: boolean;
}>(), { wide: false, flat: false, preview: false });
const emit = defineEmits<{ (e: 'changed'): void }>();

const m = computed(() => props.detail.meeting);
const isPreFinal = computed(() => !['finalized', 'ended', 'pending_owner', 'plan_confirm', 'dispatched'].includes(m.value.status));
const editable = computed(() => props.detail.my.isHost && props.detail.projectStatus === 'active' && ['pending_assign', 'pending_confirm', 'pending_review'].includes(m.value.status));
/** 定稿后主持人还能修正摘要的文字（不能 AI 重新整理；项目结项 / 归档后只读） */
const fixable = computed(() => props.detail.my.isHost && !isPreFinal.value && props.detail.projectStatus === 'active');
const editing = ref(false);
const busy = ref<'' | 'save' | 'ai'>('');
const error = ref('');
const note = ref('');
const draft = reactive<{ summary: string[] }>({ summary: ['', '', ''] });

function startEdit(): void {
  draft.summary = [0, 1, 2].map((i) => m.value.summaryLines[i] || '');
  error.value = '';
  note.value = '';
  editing.value = true;
}
async function save(): Promise<void> {
  busy.value = 'save';
  error.value = '';
  try {
    await mm('meeting.minutes.save', {
      id: m.value.id,
      summaryLines: draft.summary.map((x) => x.trim()).filter(Boolean),
    });
    editing.value = false;
    emit('changed');
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    busy.value = '';
  }
}
/** AI 重新整理：点了就按现在最新的发言人和文字重新生成（2026-12-05 规则 3，不再弹确认框） */
async function reorganize(): Promise<void> {
  busy.value = 'ai';
  error.value = '';
  note.value = '';
  try {
    const r = await mm<{ note?: string }>('meeting.minutes.reorganize', { id: m.value.id });
    note.value = r?.note || i18nT('已重新整理');
    emit('changed');
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    busy.value = '';
  }
}
</script>

<style scoped>
.mm-side { display: grid; gap: 10px; padding: 14px 16px; border: 1px solid var(--mm-line-soft, var(--color-border-subtle)); border-radius: var(--radius-4); background: color-mix(in srgb, var(--color-bg-hover) 32%, var(--color-bg-card)); }
.mm-side h5 { margin: 0; font-size: 14.5px; font-weight: 700; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.mm-side h5 > span:not(.mm-grow) { color: var(--color-text-secondary); font-weight: 500; font-size: var(--font-size-sm); }
.mm-side h5 .ss-link { display: inline-flex; align-items: center; gap: 3px; font-weight: 500; font-size: 12.5px; }
.mm-side h6 { margin: 10px 0 4px; font-size: 13px; }
.mm-side.wide { padding: 14px 18px; }
.mm-side.flat { padding: 0; border: none; border-radius: 0; background: transparent; box-shadow: none; }
.mm-side.flat h5 { font-size: 14px; }
.mm-side__ico { color: var(--color-brand); }
.mm-side__pv { padding: 0 8px !important; border-radius: var(--radius-pill); background: color-mix(in srgb, var(--color-warning) 14%, transparent); color: var(--color-warning) !important; font-size: 11.5px !important; font-weight: 600 !important; line-height: 20px; }
.mm-side.preview .mm-summary { padding: 8px 12px 8px 30px; border-radius: var(--radius-4); background: color-mix(in srgb, var(--color-warning) 7%, transparent); }
.mm-grow { flex: 1; }
.mm-summary { margin: 0; padding-inline-start: 18px; display: grid; gap: 6px; font-size: 13.5px; color: var(--color-text-primary); line-height: 1.7; }
.mm-mde { display: grid; gap: 8px; }
.mm-stale { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 0; }
.mm-stale span { flex: 1 1 160px; }
.mm-mde textarea, .mm-mde input { width: 100%; box-sizing: border-box; border-radius: var(--mm-ctl-r-sm, 6px); border: 1px solid var(--mm-line, var(--color-border)); background: var(--mm-ctl-bg, var(--color-bg-input)); color: var(--color-text-primary); font: inherit; font-size: 13px; padding: 6px 10px; transition: border-color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease, box-shadow var(--mm-t-fast) ease; }
.mm-mde textarea { resize: vertical; line-height: 1.5; }
.mm-mde input { height: var(--mm-ctl-h-sm, 30px); }
.mm-mde textarea:focus, .mm-mde input:focus { outline: none; border-color: var(--color-brand); background: var(--mm-ctl-bg-focus, var(--color-bg-card)); box-shadow: var(--mm-ring); }
.mm-mde > .ss-link { display: inline-flex; align-items: center; gap: 3px; justify-self: start; }
.spin { animation: mm-mde-spin 1s linear infinite; }
@keyframes mm-mde-spin { to { transform: rotate(360deg); } }
</style>
