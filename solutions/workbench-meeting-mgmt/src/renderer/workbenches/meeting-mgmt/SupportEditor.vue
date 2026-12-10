<template>
  <div class="mm-sed" :class="{ editing: mode === 'edit' }" :data-test="dataTest ? `${dataTest}-editor` : undefined">
    <div class="mm-sed__bar">
      <div class="mm-sed__tabs" role="tablist" :aria-label="ariaLabel">
        <button type="button" role="tab" :aria-selected="mode === 'preview'" :class="{ on: mode === 'preview' }" :disabled="!hasText" :data-test="dataTest ? `${dataTest}-preview` : undefined" @click="mode = 'preview'">
          <i class="ri-eye-line" aria-hidden="true"></i>{{ $t('预览') }}
        </button>
        <button type="button" role="tab" :aria-selected="mode === 'edit'" :class="{ on: mode === 'edit' }" :data-test="dataTest ? `${dataTest}-edit` : undefined" @click="startEdit">
          <i class="ri-edit-line" aria-hidden="true"></i>{{ $t('编辑') }}
        </button>
      </div>
      <!-- 编辑时的快捷格式：插进光标所在的行首，预览里就是标题 / 编号 / 列表 / 自查清单 -->
      <div v-if="mode === 'edit'" class="mm-sed__tools" role="toolbar" :aria-label="$t('格式')">
        <button v-for="t in TOOLS" :key="t.key" type="button" class="mm-sed__tool" :title="t.title" :aria-label="t.title" @mousedown.prevent @click="insert(t.prefix, t.wrap)">
          <i :class="t.icon" aria-hidden="true"></i>
        </button>
      </div>
      <span class="mm-sed__grow"></span>
      <small class="mm-sed__count" :class="{ near: count > maxlength * 0.9 }">{{ count }}/{{ maxlength }}</small>
    </div>
    <div v-if="mode === 'preview'" class="mm-sed__preview" :data-test="dataTest ? `${dataTest}-rendered` : undefined" @dblclick="startEdit">
      <TaskSupportBlock :text="modelValue" bare />
    </div>
    <textarea
      v-else
      ref="ta"
      class="mm-sed__ta"
      :value="modelValue"
      :maxlength="maxlength"
      :placeholder="placeholder"
      :aria-label="ariaLabel"
      :data-test="dataTest || undefined"
      @input="onInput"
    ></textarea>
  </div>
</template>

<script setup lang="ts">
/**
 * 「AI分析建议」编辑器（2.3.0，用户 2026-12-09：原来是一个裸文本框、直接露出 **、- [ ] 这些符号，太原始）。
 * 预览 / 编辑两种：有内容时默认看排好版的样子（和任务详情里接收人看到的一样，TaskSupportBlock），
 * 点「编辑」或双击预览改文字；编辑时上面一排快捷格式（小标题 / 编号 / 列表 / 自查清单），框随内容长高。
 * 存的还是原来那份 Markdown 文本，主进程和手机页不变。
 */
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { t as i18nT } from '../../i18n';
import TaskSupportBlock from './TaskSupportBlock.vue';

const props = withDefaults(defineProps<{
  modelValue: string;
  placeholder?: string;
  maxlength?: number;
  ariaLabel?: string;
  dataTest?: string;
  /** 一打开就是编辑（比如点了「自己写」） */
  startEditing?: boolean;
}>(), { placeholder: '', maxlength: 6000, ariaLabel: '', dataTest: '', startEditing: false });
const emit = defineEmits<{ (e: 'update:modelValue', v: string): void }>();

const TOOLS = [
  { key: 'h', icon: 'ri-heading', title: i18nT('小标题'), prefix: '**', wrap: '**' },
  { key: 'ol', icon: 'ri-list-ordered', title: i18nT('编号列表'), prefix: '1. ', wrap: '' },
  { key: 'ul', icon: 'ri-list-unordered', title: i18nT('列表'), prefix: '- ', wrap: '' },
  { key: 'check', icon: 'ri-checkbox-line', title: i18nT('自查清单'), prefix: '- [ ] ', wrap: '' },
];

const ta = ref<HTMLTextAreaElement | null>(null);
const hasText = computed(() => !!props.modelValue.trim());
const mode = ref<'preview' | 'edit'>(props.startEditing || !hasText.value ? 'edit' : 'preview');
const count = computed(() => props.modelValue.length);

function grow(): void {
  const el = ta.value;
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = `${Math.min(Math.max(el.scrollHeight, 140), 420)}px`;
}
function onInput(ev: Event): void {
  emit('update:modelValue', (ev.target as HTMLTextAreaElement).value);
  grow();
}
function startEdit(): void {
  mode.value = 'edit';
  void nextTick(() => { grow(); ta.value?.focus({ preventScroll: true }); });
}
/** 在光标所在行行首插格式（小标题是把这一行包成 **…**） */
function insert(prefix: string, wrap: string): void {
  const el = ta.value;
  if (!el) return;
  const v = props.modelValue;
  const pos = el.selectionStart ?? v.length;
  const lineStart = v.lastIndexOf('\n', pos - 1) + 1;
  const lineEndRaw = v.indexOf('\n', pos);
  const lineEnd = lineEndRaw < 0 ? v.length : lineEndRaw;
  const line = v.slice(lineStart, lineEnd);
  const body = line.replace(/^(\*\*|\d+\.\s|- \[ \]\s|-\s)/, '').replace(/\*\*$/, '');
  const next = wrap ? `${prefix}${body || i18nT('小标题')}${wrap}` : `${prefix}${body}`;
  const out = v.slice(0, lineStart) + next + v.slice(lineEnd);
  emit('update:modelValue', out.slice(0, props.maxlength));
  void nextTick(() => {
    const caret = lineStart + next.length - (wrap ? wrap.length : 0);
    el.focus({ preventScroll: true });
    el.setSelectionRange(caret, caret);
    grow();
  });
}

// AI 生成 / 重新生成填进来（不在编辑框里打字时）：切回预览看排好版的结果
watch(() => props.modelValue, (v, old) => {
  if (mode.value === 'edit' && document.activeElement === ta.value) return;
  if (v.trim() && v !== old && mode.value === 'edit') mode.value = 'preview';
  if (mode.value === 'edit') void nextTick(grow);
});
onMounted(() => {
  if (mode.value === 'edit') grow();
  // 点「自己写」打开的：光标直接放进框里（点的那个按钮已经没了，不放的话焦点会落回别的输入框，打的字跑到那里去）。
  // AI 生成打开的不抢焦点：生成好要切回预览（见上面的 watch）
  if (props.startEditing) void nextTick(() => ta.value?.focus({ preventScroll: true }));
});
defineExpose({ startEdit });
</script>

<style scoped>
.mm-sed { display: grid; border: 1px solid var(--color-border); border-radius: var(--radius-4); background: var(--color-bg-card); overflow: hidden; transition: border-color .15s, box-shadow .15s; }
.mm-sed.editing:focus-within { border-color: var(--color-brand); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-brand) 14%, transparent); }
.mm-sed__bar { display: flex; align-items: center; gap: 8px; padding: 6px 8px; border-bottom: 1px solid var(--color-border-subtle); background: color-mix(in srgb, var(--color-bg-hover) 55%, var(--color-bg-card)); }
.mm-sed__tabs { display: inline-flex; gap: 2px; padding: 2px; border-radius: var(--radius-3); background: var(--color-bg-hover); }
.mm-sed__tabs button { display: inline-flex; align-items: center; gap: 4px; height: 24px; padding: 0 9px; border: none; border-radius: var(--radius-2); background: none; font: inherit; font-size: 12.5px; color: var(--color-text-secondary); cursor: pointer; }
.mm-sed__tabs button.on { background: var(--color-bg-card); color: var(--color-brand); font-weight: 700; box-shadow: var(--shadow-sm); }
.mm-sed__tabs button:disabled { opacity: .5; cursor: default; }
.mm-sed__tools { display: inline-flex; gap: 2px; padding-inline-start: 6px; border-inline-start: 1px solid var(--color-border-subtle); }
.mm-sed__tool { width: 26px; height: 26px; border: none; border-radius: var(--radius-2); background: none; color: var(--color-text-secondary); font-size: 15px; cursor: pointer; display: grid; place-items: center; }
.mm-sed__tool:hover { background: var(--color-bg-card); color: var(--color-brand); }
.mm-sed__tabs button:focus-visible, .mm-sed__tool:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 1px; }
.mm-sed__grow { flex: 1; }
.mm-sed__count { font-size: 11.5px; color: var(--color-text-muted); font-variant-numeric: tabular-nums; }
.mm-sed__count.near { color: var(--color-warning); }
.mm-sed__preview { max-height: 360px; overflow-y: auto; padding: 12px 16px 14px; cursor: text; }
.mm-sed__ta {
  display: block; width: 100%; box-sizing: border-box; min-height: 140px; max-height: 420px; resize: none; overflow-y: auto;
  padding: 12px 16px !important; border: none !important; outline: none; box-shadow: none !important; background: transparent !important;
  font: inherit; font-size: 13.5px; line-height: 1.75; color: var(--color-text-primary);
}
.mm-sed__ta::placeholder { color: var(--color-text-muted); }
</style>
