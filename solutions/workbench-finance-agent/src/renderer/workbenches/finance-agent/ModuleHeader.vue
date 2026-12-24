<template>
  <section class="fa-mhead">
    <div class="fa-mhead__main">
      <h2><i :class="meta.icon"></i>{{ meta.title }}</h2>
      <p>{{ meta.when }}</p>
      <details>
        <summary>{{ $t('能做什么、用哪个模型') }}</summary>
        <dl>
          <dt>{{ $t('能力') }}</dt><dd>{{ meta.ability }}</dd>
          <dt>{{ $t('输出物') }}</dt><dd>{{ meta.output }}</dd>
          <dt>{{ $t('使用的模型') }}</dt>
          <dd>
            <select :value="current" :disabled="saving" :aria-label="$t('使用的模型')" @change="onChange(($event.target as HTMLSelectElement).value)">
              <option value="">{{ $t('跟随系统默认（{p0}）', { p0: faModels.defaultLabel || $t('未配置') }) }}</option>
              <optgroup v-for="g in modelGroups()" :key="g.group" :label="g.group"><option v-for="o in g.options" :key="o.value" :value="o.value">{{ o.label }}</option></optgroup>
              <option v-if="current && !faModels.options.some((o) => o.value === current)" :value="current">{{ current }}</option>
            </select>
            <small>{{ $t('模型只负责抽字段和写文字；金额由规则计算，不经过模型。') }}</small>
          </dd>
        </dl>
      </details>
    </div>
  </section>
</template>

<script setup lang="ts">
/**
 * 功能头：标题 + 什么时候用；能力、输出物和模型选择收在折叠里，不挡着正事。
 */
import { computed, ref } from 'vue';
import { useNotificationStore } from '../../stores/notification';
import { fa, faModels, faState, modelGroups, errorMessage, refreshState, type FaModuleMeta } from './shared';

const props = defineProps<{ meta: FaModuleMeta }>();
const notif = useNotificationStore();
const saving = ref(false);
const current = computed(() => faState.value?.settings.moduleModels[props.meta.key] || '');

async function onChange(value: string): Promise<void> {
  saving.value = true;
  try {
    // 逐项合并保存：清空用空串，不能靠删键（主进程按键合并，删掉的键会留着旧值）
    await fa('settings.patch', { patch: { moduleModels: { [props.meta.key]: value } } });
    await refreshState();
  } catch (e) {
    notif.error(errorMessage(e));
  } finally {
    saving.value = false;
  }
}
</script>

<style scoped>
.fa-mhead { padding: 2px 2px 0; }
.fa-mhead__main { display: grid; gap: 4px; }
.fa-mhead h2 { margin: 0; font-size: 18px; display: flex; align-items: center; gap: 8px; }
.fa-mhead h2 i { color: var(--color-brand); }
.fa-mhead p { margin: 0; font-size: var(--font-size-md); color: var(--color-text-secondary); line-height: 1.6; }
.fa-mhead summary { cursor: pointer; font-size: 12.5px; color: var(--color-brand); width: fit-content; }
.fa-mhead dl { margin: 8px 0 0; padding: 12px 14px; display: grid; grid-template-columns: max-content 1fr; gap: 8px 14px; font-size: 12.5px; line-height: 1.6; border: 1px solid var(--color-border); border-radius: var(--radius-5); background: var(--color-bg-card); }
.fa-mhead dt { color: var(--color-text-secondary); }
.fa-mhead dd { margin: 0; display: grid; gap: 4px; }
.fa-mhead dd small { color: var(--color-text-secondary); }
.fa-mhead select { height: 32px; border-radius: var(--radius-3); border: 1px solid var(--color-border); background: var(--color-bg-input); color: var(--color-text-primary); font: inherit; font-size: 12.5px; padding: 0 8px; max-width: 420px; }
</style>
