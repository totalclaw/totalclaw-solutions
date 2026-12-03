<template>
  <Teleport to="body">
    <div v-if="open" ref="root" class="rx-tp" :class="{ mirror }" tabindex="-1" data-test="rx-teleprompter" @keydown="onKey">
      <div class="rx-tp-bar">
        <button type="button" class="ch-btn sm" @click="toggle"><i :class="playing ? 'ri-pause-line' : 'ri-play-line'"></i>{{ playing ? $t('暂停') : $t('开始滚动') }}</button>
        <button type="button" class="ch-btn sm ghost" @click="restart"><i class="ri-skip-back-line"></i>{{ $t('回到开头') }}</button>
        <label class="rx-tp-ctl">{{ $t('速度') }}<input v-model.number="speed" type="range" min="10" max="200" step="5" /><b>{{ speed }}</b></label>
        <label class="rx-tp-ctl">{{ $t('字号') }}<input v-model.number="size" type="range" min="28" max="120" step="2" /><b>{{ size }}</b></label>
        <label class="ch-check"><input v-model="mirror" type="checkbox" data-test="rx-tp-mirror" />{{ $t('镜像（提词器玻璃用）') }}</label>
        <span class="grow"></span>
        <small>{{ $t('空格 开始 / 暂停，↑↓ 调速度，Esc 退出') }}</small>
        <button type="button" class="ch-btn sm ghost" :aria-label="$t('关闭')" @click="close"><i class="ri-close-line"></i></button>
      </div>
      <div class="rx-tp-body">
        <div ref="viewport" class="rx-tp-view" @wheel="playing = false">
          <div class="rx-tp-text" :style="{ fontSize: `${size}px` }">
            <div class="rx-tp-pad"></div>
            <p v-for="(l, i) in lines" :key="i">{{ l }}</p>
            <div class="rx-tp-pad"></div>
          </div>
        </div>
        <div class="rx-tp-mark"></div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue';

const props = defineProps<{ open: boolean; lines: string[] }>();
const emit = defineEmits<{ close: [] }>();

const root = ref<HTMLElement | null>(null);
const viewport = ref<HTMLElement | null>(null);
const playing = ref(false);
const mirror = ref(false);
/** 每秒滚动像素 */
const speed = ref(60);
const size = ref(56);
let raf = 0;
let last = 0;
let pos = 0;

function frame(t: number): void {
  if (!playing.value || !viewport.value) return;
  const dt = last ? (t - last) / 1000 : 0;
  last = t;
  pos += speed.value * dt;
  viewport.value.scrollTop = pos;
  if (viewport.value.scrollTop + viewport.value.clientHeight >= viewport.value.scrollHeight - 1) playing.value = false;
  else raf = requestAnimationFrame(frame);
}
watch(playing, (v) => {
  cancelAnimationFrame(raf);
  if (v) {
    pos = viewport.value?.scrollTop || 0;
    last = 0;
    raf = requestAnimationFrame(frame);
  }
});
function toggle(): void { playing.value = !playing.value; }
function restart(): void {
  playing.value = false;
  pos = 0;
  if (viewport.value) viewport.value.scrollTop = 0;
}
function close(): void {
  playing.value = false;
  if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
  emit('close');
}
function onKey(e: KeyboardEvent): void {
  if (e.key === ' ') { e.preventDefault(); toggle(); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); speed.value = Math.min(200, speed.value + 5); }
  else if (e.key === 'ArrowDown') { e.preventDefault(); speed.value = Math.max(10, speed.value - 5); }
  else if (e.key === 'Escape') { e.preventDefault(); close(); }
}
watch(() => props.open, async (v) => {
  if (!v) return;
  restart();
  await nextTick();
  root.value?.focus();
  try { await root.value?.requestFullscreen?.(); } catch { /* 不能全屏就铺满窗口 */ }
});
onBeforeUnmount(() => cancelAnimationFrame(raf));
</script>

<style scoped>
.rx-tp { position: fixed; inset: 0; z-index: 3000; background: #000; color: #fff; display: flex; flex-direction: column; outline: none; }
.rx-tp-bar { display: flex; align-items: center; gap: 10px; padding: 8px 14px; background: #161616; flex-wrap: wrap; font-size: 12px; color: #ccc; }
.rx-tp-bar .grow { flex: 1; }
.rx-tp-ctl { display: inline-flex; align-items: center; gap: 6px; }
.rx-tp-ctl b { min-width: 28px; font-weight: 600; color: #fff; }
.rx-tp-body { position: relative; flex: 1; }
.rx-tp-view { position: absolute; inset: 0; overflow-y: auto; scrollbar-width: none; }
.rx-tp.mirror .rx-tp-text { transform: scaleX(-1); }
.rx-tp-text { max-width: 1100px; margin: 0 auto; padding: 0 6vw; line-height: 1.45; font-weight: 700; }
.rx-tp-text p { margin: 0 0 0.6em; }
.rx-tp-pad { height: 45vh; }
.rx-tp-mark { position: absolute; top: 45%; left: 0; right: 0; height: 0; border-top: 2px solid rgba(255, 212, 0, 0.55); pointer-events: none; }
</style>
