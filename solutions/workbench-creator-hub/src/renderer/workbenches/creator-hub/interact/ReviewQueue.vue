<template>
  <div class="rq" data-test="ch-review-queue">
    <div class="ch-tiles">
      <div v-for="s in stateTiles" :key="s.id" class="ch-tile" :class="{ on: state === s.id }" role="button" tabindex="0" :data-state="s.id" @click="state = s.id" @keydown.enter="state = s.id">
        <small>{{ s.label }}</small><strong>{{ s.n }}</strong>
      </div>
    </div>
    <div class="ch-row ch-toolbar">
      <label class="ch-check"><input type="checkbox" :checked="allPicked" @change="toggleAll(($event.target as HTMLInputElement).checked)" />{{ $t('全选') }}</label>
      <template v-if="state === 'pending' || state === 'manual'">
        <button type="button" class="ch-btn sm pri" :disabled="!picked.length || !!busy" data-test="ch-rq-approve" @click="act('approve', picked)"><i class="ri-check-double-line"></i>{{ $t('批量通过（{n} 条）', { n: picked.length }) }}</button>
        <button type="button" class="ch-btn sm" :disabled="!picked.length || !!busy" @click="act('cancel', picked)">{{ $t('取消') }}</button>
      </template>
      <button v-if="state === 'cancelled'" type="button" class="ch-btn sm" :disabled="!picked.length || !!busy" @click="act('restore', picked)">{{ $t('恢复为待审核') }}</button>
      <button type="button" class="ch-btn sm ghost" :disabled="!picked.length || !!busy" @click="remove(picked)"><i class="ri-delete-bin-line"></i>{{ $t('移出队列') }}</button>
      <button type="button" class="ch-btn sm ghost" :disabled="!stats[state] || !!busy" @click="clean()"><i class="ri-eraser-line"></i>{{ $t('清理这一类') }}</button>
    </div>
    <p v-if="message" class="ch-msg" :class="{ bad: messageBad }" role="status">{{ message }}</p>
    <ul class="ch-comments">
      <li v-for="it in list" :key="`${it.kind}:${it.id}`" :class="{ 'is-approved': it.state === 'approved', 'is-sent': it.state === 'sent', 'is-skipped': it.state === 'cancelled' }" :data-queue="it.id">
        <div class="ch-chead">
          <input v-model="pickedKeys" type="checkbox" :value="keyOf(it)" :aria-label="$t('勾选')" />
          <span class="ch-chip">{{ it.kind === 'dm' ? $t('私信') : $t('评论') }}</span>
          <span class="ch-chip">{{ platformName(it.platform) }}</span>
          <strong>{{ it.author }}</strong>
          <small v-if="it.workTitle">{{ $t('《{p0}》', { p0: it.workTitle.slice(0, 30) }) }}</small>
          <small>{{ $t('规则「{p0}」', { p0: it.ruleName }) }} · {{ originText(it) }} · {{ fmtTime(it.at) }}</small>
          <span class="ch-chip" :class="chipClass(it.state)">{{ queueStateText(it.state) }}</span>
        </div>
        <p class="ch-ctext">{{ it.source }}</p>
        <template v-if="it.state === 'pending' || it.state === 'manual'">
          <textarea v-model="edits[keyOf(it)]" class="ch-in" rows="2" :placeholder="$t('回复内容')" :aria-label="$t('回复内容')"></textarea>
          <div v-if="it.issues.length || it.note" class="ch-row">
            <span v-for="i in it.issues" :key="i" class="ch-chip failed">{{ issueText(i) }}</span>
            <small v-if="it.note" class="warn">{{ serverNotice(it.note, $t('AI 没写出来，交给你写')) }}</small>
          </div>
          <div class="ch-row">
            <button type="button" class="ch-btn xs pri" :disabled="!!busy || !(edits[keyOf(it)] || '').trim()" @click="approveOne(it)"><i class="ri-check-line"></i>{{ $t('通过') }}</button>
            <button type="button" class="ch-btn xs" :disabled="!!busy" @click="rewrite(it)"><i :class="busy === keyOf(it) ? 'ri-loader-4-line spin' : 'ri-refresh-line'"></i>{{ $t('AI 重写') }}</button>
            <button type="button" class="ch-btn xs ghost" :disabled="!!busy" @click="act('cancel', [keyOf(it)])">{{ $t('取消') }}</button>
          </div>
        </template>
        <template v-else-if="it.state === 'approved'">
          <p class="ch-ctext"><i class="ri-reply-line"></i> {{ it.text }}</p>
          <div class="ch-row">
            <button type="button" class="ch-btn xs pri" @click="goSend(it)"><i class="ri-clipboard-line"></i>{{ $t('复制并打开') }}</button>
            <button type="button" class="ch-btn xs" @click="markSent(it)"><i class="ri-check-double-line"></i>{{ $t('我已在平台发出') }}</button>
            <button type="button" class="ch-btn xs ghost" @click="reopen(it)">{{ $t('改回复') }}</button>
          </div>
        </template>
        <p v-else-if="it.text" class="ch-ctext"><i class="ri-reply-line"></i> {{ it.text }}<small v-if="it.sentAt"> · {{ fmtTime(it.sentAt) }}</small></p>
      </li>
    </ul>
    <p v-if="!list.length" class="ch-empty">{{ $t('这一类是空的') }}</p>
    <p class="ch-muted">{{ $t('队列里只有规则起草的回复。通过 = 确认文字，仍要你复制、打开平台页面亲自发出；批量通过会跳过没过草稿检查的。移出队列后规则不会再给同一条起草。') }}</p>
  </div>
</template>

<script setup lang="ts">
/**
 * 规则审核队列（Q09）：逐条审核 / 批量通过 / 单条 AI 重写 / 编辑 / 取消 / 移出 / 按状态清理 / 统计；
 * 通过后同样由你在平台上亲自发出。
 */
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import type { DmState, DraftIssue, QueueItem, QueueState, RichComment } from '../../../../shared/creatorHub/interact/types';
import { useHub } from '../console/hubContext';
import { errorMessage, fmtTime, hub as call, platformName, serverNotice } from '../shared';
import { issueText, prepareCommentSend, prepareDmSend, queueStateText } from './api';

const emit = defineEmits<{ (e: 'changed'): void }>();
const hub = useHub();
const items = ref<QueueItem[]>([]);
const stats = ref<Record<QueueState, number>>({ manual: 0, pending: 0, approved: 0, sent: 0, cancelled: 0 });
const state = ref<QueueState>('pending');
const busy = ref('');
const message = ref('');
const messageBad = ref(false);
function say(text: string, bad = false): void { message.value = text; messageBad.value = bad; }
const pickedKeys = ref<string[]>([]);
const edits = reactive<Record<string, string>>({});

const keyOf = (it: QueueItem) => `${it.kind}:${it.id}`;
const list = computed(() => items.value.filter((x) => x.state === state.value));
const picked = computed(() => pickedKeys.value.filter((k) => list.value.some((x) => keyOf(x) === k)));
const allPicked = computed(() => list.value.length > 0 && list.value.every((x) => pickedKeys.value.includes(keyOf(x))));
function toggleAll(on: boolean): void { pickedKeys.value = on ? list.value.map(keyOf) : []; }
const stateTiles = computed(() => (['pending', 'manual', 'approved', 'sent', 'cancelled'] as QueueState[]).map((id) => ({ id, label: queueStateText(id), n: stats.value[id] || 0 })));
function chipClass(s: QueueState): string {
  return s === 'sent' ? 'sent' : s === 'approved' ? 'approved' : s === 'cancelled' ? '' : 'drafted';
}
function originText(it: QueueItem): string {
  return it.origin === 'template' ? i18nT('模板') : it.origin === 'ai' ? i18nT('AI 起草') : i18nT('待你写');
}
function targets(keys: string[]): Array<{ kind: string; id: string }> {
  return keys.map((k) => { const at = k.indexOf(':'); return { kind: k.slice(0, at), id: k.slice(at + 1) }; });
}

async function load(): Promise<void> {
  try {
    const scope = hub.platform.value;
    const r = await call<{ items: QueueItem[]; stats: Record<QueueState, number> }>('rules.queue', { platform: scope });
    items.value = r.items;
    stats.value = r.stats;
    for (const it of r.items) if (edits[keyOf(it)] === undefined) edits[keyOf(it)] = it.text;
  } catch (e) {
    say(errorMessage(e), true);
  }
}
async function after(): Promise<void> {
  await load();
  emit('changed');
  await hub.reload();
}

async function act(op: string, keys: string[], extra: Record<string, unknown> = {}): Promise<{ done: number; held: Array<{ id: string; issues: DraftIssue[] }> } | null> {
  if (!keys.length) return null;
  busy.value = 'act';
  try {
    const r = await call<{ done: number; held: Array<{ id: string; issues: DraftIssue[] }> }>('rules.queue.act', { op, items: targets(keys), ...extra });
    if (op === 'approve' && keys.length > 1) {
      say(r.held.length ? i18nT('通过 {p0} 条；{p1} 条没过草稿检查，留在原处让你逐条看', { p0: r.done, p1: r.held.length }) : i18nT('通过 {p0} 条', { p0: r.done }), r.held.length > 0);
    }
    pickedKeys.value = pickedKeys.value.filter((k) => !keys.includes(k) || r.held.some((h) => k.endsWith(`:${h.id}`)));
    await after();
    return r;
  } catch (e) {
    say(errorMessage(e), true);
    return null;
  } finally {
    busy.value = '';
  }
}
async function approveOne(it: QueueItem, force = false): Promise<void> {
  const text = (edits[keyOf(it)] || '').trim();
  if (!text) return;
  const r = await act('approve', [keyOf(it)], { text, force });
  if (r && r.held.length) {
    const go = await hub.confirm(i18nT('这条回复没过草稿检查：{p0}。仍要通过吗？', { p0: r.held[0].issues.map(issueText).join(i18nT('、')) }), { danger: true });
    if (go) await approveOne(it, true);
  }
}
async function rewrite(it: QueueItem): Promise<void> {
  busy.value = keyOf(it);
  try {
    const r = await call<{ text: string }>('rules.queue.rewrite', { kind: it.kind, id: it.id });
    edits[keyOf(it)] = r.text;
    await after();
  } catch (e) {
    say(errorMessage(e), true);
  } finally {
    busy.value = '';
  }
}
async function remove(keys: string[]): Promise<void> {
  if (!(await hub.confirm(i18nT('把勾选的 {n} 条移出队列？草稿会丢掉，规则不会再给它们起草；已发出的只是不再显示在队列里。', { n: keys.length }), { danger: true }))) return;
  await act('delete', keys);
}
async function clean(): Promise<void> {
  if (!(await hub.confirm(i18nT('清理队列里所有「{p0}」的条目？', { p0: queueStateText(state.value) }), { danger: true }))) return;
  try {
    const r = await call<{ cleaned: number }>('rules.queue.clean', { state: state.value, platform: hub.platform.value });
    say(i18nT('清理了 {n} 条', { n: r.cleaned }));
    await after();
  } catch (e) {
    say(errorMessage(e), true);
  }
}
async function goSend(it: QueueItem): Promise<void> {
  const b = hub.boot.value;
  if (!b) return;
  if (it.kind === 'comment') {
    const c = (b.comments as RichComment[]).find((x) => x.id === it.id);
    if (!c) { say(i18nT('找不到这条评论'), true); return; }
    const r = await prepareCommentSend(b, c);
    say(r.text, r.bad);
    return;
  }
  try {
    const st = await call<DmState>('dm.state');
    const rep = st.replies.find((x) => x.id === it.id);
    if (!rep) { say(i18nT('找不到这条回复'), true); return; }
    const r = await prepareDmSend(b, st, rep);
    say(r.text, r.bad);
  } catch (e) {
    say(errorMessage(e), true);
  }
}
async function markSent(it: QueueItem): Promise<void> {
  if (!(await hub.confirm(i18nT('确认你已经在平台上亲自发出了这条回复？')))) return;
  try {
    await call(it.kind === 'dm' ? 'dm.update' : 'cm.update', { id: it.id, status: 'sent' });
    await after();
  } catch (e) {
    say(errorMessage(e), true);
  }
}
async function reopen(it: QueueItem): Promise<void> {
  try {
    await call(it.kind === 'dm' ? 'dm.update' : 'cm.update', { id: it.id, status: it.kind === 'dm' ? 'drafted' : 'new' });
    edits[keyOf(it)] = it.text;
    state.value = 'pending';
    await after();
  } catch (e) {
    say(errorMessage(e), true);
  }
}

watch(() => hub.platform.value, () => { void load(); });
onMounted(() => {
  void load().then(() => {
    if (!stats.value.pending && stats.value.manual) state.value = 'manual';
  });
});
defineExpose({ load });
</script>

<style scoped>
.rq { display: grid; gap: 10px; }
.ch-tile { cursor: pointer; }
.ch-tile.on { border-color: var(--color-brand); box-shadow: 0 0 0 1px var(--color-brand) inset; }
</style>
