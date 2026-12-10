<template>
  <!-- 根用 div：放在 <label class="ss-field"> 里时，「.ss-field > span」那条标签样式不会套到这里 -->
  <div class="mm-date" :class="{ bad: invalid, off: disabled }">
    <input
      type="text"
      class="mm-date__text"
      :value="text"
      :placeholder="placeholder ?? $t('年-月-日')"
      :disabled="disabled"
      :aria-label="ariaLabel || undefined"
      :aria-invalid="invalid || undefined"
      :data-test="dataTest || undefined"
      autocomplete="off"
      spellcheck="false"
      @input="onInput"
      @blur="commit"
      @keydown="onKey"
    />
    <button
      type="button"
      class="mm-date__btn"
      tabindex="-1"
      :disabled="disabled"
      :aria-label="$t('选择日期')"
      :title="$t('选择日期')"
      :data-test="dataTest ? `${dataTest}-pick` : undefined"
      @click="openPicker"
    >
      <i class="ri-calendar-line" aria-hidden="true"></i>
    </button>
    <!-- 只用来弹系统日历：看不见、点不到，盖在整个框上，日历就从框下面弹出来 -->
    <input
      ref="nativeEl"
      type="date"
      class="mm-date__native"
      tabindex="-1"
      aria-hidden="true"
      :value="modelValue || ''"
      :min="min || undefined"
      :max="max || undefined"
      :disabled="disabled"
      @change="onPick"
    />
  </div>
</template>

<script setup lang="ts">
/**
 * 日期框（2.1.1）：一律按「年-月-日」显示（2026-12-08）。
 * 系统自带的 <input type="date"> 按操作系统地区显示，有的机器上是「08.12.2026」（日.月.年），没法用样式改顺序，
 * 所以显示和输入用普通文本框，日历仍用系统的（右边按钮 / Alt+↓ / F4 打开）。
 * 值始终是 YYYY-MM-DD（和原来的 v-model 一样）；打字时写全了才生效，离开输入框时再认宽松写法（2026/12/8、2026年12月8日、20261208），
 * 认不出就恢复原值。required：不许清空（清空后离开 = 恢复原值）。
 * 打字不受 min / max 限制（和系统日期框一样），越界由调用方校验；日历里按 min / max 限制可选范围。
 */
import { ref, watch } from 'vue';
import { isFullYmd, parseYmdInput } from './pagesLogic';

const props = defineProps<{
  modelValue?: string;
  min?: string;
  max?: string;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  ariaLabel?: string;
  placeholder?: string;
  dataTest?: string;
}>();
const emit = defineEmits<{ (e: 'update:modelValue', v: string): void; (e: 'change', v: string): void }>();

const nativeEl = ref<HTMLInputElement | null>(null);
const text = ref(props.modelValue || '');

// 外面改了值（比如起始日期挪了、截止跟着挪）：框里显示跟上；正在打的字和新值一致就不打断
watch(() => props.modelValue, (v) => {
  if (parseYmdInput(text.value) !== (v || '')) text.value = v || '';
});

function set(v: string): void {
  if (v === (props.modelValue || '')) return;
  emit('update:modelValue', v);
  emit('change', v);
}

function onInput(e: Event): void {
  text.value = (e.target as HTMLInputElement).value;
  if (isFullYmd(text.value)) set(parseYmdInput(text.value) as string);
}

function commit(): void {
  const v = parseYmdInput(text.value);
  if (v === null || (v === '' && props.required)) {
    text.value = props.modelValue || '';
    return;
  }
  set(v);
  text.value = v;
}

function onKey(e: KeyboardEvent): void {
  if (e.key === 'Enter') commit();
  else if (e.key === 'F4' || (e.altKey && e.key === 'ArrowDown')) {
    e.preventDefault();
    openPicker();
  }
}

function openPicker(): void {
  const el = nativeEl.value;
  if (!el || props.disabled) return;
  try {
    el.showPicker();
  } catch {
    el.focus();
  }
}

function onPick(e: Event): void {
  const v = (e.target as HTMLInputElement).value;
  if (!v && props.required) {
    (e.target as HTMLInputElement).value = props.modelValue || '';
    return;
  }
  set(v);
  text.value = v;
}
</script>

<style scoped>
.mm-date { position: relative; display: block; min-width: 0; }
.mm-date__text { width: 100%; box-sizing: border-box; padding-inline-end: 32px; font-variant-numeric: tabular-nums; }
.mm-date.bad .mm-date__text { border-color: var(--color-danger); }
.mm-date__btn {
  position: absolute; top: 50%; inset-inline-end: 4px; transform: translateY(-50%);
  display: grid; place-items: center; width: 26px; height: 26px; padding: 0;
  border: none; border-radius: var(--radius-3); background: transparent;
  color: var(--color-text-muted); font-size: 15px; cursor: pointer;
  transition: background-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease;
}
.mm-date__btn:hover:not(:disabled) { background: var(--color-bg-hover); color: var(--color-brand); }
.mm-date__btn:disabled { cursor: default; opacity: .45; }
.mm-date__native {
  position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important;
  margin: 0 !important; padding: 0 !important; border: 0 !important; min-width: 0 !important;
  opacity: 0 !important; pointer-events: none !important;
}
</style>
