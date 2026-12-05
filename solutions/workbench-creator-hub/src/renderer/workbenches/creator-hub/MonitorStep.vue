<template>
  <div class="ch-section" data-test="ch-monitor">
    <p class="ch-note">
      <i class="ri-radar-line"></i>
      <span>{{ $t('低频查看你指定的关键词搜索页或公开主页，只记录页面上正常可见的内容。同一条 {a} 分钟内最多手动查一次，自动检查最短 6 小时一次，全部监控每小时合计不超过 {b} 次；页面出现验证或访问频繁提示会立刻停下并暂停该平台的监控，等你处理后手动恢复。', { a: boot.limits.monitorManualGapMin, b: boot.limits.monitorHourlyCap }) }}</span>
    </p>

    <div class="ch-form inline">
      <label class="ch-field">
        <span>{{ $t('平台') }}</span>
        <select v-model="form.platform" class="ch-in" data-test="ch-mon-platform">
          <option v-for="p in supported" :key="p.id" :value="p.id">{{ platformName(p.id) }}</option>
        </select>
      </label>
      <label class="ch-field">
        <span>{{ $t('类型') }}</span>
        <select v-model="form.kind" class="ch-in" data-test="ch-mon-kind">
          <option value="keyword">{{ $t('关键词') }}</option>
          <option value="profile">{{ $t('公开主页') }}</option>
        </select>
      </label>
      <label class="ch-field grow">
        <span>{{ form.kind === 'keyword' ? $t('关键词') : $t('主页地址') }}</span>
        <input v-model="form.query" class="ch-in" :placeholder="form.kind === 'keyword' ? $t('例如：露营装备') : $t('粘贴该平台的公开主页链接')" data-test="ch-mon-query" />
      </label>
      <label class="ch-field">
        <span>{{ $t('检查频率') }}</span>
        <select v-model.number="form.intervalHours" class="ch-in" data-test="ch-mon-interval">
          <option :value="0">{{ $t('只手动') }}</option>
          <option :value="6">{{ $t('每 6 小时') }}</option>
          <option :value="12">{{ $t('每 12 小时') }}</option>
          <option :value="24">{{ $t('每天一次') }}</option>
        </select>
      </label>
      <button type="button" class="ch-btn pri" :disabled="!form.query.trim()" data-test="ch-mon-add" @click="add"><i class="ri-add-line"></i>{{ $t('添加监控') }}</button>
    </div>
    <p class="ch-muted">{{ $t('自动检查只在本工作台打开时进行（一次只查一条）。已添加 {n} / {m} 条。', { n: boot.monitors.length, m: boot.limits.maxMonitors }) }}</p>
    <p v-if="message" class="ch-msg" :class="{ bad: messageBad }" role="status">{{ message }}</p>

    <ul class="ch-monitors">
      <li v-for="m in boot.monitors" :key="m.id" :class="{ paused: !!m.pausedReason }" :data-monitor="m.id">
        <header>
          <span class="ch-mark sm" :style="{ background: colorOf(m.platform) }">{{ markOf(m.platform) }}</span>
          <strong class="ellipsis" :title="m.query">{{ m.kind === 'keyword' ? $t('关键词：{q}', { q: m.query }) : $t('主页：{q}', { q: m.query }) }}</strong>
          <em class="ch-chip">{{ intervalLabel(m.intervalHours) }}</em>
          <small>{{ $t('上次：{t}', { t: fmtTime(m.lastRunAt) }) }}</small>
          <span class="grow"></span>
          <button type="button" class="ch-btn sm pri" :disabled="!!running || !!m.pausedReason" :data-test="`ch-mon-run-${m.id}`" @click="run(m.id)">
            <i :class="running === m.id ? 'ri-loader-4-line spin' : 'ri-play-line'"></i>{{ $t('立即查看') }}
          </button>
          <button v-if="m.pausedReason" type="button" class="ch-btn sm" @click="resume(m.id)">{{ $t('恢复') }}</button>
          <button type="button" class="ch-btn sm ghost" :disabled="running === m.id" @click="remove(m.id)">{{ $t('删除') }}</button>
        </header>
        <p v-if="m.pausedReason" class="ch-msg bad">{{ $t('已暂停：{p0}', { p0: m.pausedReason }) }}</p>
        <template v-if="latest(m)">
          <p class="ch-muted">{{ $t('最近一次：{t} · 认出 {n} 条，新出现 {k} 条', { t: fmtTime(latest(m)!.at), n: latest(m)!.count, k: latest(m)!.newCount }) }}</p>
          <ol class="ch-items">
            <li v-for="it in latest(m)!.items.slice(0, 12)" :key="it.key">
              <em v-if="it.isNew" class="ch-chip new">{{ $t('新') }}</em>
              <span class="ellipsis">{{ it.title }}</span>
              <small v-if="it.author">· {{ it.author }}</small>
              <small v-if="it.metric">· {{ it.metric }}</small>
              <button v-if="it.url" type="button" class="ch-btn xs ghost" @click="openItem(m.platform, it.url)">{{ $t('打开') }}</button>
            </li>
          </ol>
        </template>
      </li>
    </ul>
    <p v-if="!boot.monitors.length" class="ch-empty">{{ $t('还没有监控。') }}</p>
  </div>
</template>

<script setup lang="ts">
/**
 * 第 5 步 · 关键词 / 主页监控：频率闸门在主进程（monitor.begin 不放行就不读），出错 / 平台要求验证即暂停。
 * 自动检查由外层工作台视图驱动（打开期间每 5 分钟问一次「哪些到点了」，一次只跑一条），与这里的「立即查看」共用 monitorRunner。
 */
import { computed, reactive, ref, watch } from 'vue';
import { t as i18nT } from '../../i18n';
import type { CreatorPlatformId } from '../../../shared/creatorHub/platforms';
import type { CreatorHubBoot, MonitorInterval, MonitorRun, MonitorTarget } from '../../../shared/creatorHub/types';
import { errorMessage, fmtTime, hub, serverNotice, platformName, type StepCtl } from './shared';
import { contextFor, openForUser } from './pageIo';
import { monitorRunning as running, runMonitor } from './monitorRunner';

const props = defineProps<{ boot: CreatorHubBoot; ctl: StepCtl }>();
const emit = defineEmits<{ (e: 'changed'): void }>();

const supported = computed(() => props.boot.platforms.filter((p) => p.monitor.keyword || p.monitor.profile));
const form = reactive<{ platform: CreatorPlatformId | ''; kind: 'keyword' | 'profile'; query: string; intervalHours: MonitorInterval }>({
  platform: '', kind: 'keyword', query: '', intervalHours: 0,
});
watch(supported, (list) => { if (!list.some((p) => p.id === form.platform)) form.platform = list[0]?.id || ''; }, { immediate: true });
const message = ref('');
const messageBad = ref(false);
function say(text: string, bad = false): void { message.value = text; messageBad.value = bad; }

const defOf = (id: string) => props.boot.platforms.find((p) => p.id === id);
const colorOf = (id: string) => defOf(id)?.color || '#64748b';
const markOf = (id: string) => defOf(id)?.mark || '?';
const latest = (m: MonitorTarget): MonitorRun | null => m.runs[m.runs.length - 1] || null;

function intervalLabel(h: number): string {
  if (h === 6) return i18nT('每 6 小时');
  if (h === 12) return i18nT('每 12 小时');
  if (h === 24) return i18nT('每天一次');
  return i18nT('只手动');
}

async function add(): Promise<void> {
  try {
    await hub('monitor.save', { ...form, query: form.query.trim() });
    form.query = '';
    emit('changed');
    say(i18nT('已添加。点「立即查看」读一次，之后按频率在工作台打开时自动检查。'));
  } catch (e) {
    say(errorMessage(e), true);
  }
}

async function remove(id: string): Promise<void> {
  try { await hub('monitor.remove', { id }); emit('changed'); } catch (e) { say(errorMessage(e), true); }
}

async function resume(id: string): Promise<void> {
  try { await hub('monitor.resume', { id }); emit('changed'); say(i18nT('已恢复')); } catch (e) { say(errorMessage(e), true); }
}

async function run(id: string): Promise<void> {
  const r = await runMonitor(props.boot, id, 'manual', props.ctl);
  if (r.ran) emit('changed');
  say(r.ok ? serverNotice(r.message, i18nT('已完成')) : serverNotice(r.message, i18nT('操作失败，请稍后重试')), !r.ok);
}

async function openItem(platform: CreatorPlatformId, url: string): Promise<void> {
  const def = defOf(platform);
  // 别人的公开内容只在「监控」专用标签里打开，不进本平台的读作品标签（免得被当成本账号页面）
  try { await openForUser(def?.monitorBrowser || 'embedded', platform, url, contextFor(platform, 'watch')); } catch (e) { say(errorMessage(e), true); }
}

</script>
