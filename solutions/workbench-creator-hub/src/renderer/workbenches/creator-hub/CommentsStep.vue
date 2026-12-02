<template>
  <div class="ch-section" data-test="ch-comments">
    <p class="ch-note">
      <i class="ri-chat-check-line"></i>
      <span>{{ $t('只处理你自己作品下的评论：工作台读评论、AI 起草回复，由你逐条修改确认；确认后复制回复并在平台页面定位到那条评论，由你本人粘贴并点发送。工作台不会自动发评论、点赞、关注或私信。') }}</span>
    </p>
    <p v-if="!platforms.length" class="ch-empty">{{ $t('还没有已登录的平台：先在第 1 步登录并检测登录态。') }}</p>
    <template v-else>
      <div class="ch-row">
        <div class="ch-seg wrap">
          <button v-for="p in platforms" :key="p.id" type="button" :class="{ on: current === p.id }" :data-test="`ch-cm-pick-${p.id}`" @click="current = p.id">
            {{ platformName(p.id) }}<small v-if="pendingOf(p.id)">· {{ pendingOf(p.id) }}</small>
          </button>
        </div>
      </div>
      <div class="ch-row">
        <button type="button" class="ch-btn pri" :disabled="busy !== ''" data-test="ch-cm-read" @click="read(true)">
          <i :class="busy === 'read' ? 'ri-loader-4-line spin' : 'ri-chat-download-line'"></i>{{ $t('读取最新评论') }}
        </button>
        <button type="button" class="ch-btn" :disabled="busy !== ''" @click="read(false)"><i class="ri-focus-3-line"></i>{{ $t('读取当前页面') }}</button>
        <span class="ch-muted">{{ $t('打开平台的评论 / 互动页，只读页面上能看到的评论。') }}</span>
      </div>
      <p v-if="message" class="ch-msg" :class="{ bad: messageBad }" role="status">{{ message }}</p>

      <div class="ch-row">
        <label class="ch-field grow">
          <span>{{ $t('回复人设与语气') }}</span>
          <input v-model="persona" class="ch-in" :placeholder="$t('例如：品牌官方号，亲切简短，不承诺价格')" />
        </label>
        <button type="button" class="ch-btn pri" :disabled="!selected.length || busy !== ''" data-test="ch-cm-draft" @click="draft">
          <i :class="busy === 'draft' ? 'ri-loader-4-line spin' : 'ri-quill-pen-line'"></i>{{ $t('AI 起草回复（{n}）', { n: selected.length }) }}
        </button>
      </div>

      <div class="ch-seg">
        <button v-for="f in filters" :key="f.id" type="button" :class="{ on: filter === f.id }" @click="filter = f.id">{{ f.label }} · {{ f.count }}</button>
      </div>

      <ul class="ch-comments">
        <li v-for="c in shown" :key="c.id" :class="`is-${c.status}`" :data-comment="c.id" :data-status="c.status">
          <div class="ch-chead">
            <input v-if="c.status === 'new' || c.status === 'drafted'" v-model="selected" type="checkbox" :value="c.id" :aria-label="$t('选择')" />
            <strong>{{ c.author || $t('（昵称未识别）') }}</strong>
            <small v-if="c.time">{{ c.time }}</small>
            <small v-if="c.workTitle" class="ellipsis">· {{ c.workTitle }}</small>
            <em class="ch-chip" :class="c.status">{{ commentStatusLabel(c.status) }}</em>
          </div>
          <p class="ch-ctext">{{ c.text }}</p>
          <template v-if="c.status !== 'skipped' && c.status !== 'sent'">
            <textarea
              v-if="c.draft !== undefined || c.status === 'approved' || writing.includes(c.id)"
              v-model="drafts[c.id]"
              class="ch-in"
              rows="2"
              :readonly="c.status === 'approved'"
              :placeholder="c.draft === '' ? $t('AI 建议这条不回复（辱骂 / 广告等），需要的话自己写') : ''"
              :data-test="`ch-cm-text-${c.id}`"
            ></textarea>
            <div class="ch-row">
              <template v-if="c.status === 'approved'">
                <button type="button" class="ch-btn sm pri" :disabled="busy !== ''" :data-test="`ch-cm-goto-${c.id}`" @click="goSend(c.id)"><i class="ri-clipboard-line"></i>{{ $t('复制回复并定位到评论') }}</button>
                <button type="button" class="ch-btn sm" :disabled="busy !== ''" :data-test="`ch-cm-sent-${c.id}`" @click="mark(c.id, 'sent')"><i class="ri-check-double-line"></i>{{ $t('我已在平台发出') }}</button>
                <button type="button" class="ch-btn sm ghost" :disabled="busy !== ''" @click="mark(c.id, 'new')">{{ $t('改回复') }}</button>
              </template>
              <template v-else>
                <button v-if="c.draft !== undefined || writing.includes(c.id)" type="button" class="ch-btn sm pri" :disabled="busy !== '' || !(drafts[c.id] || '').trim()" :data-test="`ch-cm-approve-${c.id}`" @click="approve(c.id)">
                  <i class="ri-check-line"></i>{{ $t('确认这条回复') }}
                </button>
                <button v-else type="button" class="ch-btn sm ghost" @click="writeOwn(c.id)">{{ $t('自己写回复') }}</button>
              </template>
              <button type="button" class="ch-btn sm ghost" :disabled="busy !== ''" @click="mark(c.id, 'skipped')">{{ $t('跳过') }}</button>
            </div>
          </template>
          <p v-else-if="c.status === 'sent'" class="ch-muted">{{ $t('已发出：{p0}', { p0: c.final || '' }) }} · {{ fmtTime(c.sentAt) }}</p>
        </li>
      </ul>
      <p v-if="!shown.length" class="ch-empty">{{ $t('这一栏没有评论。') }}</p>
    </template>
  </div>
</template>

<script setup lang="ts">
/**
 * 第 3 步 · 评论回复：读本账号作品的评论 → AI 起草 → 人逐条改、确认 → 复制回复并在平台页面定位那条评论 → 人本人发出后点「我已在平台发出」。
 * 「发出」这个动作只由人在平台上完成；没确认过的回复不能标记为已发出（主进程同样拦）。
 */
import { computed, reactive, ref, watch } from 'vue';
import { t as i18nT } from '../../i18n';
import type { CreatorPlatformId } from '../../../shared/creatorHub/platforms';
import type { CommentStatus, CreatorComment, CreatorHubBoot } from '../../../shared/creatorHub/types';
import { commentStatusLabel, errorMessage, fmtTime, hub, loggedInPlatforms, platformName, type StepCtl } from './shared';
import { capturePage, contextFor, copyText, highlightInPage, openForUser } from './pageIo';

const props = defineProps<{ boot: CreatorHubBoot; ctl: StepCtl }>();
const emit = defineEmits<{ (e: 'changed'): void }>();

const platforms = computed(() => loggedInPlatforms(props.boot));
const current = ref<CreatorPlatformId | ''>('');
watch(platforms, (list) => {
  if (!list.some((p) => p.id === current.value)) current.value = list[0]?.id || '';
}, { immediate: true });
const def = computed(() => props.boot.platforms.find((p) => p.id === current.value) || null);
const persona = ref(props.boot.settings.replyPersona || '');
const busy = ref<'' | 'read' | 'draft'>('');
const message = ref('');
const messageBad = ref(false);
function say(text: string, bad = false): void { message.value = text; messageBad.value = bad; }

const mine = computed<CreatorComment[]>(() => props.boot.comments.filter((c) => c.platform === current.value).sort((a, b) => b.fetchedAt - a.fetchedAt));
type Filter = 'todo' | 'approved' | 'sent' | 'skipped';
const filter = ref<Filter>('todo');
const bucket = (s: CommentStatus): Filter => (s === 'new' || s === 'drafted' ? 'todo' : s);
const filters = computed(() => ([
  { id: 'todo' as const, label: i18nT('待处理') },
  { id: 'approved' as const, label: i18nT('待你发出') },
  { id: 'sent' as const, label: i18nT('已发出') },
  { id: 'skipped' as const, label: i18nT('已跳过') },
]).map((f) => ({ ...f, count: mine.value.filter((c) => bucket(c.status) === f.id).length })));
const shown = computed(() => mine.value.filter((c) => bucket(c.status) === filter.value));
const selected = ref<string[]>([]);
const drafts = reactive<Record<string, string>>({});
watch(() => props.boot.comments, (list) => {
  for (const c of list) {
    if (drafts[c.id] === undefined || c.status === 'approved') drafts[c.id] = c.final || c.draft || '';
  }
  selected.value = selected.value.filter((id) => list.some((c) => c.id === id && (c.status === 'new' || c.status === 'drafted')));
}, { immediate: true });

function pendingOf(id: string): number {
  return props.boot.comments.filter((c) => c.platform === id && (c.status === 'new' || c.status === 'drafted' || c.status === 'approved')).length;
}

async function read(navigate: boolean): Promise<void> {
  const p = def.value;
  if (!p || busy.value) return;
  busy.value = 'read';
  say(i18nT('正在打开并读取 {p0} 的评论页…', { p0: platformName(p.id) }));
  try {
    // 频率闸门不放行只是「还不能读」，不算这一步失败：不改步骤状态，只提示要等多久
    let permit: { url: string; browser: 'embedded' | 'external' };
    try {
      permit = await hub('read.begin', { platform: p.id, kind: 'comments' });
    } catch (e) {
      say(errorMessage(e), true);
      return;
    }
    props.ctl.start();
    const page = await capturePage({ browser: permit.browser, contextId: contextFor(p.id), ...(navigate ? { url: permit.url } : {}), scrolls: 1 });
    const r = await hub<{ added: number; dropped: number; total: number }>('comments.ingest', { platform: p.id, page });
    emit('changed');
    filter.value = 'todo';
    say(i18nT('新增 {p0} 条评论（共 {p1} 条；{p2} 条对不上页面原文已丢弃）', { p0: r.added, p1: r.total, p2: r.dropped }));
    props.ctl.done(i18nT('{p0}：{p1} 条评论', { p0: platformName(p.id), p1: r.total }));
  } catch (e) {
    say(errorMessage(e), true);
    props.ctl.fail(e);
  } finally {
    busy.value = '';
  }
}

async function draft(): Promise<void> {
  if (!selected.value.length || busy.value) return;
  busy.value = 'draft';
  props.ctl.start();
  try {
    const list = await hub<CreatorComment[]>('comments.draft', { ids: selected.value.slice(0, 20), persona: persona.value });
    for (const c of list) drafts[c.id] = c.draft || '';
    selected.value = [];
    emit('changed');
    say(i18nT('已起草 {n} 条回复：逐条看过、改好后点「确认这条回复」', { n: list.length }));
    props.ctl.done();
  } catch (e) {
    say(errorMessage(e), true);
    props.ctl.fail(e);
  } finally {
    busy.value = '';
  }
}

/** 没让 AI 起草、想自己写的评论：只在本页展开输入框（不改 props） */
const writing = ref<string[]>([]);
function writeOwn(id: string): void {
  if (!writing.value.includes(id)) writing.value = [...writing.value, id];
}

async function approve(id: string): Promise<void> {
  try {
    await hub('comments.update', { id, status: 'approved', final: drafts[id] || '' });
    emit('changed');
    say(i18nT('已确认。点「复制回复并定位到评论」，到平台页面里粘贴并由你发出。'));
  } catch (e) {
    say(errorMessage(e), true);
  }
}

async function mark(id: string, status: CommentStatus): Promise<void> {
  try {
    await hub('comments.update', { id, status });
    emit('changed');
    if (status === 'sent') props.ctl.done(i18nT('已发出 {n} 条回复', { n: props.boot.comments.filter((c) => c.status === 'sent').length + 1 }));
  } catch (e) {
    say(errorMessage(e), true);
  }
}

async function goSend(id: string): Promise<void> {
  const c = props.boot.comments.find((x) => x.id === id);
  const p = def.value;
  if (!c || !p) return;
  const copied = await copyText(c.final || drafts[id] || '');
  try {
    if (p.browser === 'external') {
      await openForUser('external', p.id, p.urls.comments);
      say(copied ? i18nT('回复已复制。请在弹出的 Chrome 里找到这条评论，粘贴并由你发出，然后回来点「我已在平台发出」。') : i18nT('复制失败，请手动复制上面的回复文字。'), !copied);
      return;
    }
    const ctx = contextFor(p.id);
    await openForUser('embedded', p.id, p.urls.comments);
    // 等页面出来再找那条评论（找不到就只提示，不乱点）
    await new Promise((r) => setTimeout(r, 2500));
    const found = await highlightInPage(ctx, c.text);
    say([
      copied ? i18nT('回复已复制。') : i18nT('复制失败，请手动复制上面的回复文字。'),
      found ? i18nT('右侧页面已定位并描出这条评论：点它的「回复」，粘贴后由你发出，再回来点「我已在平台发出」。') : i18nT('没在当前页面找到这条评论（可能需要翻页或进入对应作品），请你在右侧页面里找到它后粘贴发出。'),
    ].join(''), !copied);
  } catch (e) {
    say(errorMessage(e), true);
  }
}
</script>
