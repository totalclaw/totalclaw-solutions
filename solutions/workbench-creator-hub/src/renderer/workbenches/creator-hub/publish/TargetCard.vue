<template>
  <article class="tc ch-card" :data-platform="target.platform" :data-account="key" :data-state="target.state" data-test="pub-target">
    <header class="tc-head">
      <strong>{{ accountName(boot, key) }}</strong>
      <span class="ch-chip" :class="stateTone(target.state)" data-test="pub-target-state">{{ stateLabel(target.state) }}</span>
      <small v-if="target.at && target.state === 'scheduled'" class="ch-muted">{{ $t('计划 {p0}', { p0: fmtTime(target.at) }) }}</small>
      <small class="ch-muted grow">{{ routeHint(target.route, post.action) }}</small>
      <button v-if="canFront" type="button" class="ch-btn xs ghost" data-test="pub-front" @click="front"><i class="ri-window-line"></i>{{ $t('调到前面') }}</button>
    </header>
    <p v-if="target.waitReason && target.state === 'scheduled'" class="ch-note warn">{{ serverNotice(target.waitReason, $t('等待中')) }}</p>
    <p v-else-if="target.note" class="ch-muted tc-note">{{ target.note }}</p>

    <!-- 逐项清单：自动填的打勾，其余一键复制 -->
    <details v-if="showChecklist" class="tc-list" :open="target.state === 'handback'">
      <summary>{{ $t('逐项清单（{n} 项要你填）', { n: manualCount }) }}</summary>
      <ul>
        <li v-for="f in fields" :key="f.key" :class="{ auto: f.auto }" :data-field="f.key">
          <span class="tc-k">{{ fieldLabel(f.key) }}<em v-if="f.after">{{ $t('发布后') }}</em></span>
          <span class="tc-v" :title="f.value">{{ fieldText(target.platform, f) }}</span>
          <span v-if="f.auto" class="ch-chip ok">{{ $t('已自动填') }}</span>
          <button v-else type="button" class="ch-btn xs" data-test="pub-copy" @click="copy(f)"><i class="ri-file-copy-line"></i>{{ $t('复制') }}</button>
        </li>
      </ul>
    </details>

    <!-- 首评（发布后由你贴出） -->
    <div v-if="firstCommentShown" class="tc-fc">
      <label class="ch-field">
        <span>{{ $t('首条评论草稿（发布后由你贴出）') }}</span>
        <textarea v-model="comment" class="ch-in" rows="2"></textarea>
      </label>
      <div class="ch-row">
        <button type="button" class="ch-btn xs ghost" :disabled="busy === 'fc'" @click="draftComment"><i :class="busy === 'fc' ? 'ri-loader-4-line spin' : 'ri-magic-line'"></i>{{ $t('AI 起草') }}</button>
        <button type="button" class="ch-btn xs" :disabled="!comment.trim()" @click="copyComment"><i class="ri-file-copy-line"></i>{{ $t('复制首评') }}</button>
      </div>
    </div>

    <!-- 诊断快照 -->
    <details v-if="target.diag" class="tc-diag" data-test="pub-diag">
      <summary>{{ $t('诊断快照（{p0}）', { p0: fmtTime(target.diag.at) }) }}</summary>
      <p class="ch-msg bad">{{ target.diag.reason }}</p>
      <p v-if="target.diag.url" class="ch-muted">{{ target.diag.url }}</p>
      <img v-if="shotUrl" :src="shotUrl" alt="" class="tc-shot" />
      <pre v-if="target.diag.text">{{ target.diag.text.slice(0, 1500) }}</pre>
    </details>

    <footer class="ch-row wrap tc-actions">
      <template v-if="['ready', 'scheduled', 'failed', 'drafted', 'cancelled', 'draft'].includes(target.state)">
        <button type="button" class="ch-btn sm pri" :disabled="!!busy" data-test="pub-prepare" @click="prepare(false)">
          <i :class="busy === 'prep' ? 'ri-loader-4-line spin' : 'ri-send-plane-line'"></i>{{ target.state === 'scheduled' ? $t('立即准备') : $t('准备发布') }}
        </button>
        <button v-if="target.waitReason && target.state === 'scheduled'" type="button" class="ch-btn sm" :disabled="!!busy" data-test="pub-prepare-anyway" @click="prepare(true)">{{ $t('已处理，继续准备') }}</button>
      </template>
      <template v-if="target.state === 'handback'">
        <button v-if="post.action === 'draft'" type="button" class="ch-btn sm pri" data-test="pub-mark-drafted" @click="mark('drafted')"><i class="ri-draft-line"></i>{{ $t('我已存到平台草稿箱') }}</button>
        <button v-else type="button" class="ch-btn sm pri" data-test="pub-mark-review" @click="mark('review')"><i class="ri-cursor-line"></i>{{ $t('我已点发布') }}</button>
        <button v-if="target.route === 'manual'" type="button" class="ch-btn sm" @click="reopen"><i class="ri-external-link-line"></i>{{ $t('重新打开发布页') }}</button>
        <button type="button" class="ch-btn sm ghost" @click="giveUp">{{ $t('这次不发了') }}</button>
      </template>
      <template v-if="target.state === 'review'">
        <span class="ch-muted">{{ $t('去平台的作品管理里看一眼：') }}</span>
        <button type="button" class="ch-btn sm" @click="openWorks"><i class="ri-external-link-line"></i>{{ $t('打开作品管理') }}</button>
        <button type="button" class="ch-btn sm pri" data-test="pub-mark-published" @click="mark('published')"><i class="ri-check-line"></i>{{ $t('已发出') }}</button>
        <button type="button" class="ch-btn sm" data-test="pub-mark-not" @click="mark('handback', $t('核对时平台上没看到，回到等你点发布'))">{{ $t('没发出去') }}</button>
      </template>
      <button v-if="target.state === 'failed' && !target.diag" type="button" class="ch-btn sm ghost" :disabled="!!busy" @click="diag"><i class="ri-camera-line"></i>{{ $t('留诊断快照') }}</button>
    </footer>
  </article>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import type { CreatorHubBoot } from '../../../../shared/creatorHub/types';
import { FIRST_COMMENT_PLATFORMS, effective, fieldsFor, manualPage, pageUrl, xTruncate, type ChecklistField } from '../../../../main/services/creatorHub/publish/rules';
import type { PubPost, PubTarget, TargetState } from '../../../../main/services/creatorHub/publish/store';
import { useHub } from '../console/hubContext';
import { contextFor, copyText, openForUser } from '../pageIo';
import { accountName, errorMessage, fmtTime, hub, serverNotice } from '../shared';
import { prepareAndRecord } from './flow';
import { copyValue, fieldLabel, fieldText, routeHint, stateLabel, stateTone } from './labels';
import { bringForward, captureDiag, rowKey, tabOf } from './routes';

const props = defineProps<{ post: PubPost; target: PubTarget; boot: CreatorHubBoot }>();
const emit = defineEmits<{ changed: []; run: [runId: string] }>();
const ctx = useHub();

const def = computed(() => props.boot.platforms.find((p) => p.id === props.target.platform));
/** 这一行的 key：默认账号 = 平台 id；同平台后加的账号 = 账号 id（主进程按它找到这一行） */
const key = computed(() => rowKey(props.target));
const fields = computed<ChecklistField[]>(() => fieldsFor(props.target.platform, props.post.content, props.target.opts, props.target.route));
const manualCount = computed(() => fields.value.filter((f) => !f.auto).length);
const showChecklist = computed(() => !['published', 'cancelled'].includes(props.target.state));
const canFront = computed(() => !!def.value && props.target.state === 'handback' && tabOf(def.value, props.target.route, props.target.accountId).browser === 'embedded' && props.target.route !== 'publishRun');
const firstCommentShown = computed(() => FIRST_COMMENT_PLATFORMS.includes(props.target.platform) && ['handback', 'review', 'published'].includes(props.target.state));

const busy = ref<'' | 'prep' | 'fc' | 'diag'>('');
const comment = ref(props.target.opts.firstComment || '');
watch(() => props.target.opts.firstComment, (v) => { if (v && !comment.value) comment.value = v; });

const shotUrl = ref('');
watch(() => props.target.diag?.shot, async (p) => {
  shotUrl.value = '';
  if (!p) return;
  try {
    const [m] = await hub<Array<{ url: string }>>('pub.mediaInfo', { paths: [p] });
    shotUrl.value = m?.url || '';
  } catch { /* 截图丢了就不显示 */ }
}, { immediate: true });

async function copy(f: ChecklistField): Promise<void> {
  const ok = await copyText(copyValue(props.target.platform, f));
  ctx.toast(ok ? 'success' : 'error', ok ? i18nT('已复制「{p0}」', { p0: fieldLabel(f.key) }) : i18nT('复制失败，请手动复制'));
}

async function front(): Promise<void> {
  if (!def.value) return;
  if (!(await bringForward(def.value, props.target.route, props.target.accountId))) ctx.toast('warn', i18nT('没找到那一页：它可能已经关了，点「重新打开发布页」'));
}

async function reopen(): Promise<void> {
  const d = def.value;
  if (!d) return;
  if (await bringForward(d, props.target.route, props.target.accountId)) return;
  const e = effective(d.id, props.post.content, props.target.opts);
  const page = manualPage(d.id, props.post.content.kind, props.target.opts);
  const url = d.id === 'facebook' && props.target.opts.fbTarget === 'group' && props.target.opts.groupUrl
    ? props.target.opts.groupUrl
    : pageUrl(d, page, { text: d.id === 'twitter' ? xTruncate(e.caption, props.target.opts.premium ? 4000 : 280) : '' });
  try {
    await openForUser(d.browser, d.id, url, tabOf(d, 'manual', props.target.accountId).contextId);
  } catch (err) {
    ctx.toast('error', errorMessage(err));
  }
}

async function openWorks(): Promise<void> {
  const d = def.value;
  if (!d) return;
  try {
    // 这一行是哪个账号发的，就在哪个账号的标签里看作品管理
    await openForUser(d.browser, d.id, d.urls.works, d.browser === 'external' ? undefined : contextFor(key.value));
  } catch (err) {
    ctx.toast('error', errorMessage(err));
  }
}

async function mark(state: TargetState, note?: string): Promise<void> {
  try {
    await hub('pub.mark', { id: props.post.id, platform: key.value, state, ...(note ? { note } : {}) });
    emit('changed');
  } catch (e) {
    ctx.toast('error', errorMessage(e));
  }
}

async function giveUp(): Promise<void> {
  if (!(await ctx.confirm(i18nT('确定这次不在 {p0} 发了吗？已打开的发布页请你自己关掉（工作台不替你点任何按钮）。', { p0: accountName(props.boot, key.value) })))) return;
  try {
    await hub('pub.cancel', { id: props.post.id, platforms: [key.value] });
    emit('changed');
  } catch (e) {
    ctx.toast('error', errorMessage(e));
  }
}

async function prepare(ignoreBusy: boolean): Promise<void> {
  busy.value = 'prep';
  try {
    if (['draft', 'failed', 'cancelled', 'drafted', 'scheduled'].includes(props.target.state)) {
      await hub('pub.now', { id: props.post.id, platforms: [key.value] });
    }
    const out = await ctx.runTask({
      type: 'publish',
      title: i18nT('准备发布：{p0}（{p1}）', { p0: props.post.content.title || props.post.content.body.slice(0, 20), p1: accountName(props.boot, key.value) }),
      platform: props.target.platform,
      ...(props.target.accountId ? { accountId: props.target.accountId } : {}),
      ref: props.post.id,
      page: 'publish',
      estimateSec: 45,
    }, (t) => prepareAndRecord(props.post.id, [key.value], {
      boot: props.boot,
      trigger: 'manual',
      ignoreBusy,
      confirm: (text, danger) => ctx.confirm(text, { danger }),
      stage: (s) => t.stage(s),
      onRun: (id) => emit('run', id),
    }));
    for (const s of out.skipped) ctx.toast('warn', `${accountName(props.boot, String(s.platform))}${i18nT('：')}${s.reason}`);
    for (const r of out.results) if (r.state === 'failed') ctx.toast('error', `${accountName(props.boot, String(r.platform))}${i18nT('：')}${r.note}`);
  } catch (e) {
    ctx.toast('error', errorMessage(e));
  } finally {
    busy.value = '';
    emit('changed');
  }
}

async function diag(): Promise<void> {
  busy.value = 'diag';
  try {
    await captureDiag(props.post, props.target, props.boot, props.target.note || i18nT('你手动留的快照'));
    emit('changed');
  } finally {
    busy.value = '';
  }
}

async function draftComment(): Promise<void> {
  busy.value = 'fc';
  try {
    const r = await hub<{ text: string }>('pub.firstComment', { platform: props.target.platform, content: props.post.content, opts: props.target.opts });
    comment.value = r.text;
  } catch (e) {
    ctx.toast('error', errorMessage(e));
  } finally {
    busy.value = '';
  }
}

async function copyComment(): Promise<void> {
  const ok = await copyText(comment.value.trim());
  ctx.toast(ok ? 'success' : 'error', ok ? i18nT('首评已复制：发布后到作品下面贴出') : i18nT('复制失败，请手动复制'));
}
</script>

<style scoped>
.tc { display: flex; flex-direction: column; gap: 8px; }
.tc-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.grow { flex: 1; }
.tc-note { margin: 0; font-size: 13px; }
.tc-list ul { list-style: none; margin: 6px 0 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
.tc-list li { display: grid; grid-template-columns: 150px 1fr auto; gap: 8px; align-items: center; font-size: 13px; padding: 4px 6px; border-radius: var(--radius-4); }
.tc-list li:hover { background: var(--color-bg-hover); }
.tc-list li.auto .tc-v { color: var(--color-text-secondary); }
.tc-k em { font-style: normal; margin-left: 4px; font-size: 11px; color: var(--color-warning); }
.tc-v { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tc-diag pre { max-height: 160px; overflow: auto; font-size: 12px; white-space: pre-wrap; background: var(--color-bg-hover); padding: 6px; border-radius: var(--radius-4); }
.tc-shot { max-width: 100%; max-height: 240px; border: 1px solid var(--color-border); border-radius: var(--radius-4); }
.tc-actions { gap: 6px; }
</style>
