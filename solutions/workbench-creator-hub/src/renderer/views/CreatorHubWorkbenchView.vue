<template>
  <div class="ch-wb ch-console" data-test="creator-hub">
    <header class="ch-top">
      <div class="ch-brand">
        <PageBackButton />
        <span class="heading-icon sm"><i class="ri-apps-2-line"></i></span>
        <div class="ch-brand-text">
          <strong>{{ $t('多平台内容运营工作台') }}</strong>
          <small>{{ $t('你本人登录、你本人发布，数据只存在这台电脑上') }}</small>
        </div>
      </div>
      <nav class="ch-scope" :aria-label="$t('平台视角')" data-test="scope-bar">
        <button type="button" :class="{ on: platform === 'all' }" data-scope="all" @click="setPlatform('all')">
          <i class="ri-apps-line"></i>{{ $t('全部') }}<small v-if="boot">{{ loggedCount }}/{{ boot.platforms.length }}</small>
        </button>
        <button
          v-for="p in boot?.platforms || []"
          :key="p.id"
          type="button"
          :class="{ on: platform === p.id }"
          :data-scope="p.id"
          :title="scopeTitle(p.id)"
          @click="setPlatform(p.id)"
        >
          <span class="ch-dot" :class="scopeDot(p.id)"></span>{{ platformName(p.id) }}
        </button>
      </nav>
      <div class="ch-top-actions">
        <button type="button" class="ch-btn sm ghost" data-test="palette-open" :title="$t('搜索功能（Ctrl / ⌘ + K）')" @click="openPalette"><i class="ri-search-line"></i><kbd>{{ isMac ? '⌘K' : 'Ctrl K' }}</kbd></button>
        <button type="button" class="ch-btn sm" :disabled="loading" @click="load"><i :class="loading ? 'ri-loader-4-line spin' : 'ri-refresh-line'"></i>{{ $t('刷新') }}</button>
      </div>
    </header>

    <p v-if="loadError" class="ch-msg bad" role="alert">{{ loadError }}</p>

    <div class="ch-body">
      <aside class="ch-nav" :aria-label="$t('功能菜单')">
        <div v-for="g in groups" :key="g.id" class="ch-nav-group">
          <p class="ch-nav-title">{{ g.title() }}</p>
          <button
            v-for="it in g.items"
            :key="it.def.id"
            type="button"
            class="ch-nav-item"
            :class="{ on: page === it.def.id, blocked: !!it.blocked }"
            :data-page="it.def.id"
            :title="it.blocked || it.def.hint()"
            :aria-current="page === it.def.id ? 'page' : undefined"
            @click="go(it.def.id)"
          >
            <i :class="it.def.icon"></i>
            <span class="grow ellipsis">{{ it.def.title() }}</span>
            <em v-if="it.badge" class="ch-badge" :class="{ warn: it.badge.warn }">{{ it.badge.n > 99 ? '99+' : it.badge.n }}</em>
          </button>
        </div>
        <ul class="ch-rules-mini">
          <li><i class="ri-user-follow-line"></i>{{ $t('只用你本人登录的账号') }}</li>
          <li><i class="ri-hand-coin-line"></i>{{ $t('评论与发布由你确认、由你点发出') }}</li>
          <li><i class="ri-timer-line"></i>{{ $t('低频查看，遇到验证 / 限频立即停') }}</li>
          <li><i class="ri-hard-drive-2-line"></i>{{ $t('数据只存本机，不上传') }}</li>
        </ul>
      </aside>

      <main class="ch-main" data-test="page-main">
        <header class="ch-phead">
          <div class="grow">
            <p class="ch-crumb">
              <span>{{ platform === 'all' ? $t('全部平台') : platformName(platform) }}</span>
              <i class="ri-arrow-right-s-line"></i>
              <span>{{ groupTitle(current.group) }}</span>
              <i class="ri-arrow-right-s-line"></i>
              <strong>{{ current.title() }}</strong>
            </p>
            <h1 data-test="page-title">{{ current.title() }}</h1>
            <p class="subtitle">{{ current.hint() }}</p>
          </div>
          <div id="ch-page-actions" class="ch-page-actions"></div>
        </header>
        <p v-if="blockedHere" class="ch-note warn"><i class="ri-information-line"></i><span>{{ blockedHere }}</span></p>
        <template v-if="boot">
          <component :is="current.comp" :key="current.id" />
        </template>
        <p v-else-if="loading" class="ch-empty"><i class="ri-loader-4-line spin"></i> {{ $t('加载中…') }}</p>
      </main>
    </div>

    <div v-if="palette" class="ch-palette-overlay" data-test="palette" @click.self="palette = false">
      <div class="ch-palette" role="dialog" :aria-label="$t('搜索功能')">
        <input ref="paletteInput" v-model="paletteQ" class="ch-in" :placeholder="$t('输入功能名，如「发布」「风控」「粉丝」')" @keydown.down.prevent="paletteIdx = Math.min(paletteIdx + 1, paletteHits.length - 1)" @keydown.up.prevent="paletteIdx = Math.max(paletteIdx - 1, 0)" @keydown.enter.prevent="pickPalette(paletteHits[paletteIdx])" @keydown.esc="palette = false" />
        <ul>
          <li v-for="(h, i) in paletteHits" :key="h.id" :class="{ on: i === paletteIdx }" @mouseenter="paletteIdx = i" @click="pickPalette(h)">
            <i :class="h.icon"></i><strong>{{ h.title() }}</strong><small class="ellipsis">{{ h.hint() }}</small>
          </li>
          <li v-if="!paletteHits.length" class="empty">{{ $t('没有匹配的功能') }}</li>
        </ul>
      </div>
    </div>

    <AssistantFloat v-if="boot" />
  </div>
</template>

<script setup lang="ts">
/**
 * 多平台内容运营工作台（方案 workbench-creator-hub）· 控制台外壳。
 *
 * 顶栏平台视角（全部 / 单个平台，带登录状态点）+ 左侧分组菜单（角标）+ 页头（面包屑、标题、说明、页面操作）+ 页面区。
 * 页面登记在 console/pages.ts；页面通过 useHub() 拿 boot、视角、跳页、任务执行。控制台本身不是流水线：
 * 真正有先后的操作（发布、评论回复、文案提取、关键词采集）在各自页面里用吸顶步骤条，每步独立状态
 * （docs/solution-workbench-ux-guidelines.md）。
 *
 * 功能划分参考了开源项目 CreatorHub（github.com/3441293738/creatorhub，源码公开但限制商用的自定义协议），
 * 只参考功能与界面组织，代码全部自写；刻意不做它的代理池、指纹伪装、签名逆向、自动评论 / 点赞 / 私信陌生人、
 * 去水印下载他人作品、批量采集评论者 / 粉丝名单（见 docs/creator-hub-gap-review.md 第 3 节）。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue';
import { t as i18nT } from '../i18n';
import { useDialog } from '../composables/useDialog';
import PageBackButton from '../components/PageBackButton.vue';
import type { CreatorHubBoot, HandoffQuery } from '../../shared/creatorHub/types';
import type { CreatorPlatformId } from '../../shared/creatorHub/platforms';
import { errorMessage, hub, loggedInPlatforms, platformAccounts, platformName } from '../workbenches/creator-hub/shared';
import { registerAccounts } from '../workbenches/creator-hub/pageIo';
import { GROUPS, PAGES, pageBlockedReason, pageDef, type GroupId, type PageDef } from '../workbenches/creator-hub/console/pages';
import { HUB_CTX, type HubContext, type PageId, type PlatformScope, type TaskHandle, type TaskSpec } from '../workbenches/creator-hub/console/hubContext';
import { markCancelled, runTask as runTaskImpl } from '../workbenches/creator-hub/console/taskRunner';
import { attachScheduler, detachScheduler, setBackground } from '../workbenches/creator-hub/console/scheduler';
import '../workbenches/creator-hub/console/coreJobs';
import AssistantFloat from '../workbenches/creator-hub/assistant/AssistantFloat.vue';

const boot = ref<CreatorHubBoot | null>(null);
const loading = ref(false);
const loadError = ref('');
const LS_KEY = 'creator-hub.console';
const saved = (() => { try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch { return {}; } })();
const platform = ref<PlatformScope>(typeof saved.platform === 'string' ? saved.platform : 'all');
const page = ref<PageId>(PAGES.some((p) => p.id === saved.page) ? saved.page : 'overview');
const query = ref<HandoffQuery & Record<string, string | undefined>>({});
const now = ref(Date.now());
const isMac = /Mac/i.test(navigator.platform || navigator.userAgent || '');
const dialog = useDialog();

watch([platform, page], () => {
  try { localStorage.setItem(LS_KEY, JSON.stringify({ platform: platform.value, page: page.value })); } catch { /* 隐私模式 */ }
});

const current = computed<PageDef>(() => pageDef(page.value));
const blockedHere = computed(() => pageBlockedReason(current.value, platform.value, platformName));
const loggedCount = computed(() => loggedInPlatforms(boot.value).length);

const groups = computed(() => GROUPS.map((g) => ({
  id: g.id,
  title: g.title,
  items: PAGES.filter((p) => p.group === g.id).map((def) => ({
    def,
    blocked: pageBlockedReason(def, platform.value, platformName),
    badge: boot.value && def.badge ? def.badge(boot.value, platform.value, now.value) : undefined,
  })),
})));

function groupTitle(id: GroupId): string {
  return GROUPS.find((g) => g.id === id)?.title() || '';
}

/** 平台的状态点：同平台多个账号时，任一个在风控就提示风控；任一个已登录就算已登录 */
function scopeStatus(id: CreatorPlatformId): { risk: '' | 'manual' | 'cooling'; status: string; n: number } {
  const b = boot.value;
  if (!b) return { risk: '', status: '', n: 0 };
  const list = platformAccounts(b, id);
  const risks = list.map((a) => b.risk[a.id || id]).filter((r) => r && r.level > 0);
  const status = list.some((a) => a.status === 'logged_in') ? 'logged_in' : list.some((a) => a.status === 'logged_out') ? 'logged_out' : 'unknown';
  return { risk: risks.length ? (risks.some((r) => r!.needsManual) ? 'manual' : 'cooling') : '', status, n: list.length };
}

function scopeDot(id: CreatorPlatformId): string {
  const s = scopeStatus(id);
  return s.risk ? 'risk' : s.status;
}

function scopeTitle(id: CreatorPlatformId): string {
  const s = scopeStatus(id);
  const head = s.risk ? (s.risk === 'manual' ? i18nT('风控：等你解除') : i18nT('风控冷却中')) : s.status === 'logged_in' ? i18nT('已登录') : s.status === 'logged_out' ? i18nT('未登录') : i18nT('未检测');
  return s.n > 1 ? i18nT('{p0} · {n} 个账号', { p0: head, n: s.n }) : head;
}

function setPlatform(p: PlatformScope): void {
  platform.value = p;
}

function go(id: PageId, q?: HandoffQuery & Record<string, string | undefined>): void {
  query.value = q ? { ...q } : {};
  if (q?.platform && boot.value?.platforms.some((p) => p.id === q.platform)) platform.value = q.platform as CreatorPlatformId;
  page.value = id;
  void nextTick(() => document.querySelector('.ch-main')?.scrollTo({ top: 0 }));
}

async function load(): Promise<void> {
  loading.value = true;
  try {
    const b = await hub<CreatorHubBoot>('boot');
    // 同平台多账号：登记每个后加账号的浏览器档案（读页面 / 打开页面时按账号开在它自己的档案里）
    registerAccounts(b.accountList || Object.values(b.accounts || {}));
    boot.value = b;
    now.value = Date.now();
    loadError.value = '';
    setBackground(!!b.settings.background);
  } catch (e) {
    loadError.value = i18nT('加载失败：{p0}', { p0: errorMessage(e) });
  } finally {
    loading.value = false;
  }
}

/** 任务状态一变就轻量刷新（防抖），队列角标与概览跟着变 */
let reloadTimer: ReturnType<typeof setTimeout> | null = null;
function softReload(): void {
  if (reloadTimer) clearTimeout(reloadTimer);
  reloadTimer = setTimeout(() => { reloadTimer = null; void load(); }, 400);
}

function sdkNotify(): any {
  return (globalThis as any).__TOTALCLAW_SDK__?.forSolution?.('workbench-creator-hub')?.notify;
}

const ctx: HubContext = {
  boot,
  platform,
  page,
  query,
  reload: load,
  go,
  setPlatform,
  runTask: <T,>(spec: TaskSpec, fn: (t: TaskHandle) => Promise<T>) => runTaskImpl(spec, fn, { changed: softReload }),
  async cancelTask(id: string) {
    markCancelled(id);
    await hub('task.cancel', { id });
    softReload();
  },
  toast(kind, text) {
    const n = sdkNotify();
    const fn = n?.[kind] || n?.info;
    if (typeof fn === 'function') fn(text);
  },
  confirm: (text, opts) => dialog.confirm({ message: text, ...(opts?.title ? { title: opts.title } : {}), ...(opts?.danger ? { danger: true } : {}) } as any),
  prompt: (text, defaultValue) => dialog.prompt(text, defaultValue),
  on(event, fn) {
    const sdk = (globalThis as any).__TOTALCLAW_SDK__?.forSolution?.('workbench-creator-hub');
    return typeof sdk?.on === 'function' ? sdk.on(event, fn) : () => {};
  },
};
provide(HUB_CTX, ctx);

// ── Ctrl / ⌘ + K 搜索功能 ──
const palette = ref(false);
const paletteQ = ref('');
const paletteIdx = ref(0);
const paletteInput = ref<HTMLInputElement | null>(null);
const paletteHits = computed(() => {
  const q = paletteQ.value.trim().toLowerCase();
  if (!q) return PAGES;
  return PAGES.filter((p) => `${p.title()} ${p.hint()} ${p.id}`.toLowerCase().includes(q));
});
watch(paletteQ, () => { paletteIdx.value = 0; });
function openPalette(): void {
  palette.value = true;
  paletteQ.value = '';
  void nextTick(() => paletteInput.value?.focus());
}
function pickPalette(p?: PageDef): void {
  if (!p) return;
  palette.value = false;
  go(p.id);
}
function onKey(e: KeyboardEvent): void {
  if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
    e.preventDefault();
    if (palette.value) palette.value = false;
    else openPalette();
  }
}

let clock: ReturnType<typeof setInterval> | null = null;
onMounted(() => {
  void load();
  window.addEventListener('keydown', onKey);
  clock = setInterval(() => { now.value = Date.now(); }, 30_000);
  attachScheduler({ boot: () => boot.value, reload: load, runTask: ctx.runTask });
});
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey);
  if (clock) clearInterval(clock);
  if (reloadTimer) clearTimeout(reloadTimer);
  detachScheduler();
});
</script>

<style>
/* 外层 .page-wrap 是 overflow:hidden：路由页自己给滚动区；sticky 进度条以本容器为滚动上下文。
   子组件（各步骤）共用这里的 .ch-* 样式，所以不加 scoped，统一挂在 .ch-wb 下。 */
.ch-wb { display: grid; gap: 14px; padding: 18px 22px 40px; max-width: 1440px; margin: 0 auto; width: 100%; box-sizing: border-box; flex: 1; min-height: 0; overflow-y: auto; align-content: start; }
.ch-wb .workbench-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.ch-wb .heading { display: flex; gap: 14px; align-items: flex-start; }
.ch-wb .heading-icon { width: 48px; height: 48px; border-radius: var(--radius-6); display: inline-flex; align-items: center; justify-content: center; background: color-mix(in srgb, var(--color-brand) 14%, transparent); color: var(--color-brand); font-size: var(--font-size-2xl); flex: 0 0 auto; }
.ch-wb .eyebrow { margin: 0; font-size: var(--font-size-xs); font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: var(--color-text-secondary); }
.ch-wb h1 { margin: 2px 0 4px; font-size: 22px; }
.ch-wb .subtitle { margin: 0; color: var(--color-text-secondary); font-size: var(--font-size-md); line-height: 1.6; max-width: 920px; }
.ch-wb .header-actions { display: flex; gap: 8px; align-items: center; }

.ch-rules { display: flex; flex-wrap: wrap; gap: 8px; }
.ch-rules span { display: inline-flex; align-items: center; gap: 6px; padding: 5px 10px; border-radius: var(--radius-pill); border: 1px solid var(--color-border); background: var(--color-bg-card); font-size: 12.5px; color: var(--color-text-secondary); }
.ch-rules i { color: var(--color-brand); }

.ch-section { display: grid; gap: 12px; }
.ch-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.ch-muted { color: var(--color-text-secondary); font-size: 12.5px; line-height: 1.6; }
.ch-empty { color: var(--color-text-secondary); font-size: 13px; padding: 10px 0; margin: 0; }
.ch-note { display: flex; gap: 8px; align-items: flex-start; margin: 0; padding: 9px 12px; border-radius: var(--radius-4); background: color-mix(in srgb, var(--color-brand) 7%, transparent); font-size: 12.5px; line-height: 1.6; }
.ch-note i { color: var(--color-brand); font-size: 16px; margin-top: 1px; }
.ch-note.warn { background: color-mix(in srgb, var(--color-warning) 10%, transparent); }
.ch-note.warn i { color: var(--color-warning); }
.ch-msg { margin: 0; padding: 8px 12px; border-radius: var(--radius-4); font-size: 12.5px; line-height: 1.6; background: color-mix(in srgb, var(--color-success) 10%, transparent); color: var(--color-text-primary); white-space: pre-wrap; }
.ch-msg.bad { background: color-mix(in srgb, var(--color-danger) 10%, transparent); color: var(--color-danger); }
/* 被闸门拦下（频率间隔 / 风控冷却 / 夜间休眠 / 每小时上限）：这次没做，不是坏了 —— 提醒色，不用成功的绿底 */
.ch-msg.warn { background: color-mix(in srgb, var(--color-warning) 14%, transparent); color: var(--color-text-primary); }
.ch-h4, .ch-sub h4 { margin: 4px 0 0; font-size: 13.5px; }
.ch-sub { display: grid; gap: 8px; }
/* 通用小工具类也挂在 .ch-wb 下：本样式不 scoped，裸 .ellipsis / .grow 会漏到整个 App */
.ch-wb .ellipsis { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.ch-wb .grow { flex: 1; min-width: 0; }

.ch-btn { display: inline-flex; align-items: center; gap: 6px; padding: 6px 14px; border-radius: var(--radius-4); border: 1px solid var(--color-border); background: var(--color-bg-card); color: var(--color-text-primary); font: inherit; font-size: 13px; cursor: pointer; white-space: nowrap; }
.ch-btn:hover:not(:disabled) { border-color: var(--color-brand); color: var(--color-brand); }
.ch-btn.pri { background: var(--color-brand); border-color: var(--color-brand); color: var(--color-text-on-primary, #fff); }
.ch-btn.pri:hover:not(:disabled) { color: var(--color-text-on-primary, #fff); filter: brightness(1.05); }
.ch-btn.ghost { background: transparent; }
.ch-btn.sm { padding: 4px 10px; font-size: 12.5px; }
.ch-btn.xs { padding: 2px 8px; font-size: 12px; }
.ch-btn:disabled { opacity: .5; cursor: default; }

.ch-seg { display: inline-flex; gap: 2px; padding: 3px; border-radius: var(--radius-4); background: var(--color-bg-hover); }
.ch-seg.wrap { flex-wrap: wrap; }
.ch-seg button { border: 0; background: transparent; padding: 4px 12px; border-radius: var(--radius-3, 6px); font: inherit; font-size: 12.5px; cursor: pointer; color: var(--color-text-secondary); }
.ch-seg button.on { background: var(--color-bg-card); color: var(--color-text-primary); font-weight: 700; box-shadow: var(--shadow-card); }
.ch-seg small { margin-inline-start: 4px; color: var(--color-text-secondary); }

.ch-chip { display: inline-flex; align-items: center; font-style: normal; font-size: 11.5px; padding: 1px 8px; border-radius: var(--radius-pill); background: var(--color-bg-hover); color: var(--color-text-secondary); white-space: nowrap; }
.ch-chip.logged_in, .ch-chip.sent, .ch-chip.submitted, .ch-chip.handback { background: color-mix(in srgb, var(--color-success) 16%, transparent); color: var(--color-success); }
.ch-chip.logged_out, .ch-chip.failed { background: color-mix(in srgb, var(--color-danger) 14%, transparent); color: var(--color-danger); }
.ch-chip.warn, .ch-chip.approved { background: color-mix(in srgb, var(--color-warning) 16%, transparent); color: var(--color-warning); }
.ch-chip.drafted, .ch-chip.new { background: color-mix(in srgb, var(--color-brand) 14%, transparent); color: var(--color-brand); }

.ch-mark { display: inline-flex; align-items: center; justify-content: center; min-width: 30px; height: 30px; padding: 0 4px; border-radius: 8px; color: #fff; font-weight: 800; font-size: 12px; flex: 0 0 auto; }
.ch-mark.sm { min-width: 24px; height: 24px; font-size: 11px; border-radius: 6px; }

.ch-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr)); gap: 10px; }
.ch-pcard { border: 1px solid var(--color-border); border-radius: var(--radius-5); padding: 12px; display: grid; gap: 8px; background: var(--color-bg-card); }
.ch-pcard.is-logged_in { border-color: color-mix(in srgb, var(--color-success) 50%, var(--color-border)); }
.ch-pcard header { display: flex; align-items: center; gap: 8px; }
.ch-pcard header strong { flex: 1; }
.ch-pnote { margin: 0; font-size: 12px; color: var(--color-text-secondary); line-height: 1.5; }
.ch-pnote.ch-perr { color: var(--color-danger); }
.ch-caps { list-style: none; margin: 0; padding: 0; display: grid; gap: 3px; font-size: 12px; color: var(--color-text-secondary); }
.ch-caps i { margin-inline-end: 5px; color: var(--color-brand); }
.ch-pcard footer { display: flex; flex-wrap: wrap; gap: 6px; }

.ch-tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 130px), 1fr)); gap: 8px; }
.ch-tile { border: 1px solid var(--color-border); border-radius: var(--radius-4); padding: 8px 12px; display: grid; gap: 2px; background: var(--color-bg-card); }
.ch-tile small { color: var(--color-text-secondary); font-size: 12px; }
.ch-tile strong { font-size: 18px; font-variant-numeric: tabular-nums; }
.ch-tile strong.sm { font-size: 13px; }

.ch-table-wrap { overflow-x: auto; }
.ch-table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
.ch-table th, .ch-table td { border-bottom: 1px solid var(--color-border); padding: 6px 8px; text-align: start; vertical-align: top; font-variant-numeric: tabular-nums; }
.ch-table th { color: var(--color-text-secondary); font-weight: 600; white-space: nowrap; }
.ch-table td.title { max-width: 360px; line-height: 1.5; }
.ch-table td.ops { white-space: nowrap; display: flex; gap: 4px; }
.ch-table.compact td, .ch-table.compact th { padding: 4px 8px; }

.ch-form { display: grid; gap: 10px; }
.ch-form.inline { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 8px; }
.ch-field { display: grid; gap: 4px; font-size: 12.5px; }
.ch-field > span { color: var(--color-text-secondary); }
.ch-in { border: 1px solid var(--color-border); border-radius: var(--radius-4); padding: 6px 10px; font: inherit; font-size: 13px; background: var(--color-bg-card); color: inherit; box-sizing: border-box; width: 100%; }
textarea.ch-in { resize: vertical; line-height: 1.5; }
.ch-check { display: flex; align-items: center; gap: 8px; font-size: 13px; }
.ch-drop { display: flex; align-items: center; gap: 10px; border: 1px dashed var(--color-border); border-radius: var(--radius-4); padding: 10px 12px; }
.ch-drop.over { border-color: var(--color-brand); background: color-mix(in srgb, var(--color-brand) 6%, transparent); }
.ch-drop strong { flex: 1; font-size: 13px; font-weight: 500; }

.ch-pubgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr)); gap: 8px; }
.ch-pubopt { display: flex; align-items: center; gap: 8px; border: 1px solid var(--color-border); border-radius: var(--radius-4); padding: 8px 10px; cursor: pointer; background: var(--color-bg-card); }
.ch-pubopt.on { border-color: var(--color-brand); box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-brand) 14%, transparent); }
.ch-pubopt span.grow { display: grid; gap: 2px; }
.ch-pubopt small { color: var(--color-text-secondary); font-size: 11.5px; line-height: 1.4; }
.ch-captions { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); gap: 8px; }

.ch-runs, .ch-list, .ch-comments, .ch-monitors, .ch-items { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.ch-runs li { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; border: 1px solid var(--color-border); border-radius: var(--radius-4); padding: 8px 10px; font-size: 12.5px; }
.ch-runs li small { flex-basis: 100%; color: var(--color-text-secondary); line-height: 1.5; }
.ch-steps-inline { display: inline-flex; flex-wrap: wrap; gap: 4px; }
.ch-steps-inline em { font-style: normal; font-size: 11.5px; padding: 1px 6px; border-radius: 4px; background: var(--color-bg-hover); color: var(--color-text-secondary); }
.ch-steps-inline em.done { color: var(--color-success); }
.ch-steps-inline em.running { color: var(--color-brand); }
.ch-steps-inline em.failed { color: var(--color-danger); }
.ch-steps-inline em.handback { color: var(--color-warning); font-weight: 700; }
.ch-list li { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 12.5px; padding: 6px 0; border-bottom: 1px solid var(--color-border); }

.ch-comments li { border: 1px solid var(--color-border); border-radius: var(--radius-4); padding: 10px 12px; display: grid; gap: 6px; background: var(--color-bg-card); }
.ch-comments li.is-approved { border-color: color-mix(in srgb, var(--color-warning) 55%, var(--color-border)); }
.ch-comments li.is-sent, .ch-comments li.is-skipped { opacity: .75; }
.ch-chead { display: flex; align-items: center; gap: 8px; font-size: 12.5px; }
.ch-chead small { color: var(--color-text-secondary); }
.ch-chead .ch-chip { margin-inline-start: auto; }
.ch-ctext { margin: 0; font-size: 13.5px; line-height: 1.6; white-space: pre-wrap; }

.ch-monitors > li { border: 1px solid var(--color-border); border-radius: var(--radius-4); padding: 10px 12px; display: grid; gap: 6px; background: var(--color-bg-card); }
.ch-monitors > li.paused { border-color: color-mix(in srgb, var(--color-danger) 45%, var(--color-border)); }
.ch-monitors header { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 12.5px; }
.ch-monitors header small { color: var(--color-text-secondary); }
.ch-items { gap: 4px; }
.ch-items li { display: flex; align-items: center; gap: 6px; font-size: 12.5px; }
.ch-items li small { color: var(--color-text-secondary); white-space: nowrap; }

.ch-audit { display: grid; gap: 8px; }
.ch-wb .spin { animation: ch-spin 1s linear infinite; }
@keyframes ch-spin { to { transform: rotate(360deg); } }

/* ── 控制台外壳 ── */
.ch-console { max-width: none; padding: 0; gap: 0; overflow: hidden; display: flex; flex-direction: column; }
.ch-top { display: flex; align-items: center; gap: 12px; padding: 10px 16px; border-bottom: 1px solid var(--color-border); background: var(--color-bg-card); flex: 0 0 auto; }
.ch-brand { display: flex; align-items: center; gap: 10px; flex: 0 0 auto; }
.ch-brand-text { display: grid; line-height: 1.3; }
.ch-brand-text strong { font-size: 15px; }
.ch-brand-text small { color: var(--color-text-secondary); font-size: 11.5px; }
.ch-wb .heading-icon.sm { width: 34px; height: 34px; font-size: 18px; }
.ch-scope { display: flex; gap: 4px; flex: 1; min-width: 0; overflow-x: auto; scrollbar-width: thin; padding: 2px; }
.ch-scope button { display: inline-flex; align-items: center; gap: 6px; border: 1px solid transparent; background: transparent; color: var(--color-text-secondary); padding: 5px 10px; border-radius: var(--radius-pill); font: inherit; font-size: 12.5px; cursor: pointer; white-space: nowrap; }
.ch-scope button:hover { background: var(--color-bg-hover); color: var(--color-text-primary); }
.ch-scope button.on { background: color-mix(in srgb, var(--color-brand) 12%, transparent); border-color: color-mix(in srgb, var(--color-brand) 40%, transparent); color: var(--color-brand); font-weight: 700; }
.ch-scope small { color: inherit; opacity: .75; }
.ch-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--color-border); flex: 0 0 auto; }
.ch-dot.logged_in { background: var(--color-success); }
.ch-dot.logged_out { background: var(--color-danger); }
.ch-dot.risk { background: var(--color-warning); box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-warning) 30%, transparent); }
.ch-top-actions { display: flex; gap: 6px; flex: 0 0 auto; }
.ch-top-actions kbd { font: inherit; font-size: 11px; color: var(--color-text-secondary); }
.ch-body { display: grid; grid-template-columns: 216px minmax(0, 1fr); flex: 1; min-height: 0; }
.ch-nav { border-inline-end: 1px solid var(--color-border); overflow-y: auto; padding: 10px 8px 16px; display: grid; align-content: start; gap: 10px; background: color-mix(in srgb, var(--color-bg-card) 60%, transparent); }
.ch-nav-group { display: grid; gap: 1px; }
.ch-nav-title { margin: 0 0 3px; padding: 0 10px; font-size: 11px; font-weight: 800; letter-spacing: .06em; color: var(--color-text-secondary); text-transform: uppercase; }
.ch-nav-item { display: flex; align-items: center; gap: 9px; padding: 7px 10px; border-radius: var(--radius-4); border: 0; background: transparent; color: var(--color-text-primary); font: inherit; font-size: 13px; cursor: pointer; text-align: start; }
.ch-nav-item i { font-size: 16px; color: var(--color-text-secondary); }
.ch-nav-item:hover { background: var(--color-bg-hover); }
.ch-nav-item.on { background: color-mix(in srgb, var(--color-brand) 12%, transparent); color: var(--color-brand); font-weight: 700; }
.ch-nav-item.on i { color: var(--color-brand); }
.ch-nav-item.blocked { opacity: .45; }
.ch-badge { font-style: normal; font-size: 11px; min-width: 18px; height: 18px; padding: 0 5px; border-radius: 9px; display: inline-flex; align-items: center; justify-content: center; background: var(--color-bg-hover); color: var(--color-text-secondary); font-weight: 700; }
.ch-badge.warn { background: var(--color-danger); color: #fff; }
.ch-rules-mini { list-style: none; margin: 8px 0 0; padding: 10px; border-top: 1px dashed var(--color-border); display: grid; gap: 5px; font-size: 11.5px; color: var(--color-text-secondary); line-height: 1.45; }
.ch-rules-mini i { color: var(--color-brand); margin-inline-end: 5px; }
.ch-main { overflow-y: auto; padding: 16px 22px 40px; display: grid; align-content: start; gap: 14px; min-width: 0; position: relative; }
.ch-phead { display: flex; align-items: flex-end; gap: 12px; flex-wrap: wrap; }
.ch-crumb { margin: 0; display: flex; align-items: center; gap: 2px; font-size: 12px; color: var(--color-text-secondary); }
.ch-crumb strong { color: var(--color-text-primary); font-weight: 600; }
.ch-phead h1 { margin: 2px 0 2px; font-size: 20px; }
.ch-phead .subtitle { font-size: 12.5px; }
.ch-page-actions { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
.ch-page { display: grid; gap: 14px; align-content: start; min-width: 0; }
.ch-palette-overlay { position: fixed; inset: 0; background: rgba(15, 23, 42, .35); display: flex; justify-content: center; align-items: flex-start; padding-top: 12vh; z-index: 50; }
.ch-palette { width: min(560px, 92vw); background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: var(--radius-6); box-shadow: var(--shadow-card); padding: 10px; display: grid; gap: 8px; }
.ch-palette ul { list-style: none; margin: 0; padding: 0; max-height: 50vh; overflow-y: auto; display: grid; gap: 2px; }
.ch-palette li { display: grid; grid-template-columns: 22px auto minmax(0, 1fr); align-items: center; gap: 8px; padding: 7px 10px; border-radius: var(--radius-4); cursor: pointer; font-size: 13px; }
.ch-palette li small { color: var(--color-text-secondary); font-size: 12px; }
.ch-palette li.on { background: color-mix(in srgb, var(--color-brand) 10%, transparent); }
.ch-palette li.empty { grid-template-columns: 1fr; color: var(--color-text-secondary); cursor: default; }
/* 页内常用：页签、卡片、指标 */
.ch-tabs { display: flex; gap: 2px; border-bottom: 1px solid var(--color-border); flex-wrap: wrap; }
.ch-tabs button { border: 0; background: transparent; padding: 8px 14px; font: inherit; font-size: 13px; color: var(--color-text-secondary); cursor: pointer; border-bottom: 2px solid transparent; margin-bottom: -1px; }
.ch-tabs button.on { color: var(--color-brand); border-bottom-color: var(--color-brand); font-weight: 700; }
.ch-tabs button small { margin-inline-start: 4px; }
.ch-card { border: 1px solid var(--color-border); border-radius: var(--radius-5); background: var(--color-bg-card); padding: 14px; display: grid; gap: 10px; align-content: start; min-width: 0; }
.ch-card > h3 { margin: 0; font-size: 14px; display: flex; align-items: center; gap: 8px; }
.ch-card > h3 small { font-weight: 400; color: var(--color-text-secondary); font-size: 12px; }
.ch-cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr)); gap: 14px; align-items: start; }
.ch-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 150px), 1fr)); gap: 10px; }
.ch-kpi { border: 1px solid var(--color-border); border-radius: var(--radius-5); padding: 12px 14px; background: var(--color-bg-card); display: grid; gap: 4px; }
.ch-kpi small { color: var(--color-text-secondary); font-size: 12px; display: flex; align-items: center; gap: 6px; }
.ch-kpi strong { font-size: 22px; font-variant-numeric: tabular-nums; }
.ch-kpi em { font-style: normal; font-size: 11.5px; color: var(--color-text-secondary); }
.ch-kpi em.up { color: var(--color-success); }
.ch-kpi em.down { color: var(--color-danger); }
.ch-alerts { display: flex; flex-wrap: wrap; gap: 8px; }
.ch-alert { display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--color-border); background: var(--color-bg-card); border-radius: var(--radius-pill); padding: 5px 12px; font: inherit; font-size: 12.5px; cursor: pointer; color: var(--color-text-primary); }
.ch-alert strong { font-variant-numeric: tabular-nums; }
.ch-alert.warn { border-color: color-mix(in srgb, var(--color-danger) 45%, var(--color-border)); background: color-mix(in srgb, var(--color-danger) 7%, var(--color-bg-card)); }
.ch-alert.warn i { color: var(--color-danger); }
.ch-alert.calm { color: var(--color-text-secondary); cursor: default; }
@media (max-width: 900px) {
  .ch-body { grid-template-columns: 1fr; }
  .ch-nav { display: flex; overflow-x: auto; border-inline-end: 0; border-bottom: 1px solid var(--color-border); }
  .ch-nav-group { display: flex; }
  .ch-nav-title, .ch-rules-mini { display: none; }
}
</style>
