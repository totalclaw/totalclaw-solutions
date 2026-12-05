<template>
  <div class="chm" :data-test="`monx-list-${kind}`">
    <div class="ch-row chm-toolbar">
      <input v-model="q" class="ch-in chm-search" :placeholder="kind === 'profile' ? $t('搜索主页、备注、分组、标签') : $t('搜索关键词、备注、分组、标签')" />
      <select v-model="groupFilter" class="ch-in chm-narrow" :aria-label="$t('分组')">
        <option value="">{{ $t('全部分组') }}</option>
        <option value="-">{{ $t('未分组') }}</option>
        <option v-for="g in groups" :key="g" :value="g">{{ g }}</option>
      </select>
      <select v-model="tagFilter" class="ch-in chm-narrow" :aria-label="$t('标签')">
        <option value="">{{ $t('全部标签') }}</option>
        <option v-for="t in tags" :key="t" :value="t">{{ t }}</option>
      </select>
      <span class="grow"></span>
      <span class="ch-muted">{{ $t('共 {n} 条（全部监控最多 {m} 条）', { n: list.length, m: b?.limits.maxMonitors || 20 }) }}</span>
      <button type="button" class="ch-btn sm pri" :disabled="!!editing" data-test="monx-new" @click="openEditor()"><i class="ri-add-line"></i>{{ kind === 'profile' ? $t('新建主页监控') : $t('新建关键词监控') }}</button>
    </div>

    <!-- 编辑 -->
    <div v-if="editing" class="ch-card chm-editor" data-test="monx-editor">
      <h3><i class="ri-radar-line"></i>{{ editing.id ? $t('编辑监控') : kind === 'profile' ? $t('新建主页监控') : $t('新建关键词监控') }}</h3>
      <div class="ch-form">
        <div v-if="kind === 'profile' && !editing.id" class="ch-field">
          <label>{{ $t('识别目标') }}</label>
          <div class="ch-row">
            <input v-model="detectText" class="ch-in grow" :placeholder="$t('粘贴主页链接、分享文案（含短链），或 @用户名')" data-test="monx-detect-text" @keydown.enter.prevent="detect" />
            <button type="button" class="ch-btn sm" :disabled="!detectText.trim() || detecting" data-test="monx-detect" @click="detect"><i :class="detecting ? 'ri-loader-4-line spin' : 'ri-magic-line'"></i>{{ $t('识别') }}</button>
          </div>
          <small class="ch-muted">{{ $t('短链只跟一次跳转看落到哪个地址；单条作品链接会换成作者主页（推不出来的请粘贴主页）。') }}</small>
          <p v-if="detectMsg" class="ch-msg" :class="{ bad: detectBad }">{{ detectMsg }}</p>
        </div>
        <div class="ch-row">
          <div class="ch-field">
            <label>{{ $t('平台') }}</label>
            <select v-model="editing.platform" class="ch-in" :disabled="!!editing.id" data-test="monx-platform">
              <option v-for="p in platformOptions" :key="p.id" :value="p.id">{{ platformName(p.id) }}</option>
            </select>
          </div>
          <!-- E07 同平台多个账号：这条监控用哪个账号的浏览器去看（各自的读页面标签与每小时上限） -->
          <div v-if="editAccounts.length > 1" class="ch-field">
            <label>{{ $t('用哪个账号看') }}</label>
            <select v-model="editing.accountId" class="ch-in" data-test="monx-account">
              <option v-for="a in editAccounts" :key="a.id" :value="a.id === editing.platform ? '' : a.id">{{ accountName(b, a.id, { withPlatform: false }) }}</option>
            </select>
          </div>
          <div class="ch-field grow">
            <label>{{ kind === 'profile' ? $t('公开主页地址') : $t('关键词') }}</label>
            <input v-model="editing.query" class="ch-in" :maxlength="kind === 'profile' ? 500 : 60" :placeholder="kind === 'profile' ? $t('https://… 作者主页') : $t('例如：露营装备')" data-test="monx-query" />
          </div>
        </div>
        <div class="ch-row">
          <div class="ch-field">
            <label>{{ $t('自动检查') }}</label>
            <select v-model.number="editing.intervalHours" class="ch-in" data-test="monx-interval">
              <option v-for="h in INTERVALS" :key="h" :value="h" :disabled="intervalDisabled(h)">{{ intervalLabel(h) }}</option>
            </select>
          </div>
          <div class="ch-field">
            <label>{{ $t('每轮读几屏') }}</label>
            <input v-model.number="editing.screens" type="number" min="1" :max="limits.screens" class="ch-in chm-num" data-test="monx-screens" />
          </div>
          <div class="ch-field">
            <label>{{ $t('第一次回填最近几条') }}</label>
            <select v-model.number="editing.backfill" class="ch-in" data-test="monx-backfill">
              <option v-for="n in [0, 5, 10, 20, 50]" :key="n" :value="n">{{ n ? $t('{n} 条（记为历史，不提醒）', { n }) : $t('不回填') }}</option>
            </select>
          </div>
          <label class="ch-check"><input v-model="editing.muted" type="checkbox" data-test="monx-muted" />{{ $t('不发提醒（静音）') }}</label>
        </div>
        <p v-if="editing.screens > limits.deepScreens" class="ch-note warn">{{ $t('每轮读 {n} 屏以上：自动检查间隔至少 {h} 小时（翻得深就查得稀），读得越深越容易触发平台验证。', { n: limits.deepScreens, h: limits.deepMinHours }) }}</p>
        <fieldset class="chm-filters">
          <legend>{{ $t('只记下符合这些条件的作品（只按页面上核实过的内容判断，核实不了的不记）') }}</legend>
          <div class="ch-row">
            <div class="ch-field"><label>{{ $t('点赞 ≥') }}</label><input v-model.number="editing.filters.minLikes" type="number" min="0" class="ch-in chm-num" /></div>
            <div class="ch-field"><label>{{ $t('评论 ≥') }}</label><input v-model.number="editing.filters.minComments" type="number" min="0" class="ch-in chm-num" /></div>
            <div class="ch-field"><label>{{ $t('最近几天发布') }}</label><input v-model.number="editing.filters.days" type="number" min="0" class="ch-in chm-num" :placeholder="$t('不限')" /></div>
            <div class="ch-field">
              <label>{{ $t('类型') }}</label>
              <select v-model="editing.filters.media" class="ch-in">
                <option value="">{{ $t('不限类型') }}</option>
                <option value="video">{{ $t('视频') }}</option>
                <option value="images">{{ $t('图集') }}</option>
              </select>
            </div>
            <div class="ch-field"><label>{{ $t('每轮最多记几条') }}</label><input v-model.number="editing.filters.perRunCap" type="number" min="1" max="1000" class="ch-in chm-num" :placeholder="'1000'" /></div>
          </div>
          <div class="ch-row">
            <div class="ch-field grow"><label>{{ $t('包含任一词') }}</label><input v-model="editing.filters.include" class="ch-in" :placeholder="$t('逗号分隔')" /></div>
            <div class="ch-field grow"><label>{{ $t('排除含这些词的') }}</label><input v-model="editing.filters.exclude" class="ch-in" :placeholder="$t('逗号分隔')" /></div>
          </div>
        </fieldset>
        <div class="ch-row">
          <div class="ch-field grow"><label>{{ $t('备注') }}</label><input v-model="editing.note" class="ch-in" maxlength="120" /></div>
          <div class="ch-field"><label>{{ $t('分组') }}</label><input v-model="editing.group" class="ch-in" maxlength="30" list="monx-groups" /></div>
          <div class="ch-field grow"><label>{{ $t('标签') }}</label><input v-model="editing.tags" class="ch-in" :placeholder="$t('逗号分隔')" /></div>
          <datalist id="monx-groups"><option v-for="g in groups" :key="g" :value="g"></option></datalist>
        </div>
        <p v-if="editMsg" class="ch-msg bad">{{ editMsg }}</p>
        <div class="ch-row">
          <button type="button" class="ch-btn pri" :disabled="saving || !editing.query.trim()" data-test="monx-save" @click="save"><i class="ri-save-3-line"></i>{{ $t('保存') }}</button>
          <button type="button" class="ch-btn ghost" @click="editing = null">{{ $t('取消') }}</button>
        </div>
      </div>
    </div>

    <!-- 批量 -->
    <div v-if="selected.length" class="chm-batch" data-test="monx-batch">
      <strong>{{ $t('已选 {n} 条', { n: selected.length }) }}</strong>
      <button type="button" class="ch-btn sm" @click="setActive(selected, false)"><i class="ri-pause-line"></i>{{ $t('暂停') }}</button>
      <button type="button" class="ch-btn sm" @click="setActive(selected, true)"><i class="ri-play-line"></i>{{ $t('启用') }}</button>
      <button type="button" class="ch-btn sm danger" data-test="monx-batch-delete" @click="remove(selected)"><i class="ri-delete-bin-line"></i>{{ $t('删除') }}</button>
      <button type="button" class="ch-btn sm ghost" @click="selected = []">{{ $t('取消选择') }}</button>
    </div>

    <div v-if="!list.length" class="ch-empty">{{ kind === 'profile' ? $t('还没有主页监控：点「新建主页监控」，粘贴对方公开主页或分享文案') : $t('还没有关键词监控') }}</div>
    <div v-else class="ch-table-wrap">
      <table class="ch-table compact">
        <thead>
          <tr>
            <th><input type="checkbox" :checked="allSelected" :aria-label="$t('全选')" @change="toggleAll" /></th>
            <th>{{ $t('平台') }}</th>
            <th>{{ kind === 'profile' ? $t('主页') : $t('关键词') }}</th>
            <th>{{ $t('备注 / 分组 / 标签') }}</th>
            <th>{{ $t('检查') }}</th>
            <th>{{ $t('最近一次') }}</th>
            <th>{{ $t('作品记录') }}</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="m in list" :key="m.id" :class="{ off: !ex(m.id).active }" :data-monitor="m.id">
            <td><input v-model="selected" type="checkbox" :value="m.id" /></td>
            <td><span class="ch-chip">{{ accountName(b, m.accountId || m.platform) }}</span></td>
            <td class="chm-q">
              <a href="#" class="ellipsis" :title="m.query" @click.prevent="openTarget(m)">{{ m.query }}</a>
              <small v-if="m.pausedReason" class="ch-msg bad">{{ serverNotice(m.pausedReason, $t('已暂停')) }} <button type="button" class="ch-btn xs" @click="resume(m.id)">{{ $t('恢复') }}</button></small>
            </td>
            <td>
              <div class="chm-meta">
                <span v-if="ex(m.id).note">{{ ex(m.id).note }}</span>
                <span v-if="ex(m.id).group" class="ch-chip">{{ ex(m.id).group }}</span>
                <span v-for="t in ex(m.id).tags || []" :key="t" class="ch-chip muted">#{{ t }}</span>
              </div>
            </td>
            <td>
              <span v-if="!ex(m.id).active" class="ch-chip warn">{{ $t('已暂停') }}</span>
              <span v-else>{{ intervalLabel(m.intervalHours) }}</span>
              <small class="ch-muted"> · {{ $t('{n} 屏', { n: ex(m.id).screens }) }}</small>
              <i v-if="ex(m.id).muted" class="ri-notification-off-line ch-muted" :title="$t('已静音')"></i>
              <div v-if="filterSummary(m.id)" class="ch-muted chm-small">{{ filterSummary(m.id) }}</div>
            </td>
            <td>
              <template v-if="m.lastRunAt">
                {{ fmtTime(m.lastRunAt) }}
                <div v-if="ex(m.id).lastSummary" class="ch-muted chm-small">{{ summaryText(ex(m.id).lastSummary!) }}</div>
              </template>
              <span v-else class="ch-muted">{{ $t('还没查过') }}</span>
            </td>
            <td>
              <button type="button" class="ch-btn xs ghost" @click="emit('records', m.id)">{{ counts[m.id]?.total || 0 }}<small v-if="counts[m.id]?.fresh" class="ch-chip new">{{ $t('新 {n}', { n: counts[m.id].fresh }) }}</small></button>
            </td>
            <td class="chm-actions">
              <button type="button" class="ch-btn xs" :disabled="!!monitorRunning" :data-test="`monx-run-${m.id}`" @click="runNow(m)"><i :class="monitorRunning === m.id ? 'ri-loader-4-line spin' : 'ri-play-circle-line'"></i>{{ $t('立即查看') }}</button>
              <button type="button" class="ch-btn xs ghost" :title="ex(m.id).active ? $t('暂停') : $t('启用')" @click="setActive([m.id], !ex(m.id).active)"><i :class="ex(m.id).active ? 'ri-pause-line' : 'ri-play-line'"></i></button>
              <button type="button" class="ch-btn xs ghost" :title="ex(m.id).muted ? $t('取消静音') : $t('静音')" @click="mute(m.id, !ex(m.id).muted)"><i :class="ex(m.id).muted ? 'ri-notification-3-line' : 'ri-notification-off-line'"></i></button>
              <button type="button" class="ch-btn xs ghost" :title="$t('编辑')" @click="openEditor(m)"><i class="ri-edit-line"></i></button>
              <button type="button" class="ch-btn xs ghost danger" :title="$t('删除')" @click="remove([m.id])"><i class="ri-delete-bin-line"></i></button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import { searchUrl, type CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { MonitorInterval, MonitorKind, MonitorTarget } from '../../../../shared/creatorHub/types';
import { inScope, useHub } from '../console/hubContext';
import { accountName, errorMessage, fmtTime, hub as call, serverNotice, platformAccounts, platformName } from '../shared';
import { contextFor, openForUser } from '../pageIo';
import { monitorRunning, runMonitor } from '../monitorRunner';
import { resultError } from '../console/taskRunner';
import type { DetectedTarget, MonitorExtra, MonitorRunSummary } from './labels';

const props = defineProps<{ kind: MonitorKind }>();
const emit = defineEmits<{ (e: 'records', id: string): void }>();

const hub = useHub();
const b = computed(() => hub.boot.value);
const INTERVALS: MonitorInterval[] = [0, 1, 3, 6, 12, 24];

interface ListResp {
  extras: Record<string, MonitorExtra>;
  minIntervalHours: number;
  limits: { screens: number; backfill: number; deepScreens: number; deepMinHours: number };
  counts: Record<string, { total: number; fresh: number }>;
}
const extras = ref<Record<string, MonitorExtra>>({});
const counts = ref<Record<string, { total: number; fresh: number }>>({});
const minInterval = ref(1);
const limits = ref({ screens: 100, backfill: 200, deepScreens: 30, deepMinHours: 6 });

async function refresh(): Promise<void> {
  try {
    const r = await call<ListResp>('monx.list');
    extras.value = r.extras;
    counts.value = r.counts;
    minInterval.value = r.minIntervalHours;
    limits.value = r.limits;
  } catch {
    /* 功能区未就绪：按底座显示 */
  }
}
onMounted(refresh);
watch(() => b.value?.monitors, () => { void refresh(); });

function ex(id: string): MonitorExtra {
  return extras.value[id] || { id, screens: 1, backfill: 0, filters: {}, active: true, muted: false, runs: 0 };
}

const q = ref('');
const groupFilter = ref('');
const tagFilter = ref('');
const all = computed(() => (b.value?.monitors || []).filter((m) => m.kind === props.kind && inScope(hub.platform.value, m.platform)));
const groups = computed(() => [...new Set(all.value.map((m) => ex(m.id).group).filter((g): g is string => !!g))].sort());
const tags = computed(() => [...new Set(all.value.flatMap((m) => ex(m.id).tags || []))].sort());
const list = computed(() => {
  const needle = q.value.trim().toLowerCase();
  return all.value.filter((m) => {
    const e = ex(m.id);
    if (groupFilter.value === '-' ? !!e.group : groupFilter.value && e.group !== groupFilter.value) return false;
    if (tagFilter.value && !(e.tags || []).includes(tagFilter.value)) return false;
    if (!needle) return true;
    return [m.query, e.note, e.group, ...(e.tags || [])].some((x) => String(x || '').toLowerCase().includes(needle));
  });
});

const selected = ref<string[]>([]);
const allSelected = computed(() => list.value.length > 0 && list.value.every((m) => selected.value.includes(m.id)));
function toggleAll(): void {
  selected.value = allSelected.value ? [] : list.value.map((m) => m.id);
}
watch(list, (l) => { selected.value = selected.value.filter((id) => l.some((m) => m.id === id)); });

function intervalLabel(h: number): string {
  return h ? i18nT('每 {n} 小时', { n: h }) : i18nT('只手动');
}
function intervalDisabled(h: number): boolean {
  if (h === 0) return false;
  if (h < minInterval.value) return true;
  return !!editing.value && editing.value.screens > limits.value.deepScreens && h < limits.value.deepMinHours;
}
function filterSummary(id: string): string {
  const f = ex(id).filters;
  const parts: string[] = [];
  if (f.minLikes) parts.push(i18nT('点赞 ≥ {n}', { n: f.minLikes }));
  if (f.minComments) parts.push(i18nT('评论 ≥ {n}', { n: f.minComments }));
  if (f.days) parts.push(i18nT('近 {n} 天', { n: f.days }));
  if (f.media) parts.push(f.media === 'video' ? i18nT('视频') : i18nT('图集'));
  if (f.include?.length) parts.push(i18nT('含：{p0}', { p0: f.include.join(i18nT('、')) }));
  if (f.exclude?.length) parts.push(i18nT('排除：{p0}', { p0: f.exclude.join(i18nT('、')) }));
  return parts.join(' · ');
}
function summaryText(s: MonitorRunSummary): string {
  if (s.stop === 'risk') return i18nT('平台要求验证，已停下');
  const base = s.first
    ? i18nT('首次：读 {s} 屏，回填 {r} 条', { s: s.screens, r: s.recorded })
    : i18nT('读 {s} 屏，新作品 {f} 条，筛掉 {x} 条', { s: s.screens, f: s.fresh, x: s.filtered });
  return s.message && s.stop === 'error' ? `${base} · ${s.message}` : base;
}

// ── 编辑 ──
interface Draft {
  id?: string;
  platform: CreatorPlatformId;
  /** 用哪个账号的浏览器去看（同平台后加的账号；'' = 默认浏览器分区） */
  accountId: string;
  query: string;
  intervalHours: number;
  screens: number;
  backfill: number;
  muted: boolean;
  note: string;
  group: string;
  tags: string;
  filters: { minLikes?: number; minComments?: number; days?: number; media: string; perRunCap?: number; include: string; exclude: string };
}
const editing = ref<Draft | null>(null);
const editMsg = ref('');
const saving = ref(false);
const platformOptions = computed(() => (b.value?.platforms || []).filter((p) => (props.kind === 'profile' ? p.monitor.profile : p.monitor.keyword && !!p.urls.search) && inScope(hub.platform.value, p.id)));
/** 编辑中的平台有几个账号（不止一个才让选） */
const editAccounts = computed(() => (editing.value ? platformAccounts(b.value || null, editing.value.platform).map((a) => ({ ...a, id: a.id || a.platform })) : []));
watch(() => editing.value?.platform, () => { if (editing.value && editing.value.accountId && !editAccounts.value.some((a) => a.id === editing.value!.accountId)) editing.value.accountId = ''; });

function openEditor(m?: MonitorTarget): void {
  editMsg.value = '';
  detectMsg.value = '';
  detectText.value = '';
  if (m) {
    const e = ex(m.id);
    editing.value = {
      id: m.id, platform: m.platform, accountId: m.accountId || '', query: m.query, intervalHours: e.active ? m.intervalHours : e.pausedInterval ?? m.intervalHours, screens: e.screens, backfill: e.backfill,
      muted: e.muted, note: e.note || '', group: e.group || '', tags: (e.tags || []).join(i18nT('，')),
      filters: { ...e.filters, media: e.filters.media || '', include: (e.filters.include || []).join(i18nT('，')), exclude: (e.filters.exclude || []).join(i18nT('，')) },
    };
    return;
  }
  const first = platformOptions.value[0];
  if (!first) {
    hub.toast('warn', i18nT('当前平台视角下没有支持这种监控的平台'));
    return;
  }
  editing.value = {
    platform: first.id, accountId: '', query: '', intervalHours: Math.max(minInterval.value, 6), screens: 1, backfill: 10, muted: false, note: '', group: '', tags: '',
    filters: { media: '', include: '', exclude: '' },
  };
}

async function save(): Promise<void> {
  const d = editing.value;
  if (!d) return;
  saving.value = true;
  editMsg.value = '';
  try {
    await call('monx.save', {
      id: d.id, platform: d.platform, accountId: d.accountId || '', kind: props.kind, query: d.query.trim(), intervalHours: d.intervalHours, screens: d.screens, backfill: d.backfill,
      muted: d.muted, note: d.note, group: d.group, tags: d.tags,
      filters: { ...d.filters, media: d.filters.media || undefined },
    });
    editing.value = null;
    hub.toast('success', i18nT('已保存'));
    await hub.reload();
    await refresh();
  } catch (e) {
    editMsg.value = errorMessage(e);
  } finally {
    saving.value = false;
  }
}

// ── 识别目标（E11） ──
const detectText = ref('');
const detecting = ref(false);
const detectMsg = ref('');
const detectBad = ref(false);
async function detect(): Promise<void> {
  if (!editing.value) return;
  detecting.value = true;
  detectMsg.value = '';
  try {
    const r = await call<DetectedTarget>('monx.detect', { text: detectText.value, platform: editing.value.platform });
    if (r.kind === 'work') {
      detectBad.value = true;
      detectMsg.value = i18nT('这是单条作品的链接，推不出作者主页：请在作品页点进作者主页，复制主页链接再粘贴');
      return;
    }
    if (!platformOptions.value.some((p) => p.id === r.platform)) {
      detectBad.value = true;
      detectMsg.value = i18nT('认出是 {p0} 的主页，但当前平台视角下不能选它：先把顶栏平台切到「全部」', { p0: platformName(r.platform) });
      return;
    }
    editing.value.platform = r.platform;
    editing.value.query = r.url;
    detectBad.value = false;
    detectMsg.value = r.derived ? i18nT('已从作品链接换成作者主页：{p0}', { p0: r.url }) : r.via === 'short' ? i18nT('短链已展开：{p0}', { p0: r.url }) : i18nT('已识别：{p0}', { p0: r.url });
  } catch (e) {
    detectBad.value = true;
    detectMsg.value = errorMessage(e);
  } finally {
    detecting.value = false;
  }
}

// ── 操作 ──
async function setActive(ids: string[], active: boolean): Promise<void> {
  try {
    const r = await call<{ changed: number }>('monx.active', { ids, active });
    hub.toast('success', active ? i18nT('已启用 {n} 条', { n: r.changed }) : i18nT('已暂停 {n} 条', { n: r.changed }));
    selected.value = [];
    await hub.reload();
    await refresh();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
async function mute(id: string, muted: boolean): Promise<void> {
  try {
    await call('monx.mute', { id, muted });
    await refresh();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
async function remove(ids: string[]): Promise<void> {
  if (!ids.length) return;
  if (!(await hub.confirm(i18nT('删除 {n} 条监控？', { n: ids.length }), { danger: true }))) return;
  const withRecords = await hub.confirm(i18nT('连同这些监控记下的作品记录一起删除吗？（选「取消」只删监控，记录保留）'));
  try {
    const r = await call<{ removed: number }>('monx.remove', { ids, withRecords });
    hub.toast('success', i18nT('已删除 {n} 条', { n: r.removed }));
    selected.value = [];
    await hub.reload();
    await refresh();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
async function resume(id: string): Promise<void> {
  try {
    await call('monitor.resume', { id });
    await hub.reload();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
async function openTarget(m: MonitorTarget): Promise<void> {
  const def = b.value?.platforms.find((p) => p.id === m.platform);
  if (!def) return;
  const url = m.kind === 'profile' ? m.query : searchUrl(def, m.query);
  try {
    // 指定了账号的监控在那个账号的浏览器档案里打开
    await openForUser(def.monitorBrowser, m.platform, url, contextFor(m.accountId || m.platform, 'watch'));
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
async function runNow(m: MonitorTarget): Promise<void> {
  const boot = b.value;
  if (!boot) return;
  try {
    const r = await hub.runTask({ type: 'monitor.run', title: i18nT('立即查看：{p0}', { p0: m.query }), platform: m.platform, ...(m.accountId ? { accountId: m.accountId } : {}), ref: m.id, estimateSec: 20 + 10 * ex(m.id).screens, page: props.kind === 'keyword' ? 'collect' : 'monitor' }, async (t) => {
      const res = await runMonitor(boot, m.id, 'manual', undefined, undefined, t);
      if (!res.ran || !res.ok) throw resultError(res.message, res.code);
      return res;
    });
    hub.toast('success', serverNotice(r.message, i18nT('已完成')));
  } catch (e) {
    hub.toast('warn', errorMessage(e));
  } finally {
    await hub.reload();
    await refresh();
  }
}
</script>

<style scoped>
.chm { display: flex; flex-direction: column; gap: 10px; }
.chm-search { width: 240px; }
.chm-narrow { width: auto; min-width: 120px; }
.chm-num { width: 96px; }
.chm-editor h3 { display: flex; align-items: center; gap: 6px; margin: 0 0 8px; font-size: 14px; }
.chm-filters { border: 1px dashed var(--color-border); border-radius: var(--radius-4); padding: 8px 10px; margin: 0; display: flex; flex-direction: column; gap: 8px; }
.chm-filters legend { font-size: 12px; color: var(--color-text-secondary); padding: 0 4px; }
.chm-batch { position: sticky; top: 0; z-index: 3; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 8px 12px; border: 1px solid color-mix(in srgb, var(--color-brand) 40%, var(--color-border)); border-radius: var(--radius-4); background: color-mix(in srgb, var(--color-brand) 6%, var(--color-bg-card)); }
.chm-q { max-width: 320px; }
.chm-q a { display: block; color: var(--color-brand); text-decoration: none; }
.chm-q small { display: block; margin-top: 2px; }
.chm-meta { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
.chm-small { font-size: 12px; }
.chm-actions { white-space: nowrap; }
.ch-btn.danger { color: var(--color-danger); }
tr.off td { opacity: 0.6; }
</style>
