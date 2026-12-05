<template>
  <section class="ch-page" data-test="ch-notify">
    <nav class="ch-tabs" role="tablist">
      <button v-for="t in tabs" :key="t.id" type="button" role="tab" :class="{ on: tab === t.id }" :data-tab="t.id" @click="tab = t.id">{{ t.label }}<small v-if="t.n">{{ t.n }}</small></button>
    </nav>

    <!-- W01 W02 提醒渠道与事件 -->
    <template v-if="tab === 'channels'">
      <div class="ch-cols">
        <div class="ch-card">
          <h3><i class="ri-notification-3-line"></i>{{ $t('提醒哪些事') }}</h3>
          <label v-for="e in NOTIFY_EVENTS" :key="e" class="ch-check" :data-event="e">
            <input type="checkbox" :checked="b.settings.notifyEvents?.[e] !== false" @change="toggleEvent(e, ($event.target as HTMLInputElement).checked)" />
            <strong>{{ eventLabel(e) }}</strong><small class="ch-muted">{{ eventHint(e) }}</small>
          </label>
          <p class="ch-muted">{{ $t('同一件事 30 分钟内只提醒一次。弹幕提醒算在「新评论」里。') }}</p>
        </div>
        <div class="ch-card">
          <h3>
            <i class="ri-broadcast-line"></i>{{ $t('提醒渠道') }}
            <span class="grow"></span>
            <button type="button" class="ch-btn sm" :disabled="!b.notify.channels.some((c) => c.enabled)" @click="testAll"><i class="ri-send-plane-line"></i>{{ $t('全部发一条测试') }}</button>
          </h3>
          <ul class="ch-list">
            <li v-for="c in b.notify.channels" :key="c.id" :data-channel="c.kind">
              <span class="ch-chip">{{ kindLabel(c.kind) }}</span>
              <strong class="grow ellipsis">{{ c.name }}<small v-if="c.url" class="ch-muted"> · {{ c.url }}</small></strong>
              <label class="ch-switch"><input type="checkbox" :checked="c.enabled" @change="toggleChannel(c, ($event.target as HTMLInputElement).checked)" />{{ c.enabled ? $t('开') : $t('关') }}</label>
              <button type="button" class="ch-btn xs" @click="test(c.id)">{{ $t('测试') }}</button>
              <button v-if="c.kind !== 'desktop'" type="button" class="ch-btn xs" @click="edit(c)">{{ $t('编辑') }}</button>
              <button v-if="c.kind !== 'desktop'" type="button" class="ch-btn xs ghost" @click="removeChannel(c)">{{ $t('删除') }}</button>
            </li>
          </ul>
          <h4>{{ form.id ? $t('编辑渠道') : $t('添加渠道') }}</h4>
          <div class="ch-form">
            <div class="ch-seg">
              <button v-for="k in EXTERNAL_KINDS" :key="k" type="button" :class="{ on: form.kind === k }" :disabled="!!form.id" :data-kind="k" @click="form.kind = k">{{ kindLabel(k) }}</button>
            </div>
            <label class="ch-field"><span>{{ $t('名称') }}</span><input v-model="form.name" class="ch-in" :placeholder="kindLabel(form.kind)" /></label>
            <template v-if="form.kind === 'telegram'">
              <label class="ch-field"><span>{{ $t('机器人 Token') }}</span><input v-model="form.token" class="ch-in" autocomplete="off" placeholder="123456:ABC…" /></label>
              <label class="ch-field"><span>Chat ID</span><input v-model="form.chatId" class="ch-in" placeholder="-100… / @channel" /></label>
            </template>
            <template v-else>
              <label class="ch-field"><span>{{ form.kind === 'bark' ? $t('Bark 地址（含 key）') : $t('机器人 Webhook 地址') }}</span><input v-model="form.url" class="ch-in" autocomplete="off" :placeholder="urlPlaceholder(form.kind)" data-test="ch-channel-url" /></label>
              <label v-if="form.kind === 'dingtalk' || form.kind === 'feishu'" class="ch-field"><span>{{ form.kind === 'dingtalk' ? $t('加签密钥（SEC 开头，可空）') : $t('签名校验密钥（可空）') }}</span><input v-model="form.secret" class="ch-in" autocomplete="off" /></label>
            </template>
            <div class="ch-row">
              <button type="button" class="ch-btn pri" data-test="ch-channel-save" @click="saveChannel">{{ $t('保存') }}</button>
              <button v-if="form.id" type="button" class="ch-btn ghost" @click="resetForm">{{ $t('取消') }}</button>
            </div>
            <p class="ch-muted">{{ $t('机器人地址与密钥只保存在本机（系统钥匙串加密），界面上只显示打码后的样子。只接受各家官方域名的 https 地址。') }}</p>
          </div>
        </div>
      </div>
    </template>

    <!-- 发送记录 -->
    <div v-else-if="tab === 'log'" class="ch-card" data-test="ch-notify-log">
      <h3><i class="ri-history-line"></i>{{ $t('最近的提醒') }}</h3>
      <div class="ch-table-wrap">
        <table class="ch-table compact">
          <thead><tr><th>{{ $t('时间') }}</th><th>{{ $t('事件') }}</th><th>{{ $t('标题') }}</th><th>{{ $t('结果') }}</th></tr></thead>
          <tbody>
            <tr v-for="(l, i) in b.notify.log" :key="i">
              <td>{{ fmtTime(l.at) }}</td>
              <td>{{ l.event === 'test' ? $t('测试') : eventLabel(l.event) }}</td>
              <td class="title">{{ l.title }}</td>
              <td>
                <span v-for="(r, k) in l.results" :key="k" class="ch-chip" :class="r.ok ? 'logged_in' : 'failed'" :title="r.error ? errorMessage(r.error) : ''">{{ r.channel }}{{ r.ok ? ' ✓' : ' ✗' }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="!b.notify.log.length" class="ch-empty">{{ $t('还没有发过提醒') }}</p>
    </div>

    <!-- W03 Webhook 订阅 -->
    <template v-else>
      <div class="ch-cols">
        <div class="ch-card" data-test="ch-webhooks">
          <h3><i class="ri-webhook-line"></i>{{ $t('Webhook 订阅') }}<small>{{ wh.subs.length }}</small></h3>
          <ul class="ch-list">
            <li v-for="s in wh.subs" :key="s.id" :data-sub="s.id">
              <strong class="grow ellipsis">{{ s.name }}<small class="ch-muted"> · {{ s.url }}</small></strong>
              <span class="ch-chip">{{ $t('{n} 个事件', { n: s.events.length }) }}</span>
              <span v-if="s.secret" class="ch-chip">{{ $t('已签名') }}</span>
              <label class="ch-switch"><input type="checkbox" :checked="s.enabled" @change="toggleSub(s, ($event.target as HTMLInputElement).checked)" />{{ s.enabled ? $t('开') : $t('关') }}</label>
              <button type="button" class="ch-btn xs" @click="testSub(s.id)">{{ $t('测试') }}</button>
              <button type="button" class="ch-btn xs" @click="editSub(s)">{{ $t('编辑') }}</button>
              <button type="button" class="ch-btn xs ghost" @click="removeSub(s)">{{ $t('删除') }}</button>
            </li>
          </ul>
          <p v-if="!wh.subs.length" class="ch-empty">{{ $t('还没有订阅') }}</p>
        </div>
        <div class="ch-card">
          <h3>{{ subForm.id ? $t('编辑订阅') : $t('新建订阅') }}</h3>
          <div class="ch-form">
            <label class="ch-field"><span>{{ $t('名称') }}</span><input v-model="subForm.name" class="ch-in" :placeholder="$t('如 n8n / Zapier / 自建服务')" /></label>
            <label class="ch-field"><span>{{ $t('接收地址') }}</span><input v-model="subForm.url" class="ch-in" autocomplete="off" placeholder="https://example.com/hooks/creator" data-test="ch-wh-url" /></label>
            <label class="ch-field"><span>{{ $t('签名密钥（可空）') }}</span><input v-model="subForm.secret" class="ch-in" autocomplete="off" /></label>
            <fieldset class="ch-events">
              <legend>{{ $t('订阅事件') }}</legend>
              <label v-for="e in NOTIFY_EVENTS" :key="e" class="ch-check"><input v-model="subForm.events" type="checkbox" :value="e" />{{ eventLabel(e) }}</label>
            </fieldset>
            <div class="ch-row">
              <button type="button" class="ch-btn pri" data-test="ch-wh-save" @click="saveSub">{{ $t('保存') }}</button>
              <button v-if="subForm.id" type="button" class="ch-btn ghost" @click="resetSub">{{ $t('取消') }}</button>
            </div>
            <details class="ch-muted">
              <summary>{{ $t('签名怎么验证') }}</summary>
              <p>{{ $t('每次以 POST 发送 JSON。请求头带 X-TotalClaw-Event（事件）、X-TotalClaw-Delivery（投递 id）、X-TotalClaw-Timestamp（毫秒时间戳）；设了密钥时还带 X-TotalClaw-Signature: sha256=十六进制签名，值为 HMAC-SHA256(密钥, 「时间戳.请求体原文」)。') }}</p>
              <p>{{ $t('失败会在 1 / 5 / 15 分钟后自动重试 3 次，之后停在「失败」，可在下面单条重发。') }}</p>
            </details>
          </div>
        </div>
      </div>
      <div class="ch-card" data-test="ch-deliveries">
        <h3>
          <i class="ri-send-to-back"></i>{{ $t('投递记录') }}
          <span class="grow"></span>
          <select v-model="dState" class="ch-in narrow">
            <option value="">{{ $t('全部') }}</option>
            <option value="pending">{{ $t('待发') }}</option>
            <option value="sent">{{ $t('已发出') }}</option>
            <option value="failed">{{ $t('失败') }}</option>
          </select>
          <button type="button" class="ch-btn sm" :disabled="!pendingCount" @click="dispatchAll">{{ $t('立即派发待发（{n}）', { n: pendingCount }) }}</button>
          <button type="button" class="ch-btn sm ghost" @click="clearDeliveries">{{ dState ? $t('清理这一类') : $t('清理已发出') }}</button>
        </h3>
        <div class="ch-table-wrap">
          <table class="ch-table compact">
            <thead><tr><th>{{ $t('时间') }}</th><th>{{ $t('订阅') }}</th><th>{{ $t('事件') }}</th><th>{{ $t('状态') }}</th><th>{{ $t('次数') }}</th><th>{{ $t('结果') }}</th><th></th></tr></thead>
            <tbody>
              <tr v-for="d in deliveries" :key="d.id" :data-state="d.state">
                <td>{{ fmtTime(d.createdAt) }}</td>
                <td>{{ subName(d.subId) }}</td>
                <td>{{ d.event === 'test' ? $t('测试') : eventLabel(d.event) }}</td>
                <td><span class="ch-chip" :class="d.state === 'sent' ? 'logged_in' : d.state === 'failed' ? 'failed' : 'warn'">{{ dStateLabel(d.state) }}</span></td>
                <td>{{ d.attempts }}</td>
                <td class="title">{{ d.state === 'sent' ? `HTTP ${d.status ?? ''}` : d.lastError || (d.nextAt ? $t('下次 {t}', { t: fmtTime(d.nextAt) }) : '') }}</td>
                <td><button v-if="d.state !== 'sent'" type="button" class="ch-btn xs" @click="resend(d.id)">{{ $t('重发') }}</button></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-if="!deliveries.length" class="ch-empty">{{ $t('还没有投递') }}</p>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
/** 通知（W01–W03）：桌面通知 + 你自己的机器人渠道、按事件开关；Webhook 订阅（签名、出站队列、重发）。 */
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import { NOTIFY_EVENTS, type NotifyChannel, type NotifyChannelKind, type NotifyEventKind } from '../../../../shared/creatorHub/types';
import { useHub } from '../console/hubContext';
import { errorMessage, fmtTime, hub as call } from '../shared';

interface WebhookSub { id: string; name: string; url: string; secret?: string; events: string[]; enabled: boolean }
interface Delivery { id: string; subId: string; event: NotifyEventKind | 'test'; state: 'pending' | 'sent' | 'failed'; attempts: number; status?: number; lastError?: string; nextAt?: number; createdAt: number }

const hub = useHub();
const b = computed(() => hub.boot.value!);
type Tab = 'channels' | 'log' | 'webhooks';
const tab = ref<Tab>('channels');
const EXTERNAL_KINDS: NotifyChannelKind[] = ['dingtalk', 'wecom', 'feishu', 'bark', 'telegram'];

const tabs = computed(() => [
  { id: 'channels' as Tab, label: i18nT('提醒与渠道'), n: b.value.notify.channels.filter((c) => c.enabled).length },
  { id: 'log' as Tab, label: i18nT('发送记录'), n: 0 },
  { id: 'webhooks' as Tab, label: 'Webhook', n: b.value.ext?.webhooks?.failed || 0 },
]);

function eventLabel(e: NotifyEventKind): string {
  return ({ login_invalid: i18nT('账号登录失效'), monitor_new: i18nT('监控 / 采集有新内容'), comment_new: i18nT('新评论 / 新弹幕'), dm_new: i18nT('新私信'), publish_ready: i18nT('定时发布已就绪'), work_health: i18nT('作品健康异常'), risk: i18nT('平台风控'), task_failed: i18nT('后台任务失败') } as Record<NotifyEventKind, string>)[e] || e;
}
function eventHint(e: NotifyEventKind): string {
  return ({
    login_invalid: i18nT('巡检发现之前登录着的账号掉线了'), monitor_new: i18nT('主页监控 / 关键词监控读到了新作品'), comment_new: i18nT('读到本账号作品的新评论'), dm_new: i18nT('读私信收件箱时未读条数比上次多了'),
    publish_ready: i18nT('定时发布的页面已打开并填好，等你在平台上点发布'),
    work_health: i18nT('发布满 N 小时仍 0 播放，或页面写着违规 / 下架'), risk: i18nT('平台出现验证 / 访问频繁，进入冷却'), task_failed: i18nT('定时 / 巡检任务失败（手动操作不提醒）'),
  } as Record<NotifyEventKind, string>)[e] || '';
}
function kindLabel(k: NotifyChannelKind): string {
  return ({ desktop: i18nT('桌面通知'), dingtalk: i18nT('钉钉'), wecom: i18nT('企业微信'), feishu: i18nT('飞书'), bark: 'Bark', telegram: 'Telegram' } as Record<NotifyChannelKind, string>)[k];
}
function urlPlaceholder(k: NotifyChannelKind): string {
  return ({
    dingtalk: 'https://oapi.dingtalk.com/robot/send?access_token=…', wecom: 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…',
    feishu: 'https://open.feishu.cn/open-apis/bot/v2/hook/…', bark: 'https://api.day.app/<key>',
  } as Record<string, string>)[k] || '';
}

async function toggleEvent(e: NotifyEventKind, on: boolean): Promise<void> {
  try {
    await call('settings.save', { notifyEvents: { ...(b.value.settings.notifyEvents || {}), [e]: on } });
    await hub.reload();
  } catch (err) {
    hub.toast('error', errorMessage(err));
  }
}

// ── 渠道 ──
const form = reactive({ id: '', kind: 'dingtalk' as NotifyChannelKind, name: '', url: '', secret: '', token: '', chatId: '' });
function resetForm(): void {
  Object.assign(form, { id: '', kind: 'dingtalk', name: '', url: '', secret: '', token: '', chatId: '' });
}
function edit(c: NotifyChannel): void {
  Object.assign(form, { id: c.id, kind: c.kind, name: c.name, url: c.url || '', secret: c.secret || '', token: c.token || '', chatId: c.chatId || '' });
}
async function saveChannel(): Promise<void> {
  try {
    await call('notify.save', { ...form, id: form.id || undefined, enabled: true });
    resetForm();
    await hub.reload();
    hub.toast('success', i18nT('已保存，建议点「测试」确认能收到'));
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
async function toggleChannel(c: NotifyChannel, on: boolean): Promise<void> {
  try {
    await call('notify.save', { ...c, enabled: on });
    await hub.reload();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
async function removeChannel(c: NotifyChannel): Promise<void> {
  if (!(await hub.confirm(i18nT('删除渠道「{p0}」？', { p0: c.name }), { danger: true }))) return;
  await call('notify.remove', { id: c.id });
  await hub.reload();
}
async function test(id?: string): Promise<void> {
  try {
    const r = await call<{ results: Array<{ channel: string; ok: boolean; error?: string }> }>('notify.test', { id });
    const bad = r.results.filter((x) => !x.ok);
    hub.toast(bad.length ? 'warn' : 'success', bad.length ? bad.map((x) => `${x.channel}${i18nT('：')}${x.error || ''}`).join(i18nT('；')) : i18nT('测试通知已发出'));
    await hub.reload();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
const testAll = () => test(undefined);

// ── Webhook ──
const wh = reactive<{ subs: WebhookSub[]; deliveries: Delivery[] }>({ subs: [], deliveries: [] });
const dState = ref('');
const deliveries = computed(() => wh.deliveries.filter((d) => !dState.value || d.state === dState.value));
const pendingCount = computed(() => wh.deliveries.filter((d) => d.state === 'pending').length);
const subName = (id: string) => wh.subs.find((s) => s.id === id)?.name || i18nT('（已删除）');
function dStateLabel(s: Delivery['state']): string {
  return ({ pending: i18nT('待发'), sent: i18nT('已发出'), failed: i18nT('失败') } as Record<string, string>)[s];
}
async function loadWh(): Promise<void> {
  try {
    const r = await call<{ subs: WebhookSub[]; deliveries: Delivery[] }>('wh.list');
    wh.subs = r.subs;
    wh.deliveries = r.deliveries;
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
const subForm = reactive({ id: '', name: '', url: '', secret: '', events: [...NOTIFY_EVENTS] as string[] });
function resetSub(): void {
  Object.assign(subForm, { id: '', name: '', url: '', secret: '', events: [...NOTIFY_EVENTS] });
}
function editSub(s: WebhookSub): void {
  Object.assign(subForm, { id: s.id, name: s.name, url: s.url, secret: s.secret || '', events: [...s.events] });
}
async function saveSub(): Promise<void> {
  try {
    await call('wh.save', { ...subForm, id: subForm.id || undefined });
    resetSub();
    await loadWh();
    await hub.reload();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
async function toggleSub(s: WebhookSub, on: boolean): Promise<void> {
  try {
    await call('wh.save', { ...s, enabled: on });
    await loadWh();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
async function removeSub(s: WebhookSub): Promise<void> {
  if (!(await hub.confirm(i18nT('删除订阅「{p0}」？还没发出的投递一并删除。', { p0: s.name }), { danger: true }))) return;
  await call('wh.remove', { id: s.id });
  await loadWh();
}
async function testSub(id: string): Promise<void> {
  try {
    const d = await call<Delivery>('wh.test', { id });
    hub.toast(d.state === 'sent' ? 'success' : 'warn', d.state === 'sent' ? i18nT('测试消息已送达（HTTP {n}）', { n: d.status ?? '' }) : i18nT('没送达：{p0}', { p0: d.lastError || '' }));
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
  await loadWh();
}
async function resend(id: string): Promise<void> {
  try {
    const d = await call<Delivery>('wh.resend', { id });
    hub.toast(d.state === 'sent' ? 'success' : 'warn', d.state === 'sent' ? i18nT('已送达') : i18nT('没送达：{p0}', { p0: d.lastError || '' }));
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
  await loadWh();
}
async function dispatchAll(): Promise<void> {
  try {
    const r = await call<{ sent: number; failed: number }>('wh.dispatch');
    hub.toast(r.failed ? 'warn' : 'success', i18nT('送达 {a} 条，失败 {b} 条', { a: r.sent, b: r.failed }));
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
  await loadWh();
}
async function clearDeliveries(): Promise<void> {
  const r = await call<{ removed: number }>('wh.clear', { state: dState.value || 'sent' });
  hub.toast('success', i18nT('已清理 {n} 条', { n: r.removed }));
  await loadWh();
}

watch(tab, (t) => { if (t === 'webhooks') void loadWh(); });
onMounted(() => {
  if (hub.query.value.tab && ['channels', 'log', 'webhooks'].includes(hub.query.value.tab)) tab.value = hub.query.value.tab as Tab;
  if (tab.value === 'webhooks') void loadWh();
});
</script>

<style scoped>
.ch-in.narrow { width: auto; min-width: 110px; }
h4 { margin: 10px 0 4px; font-size: 13px; }
.ch-check { display: flex; gap: 8px; align-items: baseline; flex-wrap: wrap; }
.ch-switch { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; }
.ch-events { border: 1px solid var(--color-border); border-radius: var(--radius-4); padding: 8px 10px; display: grid; gap: 4px; }
.ch-events legend { font-size: 12px; color: var(--color-text-secondary); padding: 0 4px; }
</style>
