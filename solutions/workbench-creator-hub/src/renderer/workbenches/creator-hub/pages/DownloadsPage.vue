<template>
  <section class="ch-page" data-test="ch-downloads">
    <Teleport defer to="#ch-page-actions">
      <button type="button" class="ch-btn sm ghost" :disabled="historyLoading" @click="loadAll"><i :class="historyLoading ? 'ri-loader-4-line spin' : 'ri-refresh-line'"></i>{{ $t('刷新') }}</button>
    </Teleport>

    <nav class="ch-tabs" :aria-label="$t('链接下载')">
      <button type="button" :class="{ on: tab === 'save' }" data-tab="save" @click="tab = 'save'"><i class="ri-link"></i> {{ $t('保存作品') }}</button>
      <button type="button" :class="{ on: tab === 'history' }" data-tab="history" @click="tab = 'history'">
        <i class="ri-history-line"></i> {{ $t('下载历史') }}<small v-if="rows.length">{{ rows.length }}</small>
      </button>
    </nav>

    <!-- 保存作品 -->
    <div v-show="tab === 'save'" class="chd-save">
      <div class="ch-note" data-test="dl-rules">
        <p>{{ $t('只保存你本人的作品：打开作品页后核对作者栏是你的昵称 / 本人主页，或作品在「本账号作品」列表里；别人的作品一律不保存。') }}</p>
        <p>{{ $t('存下来的就是作品页上正在播放 / 显示的文件，不去水印、不调用平台接口。清晰度以播放器当前的为准：要换清晰度或翻完图集，在内置浏览器里操作好后点「按当前页面保存」。') }}</p>
      </div>

      <div class="ch-row chd-caps" data-test="dl-platforms">
        <span class="ch-muted">{{ $t('可保存的平台：') }}</span>
        <span
          v-for="p in caps"
          :key="p.id"
          class="ch-chip"
          :class="!p.supported ? 'muted' : p.identity ? 'logged_in' : 'warn'"
          :title="!p.supported ? p.reason || '' : p.identity ? $t('已有本人身份信息，可以核对') : $t('还没有本人昵称 / 主页：先到「账号」读一次本人主页，或在「本账号作品」读一次作品列表')"
          :data-platform="p.id"
        >
          <i :class="!p.supported ? 'ri-forbid-line' : p.identity ? 'ri-checkbox-circle-line' : 'ri-error-warning-line'"></i>{{ platformName(p.id) }}
        </span>
      </div>

      <div class="chd-steps">
        <StickyProgress :title="$t('保存你本人的作品')" :metas="metas" :runtime="runtime" :current-key="currentKey" @jump="jump" />

        <StepCard step-key="dl-parse" :index="0" :title="metas[0].title" :hint="metas[0].hint" :runtime="runtime['dl-parse']" :is-current="currentKey === 'dl-parse'">
          <div class="ch-form">
            <textarea
              v-model="text"
              class="ch-in chd-text"
              rows="3"
              :maxlength="4000"
              :placeholder="$t('粘贴作品链接，或整段分享文案（例如「复制此链接，打开抖音搜索…」）')"
              data-test="dl-text"
            ></textarea>
            <div class="ch-row">
              <button type="button" class="ch-btn pri" :disabled="!text.trim() || running" data-test="dl-quick" @click="quickSave"><i class="ri-download-2-line"></i>{{ $t('打开并保存') }}</button>
              <button type="button" class="ch-btn" :disabled="!text.trim() || running" data-test="dl-parse-btn" @click="parse"><i class="ri-search-eye-line"></i>{{ $t('只识别链接') }}</button>
              <span class="grow"></span>
              <select v-model="curPlatform" class="ch-in chd-pf" :aria-label="$t('平台')" data-test="dl-current-platform">
                <option v-for="p in supportedCaps" :key="p.id" :value="p.id">{{ platformName(p.id) }}</option>
              </select>
              <button type="button" class="ch-btn" :disabled="!curPlatform || running" :title="$t('读内置浏览器里这个平台当前停着的作品页并保存（先在页面上切好清晰度 / 翻完图集）')" data-test="dl-current" @click="saveCurrent">
                <i class="ri-focus-3-line"></i>{{ $t('按当前页面保存') }}
              </button>
            </div>
          </div>
          <div v-if="parsed" class="chd-parsed" data-test="dl-parsed">
            <p class="ch-row">
              <span v-if="parsed.platform" class="ch-chip">{{ platformName(parsed.platform) }}</span>
              <span v-if="parsed.kind" class="ch-chip">{{ workKindLabel(parsed.kind) }}</span>
              <code class="ellipsis grow" :title="parsed.url">{{ parsed.url || parsed.original }}</code>
            </p>
            <p v-if="parsed.reason" class="ch-msg" :class="{ bad: !parsed.supported }">{{ parsed.reason }}</p>
            <p v-if="parsed.others" class="ch-muted">{{ $t('文字里还有 {n} 个链接，一次只保存第一条作品', { n: parsed.others }) }}</p>
            <p v-if="parsed.existing" class="ch-note warn">
              {{ $t('这条作品之前已经保存过。') }}
              <button type="button" class="ch-btn xs" @click="tab = 'history'">{{ $t('去下载历史看看') }}</button>
            </p>
          </div>
        </StepCard>

        <StepCard
          step-key="dl-check"
          :index="1"
          :title="metas[1].title"
          :hint="metas[1].hint"
          :runtime="runtime['dl-check']"
          :is-current="currentKey === 'dl-check'"
          :retry="parsed?.supported ? () => runCheck(false) : undefined"
          :cancel="cancelActive"
          :retry-label="$t('重新打开并核对')"
        >
          <div v-if="checkResult" class="chd-check" data-test="dl-check-result">
            <p class="chd-title">{{ checkResult.title }}</p>
            <p class="ch-row">
              <span class="ch-chip">{{ platformName(checkResult.platform) }}</span>
              <span class="ch-chip logged_in"><i class="ri-shield-user-line"></i>{{ proofLabel(checkResult.proof) }}</span>
              <span class="ch-chip">{{ checkResult.kind === 'images' ? $t('图集 {n} 张', { n: checkResult.images }) : checkResult.images ? $t('轮播：视频 {v} 个、图片 {i} 张', { v: checkResult.videos, i: checkResult.images }) : $t('视频') }}</span>
            </p>
            <p class="ch-muted ellipsis" :title="checkResult.url">{{ checkResult.url }}</p>
            <ul v-if="checkResult.notes.length" class="ch-list chd-notes">
              <li v-for="(n, i) in checkResult.notes" :key="i"><i class="ri-information-line"></i>{{ n }}</li>
            </ul>
            <p v-if="checkResult.existing" class="ch-note warn">{{ $t('这条作品之前已经保存过；再点保存会补齐缺的文件，已在本机的不重复下载。') }}</p>
            <p class="ch-muted">{{ $t('作品页已在内置浏览器里打开。要换清晰度或翻完轮播，在页面上操作后点「按当前页面保存」。') }}</p>
            <div class="ch-row">
              <button type="button" class="ch-btn pri" :disabled="running" data-test="dl-save" @click="runSave()"><i class="ri-save-3-line"></i>{{ $t('保存到本机') }}</button>
            </div>
          </div>
          <p v-else class="ch-muted">{{ $t('识别出链接后，会在你本人登录的内置浏览器里打开作品页，核对是你本人的作品，再看页面上有没有能直接保存的视频 / 图片。') }}</p>
        </StepCard>

        <StepCard
          step-key="dl-save"
          :index="2"
          :title="metas[2].title"
          :hint="metas[2].hint"
          :runtime="runtime['dl-save']"
          :is-current="currentKey === 'dl-save'"
          :retry="captured ? () => runSave(lastRecord ? { retryOf: lastRecord.id } : {}) : undefined"
          :cancel="cancelActive"
          :retry-label="$t('接着下')"
        >
          <div v-if="runtime['dl-save'].state === 'running'" class="chd-progress" data-test="dl-progress">
            <p>{{ progressText }}</p>
            <div class="chd-bar"><span :style="{ width: `${Math.round(progressFrac * 100)}%` }"></span></div>
            <button type="button" class="ch-btn sm ghost" @click="cancelActive"><i class="ri-stop-circle-line"></i>{{ $t('停止') }}</button>
          </div>
          <div v-if="lastRecord" class="chd-result" data-test="dl-result">
            <p class="ch-row">
              <span class="ch-chip" :class="stateClass(lastRecord.state)">{{ stateLabel(lastRecord.state) }}</span>
              <strong class="grow ellipsis">{{ lastRecord.title }}</strong>
              <small class="ch-muted">{{ fmtBytes(lastRecord.bytes) }}</small>
            </p>
            <ul class="ch-list chd-files">
              <li v-for="f in lastRecord.files" :key="f.index">
                <i :class="f.done ? 'ri-checkbox-circle-fill chd-ok' : 'ri-close-circle-line chd-bad'"></i>
                <span class="ellipsis grow" :title="f.path">{{ f.path ? baseName(f.path) : `#${f.index}` }}</span>
                <small v-if="f.error" class="chd-bad ellipsis" :title="errorMessage(f.error)">{{ errorMessage(f.error) }}</small>
                <small v-else class="ch-muted">{{ fmtBytes(f.bytes) }}</small>
                <button v-if="f.done" type="button" class="ch-btn xs ghost" :title="$t('在文件夹中显示')" @click="revealPath(f.path)"><i class="ri-folder-open-line"></i></button>
              </li>
            </ul>
            <ul v-if="lastRecord.notes?.length" class="ch-list chd-notes">
              <li v-for="(n, i) in lastRecord.notes" :key="i"><i class="ri-information-line"></i>{{ n }}</li>
            </ul>
            <p v-if="lastRecord.cover && lastRecord.kind === 'video'" class="ch-muted">{{ $t('封面：{p0}', { p0: baseName(lastRecord.cover) }) }}</p>
            <div class="ch-row">
              <button type="button" class="ch-btn sm" @click="hub.go('library')"><i class="ri-gallery-view-2"></i>{{ $t('去汇总库看看') }}</button>
              <button type="button" class="ch-btn sm ghost" @click="resetFlow"><i class="ri-add-line"></i>{{ $t('再存一条') }}</button>
            </div>
          </div>
          <p v-else-if="runtime['dl-save'].state !== 'running'" class="ch-muted">{{ $t('按页面顺序保存到下载目录：视频一个文件；图集 / 轮播按顺序编号放在同一个文件夹里。中途断了可以接着下。') }}</p>
        </StepCard>
      </div>
    </div>

    <!-- 下载历史 -->
    <div v-show="tab === 'history'" class="chd-history" data-test="dl-history">
      <div class="ch-row ch-toolbar">
        <input v-model="q" class="ch-in search" :placeholder="$t('搜索标题、链接、平台')" />
        <select v-model="stateFilter" class="ch-in narrow" :aria-label="$t('状态')">
          <option value="">{{ $t('全部状态') }}</option>
          <option value="done">{{ $t('已完成') }}</option>
          <option value="partial">{{ $t('没下完') }}</option>
          <option value="failed">{{ $t('失败') }}</option>
          <option value="running">{{ $t('进行中') }}</option>
          <option value="missing">{{ $t('文件已不在') }}</option>
        </select>
        <span class="ch-muted">{{ $t('共 {n} 条', { n: filteredRows.length }) }}</span>
        <span class="grow"></span>
        <label class="ch-check" :title="$t('勾上后删除记录时，把这条保存在下载目录里的文件也一起删掉（不可恢复）')">
          <input v-model="alsoDeleteFiles" type="checkbox" data-test="dl-delete-files" />{{ $t('同时删除本机文件') }}
        </label>
        <button type="button" class="ch-btn sm ghost chd-danger" :disabled="!selected.length" data-test="dl-batch-delete" @click="removeRows(selected)">
          <i class="ri-delete-bin-6-line"></i>{{ $t('删除所选（{n}）', { n: selected.length }) }}
        </button>
        <button type="button" class="ch-btn sm" :disabled="!filteredRows.length" data-test="dl-export" @click="exportRows">
          <i class="ri-file-excel-2-line"></i>{{ selected.length ? $t('导出所选（{n}）', { n: selected.length }) : $t('导出 Excel') }}
        </button>
      </div>
      <p v-if="downloadDir" class="ch-muted chd-dir">{{ $t('保存位置：{p0}', { p0: downloadDir }) }}</p>
      <p v-if="historyError" class="ch-msg bad" role="alert">{{ historyError }}</p>
      <p v-if="!historyLoading && !filteredRows.length" class="ch-empty">{{ rows.length ? $t('没有符合条件的记录') : $t('还没有下载记录') }}</p>

      <div v-if="filteredRows.length" class="ch-table-wrap">
        <table class="ch-table compact" data-test="dl-history-table">
          <thead>
            <tr>
              <th><input type="checkbox" :checked="allSelected" :aria-label="$t('全选')" @change="toggleAll" /></th>
              <th>{{ $t('时间') }}</th><th>{{ $t('平台') }}</th><th class="wide">{{ $t('标题') }}</th><th>{{ $t('类型') }}</th><th>{{ $t('来源') }}</th>
              <th>{{ $t('状态') }}</th><th>{{ $t('文件') }}</th><th class="wide">{{ $t('说明') }}</th><th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(r, i) in filteredRows" :key="r.id" :data-id="r.id" :class="{ 'chd-focus': i === previewIdx }">
              <td><input v-model="selected" type="checkbox" :value="r.id" /></td>
              <td>{{ fmtTime(r.at) }}</td>
              <td>{{ platformName(r.platform) }}</td>
              <td class="title">
                <a v-if="r.files.length" href="#" @click.prevent="previewIdx = i">{{ r.title }}</a>
                <span v-else>{{ r.title }}</span>
              </td>
              <td>{{ r.kind === 'images' ? $t('图集') : $t('视频') }}</td>
              <td>{{ r.source === 'link' ? $t('链接下载') : $t('本账号作品') }}</td>
              <td><span class="ch-chip" :class="stateClass(r.state)">{{ stateLabel(r.state) }}</span></td>
              <td>
                {{ r.files.length }}<small class="ch-muted"> · {{ fmtBytes(r.bytes) }}</small>
                <small v-if="r.missing" class="chd-bad" :title="$t('记录里有、但本机已经找不到的文件')"> · {{ $t('缺 {n}', { n: r.missing }) }}</small>
              </td>
              <td class="ellipsis" :title="[r.error ? errorMessage(r.error) : '', ...(r.notes || [])].filter(Boolean).join('\n')">{{ r.error ? errorMessage(r.error) : (r.notes || [])[0] || '' }}</td>
              <td class="ops">
                <button v-if="r.files.length" type="button" class="ch-btn xs" @click="previewIdx = i">{{ $t('预览') }}</button>
                <button v-if="r.files.length" type="button" class="ch-btn xs ghost" :title="$t('在文件夹中显示')" @click="revealPath(r.files[0])"><i class="ri-folder-open-line"></i></button>
                <button v-if="r.retryable" type="button" class="ch-btn xs" :disabled="running" data-test="dl-retry" @click="retryRow(r)">{{ $t('重试') }}</button>
                <button type="button" class="ch-btn xs ghost chd-danger" :title="$t('删除记录')" @click="removeRows([r.id])"><i class="ri-delete-bin-6-line"></i></button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <MediaPreview v-if="previewRow && previewItem" :item="previewItem" :index="previewIdx" :total="filteredRows.length" @close="previewIdx = -1" @prev="movePreview(-1)" @next="movePreview(1)">
      <template #info>
        <dl class="chd-dl">
          <dt>{{ $t('平台') }}</dt><dd>{{ platformName(previewRow.platform) }}</dd>
          <dt>{{ $t('状态') }}</dt><dd>{{ stateLabel(previewRow.state) }}</dd>
          <dt>{{ $t('保存时间') }}</dt><dd>{{ fmtTime(previewRow.at) }}</dd>
          <dt>{{ $t('大小') }}</dt><dd>{{ fmtBytes(previewRow.bytes) }}</dd>
          <template v-if="previewRow.url"><dt>{{ $t('作品页') }}</dt><dd class="chd-path">{{ previewRow.url }}</dd></template>
          <dt>{{ $t('本机文件') }}</dt><dd class="chd-path" :title="previewRow.files.join('\n')">{{ previewRow.files.length > 1 ? $t('{n} 个文件', { n: previewRow.files.length }) : previewRow.files[0] }}</dd>
        </dl>
      </template>
      <template #actions>
        <button type="button" class="ch-btn sm pri" @click="handoff('publish', previewRow)"><i class="ri-send-plane-line"></i>{{ $t('带去群发') }}</button>
        <button type="button" class="ch-btn sm" @click="handoff('transcripts', previewRow)"><i class="ri-file-text-line"></i>{{ $t('提文案') }}</button>
        <button type="button" class="ch-btn sm" @click="handoff('remix', previewRow)"><i class="ri-scissors-cut-line"></i>{{ $t('去二创') }}</button>
        <button type="button" class="ch-btn sm ghost" @click="revealPath(previewRow.files[0])"><i class="ri-folder-open-line"></i>{{ $t('在文件夹中显示') }}</button>
      </template>
    </MediaPreview>
  </section>
</template>

<script setup lang="ts">
/**
 * 链接下载（K01–K04、K07、K11–K13）：粘贴你本人作品的链接 / 分享文案 → 在你本人登录的内置浏览器里打开作品页并核对 →
 * 把页面上正在播放 / 显示的视频、图集按顺序存到本机（断点续传、记录实际保存位置、视频旁边放一份封面）。
 * 下载历史：预览、在文件夹中显示、重试（接着下）、删除记录（可选连文件一起删）、批量删除、导出 Excel。
 *
 * 读平台页面全部包在 hub.runTask 里（进任务队列、可在队列里停止）；页面上只运行只读脚本，不点、不填、不读 Cookie。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { PageCapture } from '../../../../shared/creatorHub/types';
import type { DlPermit, DlRow, LinkDlRecord, LinkDlState, ParsedShare } from '../../../../main/services/creatorHub/library/dto';
import { inScope, TaskCancelled, useHub, type PageId } from '../console/hubContext';
import { errorMessage, fmtTime, hub as call, platformName } from '../shared';
import StickyProgress from '../../service-settlement/StickyProgress.vue';
import StepCard from '../../service-settlement/StepCard.vue';
import { scrollToStep, useSteps, type StepMeta } from '../../service-settlement/shared';
import { captureWork, type WorkExtraRaw } from '../library/workCapture';
import { isTypingTarget } from '../library/filter';
import { baseName, fmtBytes, isVideoFile } from '../library/media';
import MediaPreview from '../library/MediaPreview.vue';

interface CheckResult {
  platform: CreatorPlatformId;
  url: string;
  title: string;
  proof: 'works' | 'profile' | 'nickname';
  kind: 'video' | 'images';
  videos: number;
  images: number;
  notes: string[];
  existing: string;
}
interface PlatformCap {
  id: CreatorPlatformId;
  supported: boolean;
  reason?: string;
  identity: boolean;
}
interface Captured {
  platform: CreatorPlatformId;
  contextId: string;
  page: PageCapture;
  extra: WorkExtraRaw;
  at: number;
}

/** 页面上的文件地址可能带时效：核对后放了这么久再保存，就先按当前页面重新读一次 */
const STALE_MS = 3 * 60 * 1000;

const hub = useHub();
const tab = ref<'save' | 'history'>('save');

// ── 步骤 ──
const metas: StepMeta[] = [
  { key: 'dl-parse', title: i18nT('识别链接'), hint: i18nT('从粘贴的链接 / 分享文案里找出作品页地址，短链接先展开，认出是哪个平台') },
  { key: 'dl-check', title: i18nT('打开作品页并核对'), hint: i18nT('在你本人登录的内置浏览器里打开，核对是你本人的作品，找出页面上能直接保存的视频 / 图片') },
  { key: 'dl-save', title: i18nT('保存到本机'), hint: i18nT('按页面顺序存到下载目录，可以停止、接着下') },
];
const steps = useSteps(metas);
const { runtime, currentKey } = steps;
function jump(key: string): void {
  void scrollToStep(key);
}

const text = ref('');
const parsed = ref<ParsedShare | null>(null);
const caps = ref<PlatformCap[]>([]);
const supportedCaps = computed(() => caps.value.filter((p) => p.supported));
const curPlatform = ref<CreatorPlatformId | ''>('');
const checkResult = ref<CheckResult | null>(null);
const captured = ref<Captured | null>(null);
const lastRecord = ref<LinkDlRecord | null>(null);
/** 从下载历史点「重试」带过来的记录 id（接着下） */
const pendingRetry = ref('');
const activeTaskId = ref('');
const activeRecId = ref('');
const progress = ref<{ index: number; count: number; bytes: number; total: number }>({ index: 0, count: 0, bytes: 0, total: 0 });
const running = computed(() => steps.isRunning());

const progressFrac = computed(() => {
  const p = progress.value;
  if (!p.count) return 0;
  const inFile = p.total > 0 ? Math.min(1, p.bytes / p.total) : 0;
  return Math.min(1, (Math.max(0, p.index - 1) + inFile) / p.count);
});
const progressText = computed(() => {
  const p = progress.value;
  if (!p.count) return i18nT('正在准备…');
  const size = p.total ? `${fmtBytes(p.bytes)} / ${fmtBytes(p.total)}` : fmtBytes(p.bytes);
  return p.count > 1 ? i18nT('第 {i} / {n} 个文件 · {s}', { i: p.index, n: p.count, s: size }) : i18nT('正在保存 · {s}', { s: size });
});

function workKindLabel(k: ParsedShare['kind']): string {
  return k === 'video' ? i18nT('视频作品') : k === 'note' ? i18nT('图文 / 视频笔记') : i18nT('帖子');
}
function proofLabel(p: CheckResult['proof']): string {
  return p === 'works' ? i18nT('在「本账号作品」列表里') : p === 'profile' ? i18nT('作者栏是你的主页') : i18nT('作者栏是你的昵称');
}
function stateLabel(s: LinkDlState): string {
  return s === 'done' ? i18nT('已完成') : s === 'partial' ? i18nT('没下完') : s === 'running' ? i18nT('进行中') : i18nT('失败');
}
function stateClass(s: LinkDlState): string {
  return s === 'done' ? 'logged_in' : s === 'partial' ? 'warn' : s === 'running' ? '' : 'failed';
}

function samePath(a: string, b: string): boolean {
  try {
    const x = new URL(a);
    const y = new URL(b);
    return x.origin === y.origin && x.pathname.replace(/\/+$/, '') === y.pathname.replace(/\/+$/, '');
  } catch {
    return false;
  }
}

function resetFlow(): void {
  steps.reset('dl-parse');
  steps.reset('dl-check');
  steps.reset('dl-save');
  steps.currentKey.value = 'dl-parse';
  text.value = '';
  parsed.value = null;
  checkResult.value = null;
  captured.value = null;
  lastRecord.value = null;
  pendingRetry.value = '';
}

// ── ① 识别链接 ──
async function parse(): Promise<boolean> {
  steps.start('dl-parse');
  steps.resetAfter('dl-parse');
  checkResult.value = null;
  captured.value = null;
  lastRecord.value = null;
  pendingRetry.value = '';
  try {
    const r = await call<ParsedShare>('dl.parse', { text: text.value });
    parsed.value = r;
    if (r.platform) curPlatform.value = r.platform;
    if (!r.supported) {
      steps.fail('dl-parse', r.reason || i18nT('这条链接不能在这里保存'));
      return false;
    }
    steps.done('dl-parse', [platformName(r.platform), r.kind ? workKindLabel(r.kind) : i18nT('短链接（打开后核对）')].join(' · '));
    return true;
  } catch (e) {
    parsed.value = null;
    steps.fail('dl-parse', e);
    return false;
  }
}

// ── ② 打开作品页并核对 ──
async function runCheck(current: boolean): Promise<boolean> {
  const platform = (current ? curPlatform.value : parsed.value?.platform) || '';
  if (!platform) return false;
  steps.start('dl-check');
  steps.resetAfter('dl-check');
  checkResult.value = null;
  captured.value = null;
  lastRecord.value = null;
  try {
    await hub.runTask({ type: 'download', title: i18nT('核对作品页：{p0}', { p0: platformName(platform) }), platform, estimateSec: 25, page: 'downloads' }, async (t) => {
      activeTaskId.value = t.id;
      const permit = await call<DlPermit>('dl.begin', current ? { platform, current: true } : { platform, url: parsed.value?.url || '' });
      t.throwIfCancelled();
      const cap = await captureWork({
        contextId: permit.contextId,
        ...(permit.url ? { url: permit.url } : {}),
        expectVideo: permit.expectVideo,
        onStage: (s) => t.stage(s),
        cancelled: () => t.cancelled(),
      });
      t.throwIfCancelled();
      t.stage(i18nT('正在核对是不是你本人的作品…'));
      const c = await call<CheckResult>('dl.check', { platform, page: cap.page, extra: cap.extra });
      captured.value = { platform: c.platform, contextId: permit.contextId, page: cap.page, extra: cap.extra, at: Date.now() };
      checkResult.value = c;
    });
    const c = checkResult.value as CheckResult | null;
    steps.done('dl-check', c ? `${proofLabel(c.proof)} · ${c.kind === 'images' ? i18nT('图集 {n} 张', { n: c.images }) : i18nT('视频')}` : '');
    return true;
  } catch (e) {
    if (e instanceof TaskCancelled) steps.reset('dl-check');
    else steps.fail('dl-check', e);
    return false;
  } finally {
    activeTaskId.value = '';
  }
}

// ── ③ 保存到本机 ──
async function runSave(opts: { retryOf?: string } = {}): Promise<boolean> {
  const cap = captured.value;
  if (!cap) return false;
  const retryOf = opts.retryOf || pendingRetry.value || '';
  steps.start('dl-save');
  progress.value = { index: 0, count: 0, bytes: 0, total: 0 };
  activeRecId.value = '';
  let cancelSent = false;
  try {
    const rec = await hub.runTask({
      type: 'download',
      title: i18nT('保存作品：{p0}', { p0: checkResult.value?.title || platformName(cap.platform) }),
      platform: cap.platform,
      estimateSec: checkResult.value?.kind === 'images' ? 30 : 90,
      page: 'downloads',
    }, async (t) => {
      activeTaskId.value = t.id;
      let { page, extra } = cap;
      if (Date.now() - cap.at > STALE_MS) {
        const again = await captureWork({ contextId: cap.contextId, expectVideo: checkResult.value?.kind === 'video', onStage: (s) => t.stage(s), cancelled: () => t.cancelled() });
        if (!samePath(String(again.page.url || ''), String(cap.page.url || ''))) {
          throw new Error(i18nT('内置浏览器里的页面已经换成别的作品了，请重新核对'));
        }
        page = again.page;
        extra = again.extra;
      }
      t.throwIfCancelled();
      t.stage(i18nT('正在保存到本机…'), 0);
      const off = hub.on('library.dl.progress', (p: any) => {
        if (!p || typeof p !== 'object') return;
        activeRecId.value = String(p.id || '');
        progress.value = { index: Number(p.index) || 0, count: Number(p.count) || 0, bytes: Number(p.bytes) || 0, total: Number(p.total) || 0 };
        t.stage(progressText.value, progressFrac.value);
      });
      // 用户在任务队列里点了停止：通知主进程中断（没下完的留着 .part，下次接着下）
      const watcher = setInterval(() => {
        if (!cancelSent && t.cancelled() && activeRecId.value) {
          cancelSent = true;
          void call('dl.cancel', { id: activeRecId.value }).catch(() => {});
        }
      }, 400);
      try {
        return await call<LinkDlRecord>('dl.run', {
          platform: cap.platform,
          url: String(page.url || ''),
          page,
          extra,
          ...(retryOf ? { retryOf } : {}),
        });
      } finally {
        off();
        clearInterval(watcher);
      }
    });
    lastRecord.value = rec;
    pendingRetry.value = '';
    const doneN = rec.files.filter((f) => f.done).length;
    if (rec.state === 'done') {
      steps.done('dl-save', i18nT('{n} 个文件 · {s}', { n: doneN, s: fmtBytes(rec.bytes) }));
      hub.toast('success', i18nT('已保存：{p0}', { p0: rec.title }));
    } else {
      steps.fail('dl-save', rec.error || i18nT('有 {n} 个文件没下完，可以点「接着下」', { n: rec.files.length - doneN }));
    }
    void loadHistory();
    return rec.state === 'done';
  } catch (e) {
    if (e instanceof TaskCancelled || cancelSent) steps.fail('dl-save', i18nT('已停止（没下完的部分可以点「接着下」）'));
    else steps.fail('dl-save', e);
    void loadHistory();
    return false;
  } finally {
    activeTaskId.value = '';
    activeRecId.value = '';
  }
}

async function cancelActive(): Promise<void> {
  if (activeRecId.value) await call('dl.cancel', { id: activeRecId.value }).catch(() => {});
  if (activeTaskId.value) await hub.cancelTask(activeTaskId.value).catch(() => {});
}

async function quickSave(): Promise<void> {
  if (!(await parse())) return;
  if (!(await runCheck(false))) return;
  await runSave();
}

async function saveCurrent(): Promise<void> {
  if (!curPlatform.value) return;
  const keepRetry = pendingRetry.value;
  steps.set('dl-parse', { state: 'skipped', summary: i18nT('按内置浏览器当前页面'), error: undefined });
  if (!(await runCheck(true))) return;
  pendingRetry.value = keepRetry;
  await runSave();
}

// ── 下载历史 ──
const rows = ref<DlRow[]>([]);
const downloadDir = ref('');
const historyLoading = ref(false);
const historyError = ref('');
const q = ref('');
const stateFilter = ref('');
const selected = ref<string[]>([]);
const alsoDeleteFiles = ref(false);
const previewIdx = ref(-1);

const filteredRows = computed(() => {
  const kw = q.value.trim().toLowerCase();
  return rows.value.filter((r) => {
    if (!inScope(hub.platform.value, r.platform)) return false;
    if (stateFilter.value === 'missing' ? !r.missing : stateFilter.value && r.state !== stateFilter.value) return false;
    if (kw && !`${r.title} ${r.url || ''} ${platformName(r.platform)}`.toLowerCase().includes(kw)) return false;
    return true;
  });
});
const allSelected = computed(() => filteredRows.value.length > 0 && filteredRows.value.every((r) => selected.value.includes(r.id)));
const previewRow = computed(() => (previewIdx.value >= 0 ? filteredRows.value[previewIdx.value] || null : null));
const previewItem = computed(() => {
  const r = previewRow.value;
  if (!r) return null;
  return {
    id: r.id,
    title: r.title,
    kind: r.kind,
    localPath: r.kind === 'images' ? r.files[0] : r.files.find((f) => isVideoFile(f)) || r.files[0],
    images: r.kind === 'images' ? r.files : [],
    ...(r.cover ? { cover: r.cover } : {}),
    platform: r.platform,
  };
});

watch([q, stateFilter, () => hub.platform.value], () => {
  previewIdx.value = -1;
});

async function loadHistory(): Promise<void> {
  historyLoading.value = true;
  try {
    const r = await call<{ rows: DlRow[]; downloadDir: string }>('dl.list', {});
    rows.value = r.rows || [];
    downloadDir.value = r.downloadDir || '';
    selected.value = selected.value.filter((id) => rows.value.some((x) => x.id === id));
    historyError.value = '';
  } catch (e) {
    historyError.value = errorMessage(e);
  } finally {
    historyLoading.value = false;
  }
}

async function loadCaps(): Promise<void> {
  try {
    const r = await call<{ items: PlatformCap[] }>('dl.platforms', {});
    caps.value = r.items || [];
    if (!curPlatform.value) {
      const scope = hub.platform.value;
      const pick = caps.value.find((p) => p.supported && (scope === 'all' || p.id === scope)) || supportedCaps.value[0];
      curPlatform.value = pick?.id || '';
    }
  } catch { /* 能力表只是提示 */ }
}

async function loadAll(): Promise<void> {
  await Promise.all([loadHistory(), loadCaps()]);
}

function toggleAll(): void {
  if (allSelected.value) selected.value = selected.value.filter((id) => !filteredRows.value.some((r) => r.id === id));
  else selected.value = [...new Set([...selected.value, ...filteredRows.value.map((r) => r.id)])];
}

async function revealPath(path: string | undefined): Promise<void> {
  if (!path) return;
  try {
    await call('dl.reveal', { path });
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

async function removeRows(ids: string[]): Promise<void> {
  if (!ids.length) return;
  const list = [...ids];
  const withFiles = alsoDeleteFiles.value;
  const msg = withFiles
    ? i18nT('删除 {n} 条下载记录，并把它们保存在下载目录里的文件一起删掉？文件删除后不能恢复。', { n: list.length })
    : i18nT('删除 {n} 条下载记录？只删记录，已保存的文件留在原处。', { n: list.length });
  if (!(await hub.confirm(msg, { danger: withFiles }))) return;
  try {
    const r = await call<{ removed: number; filesDeleted: number }>('dl.remove', { ids: list, deleteFiles: withFiles });
    hub.toast('success', withFiles ? i18nT('已删除 {n} 条记录、{m} 个文件', { n: r.removed, m: r.filesDeleted }) : i18nT('已删除 {n} 条记录', { n: r.removed }));
    previewIdx.value = -1;
    selected.value = selected.value.filter((id) => !list.includes(id));
    await loadHistory();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

async function exportRows(): Promise<void> {
  const ids = selected.value.length ? [...selected.value] : filteredRows.value.map((r) => r.id);
  try {
    const r = await call<{ file: string; rows: number }>('dl.export', { ids });
    if (r.file) hub.toast('success', i18nT('已导出 {n} 条：{p0}', { n: r.rows, p0: r.file }));
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

/** 重试：重新打开作品页、再核对一遍是你本人的作品，然后接着下（已在本机的文件跳过） */
async function retryRow(r: DlRow): Promise<void> {
  if (!r.url) return;
  const retryOf = r.source === 'link' ? r.id.replace(/^link:/, '') : '';
  tab.value = 'save';
  resetFlow();
  text.value = r.url;
  if (!(await parse())) return;
  pendingRetry.value = retryOf;
  if (!(await runCheck(false))) return;
  await runSave(retryOf ? { retryOf } : {});
}

function handoff(page: PageId, r: DlRow): void {
  const media = r.files.join('\n');
  previewIdx.value = -1;
  if (page === 'publish') hub.go('publish', { media, title: r.title, caption: r.title });
  else hub.go(page, { media, ...(r.url ? { url: r.url, platform: r.platform } : {}) });
}

/** J / K：上一条 / 下一条（跳过没有本机文件的行） */
function movePreview(delta: number): void {
  const list = filteredRows.value;
  for (let i = previewIdx.value + delta; i >= 0 && i < list.length; i += delta) {
    if (list[i].files.length) {
      previewIdx.value = i;
      return;
    }
  }
}

function onKey(e: KeyboardEvent): void {
  if (previewIdx.value < 0 || isTypingTarget(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (k === 'j') {
    e.preventDefault();
    movePreview(1);
  } else if (k === 'k') {
    e.preventDefault();
    movePreview(-1);
  }
}

function applyQuery(): void {
  const qy = hub.query.value;
  if (qy.platform && caps.value.some((p) => p.id === qy.platform && p.supported)) curPlatform.value = qy.platform as CreatorPlatformId;
  if (qy.url && qy.url !== text.value && !running.value) {
    tab.value = 'save';
    text.value = qy.url;
    void parse();
  }
}

watch(() => hub.query.value.url, () => applyQuery());

onMounted(async () => {
  window.addEventListener('keydown', onKey);
  await loadAll();
  applyQuery();
});
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey);
});
</script>

<style scoped>
.chd-save, .chd-history { display: grid; gap: 12px; }
.chd-steps { display: grid; gap: 12px; }
.chd-caps { flex-wrap: wrap; gap: 6px; }
.chd-caps .ch-chip.muted { opacity: .55; }
.chd-caps .ch-chip i { margin-inline-end: 3px; }
.chd-text { width: 100%; resize: vertical; min-height: 72px; }
.chd-pf { width: auto; }
.chd-parsed, .chd-check, .chd-result { display: grid; gap: 6px; margin-top: 8px; }
.chd-parsed code { font-size: 12px; }
.chd-title { margin: 0; font-size: 14px; font-weight: 600; }
.chd-notes li, .chd-files li { display: flex; align-items: center; gap: 6px; font-size: 12.5px; }
.chd-progress { display: grid; gap: 6px; }
.chd-progress p { margin: 0; font-size: 12.5px; }
.chd-bar { height: 6px; border-radius: var(--radius-pill); background: var(--color-bg-hover); overflow: hidden; }
.chd-bar span { display: block; height: 100%; background: var(--color-brand); transition: width .3s; }
.chd-ok { color: var(--color-success); }
.chd-bad { color: var(--color-danger); }
.chd-danger { color: var(--color-danger); }
.chd-dir { margin: 0; font-size: 12px; overflow-wrap: anywhere; }
.chd-focus td { background: color-mix(in srgb, var(--color-brand) 7%, transparent); }
.chd-dl { margin: 0; display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 4px 10px; font-size: 12.5px; }
.chd-dl dt { color: var(--color-text-secondary); }
.chd-dl dd { margin: 0; overflow-wrap: anywhere; }
.chd-path { font-family: var(--font-mono, monospace); font-size: 11.5px; }
</style>
