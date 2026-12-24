<template>
  <div class="ss-module fa-home" data-test="fa-home">
    <!-- 第一次用：先填公司信息 -->
    <section v-if="needSetup" class="ss-panel fa-setup" data-test="fa-home-setup">
      <i class="ri-building-2-line"></i>
      <div>
        <strong>{{ $t('先填公司信息') }}</strong>
        <p>{{ $t('填好公司名称、税号和纳税人类型，系统才能判断发票是进项还是销项，税也才算得对。') }}</p>
      </div>
      <button type="button" class="ss-btn primary" @click="$emit('setup')"><i class="ri-edit-line"></i>{{ $t('填写公司信息') }}</button>
    </section>

    <!-- 本月流程 -->
    <section class="ss-panel">
      <header class="fa-home__head">
        <strong><i class="ri-route-line"></i> {{ $t('每月从上往下做') }}</strong>
        <label class="fa-home__month"><span>{{ $t('做哪个月的账') }}</span><input v-model="month" type="month" /></label>
      </header>
      <p v-if="next" class="ss-note info fa-home__next"><i class="ri-arrow-right-circle-line"></i>{{ $t('现在该做：{p0}', { p0: titleOf(next.key) }) }}</p>
      <p v-else class="ss-note ok"><i class="ri-check-double-line"></i>{{ $t('{p0} 的流程都做完了', { p0: month }) }}</p>
      <ol class="fa-flow">
        <li v-for="(s, i) in steps" :key="s.key" :class="[s.state, { next: next?.key === s.key }]" :data-flow="s.key">
          <span class="fa-flow__no"><i v-if="s.state === 'done'" class="ri-check-line"></i><i v-else-if="s.state === 'attention'" class="ri-error-warning-line"></i><template v-else>{{ i + 1 }}</template></span>
          <div class="fa-flow__text">
            <strong>{{ titleOf(s.key) }}</strong>
            <small>{{ purpose(s.key) }}</small>
          </div>
          <span class="ss-chip" :class="chip(s.state)">{{ statusText(s) }}</span>
          <button type="button" class="ss-btn sm" :class="next?.key === s.key ? 'primary' : 'ghost'" @click="$emit('goto', s.key, { period: s.period })">{{ next?.key === s.key ? $t('去做') : $t('打开') }}</button>
        </li>
      </ol>
    </section>

    <!-- 财务软件里的账 -->
    <section class="ss-panel">
      <header><strong><i class="ri-database-2-line"></i> {{ $t('公司已经有财务软件？') }}</strong></header>
      <p class="fa-home__p">{{ $t('把财务软件里的序时账和科目余额表导进来，算税、报表、风险和预算都会用它。没有的话可以跳过，直接用这里审核过的凭证。') }}</p>
      <DataSourcePanel />
    </section>

    <!-- 按需使用 -->
    <section v-if="extras.length" class="ss-panel">
      <header><strong><i class="ri-apps-2-line"></i> {{ $t('需要时再用') }}</strong></header>
      <div class="fa-extra">
        <button v-for="m in extras" :key="m.key" type="button" class="fa-extra__card" @click="$emit('goto', m.key)">
          <i :class="m.icon"></i>
          <span><strong>{{ m.title }}</strong><small>{{ m.when }}</small></span>
        </button>
      </div>
    </section>

    <p class="fa-home__foot">
      <span><i class="ri-shield-check-line"></i>{{ $t('这里只出草稿和提示：不替你提交申报，不电子签名，也不改你的正式账套。') }}</span>
      <button type="button" class="ss-link" @click="$emit('goto', 'overview')">{{ $t('查看方案说明') }}</button>
    </p>
  </div>
</template>

<script setup lang="ts">
/**
 * 开始页：告诉第一次打开的人从哪做起、做到哪了、下一步点哪里。
 */
import { computed, ref } from 'vue';
import type { FaModuleKey } from '@totalclaw/ipc-contracts';
import { t as i18nT } from '../../i18n';
import DataSourcePanel from './DataSourcePanel.vue';
import { monthFlow, nextStep, type FlowKey, type FlowState, type FlowStep } from './flow';
import { faState, moduleMetas, packageModules, prevMonth } from './shared';

defineEmits<{ (e: 'goto', module: string, payload?: any): void; (e: 'setup'): void }>();

const month = ref(prevMonth());
const ledger = computed(() => faState.value?.ledgers.find((l) => l.id === faState.value?.activeLedgerId) || null);
const needSetup = computed(() => !ledger.value?.taxId);
const small = computed(() => ledger.value?.taxpayerType !== 'general');
const visible = computed(() => packageModules(faState.value?.settings.package || 'all'));
const metas = moduleMetas();
const FLOW: FaModuleKey[] = ['voucher', 'tax', 'filing', 'statements', 'risk'];

const steps = computed<FlowStep[]>(() => (faState.value && month.value
  ? monthFlow(faState.value.data as any, month.value, small.value).filter((s) => visible.value.includes(s.key)) : []));
const next = computed(() => nextStep(steps.value));
const extras = computed(() => metas.filter((m) => !FLOW.includes(m.key) && visible.value.includes(m.key)));

function titleOf(k: FlowKey): string { return metas.find((m) => m.key === k)?.title || k; }
function purpose(k: FlowKey): string { return metas.find((m) => m.key === k)?.when || ''; }
function chip(s: FlowState): string { return { todo: '', doing: 'warn', attention: 'bad', done: 'ok', later: '' }[s]; }
function statusText(s: FlowStep): string {
  if (s.state === 'later') return i18nT('按季申报，{p0} 结束后再做', { p0: s.period });
  switch (`${s.key}.${s.code}`) {
    case 'voucher.flagged': return i18nT('{n} 张票据有异常', { n: s.n });
    case 'voucher.pending': return i18nT('{n} 张票据还没生成凭证', { n: s.n });
    case 'voucher.drafts': return i18nT('{n} 张凭证待审核', { n: s.n });
    case 'voucher.reviewed': return i18nT('{n} 张凭证已审核', { n: s.n });
    case 'tax.findings': return i18nT('{n} 项高风险提示要处理', { n: s.n });
    case 'tax.computed': return i18nT('{p0} 已算好', { p0: s.period });
    case 'filing.progress': return i18nT('{a}/{b} 已申报', { a: s.n, b: s.total });
    case 'statements.built': return i18nT('报表已生成');
    case 'statements.unbalanced': return i18nT('报表不平，要检查');
    case 'risk.high': return i18nT('{n} 项高风险', { n: s.n });
    case 'risk.scanned': return i18nT('已检查，{n} 项提示', { n: s.n });
    default: return i18nT('还没开始');
  }
}
</script>

<style scoped>
.ss-panel > header strong { display: flex; gap: 6px; align-items: center; }
.fa-setup { display: flex; gap: 14px; align-items: center; border-color: var(--color-brand); }
.fa-setup > i { font-size: 26px; color: var(--color-brand); }
.fa-setup > div { flex: 1; min-width: 200px; }
.fa-setup p, .fa-home__p { margin: 2px 0 0; font-size: var(--font-size-md); color: var(--color-text-secondary); line-height: 1.6; }
.fa-home__head { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
.fa-home__month { display: flex; gap: 8px; align-items: center; font-size: 12.5px; color: var(--color-text-secondary); }
.fa-home__month input { height: 32px; border-radius: var(--radius-3); border: 1px solid var(--color-border); background: var(--color-bg-input); color: var(--color-text-primary); padding: 0 8px; font: inherit; }
.fa-home__next { font-weight: 600; }
.fa-flow { list-style: none; margin: 0; padding: 0; display: grid; }
.fa-flow li { display: flex; gap: 12px; align-items: center; padding: 11px 10px; border-block-start: 1px solid var(--color-border); }
.fa-flow li:first-child { border-block-start: none; }
.fa-flow li.next { background: color-mix(in srgb, var(--color-brand) 6%, transparent); border-radius: var(--radius-4); }
.fa-flow__no { width: 26px; height: 26px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto; font-weight: 700; font-size: var(--font-size-sm); background: var(--color-bg-hover); color: var(--color-text-secondary); }
.fa-flow li.done .fa-flow__no { background: color-mix(in srgb, var(--color-success) 18%, transparent); color: var(--color-success); }
.fa-flow li.attention .fa-flow__no { background: color-mix(in srgb, var(--color-danger) 14%, transparent); color: var(--color-danger); }
.fa-flow li.next:not(.attention) .fa-flow__no { background: var(--color-brand); color: var(--color-on-accent); }
.fa-flow__text { flex: 1; min-width: 0; display: grid; gap: 2px; }
.fa-flow__text strong { font-size: var(--font-size-base); }
.fa-flow__text small { font-size: 12.5px; color: var(--color-text-secondary); line-height: 1.5; }
.fa-flow .ss-btn { flex: 0 0 auto; }
.fa-extra { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 10px; }
.fa-extra__card { display: flex; gap: 10px; align-items: flex-start; padding: 11px 12px; text-align: start; border: 1px solid var(--color-border); border-radius: var(--radius-5); background: var(--color-bg-primary); color: inherit; font: inherit; cursor: pointer; }
.fa-extra__card:hover, .fa-extra__card:focus-visible { border-color: var(--color-brand); }
.fa-extra__card > i { color: var(--color-brand); font-size: 18px; }
.fa-extra__card span { display: grid; gap: 2px; }
.fa-extra__card strong { font-size: var(--font-size-md); }
.fa-extra__card small { font-size: 12.5px; color: var(--color-text-secondary); line-height: 1.5; }
.fa-home__foot { margin: 0; display: flex; gap: 12px; align-items: center; flex-wrap: wrap; font-size: 12.5px; color: var(--color-text-secondary); }
.fa-home__foot span { display: inline-flex; gap: 6px; align-items: center; }
</style>
