<template>
  <div class="ch-section" data-test="ch-accounts">
    <p class="ch-note">
      <i class="ri-shield-user-line"></i>
      <span>{{ $t('登录由你本人在浏览器里完成（扫码 / 密码 / 验证码），工作台不保存账号密码。内置浏览器按 TotalClaw 账号保存登录状态，同一平台同时只能登录一个账号；YouTube 因 Google 限制在外部 Chrome 里登录。') }}</span>
    </p>
    <div class="ch-row">
      <div class="ch-seg" role="tablist">
        <button v-for="r in regions" :key="r.id" type="button" :class="{ on: region === r.id }" @click="region = r.id">{{ r.label }}</button>
      </div>
      <span class="ch-muted">{{ $t('已登录 {n} / {m} 个平台', { n: loggedCount, m: boot.platforms.length }) }}</span>
    </div>
    <div class="ch-grid">
      <article
        v-for="p in visible"
        :key="p.id"
        class="ch-pcard"
        :class="`is-${statusOf(p.id)}`"
        :data-platform="p.id"
        :data-status="statusOf(p.id)"
      >
        <header>
          <span class="ch-mark" :style="{ background: p.color }">{{ p.mark }}</span>
          <strong>{{ platformName(p.id) }}</strong>
          <em class="ch-chip" :class="statusOf(p.id)">{{ accountStatusLabel(statusOf(p.id)) }}</em>
        </header>
        <p class="ch-pnote">
          {{ boot.accounts[p.id]?.note || (p.browser === 'external' ? $t('在外部 Chrome 里登录') : $t('在右侧内置浏览器里登录')) }}
          <small v-if="boot.accounts[p.id]?.checkedAt">· {{ fmtTime(boot.accounts[p.id]?.checkedAt) }}</small>
        </p>
        <p v-if="cardError[p.id]" class="ch-pnote ch-perr" role="alert" :data-test="`ch-error-${p.id}`"><i class="ri-error-warning-line"></i> {{ cardError[p.id] }}</p>
        <div v-if="p.worksOnProfile" class="ch-row">
          <input
            v-model="profiles[p.id]"
            class="ch-in grow"
            :placeholder="$t('你自己的主页链接（读本账号作品只认它）')"
            :data-test="`ch-profile-${p.id}`"
          />
          <button type="button" class="ch-btn sm" :disabled="!(profiles[p.id] || '').trim()" @click="saveProfile(p)">{{ $t('保存') }}</button>
        </div>
        <ul class="ch-caps">
          <li><i class="ri-film-line"></i>{{ p.worksOnProfile ? $t('作品：读你填写的本人主页') : $t('作品：读创作者后台') }}</li>
          <li><i class="ri-send-plane-line"></i>{{ routeLabel(p.publish) }}</li>
          <li><i class="ri-radar-line"></i>{{ p.monitor.keyword || p.monitor.profile ? $t('支持关键词 / 主页监控') : $t('暂不支持监控（没有网页版公开搜索）') }}</li>
          <li><i class="ri-download-2-line"></i>{{ p.download === 'direct' ? $t('可保存本账号作品') : $t('下载请用平台后台自带功能') }}</li>
        </ul>
        <footer>
          <button type="button" class="ch-btn sm" :data-test="`ch-login-${p.id}`" @click="openLogin(p)"><i class="ri-login-box-line"></i>{{ $t('打开登录页') }}</button>
          <button type="button" class="ch-btn sm pri" :disabled="busy === p.id" :data-test="`ch-check-${p.id}`" @click="check(p)">
            <i :class="busy === p.id ? 'ri-loader-4-line spin' : 'ri-shield-check-line'"></i>{{ $t('检测登录态') }}
          </button>
          <button v-if="statusOf(p.id) !== 'logged_in'" type="button" class="ch-btn sm ghost" @click="confirm(p, 'logged_in')">{{ $t('我已登录') }}</button>
          <button v-else type="button" class="ch-btn sm ghost" @click="confirm(p, 'logged_out')">{{ $t('标记未登录') }}</button>
        </footer>
      </article>
    </div>
    <p v-if="message" class="ch-msg" :class="{ bad: messageBad }" role="status">{{ message }}</p>
  </div>
</template>

<script setup lang="ts">
/**
 * 第 1 步 · 账号矩阵：每个平台一张卡 —— 打开平台登录页（用户本人登录）、按页面检测登录态、页面判断不了时由用户确认。
 * 只读页面上可见的内容判断，不读 Cookie。
 */
import { computed, reactive, ref, watch } from 'vue';
import { t as i18nT } from '../../i18n';
import type { CreatorPlatformDef } from '../../../shared/creatorHub/platforms';
import type { CreatorHubBoot } from '../../../shared/creatorHub/types';
import { accountStatusLabel, errorMessage, fmtTime, hub, platformName, routeLabel, type StepCtl } from './shared';
import { capturePage, contextFor, hasContextTab, openForUser } from './pageIo';

const props = defineProps<{ boot: CreatorHubBoot; ctl: StepCtl }>();
const emit = defineEmits<{ (e: 'changed'): void }>();

const region = ref<'all' | 'cn' | 'global'>('all');
const regions = computed(() => [
  { id: 'all' as const, label: i18nT('全部') },
  { id: 'cn' as const, label: i18nT('国内平台') },
  { id: 'global' as const, label: i18nT('海外平台') },
]);
const visible = computed(() => props.boot.platforms.filter((p) => region.value === 'all' || p.region === region.value));
const loggedCount = computed(() => props.boot.platforms.filter((p) => props.boot.accounts[p.id]?.status === 'logged_in').length);
const busy = ref('');
const message = ref('');
/** 作品在本人主页的平台：本人主页链接（输入框） */
const profiles = reactive<Record<string, string>>({});
watch(() => props.boot.accounts, (acc) => {
  for (const p of props.boot.platforms) if (p.worksOnProfile && profiles[p.id] === undefined) profiles[p.id] = acc[p.id]?.profileUrl || '';
}, { immediate: true });
const messageBad = ref(false);
/** 单个平台打开 / 检测出的错只记在那张卡上：一个平台打不开不算整步失败 */
const cardError = reactive<Record<string, string>>({});

function statusOf(id: string) {
  return props.boot.accounts[id]?.status || 'unknown';
}

function say(text: string, bad = false): void {
  message.value = text;
  messageBad.value = bad;
}

/** 某个平台出错：记在卡上；整步回到「已登录 N 个」或「待执行」，不标失败 */
function platformFailed(p: CreatorPlatformDef, e: unknown): void {
  const msg = errorMessage(e);
  cardError[p.id] = msg;
  say(`${platformName(p.id)}${i18nT('：')}${msg}`, true);
  if (loggedCount.value > 0) props.ctl.done(i18nT('已登录 {n} 个平台', { n: loggedCount.value }));
  else props.ctl.idle?.();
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
    say(i18nT('无法打开 {p0}：{p1}', { p0: platformName(p.id), p1: errorMessage(e) }), true);
  }
}

async function check(p: CreatorPlatformDef): Promise<void> {
  busy.value = p.id;
  delete cardError[p.id];
  props.ctl.start();
  try {
    // 用户可能正在扫码 / 输验证码：已经打开过就读当前页，不把页面跳走
    const ctx = contextFor(p.id);
    const opened = p.browser === 'external' || (await hasContextTab(ctx));
    const page = await capturePage({ browser: p.browser, contextId: ctx, ...(opened ? {} : { url: p.urls.login }), timeoutMs: 15_000 });
    const r = await hub<{ account: { status: string; note?: string }; risk: string }>('account.check', { platform: p.id, page });
    emit('changed');
    say(`${platformName(p.id)}${i18nT('：')}${r.account.note || accountStatusLabel(r.account.status as any)}`, r.account.status !== 'logged_in');
    props.ctl.done(i18nT('已登录 {n} 个平台', { n: loggedCount.value + (r.account.status === 'logged_in' && statusOf(p.id) !== 'logged_in' ? 1 : 0) }));
  } catch (e) {
    platformFailed(p, e);
  } finally {
    busy.value = '';
  }
}

async function saveProfile(p: CreatorPlatformDef): Promise<void> {
  try {
    await hub('account.profile', { platform: p.id, url: (profiles[p.id] || '').trim() });
    emit('changed');
    say(i18nT('已记下你的 {p0} 主页：读本账号作品时只读这个主页', { p0: platformName(p.id) }));
  } catch (e) {
    say(errorMessage(e), true);
  }
}

async function confirm(p: CreatorPlatformDef, status: 'logged_in' | 'logged_out'): Promise<void> {
  try {
    await hub('account.confirm', { platform: p.id, status });
    emit('changed');
    say(status === 'logged_in' ? i18nT('已记下：{p0} 由你确认已登录', { p0: platformName(p.id) }) : i18nT('已记下：{p0} 未登录', { p0: platformName(p.id) }));
  } catch (e) {
    say(errorMessage(e), true);
  }
}
</script>
