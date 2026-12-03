<template>
  <section class="ch-page" data-test="ch-diagnostics">
    <Teleport defer to="#ch-page-actions">
      <button type="button" class="ch-btn sm" data-test="ch-diag-copy" @click="copySummary"><i class="ri-file-copy-line"></i>{{ $t('复制排查摘要') }}</button>
      <button type="button" class="ch-btn sm pri" data-test="ch-diag-export" @click="exportZip"><i class="ri-file-zip-line"></i>{{ $t('导出诊断包') }}</button>
    </Teleport>

    <!-- 运行指标 -->
    <div class="ch-kpis">
      <div class="ch-kpi"><small>{{ $t('24 小时任务') }}</small><strong>{{ m.total }}</strong><em>{{ $t('成功 {a} · 失败 {b}', { a: m.done, b: m.failed }) }}</em></div>
      <div class="ch-kpi"><small>{{ $t('成功率') }}</small><strong>{{ m.rate }}</strong><em>{{ $t('等待中 {n}', { n: m.waiting }) }}</em></div>
      <div class="ch-kpi"><small>{{ $t('平均耗时') }}</small><strong>{{ m.avg }}</strong><em>{{ $t('最长 {n}', { n: m.max }) }}</em></div>
      <div class="ch-kpi"><small>{{ $t('风控中平台') }}</small><strong>{{ m.risk }}</strong><em>{{ $t('24 小时触发 {n} 次', { n: m.riskEvents }) }}</em></div>
      <div class="ch-kpi"><small>{{ $t('本机数据') }}</small><strong>{{ fmtBytes(stats.total) }}</strong><em>{{ $t('{n} 个文件', { n: stats.count }) }}</em></div>
    </div>

    <div class="ch-cols">
      <div class="ch-card">
        <h3><i class="ri-error-warning-line"></i>{{ $t('失败最多的动作（24 小时）') }}</h3>
        <ul class="ch-list">
          <li v-for="f in m.failByType" :key="f.type"><strong class="grow">{{ f.label }}</strong><span class="ch-chip failed">{{ f.n }}</span></li>
        </ul>
        <p v-if="!m.failByType.length" class="ch-empty">{{ $t('24 小时内没有失败') }}</p>
      </div>
      <div class="ch-card">
        <h3>
          <i class="ri-hard-drive-2-line"></i>{{ $t('本机数据文件') }}
          <span class="grow"></span>
          <button type="button" class="ch-btn sm ghost" @click="openDataDir">{{ $t('打开目录') }}</button>
        </h3>
        <ul class="ch-list compact">
          <li v-for="f in stats.files.slice(0, 12)" :key="f.name"><code class="grow ellipsis">{{ f.name }}</code><small>{{ fmtBytes(f.bytes) }}</small><small>{{ fmtTime(f.mtime) }}</small></li>
        </ul>
      </div>
    </div>

    <!-- 日志 -->
    <div class="ch-card" data-test="ch-diag-log">
      <h3>
        <i class="ri-file-list-2-line"></i>{{ $t('运行日志') }}
        <span class="grow"></span>
        <div class="ch-seg">
          <button v-for="l in LEVELS" :key="l" type="button" :class="{ on: level === l }" :data-level="l" @click="level = l">{{ l }}</button>
        </div>
        <input v-model="q" class="ch-in narrow" :placeholder="$t('搜索')" />
      </h3>
      <div class="ch-log">
        <div v-for="(l, i) in logs" :key="i" :class="['row', l.level.toLowerCase()]">
          <span class="t">{{ fmtTime(l.at) }}</span><span class="lv">{{ l.level }}</span><span class="src">{{ l.source }}</span><span class="msg">{{ l.text }}</span>
        </div>
        <p v-if="!logs.length" class="ch-empty">{{ $t('这个级别下没有日志') }}</p>
      </div>
      <div class="ch-row">
        <label class="ch-field inline"><span>{{ $t('清理多少天前的记录') }}</span><input v-model.number="clearDays" type="number" min="0" max="365" class="ch-in tiny" /></label>
        <button type="button" class="ch-btn sm" @click="clearOld"><i class="ri-delete-bin-6-line"></i>{{ $t('清理') }}</button>
        <span class="ch-muted">{{ $t('清掉旧的操作记录与已结束的任务；进行中 / 等待 / 待核对的任务不动。') }}</span>
      </div>
    </div>

    <p v-if="msg" class="ch-msg" role="status">{{ msg }}</p>
    <p class="ch-muted">{{ $t('诊断包里只有：版本、设置（不含密钥与目录）、各平台登录 / 风控状态、计数、最近失败的原因（地址去掉查询串）。没有作品标题、评论原文、昵称。') }}</p>
  </section>
</template>

<script setup lang="ts">
/** 日志与诊断（Z06 Z07）：运行指标、分级日志（INFO / WARN / ERROR，来自操作记录、任务与通知）、清理、打开目录、脱敏诊断包与排查摘要。 */
import { computed, onMounted, ref } from 'vue';
import { t as i18nT } from '../../../i18n';
import type { AuditEntry, HubTask } from '../../../../shared/creatorHub/types';
import { inScope, useHub } from '../console/hubContext';
import { auditKindLabel } from '../console/auditLabels';
import { errorMessage, fmtTime, hub as call, platformName } from '../shared';
import { copyText } from '../pageIo';

const hub = useHub();
const b = computed(() => hub.boot.value!);
const LEVELS = ['ALL', 'INFO', 'WARN', 'ERROR'] as const;
const level = ref<(typeof LEVELS)[number]>('ALL');
const q = ref('');
const msg = ref('');
const clearDays = ref(30);
const tasks = ref<HubTask[]>([...(b.value.tasks || [])]);
const audit = ref<AuditEntry[]>([...(b.value.audit || [])]);
const stats = ref<{ files: Array<{ name: string; bytes: number; mtime: number }>; total: number; count: number }>({ files: [], total: 0, count: 0 });

const DAY = 24 * 3_600_000;
const m = computed(() => {
  const since = Date.now() - DAY;
  const recent = tasks.value.filter((t) => (t.finishedAt || t.createdAt) >= since);
  const done = recent.filter((t) => t.state === 'done');
  const failed = recent.filter((t) => t.state === 'failed');
  const durs = done.filter((t) => t.startedAt && t.finishedAt).map((t) => (t.finishedAt! - t.startedAt!) / 1000);
  const by = new Map<string, number>();
  for (const t of failed) by.set(t.type, (by.get(t.type) || 0) + 1);
  const fmtS = (s: number) => (s < 60 ? `${Math.round(s)}s` : `${Math.floor(s / 60)}m${String(Math.round(s % 60)).padStart(2, '0')}s`);
  return {
    total: recent.length,
    done: done.length,
    failed: failed.length,
    waiting: tasks.value.filter((t) => t.state === 'waiting').length,
    rate: done.length + failed.length ? `${Math.round((done.length / (done.length + failed.length)) * 100)}%` : '—',
    avg: durs.length ? fmtS(durs.reduce((a, x) => a + x, 0) / durs.length) : '—',
    max: durs.length ? fmtS(Math.max(...durs)) : '—',
    risk: Object.values(b.value.risk).filter((r) => r.level > 0).length,
    riskEvents: Object.values(b.value.risk).reduce((n, r) => n + r.events.filter((e) => e.kind === 'challenge' && e.at >= since).length, 0),
    failByType: [...by.entries()].sort((x, y) => y[1] - x[1]).map(([type, n]) => ({ type, n, label: type })),
  };
});

interface LogLine { at: number; level: 'INFO' | 'WARN' | 'ERROR'; source: string; text: string }
const logs = computed<LogLine[]>(() => {
  const out: LogLine[] = [];
  for (const a of audit.value) {
    if (!inScope(hub.platform.value, a.platform)) continue;
    const warn = /^risk\.(stop)|pause|fail/.test(a.kind);
    out.push({ at: a.at, level: warn ? 'WARN' : 'INFO', source: a.platform ? platformName(a.platform) : '—', text: `${auditKindLabel(a.kind)} · ${a.detail}` });
  }
  for (const t of tasks.value) {
    if (!inScope(hub.platform.value, t.platform)) continue;
    if (t.state === 'failed') out.push({ at: t.finishedAt || t.createdAt, level: 'ERROR', source: t.platform ? platformName(t.platform) : '—', text: `${t.title} · ${t.error || ''}` });
    else if (t.state === 'waiting' || t.state === 'skipped') out.push({ at: t.finishedAt || t.startedAt || t.createdAt, level: 'WARN', source: t.platform ? platformName(t.platform) : '—', text: `${t.title} · ${t.waitReason || ''}` });
  }
  for (const n of b.value.notify.log) {
    for (const r of n.results) if (!r.ok) out.push({ at: n.at, level: 'ERROR', source: i18nT('通知'), text: `${r.channel} · ${r.error || ''} · ${n.title}` });
  }
  const needle = q.value.trim().toLowerCase();
  return out
    .filter((l) => (level.value === 'ALL' || l.level === level.value) && (!needle || l.text.toLowerCase().includes(needle)))
    .sort((x, y) => y.at - x.at)
    .slice(0, 400);
});

function fmtBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

async function load(): Promise<void> {
  try {
    const [t, a, s] = await Promise.all([
      call<{ items: HubTask[] }>('task.list'),
      call<{ items: AuditEntry[] }>('audit.list'),
      call<typeof stats.value>('diag.stats'),
    ]);
    tasks.value = t.items;
    audit.value = a.items;
    stats.value = s;
  } catch (e) {
    msg.value = errorMessage(e);
  }
}

async function copySummary(): Promise<void> {
  try {
    const r = await call<{ summary: string }>('diag.summary');
    const ok = await copyText(r.summary);
    hub.toast(ok ? 'success' : 'warn', ok ? i18nT('排查摘要已复制（Markdown）') : i18nT('复制失败'));
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
async function exportZip(): Promise<void> {
  try {
    const r = await call<{ file: string }>('diag.export');
    if (r.file) {
      msg.value = i18nT('诊断包已保存：{p0}', { p0: r.file });
      await call('file.reveal', { path: r.file }).catch(() => {});
    }
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
async function openDataDir(): Promise<void> {
  try {
    const r = await call<{ dataDir: string }>('diag.paths');
    await call('file.open', { path: r.dataDir });
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
async function clearOld(): Promise<void> {
  if (!(await hub.confirm(i18nT('清理 {n} 天前的操作记录与已结束的任务？', { n: clearDays.value }), { danger: true }))) return;
  try {
    const r = await call<{ audit: number; tasks: number }>('diag.clear', { days: clearDays.value });
    msg.value = i18nT('已清理：操作记录 {a} 条，任务 {b} 条', { a: r.audit, b: r.tasks });
    await load();
    await hub.reload();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

onMounted(load);
</script>

<style scoped>
.ch-in.narrow { width: 140px; }
.ch-in.tiny { width: 80px; }
.ch-field.inline { display: inline-flex; align-items: center; gap: 8px; }
.ch-log { max-height: 420px; overflow: auto; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11.5px; border: 1px solid var(--color-border); border-radius: var(--radius-4); padding: 6px 8px; background: var(--color-bg-card); }
.ch-log .row { display: grid; grid-template-columns: 120px 48px 90px 1fr; gap: 8px; padding: 2px 0; border-bottom: 1px dashed var(--color-border); }
.ch-log .row .msg { word-break: break-word; }
.ch-log .row.warn .lv { color: var(--color-warning); }
.ch-log .row.error .lv { color: var(--color-danger); }
.ch-list.compact li { padding: 3px 0; }
</style>
