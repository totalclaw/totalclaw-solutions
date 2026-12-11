<template>
  <!--
    详情里的「字段值 + 下拉直接改」（2.4.2 起替代「修改关联」按钮 + 表单）：
    值直接显示（没有写「-」），点值展开下拉菜单，选了就保存（单选选完收起；多选勾一个存一个、菜单不收）。
    已选中的项右边有「打开」，原来点值跳过去的路还在。保存本身由父组件做（emit pick），这里只管显示和选择。
  -->
  <span class="mm-fld" :data-test="dataTest || undefined">
    <button
      ref="btnEl"
      type="button"
      class="mm-fld__val"
      :class="{ empty: !valueText, open }"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-controls="open ? popId : undefined"
      :aria-label="$t('{field}：{value}，点击修改', { field: label, value: valueText || '-' })"
      :title="valueText || undefined"
      :data-test="dataTest ? `${dataTest}-value` : undefined"
      @click="toggle"
      @keydown="onBtnKey"
    >
      <span class="mm-fld__text">{{ valueText || '-' }}</span>
      <i :class="busy ? 'ri-loader-4-line spin' : 'ri-arrow-down-s-line'" class="mm-fld__caret" aria-hidden="true"></i>
    </button>
    <Teleport to="body">
      <div
        v-if="open"
        :id="popId"
        ref="popEl"
        class="mm-fld-pop"
        :style="popStyle"
        :data-test="dataTest ? `${dataTest}-menu` : undefined"
        @keydown="onPopKey"
        @focusout="onFocusOut"
      >
        <input
          v-if="searchable"
          ref="qEl"
          v-model="q"
          class="mm-fld-pop__q"
          type="text"
          autocomplete="off"
          spellcheck="false"
          :placeholder="$t('搜索名称')"
          :aria-label="$t('搜索{field}', { field: label })"
          :data-test="dataTest ? `${dataTest}-q` : undefined"
        />
        <div class="mm-fld-pop__list" role="listbox" :aria-label="label" :aria-multiselectable="multiple || undefined" :aria-busy="busy || loading || undefined">
          <div v-for="o in shown" :key="o.id || '∅'" class="mm-fld-pop__row" :class="{ sel: isSel(o.id), none: !o.id }">
            <button
              type="button"
              role="option"
              class="mm-fld-pop__opt"
              :aria-selected="isSel(o.id)"
              :aria-disabled="busy || undefined"
              :title="o.label"
              :data-test="dataTest ? `${dataTest}-opt-${o.id || 'none'}` : undefined"
              @click="choose(o.id)"
            >
              <i v-if="multiple" :class="isSel(o.id) ? 'ri-checkbox-fill' : 'ri-checkbox-blank-line'" class="mm-fld-pop__box" aria-hidden="true"></i>
              <span class="mm-fld-pop__label">{{ o.label }}</span>
              <i v-if="!multiple && isSel(o.id)" class="ri-check-line mm-fld-pop__check" aria-hidden="true"></i>
            </button>
            <button
              v-if="openLabel && o.id && isSel(o.id)"
              type="button"
              class="mm-fld-pop__go"
              :title="openLabel"
              :aria-label="`${openLabel}：${o.label}`"
              :data-test="dataTest ? `${dataTest}-open-${o.id}` : undefined"
              @click="goOpen(o.id)"
            ><i class="ri-arrow-right-up-line" aria-hidden="true"></i></button>
          </div>
          <p v-if="loading && !options.length" class="mm-fld-pop__empty"><i class="ri-loader-4-line spin" aria-hidden="true"></i>{{ $t('加载中…') }}</p>
          <p v-else-if="!shown.length" class="mm-fld-pop__empty">{{ q.trim() ? $t('没有找到「{q}」', { q: q.trim() }) : (emptyText || $t('没有可选的项')) }}</p>
        </div>
        <p v-if="note" class="mm-fld-pop__note">{{ note }}</p>
      </div>
    </Teleport>
  </span>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { fuzzyIncludes } from './pagesLogic';

export interface FieldMenuOption { id: string; label: string }

const props = withDefaults(defineProps<{
  /** 字段名（读屏、搜索框用） */
  label: string;
  /** 现在的值（显示在字段里；空 = 「-」） */
  valueText: string;
  options: FieldMenuOption[];
  /** 已选的 id（单选最多一个） */
  selected: string[];
  multiple?: boolean;
  /** 单选：最前面「不选」那一项的文字（不给就没有） */
  noneLabel?: string;
  /** 正在保存：选项先不让点，值后面转圈 */
  busy?: boolean;
  /** 选项还在取 */
  loading?: boolean;
  /** 已选项右边「打开」按钮的文字（不给就没有） */
  openLabel?: string;
  /** 菜单底部的一行说明 */
  note?: string;
  emptyText?: string;
  dataTest?: string;
}>(), { multiple: false, noneLabel: '', busy: false, loading: false, openLabel: '', note: '', emptyText: '', dataTest: '' });

const emit = defineEmits<{
  /** 选了新的值（多选是勾完之后的整组） */
  (e: 'pick', ids: string[]): void;
  (e: 'open-item', id: string): void;
  /** 菜单打开（父组件这时再去取选项） */
  (e: 'show'): void;
}>();

const btnEl = ref<HTMLButtonElement | null>(null);
const popEl = ref<HTMLElement | null>(null);
const qEl = ref<HTMLInputElement | null>(null);
const open = ref(false);
const q = ref('');
const popStyle = ref<Record<string, string>>({});
const popId = `mm-fld-${Math.random().toString(36).slice(2, 9)}`;
/** 多选刚勾的（保存回来之前先按勾完的样子显示；保存完 / 失败都回到父组件给的） */
const pending = ref<string[] | null>(null);

const cur = computed(() => pending.value ?? props.selected);
const isSel = (id: string) => (id ? cur.value.includes(id) : !cur.value.length);
const searchable = computed(() => props.options.length > 6);
const shown = computed<FieldMenuOption[]>(() => {
  const k = q.value.trim();
  const list = k ? props.options.filter((o) => fuzzyIncludes(o.label, k)) : props.options;
  return !props.multiple && props.noneLabel && !k ? [{ id: '', label: props.noneLabel }, ...list] : list;
});

watch(() => props.busy, (b) => { if (!b) pending.value = null; });

function place(): void {
  const el = btnEl.value;
  if (!el) return;
  const r = el.getBoundingClientRect();
  const vh = window.innerHeight || 800;
  const vw = window.innerWidth || 1200;
  const below = vh - r.bottom - 12;
  const above = r.top - 12;
  const up = below < 220 && above > below;
  const maxH = Math.max(160, Math.min(360, up ? above : below));
  const width = Math.min(320, vw - 24);
  const left = Math.max(12, Math.min(r.left, vw - width - 12));
  popStyle.value = {
    position: 'fixed', left: `${Math.round(left)}px`, width: `${Math.round(width)}px`, maxHeight: `${Math.round(maxH)}px`,
    ...(up ? { bottom: `${Math.round(vh - r.top + 4)}px` } : { top: `${Math.round(r.bottom + 4)}px` }),
  };
}
function onWin(): void { if (open.value) place(); }
/** 焦点不在菜单里（比如刚点过的选项随列表刷新换掉了）时，Esc 也要能收起 */
function onDocKey(ev: KeyboardEvent): void {
  if (ev.key !== 'Escape' || ev.defaultPrevented || ev.isComposing || ev.keyCode === 229) return;
  const t = ev.target as Node | null;
  if (t && popEl.value?.contains(t)) return; // 菜单里的由 onPopKey 处理
  // 捕获阶段先接住：外面的弹窗（任务详情）也监听 Esc，这一下只收菜单、不关弹窗
  ev.preventDefault();
  ev.stopPropagation();
  close(true);
}
function onDocDown(ev: MouseEvent): void {
  const t = ev.target as Node | null;
  if (!t || btnEl.value?.contains(t) || popEl.value?.contains(t)) return;
  close(false);
}

function show(): void {
  if (open.value) return;
  q.value = '';
  open.value = true;
  emit('show');
  place();
  window.addEventListener('scroll', onWin, true);
  window.addEventListener('resize', onWin);
  document.addEventListener('mousedown', onDocDown, true);
  document.addEventListener('keydown', onDocKey, true);
  void nextTick(() => {
    if (qEl.value) { qEl.value.focus({ preventScroll: true }); return; }
    const opts = optionEls();
    (opts.find((b) => b.getAttribute('aria-selected') === 'true') ?? opts[0])?.focus({ preventScroll: true });
  });
}
function close(refocus: boolean): void {
  if (!open.value) return;
  open.value = false;
  q.value = '';
  window.removeEventListener('scroll', onWin, true);
  window.removeEventListener('resize', onWin);
  document.removeEventListener('mousedown', onDocDown, true);
  document.removeEventListener('keydown', onDocKey, true);
  if (refocus) btnEl.value?.focus({ preventScroll: true });
}
function toggle(): void {
  if (open.value) close(false);
  else show();
}

function choose(id: string): void {
  if (props.busy) return;
  if (props.multiple) {
    if (!id) return;
    const next = cur.value.includes(id) ? cur.value.filter((x) => x !== id) : [...cur.value, id];
    pending.value = next;
    emit('pick', next);
    return;
  }
  const next = id ? [id] : [];
  close(true);
  if ((props.selected[0] || '') !== id) emit('pick', next);
}
function goOpen(id: string): void {
  close(false);
  emit('open-item', id);
}

function optionEls(): HTMLButtonElement[] {
  return Array.from(popEl.value?.querySelectorAll<HTMLButtonElement>('.mm-fld-pop__opt') ?? []);
}
function onBtnKey(ev: KeyboardEvent): void {
  if (ev.key === 'ArrowDown' && !open.value) { ev.preventDefault(); show(); }
}
function onPopKey(ev: KeyboardEvent): void {
  // 输入法拼字时的 Esc / 方向键是给输入法的
  if (ev.isComposing || ev.keyCode === 229) return;
  if (ev.key === 'Escape') {
    if (ev.defaultPrevented) return;
    ev.preventDefault();
    ev.stopPropagation();
    close(true);
    return;
  }
  if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return;
  const opts = optionEls();
  if (!opts.length) return;
  ev.preventDefault();
  const i = opts.indexOf(document.activeElement as HTMLButtonElement);
  const n = ev.key === 'ArrowDown' ? (i < 0 ? 0 : (i + 1) % opts.length) : (i <= 0 ? opts.length - 1 : i - 1);
  opts[n]?.focus({ preventScroll: false });
}
/** 焦点离开菜单（Tab 走了）就收起；回到值按钮上不算 */
function onFocusOut(ev: FocusEvent): void {
  const to = ev.relatedTarget as Node | null;
  if (!to) return;
  if (popEl.value?.contains(to) || btnEl.value?.contains(to)) return;
  close(false);
}

onBeforeUnmount(() => close(false));
defineExpose({ close });
</script>

<style scoped>
.mm-fld { display: inline-flex; min-width: 0; max-width: 100%; vertical-align: middle; }
.mm-fld__val {
  display: inline-flex; align-items: center; gap: 2px; min-width: 0; max-width: 100%; height: 26px; padding: 0 4px 0 8px; margin: -3px 0;
  border: 1px solid transparent; border-radius: var(--radius-3); background: transparent; cursor: pointer;
  font: inherit; color: var(--color-text-primary); font-weight: 600;
  transition: background-color var(--mm-t-fast, .12s) ease, border-color var(--mm-t-fast, .12s) ease;
}
.mm-fld__val:hover, .mm-fld__val.open { background: color-mix(in srgb, var(--color-brand) 8%, transparent); border-color: color-mix(in srgb, var(--color-brand) 28%, transparent); }
.mm-fld__val:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 1px; }
.mm-fld__val.empty { color: var(--color-text-muted); font-weight: 500; }
.mm-fld__text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-fld__caret { flex: none; font-size: 15px; color: var(--color-text-muted); }
.mm-fld__val.open .mm-fld__caret { transform: rotate(180deg); }

.mm-fld-pop {
  z-index: 3000; display: flex; flex-direction: column; overflow: hidden; padding: 4px; border-radius: var(--radius-4);
  border: 1px solid var(--color-border); background: var(--color-bg-card, var(--color-bg-elevated));
  box-shadow: var(--shadow-lg, 0 12px 32px rgba(0, 0, 0, .16)); font-size: var(--font-size-md); color: var(--color-text-primary);
}
.mm-fld-pop__q {
  flex: none; height: 32px; margin: 2px 2px 4px; padding: 0 10px; border: 1px solid var(--color-border); border-radius: var(--radius-3);
  background: var(--color-bg-input); color: inherit; font: inherit; outline: none;
}
.mm-fld-pop__q:focus { border-color: var(--color-brand); }
.mm-fld-pop__list { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; }
.mm-fld-pop__row { display: flex; align-items: center; gap: 2px; border-radius: var(--radius-3); }
.mm-fld-pop__row:hover { background: var(--color-bg-hover); }
.mm-fld-pop__opt {
  flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; padding: 7px 10px; border: 0; border-radius: var(--radius-3);
  background: transparent; cursor: pointer; text-align: start; font: inherit; color: inherit;
}
.mm-fld-pop__opt:focus-visible { outline: 2px solid var(--color-brand); outline-offset: -2px; }
/* 保存中不用 disabled（按钮被禁用焦点会掉到页面上，Esc / 方向键就不归菜单了），点了在 choose 里拦 */
.mm-fld-pop__opt[aria-disabled="true"] { cursor: progress; opacity: .7; }
.mm-fld-pop__row.sel .mm-fld-pop__label { color: var(--color-brand); font-weight: 600; }
.mm-fld-pop__row.none .mm-fld-pop__label { color: var(--color-text-secondary); }
.mm-fld-pop__box { flex: none; font-size: 16px; color: var(--color-text-muted); }
.mm-fld-pop__row.sel .mm-fld-pop__box { color: var(--color-brand); }
.mm-fld-pop__label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-fld-pop__check { margin-inline-start: auto; color: var(--color-brand); flex: none; }
.mm-fld-pop__go {
  flex: none; width: 28px; height: 28px; margin-inline-end: 2px; border: 0; border-radius: var(--radius-3); background: transparent;
  color: var(--color-text-secondary); cursor: pointer; display: inline-flex; align-items: center; justify-content: center;
}
.mm-fld-pop__go:hover { background: color-mix(in srgb, var(--color-brand) 12%, transparent); color: var(--color-brand); }
.mm-fld-pop__go:focus-visible { outline: 2px solid var(--color-brand); outline-offset: -2px; }
.mm-fld-pop__empty { margin: 0; padding: 14px 10px; text-align: center; color: var(--color-text-muted); font-size: 12.5px; display: flex; gap: 6px; justify-content: center; align-items: center; }
.mm-fld-pop__note { flex: none; margin: 4px 0 0; padding: 6px 10px 4px; border-top: 1px solid var(--color-border); color: var(--color-text-muted); font-size: 12px; line-height: 1.5; }
.spin { animation: mm-fld-spin 1s linear infinite; }
@keyframes mm-fld-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .spin { animation: none; } }
</style>
