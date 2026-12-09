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
  border: 1px solid color-mix(in srgb, var(--color-brand) 22%, var(--color-border)); border-radius: var(--radius-6);
  background: linear-gradient(135deg, color-mix(in srgb, var(--color-brand) 7%, var(--color-bg-card)), var(--color-bg-card) 70%);
  padding: 10px 16px; min-width: 0;
}
.mm-start.open { padding: 16px 20px 18px; display: grid; gap: 14px; }
.mm-start__line { display: flex; align-items: center; gap: 6px 12px; flex-wrap: wrap; min-width: 0; font-size: 12.5px; }
.mm-start__ico { width: 24px; height: 24px; border-radius: var(--radius-3); display: inline-grid; place-items: center; background: color-mix(in srgb, var(--color-brand) 12%, transparent); color: var(--color-brand); flex: none; }
.mm-start__flowtext { font-size: 13px; font-weight: 700; color: var(--color-text-primary); letter-spacing: .01em; }
.mm-start .ss-link { font-size: 12.5px; }
.mm-start__grow { flex: 1; }
.mm-start__toggle {
  display: inline-flex; align-items: center; gap: 2px; height: 28px; padding: 0 10px; border-radius: var(--radius-pill); cursor: pointer;
  border: 1px solid color-mix(in srgb, var(--color-brand) 30%, var(--color-border)); background: var(--color-bg-card); color: var(--color-brand);
  font: inherit; font-size: 12.5px; font-weight: 700; white-space: nowrap;
}
.mm-start__toggle:hover { background: color-mix(in srgb, var(--color-brand) 8%, var(--color-bg-card)); }
.mm-start__toggle:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 2px; }

.mm-start__head { display: flex; align-items: center; gap: 6px 12px; flex-wrap: wrap; }
.mm-start__kicker { font-size: 12px; font-weight: 700; color: var(--color-brand); padding: 2px 8px; border-radius: var(--radius-pill); background: color-mix(in srgb, var(--color-brand) 12%, transparent); }
.mm-start__head h3 { margin: 0; font-size: 17px; font-weight: 800; letter-spacing: .01em; }

.mm-start__flow { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
.mm-start__flow li { position: relative; display: flex; align-items: flex-start; gap: 10px; min-width: 0; padding: 12px 14px; border-radius: var(--radius-5, var(--radius-4)); background: var(--color-bg-card); border: 1px solid var(--color-border); }
.mm-start__no { width: 22px; height: 22px; border-radius: 50%; flex: none; display: grid; place-items: center; font-size: 11.5px; font-weight: 800; background: var(--color-brand); color: var(--color-on-accent); }
.mm-start__step { display: grid; gap: 4px; min-width: 0; }
.mm-start__step strong { font-size: 13.5px; font-weight: 800; }
.mm-start__step small { font-size: 12px; line-height: 1.55; color: var(--color-text-secondary); }
.mm-start__arrow { position: absolute; inset-inline-end: -14px; top: 50%; transform: translateY(-50%); z-index: 1; font-size: 14px; color: var(--color-brand); background: var(--color-bg-card); border-radius: 50%; }
[dir='rtl'] .mm-start__arrow { transform: translateY(-50%) scaleX(-1); }
@media (max-width: 900px) {
  .mm-start__flow { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .mm-start__arrow { display: none; }
}

.mm-start__go { display: flex; gap: 10px; flex-wrap: wrap; }
.mm-start__entry {
  display: flex; align-items: center; gap: 10px; min-width: 220px; flex: 1 1 220px; max-width: 360px; padding: 10px 14px; cursor: pointer; text-align: start;
  border: 1px solid var(--color-border); border-radius: var(--radius-5, var(--radius-4)); background: var(--color-bg-card); color: var(--color-text-primary); font: inherit;
  transition: border-color .15s, box-shadow .15s;
}
.mm-start__entry:hover:not(:disabled) { border-color: color-mix(in srgb, var(--color-brand) 50%, var(--color-border)); box-shadow: 0 2px 8px color-mix(in srgb, var(--color-text-primary) 6%, transparent); }
.mm-start__entry:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 2px; }
.mm-start__entry:disabled { opacity: .6; cursor: default; }
.mm-start__entry > i { font-size: 18px; color: var(--color-brand); flex: none; }
.mm-start__entry span { display: grid; gap: 2px; min-width: 0; }
.mm-start__entry strong { font-size: 13.5px; font-weight: 800; }
.mm-start__entry small { font-size: 11.5px; color: var(--color-text-secondary); }
.mm-start__entry.primary { background: var(--color-brand); border-color: var(--color-brand); color: var(--color-on-accent); }
.mm-start__entry.primary > i, .mm-start__entry.primary small { color: inherit; }
.mm-start__entry.primary small { opacity: .85; }
.spin { animation: mm-start-spin 1s linear infinite; }
@keyframes mm-start-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .spin { animation: none; } }
</style>
