<template>
  <div class="ch-wb" data-test="creator-hub">
    <header class="workbench-header">
      <div class="heading">
        <PageBackButton />
        <span class="heading-icon"><i class="ri-apps-2-line"></i></span>
        <div>
          <p class="eyebrow">{{ $t('行业工作台') }}</p>
          <h1>{{ $t('多平台内容运营工作台') }}</h1>
          <p class="subtitle">{{ $t('抖音、小红书、快手、视频号、B 站、TikTok、YouTube 等 11 个平台的账号、作品数据、评论回复、多平台发布与低频监控放在一个工作台：你本人登录、你本人发布，数据只存在这台电脑上。') }}</p>
        </div>
      </div>
      <div class="header-actions">
        <button type="button" class="ch-btn" :disabled="loading" @click="load"><i :class="loading ? 'ri-loader-4-line spin' : 'ri-refresh-line'"></i>{{ $t('刷新') }}</button>
      </div>
    </header>

    <section class="ch-rules" :aria-label="$t('使用边界')">
      <span><i class="ri-user-follow-line"></i>{{ $t('只用你本人登录的账号') }}</span>
      <span><i class="ri-hand-coin-line"></i>{{ $t('评论与发布由你确认、由你点发出') }}</span>
      <span><i class="ri-timer-line"></i>{{ $t('低频查看，遇到验证 / 限频立即停') }}</span>
      <span><i class="ri-download-cloud-2-line"></i>{{ $t('只下载本账号作品') }}</span>
      <span><i class="ri-hard-drive-2-line"></i>{{ $t('数据只存本机，不上传') }}</span>
    </section>

    <p v-if="loadError" class="ch-msg bad" role="alert">{{ loadError }}</p>

    <StickyProgress :title="$t('多平台内容运营')" :metas="metas" :runtime="steps.runtime" :current-key="steps.currentKey.value" @jump="(k: string) => (steps.currentKey.value = k)" />

    <template v-if="boot">
      <StepCard
        v-for="(m, i) in metas"
        :key="m.key"
        :step-key="m.key"
        :index="i"
        :title="m.title"
        :hint="m.hint"
        :runtime="steps.runtime[m.key]"
        :is-current="steps.currentKey.value === m.key"
      >
        <AccountsStep v-if="m.key === 'accounts'" :boot="boot" :ctl="ctl.accounts" @changed="load" />
        <WorksStep v-else-if="m.key === 'works'" :boot="boot" :ctl="ctl.works" @changed="load" />
        <CommentsStep v-else-if="m.key === 'comments'" :boot="boot" :ctl="ctl.comments" @changed="load" />
        <PublishStep v-else-if="m.key === 'publish'" :boot="boot" :ctl="ctl.publish" @changed="load" />
        <MonitorStep v-else-if="m.key === 'monitor'" :boot="boot" :ctl="ctl.monitor" @changed="load" />
      </StepCard>

      <section class="ch-audit">
        <button type="button" class="ch-btn sm ghost" @click="showAudit = !showAudit">
          <i class="ri-history-line"></i>{{ showAudit ? $t('收起操作记录') : $t('操作记录（{n}）', { n: boot.audit.length }) }}
        </button>
        <ul v-if="showAudit" class="ch-list">
          <li v-for="(a, i) in boot.audit.slice(0, 60)" :key="i">
            <small>{{ fmtTime(a.at) }}</small>
            <strong>{{ auditLabel(a.kind) }}</strong>
            <span v-if="a.platform" class="ch-chip">{{ platformName(a.platform) }}</span>
            <span class="ellipsis">{{ a.detail }}</span>
          </li>
        </ul>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
/**
 * 多平台内容运营工作台（方案 workbench-creator-hub）。
 *
 * 五步：① 账号矩阵 ② 作品与数据 ③ 评论回复 ④ 多平台发布 ⑤ 关键词 / 主页监控。
 * 每步独立状态（待执行 / 进行中 / 完成 / 失败，失败原因写在那一步上），进度条吸顶（docs/solution-workbench-ux-guidelines.md）。
 * 这不是严格先后的流水线：登录过的平台随时可以去任一步，进度条可以点选跳转。
 *
 * 功能设计参考了开源项目 CreatorHub（github.com/3441293738/creatorhub，源码公开但限制商用的自定义协议），
 * 只参考功能划分，代码全部自写；并刻意不做它的代理池、指纹伪装、签名逆向、自动评论 / 点赞 / 私信、去水印下载他人作品。
 */
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { t as i18nT } from '../i18n';
import PageBackButton from '../components/PageBackButton.vue';
import StickyProgress from '../workbenches/service-settlement/StickyProgress.vue';
import StepCard from '../workbenches/service-settlement/StepCard.vue';
import { useSteps, type StepMeta } from '../workbenches/service-settlement/shared';
import type { CreatorHubBoot } from '../../shared/creatorHub/types';
import AccountsStep from '../workbenches/creator-hub/AccountsStep.vue';
import WorksStep from '../workbenches/creator-hub/WorksStep.vue';
import CommentsStep from '../workbenches/creator-hub/CommentsStep.vue';
import PublishStep from '../workbenches/creator-hub/PublishStep.vue';
import MonitorStep from '../workbenches/creator-hub/MonitorStep.vue';
import { errorMessage, fmtTime, hub, platformName, type StepCtl } from '../workbenches/creator-hub/shared';
import { runMonitor } from '../workbenches/creator-hub/monitorRunner';

type StepKey = 'accounts' | 'works' | 'comments' | 'publish' | 'monitor';

const metas: StepMeta[] = [
  { key: 'accounts', title: i18nT('账号矩阵'), hint: i18nT('在浏览器里登录你自己的各平台账号，按页面检测登录态') },
  { key: 'works', title: i18nT('作品与数据'), hint: i18nT('读本账号作品列表与数据，数字逐个回页面原文核对；可保存本账号作品') },
  { key: 'comments', title: i18nT('评论回复'), hint: i18nT('读本账号作品的评论 → AI 起草 → 你逐条确认后亲自发出') },
  { key: 'publish', title: i18nT('多平台发布'), hint: i18nT('一条视频准备到多个平台，最后的「发布」由你在平台上点') },
  { key: 'monitor', title: i18nT('关键词 / 主页监控'), hint: i18nT('低频查看指定关键词与公开主页，记录新出现的内容；遇到验证即停') },
];
const steps = useSteps(metas);
const KIND: Record<StepKey, { kind: 'scan' | 'llm' | 'publish'; estimateSec: number }> = {
  accounts: { kind: 'scan', estimateSec: 20 },
  works: { kind: 'llm', estimateSec: 90 },
  comments: { kind: 'llm', estimateSec: 90 },
  publish: { kind: 'publish', estimateSec: 300 },
  monitor: { kind: 'llm', estimateSec: 90 },
};

/** 每步的状态控制：不自动跳到下一步（这是一个可以随时切换的工作台，不是一次性流水线） */
function ctlFor(key: StepKey): StepCtl {
  return {
    start: () => steps.set(key, { state: 'running', error: undefined, startedAt: Date.now(), progressAt: Date.now(), finishedAt: undefined, ...KIND[key] }),
    done: (summary?: string) => steps.set(key, { state: 'done', error: undefined, finishedAt: Date.now(), ...(summary ? { summary } : {}) }),
    fail: (e: unknown) => steps.set(key, { state: 'failed', error: errorMessage(e), finishedAt: Date.now() }),
    idle: () => steps.set(key, { state: 'todo', error: undefined, finishedAt: undefined }),
  };
}
const ctl: Record<StepKey, StepCtl> = {
  accounts: ctlFor('accounts'),
  works: ctlFor('works'),
  comments: ctlFor('comments'),
  publish: ctlFor('publish'),
  monitor: ctlFor('monitor'),
};

const boot = ref<CreatorHubBoot | null>(null);
const loading = ref(false);
const loadError = ref('');
const showAudit = ref(false);
let firstLoad = true;

/** 按已有数据给每步一个结果摘要（不动正在跑 / 失败的步骤） */
function syncSteps(b: CreatorHubBoot): void {
  const set = (key: StepKey, ok: boolean, summary: string) => {
    const r = steps.runtime[key];
    if (r.state === 'running' || r.state === 'failed') return;
    if (ok) steps.set(key, { state: 'done', summary });
    else if (r.state === 'done') steps.set(key, { state: 'todo', summary: undefined });
  };
  const logged = b.platforms.filter((p) => b.accounts[p.id]?.status === 'logged_in').length;
  set('accounts', logged > 0, i18nT('已登录 {n} 个平台', { n: logged }));
  const wp = Object.values(b.works);
  set('works', wp.length > 0, i18nT('已读取 {n} 个平台、{m} 条作品', { n: wp.length, m: wp.reduce((a, w) => a + w.items.length, 0) }));
  const pending = b.comments.filter((c) => c.status === 'new' || c.status === 'drafted' || c.status === 'approved').length;
  const sent = b.comments.filter((c) => c.status === 'sent').length;
  set('comments', b.comments.length > 0, i18nT('待处理 {n} 条 · 已发出 {m} 条', { n: pending, m: sent }));
  set('publish', b.publishes.length > 0, i18nT('发布记录 {n} 条', { n: b.publishes.length }));
  const ran = b.monitors.filter((m) => m.runs.length > 0).length;
  set('monitor', ran > 0, i18nT('{n} 条监控，{m} 条已有记录', { n: b.monitors.length, m: ran }));
  if (firstLoad) {
    firstLoad = false;
    steps.currentKey.value = logged > 0 ? (wp.length ? 'comments' : 'works') : 'accounts';
  }
}

async function load(): Promise<void> {
  loading.value = true;
  try {
    const b = await hub<CreatorHubBoot>('boot');
    boot.value = b;
    loadError.value = '';
    syncSteps(b);
  } catch (e) {
    loadError.value = i18nT('加载失败：{p0}', { p0: errorMessage(e) });
  } finally {
    loading.value = false;
  }
}

function auditLabel(kind: string): string {
  const map: Record<string, string> = {
    'login.check': i18nT('检测登录态'),
    'login.confirm': i18nT('确认登录态'),
    'works.read': i18nT('读取作品'),
    'works.export': i18nT('导出作品数据'),
    'comments.read': i18nT('读取评论'),
    'comments.draft': i18nT('AI 起草回复'),
    'comment.approved': i18nT('确认回复'),
    'comment.sent': i18nT('回复已发出'),
    'comment.skipped': i18nT('跳过评论'),
    'monitor.save': i18nT('保存监控'),
    'monitor.remove': i18nT('删除监控'),
    'monitor.run': i18nT('监控查看'),
    'monitor.pause': i18nT('监控暂停'),
    'monitor.resume': i18nT('监控恢复'),
    'publish.start': i18nT('准备发布'),
    'publish.update': i18nT('发布进度'),
    'risk.stop': i18nT('遇到平台验证，已停止'),
    download: i18nT('下载作品'),
  };
  return map[kind] || kind;
}

/** 工作台打开期间的低频自动检查：每 5 分钟问一次哪些监控到点了，一次只跑一条；关掉工作台就停 */
let timer: ReturnType<typeof setInterval> | null = null;
let firstTick: ReturnType<typeof setTimeout> | null = null;
let alive = true;
async function tick(): Promise<void> {
  if (!alive || !boot.value) return;
  try {
    const due = await hub<string[]>('monitor.due');
    if (!due[0] || !alive) return;
    const r = await runMonitor(boot.value, due[0], 'schedule', ctl.monitor);
    if (r.ran) await load();
  } catch { /* 自动检查出错不打扰，「立即查看」时会看到原因 */ }
}

onMounted(() => {
  void load();
  timer = setInterval(() => { void tick(); }, 5 * 60_000);
  firstTick = setTimeout(() => { void tick(); }, 20_000);
});
onBeforeUnmount(() => {
  alive = false;
  if (timer) clearInterval(timer);
  if (firstTick) clearTimeout(firstTick);
});
</script>

<style>
/* 外层 .page-wrap 是 overflow:hidden：路由页自己给滚动区；sticky 进度条以本容器为滚动上下文。
   子组件（各步骤）共用这里的 .ch-* 样式，所以不加 scoped，统一挂在 .ch-wb 下。 */
.ch-wb { display: grid; gap: 14px; padding: 18px 22px 40px; max-width: 1440px; margin: 0 auto; width: 100%; box-sizing: border-box; flex: 1; min-height: 0; overflow-y: auto; align-content: start; }
.ch-wb .workbench-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.ch-wb .heading { display: flex; gap: 14px; align-items: flex-start; }
.ch-wb .heading-icon { width: 48px; height: 48px; border-radius: var(--radius-6); display: inline-flex; align-items: center; justify-content: center; background: color-mix(in srgb, var(--color-brand) 14%, transparent); color: var(--color-brand); font-size: var(--font-size-2xl); flex: 0 0 auto; }
.ch-wb .eyebrow { margin: 0; font-size: var(--font-size-xs); font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: var(--color-text-secondary); }
.ch-wb h1 { margin: 2px 0 4px; font-size: 22px; }
.ch-wb .subtitle { margin: 0; color: var(--color-text-secondary); font-size: var(--font-size-md); line-height: 1.6; max-width: 920px; }
.ch-wb .header-actions { display: flex; gap: 8px; align-items: center; }

.ch-rules { display: flex; flex-wrap: wrap; gap: 8px; }
.ch-rules span { display: inline-flex; align-items: center; gap: 6px; padding: 5px 10px; border-radius: var(--radius-pill); border: 1px solid var(--color-border); background: var(--color-bg-card); font-size: 12.5px; color: var(--color-text-secondary); }
.ch-rules i { color: var(--color-brand); }

.ch-section { display: grid; gap: 12px; }
.ch-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.ch-muted { color: var(--color-text-secondary); font-size: 12.5px; line-height: 1.6; }
.ch-empty { color: var(--color-text-secondary); font-size: 13px; padding: 10px 0; margin: 0; }
.ch-note { display: flex; gap: 8px; align-items: flex-start; margin: 0; padding: 9px 12px; border-radius: var(--radius-4); background: color-mix(in srgb, var(--color-brand) 7%, transparent); font-size: 12.5px; line-height: 1.6; }
.ch-note i { color: var(--color-brand); font-size: 16px; margin-top: 1px; }
.ch-note.warn { background: color-mix(in srgb, var(--color-warning) 10%, transparent); }
.ch-note.warn i { color: var(--color-warning); }
.ch-msg { margin: 0; padding: 8px 12px; border-radius: var(--radius-4); font-size: 12.5px; line-height: 1.6; background: color-mix(in srgb, var(--color-success) 10%, transparent); color: var(--color-text-primary); white-space: pre-wrap; }
.ch-msg.bad { background: color-mix(in srgb, var(--color-danger) 10%, transparent); color: var(--color-danger); }
.ch-h4, .ch-sub h4 { margin: 4px 0 0; font-size: 13.5px; }
.ch-sub { display: grid; gap: 8px; }
/* 通用小工具类也挂在 .ch-wb 下：本样式不 scoped，裸 .ellipsis / .grow 会漏到整个 App */
.ch-wb .ellipsis { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.ch-wb .grow { flex: 1; min-width: 0; }

.ch-btn { display: inline-flex; align-items: center; gap: 6px; padding: 6px 14px; border-radius: var(--radius-4); border: 1px solid var(--color-border); background: var(--color-bg-card); color: var(--color-text-primary); font: inherit; font-size: 13px; cursor: pointer; white-space: nowrap; }
.ch-btn:hover:not(:disabled) { border-color: var(--color-brand); color: var(--color-brand); }
.ch-btn.pri { background: var(--color-brand); border-color: var(--color-brand); color: var(--color-text-on-primary, #fff); }
.ch-btn.pri:hover:not(:disabled) { color: var(--color-text-on-primary, #fff); filter: brightness(1.05); }
.ch-btn.ghost { background: transparent; }
.ch-btn.sm { padding: 4px 10px; font-size: 12.5px; }
.ch-btn.xs { padding: 2px 8px; font-size: 12px; }
.ch-btn:disabled { opacity: .5; cursor: default; }

.ch-seg { display: inline-flex; gap: 2px; padding: 3px; border-radius: var(--radius-4); background: var(--color-bg-hover); }
.ch-seg.wrap { flex-wrap: wrap; }
.ch-seg button { border: 0; background: transparent; padding: 4px 12px; border-radius: var(--radius-3, 6px); font: inherit; font-size: 12.5px; cursor: pointer; color: var(--color-text-secondary); }
.ch-seg button.on { background: var(--color-bg-card); color: var(--color-text-primary); font-weight: 700; box-shadow: var(--shadow-card); }
.ch-seg small { margin-inline-start: 4px; color: var(--color-text-secondary); }

.ch-chip { display: inline-flex; align-items: center; font-style: normal; font-size: 11.5px; padding: 1px 8px; border-radius: var(--radius-pill); background: var(--color-bg-hover); color: var(--color-text-secondary); white-space: nowrap; }
.ch-chip.logged_in, .ch-chip.sent, .ch-chip.submitted, .ch-chip.handback { background: color-mix(in srgb, var(--color-success) 16%, transparent); color: var(--color-success); }
.ch-chip.logged_out, .ch-chip.failed { background: color-mix(in srgb, var(--color-danger) 14%, transparent); color: var(--color-danger); }
.ch-chip.warn, .ch-chip.approved { background: color-mix(in srgb, var(--color-warning) 16%, transparent); color: var(--color-warning); }
.ch-chip.drafted, .ch-chip.new { background: color-mix(in srgb, var(--color-brand) 14%, transparent); color: var(--color-brand); }

.ch-mark { display: inline-flex; align-items: center; justify-content: center; min-width: 30px; height: 30px; padding: 0 4px; border-radius: 8px; color: #fff; font-weight: 800; font-size: 12px; flex: 0 0 auto; }
.ch-mark.sm { min-width: 24px; height: 24px; font-size: 11px; border-radius: 6px; }

.ch-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr)); gap: 10px; }
.ch-pcard { border: 1px solid var(--color-border); border-radius: var(--radius-5); padding: 12px; display: grid; gap: 8px; background: var(--color-bg-card); }
.ch-pcard.is-logged_in { border-color: color-mix(in srgb, var(--color-success) 50%, var(--color-border)); }
.ch-pcard header { display: flex; align-items: center; gap: 8px; }
.ch-pcard header strong { flex: 1; }
.ch-pnote { margin: 0; font-size: 12px; color: var(--color-text-secondary); line-height: 1.5; }
.ch-pnote.ch-perr { color: var(--color-danger); }
.ch-caps { list-style: none; margin: 0; padding: 0; display: grid; gap: 3px; font-size: 12px; color: var(--color-text-secondary); }
.ch-caps i { margin-inline-end: 5px; color: var(--color-brand); }
.ch-pcard footer { display: flex; flex-wrap: wrap; gap: 6px; }

.ch-tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 130px), 1fr)); gap: 8px; }
.ch-tile { border: 1px solid var(--color-border); border-radius: var(--radius-4); padding: 8px 12px; display: grid; gap: 2px; background: var(--color-bg-card); }
.ch-tile small { color: var(--color-text-secondary); font-size: 12px; }
.ch-tile strong { font-size: 18px; font-variant-numeric: tabular-nums; }
.ch-tile strong.sm { font-size: 13px; }

.ch-table-wrap { overflow-x: auto; }
.ch-table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
.ch-table th, .ch-table td { border-bottom: 1px solid var(--color-border); padding: 6px 8px; text-align: start; vertical-align: top; font-variant-numeric: tabular-nums; }
.ch-table th { color: var(--color-text-secondary); font-weight: 600; white-space: nowrap; }
.ch-table td.title { max-width: 360px; line-height: 1.5; }
.ch-table td.ops { white-space: nowrap; display: flex; gap: 4px; }
.ch-table.compact td, .ch-table.compact th { padding: 4px 8px; }

.ch-form { display: grid; gap: 10px; }
.ch-form.inline { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 8px; }
.ch-field { display: grid; gap: 4px; font-size: 12.5px; }
.ch-field > span { color: var(--color-text-secondary); }
.ch-in { border: 1px solid var(--color-border); border-radius: var(--radius-4); padding: 6px 10px; font: inherit; font-size: 13px; background: var(--color-bg-card); color: inherit; box-sizing: border-box; width: 100%; }
textarea.ch-in { resize: vertical; line-height: 1.5; }
.ch-check { display: flex; align-items: center; gap: 8px; font-size: 13px; }
.ch-drop { display: flex; align-items: center; gap: 10px; border: 1px dashed var(--color-border); border-radius: var(--radius-4); padding: 10px 12px; }
.ch-drop.over { border-color: var(--color-brand); background: color-mix(in srgb, var(--color-brand) 6%, transparent); }
.ch-drop strong { flex: 1; font-size: 13px; font-weight: 500; }

.ch-pubgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr)); gap: 8px; }
.ch-pubopt { display: flex; align-items: center; gap: 8px; border: 1px solid var(--color-border); border-radius: var(--radius-4); padding: 8px 10px; cursor: pointer; background: var(--color-bg-card); }
.ch-pubopt.on { border-color: var(--color-brand); box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-brand) 14%, transparent); }
.ch-pubopt span.grow { display: grid; gap: 2px; }
.ch-pubopt small { color: var(--color-text-secondary); font-size: 11.5px; line-height: 1.4; }
.ch-captions { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); gap: 8px; }

.ch-runs, .ch-list, .ch-comments, .ch-monitors, .ch-items { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.ch-runs li { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; border: 1px solid var(--color-border); border-radius: var(--radius-4); padding: 8px 10px; font-size: 12.5px; }
.ch-runs li small { flex-basis: 100%; color: var(--color-text-secondary); line-height: 1.5; }
.ch-steps-inline { display: inline-flex; flex-wrap: wrap; gap: 4px; }
.ch-steps-inline em { font-style: normal; font-size: 11.5px; padding: 1px 6px; border-radius: 4px; background: var(--color-bg-hover); color: var(--color-text-secondary); }
.ch-steps-inline em.done { color: var(--color-success); }
.ch-steps-inline em.running { color: var(--color-brand); }
.ch-steps-inline em.failed { color: var(--color-danger); }
.ch-steps-inline em.handback { color: var(--color-warning); font-weight: 700; }
.ch-list li { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 12.5px; padding: 6px 0; border-bottom: 1px solid var(--color-border); }

.ch-comments li { border: 1px solid var(--color-border); border-radius: var(--radius-4); padding: 10px 12px; display: grid; gap: 6px; background: var(--color-bg-card); }
.ch-comments li.is-approved { border-color: color-mix(in srgb, var(--color-warning) 55%, var(--color-border)); }
.ch-comments li.is-sent, .ch-comments li.is-skipped { opacity: .75; }
.ch-chead { display: flex; align-items: center; gap: 8px; font-size: 12.5px; }
.ch-chead small { color: var(--color-text-secondary); }
.ch-chead .ch-chip { margin-inline-start: auto; }
.ch-ctext { margin: 0; font-size: 13.5px; line-height: 1.6; white-space: pre-wrap; }

.ch-monitors > li { border: 1px solid var(--color-border); border-radius: var(--radius-4); padding: 10px 12px; display: grid; gap: 6px; background: var(--color-bg-card); }
.ch-monitors > li.paused { border-color: color-mix(in srgb, var(--color-danger) 45%, var(--color-border)); }
.ch-monitors header { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 12.5px; }
.ch-monitors header small { color: var(--color-text-secondary); }
.ch-items { gap: 4px; }
.ch-items li { display: flex; align-items: center; gap: 6px; font-size: 12.5px; }
.ch-items li small { color: var(--color-text-secondary); white-space: nowrap; }

.ch-audit { display: grid; gap: 8px; }
.ch-wb .spin { animation: ch-spin 1s linear infinite; }
@keyframes ch-spin { to { transform: rotate(360deg); } }
</style>
