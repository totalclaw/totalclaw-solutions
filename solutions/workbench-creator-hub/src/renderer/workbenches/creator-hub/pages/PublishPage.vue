<template>
  <section class="ch-page" data-test="ch-publish">
    <Teleport defer to="#ch-page-actions">
      <button type="button" class="ch-btn sm" data-test="pub-new-top" @click="newPost"><i class="ri-add-line"></i>{{ $t('新建发布') }}</button>
      <button type="button" class="ch-btn sm ghost" :disabled="loading" @click="load"><i :class="loading ? 'ri-loader-4-line spin' : 'ri-refresh-line'"></i>{{ $t('刷新') }}</button>
    </Teleport>

    <div v-if="summary.review || summary.scheduled" class="ch-kpis">
      <div class="ch-kpi"><small>{{ $t('等你点发布 / 待核对') }}</small><strong>{{ summary.review }}</strong></div>
      <div class="ch-kpi"><small>{{ $t('排期中的平台') }}</small><strong>{{ summary.scheduled }}</strong></div>
      <div v-if="summary.next" class="ch-kpi"><small>{{ $t('下一次') }}</small><strong class="pp-next">{{ fmtTime(summary.next.at) }} · {{ summary.next.title }}</strong></div>
    </div>

    <nav class="ch-tabs" role="tablist">
      <button type="button" role="tab" :class="{ on: tab === 'compose' }" data-tab="compose" @click="tab = 'compose'"><i class="ri-edit-2-line"></i> {{ editing ? $t('编辑发布') : $t('新建发布') }}</button>
      <button type="button" role="tab" :class="{ on: tab === 'records' }" data-tab="records" @click="tab = 'records'"><i class="ri-calendar-schedule-line"></i> {{ $t('排期与记录') }}<small v-if="summary.review" class="pp-badge">{{ summary.review }}</small></button>
    </nav>

    <p v-if="error" class="ch-msg bad" role="alert">{{ error }}</p>

    <template v-if="boot">
    <Composer
      v-show="tab === 'compose'"
      :boot="boot"
      :seed="seed"
      :seed-key="seedKey"
      :notice="notice"
      :yt="yt"
      @saved="onSaved"
      @run="focusRun"
      @records="openRecords"
      @yt="load"
    />
    <Records v-if="tab === 'records'" :boot="boot" :refresh-key="recordsKey" :focus="recordsFocus" @edit="edit" @run="focusRun" @changed="hub.reload()" />
    </template>

    <!-- 国内平台（抖音 / 小红书 / 快手 / 视频号）的发布预览：确认发布由你点 -->
    <div ref="runPanel" class="pp-run">
      <PublishRunPanel :owner-path="ROUTE_PATH" :focus-id="runId" @change="onRunChange" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import PublishRunPanel from '../../../components/PublishRunPanel.vue';
import type { CreatorHubBoot } from '../../../../shared/creatorHub/types';
import type { PubPost, YtChannel } from '../../../../main/services/creatorHub/publish/store';
import { useHub } from '../console/hubContext';
import { errorMessage, fmtTime, hub as call, platformName, ROUTE_PATH } from '../shared';
import Composer from '../publish/Composer.vue';
import Records from '../publish/Records.vue';
import { emptyDraft, fromPost, missingAccounts, type AccountExists, type DraftState, type MediaInfo } from '../publish/model';
import '../publish/jobs';

const hub = useHub();
const tab = ref<'compose' | 'records'>('compose');
const loading = ref(false);
const error = ref('');
const seed = ref<DraftState | null>(null);
const seedKey = ref(0);
const notice = ref('');
const yt = ref<{ channels: YtChannel[]; current?: string }>({ channels: [] });
const runId = ref('');
const recordsKey = ref(0);
const recordsFocus = ref('');
const editing = ref(false);
const runPanel = ref<HTMLElement | null>(null);

const boot = computed<CreatorHubBoot | null>(() => hub.boot.value);
const summary = computed(() => {
  const p = hub.boot.value?.ext?.publish;
  const list = (p?.scheduled || []).slice().sort((a, b) => a.at - b.at);
  return { review: p?.review || 0, scheduled: list.reduce((n, s) => n + s.platforms.length, 0), next: list[0] || null };
});

async function load(): Promise<void> {
  loading.value = true;
  error.value = '';
  try {
    const r = await call<{ yt: { channels: YtChannel[]; current?: string } }>('pub.list', { archived: false });
    yt.value = r.yt || { channels: [] };
    recordsKey.value += 1;
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    loading.value = false;
  }
}

function newPost(): void {
  seed.value = null;
  notice.value = '';
  editing.value = false;
  seedKey.value += 1;
  tab.value = 'compose';
}

async function edit(post: PubPost): Promise<void> {
  try {
    const media = post.content.media.length ? await call<MediaInfo[]>('pub.mediaInfo', { paths: post.content.media }) : [];
    // 已经删除的账号不载回（编辑器里只列现有账号，载回了取消不掉、保存永远被拦），并告诉人去掉了哪些
    const accounts = hub.boot.value?.accounts || {};
    const exists: AccountExists = (platform, id) => accounts[id]?.platform === platform;
    const gone = missingAccounts(post, exists);
    seed.value = fromPost(post, media, exists);
    const notes: string[] = [];
    if (media.some((m) => !m.exists)) notes.push(i18nT('有媒体文件已经不在原来的位置了（红框），请重新选择'));
    if (gone.length) {
      const names = [...new Set(gone.map((g) => platformName(g.platform)))].join(i18nT('、'));
      notes.push(i18nT('这条发布勾选的 {p0} 账号里有 {n} 个已经删除，已从这条发布里去掉；保存前请确认要发到哪些账号', { p0: names, n: gone.length }));
    }
    notice.value = notes.join(i18nT('；'));
    editing.value = true;
    seedKey.value += 1;
    tab.value = 'compose';
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

function openRecords(id: string): void {
  recordsFocus.value = id;
  tab.value = 'records';
}

function onSaved(): void {
  recordsKey.value += 1;
  void hub.reload();
}

function focusRun(id: string): void {
  runId.value = id;
  runPanel.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/** 宿主发布任务的平台结果同步回本区记录（已发布 / 待核对 / 失败） */
async function onRunChange(run: { id: string; platforms: Array<{ id: string; state: string; error?: string }> } | null): Promise<void> {
  if (!run?.id) return;
  try {
    const r = await call<{ count: number }>('pub.syncRun', { runId: run.id, platforms: run.platforms.map((p) => ({ id: p.id, state: p.state, error: p.error })) });
    if (r.count) { recordsKey.value += 1; void hub.reload(); }
  } catch { /* 同步失败下次再同步 */ }
}

/** 跨页带入（N13）：汇总库的本账号作品 / 下载 / 上传、本地文件、文案提取结果 */
async function takeHandoff(): Promise<void> {
  const q = hub.query.value || {};
  if (!q.media && !q.item && !q.transcript && !q.title && !q.caption) return;
  try {
    const r = await call<{ kind: DraftState['kind']; media: MediaInfo[]; title: string; body?: string; cover: string; source: Record<string, string>; notice?: string }>(
      'pub.source',
      { item: q.item, media: q.media, transcript: q.transcript },
    );
    const d = emptyDraft();
    d.kind = r.kind === 'images' || r.kind === 'text' ? r.kind : 'video';
    d.media = r.media || [];
    d.title = String(q.title || r.title || '');
    d.body = String(q.caption || r.body || '');
    d.cover = r.cover || '';
    if (r.source && Object.keys(r.source).length) d.source = r.source;
    seed.value = d;
    notice.value = r.notice || '';
    editing.value = false;
    seedKey.value += 1;
    tab.value = 'compose';
  } catch (e) {
    hub.toast('error', errorMessage(e));
    const d = emptyDraft();
    d.title = String(q.title || '');
    d.body = String(q.caption || '');
    seed.value = d;
    seedKey.value += 1;
  }
}

onMounted(async () => {
  await load();
  await takeHandoff();
});
// 停在本页时又从别处带来了新内容
watch(() => hub.query.value, (q, old) => { if (q !== old) void takeHandoff(); });
</script>

<style scoped>
.pp-next { font-size: 14px; }
.pp-badge { margin-left: 4px; background: var(--color-warning); color: #fff; border-radius: var(--radius-pill); padding: 0 6px; font-size: 11px; }
.pp-run { margin-top: 12px; scroll-margin-top: 80px; }
</style>
