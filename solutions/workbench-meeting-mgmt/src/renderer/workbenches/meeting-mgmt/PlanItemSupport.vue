<template>
  <Teleport to="body">
    <div class="mm-psup-overlay" data-test="mm-psup" @mousedown.self="emit('close')">
      <aside class="mm-psup" role="dialog" aria-modal="true" :aria-label="$t('AI分析建议')" @keydown.esc.stop="emit('close')">
        <header class="mm-psup__head">
          <i class="ri-lightbulb-flash-line" aria-hidden="true"></i>
          <div class="mm-psup__ttl">
            <b>{{ $t('AI分析建议') }}</b>
            <small :title="title">{{ title || $t('（还没填执行事项）') }}</small>
          </div>
          <button ref="closeEl" type="button" class="mm-psup__x" :aria-label="$t('关闭')" data-test="mm-psup-close" @click="emit('close')"><i class="ri-close-line" aria-hidden="true"></i></button>
        </header>
        <div class="mm-psup__body">
          <p v-if="error" class="ss-note danger" data-test="mm-psup-error"><i class="ri-error-warning-line"></i>{{ error }}</p>
          <textarea
            v-if="editing"
            v-model="draft"
            class="mm-psup__ta"
            rows="14"
            :aria-label="$t('AI分析建议')"
            data-test="mm-psup-input"
          ></textarea>
          <!-- 和任务详情同一份渲染（不走通用 Markdown：标签紧贴列表写时会被并进列表项） -->
          <div v-else-if="support.trim()" class="mm-psup__md" data-test="mm-psup-view"><TaskSupportBlock :text="support" bare /></div>
          <p v-else class="mm-psup__empty" data-test="mm-psup-empty">
            {{ editable ? $t('还没有生成。点下面的「生成这一项」，AI 会写一段：这个任务怎么理解、分几步做、要注意什么、交付前自查什么。下发时随任务一起给接收人。') : $t('这项任务没有AI分析建议。') }}
          </p>
          <p v-if="busy" class="mm-psup__busy" data-test="mm-psup-busy"><i class="ri-loader-4-line spin" aria-hidden="true"></i>{{ $t('正在生成这一项的建议…') }}</p>
        </div>
        <footer v-if="editable" class="mm-psup__foot">
          <template v-if="editing">
            <button type="button" class="ss-btn sm primary" data-test="mm-psup-done" @click="finishEdit">{{ $t('完成') }}</button>
            <button type="button" class="ss-link" data-test="mm-psup-cancel" @click="editing = false">{{ $t('取消') }}</button>
          </template>
          <template v-else>
            <button type="button" class="ss-btn sm" :disabled="busy" data-test="mm-psup-regen" @click="emit('regenerate')">
              <i :class="busy ? 'ri-loader-4-line spin' : 'ri-magic-line'" aria-hidden="true"></i>{{ support.trim() ? $t('重新生成这一项') : $t('生成这一项') }}
            </button>
            <button type="button" class="ss-btn sm" :disabled="busy" data-test="mm-psup-edit" @click="startEdit"><i class="ri-edit-line" aria-hidden="true"></i>{{ $t('编辑') }}</button>
            <span class="mm-grow"></span>
            <button v-if="support.trim()" type="button" class="ss-link mm-psup__clear" :disabled="busy" data-test="mm-psup-clear" @click="emit('update', '')">{{ $t('清空') }}</button>
          </template>
        </footer>
      </aside>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
/**
 * 执行方案 · 单项任务的「任务理解与支持」建议（2.1.0 需求 1）。
 * 方案页已经很挤：条目上只放一个小标签，点开才是这个侧滑面板（看 / 改 / 单项重新生成 / 清空）。
 * 改的是父组件草稿里这一项的 support（emit update），不保存 —— 和其它改动一起「保存修改」/「确认方案并下发」。
 * 只读（已下发 / 不是任务负责人）时只能看。遮罩类名以 -overlay 结尾（内置浏览器的浮层判定靠它）。
 */
import { nextTick, onMounted, ref, watch } from 'vue';
import TaskSupportBlock from './TaskSupportBlock.vue';

const props = withDefaults(defineProps<{ title: string; support: string; editable?: boolean; busy?: boolean; error?: string }>(), { editable: false, busy: false, error: '' });
const emit = defineEmits<{ (e: 'update', v: string): void; (e: 'regenerate'): void; (e: 'close'): void }>();

const editing = ref(false);
const draft = ref('');
const closeEl = ref<HTMLButtonElement | null>(null);

function startEdit(): void {
  draft.value = props.support;
  editing.value = true;
}
function finishEdit(): void {
  editing.value = false;
  if (draft.value !== props.support) emit('update', draft.value.trim());
}
// 重新生成的结果回来了：编辑中的草稿让位给新结果（不然「完成」会把旧草稿写回去）
watch(() => props.support, () => { if (editing.value) draft.value = props.support; });
onMounted(() => { void nextTick(() => closeEl.value?.focus()); });
</script>

<style scoped>
.mm-psup-overlay { position: fixed; inset: 0; z-index: 60; background: rgb(0 0 0 / 0.18); display: flex; justify-content: flex-end; }
.mm-psup {
  display: flex; flex-direction: column; width: min(440px, 92vw); height: 100%; box-sizing: border-box;
  background: var(--color-bg-card); border-inline-start: 1px solid var(--color-border); box-shadow: -12px 0 32px -18px rgb(0 0 0 / 0.45);
}
.mm-psup__head { display: flex; align-items: flex-start; gap: 10px; padding: 16px 18px 12px; border-bottom: 1px solid var(--color-border); }
.mm-psup__head > i { color: var(--color-brand); font-size: 20px; margin-top: 1px; }
.mm-psup__ttl { flex: 1; min-width: 0; display: grid; gap: 2px; }
.mm-psup__ttl b { font-size: 15px; }
.mm-psup__ttl small { color: var(--color-text-secondary); font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-psup__x { border: none; background: none; color: var(--color-text-secondary); font-size: 18px; cursor: pointer; padding: 2px; border-radius: var(--radius-2); }
.mm-psup__x:hover { color: var(--color-text-primary); background: var(--color-bg-hover); }
.mm-psup__body { flex: 1; min-height: 0; overflow-y: auto; padding: 14px 18px; display: grid; gap: 10px; align-content: start; }
.mm-psup__md { font-size: var(--font-size-md); line-height: 1.7; word-break: break-word; }
.mm-psup__md :deep(p) { margin: 0 0 8px; }
.mm-psup__md :deep(ul), .mm-psup__md :deep(ol) { margin: 0 0 8px; padding-inline-start: 20px; }
.mm-psup__md :deep(strong) { color: var(--color-text-primary); }
.mm-psup__empty { margin: 0; color: var(--color-text-secondary); font-size: 13px; line-height: 1.7; }
.mm-psup__busy { margin: 0; display: inline-flex; align-items: center; gap: 6px; color: var(--color-text-secondary); font-size: 12.5px; }
.mm-psup__ta {
  width: 100%; box-sizing: border-box; padding: 9px 11px; border-radius: var(--mm-ctl-r, 8px); border: 1px solid var(--mm-line, var(--color-border));
  background: var(--mm-ctl-bg, var(--color-bg-input)); color: var(--color-text-primary); font: inherit; font-size: 13px; line-height: 1.65; resize: vertical;
}
.mm-psup__foot { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 12px 18px 16px; border-top: 1px solid var(--color-border); }
.mm-psup__clear { color: var(--color-danger); }
.mm-grow { flex: 1; }
.spin { animation: mm-psup-spin 1s linear infinite; }
@keyframes mm-psup-spin { to { transform: rotate(360deg); } }
</style>
