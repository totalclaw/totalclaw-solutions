<template>
  <div class="ch-section" data-test="ch-works">
    <p v-if="!platforms.length" class="ch-empty">{{ $t('还没有已登录的平台：先在第 1 步登录并检测登录态。') }}</p>
    <template v-else>
      <div class="ch-row">
        <div class="ch-seg wrap">
          <button v-for="p in platforms" :key="p.id" type="button" :class="{ on: current === p.id }" :data-test="`ch-works-pick-${p.id}`" @click="current = p.id">
            {{ platformName(p.id) }}<small v-if="boot.works[p.id]">· {{ boot.works[p.id].items.length }}</small>
          </button>
        </div>
      </div>
      <div v-if="def" class="ch-row">
        <button type="button" class="ch-btn pri" :disabled="busy" data-test="ch-works-read" @click="read(true)">
          <i :class="busy ? 'ri-loader-4-line spin' : 'ri-file-list-3-line'"></i>{{ $t('读取本账号作品') }}
        </button>
        <button type="button" class="ch-btn" :disabled="busy" @click="read(false)"><i class="ri-focus-3-line"></i>{{ $t('读取当前页面') }}</button>
        <span class="ch-muted">{{ $t('打开平台后台的作品列表，读页面上能看到的标题与数字；同一页面 {n} 秒内只读一次。', { n: boot.limits.readGapSec }) }}</span>
      </div>
      <p v-if="def?.worksOnProfile" class="ch-note warn">
        <i class="ri-information-line"></i>
        <span>{{ boot.accounts[def.id]?.profileUrl
          ? $t('{p0} 的作品从你在第 1 步填写的本人主页读取：{p1}', { p0: platformName(def.id), p1: boot.accounts[def.id]?.profileUrl || '' })
          : $t('{p0} 的作品在你本人主页上：请先在第 1 步填写你自己的主页链接', { p0: platformName(def.id) }) }}</span>
      </p>
      <p v-else-if="def?.browser === 'external'" class="ch-note warn">
        <i class="ri-information-line"></i>
        <span>{{ $t('{p0} 在外部 Chrome 里读取：如果打开的不是 Studio 的「内容」页，请在 Chrome 里切到「内容」后点「读取当前页面」。', { p0: platformName(def.id) }) }}</span>
      </p>
      <p v-if="message" class="ch-msg" :class="{ bad: messageBad }" role="status">{{ message }}</p>

      <div v-if="works" class="ch-tiles">
        <div class="ch-tile"><small>{{ $t('作品') }}</small><strong>{{ works.items.length }}</strong></div>
        <div class="ch-tile"><small>{{ $t('播放') }}</small><strong>{{ fmtNum(total('plays')) }}</strong></div>
        <div class="ch-tile"><small>{{ $t('点赞') }}</small><strong>{{ fmtNum(total('likes')) }}</strong></div>
        <div class="ch-tile"><small>{{ $t('评论') }}</small><strong>{{ fmtNum(total('comments')) }}</strong></div>
        <div class="ch-tile"><small>{{ $t('读取时间') }}</small><strong class="sm">{{ fmtTime(works.fetchedAt) }}</strong></div>
      </div>
      <p v-if="works && (works.dropped || unverifiedCount)" class="ch-muted">
        {{ $t('核对：{p0} 条标题在页面上找不到已丢弃，{p1} 个数字在页面原文里找不到、标为「未核实」不计入合计。', { p0: works.dropped, p1: unverifiedCount }) }}
      </p>

      <div v-if="works?.items.length" class="ch-table-wrap">
        <table class="ch-table" data-test="ch-works-table">
          <thead>
            <tr>
              <th>{{ $t('作品') }}</th><th>{{ $t('发布时间') }}</th><th>{{ $t('播放') }}</th><th>{{ $t('点赞') }}</th>
              <th>{{ $t('评论') }}</th><th>{{ $t('分享') }}</th><th>{{ $t('收藏') }}</th><th>{{ $t('操作') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="w in works.items" :key="w.id" :data-work="w.id">
              <td class="title">{{ w.title }}</td>
              <td>{{ w.publishedAt || '—' }}</td>
              <td v-for="k in metricKeys" :key="k">
                <span v-if="w.unverified.includes(k)" class="ch-chip warn" :title="$t('页面原文里找不到这个数字，没有采用')">{{ $t('未核实') }}</span>
                <template v-else>{{ fmtNum(w.metrics[k]) }}</template>
              </td>
              <td class="ops">
                <button v-if="w.url" type="button" class="ch-btn xs ghost" @click="openWork(w.url)">{{ $t('打开') }}</button>
                <button
                  v-if="w.url && def?.download === 'direct'"
                  type="button"
                  class="ch-btn xs"
                  :disabled="!!downloading"
                  :data-test="`ch-dl-${w.id}`"
                  @click="download(w.id, w.url)"
                >
                  <i :class="downloading === w.id ? 'ri-loader-4-line spin' : 'ri-download-2-line'"></i>{{ $t('下载') }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else-if="works" class="ch-empty">{{ $t('页面上没有认出作品。确认右侧打开的是你的作品列表后，点「读取当前页面」。') }}</p>

      <section v-if="trend.length" class="ch-sub">
        <h4>{{ $t('每日数据（本机记录，每天保留最后一次读取）') }}</h4>
        <table class="ch-table compact">
          <thead><tr><th>{{ $t('日期') }}</th><th>{{ $t('作品') }}</th><th>{{ $t('播放') }}</th><th>{{ $t('点赞') }}</th><th>{{ $t('评论') }}</th></tr></thead>
          <tbody>
            <tr v-for="s in trend" :key="s.date"><td>{{ s.date }}</td><td>{{ s.count }}</td><td>{{ fmtNum(s.plays) }}</td><td>{{ fmtNum(s.likes) }}</td><td>{{ fmtNum(s.comments) }}</td></tr>
          </tbody>
        </table>
      </section>

      <section class="ch-sub">
        <h4>{{ $t('全部平台概览') }}</h4>
        <table class="ch-table compact" data-test="ch-works-overview">
          <thead><tr><th>{{ $t('平台') }}</th><th>{{ $t('作品') }}</th><th>{{ $t('播放') }}</th><th>{{ $t('点赞') }}</th><th>{{ $t('评论') }}</th><th>{{ $t('读取时间') }}</th></tr></thead>
          <tbody>
            <tr v-for="row in overview" :key="row.id">
              <td>{{ platformName(row.id) }}</td>
              <template v-if="row.works">
                <td>{{ row.works.items.length }}</td><td>{{ fmtNum(sumOf(row.works, 'plays')) }}</td><td>{{ fmtNum(sumOf(row.works, 'likes')) }}</td>
                <td>{{ fmtNum(sumOf(row.works, 'comments')) }}</td><td>{{ fmtTime(row.works.fetchedAt) }}</td>
              </template>
              <td v-else colspan="5" class="ch-muted">{{ $t('还没读取') }}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <div class="ch-row">
        <button type="button" class="ch-btn sm" @click="exportCsv"><i class="ri-file-excel-2-line"></i>{{ $t('导出作品数据（CSV）') }}</button>
        <button type="button" class="ch-btn sm ghost" @click="openDir"><i class="ri-folder-open-line"></i>{{ $t('打开保存位置') }}</button>
        <button type="button" class="ch-btn sm ghost" @click="pickDir"><i class="ri-folder-settings-line"></i>{{ $t('更改保存位置') }}</button>
        <span class="ch-muted ellipsis" :title="boot.downloadDir">{{ boot.downloadDir }}</span>
      </div>
      <p class="ch-muted">{{ $t('下载只针对上面「本账号作品」列表里的作品，用你自己的登录会话保存原视频；播放器是分段 / 加密流的平台不保存，请用平台后台自带的下载功能。不提供下载他人作品。') }}</p>
    </template>
  </div>
</template>

<script setup lang="ts">
/**
 * 第 2 步 · 作品与数据：读本账号作品列表（创作者后台 / 本人主页）→ 模型整理 → 数字逐个回原文核对 → 本机记录每日快照。
 * 行内下载只对本账号作品列表里的作品开放。
 */
import { computed, ref, watch } from 'vue';
import { t as i18nT } from '../../i18n';
import type { CreatorPlatformId } from '../../../shared/creatorHub/platforms';
import { METRIC_KEYS, type CreatorHubBoot, type DownloadRecord, type MetricKey, type PlatformWorks } from '../../../shared/creatorHub/types';
import { errorMessage, fmtNum, fmtTime, hub, loggedInPlatforms, platformName, type StepCtl } from './shared';
import { capturePage, contextFor, openForUser } from './pageIo';

const props = defineProps<{ boot: CreatorHubBoot; ctl: StepCtl }>();
const emit = defineEmits<{ (e: 'changed'): void }>();

const platforms = computed(() => loggedInPlatforms(props.boot));
const current = ref<CreatorPlatformId | ''>('');
watch(platforms, (list) => {
  if (!list.some((p) => p.id === current.value)) current.value = list[0]?.id || '';
}, { immediate: true });
const def = computed(() => props.boot.platforms.find((p) => p.id === current.value) || null);
const works = computed<PlatformWorks | null>(() => (current.value ? props.boot.works[current.value] || null : null));
const metricKeys = METRIC_KEYS;
const unverifiedCount = computed(() => (works.value?.items || []).reduce((a, w) => a + w.unverified.length, 0));
const trend = computed(() => props.boot.snapshots.filter((s) => s.platform === current.value).slice(-10).reverse());
const overview = computed(() => props.boot.platforms
  .filter((p) => props.boot.accounts[p.id]?.status === 'logged_in' || props.boot.works[p.id])
  .map((p) => ({ id: p.id, works: props.boot.works[p.id] || null })));

const busy = ref(false);
const downloading = ref('');
const message = ref('');
const messageBad = ref(false);
function say(text: string, bad = false): void { message.value = text; messageBad.value = bad; }

function sumOf(w: PlatformWorks, k: MetricKey): number {
  return w.items.reduce((a, it) => a + (typeof it.metrics[k] === 'number' ? (it.metrics[k] as number) : 0), 0);
}
function total(k: MetricKey): number {
  return works.value ? sumOf(works.value, k) : 0;
}

async function read(navigate: boolean): Promise<void> {
  const p = def.value;
  if (!p || busy.value) return;
  busy.value = true;
  say(i18nT('正在打开并读取 {p0} 的页面…', { p0: platformName(p.id) }));
  try {
    // 频率闸门不放行只是「还不能读」，不算这一步失败：不改步骤状态，只提示要等多久
    let permit: { url: string; browser: 'embedded' | 'external' };
    try {
      permit = await hub('read.begin', { platform: p.id, kind: 'works' });
    } catch (e) {
      say(errorMessage(e), true);
      return;
    }
    props.ctl.start();
    const page = await capturePage({ browser: permit.browser, contextId: contextFor(p.id), ...(navigate ? { url: permit.url } : {}), scrolls: 2 });
    const r = await hub<{ works: PlatformWorks; added: number; unverified: number }>('works.ingest', { platform: p.id, page });
    emit('changed');
    say(i18nT('读到 {p0} 条作品（新增 {p1} 条）', { p0: r.works.items.length, p1: r.added }));
    props.ctl.done(i18nT('{p0}：{p1} 条作品', { p0: platformName(p.id), p1: r.works.items.length }));
  } catch (e) {
    say(errorMessage(e), true);
    props.ctl.fail(e);
  } finally {
    busy.value = false;
  }
}

async function openWork(url: string): Promise<void> {
  const p = def.value;
  if (!p) return;
  try { await openForUser(p.browser, p.id, url); } catch (e) { say(errorMessage(e), true); }
}

async function download(workId: string, url: string): Promise<void> {
  const p = def.value;
  if (!p || downloading.value) return;
  downloading.value = workId;
  say(i18nT('正在打开作品页并保存视频…'));
  try {
    const page = await capturePage({ browser: 'embedded', contextId: contextFor(p.id), url, waitVideo: true, timeoutMs: 20_000 });
    const rec = await hub<DownloadRecord>('download.work', { platform: p.id, workId, page });
    emit('changed');
    if (rec.state === 'done') say(i18nT('已保存到：{p0}', { p0: rec.path || '' }));
    else say(rec.error ? errorMessage(rec.error) : i18nT('没有保存'), true);
  } catch (e) {
    say(errorMessage(e), true);
  } finally {
    downloading.value = '';
  }
}

async function exportCsv(): Promise<void> {
  try {
    const r = await hub<{ path: string }>('works.export', {});
    say(i18nT('已导出：{p0}', { p0: r.path }));
    void (window as any).electronAPI?.solution?.openPath?.(r.path, { reveal: true });
  } catch (e) {
    say(errorMessage(e), true);
  }
}

async function openDir(): Promise<void> {
  try {
    const r = await hub<{ dir: string }>('download.ensureDir');
    await (window as any).electronAPI?.solution?.openPath?.(r.dir);
  } catch (e) {
    say(errorMessage(e), true);
  }
}

async function pickDir(): Promise<void> {
  try {
    const r = await hub<{ dir: string; changed: boolean }>('download.pickDir');
    if (r.changed) emit('changed');
  } catch (e) {
    say(errorMessage(e), true);
  }
}
</script>
