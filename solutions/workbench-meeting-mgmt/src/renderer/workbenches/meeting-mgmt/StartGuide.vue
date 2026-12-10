<template>
  <!-- 用 div + role=region（不是 section）：首页「三个模块」按 > section 数，起步区不算其中之一 -->
  <div class="mm-start" :class="{ open: expanded }" role="region" :aria-labelledby="titleId" data-test="mm-start" :data-open="expanded ? '1' : '0'">
    <!-- 收起：一行（主线 + 新手引导 + 名词解释 + 展开） -->
    <div v-if="!expanded" class="mm-start__line">
      <span class="mm-start__ico" aria-hidden="true"><i class="ri-route-line"></i></span>
      <strong :id="titleId" class="mm-start__flowtext" data-test="mm-start-title">{{ FLOW_TITLE }}</strong>
      <button type="button" class="ss-link" data-test="mm-start-tour" @click="emit('tour')">{{ $t('新手引导') }}</button>
      <button type="button" class="ss-link" data-test="mm-start-glossary" @click="emit('glossary')">{{ $t('名词解释') }}</button>
      <span class="mm-start__grow"></span>
      <button type="button" class="mm-start__toggle" :aria-expanded="false" data-test="mm-start-toggle" @click="emit('toggle')">
        {{ $t('从这里开始') }}<i class="ri-arrow-down-s-line" aria-hidden="true"></i>
      </button>
    </div>

    <!-- 展开：主线图 + 三个起步入口 -->
    <template v-else>
      <header class="mm-start__head">
        <span class="mm-start__kicker">{{ $t('从这里开始') }}</span>
        <h3 :id="titleId" data-test="mm-start-title">{{ FLOW_TITLE }}</h3>
        <span class="mm-start__grow"></span>
        <button type="button" class="ss-link" data-test="mm-start-tour" @click="emit('tour')">{{ $t('新手引导') }}</button>
        <button type="button" class="ss-link" data-test="mm-start-glossary" @click="emit('glossary')">{{ $t('名词解释') }}</button>
        <button type="button" class="mm-start__toggle" :aria-expanded="true" data-test="mm-start-toggle" @click="emit('toggle')">
          {{ $t('收起') }}<i class="ri-arrow-up-s-line" aria-hidden="true"></i>
        </button>
      </header>

      <ol class="mm-start__flow" :aria-label="$t('主线')" data-test="mm-start-flow">
        <li v-for="(s, i) in STEPS" :key="s.key" :data-test="`mm-start-step-${s.key}`">
          <span class="mm-start__no" aria-hidden="true">{{ i + 1 }}</span>
          <div class="mm-start__step">
            <TermTip :term="s.term"><strong>{{ s.title }}</strong></TermTip>
            <small>{{ s.text }}</small>
          </div>
          <i v-if="i < STEPS.length - 1" class="ri-arrow-right-line mm-start__arrow" aria-hidden="true"></i>
        </li>
      </ol>

      <div class="mm-start__go">
        <button type="button" class="mm-start__entry primary" data-test="mm-start-meeting" @click="emit('meeting')">
          <i class="ri-vidicon-line" aria-hidden="true"></i>
          <span><strong>{{ $t('建一场会议') }}</strong><small>{{ $t('上传录音后 AI 整理纪要，再拆成任务') }}</small></span>
        </button>
        <button type="button" class="mm-start__entry" data-test="mm-start-task" @click="emit('task')">
          <i class="ri-task-line" aria-hidden="true"></i>
          <span><strong>{{ $t('直接建任务') }}</strong><small>{{ $t('不开会，直接派给一个部门') }}</small></span>
        </button>
        <button
          v-if="canDemo"
          type="button"
          class="mm-start__entry"
          :disabled="demoBusy"
          :title="$t('演示数据会写进当前工作台；正式使用前在系统设置里清空')"
          data-test="mm-start-demo"
          @click="emit('demo')"
        >
          <i :class="demoBusy ? 'ri-loader-4-line spin' : 'ri-magic-line'" aria-hidden="true"></i>
          <span><strong>{{ $t('看一遍演示') }}</strong><small>{{ $t('载入演示组织和项目，走一遍完整流程') }}</small></span>
        </button>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
/**
 * 首页最上面的「从这里开始」（2.2.0 信息组织 · 入口层）：回答「这是干什么的、我从哪开始」。
 * 标题就是原来页头上的那句主线口号；展开时是一张主线图（开会 → 拆成任务 → 跟进到完成 → 归档）+ 三个起步入口
 * （建一场会议 / 直接建任务 / 看一遍演示——演示只给现在就能载入的人）。有数据以后收成一行，随时点开。
 * 只发事件，不自己改数据：建会议 / 建任务 / 载入演示都走原来的弹窗和动作（由首页和外壳接）。
 */
import { t as i18nT } from '../../i18n';
import TermTip from './TermTip.vue';

defineProps<{ expanded: boolean; canDemo?: boolean; demoBusy?: boolean }>();
const emit = defineEmits<{
  (e: 'toggle'): void;
  (e: 'meeting'): void;
  (e: 'task'): void;
  (e: 'demo'): void;
  (e: 'tour'): void;
  (e: 'glossary'): void;
}>();

const FLOW_TITLE = i18nT('会议 → 纪要 → 任务 → 跟进 → 归档');
const STEPS = [
  { key: 'meet', term: 'role:host', title: i18nT('开会'), text: i18nT('建会议、上传录音，AI 整理纪要，发言人确认后定稿。') },
  { key: 'split', term: 'word:dispatch', title: i18nT('拆成任务'), text: i18nT('AI 按决议拆出任务，确认后派发给各部门；也可以不开会直接建。') },
  { key: 'follow', term: 'task:in_progress', title: i18nT('跟进到完成'), text: i18nT('执行人更新进度，你在待跟进里催办，到期前有提醒。') },
  { key: 'archive', term: 'word:closeProject', title: i18nT('归档'), text: i18nT('项目里的事办完后发起结项，AI 写总结，审核后归档。') },
];
const titleId = `mm-start-${Math.random().toString(36).slice(2, 8)}`;
</script>

<style scoped>
.mm-start {
  padding: 2px 0; min-width: 0;
  transition: border-color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease;
}
.mm-start.open {
  padding: 16px 20px 18px; display: grid; gap: 14px;
  border: 1px solid var(--mm-line, var(--color-border));
  border-radius: var(--radius-5);
  background: var(--color-bg-card);
  animation: mm-reveal-enter 200ms var(--mm-ease-out) both;
}
.mm-start__line { display: flex; align-items: center; gap: 6px 12px; flex-wrap: wrap; min-width: 0; font-size: 12.5px; color: var(--color-text-muted); }
.mm-start__ico { display: inline-flex; align-items: center; color: var(--color-text-muted); flex: none; font-size: 14px; }
.mm-start__flowtext { font-size: 12.5px; font-weight: 500; color: var(--color-text-secondary); letter-spacing: -.005em; }
.mm-start .ss-link { font-size: 12.5px; }
.mm-start__grow { flex: 1; }
.mm-start__toggle {
  display: inline-flex; align-items: center; gap: 3px; height: 26px; padding: 0 8px; border-radius: var(--radius-3); cursor: pointer;
  border: 1px solid transparent; background: transparent; color: var(--color-text-secondary);
  font: inherit; font-size: 12px; font-weight: 500; white-space: nowrap;
  transition: transform var(--mm-t-fast) var(--mm-ease-out), border-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease;
}
.mm-start__toggle:hover { color: var(--color-brand); background: var(--color-bg-hover); }
.mm-start__toggle:active { transform: scale(0.97); }
.mm-start__toggle:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 2px; }

.mm-start__head { display: flex; align-items: center; gap: 6px 12px; flex-wrap: wrap; }
.mm-start__kicker { font-size: 12px; font-weight: 600; color: var(--color-brand); }
.mm-start__head h3 { margin: 0; font-size: 15px; font-weight: 700; letter-spacing: -.015em; }

.mm-start__flow {
  list-style: none; margin: 0; padding: 12px 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px;
  border-top: 1px solid var(--mm-line-soft, var(--color-border-subtle));
  border-bottom: 1px solid var(--mm-line-soft, var(--color-border-subtle));
}
.mm-start__flow li { position: relative; display: flex; align-items: flex-start; gap: 10px; min-width: 0; }
.mm-start__no {
  width: 20px; height: 20px; border-radius: 50%; flex: none; display: grid; place-items: center;
  font-size: 11px; font-weight: 700; font-variant-numeric: tabular-nums;
  background: color-mix(in srgb, var(--color-brand) 12%, transparent); color: var(--color-brand); margin-top: 1px;
}
.mm-start__step { display: grid; gap: 3px; min-width: 0; }
.mm-start__step strong { font-size: 13px; font-weight: 650; }
.mm-start__step small { font-size: 12px; line-height: 1.55; color: var(--color-text-secondary); }
.mm-start__arrow { position: absolute; inset-inline-end: -13px; top: 3px; font-size: 13px; color: var(--color-text-muted); opacity: .55; }
[dir='rtl'] .mm-start__arrow { transform: scaleX(-1); }
@media (max-width: 900px) {
  .mm-start__flow { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 16px; }
  .mm-start__arrow { display: none; }
}

.mm-start__go { display: flex; gap: 10px; flex-wrap: wrap; }
.mm-start__entry {
  display: flex; align-items: center; gap: 10px; min-width: 220px; flex: 1 1 220px; max-width: 340px; padding: 10px 14px; cursor: pointer; text-align: start;
  border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-5, var(--radius-4)); background: var(--color-bg-card); color: var(--color-text-primary); font: inherit;
  transition: transform var(--mm-t-fast) var(--mm-ease-out), border-color var(--mm-t-fast) ease, box-shadow var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease;
}
.mm-start__entry:hover:not(:disabled) { border-color: color-mix(in srgb, var(--color-brand) 45%, var(--color-border)); box-shadow: var(--mm-shadow-hover); }
.mm-start__entry:active:not(:disabled) { transform: scale(0.985); }
.mm-start__entry:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 2px; }
.mm-start__entry:disabled { opacity: .55; cursor: default; }
.mm-start__entry > i { font-size: 18px; color: var(--color-brand); flex: none; }
.mm-start__entry span { display: grid; gap: 2px; min-width: 0; }
.mm-start__entry strong { font-size: 13px; font-weight: 650; }
.mm-start__entry small { font-size: 11.5px; color: var(--color-text-secondary); }
.mm-start__entry.primary { background: var(--color-brand); border-color: var(--color-brand); color: var(--color-on-accent); box-shadow: 0 2px 8px color-mix(in srgb, var(--color-brand) 22%, transparent); }
.mm-start__entry.primary:hover:not(:disabled) { background: var(--color-brand-hover, var(--color-brand)); border-color: var(--color-brand-hover, var(--color-brand)); box-shadow: 0 4px 14px color-mix(in srgb, var(--color-brand) 30%, transparent); }
.mm-start__entry.primary > i, .mm-start__entry.primary small { color: inherit; }
.mm-start__entry.primary small { opacity: .88; }
.spin { animation: mm-start-spin .85s linear infinite; }
@keyframes mm-start-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .mm-start.open { animation: none; }
  .mm-start__toggle:active, .mm-start__entry:active { transform: none; }
  .spin { animation: none; }
}
</style>
