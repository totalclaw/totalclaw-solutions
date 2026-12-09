<template>
  <span
    ref="root"
    class="mm-tt"
    :class="{ has: !!text }"
    :tabindex="text ? 0 : undefined"
    :aria-describedby="open && text ? id : undefined"
    :data-test="text ? `mm-term-${term}` : undefined"
    @mouseenter="show"
    @mouseleave="hide"
    @focus="show"
    @blur="hide"
    @click="onClick"
    @keydown.esc="hide"
  ><slot />
    <Teleport v-if="open && text" to="body">
      <span :id="id" role="tooltip" class="mm-tt__bubble" :style="pos" data-test="mm-term-bubble">{{ text }}</span>
    </Teleport>
  </span>
</template>

<script setup lang="ts">
/**
 * 状态 / 阶段 / 角色旁的一句话说明（2.2.0 理解层）：悬停、键盘聚焦或点一下就出，Esc / 移开就收。
 * 只包一层，不改里面的标签长什么样；没有对应说明的 term 原样显示、不可聚焦。
 * 气泡挂到 body 上、按位置算 fixed 坐标：放在表格 / 滚动容器里也不会被裁掉。
 */
import { computed, onBeforeUnmount, ref } from 'vue';
import { termText } from './glossary';

const props = defineProps<{
  term: string;
  /** 放在整行可点的列表里：点一下照常打开这一行（不钉住说明），说明靠悬停 / 键盘聚焦看 */
  passClick?: boolean;
}>();
const text = computed(() => termText(props.term));
const root = ref<HTMLElement | null>(null);
const open = ref(false);
const pinned = ref(false);
const pos = ref<Record<string, string>>({});
const id = `mm-tt-${Math.random().toString(36).slice(2, 9)}`;

function place(): void {
  const el = root.value;
  if (!el) return;
  const r = el.getBoundingClientRect();
  const width = 260;
  const left = Math.max(8, Math.min(r.left + r.width / 2 - width / 2, window.innerWidth - width - 8));
  const below = r.bottom + 8 + 80 < window.innerHeight;
  pos.value = below
    ? { left: `${left}px`, top: `${r.bottom + 6}px`, width: `${width}px` }
    : { left: `${left}px`, bottom: `${window.innerHeight - r.top + 6}px`, width: `${width}px` };
}
function show(): void { if (!text.value) return; place(); open.value = true; }
function hide(): void { if (pinned.value) return; open.value = false; }
function onClick(e: MouseEvent): void {
  if (props.passClick) return;
  e.stopPropagation();
  toggle();
}
function toggle(): void {
  if (!text.value) return;
  pinned.value = !pinned.value;
  if (pinned.value) { place(); open.value = true; document.addEventListener('click', onDocClick, true); }
  else { open.value = false; document.removeEventListener('click', onDocClick, true); }
}
function onDocClick(e: MouseEvent): void {
  if (root.value && e.target instanceof Node && root.value.contains(e.target)) return;
  pinned.value = false; open.value = false;
  document.removeEventListener('click', onDocClick, true);
}
onBeforeUnmount(() => document.removeEventListener('click', onDocClick, true));
</script>

<style scoped>
.mm-tt { display: inline-flex; align-items: center; min-width: 0; }
.mm-tt.has { cursor: help; border-radius: var(--radius-2); }
.mm-tt.has:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 2px; }
</style>

<style>
.mm-tt__bubble {
  position: fixed; z-index: 1200; box-sizing: border-box; padding: 8px 10px; border-radius: var(--radius-4);
  background: var(--color-text-primary); color: var(--color-bg-card); font-size: 12.5px; line-height: 1.55;
  box-shadow: 0 6px 20px rgba(15, 23, 42, .18); pointer-events: none; white-space: normal;
}
</style>
