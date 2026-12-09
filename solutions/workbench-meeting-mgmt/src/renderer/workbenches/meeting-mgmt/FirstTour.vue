<template>
  <Teleport to="body">
    <template v-if="cur">
      <div class="mm-tour-ring" :style="ringStyle" aria-hidden="true" data-test="mm-tour-ring"></div>
      <section
        ref="card"
        class="mm-tour"
        role="dialog"
        aria-modal="false"
        :aria-labelledby="titleId"
        :aria-describedby="textId"
        :style="cardStyle"
        tabindex="-1"
        data-test="mm-tour"
        :data-step="cur.key"
        @keydown.esc.stop.prevent="skip"
      >
        <header class="mm-tour__head">
          <span class="mm-tour__n" data-test="mm-tour-count">{{ pos + 1 }} / {{ list.length }}</span>
          <h4 :id="titleId">{{ cur.title }}</h4>
        </header>
        <p :id="textId" class="mm-tour__text">{{ cur.text }}</p>
        <footer class="mm-tour__foot">
          <button type="button" class="ss-link" data-test="mm-tour-skip" @click="skip">{{ $t('跳过') }}</button>
          <span class="mm-tour__grow"></span>
          <button v-if="pos > 0" type="button" class="ss-btn sm" data-test="mm-tour-prev" @click="go(-1)">{{ $t('上一步') }}</button>
          <button v-if="pos < list.length - 1" type="button" class="ss-btn sm primary" data-test="mm-tour-next" @click="go(1)">{{ $t('下一步') }}</button>
          <button v-else type="button" class="ss-btn sm primary" data-test="mm-tour-done" @click="finish">{{ $t('完成') }}</button>
        </footer>
      </section>
    </template>
  </Teleport>
</template>

<script setup lang="ts">
/**
 * 第一次进工作台的新手引导（2.2.0，用户定：要，但可跳过、只出现一次、可在帮助里重看）。
 * 不挡操作：没有全屏遮罩，只在目标元素外画一圈高亮 + 旁边一张小卡（上一步 / 下一步 / 跳过 / 完成）；层级低于弹窗（弹窗 1000 起）。
 * 每台电脑一次：跳过或完成后 localStorage[mm.tour.v1] = 'done'，之后不再自己弹；帮助菜单「重看新手引导」随时再看。
 * 某一步的目标不在页面上（比如这个人没有看板 / 系统设置、首页还没加载出来）就跳过那一步。
 */
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { t as i18nT } from '../../i18n';
import { mmBoot } from './shared';

export interface MmTourStep { key: string; sel: string; title: string; text: string }

const props = defineProps<{ /** 外壳判断现在适合自动弹（已加载、选了身份、没开配置引导、在首页） */ auto?: boolean }>();
const emit = defineEmits<{ (e: 'end', how: 'skip' | 'done'): void }>();

const TOUR_KEY = 'mm.tour.v1';
const WAIT_MS = 3000;
const POLL_MS = 100;

function seen(): boolean {
  try { return localStorage.getItem(TOUR_KEY) === 'done'; } catch { return false; }
}
function markSeen(): void {
  try { localStorage.setItem(TOUR_KEY, 'done'); } catch { /* 存不了就下次再弹 */ }
}

/** 步骤文字按这个人能看到什么来写（没有看板 / 系统设置就不提） */
function buildSteps(): MmTourStep[] {
  const b = mmBoot.value;
  const me = b?.me;
  const tabs = [
    i18nT('会议和任务是每天的主要工作。'),
    i18nT('项目把相关的会议和任务归在一起。'),
    ...(me?.canSeeBoard ? [i18nT('看板汇总各部门的整体进展。')] : []),
    ...(me?.isAdmin ? [i18nT('系统设置是管理员的后台，放在最右边。')] : []),
  ];
  const canSwitch = b?.canSwitchIdentity ?? !!me?.isAdmin;
  return [
    { key: 'start', sel: '[data-test="mm-start"]', title: i18nT('从这里开始'), text: i18nT('主线是：开会 → 拆成任务 → 跟进到完成 → 归档。第一次用，可以先建一场会议，或直接建一个任务。') },
    { key: 'tabs', sel: '[data-test="mm-tabs"]', title: i18nT('页签怎么分工'), text: tabs.join(' ') },
    { key: 'todos', sel: '[data-test="mm-home-todos"]', title: i18nT('待处理：每天先看这里'), text: i18nT('轮到你做的事都在这里：确认发言、接收任务、审批进展… 点一条直接去处理。') },
    {
      key: 'identity', sel: '[data-test="mm-identity"]', title: i18nT('当前身份'),
      text: [i18nT('按钮按这个身份的角色显示。'), ...(canSwitch ? [i18nT('管理员可以在这里切换成别人，代办或演示。')] : [])].join(' '),
    },
    { key: 'help', sel: '[data-test="mm-help"]', title: i18nT('帮助'), text: i18nT('随时可以在这里重看这段引导，或者查名词解释。') },
  ];
}

const list = ref<MmTourStep[]>([]);
const pos = ref(-1);
const cur = computed(() => (pos.value >= 0 ? list.value[pos.value] ?? null : null));
const running = computed(() => !!cur.value);
const card = ref<HTMLElement | null>(null);
const rect = ref<{ top: number; left: number; width: number; height: number } | null>(null);
const cardPos = ref<{ top: number; left: number }>({ top: 16, left: 16 });
const uid = Math.random().toString(36).slice(2, 8);
const titleId = `mm-tour-t-${uid}`;
const textId = `mm-tour-d-${uid}`;
let returnFocus: HTMLElement | null = null;

const target = (s: MmTourStep | null | undefined) => (s ? document.querySelector<HTMLElement>(s.sel) : null);

const ringStyle = computed(() => {
  const r = rect.value;
  if (!r) return { display: 'none' };
  const pad = 6;
  return { top: `${r.top - pad}px`, left: `${r.left - pad}px`, width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px` };
});
const cardStyle = computed(() => ({ top: `${cardPos.value.top}px`, left: `${cardPos.value.left}px` }));

/** 卡片放在目标下方，放不下放上方，都放不下贴窗口底部；横向夹在窗口里 */
function place(): void {
  const el = target(cur.value);
  if (!el) { rect.value = null; return; }
  const r = el.getBoundingClientRect();
  rect.value = { top: r.top, left: r.left, width: r.width, height: r.height };
  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 800;
  const cw = card.value?.offsetWidth || 320;
  const ch = card.value?.offsetHeight || 170;
  const gap = 14;
  let top: number;
  if (r.bottom + gap + ch <= vh - 8) top = r.bottom + gap;
  else if (r.top - gap - ch >= 8) top = r.top - gap - ch;
  else top = Math.max(8, vh - ch - 16);
  const left = Math.min(Math.max(16, r.left), Math.max(16, vw - cw - 16));
  cardPos.value = { top: Math.round(top), left: Math.round(left) };
}
let raf = 0;
function schedulePlace(): void {
  if (raf) return;
  raf = requestAnimationFrame(() => { raf = 0; place(); });
}

async function show(i: number): Promise<void> {
  pos.value = i;
  await nextTick();
  target(cur.value)?.scrollIntoView?.({ block: 'nearest' });
  place();
  await nextTick();
  place();
}

/** 往前 / 往后走一步；目标已经不在页面上的步骤跳过，没有可去的就结束 */
function go(dir: 1 | -1): void {
  let i = pos.value + dir;
  while (i >= 0 && i < list.value.length && !target(list.value[i])) i += dir;
  if (i < 0) return;
  if (i >= list.value.length) { finish(); return; }
  void show(i);
}

function listen(on: boolean): void {
  window.removeEventListener('resize', schedulePlace);
  window.removeEventListener('scroll', schedulePlace, true);
  if (!on) return;
  window.addEventListener('resize', schedulePlace);
  window.addEventListener('scroll', schedulePlace, true);
}

function end(how: 'skip' | 'done'): void {
  markSeen();
  pos.value = -1;
  list.value = [];
  rect.value = null;
  listen(false);
  if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
  returnFocus = null;
  emit('end', how);
}
function skip(): void { end('skip'); }
function finish(): void { end('done'); }

let waitTimer: ReturnType<typeof setTimeout> | null = null;
function stopWaiting(): void {
  if (waitTimer) clearTimeout(waitTimer);
  waitTimer = null;
}
/** 开始：等第一步的目标出来（首页数据要加载一下），最多等 WAIT_MS；之后只放目标在页面上的步骤 */
function start(): void {
  stopWaiting();
  const t0 = Date.now();
  const tick = (): void => {
    waitTimer = null;
    const steps = buildSteps();
    if (!target(steps[0]) && Date.now() - t0 < WAIT_MS) { waitTimer = setTimeout(tick, POLL_MS); return; }
    const avail = steps.filter((s) => !!target(s));
    if (!avail.length) return;
    returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    list.value = avail;
    listen(true);
    void show(0).then(() => card.value?.focus({ preventScroll: true }));
  };
  tick();
}

// 自动弹：条件满足、这台电脑还没看过、没在放
watch(() => props.auto, (v) => {
  if (!v) { stopWaiting(); return; }
  if (!seen() && !running.value && !waitTimer) start();
}, { immediate: true });

onBeforeUnmount(() => {
  stopWaiting();
  listen(false);
  if (raf) cancelAnimationFrame(raf);
});

defineExpose({ start, running });
</script>

<style scoped>
.mm-tour-ring {
  position: fixed; z-index: 899; pointer-events: none; box-sizing: border-box;
  border: 2px solid var(--color-brand); border-radius: var(--radius-5, 10px);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-brand) 18%, transparent);
  transition: top .18s, left .18s, width .18s, height .18s;
}
.mm-tour {
  position: fixed; z-index: 900; width: min(320px, calc(100vw - 32px)); box-sizing: border-box; display: grid; gap: 8px; padding: 14px 16px 12px;
  border: 1px solid color-mix(in srgb, var(--color-brand) 30%, var(--color-border)); border-radius: var(--radius-5, 10px);
  background: var(--color-bg-elevated, var(--color-bg-card)); color: var(--color-text-primary);
  box-shadow: 0 14px 36px color-mix(in srgb, var(--color-text-primary) 20%, transparent);
  outline: none;
}
.mm-tour__head { display: flex; align-items: center; gap: 8px; }
.mm-tour__head h4 { margin: 0; font-size: 14px; font-weight: 800; }
.mm-tour__n { padding: 0 7px; border-radius: var(--radius-pill); font-size: 11px; font-weight: 700; line-height: 18px; background: color-mix(in srgb, var(--color-brand) 12%, transparent); color: var(--color-brand); font-variant-numeric: tabular-nums; }
.mm-tour__text { margin: 0; font-size: 12.5px; line-height: 1.6; color: var(--color-text-secondary); }
.mm-tour__foot { display: flex; align-items: center; gap: 8px; padding-top: 2px; }
.mm-tour__foot .ss-link { font-size: 12.5px; }
.mm-tour__grow { flex: 1; }
@media (prefers-reduced-motion: reduce) { .mm-tour-ring { transition: none; } }
</style>
