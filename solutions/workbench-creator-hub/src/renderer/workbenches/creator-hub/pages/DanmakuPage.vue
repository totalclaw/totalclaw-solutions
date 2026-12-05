<template>
  <section class="ch-page" data-test="ch-danmaku">
    <Teleport defer to="#ch-page-actions">
      <button type="button" class="ch-btn sm ghost" :disabled="loading" @click="loadAll"><i :class="loading ? 'ri-loader-4-line spin' : 'ri-refresh-line'"></i>{{ $t('刷新') }}</button>
    </Teleport>

    <p class="ch-note">
      <i class="ri-shield-user-line"></i>
      <span>{{ $t('只读你本人作品的弹幕：抖音、B 站创作中心「弹幕管理」页上你能看到的内容。不读别人视频的弹幕、不调平台接口、不记发弹幕的人是谁。') }}</span>
    </p>

    <nav class="ch-tabs" role="tablist">
      <button type="button" :class="{ on: tab === 'targets' }" data-tab="targets" @click="tab = 'targets'"><i class="ri-bubble-chart-line"></i> {{ $t('弹幕监控') }}<small v-if="targets.length">{{ targets.length }}</small></button>
      <button type="button" :class="{ on: tab === 'records' }" data-tab="records" @click="tab = 'records'">
        <i class="ri-file-list-3-line"></i> {{ $t('弹幕记录') }}<small v-if="fresh" class="ch-chip new">{{ $t('新 {n}', { n: fresh }) }}</small>
      </button>
    </nav>

    <template v-if="tab === 'targets'">
      <!-- 添加 / 编辑 -->
      <div class="dmp-steps">
        <StickyProgress :title="editId ? $t('编辑弹幕监控') : $t('添加一个作品的弹幕监控')" :metas="metas" :runtime="runtime" :current-key="currentKey" @jump="jump" />

        <StepCard step-key="dm-open" :index="0" :title="metas[0].title" :hint="metas[0].hint" :runtime="runtime['dm-open']" :is-current="currentKey === 'dm-open'">
          <div class="ch-row">
            <div class="ch-seg">
              <button v-for="p in platforms" :key="p" type="button" :class="{ on: platform === p }" :data-platform="p" @click="platform = p">{{ platformName(p) }}</button>
            </div>
            <button type="button" class="ch-btn pri" :disabled="!platform" data-test="dm-open" @click="openConsole"><i class="ri-external-link-line"></i>{{ $t('打开创作中心') }}</button>
          </div>
          <p class="ch-muted">{{ $t('在打开的页面左侧菜单点进「弹幕管理」（B 站在「互动管理 → 弹幕管理」），选到你要看的那个视频，再到下一步。') }}</p>
        </StepCard>

        <StepCard step-key="dm-page" :index="1" :title="metas[1].title" :hint="metas[1].hint" :runtime="runtime['dm-page']" :is-current="currentKey === 'dm-page'" :retry="platform ? checkCurrent : undefined" :retry-label="$t('重新核对当前页')">
          <div class="ch-row">
            <button type="button" class="ch-btn pri" :disabled="!platform || checking" data-test="dm-check" @click="checkCurrent"><i :class="checking ? 'ri-loader-4-line spin' : 'ri-focus-3-line'"></i>{{ $t('用当前页') }}</button>
            <code v-if="draft.pageUrl" class="ellipsis grow" :title="draft.pageUrl">{{ draft.pageUrl }}</code>
          </div>
          <p class="ch-muted">{{ $t('会读一次内置浏览器里这个平台当前停着的页面：地址必须在你本人的创作中心里，页面上要能看到弹幕。') }}</p>
        </StepCard>

        <StepCard step-key="dm-save" :index="2" :title="metas[2].title" :hint="metas[2].hint" :runtime="runtime['dm-save']" :is-current="currentKey === 'dm-save'">
          <div class="ch-form">
            <div class="ch-row">
              <div class="ch-field grow"><label>{{ $t('视频标题（可不填；填了只收这个视频的弹幕）') }}</label><input v-model="draft.videoTitle" class="ch-in" maxlength="200" data-test="dm-title" /></div>
              <div class="ch-field"><label>{{ $t('备注') }}</label><input v-model="draft.note" class="ch-in" maxlength="60" /></div>
            </div>
            <div class="ch-row">
              <div class="ch-field">
                <label>{{ $t('自动检查') }}</label>
                <select v-model.number="draft.intervalHours" class="ch-in" data-test="dm-interval">
                  <option v-for="h in INTERVALS" :key="h" :value="h" :disabled="h > 0 && h < minInterval">{{ h ? $t('每 {n} 小时', { n: h }) : $t('只手动') }}</option>
                </select>
              </div>
              <div class="ch-field"><label>{{ $t('每次读几屏') }}</label><input v-model.number="draft.screens" type="number" min="1" max="5" class="ch-in dmp-num" /></div>
              <label class="ch-check"><input v-model="draft.muted" type="checkbox" />{{ $t('有新弹幕不提醒') }}</label>
            </div>
            <fieldset class="dmp-filters">
              <legend>{{ $t('筛选（只按页面上核实过的内容判断）') }}</legend>
              <div class="ch-row">
                <div class="ch-field"><label>{{ $t('视频时间从') }}</label><input v-model="draft.from" class="ch-in dmp-num" placeholder="00:00" /></div>
                <div class="ch-field"><label>{{ $t('到') }}</label><input v-model="draft.to" class="ch-in dmp-num" placeholder="05:00" /></div>
                <div class="ch-field"><label>{{ $t('字数至少') }}</label><input v-model.number="draft.minLen" type="number" min="0" class="ch-in dmp-num" /></div>
                <div class="ch-field"><label>{{ $t('字数至多') }}</label><input v-model.number="draft.maxLen" type="number" min="0" class="ch-in dmp-num" /></div>
                <div class="ch-field"><label>{{ $t('点赞至少') }}</label><input v-model.number="draft.minLikes" type="number" min="0" class="ch-in dmp-num" /></div>
              </div>
              <div class="ch-row">
                <div class="ch-field grow"><label>{{ $t('包含任一词') }}</label><input v-model="draft.include" class="ch-in" :placeholder="$t('逗号分隔')" /></div>
                <div class="ch-field grow"><label>{{ $t('排除含这些词的') }}</label><input v-model="draft.exclude" class="ch-in" :placeholder="$t('逗号分隔')" /></div>
                <div class="ch-field"><label>{{ $t('每次最多记') }}</label><input v-model.number="draft.perRunCap" type="number" min="1" max="1000" class="ch-in dmp-num" /></div>
                <div class="ch-field"><label>{{ $t('最多保留') }}</label><input v-model.number="draft.totalCap" type="number" min="1" max="20000" class="ch-in dmp-num" /></div>
              </div>
              <small class="ch-muted">{{ $t('设了视频时间段，看不出时间点的弹幕不收。') }}</small>
            </fieldset>
            <p v-if="saveMsg" class="ch-msg bad">{{ saveMsg }}</p>
            <div class="ch-row">
              <button type="button" class="ch-btn pri" :disabled="!draft.pageUrl || saving" data-test="dm-save" @click="save"><i class="ri-save-3-line"></i>{{ $t('保存') }}</button>
              <button v-if="editId" type="button" class="ch-btn ghost" @click="resetDraft">{{ $t('取消编辑') }}</button>
            </div>
          </div>
        </StepCard>
      </div>

      <!-- 列表 -->
      <div v-if="selected.length" class="dmp-batch">
        <strong>{{ $t('已选 {n} 个', { n: selected.length }) }}</strong>
        <button type="button" class="ch-btn sm" @click="setEnabled(selected, false)"><i class="ri-pause-line"></i>{{ $t('停用') }}</button>
        <button type="button" class="ch-btn sm" @click="setEnabled(selected, true)"><i class="ri-play-line"></i>{{ $t('启用') }}</button>
        <button type="button" class="ch-btn sm danger" @click="remove(selected)"><i class="ri-delete-bin-line"></i>{{ $t('删除') }}</button>
        <button type="button" class="ch-btn sm ghost" @click="selected = []">{{ $t('取消选择') }}</button>
      </div>
      <div v-if="!visibleTargets.length" class="ch-empty">{{ $t('还没有弹幕监控：按上面三步添加你自己的一个作品') }}</div>
      <div v-else class="ch-table-wrap">
        <table class="ch-table compact" data-test="dm-targets">
          <thead>
            <tr>
              <th><input type="checkbox" :checked="allSelected" :aria-label="$t('全选')" @change="toggleAll" /></th>
              <th>{{ $t('平台') }}</th>
              <th>{{ $t('作品') }}</th>
              <th>{{ $t('检查') }}</th>
              <th>{{ $t('最近一次') }}</th>
              <th>{{ $t('已记') }}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="t in visibleTargets" :key="t.id" :class="{ off: !t.enabled }" :data-target="t.id">
              <td><input v-model="selected" type="checkbox" :value="t.id" /></td>
              <td><span class="ch-chip">{{ platformName(t.platform) }}</span></td>
              <td class="dmp-t">
                <strong class="ellipsis">{{ t.videoTitle || $t('（当前页选中的视频）') }}</strong>
                <small v-if="t.note" class="ch-muted">{{ t.note }}</small>
                <small v-if="t.pausedReason" class="ch-msg bad">{{ serverNotice(t.pausedReason, $t('已暂停')) }} <button type="button" class="ch-btn xs" @click="resume(t.id)">{{ $t('恢复') }}</button></small>
              </td>
              <td>
                <span v-if="!t.enabled" class="ch-chip warn">{{ $t('已停用') }}</span>
                <span v-else>{{ t.intervalHours ? $t('每 {n} 小时', { n: t.intervalHours }) : $t('只手动') }}</span>
                <i v-if="t.muted" class="ri-notification-off-line ch-muted" :title="$t('已静音')"></i>
              </td>
              <td>
                <template v-if="t.lastRunAt">{{ fmtTime(t.lastRunAt) }}<div v-if="t.lastSummary" class="ch-muted dmp-small">{{ $t('读 {a} 条，记 {b} 条，新 {c} 条', { a: t.lastSummary.read, b: t.lastSummary.recorded, c: t.lastSummary.fresh }) }}</div></template>
                <span v-else class="ch-muted">{{ $t('还没读过') }}</span>
              </td>
              <td><button type="button" class="ch-btn xs ghost" @click="showRecords(t.id)">{{ t.total }}</button></td>
              <td class="dmp-actions">
                <button type="button" class="ch-btn xs" :disabled="!!danmakuRunning" :data-test="`dm-run-${t.id}`" @click="runNow(t)"><i :class="danmakuRunning === t.id ? 'ri-loader-4-line spin' : 'ri-play-circle-line'"></i>{{ $t('立即读') }}</button>
                <button type="button" class="ch-btn xs ghost" :title="$t('在内置浏览器打开')" @click="openTarget(t)"><i class="ri-external-link-line"></i></button>
                <button type="button" class="ch-btn xs ghost" :title="t.muted ? $t('取消静音') : $t('静音')" @click="toggleMute(t)"><i :class="t.muted ? 'ri-notification-3-line' : 'ri-notification-off-line'"></i></button>
                <button type="button" class="ch-btn xs ghost" :title="$t('编辑')" @click="edit(t)"><i class="ri-edit-line"></i></button>
                <button type="button" class="ch-btn xs ghost danger" :title="$t('删除')" @click="remove([t.id])"><i class="ri-delete-bin-line"></i></button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <!-- 记录 -->
    <template v-else>
      <div class="ch-row">
        <select v-model="recTarget" class="ch-in dmp-sel" :aria-label="$t('作品')">
          <option value="">{{ $t('全部作品') }}</option>
          <option v-for="t in visibleTargets" :key="t.id" :value="t.id">{{ platformName(t.platform) }} · {{ (t.videoTitle || t.note || t.pageUrl).slice(0, 40) }}</option>
        </select>
        <input v-model="recQ" class="ch-in dmp-q" :placeholder="$t('多个词用空格分开，全部命中；-词 表示排除')" />
        <label class="ch-check"><input v-model="recNew" type="checkbox" />{{ $t('只看新弹幕') }}</label>
        <span class="grow"></span>
        <span class="ch-muted">{{ $t('{n} 条', { n: recTotal }) }}</span>
        <button type="button" class="ch-btn sm" :disabled="!fresh" @click="ack"><i class="ri-check-double-line"></i>{{ $t('全部标为已看') }}</button>
        <button type="button" class="ch-btn sm" :disabled="!recTotal" data-test="dm-export" @click="exportXlsx"><i class="ri-file-excel-2-line"></i>{{ recSelected.length ? $t('导出所选') : $t('导出 Excel') }}</button>
      </div>
      <div v-if="recSelected.length" class="dmp-batch">
        <strong>{{ $t('已选 {n} 条', { n: recSelected.length }) }}</strong>
        <button type="button" class="ch-btn sm danger" @click="removeRecords"><i class="ri-delete-bin-line"></i>{{ $t('删除') }}</button>
        <button type="button" class="ch-btn sm ghost" @click="recSelected = []">{{ $t('取消选择') }}</button>
      </div>
      <div v-if="!records.length" class="ch-empty">{{ $t('还没有弹幕记录') }}</div>
      <div v-else class="ch-table-wrap">
        <table class="ch-table compact" data-test="dm-records">
          <thead>
            <tr>
              <th><input type="checkbox" :checked="recAll" :aria-label="$t('全选')" @change="toggleRecAll" /></th>
              <th>{{ $t('视频') }}</th>
              <th>{{ $t('视频内时间') }}</th>
              <th>{{ $t('弹幕') }}</th>
              <th>{{ $t('点赞') }}</th>
              <th>{{ $t('发送时间') }}</th>
              <th>{{ $t('记录时间') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in records" :key="`${r.targetId}:${r.id}`">
              <td><input v-model="recSelected" type="checkbox" :value="`${r.targetId}:${r.id}`" /></td>
              <td class="dmp-vt ellipsis" :title="r.videoTitle || ''">{{ r.videoTitle || '—' }}</td>
              <td class="dmp-time">{{ r.videoSec === null ? $t('看不出') : fmtClock(r.videoSec) }}</td>
              <td class="dmp-text">{{ r.text }} <span v-if="r.isNew && !r.acked" class="ch-chip new">{{ $t('新') }}</span></td>
              <td>{{ typeof r.likes === 'number' ? fmtNum(r.likes) : '—' }}</td>
              <td>{{ r.sentAt || '—' }}</td>
              <td>{{ fmtTime(r.at) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import { inScope, TaskCancelled, useHub } from '../console/hubContext';
import { errorMessage, fmtNum, fmtTime, hub as call, serverNotice, platformName } from '../shared';
import { capturePage, openForUser } from '../pageIo';
import StickyProgress from '../../service-settlement/StickyProgress.vue';
import StepCard from '../../service-settlement/StepCard.vue';
import { scrollToStep, useSteps, type StepMeta } from '../../service-settlement/shared';
import { danmakuRunning, runDanmaku } from '../collect/danmakuRunner';
import { resultError } from '../console/taskRunner';
import { fmtClock, parseClock, type DanmakuRecord, type DanmakuTarget } from '../collect/labels';
import '../collect/schedule';

type DmPlatform = 'douyin' | 'bilibili';
const ALL: DmPlatform[] = ['douyin', 'bilibili'];
const INTERVALS = [0, 1, 3, 6, 12, 24];

const hub = useHub();
const tab = ref<'targets' | 'records'>('targets');
const loading = ref(false);
const targets = ref<DanmakuTarget[]>([]);
const fresh = ref(0);
const platforms = computed(() => ALL.filter((p) => inScope(hub.platform.value, p)));
const platform = ref<DmPlatform | ''>('');
watch(platforms, (ps) => { if (!ps.includes(platform.value as DmPlatform)) platform.value = ps[0] || ''; }, { immediate: true });
const visibleTargets = computed(() => targets.value.filter((t) => inScope(hub.platform.value, t.platform)));
const minInterval = computed(() => hub.boot.value?.limits.minIntervalHours || 1);

async function loadTargets(): Promise<void> {
  const r = await call<{ targets: DanmakuTarget[]; fresh: number }>('danmaku.list');
  targets.value = r.targets;
  fresh.value = r.fresh;
}
async function loadAll(): Promise<void> {
  loading.value = true;
  try {
    await loadTargets();
    if (tab.value === 'records') await loadRecords();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  } finally {
    loading.value = false;
  }
}
onMounted(loadAll);

// ── 添加步骤 ──
const metas: StepMeta[] = [
  { key: 'dm-open', title: i18nT('打开创作中心'), hint: i18nT('在你本人登录的内置浏览器里打开抖音 / B 站创作中心') },
  { key: 'dm-page', title: i18nT('选到作品的弹幕页'), hint: i18nT('你自己点进「弹幕管理」、选好视频，然后让工作台核对当前页') },
  { key: 'dm-save', title: i18nT('设置筛选并保存'), hint: i18nT('时间段、关键词、字数、点赞、上限；可以定时检查，有新弹幕提醒') },
];
const steps = useSteps(metas);
const { runtime, currentKey } = steps;
function jump(key: string): void {
  void scrollToStep(key);
}

interface Draft {
  pageUrl: string;
  videoTitle: string;
  note: string;
  intervalHours: number;
  screens: number;
  muted: boolean;
  from: string;
  to: string;
  minLen?: number;
  maxLen?: number;
  minLikes?: number;
  include: string;
  exclude: string;
  perRunCap?: number;
  totalCap?: number;
}
const blank = (): Draft => ({ pageUrl: '', videoTitle: '', note: '', intervalHours: 0, screens: 2, muted: false, from: '', to: '', include: '', exclude: '', perRunCap: 300, totalCap: 3000 });
const draft = reactive<Draft>(blank());
const editId = ref('');
const checking = ref(false);
const saving = ref(false);
const saveMsg = ref('');

function resetDraft(): void {
  Object.assign(draft, blank());
  editId.value = '';
  saveMsg.value = '';
  for (const m of metas) steps.reset(m.key);
  currentKey.value = 'dm-open';
}

async function openConsole(): Promise<void> {
  if (!platform.value) return;
  try {
    const e = await call<{ url: string; browser: 'embedded' | 'external'; contextId: string }>('danmaku.entry', { platform: platform.value });
    await openForUser(e.browser, platform.value, e.url, e.contextId);
    steps.done('dm-open', platformName(platform.value));
  } catch (err) {
    steps.fail('dm-open', err);
  }
}

async function checkCurrent(): Promise<void> {
  if (!platform.value) return;
  checking.value = true;
  steps.start('dm-page');
  try {
    const permit = await call<{ browser: 'embedded' | 'external'; contextId: string }>('danmaku.peek', { platform: platform.value });
    const page = await capturePage({ browser: permit.browser, contextId: permit.contextId });
    const r = await call<{ ok: boolean; url: string; reason?: string }>('danmaku.check', { platform: platform.value, page });
    if (!r.ok) {
      steps.fail('dm-page', r.reason || i18nT('当前页不能用'));
      return;
    }
    draft.pageUrl = r.url;
    steps.done('dm-page', r.url);
    currentKey.value = 'dm-save';
    void scrollToStep('dm-save');
  } catch (e) {
    steps.fail('dm-page', e);
  } finally {
    checking.value = false;
  }
}

async function save(): Promise<void> {
  if (!platform.value && !editId.value) return;
  saving.value = true;
  saveMsg.value = '';
  steps.start('dm-save');
  try {
    const prev = targets.value.find((t) => t.id === editId.value);
    const t = await call<DanmakuTarget>('danmaku.target.save', {
      id: editId.value || undefined, platform: prev?.platform || platform.value, pageUrl: draft.pageUrl, videoTitle: draft.videoTitle, note: draft.note,
      intervalHours: draft.intervalHours, screens: draft.screens, muted: draft.muted,
      filters: {
        fromSec: parseClock(draft.from), toSec: parseClock(draft.to), minLen: draft.minLen, maxLen: draft.maxLen, minLikes: draft.minLikes,
        include: draft.include, exclude: draft.exclude, perRunCap: draft.perRunCap, totalCap: draft.totalCap,
      },
    });
    steps.done('dm-save', t.videoTitle || t.pageUrl);
    hub.toast('success', i18nT('已保存'));
    await loadTargets();
    const isNew = !editId.value;
    resetDraft();
    if (isNew && (await hub.confirm(i18nT('现在就读一次吗？第一次读到的弹幕记为已有，不会提醒。')))) await runNow(t);
  } catch (e) {
    saveMsg.value = errorMessage(e);
    steps.fail('dm-save', e);
  } finally {
    saving.value = false;
  }
}

function edit(t: DanmakuTarget): void {
  editId.value = t.id;
  platform.value = t.platform;
  Object.assign(draft, {
    pageUrl: t.pageUrl, videoTitle: t.videoTitle || '', note: t.note || '', intervalHours: t.intervalHours, screens: t.screens, muted: t.muted,
    from: t.filters.fromSec !== undefined ? fmtClock(t.filters.fromSec) : '', to: t.filters.toSec !== undefined ? fmtClock(t.filters.toSec) : '',
    minLen: t.filters.minLen, maxLen: t.filters.maxLen, minLikes: t.filters.minLikes, include: (t.filters.include || []).join(i18nT('，')), exclude: (t.filters.exclude || []).join(i18nT('，')),
    perRunCap: t.filters.perRunCap, totalCap: t.filters.totalCap,
  });
  steps.set('dm-open', { state: 'skipped', summary: platformName(t.platform) });
  steps.set('dm-page', { state: 'done', summary: t.pageUrl });
  steps.reset('dm-save');
  currentKey.value = 'dm-save';
  void scrollToStep('dm-save');
}

// ── 列表操作 ──
const selected = ref<string[]>([]);
const allSelected = computed(() => visibleTargets.value.length > 0 && visibleTargets.value.every((t) => selected.value.includes(t.id)));
function toggleAll(): void {
  selected.value = allSelected.value ? [] : visibleTargets.value.map((t) => t.id);
}

async function runNow(t: DanmakuTarget): Promise<void> {
  try {
    const r = await hub.runTask({ type: 'danmaku.read', title: i18nT('读弹幕：{p0}', { p0: t.videoTitle || platformName(t.platform) }), platform: t.platform, ref: t.id, estimateSec: 15 + 10 * t.screens, page: 'danmaku' }, async (task) => {
      const res = await runDanmaku(t.id, 'manual', task);
      if (!res.ran || !res.ok) throw resultError(res.message, res.code);
      return res;
    });
    hub.toast('success', serverNotice(r.message, i18nT('已完成')));
  } catch (e) {
    if (!(e instanceof TaskCancelled)) hub.toast('warn', errorMessage(e));
  } finally {
    await loadTargets();
    await hub.reload();
  }
}
async function setEnabled(ids: string[], enabled: boolean): Promise<void> {
  try {
    await call('danmaku.target.enable', { ids, enabled });
    selected.value = [];
    await loadTargets();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
async function toggleMute(t: DanmakuTarget): Promise<void> {
  try {
    await call('danmaku.target.save', { id: t.id, platform: t.platform, pageUrl: t.pageUrl, videoTitle: t.videoTitle, note: t.note, intervalHours: t.intervalHours, screens: t.screens, filters: t.filters, muted: !t.muted });
    await loadTargets();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
async function remove(ids: string[]): Promise<void> {
  if (!ids.length) return;
  if (!(await hub.confirm(i18nT('删除 {n} 个弹幕监控？', { n: ids.length }), { danger: true }))) return;
  const withRecords = await hub.confirm(i18nT('连同记下的弹幕一起删除吗？（选「取消」只删监控）'));
  try {
    await call('danmaku.target.remove', { ids, withRecords });
    selected.value = [];
    await loadTargets();
    await hub.reload();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
async function resume(id: string): Promise<void> {
  try {
    await call('danmaku.resume', { id });
    await loadTargets();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
async function openTarget(t: DanmakuTarget): Promise<void> {
  const def = hub.boot.value?.platforms.find((p) => p.id === t.platform);
  if (!def) return;
  try {
    await openForUser(def.browser, t.platform as CreatorPlatformId, t.pageUrl, `creator-hub-${t.platform}-danmaku`);
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
function showRecords(id: string): void {
  recTarget.value = id;
  tab.value = 'records';
}

// ── 记录 ──
const recTarget = ref('');
const recQ = ref('');
const recNew = ref(false);
const records = ref<DanmakuRecord[]>([]);
const recTotal = ref(0);
const recSelected = ref<string[]>([]);
const recAll = computed(() => records.value.length > 0 && records.value.every((r) => recSelected.value.includes(`${r.targetId}:${r.id}`)));
function toggleRecAll(): void {
  recSelected.value = recAll.value ? [] : records.value.map((r) => `${r.targetId}:${r.id}`);
}
async function loadRecords(): Promise<void> {
  try {
    const r = await call<{ items: DanmakuRecord[]; total: number }>('danmaku.records', { targetId: recTarget.value, q: recQ.value.trim(), onlyNew: recNew.value, limit: 3000 });
    const scoped = new Set(visibleTargets.value.map((t) => t.id));
    records.value = r.items.filter((x) => scoped.has(x.targetId));
    recTotal.value = records.value.length;
    recSelected.value = recSelected.value.filter((k) => records.value.some((x) => `${x.targetId}:${x.id}` === k));
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
let timer: ReturnType<typeof setTimeout> | null = null;
watch([tab, recTarget, recQ, recNew, () => hub.platform.value], () => {
  if (tab.value !== 'records') return;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => { void loadRecords(); }, 250);
}, { immediate: true });
async function ack(): Promise<void> {
  try {
    await call('danmaku.ack');
    await loadAll();
    await hub.reload();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
async function removeRecords(): Promise<void> {
  if (!(await hub.confirm(i18nT('删除 {n} 条弹幕记录？', { n: recSelected.value.length }), { danger: true }))) return;
  try {
    await call('danmaku.records.remove', { ids: recSelected.value });
    recSelected.value = [];
    await loadAll();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
async function exportXlsx(): Promise<void> {
  try {
    const r = await call<{ file: string; rows: number }>('danmaku.export', recSelected.value.length ? { ids: recSelected.value } : { targetId: recTarget.value });
    if (r.file) hub.toast('success', i18nT('已导出 {n} 行：{p0}', { n: r.rows, p0: r.file }));
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
</script>

<style scoped>
.dmp-steps { display: flex; flex-direction: column; gap: 12px; }
.dmp-num { width: 96px; }
.dmp-filters { border: 1px dashed var(--color-border); border-radius: var(--radius-4); padding: 8px 10px; margin: 0; display: flex; flex-direction: column; gap: 8px; }
.dmp-filters legend { font-size: 12px; color: var(--color-text-secondary); padding: 0 4px; }
.dmp-batch { position: sticky; top: 0; z-index: 3; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 8px 12px; border: 1px solid color-mix(in srgb, var(--color-brand) 40%, var(--color-border)); border-radius: var(--radius-4); background: color-mix(in srgb, var(--color-brand) 6%, var(--color-bg-card)); }
.dmp-t { max-width: 320px; }
.dmp-t strong, .dmp-t small { display: block; }
.dmp-small { font-size: 12px; }
.dmp-actions { white-space: nowrap; }
.dmp-sel { width: auto; min-width: 160px; max-width: 280px; }
.dmp-q { width: 280px; }
.dmp-vt { max-width: 220px; }
.dmp-time { font-variant-numeric: tabular-nums; white-space: nowrap; }
.dmp-text { max-width: 420px; }
.ch-btn.danger { color: var(--color-danger); }
tr.off td { opacity: 0.6; }
</style>
