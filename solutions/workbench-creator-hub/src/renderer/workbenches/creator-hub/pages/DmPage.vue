<template>
  <section class="ch-page" data-test="ch-dm">
    <Teleport defer to="#ch-page-actions">
      <button type="button" class="ch-btn sm pri" :disabled="!!busy || !readable.length" data-test="ch-dm-read-all" @click="readAll()">
        <i :class="busy === 'all' ? 'ri-loader-4-line spin' : 'ri-refresh-line'"></i>{{ $t('读取私信') }}
      </button>
      <button type="button" class="ch-btn sm" @click="hub.go('rules')"><i class="ri-robot-2-line"></i>{{ $t('私信规则') }}</button>
    </Teleport>

    <p class="ch-note"><i class="ri-shield-check-line"></i>{{ $t('只读你本人登录后私信页上看得到的会话，只回复别人已经发给你的会话，不主动私信陌生人。AI 只起草；你确认后复制回复、打开那个会话，由你亲自点发送。') }}</p>

    <nav class="ch-tabs" role="tablist">
      <button v-for="t in tabs" :key="t.id" type="button" role="tab" :class="{ on: tab === t.id }" :data-tab="t.id" @click="tab = t.id">{{ t.label }}<small v-if="t.n">{{ t.n }}</small></button>
    </nav>

    <p v-if="message" class="ch-msg" :class="{ bad: messageBad }" role="status" data-test="ch-dm-msg">{{ message }}</p>

    <template v-if="tab === 'inbox'">
      <div class="ch-tiles">
        <div v-for="p in dmTiles" :key="p.id" class="ch-tile" :data-platform="p.platform" :data-account="p.id">
          <small>{{ accountName(b, p.id) }}<template v-if="p.status !== 'logged_in'"> · {{ $t('未登录') }}</template></small>
          <strong class="sm">
            <template v-if="st.reads[p.id]?.pin">{{ $t('等你输入 PIN') }}</template>
            <template v-else-if="st.reads[p.id]?.at">{{ $t('{p0} 个会话，{p1} 条未读', { p0: st.reads[p.id].count, p1: st.reads[p.id].unread }) }}</template>
            <template v-else>{{ $t('还没读过') }}</template>
          </strong>
          <small v-if="st.reads[p.id]?.at">{{ fmtTime(st.reads[p.id].at) }}</small>
          <div class="ch-row">
            <button type="button" class="ch-btn xs" @click="openInbox(p.id)"><i class="ri-external-link-line"></i>{{ $t('打开私信页') }}</button>
            <button type="button" class="ch-btn xs pri" :disabled="!!busy || p.status !== 'logged_in'" :data-test="`ch-dm-read-${p.id}`" @click="readOne(p.id, false)">
              <i :class="busy === p.id ? 'ri-loader-4-line spin' : 'ri-file-search-line'"></i>{{ $t('读取') }}
            </button>
            <button type="button" class="ch-btn xs ghost" :disabled="!!busy || p.status !== 'logged_in'" :title="$t('读右侧私信页当前的样子（你自己翻到想看的位置后用）')" @click="readOne(p.id, true)">{{ $t('读当前页') }}</button>
          </div>
        </div>
      </div>
      <div v-for="p in pinPlatforms" :key="p" class="ch-note warn" :data-pin="p"><i class="ri-lock-password-line"></i>{{ st.pinHelp?.[platformOfKey(p)] }}</div>
      <p v-if="!dmPlatforms.length" class="ch-empty">{{ $t('当前视角下的平台没有可以在网页上查看的私信') }}</p>

      <div class="ch-cols dm-cols">
        <div class="ch-card">
          <h3><i class="ri-mail-line"></i>{{ $t('会话') }}<small>{{ convs.length }}</small></h3>
          <div class="ch-row">
            <input v-model="q" class="ch-in search" :placeholder="$t('搜索会话名 / 最后一条')" />
            <label class="ch-check"><input v-model="unreadOnly" type="checkbox" />{{ $t('只看未读') }}</label>
          </div>
          <ul class="ch-list dm-list" data-test="ch-dm-convs">
            <li v-for="c in convs" :key="c.id" :class="{ on: c.id === selectedId, stale: !isCurrent(c) }" role="button" tabindex="0" :data-conv="c.id" @click="selectedId = c.id" @keydown.enter="selectedId = c.id">
              <span class="ch-chip">{{ accountName(b, c.accountId || c.platform) }}</span>
              <strong class="ellipsis">{{ c.name }}</strong>
              <span v-if="c.unread" class="ch-badge warn">{{ c.unread }}</span>
              <span v-if="openReplyOf(c.id)" class="ch-chip" :class="openReplyOf(c.id)!.state">{{ replyStateText(openReplyOf(c.id)!.state) }}</span>
              <small class="grow ellipsis">{{ c.lastMessage || '' }}</small>
              <small>{{ c.lastTime || '' }}</small>
            </li>
          </ul>
          <p v-if="!convs.length" class="ch-empty">{{ st.conversations.length ? $t('没有符合条件的会话') : $t('还没读过私信：点上面的「读取」') }}</p>
          <div class="ch-row">
            <button type="button" class="ch-btn xs ghost" :disabled="!staleIds.length" @click="removeStale()">{{ $t('清掉不在最近一次收件箱里的会话（{n}）', { n: staleIds.length }) }}</button>
          </div>
        </div>

        <div v-if="sel" class="ch-card" data-test="ch-dm-thread">
          <h3>
            <span class="ch-chip">{{ accountName(b, sel.accountId || sel.platform) }}</span>{{ sel.name }}
            <small v-if="sel.threadAt">{{ $t('会话读于 {p0}', { p0: fmtTime(sel.threadAt) }) }}</small>
          </h3>
          <div class="ch-steps-inline" :aria-label="$t('回复进度')">
            <em v-for="(s, i) in replySteps" :key="s.key" :class="s.state">{{ i + 1 }}. {{ s.label }}</em>
          </div>
          <div class="ch-row">
            <button type="button" class="ch-btn xs" @click="openConv(sel)"><i class="ri-external-link-line"></i>{{ $t('打开会话') }}</button>
            <button type="button" class="ch-btn xs" :disabled="!!busy" data-test="ch-dm-read-thread" @click="readThread(sel)">
              <i :class="busy === `t:${sel.id}` ? 'ri-loader-4-line spin' : 'ri-file-search-line'"></i>{{ $t('读这个会话') }}
            </button>
          </div>
          <p v-if="!sel.url" class="ch-muted">{{ $t('这个会话没有可直接打开的链接：点「打开会话」会打开收件箱，请你在右侧点开「{p0}」后再点「读这个会话」。', { p0: sel.name }) }}</p>
          <ul v-if="sel.messages?.length" class="dm-msgs">
            <li v-for="(m, i) in sel.messages" :key="i" :class="m.from">
              <span>{{ m.text }}</span><small v-if="m.time">{{ m.time }}</small>
            </li>
          </ul>
          <p v-else class="ch-pnote">{{ sel.lastMessage ? $t('最后一条：{p0}', { p0: sel.lastMessage }) : $t('还没读这个会话的消息') }}</p>

          <template v-if="!reply || reply.state === 'skipped'">
            <div class="ch-form inline">
              <label class="ch-field"><span>{{ $t('人设') }}</span>
                <select v-model="personaId" class="ch-in">
                  <option value="">{{ $t('按平台默认人设') }}</option>
                  <option v-for="p in personas" :key="p.id" :value="p.id">{{ p.name }}</option>
                </select>
              </label>
              <label class="ch-field grow"><span>{{ $t('补充要求（可空）') }}</span><input v-model="hint" class="ch-in" maxlength="200" /></label>
            </div>
            <div class="ch-row">
              <button type="button" class="ch-btn pri" :disabled="!!busy" data-test="ch-dm-draft" @click="draft(sel)">
                <i :class="busy === `d:${sel.id}` ? 'ri-loader-4-line spin' : 'ri-magic-line'"></i>{{ $t('AI 起草回复') }}
              </button>
              <button type="button" class="ch-btn" :disabled="!!busy" @click="writeOwn(sel)"><i class="ri-edit-line"></i>{{ $t('自己写') }}</button>
            </div>
          </template>
          <template v-else-if="reply.state === 'drafted'">
            <p v-if="reply.ruleName" class="ch-pnote">{{ $t('规则「{p0}」起草', { p0: reply.ruleName }) }}</p>
            <textarea v-model="edit" class="ch-in" rows="3" :placeholder="$t('回复内容')" :aria-label="$t('回复内容')" data-test="ch-dm-edit"></textarea>
            <div v-if="reply.issues.length || reply.note" class="ch-row">
              <span v-for="i in reply.issues" :key="i" class="ch-chip failed">{{ issueText(i) }}</span>
              <small v-if="reply.note" class="warn">{{ reply.note }}</small>
            </div>
            <div class="ch-row">
              <button type="button" class="ch-btn xs pri" :disabled="!!busy || !edit.trim()" data-test="ch-dm-approve" @click="approve(reply)"><i class="ri-check-line"></i>{{ $t('确认这条回复') }}</button>
              <button type="button" class="ch-btn xs" :disabled="!!busy" @click="draft(sel)"><i class="ri-refresh-line"></i>{{ $t('AI 重写') }}</button>
              <button type="button" class="ch-btn xs ghost" @click="setState(reply, 'skipped')">{{ $t('不回复') }}</button>
            </div>
          </template>
          <template v-else-if="reply.state === 'approved'">
            <p class="ch-ctext"><i class="ri-reply-line"></i> {{ reply.final }}</p>
            <div class="ch-row">
              <button type="button" class="ch-btn xs pri" @click="goSend(reply)"><i class="ri-clipboard-line"></i>{{ $t('复制并打开') }}</button>
              <button type="button" class="ch-btn xs" data-test="ch-dm-sent" @click="markSent(reply)"><i class="ri-check-double-line"></i>{{ $t('我已在平台发出') }}</button>
              <button type="button" class="ch-btn xs ghost" @click="setState(reply, 'drafted')">{{ $t('改回复') }}</button>
            </div>
          </template>

          <template v-if="sentHistory.length">
            <h4 class="ch-h4">{{ $t('你发出过的回复') }}</h4>
            <ul class="ch-list">
              <li v-for="r in sentHistory" :key="r.id"><span class="grow">{{ r.final }}</span><small>{{ fmtTime(r.sentAt) }}</small></li>
            </ul>
          </template>
        </div>
        <div v-else class="ch-card"><p class="ch-empty">{{ $t('在左边选一个会话') }}</p></div>
      </div>
    </template>

    <template v-else>
      <div class="ch-card">
        <h3><i class="ri-timer-line"></i>{{ $t('自动读取私信') }}</h3>
        <div class="ch-form">
          <label class="ch-field"><span>{{ $t('多久读一次') }}</span>
            <select v-model.number="settings.intervalHours" class="ch-in narrow">
              <option v-for="h in SYNC_INTERVALS" :key="h" :value="h">{{ intervalText(h) }}</option>
            </select>
          </label>
          <div class="ch-row">
            <label v-for="p in allDm" :key="p" class="ch-check"><input v-model="settings.platforms" type="checkbox" :value="p" />{{ platformName(p) }}</label>
          </div>
          <div class="ch-row">
            <button type="button" class="ch-btn pri" data-test="ch-dm-settings-save" @click="saveSettings()">{{ $t('保存') }}</button>
          </div>
        </div>
        <p class="ch-muted">{{ $t('一次只读一个平台的收件箱；夜间休眠、风控冷却期间不读；间隔不低于当前风控方案的下限。读完后按启用的私信规则起草（目前支持小红书、哔哩哔哩），只起草不发送。') }}</p>
      </div>
      <div class="ch-card">
        <h3><i class="ri-lock-password-line"></i>{{ $t('加密私信 / PIN') }}</h3>
        <ul class="ch-list">
          <li v-for="(text, p) in st.pinHelp || {}" :key="p"><span class="ch-chip">{{ platformName(String(p)) }}</span><span class="grow">{{ text }}</span></li>
        </ul>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
/**
 * 私信（H01 / H02 / H04 / H08）：读你本人各平台私信页的会话列表（未读数逐项核对）→ 选一个会话读可见消息 →
 * AI 起草回复 → 你确认 → 复制并打开那个会话，由你亲自发送 → 回来标「已发出」。停在 PIN 输入处就停下并说明。
 */
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import { DM_PLATFORMS, SYNC_INTERVALS, type DmConversation, type DmReply, type DmReplyState, type DmState, type DraftIssue, type PersonaPreset, type SyncInterval } from '../../../../shared/creatorHub/interact/types';
import { inScope, TaskCancelled, useHub } from '../console/hubContext';
import { accountName, errorMessage, fmtTime, hub as call, serverNotice, platformAccounts, platformName } from '../shared';
import { accArg } from '../accountRunner';
import { openForUser } from '../pageIo';
import { dmContext, intervalText, isSoft, issueText, prepareDmSend, readDmInbox, readDmThread } from '../interact/api';
import '../interact/jobs';

const hub = useHub();
const b = computed(() => hub.boot.value!);
const scope = computed(() => hub.platform.value);
type Tab = 'inbox' | 'settings';
const tab = ref<Tab>('inbox');
const busy = ref('');
const message = ref('');
const messageBad = ref(false);
function say(text: string, bad = false): void { message.value = text; messageBad.value = bad; }

const st = ref<DmState>({ conversations: [], replies: [], reads: {}, settings: { intervalHours: 0, platforms: [] }, dmUrls: {} });
async function load(): Promise<void> {
  try {
    st.value = await call<DmState>('dm.state');
    settings.intervalHours = st.value.settings.intervalHours;
    settings.platforms = [...st.value.settings.platforms];
  } catch (e) {
    say(errorMessage(e), true);
  }
}
const allDm = DM_PLATFORMS;
const dmPlatforms = computed(() => b.value.platforms.filter((p) => DM_PLATFORMS.includes(p.id) && inScope(scope.value, p.id)));
/** 每个账号一格（id = 账号 id，默认账号 = 平台 id）：同平台多个账号的收件箱各读各的 */
const dmTiles = computed(() => dmPlatforms.value.flatMap((p) => platformAccounts(b.value, p.id).map((a) => ({ id: a.id || p.id, platform: p.id, status: a.status }))));
const readable = computed(() => dmTiles.value.filter((p) => p.status === 'logged_in'));
const pinPlatforms = computed(() => dmTiles.value.map((p) => p.id).filter((p) => st.value.reads[p]?.pin));
const platformOfKey = (key: string): CreatorPlatformId => (b.value.accounts[key]?.platform || key) as CreatorPlatformId;

const tabs = computed(() => [
  { id: 'inbox' as Tab, label: i18nT('收件箱'), n: st.value.conversations.filter((c) => inScope(scope.value, c.platform) && isCurrent(c)).reduce((n, c) => n + c.unread, 0) },
  { id: 'settings' as Tab, label: i18nT('自动读取') },
]);

// ── 读取收件箱（H01 / H02 / H08） ──
/** key：账号 id（默认账号 = 平台 id） */
async function readOne(key: string, current: boolean): Promise<boolean> {
  const p = platformOfKey(key);
  busy.value = busy.value || key;
  try {
    const r = await hub.runTask({ type: 'dm.read', title: i18nT('读取私信：{p0}', { p0: accountName(b.value, key) }), platform: p, ...accArg(p, key), estimateSec: 30, page: 'dm' }, async (t) => {
      t.stage(i18nT('读取私信收件箱'));
      return readDmInbox(b.value, p, 'manual', current, key);
    });
    if (isSoft(r)) { say(serverNotice(r.message, i18nT('这次没读到内容，请稍后再试')), true); return false; }
    say(i18nT('{p0}：{p1} 个会话，{p2} 条未读（丢弃 {p3} 个对不上原文的）', { p0: accountName(b.value, key), p1: r.conversations, p2: r.unread, p3: r.dropped }));
    return true;
  } catch (e) {
    say(e instanceof TaskCancelled ? i18nT('已取消') : errorMessage(e), true);
    return false;
  } finally {
    if (busy.value === key) busy.value = '';
    await load();
    await hub.reload();
  }
}
async function readAll(): Promise<void> {
  if (busy.value) return;
  busy.value = 'all';
  const lines: string[] = [];
  let bad = false;
  try {
    for (const p of readable.value) {
      const ok = await readOne(p.id, false);
      lines.push(message.value);
      if (!ok) bad = true;
    }
  } finally {
    busy.value = '';
    say(lines.join('\n'), bad);
  }
}
async function openInbox(key: string): Promise<void> {
  const p = platformOfKey(key);
  const def = b.value.platforms.find((x) => x.id === p);
  const url = st.value.dmUrls[p];
  if (!def || !url) return;
  try { await openForUser(def.browser, p, url, dmContext(key)); } catch (e) { say(errorMessage(e), true); }
}

// ── 会话列表 ──
const q = ref('');
const unreadOnly = ref(false);
const selectedId = ref('');
function isCurrent(c: DmConversation): boolean {
  return c.seenAt === st.value.reads[c.accountId || c.platform]?.at;
}
const convs = computed(() => {
  const needle = q.value.trim().toLowerCase();
  return st.value.conversations
    .filter((c) => inScope(scope.value, c.platform))
    .filter((c) => !unreadOnly.value || (c.unread > 0 && isCurrent(c)))
    .filter((c) => !needle || c.name.toLowerCase().includes(needle) || (c.lastMessage || '').toLowerCase().includes(needle));
});
const staleIds = computed(() => st.value.conversations.filter((c) => inScope(scope.value, c.platform) && !isCurrent(c)).map((c) => c.id));
async function removeStale(): Promise<void> {
  if (!(await hub.confirm(i18nT('清掉 {n} 个不在最近一次收件箱里的会话记录？只删本机记录。', { n: staleIds.value.length })))) return;
  try { await call('dm.remove', { ids: staleIds.value }); await load(); } catch (e) { say(errorMessage(e), true); }
}
const sel = computed(() => st.value.conversations.find((c) => c.id === selectedId.value) || null);
function openReplyOf(convId: string): DmReply | undefined {
  return st.value.replies.find((r) => r.convId === convId && (r.state === 'drafted' || r.state === 'approved'));
}
const reply = computed(() => (sel.value ? openReplyOf(sel.value.id) || st.value.replies.find((r) => r.convId === sel.value!.id && r.state === 'skipped') : undefined));
const sentHistory = computed(() => (sel.value ? st.value.replies.filter((r) => r.convId === sel.value!.id && r.state === 'sent').slice(0, 5) : []));
function replyStateText(s: DmReplyState): string {
  return s === 'approved' ? i18nT('已确认，待你发出') : s === 'drafted' ? i18nT('待确认') : s === 'sent' ? i18nT('已发出') : i18nT('不回复');
}
const edit = ref('');
watch(reply, (r) => { edit.value = r ? r.final ?? r.draft : ''; }, { immediate: true });

/** 会话内的分步状态：读取 → 起草 → 确认 → 你发出 */
const replySteps = computed(() => {
  const c = sel.value;
  const r = reply.value;
  const sent = sentHistory.value.length > 0 && !r;
  const read = !!c?.threadAt || !!c?.lastMessage;
  return [
    { key: 'read', label: i18nT('读取'), state: busy.value === `t:${c?.id}` ? 'running' : read ? 'done' : '' },
    { key: 'draft', label: i18nT('起草'), state: busy.value === `d:${c?.id}` ? 'running' : r || sent ? 'done' : '' },
    { key: 'confirm', label: i18nT('确认'), state: r?.state === 'approved' || sent ? 'done' : '' },
    { key: 'send', label: i18nT('你发出'), state: sent ? 'done' : r?.state === 'approved' ? 'handback' : '' },
  ];
});

async function openConv(c: DmConversation): Promise<void> {
  const def = b.value.platforms.find((x) => x.id === c.platform);
  const url = c.url || st.value.dmUrls[c.platform];
  if (!def || !url) return;
  try { await openForUser(def.browser, c.platform, url, dmContext(c.accountId || c.platform)); } catch (e) { say(errorMessage(e), true); }
}
async function readThread(c: DmConversation): Promise<void> {
  if (busy.value) return;
  busy.value = `t:${c.id}`;
  try {
    const r = await hub.runTask({ type: 'dm.read', title: i18nT('读取会话：{p0}', { p0: c.name.slice(0, 20) }), platform: c.platform, ...accArg(c.platform, c.accountId), estimateSec: 30, page: 'dm' }, async (t) => {
      t.stage(i18nT('读取会话消息'));
      return readDmThread(b.value, c);
    });
    if (isSoft(r)) say(serverNotice(r.message, i18nT('这次没读到内容，请稍后再试')), true);
    else say(i18nT('读到 {n} 条消息', { n: r.messages?.length || 0 }));
  } catch (e) {
    say(errorMessage(e), true);
  } finally {
    busy.value = '';
    await load();
  }
}

// ── 回复（H04）：起草 → 确认 → 你发出 ──
const personas = ref<PersonaPreset[]>([]);
const personaId = ref('');
const hint = ref('');
async function loadPersonas(): Promise<void> {
  try { personas.value = (await call<{ personas: PersonaPreset[] }>('rules.list')).personas; } catch { personas.value = []; }
}
async function draft(c: DmConversation): Promise<void> {
  if (busy.value) return;
  busy.value = `d:${c.id}`;
  try {
    await call<DmReply>('dm.draft', { convId: c.id, personaId: personaId.value, hint: hint.value });
    await load();
  } catch (e) {
    say(errorMessage(e), true);
  } finally {
    busy.value = '';
  }
}
async function writeOwn(c: DmConversation): Promise<void> {
  const text = await hub.prompt(i18nT('写给「{p0}」的回复（确认后由你在平台上发出）', { p0: c.name }), '');
  if (text === null || !text.trim()) return;
  try {
    await call('dm.draft', { convId: c.id, text: text.trim() });
    await load();
  } catch (e) {
    say(errorMessage(e), true);
  }
}
async function approve(r: DmReply, force = false): Promise<void> {
  try {
    const res = await call<{ ok: boolean; issues?: DraftIssue[] }>('dm.update', { id: r.id, status: 'approved', final: edit.value.trim(), force });
    if (res.ok === false) {
      const go = await hub.confirm(i18nT('这条回复没过草稿检查：{p0}。仍要确认吗？', { p0: (res.issues || []).map(issueText).join(i18nT('、')) }), { danger: true });
      if (go) await approve(r, true);
      return;
    }
    await load();
  } catch (e) {
    say(errorMessage(e), true);
  }
}
async function setState(r: DmReply, status: 'drafted' | 'skipped'): Promise<void> {
  try { await call('dm.update', { id: r.id, status }); await load(); } catch (e) { say(errorMessage(e), true); }
}
async function goSend(r: DmReply): Promise<void> {
  const res = await prepareDmSend(b.value, st.value, r);
  say(res.text, res.bad);
}
async function markSent(r: DmReply): Promise<void> {
  if (!(await hub.confirm(i18nT('确认你已经在平台上亲自发出了这条回复？')))) return;
  try { await call('dm.update', { id: r.id, status: 'sent' }); await load(); await hub.reload(); } catch (e) { say(errorMessage(e), true); }
}

// ── 自动读取设置 ──
const settings = reactive<{ intervalHours: SyncInterval; platforms: CreatorPlatformId[] }>({ intervalHours: 0, platforms: [] });
async function saveSettings(): Promise<void> {
  try {
    const s = await call<{ intervalHours: SyncInterval; platforms: CreatorPlatformId[] }>('dm.settings', { ...settings, platforms: [...settings.platforms] });
    settings.intervalHours = s.intervalHours;
    settings.platforms = [...s.platforms];
    say(s.intervalHours ? i18nT('已保存：每 {n} 小时读一次', { n: s.intervalHours }) : i18nT('已保存：只手动读取'));
  } catch (e) {
    say(errorMessage(e), true);
  }
}

onMounted(() => { void load(); void loadPersonas(); });
</script>

<style scoped>
.dm-cols { align-items: start; }
.dm-list li { cursor: pointer; }
.dm-list li.on { background: color-mix(in srgb, var(--color-brand) 8%, transparent); }
.dm-list li.stale { opacity: .6; }
.dm-msgs { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; max-height: 320px; overflow: auto; }
.dm-msgs li { display: grid; gap: 2px; max-width: 80%; padding: 6px 10px; border-radius: var(--radius-4); background: var(--color-bg-hover); font-size: 13px; }
.dm-msgs li.me { justify-self: end; background: color-mix(in srgb, var(--color-brand) 12%, transparent); }
.dm-msgs li small { color: var(--color-text-secondary); font-size: 11px; }
.grow { flex: 1; min-width: 160px; }
</style>
