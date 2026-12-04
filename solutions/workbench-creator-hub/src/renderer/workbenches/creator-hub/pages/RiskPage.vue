<template>
  <section class="ch-page" data-test="ch-risk">
    <p class="ch-note">
      <i class="ri-shield-check-line"></i>
      <span>{{ $t('平台页面一出现验证码 / 访问频繁提示，该平台的全部读取立刻停止并进入冷却；到点后只做一次低频探测，正常才恢复。工作台不换代理、不改指纹、不自动过验证，也不随机错峰伪装成人工。') }}</span>
    </p>

    <!-- T02 场景方案 -->
    <div class="ch-card" data-test="ch-scenarios">
      <h3><i class="ri-equalizer-line"></i>{{ $t('场景方案') }}<small>{{ $t('当前：{p0}', { p0: scenarioLabel(current) }) }}</small></h3>
      <div class="ch-grid">
        <button v-for="id in SCENARIO_IDS" :key="id" type="button" class="ch-scn" :class="{ on: current === id }" :data-scenario="id" @click="applyScenario(id)">
          <header><strong>{{ scenarioLabel(id) }}</strong><i v-if="current === id" class="ri-checkbox-circle-fill"></i></header>
          <p>{{ scenarioHint(id) }}</p>
          <ul>
            <li>{{ $t('同一页面至少隔 {n} 秒', { n: SCENARIOS[id].readGapSec }) }}</li>
            <li>{{ $t('监控每小时合计 ≤ {n} 次', { n: SCENARIOS[id].monitorHourlyCap }) }}</li>
            <li>{{ $t('监控间隔不低于 {n} 小时', { n: SCENARIOS[id].minIntervalHours }) }}</li>
            <li>{{ SCENARIOS[id].ladderMin.length ? $t('冷却阶梯：{p0}', { p0: ladderText(SCENARIOS[id].ladderMin) }) : $t('出现验证后一直停，等你解除') }}</li>
            <li v-if="SCENARIOS[id].forceQuiet">{{ $t('强制夜间休眠') }}</li>
          </ul>
        </button>
      </div>
    </div>

    <!-- T01 T03 T10 各平台风控状态 -->
    <div class="ch-card" data-test="ch-risk-platforms">
      <h3>
        <i class="ri-shield-flash-line"></i>{{ $t('各平台状态') }}
        <label class="ch-check small"><input v-model="onlyRisk" type="checkbox" />{{ $t('只看风控中') }}</label>
      </h3>
      <div class="ch-grid wide">
        <article v-for="r in rows" :key="r.id" class="ch-riskcard" :class="r.cls" :data-platform="r.platform" :data-account="r.id" :data-level="r.level">
          <header>
            <strong>{{ accountName(b, r.id) }}</strong>
            <span class="ch-chip" :class="r.level ? 'failed' : 'logged_in'">{{ r.label }}</span>
          </header>
          <dl>
            <div><dt>{{ $t('触发原因') }}</dt><dd>{{ r.reason || '—' }}</dd></div>
            <div><dt>{{ $t('开始时间') }}</dt><dd>{{ fmtTime(r.since) }}</dd></div>
            <div><dt>{{ $t('冷却截止') }}</dt><dd>{{ r.cooldownUntil ? `${fmtTime(r.cooldownUntil)}${$t('（{p0}）', { p0: countdown(r.cooldownUntil) })}` : '—' }}</dd></div>
            <div><dt>{{ $t('恢复进度') }}</dt><dd>{{ r.progress }}</dd></div>
            <div><dt>{{ $t('受阻任务') }}</dt><dd>{{ r.blocked }}</dd></div>
            <div><dt>{{ $t('网络出口') }}</dt><dd>{{ $t('本机网络（不使用代理）') }}</dd></div>
          </dl>
          <footer v-if="r.level">
            <button type="button" class="ch-btn sm" :disabled="busy === r.id" @click="openPlatform(r.id)"><i class="ri-external-link-line"></i>{{ $t('打开平台页面') }}</button>
            <button type="button" class="ch-btn sm pri" :disabled="busy === r.id" :data-test="`ch-probe-${r.id}`" @click="probe(r.id)">
              <i :class="busy === r.id ? 'ri-loader-4-line spin' : 'ri-pulse-line'"></i>{{ $t('现在探测一次') }}
            </button>
            <button type="button" class="ch-btn sm ghost" :data-test="`ch-clear-${r.id}`" @click="clear(r.id)">{{ $t('我已处理好，解除') }}</button>
          </footer>
          <details v-if="r.events.length">
            <summary>{{ $t('事件时间线（{n}）', { n: r.events.length }) }}</summary>
            <ol class="ch-timeline">
              <li v-for="(e, i) in [...r.events].reverse()" :key="i"><small>{{ fmtTime(e.at) }}</small> {{ eventLabel(e.kind) }}<template v-if="e.detail && e.detail !== 'user'"> · {{ e.detail }}</template></li>
            </ol>
          </details>
        </article>
      </div>
      <p v-if="!rows.length" class="ch-empty">{{ $t('所有平台都正常') }}</p>
    </div>

    <!-- T06 夜间休眠 -->
    <div class="ch-card" data-test="ch-quiet">
      <h3><i class="ri-moon-line"></i>{{ $t('夜间休眠') }}<small v-if="b.quietNow" class="ch-chip">{{ $t('休眠中') }}</small></h3>
      <div class="ch-row">
        <label class="ch-check"><input v-model="quiet.enabled" type="checkbox" :disabled="SCENARIOS[current].forceQuiet" />{{ $t('这段时间不做自动读取（手动操作不受限）') }}</label>
        <input v-model="quiet.start" type="time" class="ch-in tiny" :aria-label="$t('开始')" />
        <span>—</span>
        <input v-model="quiet.end" type="time" class="ch-in tiny" :aria-label="$t('结束')" />
        <button type="button" class="ch-btn sm" @click="saveQuiet">{{ $t('保存') }}</button>
      </div>
      <p v-if="SCENARIOS[current].forceQuiet" class="ch-muted">{{ $t('「严格」方案强制夜间休眠。') }}</p>
    </div>

    <!-- T10 规则修改与人工处理记录 -->
    <div class="ch-card" data-test="ch-risk-audit">
      <h3><i class="ri-file-list-3-line"></i>{{ $t('风控记录') }}</h3>
      <ul class="ch-list">
        <li v-for="(a, i) in riskAudit" :key="i">
          <small>{{ fmtTime(a.at) }}</small>
          <span class="ch-chip">{{ a.platform ? accountName(b, a.accountId || a.platform) : $t('全局') }}</span>
          <strong>{{ auditKindLabel(a.kind) }}</strong>
          <span class="grow ellipsis ch-muted">{{ a.detail }}</span>
        </li>
      </ul>
      <p v-if="!riskAudit.length" class="ch-empty">{{ $t('还没有记录') }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
/** 风控中心（T01 T02 T03 T06 T10）：冷却阶梯与到点探测在主进程闸门里，这里展示状态、套用方案、人工探测 / 解除。 */
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { RiskEventKind, RiskScenario } from '../../../../shared/creatorHub/types';
import { SCENARIOS, SCENARIO_IDS, scenarioOf } from '../../../../shared/creatorHub/risk';
import { inScope, useHub } from '../console/hubContext';
import { auditKindLabel } from '../console/auditLabels';
import { accountName, errorMessage, fmtTime, hub as call, platformAccounts } from '../shared';
import { contextFor, openForUser } from '../pageIo';
import { accArg, checkLoginOnce } from '../accountRunner';

const hub = useHub();
const b = computed(() => hub.boot.value!);
const current = computed<RiskScenario>(() => scenarioOf(b.value.settings.scenario));
const onlyRisk = ref(false);
const busy = ref('');
const now = ref(Date.now());

function scenarioLabel(id: RiskScenario): string {
  return ({ manual: i18nT('只人工恢复'), light: i18nT('轻度'), steady: i18nT('稳妥'), strict: i18nT('严格') } as Record<RiskScenario, string>)[id];
}
function scenarioHint(id: RiskScenario): string {
  return ({
    manual: i18nT('出现验证就一直停，直到你确认处理好后点「我已处理好，解除」。适合不想让工作台自动恢复的账号。'),
    light: i18nT('冷却短、监控可到每小时一次。适合内容量大、平台很少弹验证的账号。'),
    steady: i18nT('默认方案：冷却 30 分钟 → 2 → 6 → 24 小时，监控最快 3 小时一次。'),
    strict: i18nT('冷却更长、频率更低，强制夜间休眠。适合刚被限制过的账号。'),
  } as Record<RiskScenario, string>)[id];
}
function ladderText(mins: number[]): string {
  return mins.map((m) => (m < 60 ? i18nT('{n} 分钟', { n: m }) : i18nT('{n} 小时', { n: Math.round(m / 60) }))).join(' → ');
}
function eventLabel(k: RiskEventKind): string {
  return ({
    challenge: i18nT('出现验证 / 限频，进入冷却'), probe: i18nT('到点探测'), probe_ok: i18nT('探测正常，已恢复'),
    manual_probe: i18nT('你发起了探测'), manual_clear: i18nT('你解除了风控'), scenario: i18nT('切换了场景方案'),
  } as Record<RiskEventKind, string>)[k] || k;
}
function countdown(until: number): string {
  const s = Math.round((until - now.value) / 1000);
  if (s <= 0) return i18nT('已到点，下次读取先探测');
  if (s < 3600) return i18nT('还要 {n} 分钟', { n: Math.ceil(s / 60) });
  return i18nT('还要 {h} 小时 {m} 分', { h: Math.floor(s / 3600), m: Math.round((s % 3600) / 60) });
}

/** 风控按账号：每个账号一张卡（默认账号的 id = 平台 id；同平台后加的账号各一张，冷却互不影响） */
const rows = computed(() => b.value.platforms
  .filter((p) => inScope(hub.platform.value, p.id))
  .flatMap((p) => platformAccounts(b.value, p.id).map((a) => ({ id: a.id || p.id, platform: p.id })))
  .map(({ id, platform }) => {
    const r = b.value.risk[id];
    const level = r?.level || 0;
    const ladder = SCENARIOS[current.value].ladderMin;
    // 受阻任务：这次风控开始以后，这个账号被闸门拦下（记成「已跳过」）或仍在等的任务
    const blocked = !level ? 0 : b.value.tasks.filter((t) => (t.accountId || t.platform) === id && (t.state === 'waiting' || (t.state === 'skipped' && (t.finishedAt || t.createdAt) >= (r?.since || 0)))).length;
    return {
      id,
      platform: platform as CreatorPlatformId,
      level,
      cls: level ? (r?.needsManual ? 'manual' : 'cooling') : 'ok',
      label: !level ? i18nT('正常') : r?.needsManual ? i18nT('等你解除') : i18nT('冷却中（第 {n} 级）', { n: level }),
      reason: r?.reason || '',
      since: r?.since,
      cooldownUntil: r?.cooldownUntil,
      progress: !level ? '—' : r?.needsManual ? i18nT('需要你处理后解除') : ladder.length ? i18nT('第 {a} / {b} 级', { a: level, b: ladder.length }) : '—',
      blocked: blocked ? i18nT('{n} 个任务被拦下', { n: blocked }) : '—',
      events: r?.events || [],
    };
  })
  .filter((r) => !onlyRisk.value || r.level > 0)
  .sort((x, y) => y.level - x.level));

const riskAudit = computed(() => b.value.audit.filter((a) => a.kind.startsWith('risk.') && inScope(hub.platform.value, a.platform)).slice(0, 80));

async function applyScenario(id: RiskScenario): Promise<void> {
  if (id === current.value) return;
  if (!(await hub.confirm(i18nT('切换到「{p0}」方案？低于新方案最小间隔的监控会自动调慢。', { p0: scenarioLabel(id) })))) return;
  try {
    await call('settings.save', { scenario: id });
    await hub.reload();
    hub.toast('success', i18nT('已切换到「{p0}」', { p0: scenarioLabel(id) }));
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

/** id：账号 id（默认账号 = 平台 id） */
const platformOfRow = (id: string) => b.value.platforms.find((x) => x.id === (b.value.accounts[id]?.platform || id));

async function openPlatform(id: string): Promise<void> {
  const p = platformOfRow(id);
  if (!p) return;
  // 在这个账号自己的标签（浏览器档案）里打开
  try { await openForUser(p.browser, p.id, p.urls.login, p.browser === 'external' ? undefined : contextFor(id)); } catch (e) { hub.toast('error', errorMessage(e)); }
}

/** 人工探测：把冷却截到现在，再读一次登录页（这一次就是探测；正常即恢复，仍异常继续冷却） */
async function probe(id: string): Promise<void> {
  const p = platformOfRow(id);
  if (!p) return;
  busy.value = id;
  const acc = accArg(p.id, id);
  try {
    await call('risk.probe', { platform: p.id, ...acc });
    const r = await hub.runTask({ type: 'login.check', title: i18nT('风控探测：{p0}', { p0: accountName(b.value, id) }), platform: p.id, ...acc, estimateSec: 20, page: 'risk' }, async (t) => {
      t.stage(i18nT('读取页面'));
      return checkLoginOnce(p, acc);
    });
    hub.toast(r.risk ? 'warn' : 'success', r.risk ? i18nT('{p0} 仍有验证 / 限频提示，继续冷却', { p0: accountName(b.value, id) }) : i18nT('{p0} 探测正常，已恢复', { p0: accountName(b.value, id) }));
  } catch (e) {
    hub.toast('error', errorMessage(e));
  } finally {
    busy.value = '';
    await hub.reload();
  }
}

async function clear(id: string): Promise<void> {
  const p = platformOfRow(id);
  if (!p) return;
  if (!(await hub.confirm(i18nT('确认你已经在 {p0} 上处理好验证 / 限制？解除后下一次读取立即恢复。', { p0: accountName(b.value, id) })))) return;
  try {
    await call('risk.clear', { platform: p.id, ...accArg(p.id, id) });
    await hub.reload();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

const quiet = reactive({ enabled: false, start: '23:00', end: '07:00' });
watch(() => b.value.settings.quietHours, (q) => { Object.assign(quiet, { enabled: !!q?.enabled, start: q?.start || '23:00', end: q?.end || '07:00' }); }, { immediate: true });
async function saveQuiet(): Promise<void> {
  try {
    await call('settings.save', { quietHours: { ...quiet } });
    await hub.reload();
    hub.toast('success', i18nT('已保存'));
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

let tick: ReturnType<typeof setInterval> | null = null;
onMounted(() => { tick = setInterval(() => { now.value = Date.now(); }, 15_000); });
onBeforeUnmount(() => { if (tick) clearInterval(tick); });
</script>

<style scoped>
.ch-check.small { margin-inline-start: auto; font-size: 12px; font-weight: 400; color: var(--color-text-secondary); }
.ch-in.tiny { width: 110px; }
.ch-grid.wide { grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); }
.ch-scn { border: 1px solid var(--color-border); border-radius: var(--radius-5); padding: 12px; background: var(--color-bg-card); text-align: start; font: inherit; color: inherit; cursor: pointer; display: grid; gap: 6px; }
.ch-scn.on { border-color: var(--color-brand); box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-brand) 25%, transparent); }
.ch-scn header { display: flex; justify-content: space-between; align-items: center; }
.ch-scn header i { color: var(--color-brand); }
.ch-scn p { margin: 0; font-size: 12.5px; color: var(--color-text-secondary); }
.ch-scn ul { margin: 0; padding-inline-start: 18px; font-size: 12px; }
.ch-riskcard { border: 1px solid var(--color-border); border-radius: var(--radius-5); padding: 10px 12px; display: grid; gap: 8px; background: var(--color-bg-card); }
.ch-riskcard.cooling { border-color: color-mix(in srgb, var(--color-warning) 55%, var(--color-border)); }
.ch-riskcard.manual { border-color: color-mix(in srgb, var(--color-danger) 55%, var(--color-border)); }
.ch-riskcard header { display: flex; justify-content: space-between; align-items: center; }
.ch-riskcard dl { margin: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 6px 12px; }
.ch-riskcard dt { font-size: 11px; color: var(--color-text-secondary); }
.ch-riskcard dd { margin: 0; font-size: 12.5px; word-break: break-word; }
.ch-riskcard footer { display: flex; flex-wrap: wrap; gap: 6px; }
.ch-timeline { margin: 6px 0 0; padding-inline-start: 18px; font-size: 12px; display: grid; gap: 3px; }
</style>
