<template>
  <Teleport to="body">
    <div class="mm-sad-overlay" role="dialog" aria-modal="true" :aria-label="title" data-test="mm-speaker-dialog" @click.self="emit('close')">
      <section class="mm-sad">
        <header class="mm-sad__head">
          <span class="mm-sad__icon" :class="{ warn: !correcting }" aria-hidden="true"><i :class="correcting ? 'ri-user-settings-line' : 'ri-user-search-line'"></i></span>
          <div class="mm-sad__title">
            <h3>{{ title }}</h3>
            <small :title="detail.meeting.title">{{ detail.meeting.title }}</small>
          </div>
          <button type="button" class="mm-sad__x" :title="$t('关闭')" :aria-label="$t('关闭')" data-test="mm-speaker-dialog-close" @click="emit('close')"><i class="ri-close-line"></i></button>
        </header>
        <div class="mm-sad__body">
          <SpeakerAssignPanel :key="correcting ? 'correct' : 'assign'" :detail="detail" in-dialog @changed="emit('changed')" />
        </div>
      </section>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
/**
 * 会议详情 · 指认 / 更正发言人弹窗（2026-12-02）：从顶部提示条右侧按钮打开，内容就是 SpeakerAssignPanel（inDialog）。
 * Esc、点遮罩、右上角 × 关闭；关掉时正在试听的录音随面板一起卸载、停止播放。
 * 指认完、会议进入下一环节时由 MeetingDetail 自动关掉。
 * 遮罩类名必须以 -overlay 结尾：内置浏览器看到这类遮罩会让出位置，不会盖在弹窗上面。
 */
import { computed, onBeforeUnmount, onMounted } from 'vue';
import { t as i18nT } from '../../i18n';
import type { MmMeetingDetail } from './meetingUi';
import SpeakerAssignPanel from './SpeakerAssignPanel.vue';

const props = defineProps<{ detail: MmMeetingDetail }>();
const emit = defineEmits<{ (e: 'close'): void; (e: 'changed'): void }>();

const correcting = computed(() => props.detail.meeting.status !== 'pending_assign');
const title = computed(() => (correcting.value ? i18nT('更正发言人') : i18nT('指认发言人')));

/** 选人下拉里按 Esc 只收下拉（它自己拦住了冒泡），到这里的 Esc 才关弹窗 */
function onKey(ev: KeyboardEvent): void {
  if (ev.key === 'Escape' && !ev.defaultPrevented) emit('close');
}
onMounted(() => document.addEventListener('keydown', onKey));
onBeforeUnmount(() => document.removeEventListener('keydown', onKey));
</script>

<style scoped>
.mm-sad-overlay {
  position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center; padding: 24px;
  background: color-mix(in srgb, var(--color-bg-overlay) 88%, #101326 12%); backdrop-filter: var(--overlay-blur);
}
.mm-sad {
  width: min(1080px, 100%); max-height: calc(100vh - 48px); display: grid; grid-template-rows: auto minmax(0, 1fr);
  border-radius: var(--radius-6); background: var(--color-bg-card); border: 1px solid var(--color-border);
  box-shadow: 0 24px 60px color-mix(in srgb, var(--color-text-primary) 22%, transparent);
}
.mm-sad__head { display: flex; align-items: center; gap: 10px; padding: 14px 18px; border-bottom: 1px solid var(--mm-line-soft, var(--color-border-subtle)); min-width: 0; }
.mm-sad__icon { display: inline-flex; align-items: center; justify-content: center; flex: none; font-size: 19px; color: var(--color-brand); }
.mm-sad__icon.warn { color: var(--color-warning); }
.mm-sad__title { flex: 1; min-width: 0; display: grid; gap: 1px; }
.mm-sad__title h3 { margin: 0; font-size: 16.5px; font-weight: 700; letter-spacing: -.015em; }
.mm-sad__title small { color: var(--color-text-muted); font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-sad__x { width: 30px; height: 30px; display: inline-grid; place-items: center; border: none; border-radius: var(--radius-3); background: transparent; color: var(--color-text-secondary); font-size: 19px; cursor: pointer; flex: none; transition: transform var(--mm-t-fast) var(--mm-ease-out), background-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease; }
.mm-sad__x:hover { background: var(--color-bg-hover); color: var(--color-text-primary); }
.mm-sad__body { overflow-y: auto; min-height: 0; padding: 14px 18px 18px; overscroll-behavior: contain; }
</style>
