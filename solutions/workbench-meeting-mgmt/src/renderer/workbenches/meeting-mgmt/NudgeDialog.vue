<template>
  <Teleport to="body">
    <!-- 按下和松开都在遮罩上才算「点遮罩关」：在输入框里拖选文字、拖到遮罩上松手不关（改过的话会丢） -->
    <div class="mm-ndg-overlay" role="dialog" aria-modal="true" :aria-label="$t('催办')" data-test="mm-nudge-dialog" @mousedown.self="downOnOverlay = true" @mouseup.self="onOverlayUp">
      <section ref="boxEl" class="mm-ndg" tabindex="-1">
        <header class="mm-ndg__head">
          <span class="mm-ndg__icon" aria-hidden="true"><i class="ri-alarm-warning-line"></i></span>
          <h3>{{ $t('催办') }}</h3>
          <button type="button" class="mm-ndg__x" :title="$t('关闭')" :aria-label="$t('关闭')" data-test="mm-nudge-close" @click="close"><i class="ri-close-line"></i></button>
        </header>
        <div class="mm-ndg__body">
          <div class="mm-ndg__top">
            <strong :title="followup.title">{{ followup.title }}</strong>
            <span class="mm-ndg__who">· {{ names }}</span>
          </div>
          <p v-if="busy" class="mm-ndg__busy" data-test="mm-nudge-busy"><i class="ri-loader-4-line spin" aria-hidden="true"></i>{{ $t('AI 正在按这件事起草催办的话…') }}</p>
          <template v-else>
            <div v-if="facts.length" class="mm-ndg__facts" data-test="mm-nudge-facts">
              <span v-for="f in facts" :key="f" class="mm-ndg__fact">{{ f }}</span>
            </div>
            <p v-if="reason" class="mm-ndg__reason" data-test="mm-nudge-reason">{{ reason }}</p>
            <p v-if="draftError" class="ss-note warn" data-test="mm-nudge-draft-error"><i class="ri-error-warning-line"></i><span>{{ $t('AI 没起草出来（{p0}），可以自己写一句再发。', { p0: draftError }) }}</span></p>
          </template>
          <label class="mm-ndg__msg">
            <span>{{ $t('催办时附上的话（可以改）') }}</span>
            <textarea ref="msgEl" v-model="message" rows="3" maxlength="300" :disabled="busy || sending" data-test="mm-nudge-msg"></textarea>
          </label>
          <p v-if="sendError" class="ss-note danger" role="alert" data-test="mm-nudge-error"><i class="ri-error-warning-line"></i><span>{{ sendError }}</span></p>
        </div>
        <footer class="mm-ndg__foot">
          <button type="button" class="ss-btn ghost" :disabled="sending" data-test="mm-nudge-cancel" @click="close">{{ $t('取消') }}</button>
          <button type="button" class="ss-btn primary" :disabled="busy || sending" data-test="mm-nudge-send" @click="send">
            <i :class="sending ? 'ri-loader-4-line spin' : 'ri-alarm-warning-line'" aria-hidden="true"></i>{{ $t('催一下') }}
          </button>
        </footer>
      </section>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
/**
 * 首页「待跟进」点「催办」的确认弹窗（2.4.2，用户 2026-12-11）：打开就让 AI 按这件事起草催办的话（assist.followup.draft，只出草稿、不改数据），
 * 话放在输入框里可以改；点「催一下」才发，发还是原来的 followup.nudge { id, note }，冷却、权限、通知和原来一样。
 * AI 不可用时后台给模板话术；连草稿都拿不到（比如这件事刚被处理掉）就说明原因，留空输入框，照样可以自己写一句再发。
 * Esc、点遮罩、× 关闭；正在发的时候不关（发完由首页收起弹窗、刷新列表）。
 * 遮罩类名必须以 -overlay 结尾：内置浏览器看到这类遮罩会让出位置，不会盖在弹窗上面。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import type { MmAssistNudgeDraft, MmFollowup } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import { errorMessage, mm } from './shared';

/** personIds（2.10.0）：只催这几位（会议「发言确认 → 确认进度」里逐人点的「催办」）；不传 = 这件事在等的所有人（首页「待跟进」） */
const props = defineProps<{ followup: MmFollowup; personIds?: string[] }>();
const only = (): { personIds?: string[] } => (props.personIds ? { personIds: props.personIds } : {});
const emit = defineEmits<{ (e: 'close'): void; (e: 'sent', f: MmFollowup): void }>();

const names = computed(() => props.followup.targets.map((x) => x.name).join(i18nT('、')));
const busy = ref(true);
const sending = ref(false);
const facts = ref<string[]>([]);
const reason = ref('');
const message = ref('');
const draftError = ref('');
const sendError = ref('');
const msgEl = ref<HTMLTextAreaElement | null>(null);
const boxEl = ref<HTMLElement | null>(null);
const downOnOverlay = ref(false);
/** 打开前焦点在哪（首页那条的「催办」按钮）：关掉后放回去 */
let returnFocus: HTMLElement | null = null;
let alive = true;

async function draft(): Promise<void> {
  busy.value = true;
  try {
    const d = await mm<MmAssistNudgeDraft>('assist.followup.draft', { id: props.followup.id, ...only() });
    if (!alive) return;
    facts.value = Array.isArray(d?.facts) ? d.facts : [];
    reason.value = d?.reason || '';
    message.value = d?.message || '';
  } catch (e) {
    if (alive) draftError.value = errorMessage(e);
  } finally {
    if (alive) {
      busy.value = false;
      void nextTick(() => msgEl.value?.focus());
    }
  }
}

async function send(): Promise<void> {
  if (busy.value || sending.value) return;
  sending.value = true;
  sendError.value = '';
  try {
    const note = message.value.trim();
    await mm('followup.nudge', { id: props.followup.id, ...(note ? { note } : {}), ...only() });
    emit('sent', props.followup);
  } catch (e) {
    // 刚催过（冷却中）、对方刚处理完等：照原样显示原来的说法，弹窗不关、改过的话不丢
    sendError.value = errorMessage(e);
  } finally {
    sending.value = false;
  }
}

function close(): void {
  if (!sending.value) emit('close');
}
function onOverlayUp(): void {
  if (downOnOverlay.value) close();
  downOnOverlay.value = false;
}
function onKey(ev: KeyboardEvent): void {
  if (ev.key === 'Escape' && !ev.defaultPrevented && !ev.isComposing) close();
}
onMounted(() => {
  returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  document.addEventListener('keydown', onKey);
  // 起草要等模型：焦点先放进弹窗（读屏念出「催办」、Tab 不在后面的页面里走），起草好再进输入框
  boxEl.value?.focus({ preventScroll: true });
  void draft();
});
onBeforeUnmount(() => {
  alive = false;
  document.removeEventListener('keydown', onKey);
  if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
});
</script>

<style scoped>
.mm-ndg:focus { outline: none; }
.mm-ndg-overlay {
  position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center; padding: 24px;
  background: color-mix(in srgb, var(--color-bg-overlay) 88%, #101326 12%); backdrop-filter: var(--overlay-blur);
}
.mm-ndg {
  width: min(560px, 100%); max-height: calc(100vh - 48px); display: grid; grid-template-rows: auto minmax(0, 1fr) auto;
  border-radius: var(--radius-6); background: var(--color-bg-card); border: 1px solid var(--color-border);
  box-shadow: 0 24px 60px color-mix(in srgb, var(--color-text-primary) 22%, transparent);
}
.mm-ndg__head { display: flex; align-items: center; gap: 8px; padding: 14px 18px 0; min-width: 0; }
.mm-ndg__icon { display: inline-flex; font-size: 18px; color: var(--color-brand); }
.mm-ndg__head h3 { flex: 1; margin: 0; font-size: 16px; font-weight: 700; letter-spacing: -.015em; }
.mm-ndg__x { width: 30px; height: 30px; display: inline-grid; place-items: center; border: none; border-radius: var(--radius-3); background: transparent; color: var(--color-text-secondary); font-size: 19px; cursor: pointer; flex: none; }
.mm-ndg__x:hover { background: var(--color-bg-hover); color: var(--color-text-primary); }
.mm-ndg__x:focus-visible { outline: none; box-shadow: var(--mm-ring); }
.mm-ndg__body { display: grid; gap: 8px; padding: 12px 18px 4px; overflow-y: auto; min-height: 0; }
.mm-ndg__top { display: flex; align-items: baseline; gap: 6px; min-width: 0; }
.mm-ndg__top strong { font-size: 14px; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.mm-ndg__who { color: var(--color-text-secondary); font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; flex: none; max-width: 45%; }
.mm-ndg__busy { margin: 0; display: flex; align-items: center; gap: 6px; font-size: 12.5px; color: var(--color-text-secondary); }
.mm-ndg__facts { display: flex; flex-wrap: wrap; gap: 4px; }
.mm-ndg__fact { padding: 1px 7px; border-radius: var(--radius-2, 4px); font-size: 11.5px; font-weight: 600; color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 14%, transparent); white-space: nowrap; }
.mm-ndg__reason { margin: 0; font-size: 13px; color: var(--color-text-primary); }
.mm-ndg__body .ss-note { margin: 0; }
.mm-ndg__msg { display: grid; gap: 4px; font-size: 12px; color: var(--color-text-secondary); }
.mm-ndg__msg textarea {
  width: 100%; box-sizing: border-box; resize: vertical; min-height: 72px; padding: 8px 10px; border-radius: var(--mm-ctl-r-sm, 6px);
  border: 1px solid var(--mm-line, var(--color-border)); background: var(--mm-ctl-bg, var(--color-bg-input)); color: var(--color-text-primary); font: inherit; font-size: 13px; line-height: 1.55;
}
.mm-ndg__msg textarea:focus { outline: none; border-color: var(--color-brand); background: var(--mm-ctl-bg-focus, var(--color-bg-card)); box-shadow: var(--mm-ring); }
.mm-ndg__msg textarea:disabled { opacity: .6; }
.mm-ndg__foot { display: flex; justify-content: flex-end; align-items: center; gap: 8px; padding: 12px 18px 16px; }
.mm-ndg__foot .ss-btn { display: inline-flex; align-items: center; gap: 4px; }
.spin { animation: mm-ndg-spin 1s linear infinite; }
@keyframes mm-ndg-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .spin { animation: none; } }
</style>
