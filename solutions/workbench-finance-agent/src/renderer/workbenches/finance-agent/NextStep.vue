<template>
  <p v-if="visible" class="fa-next">
    <span>{{ text }}</span>
    <button type="button" class="ss-btn sm primary" @click="$emit('goto', to, payload)">{{ $t('下一步：{p0}', { p0: title }) }}<i class="ri-arrow-right-line"></i></button>
  </p>
</template>

<script setup lang="ts">
/** 一个功能做完后，指给用户流程里的下一站（当前套餐里没有那个功能就不显示） */
import { computed } from 'vue';
import type { FaModuleKey } from '@totalclaw/ipc-contracts';
import { faState, moduleMetas, packageModules } from './shared';

const props = defineProps<{ to: FaModuleKey; text: string; payload?: any }>();
defineEmits<{ (e: 'goto', module: string, payload?: any): void }>();
const title = moduleMetas().find((m) => m.key === props.to)?.title || '';
const visible = computed(() => packageModules(faState.value?.settings.package || 'all').includes(props.to));
</script>

<style scoped>
.fa-next { margin: 0; display: flex; gap: 12px; align-items: center; justify-content: space-between; flex-wrap: wrap; padding: 10px 12px; border-radius: var(--radius-4); background: color-mix(in srgb, var(--color-brand) 7%, transparent); font-size: 12.5px; }
</style>
