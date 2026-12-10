<template>
  <span class="mm-fm" :class="[variant, { on: active, open }]">
    <button
      ref="btnEl"
      type="button"
      class="mm-fm__trigger"
      :disabled="disabled"
      aria-haspopup="dialog"
      :aria-expanded="open"
      :aria-label="ariaText"
      :title="hint ? (active ? `${hint}\n${ariaText}` : hint) : ariaText"
      :data-test="dataTest"
      @click="toggle"
    >
      <template v-if="variant === 'chip'">
        <span class="mm-fm__k">{{ label }}</span>
        <span class="mm-fm__v">{{ valueText }}</span>
        <i class="ri-arrow-down-s-line" aria-hidden="true"></i>
      </template>
      <template v-else>
        <span class="mm-fm__k">{{ label }}</span>
        <span v-if="active" class="mm-fm__badge" :data-test="`${dataTest}-value`">{{ valueText }}</span>
        <i :class="active ? 'ri-filter-3-fill' : 'ri-filter-3-line'" aria-hidden="true"></i>
      </template>
    </button>
    <Teleport to="body">
      <div
        v-if="open"
        ref="popEl"
        class="mm-fm-pop"
        role="dialog"
        :aria-label="label"
        :style="popStyle"
        :dir="dir"
        :data-side="pos?.up ? 'up' : 'down'"
        :data-test="`${dataTest}-pop`"
        @keydown="onPopKey"
      >
        <template v-if="options">
          <label v-if="searchable || options.length > SEARCH_AT" class="mm-fm-pop__search">
            <i class="ri-search-line" aria-hidden="true"></i>
            <input v-model="q" type="search" :placeholder="searchable ? $t('按名称搜索（支持模糊匹配）') : $t('搜索')" :aria-label="$t('搜索')" :data-test="`${dataTest}-search`" />
          </label>
          <ul class="mm-fm-pop__list" role="listbox" :aria-label="label">
            <li v-if="!q.trim()">
              <button type="button" role="option" class="mm-fm-pop__opt" :class="{ on: !modelValue }" :aria-selected="!modelValue" :data-test="`${dataTest}-opt-all`" @click="pick('')">
                <span>{{ allText || $t('全部') }}</span><i v-if="!modelValue" class="ri-check-line" aria-hidden="true"></i>
              </button>
            </li>
            <li v-for="o in shownOptions" :key="o.id">
              <button type="button" role="option" class="mm-fm-pop__opt" :class="{ on: modelValue === o.id }" :aria-selected="modelValue === o.id" :title="o.label" :data-test="`${dataTest}-opt-${o.id}`" @click="pick(o.id)">
                <span>{{ o.label }}</span><small>{{ o.count }}</small><i v-if="modelValue === o.id" class="ri-check-line" aria-hidden="true"></i>
              </button>
            </li>
          </ul>
          <p v-if="q.trim() && !shownOptions.length" class="mm-fm-pop__none">{{ $t('没有匹配的选项') }}</p>
        </template>
        <slot v-else :close="close" />
      </div>
    </Teleport>
  </span>
</template>

<script setup lang="ts">
/**
 * 任务页统一的筛选控件（2026-12-02「筛选样式要统一，能在表头筛选的就表头筛选」）：
 * - variant 'chip'：顶部筛选栏的胶囊「项目：全部 ▾」（没有对应列的条件：项目、会议、派发人）；
 * - variant 'head'：表头里的「列名 + 漏斗」，筛上了漏斗变实心、列名旁显示所选值（任务名称、部门负责人、截止、状态）。
 * 两种触发器点开都是同一个弹层：给了 options 就是带件数的单选列表（选项多时可搜索），否则放 slot 里的内容（名称输入、日期范围）。
 * 弹层挂到 body（表格容器裁切不到），贴着触发器、放不下就翻到上方、左右不出窗口、阿拉伯语从右往左；
 * Esc / 点外面关闭并把焦点还给触发器；Esc 被这里吃掉，不会顺带关掉外面的弹窗。
 */
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { t as i18nT } from '../../i18n';
import { fuzzyIncludes, type TaskFilterOption } from './pagesLogic';

const props = withDefaults(defineProps<{
  label: string;
  variant?: 'chip' | 'head';
  /** 单选列表模式：''= 全部 */
  options?: TaskFilterOption[] | null;
  modelValue?: string;
  allText?: string;
  /** slot 模式下由调用方说明是否筛上了、显示什么 */
  active?: boolean;
  value?: string;
  /** 悬停说明（比如「部门负责人：接收并执行任务的人」） */
  hint?: string;
  disabled?: boolean;
  /** 选项再少也给搜索框、打开就聚焦（项目、会议按名称找，2.3.0） */
  searchable?: boolean;
  dataTest?: string;
}>(), { variant: 'chip', options: null, modelValue: '', allText: '', active: undefined, value: '', hint: '', disabled: false, searchable: false, dataTest: undefined });

const emit = defineEmits<{ (e: 'update:modelValue', v: string): void; (e: 'open'): void; (e: 'close'): void }>();

/** 选项超过这么多就给搜索框 */
const SEARCH_AT = 8;
const open = ref(false);
const q = ref('');
const btnEl = ref<HTMLButtonElement | null>(null);
const popEl = ref<HTMLElement | null>(null);
const pos = ref<{ top: number; left: number; maxH: number; up: boolean } | null>(null);
const dir = ref<'ltr' | 'rtl'>('ltr');

const selected = computed(() => (props.options ? props.options.find((o) => o.id === props.modelValue) : undefined));
const active = computed(() => (props.active !== undefined ? props.active : !!props.modelValue));
const valueText = computed(() => {
  if (props.options) return props.modelValue ? (selected.value?.label ?? props.modelValue) : (props.allText || i18nT('全部'));
  return props.value || props.allText || i18nT('全部');
});
const ariaText = computed(() => (active.value ? i18nT('{label}：{value}', { label: props.label, value: valueText.value }) : props.label));
const shownOptions = computed(() => {
  const list = props.options ?? [];
  const k = q.value.trim();
  return k ? list.filter((o) => fuzzyIncludes(o.label, k)) : list;
});
const popStyle = computed(() => (pos.value
  ? { top: `${pos.value.top}px`, left: `${pos.value.left}px`, maxHeight: `${pos.value.maxH}px` }
  : { visibility: 'hidden' as const, top: '0px', left: '0px' }));

const GAP = 6;
const EDGE = 8;
/** 贴着触发器摆：默认在下方、和触发器起始边对齐；下方放不下且上方更宽就翻上去；横向夹在窗口里 */
function place(): void {
  const b = btnEl.value;
  const p = popEl.value;
  if (!b || !p) return;
  const r = b.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const w = p.offsetWidth;
  const h = p.scrollHeight;
  const rtl = dir.value === 'rtl';
  let left = rtl ? r.right - w : r.left;
  left = Math.min(Math.max(EDGE, left), Math.max(EDGE, vw - w - EDGE));
  const below = vh - r.bottom - GAP - EDGE;
  const above = r.top - GAP - EDGE;
  const up = h > below && above > below;
  const maxH = Math.max(120, up ? above : below);
  const top = up ? Math.max(EDGE, r.top - GAP - Math.min(h, maxH)) : r.bottom + GAP;
  pos.value = { top: Math.round(top), left: Math.round(left), maxH: Math.floor(maxH), up };
}

function focusFirst(): void {
  const p = popEl.value;
  if (!p) return;
  const el = p.querySelector<HTMLElement>('input, [aria-selected="true"], button, select, [tabindex]:not([tabindex="-1"])');
  el?.focus({ preventScroll: true });
}

async function show(): Promise<void> {
  if (open.value || props.disabled) return;
  dir.value = (btnEl.value?.closest('[dir]')?.getAttribute('dir') === 'rtl' || getComputedStyle(btnEl.value ?? document.body).direction === 'rtl') ? 'rtl' : 'ltr';
  q.value = '';
  pos.value = null;
  open.value = true;
  emit('open');
  await nextTick();
  place();
  // 摆好位置后弹层才可见（之前是 visibility:hidden，那时 focus() 会静默失败、焦点留在触发器上）
  await nextTick();
  focusFirst();
  document.addEventListener('mousedown', onDocDown, true);
  document.addEventListener('keydown', onDocKey, true);
  window.addEventListener('resize', place);
  window.addEventListener('scroll', onScroll, true);
}
function close(refocus = true): void {
  if (!open.value) return;
  open.value = false;
  pos.value = null;
  document.removeEventListener('mousedown', onDocDown, true);
  document.removeEventListener('keydown', onDocKey, true);
  window.removeEventListener('resize', place);
  window.removeEventListener('scroll', onScroll, true);
  emit('close');
  if (refocus) btnEl.value?.focus({ preventScroll: true });
}
function toggle(): void {
  if (open.value) close();
  else void show();
}
function onDocDown(ev: MouseEvent): void {
  const t = ev.target as Node | null;
  if (t && (popEl.value?.contains(t) || btnEl.value?.contains(t))) return;
  close(false);
}
/** 弹层开着时 Esc 不管焦点在哪都先关弹层（捕获阶段先拿到），并标记已处理，外面的弹窗不会跟着关 */
function onDocKey(ev: KeyboardEvent): void {
  if (ev.key !== 'Escape' || !open.value) return;
  ev.preventDefault();
  ev.stopPropagation();
  close();
}
/** 外面的页面滚了就跟着挪（弹层里自己的列表滚动不算） */
function onScroll(ev: Event): void {
  const t = ev.target as Node | null;
  if (t && popEl.value?.contains(t)) return;
  place();
}
function pick(id: string): void {
  emit('update:modelValue', id);
  close();
}
function onPopKey(ev: KeyboardEvent): void {
  if (ev.key === 'Escape') {
    ev.preventDefault();
    ev.stopPropagation();
    close();
    return;
  }
  // 搜索框里回车：选中第一个匹配的（输入法拼字时的回车不算）
  if (ev.key === 'Enter' && !ev.isComposing && ev.keyCode !== 229 && (ev.target as HTMLElement)?.tagName === 'INPUT' && props.options && q.value.trim()) {
    const first = shownOptions.value[0];
    if (first) { ev.preventDefault(); pick(first.id); }
    return;
  }
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(ev.key)) return;
  const opts = [...(popEl.value?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])];
  if (!opts.length) return;
  // 在搜索框里按 ↑↓ 才进列表；Home / End 留给输入框移光标
  const inInput = (ev.target as HTMLElement)?.tagName === 'INPUT';
  if (inInput && (ev.key === 'Home' || ev.key === 'End')) return;
  ev.preventDefault();
  const i = opts.indexOf(document.activeElement as HTMLElement);
  const next = ev.key === 'Home' ? 0 : ev.key === 'End' ? opts.length - 1
    : ev.key === 'ArrowDown' ? (i < 0 ? 0 : Math.min(opts.length - 1, i + 1))
      : (i <= 0 ? 0 : i - 1);
  opts[next]?.focus();
}

// 选项变了（数据刷新 / 搜索）高度跟着变，重新摆一次
watch([shownOptions, () => props.value], () => { if (open.value) void nextTick(place); });
watch(() => props.disabled, (d) => { if (d) close(false); });
onBeforeUnmount(() => close(false));

defineExpose({ close, show });
</script>

<style scoped>
.mm-fm { display: inline-flex; min-width: 0; }
.mm-fm__trigger {
  display: inline-flex; align-items: center; gap: 6px; min-width: 0; font: inherit; cursor: pointer;
  transition: transform var(--mm-t-fast) var(--mm-ease-out), border-color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease;
}
.mm-fm__trigger:disabled { cursor: not-allowed; opacity: .5; }
.mm-fm__trigger:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 1px; }
/* 顶部下拉筛选：与全站按钮 / 输入框统一高度、圆角与阴影 */
.mm-fm.chip .mm-fm__trigger {
  height: var(--mm-ctl-h-sm, 30px);
  padding: 0 8px 0 10px;
  border: 1px solid var(--mm-line, var(--color-border));
  border-radius: var(--mm-ctl-r-sm, 6px);
  background: var(--color-bg-card);
  color: var(--color-text-muted);
  font-size: 12.5px;
  line-height: 1;
  box-shadow: var(--mm-shadow-ctl);
}
.mm-fm.chip .mm-fm__trigger:hover:not(:disabled) {
  border-color: var(--mm-line-hover, var(--color-border));
  background: color-mix(in srgb, var(--color-text-primary) 2.5%, var(--color-bg-card));
}
.mm-fm.chip.open .mm-fm__trigger {
  border-color: var(--color-brand);
  box-shadow: var(--mm-ring);
}
.mm-fm.chip .mm-fm__k { white-space: nowrap; }
.mm-fm.chip .mm-fm__trigger > i { font-size: 15px; line-height: 1; transition: transform 180ms var(--mm-ease-out), opacity var(--mm-t-fast) ease; opacity: .68; margin-inline-start: -1px; }
.mm-fm.chip.open .mm-fm__trigger > i { transform: rotate(180deg); opacity: 1; }
.mm-fm.chip .mm-fm__v { max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--color-text-primary); font-weight: 500; }
.mm-fm.chip.on .mm-fm__trigger { border-color: color-mix(in srgb, var(--color-brand) 48%, var(--color-border)); background: var(--color-brand-subtle); box-shadow: none; }
.mm-fm.chip.on .mm-fm__v { color: var(--color-brand); font-weight: 600; }
/* 表头：列名 + 漏斗；筛上了显示所选值 */
.mm-fm.head .mm-fm__trigger { height: 28px; padding: 0 6px; margin-inline-start: -6px; border: none; border-radius: var(--radius-3); background: transparent; color: inherit; font-size: inherit; max-width: calc(100% + 6px); }
.mm-fm.head .mm-fm__trigger:hover:not(:disabled), .mm-fm.head.open .mm-fm__trigger { background: color-mix(in srgb, var(--color-text-primary) 6%, transparent); color: var(--color-text-primary); }
.mm-fm.head .mm-fm__k { white-space: nowrap; }
.mm-fm.head i { font-size: 14px; opacity: .65; transition: opacity var(--mm-t-fast) ease; }
.mm-fm.head.on .mm-fm__trigger { color: var(--color-brand); }
.mm-fm.head.on i { opacity: 1; }
.mm-fm__badge { min-width: 0; max-width: 140px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 1px 7px; border-radius: var(--radius-pill); background: var(--color-brand-subtle); color: var(--color-brand); font-size: 11.5px; font-weight: 600; }
</style>

<!-- 弹层样式不加 scoped：调用方 slot 里的内容（名称输入、日期范围）也用这几个类，和选项列表长得一样 -->
<style>
.mm-fm-pop {
  position: fixed; z-index: 1100; min-width: 220px; max-width: min(340px, calc(100vw - 16px)); overflow-y: auto; overscroll-behavior: contain;
  padding: 6px; border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-5); background: var(--color-bg-elevated, var(--color-bg-card)); color: var(--color-text-primary);
  box-shadow: var(--mm-shadow-pop, var(--shadow-pop, 0 12px 32px color-mix(in srgb, var(--color-text-primary) 18%, transparent))); font-size: 13px;
}
.mm-fm-pop__search { display: flex; align-items: center; gap: 6px; margin: 2px 2px 6px; padding: 0 10px; height: 32px; border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-pill); background: var(--color-bg-input); color: var(--color-text-muted); transition: border-color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease, box-shadow var(--mm-t-fast) ease; }
.mm-fm-pop__search:focus-within { border-color: var(--color-brand); background: var(--color-bg-card); box-shadow: var(--mm-ring); }
.mm-fm-pop__search input { flex: 1; min-width: 0; border: none; outline: none; background: transparent; font: inherit; color: var(--color-text-primary); }
.mm-fm-pop__list { list-style: none; margin: 0; padding: 0; display: grid; gap: 1px; }
.mm-fm-pop__opt { width: 100%; display: flex; align-items: center; gap: 8px; min-height: 32px; padding: 0 10px; border: none; border-radius: var(--radius-3); background: transparent; color: inherit; font: inherit; text-align: start; cursor: pointer; }
.mm-fm-pop__opt > span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-fm-pop__opt small { color: var(--color-text-muted); font-size: 12px; font-variant-numeric: tabular-nums; }
.mm-fm-pop__opt i { color: var(--color-brand); }
.mm-fm-pop__opt:hover, .mm-fm-pop__opt:focus-visible { background: var(--color-bg-hover); outline: none; }
.mm-fm-pop__opt.on { color: var(--color-brand); font-weight: 600; background: color-mix(in srgb, var(--color-brand) 7%, transparent); }
.mm-fm-pop__none { margin: 6px 10px; color: var(--color-text-muted); font-size: 12.5px; }
.mm-fm-pop__field { display: flex; align-items: center; gap: 6px; margin: 2px; padding: 0 10px; height: 34px; min-width: 260px; border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-pill); background: var(--color-bg-input); color: var(--color-text-muted); transition: border-color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease, box-shadow var(--mm-t-fast) ease; }
.mm-fm-pop__field:focus-within { border-color: var(--color-brand); background: var(--color-bg-card); box-shadow: var(--mm-ring); }
.mm-fm-pop__field input { flex: 1; min-width: 0; border: none; outline: none; background: transparent; font: inherit; color: var(--color-text-primary); }
.mm-fm-pop__foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 6px 4px 2px; color: var(--color-text-muted); font-size: 12px; }
.mm-fm-pop__sep { height: 1px; margin: 6px 4px; background: var(--mm-line-soft, var(--color-border-subtle)); }
.mm-fm-pop__cap { display: block; margin: 2px 10px 6px; color: var(--color-text-muted); font-size: 12px; }
.mm-fm-pop__range { display: flex; align-items: center; gap: 6px; margin: 0 4px 4px; padding: 0 8px; height: 34px; border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-pill); background: var(--color-bg-input); transition: border-color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease, box-shadow var(--mm-t-fast) ease; }
.mm-fm-pop__range:focus-within { border-color: var(--color-brand); background: var(--color-bg-card); box-shadow: var(--mm-ring); }
.mm-fm-pop__range input { width: 124px; border: none; outline: none; background: transparent; font: inherit; font-size: 12.5px; color: var(--color-text-primary); font-variant-numeric: tabular-nums; }
.mm-fm-pop__range span { color: var(--color-text-muted); }
</style>
