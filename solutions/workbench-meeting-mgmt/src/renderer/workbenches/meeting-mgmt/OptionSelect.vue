<template>
  <div ref="root" class="mm-osl" :class="{ open, disabled, multi: multiple, invalid }" @mousedown="onBoxDown">
    <i :class="icon || 'ri-search-line'" class="mm-osl__icon" aria-hidden="true"></i>
    <!-- 多选：已选的是框里的小标签，点 × 去掉 -->
    <template v-if="multiple">
      <span v-for="o in selectedOpts" :key="o.id" class="mm-osl__chip" :title="o.label" :data-test="dataTest ? `${dataTest}-chip-${o.id}` : undefined">
        <span class="mm-osl__chip-t">{{ o.label }}</span>
        <button v-if="!disabled" type="button" class="mm-osl__chip-x" :aria-label="$t('移除 {name}', { name: o.label })" :data-test="dataTest ? `${dataTest}-chip-x-${o.id}` : undefined" @mousedown.prevent.stop @click="toggle(o.id)"><i class="ri-close-line"></i></button>
      </span>
    </template>
    <span v-if="!multiple && !open && selected" class="mm-osl__value" :title="selected.label" :data-test="dataTest ? `${dataTest}-value` : undefined">{{ selected.label }}</span>
    <input
      ref="inputEl"
      v-model="q"
      class="mm-osl__input"
      :class="{ ghost: !multiple && !open && !!selected }"
      type="text"
      role="combobox"
      autocomplete="off"
      spellcheck="false"
      :aria-label="ariaLabel || placeholderText"
      :aria-expanded="open"
      aria-autocomplete="list"
      :aria-controls="listId"
      :aria-activedescendant="open && flat[active] ? optId(flat[active]!) : undefined"
      :placeholder="multiple ? (selectedIds.length ? '' : placeholderText) : !open && selected ? '' : placeholderText"
      :disabled="disabled"
      :data-test="dataTest"
      @focus="openList"
      @input="active = 0"
      @keydown="onKey"
      @blur="close"
    />
    <button
      v-if="clearable && selectedIds.length && !disabled"
      type="button"
      class="mm-osl__clear"
      :aria-label="$t('清除')"
      :data-test="dataTest ? `${dataTest}-clear` : undefined"
      @mousedown.prevent.stop
      @click="clearAll"
    ><i class="ri-close-circle-fill"></i></button>
    <i v-else class="ri-arrow-down-s-line mm-osl__caret" aria-hidden="true"></i>

    <Teleport to="body">
      <div
        v-if="open"
        :id="listId"
        ref="popEl"
        class="mm-osl-pop"
        role="listbox"
        :aria-multiselectable="multiple || undefined"
        :style="popStyle"
        :data-test="dataTest ? `${dataTest}-list` : undefined"
        @mousedown.prevent
      >
        <div
          v-for="o in flat"
          :id="optId(o)"
          :key="o.id"
          role="option"
          :aria-selected="isSel(o.id)"
          class="mm-osl-pop__opt"
          :class="{ active: flat[active]?.id === o.id, sel: isSel(o.id), none: !o.id }"
          :title="o.label"
          :data-test="dataTest ? `${dataTest}-opt-${o.id || 'none'}` : undefined"
          @mouseenter="active = flat.indexOf(o)"
          @click="choose(o.id)"
        >
          <i v-if="o.icon" :class="o.icon" class="mm-osl-pop__ico" aria-hidden="true"></i>
          <span class="mm-osl-pop__label">{{ o.label }}</span>
          <small v-if="o.sub">{{ o.sub }}</small>
          <i v-if="isSel(o.id)" class="ri-check-line mm-osl-pop__check" aria-hidden="true"></i>
        </div>
        <div v-if="!flat.length" class="mm-osl-pop__empty">{{ q.trim() ? $t('没有找到「{q}」', { q: q.trim() }) : (emptyText || $t('没有可选的项')) }}</div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
/**
 * 会议智能管理 · 可搜索的选择框（2.3.0）：项目、会议这类「按名称找一个 / 几个」的字段统一用它，替换系统下拉。
 * 打字按名称模糊匹配（连续片段、空格分开的几个词、按顺序出现的字，同任务页的名称筛选 fuzzyIncludes）；↑↓ 选、回车确定、Esc 关。
 * 单选 v-model（id，'' = 没选）；多选 multiple + v-model:values（id 数组），已选的在框里显示成小标签。
 * noneLabel：单选时列表最前面放一项「不选」（如「不挂项目」）。下拉层 Teleport 到 body，不会被弹窗的 overflow 裁掉。
 */
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { t as i18nT } from '../../i18n';
import { fuzzyIncludes } from './pagesLogic';

export interface OptionSelectItem { id: string; label: string; sub?: string; icon?: string }

const props = withDefaults(defineProps<{
  options: OptionSelectItem[];
  modelValue?: string;
  values?: string[];
  multiple?: boolean;
  /** 单选：列表最前面的「不选」项（不给就没有这一项，用 clearable 清空） */
  noneLabel?: string;
  placeholder?: string;
  ariaLabel?: string;
  emptyText?: string;
  /** 输入框左边的图标（默认放大镜） */
  icon?: string;
  disabled?: boolean;
  clearable?: boolean;
  invalid?: boolean;
  dataTest?: string;
}>(), { modelValue: '', values: () => [], multiple: false, noneLabel: '', placeholder: '', ariaLabel: '', emptyText: '', icon: '', disabled: false, clearable: false, invalid: false, dataTest: '' });

const emit = defineEmits<{
  (e: 'update:modelValue', v: string): void;
  (e: 'change', v: string): void;
  (e: 'update:values', v: string[]): void;
}>();

const root = ref<HTMLElement | null>(null);
const inputEl = ref<HTMLInputElement | null>(null);
const popEl = ref<HTMLElement | null>(null);
const open = ref(false);
const q = ref('');
const active = ref(0);
const popStyle = ref<Record<string, string>>({});
const uid = `mm-osl-${Math.random().toString(36).slice(2, 9)}`;
const listId = `${uid}-list`;

const placeholderText = computed(() => props.placeholder || i18nT('搜索名称'));
const flat = computed<OptionSelectItem[]>(() => {
  const k = q.value.trim();
  const list = k ? props.options.filter((o) => fuzzyIncludes(o.label, k) || (!!o.sub && fuzzyIncludes(o.sub, k))) : props.options;
  return !props.multiple && props.noneLabel && !k ? [{ id: '', label: props.noneLabel }, ...list] : list;
});
const selectedIds = computed<string[]>(() => (props.multiple ? props.values.filter(Boolean) : props.modelValue ? [props.modelValue] : []));
const isSel = (id: string) => (id ? selectedIds.value.includes(id) : !props.multiple && !props.modelValue);
const byId = computed(() => new Map(props.options.map((o) => [o.id, o])));
const selected = computed<OptionSelectItem | null>(() => {
  if (props.multiple || !props.modelValue) return null;
  return byId.value.get(props.modelValue) ?? { id: props.modelValue, label: props.modelValue };
});
const selectedOpts = computed<OptionSelectItem[]>(() => selectedIds.value.map((id) => byId.value.get(id) ?? { id, label: id }));
const optId = (o: OptionSelectItem) => `${uid}-${(o.id || 'none').replace(/[^A-Za-z0-9_-]/g, '_')}`;

function place(): void {
  const el = root.value;
  if (!el) return;
  const r = el.getBoundingClientRect();
  const vh = window.innerHeight || 800;
  const below = vh - r.bottom - 12;
  const above = r.top - 12;
  const up = below < 220 && above > below;
  const maxH = Math.max(160, Math.min(320, up ? above : below));
  popStyle.value = {
    position: 'fixed', left: `${Math.round(r.left)}px`, width: `${Math.round(Math.max(r.width, 240))}px`, maxHeight: `${Math.round(maxH)}px`,
    ...(up ? { bottom: `${Math.round(vh - r.top + 4)}px` } : { top: `${Math.round(r.bottom + 4)}px` }),
  };
}
function onWin(): void { if (open.value) place(); }

function openList(): void {
  if (props.disabled || open.value) return;
  q.value = '';
  open.value = true;
  const i = flat.value.findIndex((o) => isSel(o.id));
  active.value = i >= 0 ? i : 0;
  place();
  window.addEventListener('scroll', onWin, true);
  window.addEventListener('resize', onWin);
  void nextTick(scrollActive);
}
function close(): void {
  if (!open.value) return;
  open.value = false;
  q.value = '';
  window.removeEventListener('scroll', onWin, true);
  window.removeEventListener('resize', onWin);
}
function onBoxDown(ev: MouseEvent): void {
  if (props.disabled) return;
  if (ev.target !== inputEl.value) ev.preventDefault();
  if (open.value && ev.target !== inputEl.value) { close(); return; }
  inputEl.value?.focus();
  openList();
}

function toggle(id: string): void {
  if (!id) return;
  const cur = selectedIds.value;
  emit('update:values', cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]);
  q.value = '';
}
function clearAll(): void {
  if (props.multiple) { emit('update:values', []); return; }
  choose('');
}
function choose(id: string): void {
  if (props.multiple) { toggle(id); return; }
  if (id !== props.modelValue) {
    emit('update:modelValue', id);
    emit('change', id);
  }
  close();
  inputEl.value?.blur();
}

function scrollActive(): void {
  const o = flat.value[active.value];
  if (!o || !popEl.value) return;
  (popEl.value.querySelector(`#${CSS.escape(optId(o))}`) as HTMLElement | null)?.scrollIntoView?.({ block: 'nearest' });
}
function onKey(ev: KeyboardEvent): void {
  // 输入法拼字时的回车 / 退格 / Esc 是给输入法的（同选人框）
  if (ev.isComposing || ev.keyCode === 229) {
    if (ev.key === 'Escape' && open.value) ev.stopPropagation();
    return;
  }
  if (props.multiple && ev.key === 'Backspace' && !q.value && selectedIds.value.length) { toggle(selectedIds.value[selectedIds.value.length - 1]!); return; }
  if (!open.value && (ev.key === 'ArrowDown' || ev.key === 'Enter')) { ev.preventDefault(); openList(); return; }
  if (!open.value) return;
  const n = flat.value.length;
  if (ev.key === 'ArrowDown') { ev.preventDefault(); if (n) active.value = (active.value + 1) % n; void nextTick(scrollActive); }
  else if (ev.key === 'ArrowUp') { ev.preventDefault(); if (n) active.value = (active.value - 1 + n) % n; void nextTick(scrollActive); }
  else if (ev.key === 'Enter') { ev.preventDefault(); const o = flat.value[active.value]; if (o) choose(o.id); }
  else if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); close(); }
  else if (ev.key === 'Tab') close();
}

watch(() => flat.value.length, (n) => { if (active.value >= n) active.value = Math.max(0, n - 1); });
watch(() => props.disabled, (d) => { if (d) close(); });
onBeforeUnmount(close);
</script>

<style scoped>
.mm-osl {
  position: relative; display: flex; align-items: center; gap: 6px; min-width: 0; height: 34px; padding: 0 8px 0 10px;
  border: 1px solid var(--color-border); border-radius: var(--radius-3); background: var(--color-bg-input);
  color: var(--color-text-primary); font-size: var(--font-size-md); cursor: text; transition: border-color .15s, box-shadow .15s;
}
.mm-osl:hover { border-color: color-mix(in srgb, var(--color-brand) 45%, var(--color-border)); }
.mm-osl.open, .mm-osl:focus-within { border-color: var(--color-brand); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-brand) 16%, transparent); }
.mm-osl.invalid { border-color: var(--color-danger); }
.mm-osl.disabled { opacity: .6; cursor: not-allowed; }
.mm-osl.multi { height: auto; min-height: 34px; flex-wrap: wrap; padding-top: 3px; padding-bottom: 3px; row-gap: 4px; }
.mm-osl.multi .mm-osl__input { flex: 1 0 80px; height: 26px; }
.mm-osl__icon { color: var(--color-text-muted); font-size: 15px; flex: none; }
.mm-osl__chip {
  display: inline-flex; align-items: center; gap: 3px; max-width: 240px; height: 26px; padding: 0 3px 0 9px; border-radius: var(--radius-pill);
  background: color-mix(in srgb, var(--color-brand) 10%, transparent); color: var(--color-brand); font-size: 12.5px; font-weight: 600; white-space: nowrap;
}
.mm-osl__chip-t { overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.mm-osl__chip-x { border: 0; background: none; padding: 0; width: 18px; height: 18px; flex: none; border-radius: 50%; cursor: pointer; color: inherit; display: inline-flex; align-items: center; justify-content: center; }
.mm-osl__chip-x:hover { background: color-mix(in srgb, var(--color-brand) 16%, transparent); }
.mm-osl__value { position: absolute; inset-inline: 32px 30px; top: 0; bottom: 0; display: flex; align-items: center; pointer-events: none; min-width: 0; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mm-osl__input {
  flex: 1; min-width: 0; height: 100%; border: 0 !important; outline: none; background: transparent !important; padding: 0 !important;
  color: inherit; font: inherit; box-shadow: none !important;
}
.mm-osl__input.ghost { color: transparent; caret-color: transparent; }
.mm-osl__input::placeholder { color: var(--color-text-muted); }
.mm-osl__caret { color: var(--color-text-muted); font-size: 16px; flex: none; }
.mm-osl__clear { border: 0; background: none; padding: 0; cursor: pointer; color: var(--color-text-muted); font-size: 15px; line-height: 1; display: inline-flex; }
.mm-osl__clear:hover { color: var(--color-text-secondary); }

.mm-osl-pop {
  z-index: 3000; overflow-y: auto; padding: 4px; border-radius: var(--radius-4); border: 1px solid var(--color-border);
  background: var(--color-bg-card, var(--color-bg-elevated)); box-shadow: var(--shadow-lg, 0 12px 32px rgba(0, 0, 0, .16));
  font-size: var(--font-size-md); color: var(--color-text-primary);
}
.mm-osl-pop__opt { display: flex; align-items: center; gap: 8px; padding: 7px 10px; border-radius: var(--radius-3); cursor: pointer; min-width: 0; }
.mm-osl-pop__opt.active { background: var(--color-bg-hover); }
.mm-osl-pop__opt.sel .mm-osl-pop__label { color: var(--color-brand); font-weight: 600; }
.mm-osl-pop__opt.none .mm-osl-pop__label { color: var(--color-text-secondary); }
.mm-osl-pop__ico { color: var(--color-text-muted); flex: none; }
.mm-osl-pop__label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-osl-pop__opt small { color: var(--color-text-secondary); font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; flex: none; max-width: 40%; }
.mm-osl-pop__check { margin-inline-start: auto; color: var(--color-brand); flex: none; }
.mm-osl-pop__empty { padding: 14px 10px; text-align: center; color: var(--color-text-muted); font-size: 12.5px; }
</style>
