<template>
  <Teleport to="body">
    <div
      class="mm-tdd-overlay"
      data-test="mm-task-dialog"
      @mousedown.self="downOnOverlay = true"
      @mouseup.self="onOverlayUp"
    >
      <section ref="box" class="mm-tdd" role="dialog" aria-modal="true" :aria-label="$t('任务详情')" tabindex="-1">
        <TaskDetailPanel
          :task-id="taskId"
          :refresh-seq="refreshSeq"
          in-dialog
          @close="emit('close')"
          @changed="emit('changed')"
          @role="emit('role', $event)"
        />
      </section>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
/**
 * 任务页「查看详情」弹窗（2026-12-02，原来是表格右侧的抽屉）：内容就是 TaskDetailPanel（详情 / 进度记录 / 异议与变更 + 动作表单）。
 * 关闭：右上角 ×、Esc（下拉里的 Esc 被拦住时不关）、在遮罩上按下并松开（在弹窗里拖选文字拖到外面松手不算）。
 * 打开时焦点进弹窗，关掉后回到打开它的按钮。
 * 遮罩类名必须以 -overlay 结尾：内置浏览器看到这类遮罩会让出位置，不会盖在弹窗上面。
 */
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import TaskDetailPanel from './TaskDetailPanel.vue';

withDefaults(defineProps<{ taskId: string; refreshSeq?: number }>(), { refreshSeq: 0 });
const emit = defineEmits<{ (e: 'close'): void; (e: 'changed'): void; (e: 'role', label: string): void }>();

const box = ref<HTMLElement | null>(null);
const downOnOverlay = ref(false);
let returnFocus: HTMLElement | null = null;

function onOverlayUp(): void {
  if (downOnOverlay.value) emit('close');
  downOnOverlay.value = false;
}
function onKey(ev: KeyboardEvent): void {
  if (ev.key === 'Escape' && !ev.defaultPrevented) emit('close');
}
onMounted(() => {
  returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  document.addEventListener('keydown', onKey);
  void nextTick(() => box.value?.focus({ preventScroll: true }));
});
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKey);
  if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
});
</script>

<style scoped>
.mm-tdd-overlay {
  position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center; padding: 24px;
  background: color-mix(in srgb, var(--color-bg-overlay) 88%, #101326 12%); backdrop-filter: var(--overlay-blur);
}
.mm-tdd {
  /* 2026-12-02：放大（宽 1040、高固定，换页签时弹窗不跳），内容超出在弹窗里滚 */
  width: min(1040px, 100%); height: min(760px, calc(100vh - 48px)); overflow-y: auto; overscroll-behavior: contain;
  border-radius: var(--radius-6); background: var(--color-bg-card); border: 1px solid var(--color-border);
  box-shadow: 0 24px 60px color-mix(in srgb, var(--color-text-primary) 22%, transparent);
}
.mm-tdd:focus { outline: none; }
</style>
