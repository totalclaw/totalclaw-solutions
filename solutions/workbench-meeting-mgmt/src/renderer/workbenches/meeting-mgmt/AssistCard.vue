<template>
  <section class="mm-ac" :class="{ busy }" :aria-busy="busy" :data-test="testId">
    <header class="mm-ac__head">
      <i class="ri-sparkling-2-line" aria-hidden="true"></i>
      <h4>{{ title }}</h4>
      <span class="mm-ac__tag">{{ $t('AI 生成') }}</span>
      <small v-if="sub">{{ sub }}</small>
      <span class="mm-ac__grow"></span>
      <slot name="actions" />
      <button
        v-if="canRegenerate && !busy"
        type="button"
        class="ss-link"
        :data-test="testId ? `${testId}-regen` : undefined"
        @click="$emit('regenerate')"
      ><i class="ri-refresh-line" aria-hidden="true"></i>{{ $t('重新生成') }}</button>
      <button
        v-if="closable"
        type="button"
        class="mm-ac__x"
        :aria-label="$t('关闭')"
        :data-test="testId ? `${testId}-close` : undefined"
        @click="$emit('close')"
      ><i class="ri-close-line" aria-hidden="true"></i></button>
    </header>
    <p v-if="busy" class="mm-ac__busy" role="status"><i class="ri-loader-4-line spin" aria-hidden="true"></i>{{ busyText || $t('AI 正在整理…') }}</p>
    <p v-else-if="error" class="mm-ac__err" role="alert" :data-test="testId ? `${testId}-error` : undefined">
      <i class="ri-error-warning-line" aria-hidden="true"></i><span>{{ error }}</span>
      <button v-if="canRegenerate" type="button" class="ss-link" @click="$emit('regenerate')">{{ $t('重试') }}</button>
    </p>
    <div v-else class="mm-ac__body"><slot /></div>
    <footer v-if="!busy && !error && $slots.footer" class="mm-ac__foot"><slot name="footer" /></footer>
  </section>
</template>

<script setup lang="ts">
/**
 * 智能体助手的统一外框（2.2.0）：所有 AI 草稿 / 建议都长这样 —— 标题旁固定「AI 生成」标记，
 * 生成中、出错（可重试）、结果三态一致；结果里要改数据的按钮由调用方放在 footer，点了才走原来的动作。
 */
defineProps<{
  title: string;
  sub?: string;
  busy?: boolean;
  busyText?: string;
  error?: string;
  canRegenerate?: boolean;
  closable?: boolean;
  testId?: string;
}>();
defineEmits<{ regenerate: []; close: [] }>();
</script>

<style scoped>
.mm-ac {
  display: grid; gap: 10px; padding: 13px 16px; border-radius: var(--radius-5);
  border: 1px solid color-mix(in srgb, var(--color-brand) 20%, var(--color-border-subtle));
  background: color-mix(in srgb, var(--color-brand) 3.5%, var(--color-bg-card)); min-width: 0;
  animation: mm-reveal-enter 190ms var(--mm-ease-out) both;
}
.mm-ac__head { display: flex; align-items: center; gap: 6px 8px; flex-wrap: wrap; min-width: 0; }
.mm-ac__head > i { color: var(--color-brand); font-size: 15px; }
.mm-ac__head h4 { margin: 0; font-size: 13.5px; font-weight: 650; color: var(--color-text-primary); }
.mm-ac__head small { font-size: 12px; color: var(--color-text-muted); }
.mm-ac__tag { padding: 0 6px; border-radius: var(--radius-pill); font-size: 11px; line-height: 18px; font-weight: 600; color: var(--color-brand); background: color-mix(in srgb, var(--color-brand) 10%, transparent); white-space: nowrap; }
.mm-ac__grow { flex: 1; }
.mm-ac__x { display: inline-grid; place-items: center; width: 24px; height: 24px; border: 0; border-radius: var(--radius-3); background: transparent; color: var(--color-text-secondary); cursor: pointer; transition: background-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease; }
.mm-ac__x:hover { background: var(--color-bg-hover); color: var(--color-text-primary); }
.mm-ac__busy, .mm-ac__err { display: flex; align-items: center; gap: 6px; margin: 0; font-size: 13px; color: var(--color-text-secondary); }
.mm-ac__err { color: var(--color-danger, #c0392b); }
.mm-ac__body { display: grid; gap: 6px; font-size: 13px; line-height: 1.65; color: var(--color-text-primary); min-width: 0; }
.mm-ac__foot { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding-top: 8px; border-top: 1px solid var(--mm-line-soft, var(--color-border-subtle)); }
.spin { animation: mm-ac-spin .85s linear infinite; }
@keyframes mm-ac-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .mm-ac { animation: none; }
  .spin { animation: none; }
}
</style>
