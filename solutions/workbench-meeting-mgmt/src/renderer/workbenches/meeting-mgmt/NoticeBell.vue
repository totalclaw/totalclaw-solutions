<template>
  <div ref="root" class="mm-bell">
    <button
      type="button"
      class="ss-btn sm"
      :class="{ on: open }"
      :aria-expanded="open"
      :title="unread ? $t('{n} 未读', { n: unread }) : $t('通知')"
      data-test="mm-notice-toggle"
      @click="toggle"
    >
      <i class="ri-notification-3-line"></i>{{ $t('通知') }}<em v-if="unread" class="mm-bell__n" data-test="mm-notice-unread">{{ unread > 99 ? '99+' : unread }}</em>
    </button>
    <div v-if="open" class="mm-bell__panel" role="dialog" :aria-label="$t('通知')" data-test="mm-notice-panel">
      <header class="mm-bell__head">
        <strong>{{ $t('通知') }}</strong>
        <span v-if="unread" class="mm-bell__tag">{{ $t('{n} 未读', { n: unread }) }}</span>
        <span class="mm-bell__grow"></span>
        <button v-if="unread" type="button" class="ss-link" :disabled="busy" data-test="mm-notice-readall" @click="readAll">{{ $t('全部标为已读') }}</button>
      </header>
      <p v-if="error" class="ss-note danger"><i class="ri-error-warning-line"></i><span>{{ error }}</span></p>
      <p v-else-if="loading && !list.length" class="mm-bell__empty"><i class="ri-loader-4-line spin" aria-hidden="true"></i>{{ $t('正在加载…') }}</p>
      <p v-else-if="!list.length" class="mm-bell__empty"><i class="ri-mail-check-line" aria-hidden="true"></i>{{ $t('暂无通知') }}</p>
      <ul v-else class="mm-bell__list">
        <li v-for="n in list" :key="n.id" :class="{ unread: !n.read }" :data-test="`mm-notice-${n.id}`" @click="openNotice(n)">
          <i class="mm-bell__dot" aria-hidden="true"></i>
          <div class="mm-bell__body">
            <div class="mm-bell__top"><strong>{{ n.title || NOTICE_TYPE_LABEL[n.type] }}</strong><time>{{ fmtAgo(n.at) }}</time></div>
            <small v-if="n.summary">{{ n.summary }}</small>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * 会议智能管理 · 右上角「通知」按钮（2026-12-02 首页的通知栏删掉后收到这里）。
 * 红点 = 我的未读数（boot.unread，随 changed 事件刷新）；点开拉全部通知，点一条先标已读再跳到对象；Esc / 点外面关闭。
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { MmNotice } from '../../../shared/meetingMgmt/types';
import { NOTICE_TYPE_LABEL, errorMessage, fmtAgo, mm, mmBoot, openLink, refreshBoot } from './shared';

const root = ref<HTMLElement | null>(null);
const open = ref(false);
const list = ref<MmNotice[]>([]);
const loading = ref(false);
const busy = ref(false);
const error = ref('');
const unread = computed(() => Number(mmBoot.value?.unread) || 0);

async function load(): Promise<void> {
  loading.value = true;
  try {
    list.value = await mm<MmNotice[]>('notice.list', {});
    error.value = '';
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    loading.value = false;
  }
}
function toggle(): void {
  open.value = !open.value;
  if (open.value) void load();
}
async function readAll(): Promise<void> {
  busy.value = true;
  try {
    await mm('notice.read', { all: true });
    list.value = list.value.map((n) => ({ ...n, read: true }));
    await refreshBoot();
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    busy.value = false;
  }
}
async function openNotice(n: MmNotice): Promise<void> {
  if (!n.read) {
    try { await mm('notice.read', { ids: [n.id] }); } catch { /* 标已读失败不挡跳转 */ }
    void refreshBoot();
  }
  open.value = false;
  openLink(n.link);
}

function onDocDown(ev: MouseEvent): void {
  if (open.value && ev.target instanceof Element && !root.value?.contains(ev.target)) open.value = false;
}
function onDocKey(ev: KeyboardEvent): void {
  if (ev.key === 'Escape' && open.value) open.value = false;
}
onMounted(() => {
  document.addEventListener('mousedown', onDocDown);
  document.addEventListener('keydown', onDocKey);
});
onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onDocDown);
  document.removeEventListener('keydown', onDocKey);
});
</script>

<style scoped>
.mm-bell { position: relative; }
.mm-bell > .ss-btn.on { border-color: var(--color-brand); color: var(--color-brand); }
.mm-bell__n {
  font-style: normal;
  font-size: 10.5px;
  font-weight: 800;
  min-width: 17px;
  height: 17px;
  padding: 0 5px;
  border-radius: 9px;
  background: var(--color-danger);
  color: var(--color-on-accent);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-inline-start: 2px;
  font-variant-numeric: tabular-nums;
}
.mm-bell__panel {
  position: absolute;
  inset-inline-end: 0;
  top: calc(100% + 6px);
  z-index: 40;
  width: min(440px, calc(100vw - 48px));
  max-height: min(560px, calc(100vh - 140px));
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-6);
  background: var(--color-bg-card);
  box-shadow: 0 12px 32px color-mix(in srgb, var(--color-text-primary) 16%, transparent);
  overflow: hidden;
}
.mm-bell__head { display: flex; align-items: center; gap: 8px; padding: 12px 14px 8px; border-bottom: 1px solid var(--color-border); }
.mm-bell__head strong { font-size: 14px; font-weight: 800; }
.mm-bell__head .ss-link { font-size: 12.5px; }
.mm-bell__grow { flex: 1; }
.mm-bell__tag { padding: 2px 8px; border-radius: var(--radius-3); font-size: 11.5px; font-weight: 600; background: color-mix(in srgb, var(--color-danger) 10%, transparent); color: var(--color-danger); }
.mm-bell__panel > .ss-note { margin: 10px 14px; }
.mm-bell__empty { margin: 0; padding: 22px 14px; display: flex; align-items: center; justify-content: center; gap: 8px; color: var(--color-text-secondary); font-size: 12.5px; }
.mm-bell__list { list-style: none; margin: 0; padding: 6px; display: grid; gap: 2px; overflow-y: auto; align-content: start; scrollbar-width: thin; }
.mm-bell__list li { display: grid; grid-template-columns: 10px minmax(0, 1fr); gap: 9px; padding: 8px 10px; border-radius: var(--radius-3); cursor: pointer; transition: background-color .15s; }
.mm-bell__list li:hover { background: var(--color-bg-hover); }
.mm-bell__list li:hover strong { color: var(--color-brand); }
.mm-bell__dot { width: 7px; height: 7px; border-radius: 50%; margin-top: 6px; background: transparent; }
.mm-bell__list li.unread .mm-bell__dot { background: var(--color-danger); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-danger) 16%, transparent); }
.mm-bell__body { display: grid; grid-template-columns: minmax(0, 1fr); gap: 2px; min-width: 0; }
.mm-bell__top { display: flex; align-items: baseline; gap: 8px; min-width: 0; }
.mm-bell__top strong { flex: 1; font-size: 13px; font-weight: 700; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-bell__list li:not(.unread) .mm-bell__top strong { font-weight: 500; color: var(--color-text-secondary); }
.mm-bell__top time { flex: none; color: var(--color-text-muted, var(--color-text-secondary)); font-size: 11.5px; white-space: nowrap; }
.mm-bell__body small { color: var(--color-text-secondary); font-size: 12px; min-width: 0; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; overflow-wrap: anywhere; }
.spin { animation: mm-bell-spin 1s linear infinite; }
@keyframes mm-bell-spin { to { transform: rotate(360deg); } }
</style>
