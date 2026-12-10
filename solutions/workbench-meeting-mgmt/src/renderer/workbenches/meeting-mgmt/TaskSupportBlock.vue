<template>
  <section v-if="blocks.length" class="mm-tsb" :class="{ open, bare }" :data-test="bare ? undefined : 'mm-task-support'">
    <header v-if="!bare">
      <i class="ri-sparkling-2-line" aria-hidden="true"></i>
      <h4><TermTip term="word:support">{{ $t('AI分析建议') }}</TermTip></h4>
      <small>{{ $t('AI 生成，任务负责人看过后随任务下发') }}</small>
    </header>
    <div class="mm-tsb__body" :class="{ clamp: !open && long && !bare }">
      <template v-for="(b, i) in blocks" :key="i">
        <h5 v-if="b.kind === 'label'">{{ b.text }}</h5>
        <p v-else-if="b.kind === 'p'">{{ b.text }}</p>
        <ol v-else-if="b.kind === 'ol'"><li v-for="(x, k) in b.items" :key="k">{{ x }}</li></ol>
        <ul v-else-if="b.kind === 'ul'"><li v-for="(x, k) in b.items" :key="k">{{ x }}</li></ul>
        <ul v-else class="check"><li v-for="(x, k) in b.items" :key="k"><i class="ri-checkbox-blank-line" aria-hidden="true"></i>{{ x }}</li></ul>
      </template>
    </div>
    <button v-if="long && !bare" type="button" class="ss-link mm-tsb__more" data-test="mm-task-support-toggle" @click="open = !open">
      {{ open ? $t('收起') : $t('展开全部') }}<i :class="open ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'" aria-hidden="true"></i>
    </button>
  </section>
</template>

<script setup lang="ts">
/**
 * 「AI分析建议」（2.1.0 叫「任务理解与支持」，2.3.0 全站改名）：按块渲染、不用 v-html。任务详情里带标题、内容长时先收起；
 * bare：只要正文（方案页侧滑面板用），电脑端两处看到的排版一致。
 * 不用通用 Markdown：AI 常把「**注意事项**」紧贴在编号列表后面写，按 Markdown 会被并进上一条列表项里缩进显示。
 */
import { computed, ref } from 'vue';
import { parseSupportMd } from './supportMd';
import TermTip from './TermTip.vue';

const props = defineProps<{ text?: string | null; bare?: boolean }>();
const blocks = computed(() => parseSupportMd(props.text));
const long = computed(() => blocks.value.reduce((n, b) => n + ('items' in b ? b.items.length : 1), 0) > 8);
const open = ref(false);
</script>

<style scoped>
.mm-tsb { display: grid; gap: 8px; padding: 12px 14px; border-radius: var(--radius-5); border: 1px solid color-mix(in srgb, var(--color-brand) 22%, var(--color-border-subtle)); background: color-mix(in srgb, var(--color-brand) 5%, var(--color-bg-card)); }
.mm-tsb header { display: flex; align-items: center; gap: 6px 8px; flex-wrap: wrap; color: var(--color-brand); }
.mm-tsb h4 { margin: 0; font-size: 13.5px; color: var(--color-text-primary); }
.mm-tsb header small { font-size: 12px; color: var(--color-text-secondary); }
.mm-tsb__body { display: grid; gap: 4px; font-size: 13px; line-height: 1.6; color: var(--color-text-primary); }
.mm-tsb__body.clamp { max-height: 168px; overflow: hidden; mask-image: linear-gradient(to bottom, #000 70%, transparent); }
.mm-tsb h5 { margin: 6px 0 0; font-size: 12.5px; font-weight: 700; color: var(--color-text-secondary); }
.mm-tsb h5:first-child { margin-top: 0; }
.mm-tsb p { margin: 0; }
.mm-tsb ol, .mm-tsb ul { margin: 0; padding-inline-start: 20px; display: grid; gap: 2px; }
.mm-tsb ul.check { list-style: none; padding-inline-start: 0; }
.mm-tsb ul.check li { display: flex; gap: 6px; align-items: baseline; }
.mm-tsb ul.check i { color: var(--color-text-secondary); }
.mm-tsb.bare { padding: 0; border: 0; background: none; }
.mm-tsb.bare .mm-tsb__body { font-size: var(--font-size-md); line-height: 1.7; gap: 6px; }
.mm-tsb.bare h5 { font-size: 13px; color: var(--color-text-primary); }
.mm-tsb__more { justify-self: start; display: inline-flex; align-items: center; gap: 2px; font-size: 12.5px; }
</style>
