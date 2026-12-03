<template>
  <section class="ch-page" data-test="ch-accounts">
    <Teleport defer to="#ch-page-actions">
      <button type="button" class="ch-btn sm" :disabled="!!batchRun" data-test="ch-check-all" @click="batchCheck(visible.map((p) => p.id), true)">
        <i :class="batchRun ? 'ri-loader-4-line spin' : 'ri-shield-check-line'"></i>{{ $t('逐个检测并刷新资料') }}
      </button>
      <button v-if="invalidList.length" type="button" class="ch-btn sm pri" data-test="ch-relogin" @click="startRelogin"><i class="ri-login-circle-line"></i>{{ $t('逐个补登（{n}）', { n: invalidList.length }) }}</button>
    </Teleport>

    <p class="ch-note">
      <i class="ri-shield-user-line"></i>
      <span>{{ $t('登录由你本人在浏览器里完成（扫码 / 密码 / 验证码），工作台不保存账号密码。内置浏览器按 TotalClaw 账号保存登录状态，同一平台同时只能登录一个账号；YouTube 因 Google 限制在外部 Chrome 里登录。') }}</span>
    </p>

    <nav class="ch-tabs" role="tablist">
      <button v-for="t in tabs" :key="t.id" type="button" role="tab" :class="{ on: tab === t.id }" :data-tab="t.id" @click="tab = t.id">{{ t.label }}<small v-if="t.n !== undefined">{{ t.n }}</small></button>
    </nav>

    <!-- A08 连续补登向导 -->
    <div v-if="relogin" class="ch-card ch-relogin" data-test="ch-relogin-wizard">
      <h3><i class="ri-login-circle-line"></i>{{ $t('逐个补登失效账号') }}<small>{{ $t('第 {a} / {b} 个', { a: relogin.index + 1, b: relogin.list.length }) }}</small></h3>
      <div class="ch-steps-inline">
        <em v-for="(id, i) in relogin.list" :key="id" :class="relogin.done.includes(id) ? 'done' : i === relogin.index ? 'running' : ''">{{ platformName(id) }}</em>
      </div>
      <p class="ch-muted">{{ $t('已在浏览器打开 {p0} 的登录页：请你本人扫码或输入验证码完成登录，然后点「检测并下一个」。', { p0: platformName(relogin.list[relogin.index]) }) }}</p>
      <div class="ch-row">
        <button type="button" class="ch-btn sm" @click="openLogin(def(relogin.list[relogin.index]))"><i class="ri-external-link-line"></i>{{ $t('重新打开登录页') }}</button>
        <button type="button" class="ch-btn sm pri" :disabled="busy === relogin.list[relogin.index]" @click="reloginNext(true)"><i class="ri-shield-check-line"></i>{{ $t('检测并下一个') }}</button>
        <button type="button" class="ch-btn sm ghost" @click="reloginNext(false)">{{ $t('跳过这个') }}</button>
        <button type="button" class="ch-btn sm ghost" @click="relogin = null">{{ $t('结束') }}</button>
      </div>
    </div>

    <!-- 账号矩阵 -->
    <template v-if="tab === 'matrix'">
      <div class="ch-row ch-toolbar">
        <input v-model="q" class="ch-in search" :placeholder="$t('搜索平台、备注、标签、昵称')" />
        <div class="ch-seg">
          <button v-for="f in statusFilters" :key="f.id" type="button" :class="{ on: statusFilter === f.id }" :data-filter="f.id" @click="statusFilter = f.id">{{ f.label }}<small>{{ f.n }}</small></button>
        </div>
        <select v-model="groupFilter" class="ch-in narrow" :aria-label="$t('人设组')">
          <option value="">{{ $t('全部人设组') }}</option>
          <option value="-">{{ $t('未分组') }}</option>
          <option v-for="g in b.groups" :key="g.id" :value="g.id">{{ g.name }}</option>
        </select>
        <select v-model="sortKey" class="ch-in narrow" :aria-label="$t('排序')">
          <option value="pinned">{{ $t('置顶优先') }}</option>
          <option value="status">{{ $t('按登录状态') }}</option>
          <option value="followers">{{ $t('按粉丝数') }}</option>
          <option value="checked">{{ $t('按最近检测') }}</option>
        </select>
        <div class="ch-seg">
          <button type="button" :class="{ on: view === 'cards' }" :title="$t('分组卡片')" @click="view = 'cards'"><i class="ri-layout-grid-line"></i></button>
          <button type="button" :class="{ on: view === 'table' }" :title="$t('运维总表')" data-test="ch-view-table" @click="view = 'table'"><i class="ri-table-line"></i></button>
        </div>
      </div>

      <!-- A15 批量操作 -->
      <div v-if="selected.length" class="ch-batchbar" data-test="ch-batchbar">
        <strong>{{ $t('已选 {n} 个', { n: selected.length }) }}</strong>
        <select v-model="batchGroup" class="ch-in narrow">
          <option value="">{{ $t('划到人设组…') }}</option>
          <option value="-">{{ $t('移出分组') }}</option>
          <option v-for="g in b.groups" :key="g.id" :value="g.id">{{ g.name }}</option>
        </select>
        <button type="button" class="ch-btn sm" :disabled="!batchGroup" @click="applyBatch({ groupId: batchGroup === '-' ? '' : batchGroup })">{{ $t('划组') }}</button>
        <input v-model="batchTags" class="ch-in narrow" :placeholder="$t('标签，逗号分隔')" />
        <button type="button" class="ch-btn sm" :disabled="!batchTags.trim()" @click="applyBatch({ addTags: batchTags })">{{ $t('加标签') }}</button>
        <button type="button" class="ch-btn sm" :disabled="!batchTags.trim()" @click="applyBatch({ removeTags: batchTags })">{{ $t('去标签') }}</button>
        <button type="button" class="ch-btn sm" @click="applyBatch({ pinned: true })"><i class="ri-pushpin-line"></i>{{ $t('置顶') }}</button>
        <button type="button" class="ch-btn sm" :disabled="!!batchRun" @click="batchCheck(selected, true)"><i class="ri-shield-check-line"></i>{{ $t('检测并刷新资料') }}</button>
        <button type="button" class="ch-btn sm danger" @click="retireMany(selected)"><i class="ri-delete-bin-line"></i>{{ $t('删除账号记录') }}</button>
        <button type="button" class="ch-btn sm ghost" @click="selected = []">{{ $t('取消选择') }}</button>
      </div>

      <p v-if="batchRun" class="ch-msg" role="status"><i class="ri-loader-4-line spin"></i> {{ batchRun }}</p>

      <template v-if="view === 'cards'">
        <div v-for="g in grouped" :key="g.id" class="ch-sub">
          <h4 class="ch-ghead"><span class="ch-gdot" :style="{ background: g.color }"></span>{{ g.name }}<small v-if="g.purpose">{{ g.purpose }}</small><small>{{ g.items.length }}</small></h4>
          <div class="ch-grid">
            <article
              v-for="p in g.items"
              :key="p.id"
              class="ch-pcard"
              :class="[`is-${statusOf(p.id)}`, { sel: selected.includes(p.id) }]"
              :data-platform="p.id"
              :data-status="statusOf(p.id)"
            >
              <header>
                <input v-model="selected" type="checkbox" :value="p.id" :aria-label="$t('选择')" />
                <span class="ch-mark" :style="{ background: p.color }">{{ p.mark }}</span>
                <strong class="ellipsis">{{ platformName(p.id) }}<small v-if="meta(p.id).alias"> · {{ meta(p.id).alias }}</small></strong>
                <button type="button" class="ch-icon" :class="{ on: meta(p.id).pinned }" :title="meta(p.id).pinned ? $t('取消置顶') : $t('置顶')" @click="setMeta(p.id, { pinned: !meta(p.id).pinned })"><i :class="meta(p.id).pinned ? 'ri-pushpin-fill' : 'ri-pushpin-line'"></i></button>
                <em class="ch-chip" :class="riskOf(p.id) ? 'warn' : statusOf(p.id)">{{ riskOf(p.id) || accountStatusLabel(statusOf(p.id)) }}</em>
              </header>
              <div v-if="profileOf(p.id)" class="ch-profile">
                <strong>{{ profileOf(p.id)!.nickname || '—' }}</strong>
                <span>{{ $t('粉丝') }} <b>{{ fmtNum(profileOf(p.id)!.metrics.followers) }}</b></span>
                <span>{{ $t('获赞') }} <b>{{ fmtNum(profileOf(p.id)!.metrics.likesTotal) }}</b></span>
                <span>{{ $t('作品') }} <b>{{ fmtNum(profileOf(p.id)!.metrics.worksCount) }}</b></span>
                <small v-if="profileOf(p.id)!.unverified.length" class="warn" :title="$t('页面上找不到这些数字，没有采用')">{{ $t('{n} 项未核实', { n: profileOf(p.id)!.unverified.length }) }}</small>
              </div>
              <p class="ch-pnote">
                {{ b.accounts[p.id]?.note || (p.browser === 'external' ? $t('在外部 Chrome 里登录') : $t('在右侧内置浏览器里登录')) }}
                <small v-if="b.accounts[p.id]?.checkedAt">· {{ fmtTime(b.accounts[p.id]?.checkedAt) }}</small>
              </p>
              <!-- A03 小红书 / 海外小红书 主站登录 -->
              <p v-if="p.urls.main" class="ch-pnote">
                <span class="ch-chip" :class="b.accounts[p.id]?.mainStatus || ''">{{ $t('{p0}：{p1}', { p0: $t('主站'), p1: accountStatusLabel(b.accounts[p.id]?.mainStatus) }) }}</span>
                <button type="button" class="ch-btn xs" :disabled="busy === `${p.id}:main`" :data-test="`ch-main-${p.id}`" @click="checkMain(p)">{{ $t('检测主站登录') }}</button>
                <small v-if="b.accounts[p.id]?.mainNote">{{ b.accounts[p.id]?.mainNote }}</small>
              </p>
              <p v-if="cardError[p.id]" class="ch-pnote ch-perr" role="alert" :data-test="`ch-error-${p.id}`"><i class="ri-error-warning-line"></i> {{ cardError[p.id] }}</p>
              <div class="ch-tagrow">
                <span v-if="groupOf(p.id)" class="ch-chip" :style="{ background: `${groupOf(p.id)!.color}22`, color: groupOf(p.id)!.color }">{{ groupOf(p.id)!.name }}</span>
                <span v-for="t in meta(p.id).tags || []" :key="t" class="ch-chip">#{{ t }}</span>
                <button type="button" class="ch-btn xs ghost" @click="editMeta(p.id)"><i class="ri-edit-line"></i>{{ $t('备注 / 标签') }}</button>
              </div>
              <div v-if="p.worksOnProfile" class="ch-row">
                <input v-model="profiles[p.id]" class="ch-in grow" :placeholder="$t('你自己的主页链接（读本账号作品只认它）')" :data-test="`ch-profile-${p.id}`" />
                <button type="button" class="ch-btn sm" :disabled="!(profiles[p.id] || '').trim()" @click="saveProfile(p)">{{ $t('保存') }}</button>
              </div>
              <footer>
                <button type="button" class="ch-btn sm" :data-test="`ch-login-${p.id}`" @click="openLogin(p)"><i class="ri-login-box-line"></i>{{ $t('打开登录页') }}</button>
                <button type="button" class="ch-btn sm pri" :disabled="busy === p.id" :data-test="`ch-check-${p.id}`" @click="check(p)">
                  <i :class="busy === p.id ? 'ri-loader-4-line spin' : 'ri-shield-check-line'"></i>{{ $t('检测登录态') }}
                </button>
                <button type="button" class="ch-btn sm" :disabled="busy === `${p.id}:profile` || statusOf(p.id) !== 'logged_in'" :data-test="`ch-refresh-${p.id}`" @click="refreshProfile(p)"><i class="ri-user-shared-line"></i>{{ $t('刷新资料') }}</button>
                <button type="button" class="ch-btn sm ghost" :title="$t('打开这个账号的浏览器页面，你可以在里面手动操作')" @click="openAccountBrowser(p)"><i class="ri-window-line"></i>{{ $t('打开账号浏览器') }}</button>
                <button v-if="statusOf(p.id) !== 'logged_in'" type="button" class="ch-btn sm ghost" @click="confirmLogin(p, 'logged_in')">{{ $t('我已登录') }}</button>
                <button v-else type="button" class="ch-btn sm ghost" @click="confirmLogin(p, 'logged_out')">{{ $t('标记未登录') }}</button>
              </footer>
            </article>
          </div>
        </div>
        <p v-if="!filtered.length" class="ch-empty">{{ $t('没有符合筛选条件的账号') }}</p>
      </template>

      <!-- A13 密集运维总表 -->
      <div v-else class="ch-table-wrap" data-test="ch-ops-table">
        <table class="ch-table compact">
          <thead>
            <tr>
              <th><input type="checkbox" :checked="selected.length === filtered.length && filtered.length > 0" @change="selected = ($event.target as HTMLInputElement).checked ? filtered.map((p) => p.id) : []" /></th>
              <th>{{ $t('平台') }}</th><th>{{ $t('备注') }}</th><th>{{ $t('人设组') }}</th><th>{{ $t('标签') }}</th><th>{{ $t('登录') }}</th><th>{{ $t('主站') }}</th>
              <th>{{ $t('昵称') }}</th><th>{{ $t('粉丝') }}</th><th>{{ $t('7 天净增') }}</th><th>{{ $t('风控') }}</th><th>{{ $t('最近检测') }}</th><th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in sorted" :key="p.id" :data-platform="p.id">
              <td><input v-model="selected" type="checkbox" :value="p.id" /></td>
              <td><span class="ch-mark sm" :style="{ background: p.color }">{{ p.mark }}</span> {{ platformName(p.id) }}<i v-if="meta(p.id).pinned" class="ri-pushpin-fill pin"></i></td>
              <td>{{ meta(p.id).alias || '—' }}</td>
              <td>{{ groupOf(p.id)?.name || '—' }}</td>
              <td>{{ (meta(p.id).tags || []).join($t('、')) || '—' }}</td>
              <td><span class="ch-chip" :class="statusOf(p.id)">{{ accountStatusLabel(statusOf(p.id)) }}</span></td>
              <td>{{ p.urls.main ? accountStatusLabel(b.accounts[p.id]?.mainStatus) : '—' }}</td>
              <td>{{ profileOf(p.id)?.nickname || '—' }}</td>
              <td>{{ fmtNum(profileOf(p.id)?.metrics.followers) }}</td>
              <td>{{ delta(p.id) }}</td>
              <td>{{ riskOf(p.id) || '—' }}</td>
              <td>{{ fmtTime(b.accounts[p.id]?.checkedAt) }}</td>
              <td class="ops">
                <button type="button" class="ch-btn xs" :disabled="busy === p.id" @click="check(p)">{{ $t('检测') }}</button>
                <button type="button" class="ch-btn xs" :disabled="statusOf(p.id) !== 'logged_in'" @click="refreshProfile(p)">{{ $t('资料') }}</button>
                <button type="button" class="ch-btn xs ghost" @click="openLogin(p)">{{ $t('登录') }}</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="message" class="ch-msg" :class="{ bad: messageBad }" role="status">{{ message }}</p>
    </template>

    <!-- A11 人设组 -->
    <div v-else-if="tab === 'groups'" class="ch-cols">
      <div class="ch-card">
        <h3><i class="ri-team-line"></i>{{ editingGroup.id ? $t('编辑人设组') : $t('新建人设组') }}</h3>
        <div class="ch-form">
          <label class="ch-field"><span>{{ $t('组名') }}</span><input v-model="editingGroup.name" class="ch-in" :placeholder="$t('如「露营博主」')" data-test="ch-group-name" /></label>
          <label class="ch-field"><span>{{ $t('用途') }}</span><input v-model="editingGroup.purpose" class="ch-in" :placeholder="$t('如「同一人设的抖音 + 小红书 + B 站号」')" /></label>
          <label class="ch-field"><span>{{ $t('色标') }}</span><input v-model="editingGroup.color" type="color" class="ch-color" /></label>
          <div class="ch-row">
            <button type="button" class="ch-btn pri" :disabled="!editingGroup.name.trim()" data-test="ch-group-save" @click="saveGroup">{{ $t('保存') }}</button>
            <button v-if="editingGroup.id" type="button" class="ch-btn ghost" @click="resetGroup">{{ $t('取消') }}</button>
          </div>
        </div>
        <p class="ch-muted">{{ $t('把同一人设的多平台账号归一组，概览、筛选、批量操作都能按组来。分配代理、切换内核这类功能不提供。') }}</p>
      </div>
      <div class="ch-card">
        <h3><i class="ri-list-unordered"></i>{{ $t('已有人设组') }}<small>{{ b.groups.length }}</small></h3>
        <ul class="ch-list">
          <li v-for="g in b.groups" :key="g.id">
            <span class="ch-gdot" :style="{ background: g.color }"></span>
            <strong>{{ g.name }}</strong>
            <span class="grow ellipsis ch-muted">{{ g.purpose || '' }}</span>
            <span class="ch-chip">{{ $t('{n} 个账号', { n: countInGroup(g.id) }) }}</span>
            <button type="button" class="ch-btn xs" @click="editGroup(g)">{{ $t('编辑') }}</button>
            <button type="button" class="ch-btn xs ghost" @click="removeGroup(g.id, g.name)">{{ $t('删除') }}</button>
          </li>
        </ul>
        <p v-if="!b.groups.length" class="ch-empty">{{ $t('还没有人设组') }}</p>
      </div>
    </div>

    <!-- A14 浏览器运行墙 -->
    <div v-else-if="tab === 'browsers'" class="ch-card" data-test="ch-browser-wall">
      <h3>
        <i class="ri-window-2-line"></i>{{ $t('本工作台打开的平台页面') }}<small>{{ openTabs.length }}</small>
        <span class="grow"></span>
        <button type="button" class="ch-btn sm" @click="refreshTabs"><i class="ri-refresh-line"></i>{{ $t('刷新') }}</button>
        <button type="button" class="ch-btn sm danger" :disabled="!openTabs.length" @click="closeAllTabs"><i class="ri-close-circle-line"></i>{{ $t('一键全关') }}</button>
      </h3>
      <ul class="ch-list">
        <li v-for="t in openTabs" :key="t.id">
          <span class="ch-chip">{{ tabPlatform(t.contextId) }}</span>
          <strong class="grow ellipsis">{{ t.title || t.url }}</strong>
          <small class="ellipsis url">{{ t.url }}</small>
          <i v-if="t.loading" class="ri-loader-4-line spin"></i>
          <button type="button" class="ch-btn xs" @click="activateTab(t.id)">{{ $t('切到这个页面') }}</button>
          <button type="button" class="ch-btn xs ghost" @click="closeTab(t.id)">{{ $t('关闭') }}</button>
        </li>
      </ul>
      <p v-if="!openTabs.length" class="ch-empty">{{ $t('现在没有打开的平台页面') }}</p>
      <p class="ch-muted">{{ $t('YouTube 在外部 Chrome 里，请直接在那个窗口里关闭。') }}</p>
    </div>

    <!-- A23 账号级操作日志 -->
    <div v-else-if="tab === 'log'" class="ch-card" data-test="ch-account-log">
      <h3><i class="ri-history-line"></i>{{ $t('账号操作日志') }}<small>{{ hub.platform.value === 'all' ? $t('全部平台') : platformName(hub.platform.value) }}</small></h3>
      <div class="ch-row">
        <select v-model="logKind" class="ch-in narrow">
          <option value="">{{ $t('全部动作') }}</option>
          <option v-for="k in logKinds" :key="k" :value="k">{{ auditKindLabel(k) }}</option>
        </select>
      </div>
      <div class="ch-table-wrap">
        <table class="ch-table compact">
          <thead><tr><th>{{ $t('时间') }}</th><th>{{ $t('平台') }}</th><th>{{ $t('动作') }}</th><th>{{ $t('结果') }}</th><th>{{ $t('通道') }}</th><th>{{ $t('风险信号') }}</th></tr></thead>
          <tbody>
            <tr v-for="(a, i) in accountLog" :key="i">
              <td>{{ fmtTime(a.at) }}</td>
              <td>{{ a.platform ? platformName(a.platform) : '—' }}</td>
              <td>{{ auditKindLabel(a.kind) }}</td>
              <td class="title">{{ a.result }}</td>
              <td>{{ a.channel }}</td>
              <td><span v-if="a.risk" class="ch-chip failed">{{ a.risk }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="!accountLog.length" class="ch-empty">{{ $t('还没有记录') }}</p>
    </div>

    <!-- Z04 平台能力一览 -->
    <div v-else class="ch-table-wrap" data-test="ch-capabilities">
      <table class="ch-table">
        <thead><tr><th>{{ $t('平台') }}</th><th>{{ $t('登录在') }}</th><th>{{ $t('本账号作品') }}</th><th>{{ $t('发布路线') }}</th><th>{{ $t('关键词采集') }}</th><th>{{ $t('主页监控') }}</th><th>{{ $t('作品保存') }}</th></tr></thead>
        <tbody>
          <tr v-for="p in visible" :key="p.id">
            <td><span class="ch-mark sm" :style="{ background: p.color }">{{ p.mark }}</span> {{ platformName(p.id) }}</td>
            <td>{{ p.browser === 'external' ? $t('外部 Chrome') : $t('内置浏览器') }}</td>
            <td>{{ p.worksOnProfile ? $t('读你填写的本人主页') : $t('读创作者后台') }}</td>
            <td>{{ routeLabel(p.publish) }}</td>
            <td>{{ p.monitor.keyword ? '✓' : '—' }}</td>
            <td>{{ p.monitor.profile ? '✓' : '—' }}</td>
            <td>{{ p.download === 'direct' ? $t('可保存本账号作品') : $t('下载请用平台后台自带功能') }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script setup lang="ts">
/**
 * 平台账号（A03 A05 A08 A09 A11–A15 A18 A19 A21 A23，Z04）。
 * 登录由用户本人完成；只按页面可见内容判断登录态、读资料，数字回原文核对。批量动作一次一个平台、不并发。
 */
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import type { CreatorPlatformDef, CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { AccountMeta, PersonaGroup } from '../../../../shared/creatorHub/types';
import { followerDelta } from '../../../../shared/creatorHub/stats';
import { inScope, useHub } from '../console/hubContext';
import { accountStatusLabel, errorMessage, fmtNum, fmtTime, hub as call, platformName, routeLabel } from '../shared';
import { openForUser, contextFor } from '../pageIo';
import { checkLoginOnce, checkMainLoginOnce, readProfileOnce } from '../accountRunner';
import { auditKindLabel } from '../console/auditLabels';

const hub = useHub();
const b = computed(() => hub.boot.value!);

type Tab = 'matrix' | 'groups' | 'browsers' | 'log' | 'caps';
const tab = ref<Tab>('matrix');
const view = ref<'cards' | 'table'>('cards');
const q = ref('');
const statusFilter = ref<'all' | 'logged_in' | 'logged_out' | 'unknown' | 'risk'>('all');
const groupFilter = ref('');
const sortKey = ref<'pinned' | 'status' | 'followers' | 'checked'>('pinned');
const selected = ref<CreatorPlatformId[]>([]);
const batchGroup = ref('');
const batchTags = ref('');
const busy = ref('');
const batchRun = ref('');
const message = ref('');
const messageBad = ref(false);
const cardError = reactive<Record<string, string>>({});
const profiles = reactive<Record<string, string>>({});

watch(() => b.value.accounts, (acc) => {
  for (const p of b.value.platforms) if (p.worksOnProfile && profiles[p.id] === undefined) profiles[p.id] = acc[p.id]?.profileUrl || '';
}, { immediate: true });

const visible = computed(() => b.value.platforms.filter((p) => inScope(hub.platform.value, p.id)));
const statusOf = (id: string) => b.value.accounts[id]?.status || 'unknown';
const meta = (id: string): AccountMeta => b.value.accountMeta[id] || {};
const groupOf = (id: string): PersonaGroup | undefined => b.value.groups.find((g) => g.id === meta(id).groupId);
const profileOf = (id: string) => b.value.profiles[id];
function riskOf(id: string): string {
  const r = b.value.risk[id];
  if (!r || r.level <= 0) return '';
  return r.needsManual ? i18nT('风控：等你解除') : i18nT('风控冷却中');
}
function delta(id: CreatorPlatformId): string {
  const d = followerDelta(b.value.followerSnapshots, id, 7, Date.now());
  return d === null ? '—' : d > 0 ? `+${fmtNum(d)}` : d < 0 ? `-${fmtNum(-d)}` : '0';
}

const tabs = computed(() => [
  { id: 'matrix' as Tab, label: i18nT('账号矩阵'), n: visible.value.length },
  { id: 'groups' as Tab, label: i18nT('人设组'), n: b.value.groups.length },
  { id: 'browsers' as Tab, label: i18nT('打开的页面'), n: openTabs.value.length || undefined },
  { id: 'log' as Tab, label: i18nT('操作日志') },
  { id: 'caps' as Tab, label: i18nT('平台能力') },
]);

const statusFilters = computed(() => {
  const list = visible.value;
  return [
    { id: 'all' as const, label: i18nT('全部'), n: list.length },
    { id: 'logged_in' as const, label: i18nT('已登录'), n: list.filter((p) => statusOf(p.id) === 'logged_in').length },
    { id: 'logged_out' as const, label: i18nT('未登录'), n: list.filter((p) => statusOf(p.id) === 'logged_out').length },
    { id: 'unknown' as const, label: i18nT('未检测'), n: list.filter((p) => statusOf(p.id) === 'unknown').length },
    { id: 'risk' as const, label: i18nT('风控中'), n: list.filter((p) => riskOf(p.id)).length },
  ];
});

const filtered = computed(() => {
  const needle = q.value.trim().toLowerCase();
  return visible.value.filter((p) => {
    if (statusFilter.value === 'risk' ? !riskOf(p.id) : statusFilter.value !== 'all' && statusOf(p.id) !== statusFilter.value) return false;
    if (groupFilter.value === '-' ? !!meta(p.id).groupId : groupFilter.value && meta(p.id).groupId !== groupFilter.value) return false;
    if (!needle) return true;
    const hay = [platformName(p.id), p.id, meta(p.id).alias, ...(meta(p.id).tags || []), profileOf(p.id)?.nickname, groupOf(p.id)?.name].join(' ').toLowerCase();
    return hay.includes(needle);
  });
});

const STATUS_RANK: Record<string, number> = { logged_out: 0, unknown: 1, logged_in: 2 };
const sorted = computed(() => [...filtered.value].sort((x, y) => {
  switch (sortKey.value) {
    case 'status': return (STATUS_RANK[statusOf(x.id)] ?? 1) - (STATUS_RANK[statusOf(y.id)] ?? 1);
    case 'followers': return (profileOf(y.id)?.metrics.followers ?? -1) - (profileOf(x.id)?.metrics.followers ?? -1);
    case 'checked': return (b.value.accounts[y.id]?.checkedAt || 0) - (b.value.accounts[x.id]?.checkedAt || 0);
    default: return Number(!!meta(y.id).pinned) - Number(!!meta(x.id).pinned);
  }
}));

const grouped = computed(() => {
  const out: Array<{ id: string; name: string; color: string; purpose?: string; items: CreatorPlatformDef[] }> = [];
  for (const g of b.value.groups) {
    const items = sorted.value.filter((p) => meta(p.id).groupId === g.id);
    if (items.length) out.push({ id: g.id, name: g.name, color: g.color, purpose: g.purpose, items });
  }
  const rest = sorted.value.filter((p) => !groupOf(p.id));
  if (rest.length) out.push({ id: '-', name: b.value.groups.length ? i18nT('未分组') : i18nT('全部账号'), color: 'var(--color-border)', items: rest });
  return out;
});

const invalidList = computed(() => visible.value.filter((p) => statusOf(p.id) === 'logged_out').map((p) => p.id));
const def = (id: CreatorPlatformId) => b.value.platforms.find((p) => p.id === id)!;

function say(text: string, bad = false): void {
  message.value = text;
  messageBad.value = bad;
}

async function openLogin(p: CreatorPlatformDef): Promise<void> {
  delete cardError[p.id];
  try {
    await openForUser(p.browser, p.id, p.urls.login);
    say(p.browser === 'external'
      ? i18nT('{p0} 已在弹出的 Chrome 窗口打开，请你本人完成登录，然后回来点「检测登录态」', { p0: platformName(p.id) })
      : i18nT('{p0} 已在右侧内置浏览器打开，请你本人完成登录，然后回来点「检测登录态」', { p0: platformName(p.id) }));
  } catch (e) {
    cardError[p.id] = errorMessage(e);
  }
}

/** A21 打开账号浏览器：创作者后台首页（作品在本人主页的平台打开本人主页） */
async function openAccountBrowser(p: CreatorPlatformDef): Promise<void> {
  const url = p.worksOnProfile ? b.value.accounts[p.id]?.profileUrl || p.urls.login : p.urls.profile || p.urls.works || p.urls.login;
  try {
    await openForUser(p.browser, p.id, url);
  } catch (e) {
    cardError[p.id] = errorMessage(e);
  }
}

async function check(p: CreatorPlatformDef): Promise<boolean> {
  busy.value = p.id;
  delete cardError[p.id];
  try {
    const r = await hub.runTask({ type: 'login.check', title: i18nT('检测登录态：{p0}', { p0: platformName(p.id) }), platform: p.id, estimateSec: 15, page: 'accounts' }, async (t) => {
      t.stage(i18nT('读取页面'));
      return checkLoginOnce(p);
    });
    // 结果（状态 + 说明，例如「页面是空白的，查网络 / 代理」）已经写在这个平台的卡片上，卡片视图里不在底部状态行再说一遍；
    // 运维总表没有说明列，才在状态行给出来
    if (view.value === 'table') say(`${platformName(p.id)}：${r.account.note || accountStatusLabel(r.account.status)}`, r.account.status !== 'logged_in');
    return r.account.status === 'logged_in';
  } catch (e) {
    cardError[p.id] = errorMessage(e);
    return false;
  } finally {
    busy.value = '';
    await hub.reload();
  }
}

async function checkMain(p: CreatorPlatformDef): Promise<void> {
  busy.value = `${p.id}:main`;
  delete cardError[p.id];
  try {
    await hub.runTask({ type: 'login.main', title: i18nT('检测主站登录：{p0}', { p0: platformName(p.id) }), platform: p.id, estimateSec: 15, page: 'accounts' }, () => checkMainLoginOnce(p));
  } catch (e) {
    cardError[p.id] = errorMessage(e);
  } finally {
    busy.value = '';
    await hub.reload();
  }
}

async function refreshProfile(p: CreatorPlatformDef): Promise<boolean> {
  busy.value = `${p.id}:profile`;
  delete cardError[p.id];
  try {
    const prof = await hub.runTask({ type: 'profile.read', title: i18nT('刷新资料：{p0}', { p0: platformName(p.id) }), platform: p.id, estimateSec: 25, page: 'accounts' }, async (t) => {
      t.stage(i18nT('读取页面'));
      return readProfileOnce(p);
    });
    say(i18nT('{p0}：粉丝 {n}{u}', { p0: platformName(p.id), n: fmtNum(prof.metrics.followers), u: prof.unverified.length ? i18nT('（{k} 项页面上找不到，未采用）', { k: prof.unverified.length }) : '' }));
    return true;
  } catch (e) {
    cardError[p.id] = errorMessage(e);
    return false;
  } finally {
    busy.value = '';
    await hub.reload();
  }
}

/** A18 批量顺序探活 / 刷新资料：一次一个平台，不并发；风控中的跳过 */
async function batchCheck(ids: CreatorPlatformId[], withProfile: boolean): Promise<void> {
  const list = ids.filter((id) => !riskOf(id));
  const skipped = ids.length - list.length;
  let ok = 0;
  for (let i = 0; i < list.length; i += 1) {
    const p = def(list[i]);
    batchRun.value = i18nT('正在检测 {p0}（{a} / {b}）', { p0: platformName(p.id), a: i + 1, b: list.length });
    const logged = await check(p);
    if (logged) ok += 1;
    if (logged && withProfile) await refreshProfile(p);
  }
  batchRun.value = '';
  say(i18nT('检测完成：{a} 个已登录{s}', { a: ok, s: skipped ? i18nT('，{n} 个风控中已跳过', { n: skipped }) : '' }));
}

async function confirmLogin(p: CreatorPlatformDef, status: 'logged_in' | 'logged_out'): Promise<void> {
  try {
    await call('account.confirm', { platform: p.id, status });
    await hub.reload();
  } catch (e) {
    say(errorMessage(e), true);
  }
}

async function saveProfile(p: CreatorPlatformDef): Promise<void> {
  try {
    await call('account.profile', { platform: p.id, url: (profiles[p.id] || '').trim() });
    await hub.reload();
    say(i18nT('已记下你的 {p0} 主页：读本账号作品时只读这个主页', { p0: platformName(p.id) }));
  } catch (e) {
    say(errorMessage(e), true);
  }
}

async function setMeta(id: CreatorPlatformId, patch: Partial<AccountMeta>): Promise<void> {
  try {
    await call('account.meta', { platform: id, patch });
    await hub.reload();
  } catch (e) {
    say(errorMessage(e), true);
  }
}

async function editMeta(id: CreatorPlatformId): Promise<void> {
  const alias = await hub.prompt(i18nT('{p0} 的备注（如「主号」「采集小号」）', { p0: platformName(id) }), meta(id).alias || '');
  if (alias === null) return;
  const tags = await hub.prompt(i18nT('标签，逗号分隔（最多 8 个）'), (meta(id).tags || []).join(', '));
  if (tags === null) return;
  await setMeta(id, { alias, tags: tags as any });
}

async function applyBatch(op: Record<string, unknown>): Promise<void> {
  try {
    const r = await call<{ count: number }>('account.batch', { platforms: selected.value, op });
    batchTags.value = '';
    batchGroup.value = '';
    await hub.reload();
    say(i18nT('已更新 {n} 个账号', { n: r.count }));
  } catch (e) {
    say(errorMessage(e), true);
  }
}

/** A19 删除账号记录（退役）：登录记录与资料删掉，作品 / 评论 / 发布等历史保留 */
async function retireMany(ids: CreatorPlatformId[]): Promise<void> {
  const ok = await hub.confirm(i18nT('删除 {n} 个账号的登录记录与资料？作品、评论、发布等历史数据会保留；浏览器里的登录状态不受影响。', { n: ids.length }), { danger: true });
  if (!ok) return;
  for (const id of ids) {
    try { await call('account.retire', { platform: id }); } catch (e) { say(errorMessage(e), true); }
  }
  selected.value = [];
  await hub.reload();
}

// ── A08 连续补登 ──
const relogin = ref<{ list: CreatorPlatformId[]; index: number; done: CreatorPlatformId[] } | null>(null);
async function startRelogin(): Promise<void> {
  if (!invalidList.value.length) return;
  relogin.value = { list: [...invalidList.value], index: 0, done: [] };
  await openLogin(def(relogin.value.list[0]));
}
async function reloginNext(checkFirst: boolean): Promise<void> {
  const r = relogin.value;
  if (!r) return;
  const id = r.list[r.index];
  if (checkFirst) {
    const ok = await check(def(id));
    if (!ok) {
      say(i18nT('{p0} 还没有登录成功，请在浏览器里完成登录后再点一次', { p0: platformName(id) }), true);
      return;
    }
    r.done.push(id);
  }
  if (r.index + 1 >= r.list.length) {
    say(i18nT('补登结束：{a} / {b} 个已恢复', { a: r.done.length, b: r.list.length }));
    relogin.value = null;
    return;
  }
  r.index += 1;
  await openLogin(def(r.list[r.index]));
}

// ── A11 人设组 ──
const editingGroup = reactive({ id: '', name: '', purpose: '', color: '#6366f1' });
function resetGroup(): void {
  Object.assign(editingGroup, { id: '', name: '', purpose: '', color: '#6366f1' });
}
function editGroup(g: PersonaGroup): void {
  Object.assign(editingGroup, { id: g.id, name: g.name, purpose: g.purpose || '', color: g.color });
}
async function saveGroup(): Promise<void> {
  try {
    await call('group.save', { ...editingGroup });
    resetGroup();
    await hub.reload();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
async function removeGroup(id: string, name: string): Promise<void> {
  if (!(await hub.confirm(i18nT('删除人设组「{p0}」？组里的账号会变成未分组。', { p0: name }), { danger: true }))) return;
  await call('group.remove', { id });
  await hub.reload();
}
const countInGroup = (gid: string) => Object.values(b.value.accountMeta).filter((m) => m.groupId === gid).length;

// ── A14 浏览器运行墙 ──
interface TabInfo { id: string; contextId: string; title: string; url: string; loading: boolean }
const openTabs = ref<TabInfo[]>([]);
async function refreshTabs(): Promise<void> {
  try {
    const snap = await (window as any).electronAPI?.browserTabs?.list?.();
    openTabs.value = (Array.isArray(snap?.tabs) ? snap.tabs : []).filter((t: TabInfo) => /^creator-hub-/.test(String(t.contextId || '')));
  } catch {
    openTabs.value = [];
  }
}
function tabPlatform(contextId: string): string {
  const id = String(contextId).replace(/^creator-hub-/, '').replace(/-main$/, '');
  if (id === 'watch') return i18nT('监控 / 采集');
  return b.value.platforms.some((p) => p.id === id) ? platformName(id) : id;
}
async function activateTab(id: string): Promise<void> {
  await (window as any).electronAPI?.browserTabs?.activate?.(id);
  await (window as any).electronAPI?.browserTabs?.setVisible?.(true);
}
async function closeTab(id: string): Promise<void> {
  await (window as any).electronAPI?.browserTabs?.close?.(id);
  await refreshTabs();
}
async function closeAllTabs(): Promise<void> {
  if (!(await hub.confirm(i18nT('关闭本工作台打开的 {n} 个平台页面？登录状态会保留。', { n: openTabs.value.length })))) return;
  for (const t of openTabs.value) {
    try { await (window as any).electronAPI?.browserTabs?.close?.(t.id); } catch { /* 已经关了 */ }
  }
  await refreshTabs();
}
watch(tab, (t) => { if (t === 'browsers') void refreshTabs(); });

// ── A23 账号级操作日志 ──
const ACCOUNT_KINDS = ['login.check', 'login.confirm', 'login.main', 'profile.read', 'account.batch', 'account.retire', 'risk.stop', 'risk.recover', 'risk.probe', 'risk.clear'];
const logKind = ref('');
const logKinds = ACCOUNT_KINDS;
const accountLog = computed(() => b.value.audit
  .filter((a) => ACCOUNT_KINDS.includes(a.kind) && (!logKind.value || a.kind === logKind.value) && (hub.platform.value === 'all' || a.platform === hub.platform.value))
  .slice(0, 200)
  .map((a) => {
    const detail = String(a.detail || '');
    const risk = /risk:([^\s·]+)/.exec(detail)?.[1] || (a.kind === 'risk.stop' ? detail.split(' · ')[0] : '');
    const p = a.platform ? b.value.platforms.find((x) => x.id === a.platform) : undefined;
    return { ...a, result: detail.replace(/\s*·\s*risk:[^\s·]+/, ''), risk, channel: p ? (p.browser === 'external' ? i18nT('外部 Chrome') : i18nT('内置浏览器')) : '—' };
  }));

// 概览「检测全部登录态」/ 告警「登录失效」带过来的动作
onMounted(() => {
  const qy = hub.query.value;
  if (qy.filter === 'logged_out') statusFilter.value = 'logged_out';
  if (qy.action === 'checkAll') void batchCheck(visible.value.map((p) => p.id), true);
  if (qy.tab && ['matrix', 'groups', 'browsers', 'log', 'caps'].includes(qy.tab)) tab.value = qy.tab as Tab;
  void refreshTabs();
});

// contextFor 保留引用：运行墙按它的命名规则识别本工作台的标签
void contextFor;
</script>

<style scoped>
.ch-toolbar .search { width: 220px; }
.ch-in.narrow { width: auto; min-width: 120px; }
.ch-batchbar { position: sticky; top: 0; z-index: 3; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 8px 12px; border: 1px solid color-mix(in srgb, var(--color-brand) 40%, var(--color-border)); border-radius: var(--radius-4); background: color-mix(in srgb, var(--color-brand) 6%, var(--color-bg-card)); }
.ch-btn.danger { color: var(--color-danger); }
.ch-btn.danger:hover:not(:disabled) { border-color: var(--color-danger); color: var(--color-danger); }
.ch-pcard.sel { box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-brand) 35%, transparent); }
.ch-pcard header strong small { font-weight: 400; color: var(--color-text-secondary); }
.ch-icon { border: 0; background: transparent; color: var(--color-text-secondary); cursor: pointer; padding: 2px; font-size: 15px; }
.ch-icon.on { color: var(--color-brand); }
.ch-profile { display: flex; flex-wrap: wrap; gap: 4px 12px; align-items: baseline; font-size: 12.5px; }
.ch-profile b { font-variant-numeric: tabular-nums; }
.ch-profile small.warn { color: var(--color-warning); }
.ch-tagrow { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
.ch-ghead { display: flex; align-items: center; gap: 8px; margin: 6px 0 0; }
.ch-ghead small { color: var(--color-text-secondary); font-weight: 400; }
.ch-gdot { width: 10px; height: 10px; border-radius: 3px; display: inline-block; flex: 0 0 auto; }
.ch-color { width: 48px; height: 30px; border: 1px solid var(--color-border); border-radius: var(--radius-4); padding: 2px; background: var(--color-bg-card); }
.ch-relogin { border-color: color-mix(in srgb, var(--color-warning) 50%, var(--color-border)); position: sticky; top: 0; z-index: 4; }
.pin { color: var(--color-brand); margin-inline-start: 4px; }
.url { max-width: 280px; color: var(--color-text-secondary); }
</style>
