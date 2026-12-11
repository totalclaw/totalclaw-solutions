<template>
  <!-- 2.6.0（用户「删除帮助按钮」）：外壳页头不再放「帮助」按钮，noButton 时只留名词解释弹窗（首页「开始使用」里的「名词解释」从这里打开） -->
  <div ref="root" class="mm-help" :class="{ bare: noButton }">
    <button
      v-if="!noButton"
      type="button"
      class="ss-btn sm"
      :class="{ on: open }"
      aria-haspopup="menu"
      :aria-expanded="open"
      data-test="mm-help"
      @click="open = !open"
    ><i class="ri-question-line" aria-hidden="true"></i>{{ $t('帮助') }}</button>
    <Transition name="mm-pop">
      <div v-if="open && !noButton" ref="menu" class="mm-help__menu" role="menu" :aria-label="$t('帮助')" data-test="mm-help-menu" @keydown="onMenuKey">
        <button type="button" role="menuitem" data-test="mm-help-tour" @click="pick('tour')">
          <i class="ri-route-line" aria-hidden="true"></i>
          <span><strong>{{ $t('重看新手引导') }}</strong><small>{{ $t('从哪开始、页签怎么分工') }}</small></span>
        </button>
        <button type="button" role="menuitem" data-test="mm-help-glossary" @click="openGlossary">
          <i class="ri-book-2-line" aria-hidden="true"></i>
          <span><strong>{{ $t('名词解释') }}</strong><small>{{ $t('状态、阶段、角色各是什么意思') }}</small></span>
        </button>
        <button v-if="canDemo" type="button" role="menuitem" :disabled="demoBusy" data-test="mm-help-demo" @click="pick('demo')">
          <i :class="demoBusy ? 'ri-loader-4-line spin' : 'ri-magic-line'" aria-hidden="true"></i>
          <span><strong>{{ $t('看一遍演示') }}</strong><small>{{ $t('载入演示组织和项目，走一遍完整流程') }}</small></span>
        </button>
      </div>
    </Transition>

    <TModal :open="glossaryOpen" :title="$t('名词解释')" icon="ri-book-2-line" size="lg" @close="glossaryOpen = false">
      <div class="mm-gloss" data-test="mm-glossary">
        <p class="mm-gloss__lead">{{ $t('界面上的状态、阶段名旁边悬停或点一下，也能看到同样的说明。') }}</p>
        <section v-for="g in groups" :key="g.key" class="mm-gloss__group" :data-test="`mm-glossary-${g.key}`">
          <h4>{{ g.title }}</h4>
          <dl>
            <template v-for="it in g.items" :key="it.key">
              <dt :data-test="`mm-glossary-term-${it.key}`">{{ it.label }}</dt>
              <dd>{{ it.text }}</dd>
            </template>
          </dl>
        </section>
      </div>
    </TModal>
  </div>
</template>

<script setup lang="ts">
/**
 * 右上角「帮助」（2.2.0 信息组织 · 入口层）：重看新手引导、名词解释、看一遍演示（只给现在就能载入演示的人）。
 * 名词解释的文字只在 glossary.ts 一处写；这里按 任务状态 / 会议阶段 / 角色 / 其它 分组列出来，标签用界面上同一个词。
 * 首页起步区的「名词解释」也开这同一个面板（外壳调 openGlossary）。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { MmObjection } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import TModal from '../../components/TModal.vue';
import { MM_TERM_KEYS, termText } from './glossary';
import { MEETING_STATUS_LABEL, MEETING_STEPS, PROJECT_STATUS_LABEL, TASK_STATUS_LABEL, objectionLabel } from './shared';

defineProps<{ canDemo?: boolean; demoBusy?: boolean; noButton?: boolean }>();
const emit = defineEmits<{ (e: 'tour'): void; (e: 'demo'): void }>();

const open = ref(false);
const glossaryOpen = ref(false);
const root = ref<HTMLElement | null>(null);
const menu = ref<HTMLElement | null>(null);

const ROLE_LABEL: Record<string, string> = {
  owner: i18nT('任务负责人'),
  lead: i18nT('部门负责人'),
  executor: i18nT('执行人'),
  host: i18nT('主持人'),
  speaker: i18nT('发言人'),
  projectOwner: i18nT('项目负责人'),
};
const WORD_LABEL: Record<string, string> = {
  pendingReview: i18nT('进展待审批'),
  overdue: i18nT('逾期'),
  dispatch: i18nT('派发'),
  support: i18nT('AI分析建议'),
  arbitrate: i18nT('裁决'),
  closeProject: i18nT('结项'),
};

/** 词条的显示名：和界面上标签同一个词；认不出的类别给词条 key 本身（新加的词条不会因此消失） */
function termLabel(key: string): string {
  const [kind, val = ''] = key.split(':');
  if (kind === 'task') return TASK_STATUS_LABEL[val as keyof typeof TASK_STATUS_LABEL] || val;
  if (kind === 'meeting') return MEETING_STATUS_LABEL[val as keyof typeof MEETING_STATUS_LABEL] || val;
  if (kind === 'step') return MEETING_STEPS.find((s) => s.key === val)?.label || val;
  if (kind === 'objection') return objectionLabel({ stage: val } as MmObjection) || val;
  if (kind === 'project') return `${i18nT('项目')} · ${PROJECT_STATUS_LABEL[val as keyof typeof PROJECT_STATUS_LABEL] || val}`;
  if (kind === 'role') return ROLE_LABEL[val] || val;
  if (kind === 'word') return WORD_LABEL[val] || val;
  return val || key;
}

const groups = computed(() => {
  const pick = (pred: (k: string) => boolean) => MM_TERM_KEYS.filter((k) => pred(k) && !!termText(k)).map((k) => ({ key: k, label: termLabel(k), text: termText(k) }));
  const known = (k: string) => /^(task|objection|step|meeting|role|project|word):/.test(k);
  return [
    { key: 'task', title: i18nT('任务状态'), items: pick((k) => k.startsWith('task:') || k.startsWith('objection:')) },
    // 会议阶段：先是会议详情顶部那条阶段条的七步，再是会议卡片上的状态标签
    { key: 'meeting', title: i18nT('会议阶段'), items: [...pick((k) => k.startsWith('step:')), ...pick((k) => k.startsWith('meeting:'))] },
    { key: 'role', title: i18nT('角色'), items: pick((k) => k.startsWith('role:')) },
    { key: 'other', title: i18nT('其它'), items: pick((k) => k.startsWith('project:') || k.startsWith('word:') || !known(k)) },
  ].filter((g) => g.items.length);
});

function pick(kind: 'tour' | 'demo'): void {
  open.value = false;
  if (kind === 'tour') emit('tour');
  else emit('demo');
}
function openGlossary(): void {
  open.value = false;
  glossaryOpen.value = true;
}

/** 菜单里 ↑↓ / Home / End 在菜单项之间移焦点，Esc 收起回到「帮助」按钮 */
function onMenuKey(ev: KeyboardEvent): void {
  if (ev.key === 'Escape') {
    ev.stopPropagation();
    open.value = false;
    root.value?.querySelector<HTMLButtonElement>('[data-test="mm-help"]')?.focus();
    return;
  }
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(ev.key)) return;
  const items = [...(menu.value?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? [])];
  if (!items.length) return;
  ev.preventDefault();
  const i = items.indexOf(document.activeElement as HTMLButtonElement);
  const next = ev.key === 'Home' ? 0 : ev.key === 'End' ? items.length - 1
    : ev.key === 'ArrowDown' ? (i + 1) % items.length : (i <= 0 ? items.length - 1 : i - 1);
  items[next]?.focus();
}
watch(open, async (v) => {
  if (!v) return;
  await nextTick();
  menu.value?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({ preventScroll: true });
});

function onDocDown(ev: MouseEvent): void {
  if (open.value && ev.target instanceof Node && !root.value?.contains(ev.target)) open.value = false;
}
onMounted(() => document.addEventListener('mousedown', onDocDown));
onBeforeUnmount(() => document.removeEventListener('mousedown', onDocDown));

defineExpose({ openGlossary });
</script>

<style scoped>
.mm-help { position: relative; }
.mm-help.bare { display: contents; }
.mm-help > .ss-btn.on { border-color: var(--color-brand); color: var(--color-brand); background: color-mix(in srgb, var(--color-brand) 6%, var(--color-bg-card)); }
.mm-help__menu {
  position: absolute; inset-inline-end: 0; top: calc(100% + 6px); z-index: 40; width: 264px; padding: 6px; display: grid; gap: 2px;
  border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-5); background: var(--color-bg-elevated, var(--color-bg-card));
  box-shadow: var(--mm-shadow-pop); transform-origin: top right;
}
[dir='rtl'] .mm-help__menu { transform-origin: top left; }
.mm-help__menu button {
  display: flex; align-items: flex-start; gap: 10px; padding: 8px 10px; border: none; border-radius: var(--radius-3); background: transparent;
  color: var(--color-text-primary); font: inherit; text-align: start; cursor: pointer;
  transition: transform var(--mm-t-fast) var(--mm-ease-out), background-color var(--mm-t-fast) ease;
}
.mm-help__menu button:hover:not(:disabled), .mm-help__menu button:focus-visible { background: var(--color-bg-hover); outline: none; }
.mm-help__menu button:active:not(:disabled) { transform: scale(0.985); }
.mm-help__menu button:disabled { opacity: .55; cursor: default; }
.mm-help__menu button > i { font-size: 16px; color: var(--color-brand); margin-top: 1px; }
.mm-help__menu span { display: grid; gap: 2px; min-width: 0; }
.mm-help__menu strong { font-size: 13px; font-weight: 650; }
.mm-help__menu small { font-size: 11.5px; color: var(--color-text-muted); line-height: 1.45; }

.mm-gloss { display: grid; gap: 16px; }
.mm-gloss__lead { margin: 0; font-size: 12.5px; color: var(--color-text-muted); }
.mm-gloss__group h4 { margin: 0 0 8px; font-size: 13.5px; font-weight: 700; }
.mm-gloss__group dl { margin: 0; display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 6px 16px; font-size: 12.5px; line-height: 1.55; }
.mm-gloss__group dt { font-weight: 650; color: var(--color-text-primary); white-space: nowrap; }
.mm-gloss__group dd { margin: 0; color: var(--color-text-secondary); }
.spin { animation: mm-help-spin .85s linear infinite; }
@keyframes mm-help-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .mm-help__menu button:active { transform: none; }
  .spin { animation: none; }
}
</style>
