<template>
  <TModal :open="open" :title="$t('原片 / 成片对比')" icon="ri-contrast-2-line" size="lg" @close="emit('close')">
    <div class="rx-cmp" data-test="rx-compare">
      <div class="ch-row wrap">
        <div class="ch-seg">
          <button type="button" :class="{ on: mode === 'side' }" @click="mode = 'side'">{{ $t('左右并排') }}</button>
          <button type="button" :class="{ on: mode === 'wipe' }" data-test="rx-cmp-wipe" @click="mode = 'wipe'">{{ $t('滑动对比') }}</button>
        </div>
        <button type="button" class="ch-btn sm" @click="toggle"><i :class="playing ? 'ri-pause-line' : 'ri-play-line'"></i>{{ playing ? $t('暂停') : $t('同步播放') }}</button>
        <label class="ch-check"><input v-model="muted" type="checkbox" />{{ $t('静音') }}</label>
        <small class="ch-muted">{{ $t('原片取第一镜素材的入点开始；两边同步播放、同步拖动。') }}</small>
      </div>
      <p v-if="!originalUrl || !resultUrl" class="ch-note warn">{{ $t('原片或成片不能在界面里播放（如 mkv / avi）。') }}</p>
      <div v-else-if="mode === 'side'" class="rx-cmp-side">
        <figure><figcaption>{{ $t('原片') }}</figcaption><video ref="a" :src="originalUrl" :muted="true" preload="auto" @loadedmetadata="sync"></video></figure>
        <figure><figcaption>{{ $t('成片') }}</figcaption><video ref="b" :src="resultUrl" :muted="muted" preload="auto" @timeupdate="follow" @loadedmetadata="sync"></video></figure>
      </div>
      <div v-else class="rx-cmp-wipe" @pointermove="onWipe" @pointerdown="onWipe">
        <video ref="b" class="under" :src="resultUrl" :muted="muted" preload="auto" @timeupdate="follow" @loadedmetadata="sync"></video>
        <div class="over" :style="{ clipPath: `inset(0 ${100 - wipe}% 0 0)` }">
          <video ref="a" :src="originalUrl" muted preload="auto" @loadedmetadata="sync"></video>
        </div>
        <div class="bar" :style="{ left: `${wipe}%` }"><span>{{ $t('原片') }}</span><span>{{ $t('成片') }}</span></div>
      </div>
      <input v-if="duration" v-model.number="pos" type="range" class="rx-cmp-seek" min="0" :max="duration" step="0.05" @input="seekBoth" />
    </div>
  </TModal>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import TModal from '../../../components/TModal.vue';
import { mediaUrl, playable } from './api';

const props = defineProps<{ open: boolean; original: string; originalIn: number; result: string }>();
const emit = defineEmits<{ close: [] }>();

const mode = ref<'side' | 'wipe'>('side');
const a = ref<HTMLVideoElement | null>(null);
const b = ref<HTMLVideoElement | null>(null);
const playing = ref(false);
const muted = ref(false);
const wipe = ref(50);
const pos = ref(0);
const duration = ref(0);

const originalUrl = computed(() => (props.original && playable(props.original) ? mediaUrl(props.original) : ''));
const resultUrl = computed(() => (props.result && playable(props.result) ? mediaUrl(props.result) : ''));

function sync(): void {
  if (b.value) duration.value = b.value.duration || 0;
  if (a.value && b.value) a.value.currentTime = props.originalIn + b.value.currentTime;
}
function follow(): void {
  if (!b.value) return;
  pos.value = b.value.currentTime;
  if (a.value && Math.abs(a.value.currentTime - (props.originalIn + b.value.currentTime)) > 0.25) a.value.currentTime = props.originalIn + b.value.currentTime;
  if (b.value.ended) playing.value = false;
}
function seekBoth(): void {
  if (b.value) b.value.currentTime = pos.value;
  if (a.value) a.value.currentTime = props.originalIn + pos.value;
}
function toggle(): void {
  playing.value = !playing.value;
  for (const v of [a.value, b.value]) {
    if (!v) continue;
    if (playing.value) void v.play().catch(() => {});
    else v.pause();
  }
}
function onWipe(e: PointerEvent): void {
  if (e.type === 'pointermove' && e.buttons !== 1) return;
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
  wipe.value = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
}
watch(() => props.open, (v) => { if (!v) { playing.value = false; a.value?.pause(); b.value?.pause(); } });
watch(mode, () => { playing.value = false; });
</script>

<style scoped>
.rx-cmp { display: flex; flex-direction: column; gap: 10px; }
.rx-cmp-side { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.rx-cmp-side figure { margin: 0; background: #000; border-radius: var(--radius-5); overflow: hidden; }
.rx-cmp-side figcaption { font-size: 12px; padding: 4px 8px; color: #ddd; background: #1c1c1c; }
.rx-cmp-side video { width: 100%; max-height: 56vh; display: block; }
.rx-cmp-wipe { position: relative; background: #000; border-radius: var(--radius-5); overflow: hidden; height: 56vh; cursor: ew-resize; touch-action: none; }
.rx-cmp-wipe video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
.rx-cmp-wipe .over { position: absolute; inset: 0; }
.rx-cmp-wipe .bar { position: absolute; top: 0; bottom: 0; width: 2px; background: #ffd400; transform: translateX(-1px); pointer-events: none; }
.rx-cmp-wipe .bar span { position: absolute; top: 8px; font-size: 11px; background: rgba(0, 0, 0, 0.6); color: #fff; padding: 1px 6px; border-radius: 4px; white-space: nowrap; }
.rx-cmp-wipe .bar span:first-child { right: 6px; }
.rx-cmp-wipe .bar span:last-child { left: 6px; }
.rx-cmp-seek { width: 100%; }
</style>
