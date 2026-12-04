<template>
  <div class="ch-section" data-test="ch-publish">
    <p class="ch-note">
      <i class="ri-hand-heart-line"></i>
      <span>{{ $t('一条视频发到多个平台：能自动的平台由工作台上传视频、填好文案，最后的「发布」一律由你在平台页面上点；其余平台打开上传页、复制好文案，由你上传发布。内容由你负责审核。') }}</span>
    </p>

    <div class="ch-form">
      <label class="ch-field">
        <span>{{ $t('视频文件') }}</span>
        <div class="ch-drop" :class="{ over: dragOver }" @dragover.prevent="dragOver = true" @dragleave="dragOver = false" @drop.prevent="onDrop">
          <i class="ri-movie-2-line"></i>
          <strong class="ellipsis" :title="mediaPath">{{ mediaPath ? fileName(mediaPath) : $t('拖入视频，或点右边选择') }}</strong>
          <button type="button" class="ch-btn sm" data-test="ch-pub-pick" @click="pick">{{ $t('选择视频') }}</button>
        </div>
      </label>
      <label class="ch-field">
        <span>{{ $t('标题') }}</span>
        <input v-model="title" class="ch-in" maxlength="80" :placeholder="$t('这条内容的标题')" data-test="ch-pub-title" />
      </label>
      <label class="ch-field">
        <span>{{ $t('正文 / 说明') }}</span>
        <textarea v-model="caption" class="ch-in" rows="3" :placeholder="$t('发布正文；也作为 AI 改写各平台文案的依据')" data-test="ch-pub-caption"></textarea>
      </label>
    </div>

    <h4 class="ch-h4">{{ $t('发布到') }}</h4>
    <div class="ch-pubgrid">
      <label v-for="p in boot.platforms" :key="p.id" class="ch-pubopt" :class="{ on: picked.includes(p.id) }" :data-platform="p.id">
        <input v-model="picked" type="checkbox" :value="p.id" />
        <span class="ch-mark sm" :style="{ background: p.color }">{{ p.mark }}</span>
        <span class="grow">
          <strong>{{ platformName(p.id) }}</strong>
          <small>{{ routeLabel(p.publish) }}</small>
        </span>
        <em v-if="boot.accounts[p.id]?.status !== 'logged_in'" class="ch-chip warn">{{ $t('未登录') }}</em>
      </label>
    </div>

    <div class="ch-row">
      <button type="button" class="ch-btn" :disabled="!title.trim() || !picked.length || busy !== ''" data-test="ch-pub-ai" @click="suggest">
        <i :class="busy === 'ai' ? 'ri-loader-4-line spin' : 'ri-magic-line'"></i>{{ $t('AI 按平台改写文案') }}
      </button>
      <span class="ch-muted">{{ $t('可选：按各平台习惯改写，改完你可以再逐条修改。') }}</span>
    </div>
    <div v-if="picked.length" class="ch-captions">
      <!-- 国内四平台走同一条发布任务，只能共用一条正文（发布预览里还可以再改） -->
      <label v-if="domesticPicked.length" class="ch-field">
        <span>{{ $t('国内平台共用正文：{p0}', { p0: domesticPicked.map((id) => platformName(id)).join(' / ') }) }}</span>
        <textarea v-model="cnCaption" class="ch-in" rows="2" :placeholder="caption" data-test="ch-pub-cap-cn"></textarea>
      </label>
      <label v-for="id in otherPicked" :key="id" class="ch-field">
        <span>{{ platformName(id) }}</span>
        <textarea v-model="captions[id]" class="ch-in" rows="2" :placeholder="caption" :data-test="`ch-pub-cap-${id}`"></textarea>
      </label>
    </div>

    <label class="ch-check">
      <input v-model="confirmed" type="checkbox" data-test="ch-pub-confirm" />
      <span>{{ $t('我已核对视频与文案，最后的「发布」由我本人在平台上确认') }}</span>
    </label>
    <div class="ch-row">
      <button type="button" class="ch-btn pri" :disabled="!canStart" data-test="ch-pub-start" @click="start">
        <i :class="busy === 'start' ? 'ri-loader-4-line spin' : 'ri-send-plane-2-line'"></i>{{ $t('开始准备发布') }}
      </button>
      <span v-if="!mediaPath" class="ch-muted">{{ $t('先选择视频文件') }}</span>
    </div>
    <p v-if="message" class="ch-msg" :class="{ bad: messageBad }" role="status">{{ message }}</p>

    <!-- 国内四个平台：宿主方案页内发布任务（预览 → 登录复核 → 你点「确认发布」才提交） -->
    <PublishRunPanel :owner-path="ROUTE_PATH" :focus-id="focusRunId" />

    <!-- Meta / YouTube：放好视频与文案，停在人工闸门 -->
    <ul v-if="overseasRuns.length" class="ch-runs">
      <li v-for="r in overseasRuns" :key="r.platformId" :class="`is-${r.state}`">
        <strong>{{ r.platform }}</strong>
        <span class="ch-steps-inline">
          <em v-for="s in visibleSteps(r)" :key="s.key" :class="s.state">{{ s.label }}</em>
          <em v-if="r.state === 'done'" class="handback">{{ $t('视频已放入，文案与「发布」请在平台上由你完成') }}</em>
        </span>
        <button v-if="r.state === 'done'" type="button" class="ch-btn xs" @click="copyCaption(r.platformId)"><i class="ri-clipboard-line"></i>{{ $t('复制文案') }}</button>
        <small>{{ r.detail }}</small>
      </li>
    </ul>

    <!-- 手动平台：打开上传页 + 复制文案 -->
    <ul v-if="manualList.length" class="ch-runs" data-test="ch-pub-manual">
      <li v-for="id in manualList" :key="id">
        <strong>{{ platformName(id) }}</strong>
        <button type="button" class="ch-btn sm" @click="copyCaption(id)"><i class="ri-clipboard-line"></i>{{ $t('复制文案') }}</button>
        <button type="button" class="ch-btn sm pri" :data-test="`ch-pub-open-${id}`" @click="openUpload(id)"><i class="ri-upload-cloud-2-line"></i>{{ $t('打开上传页') }}</button>
        <small>{{ $t('在打开的上传页里选择视频文件（{p0}），粘贴文案，由你点发布。', { p0: fileName(lastMedia) }) }}</small>
      </li>
    </ul>

    <section v-if="boot.publishes.length" class="ch-sub">
      <h4>{{ $t('最近的发布记录（本机）') }}</h4>
      <ul class="ch-list">
        <li v-for="rec in boot.publishes.slice(0, 6)" :key="rec.id">
          <strong>{{ rec.title || fileName(rec.mediaPath) }}</strong>
          <small>{{ fmtTime(rec.at) }}</small>
          <span v-for="p in rec.platforms" :key="p.id" class="ch-chip" :class="p.state">{{ platformName(p.id) }} · {{ publishStateLabel(p.state) }}</span>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
/**
 * 第 4 步 · 多平台发布：复用宿主现成的发布链路，不自己写一套。
 *   - 抖音 / 快手 / 小红书 / 视频号 → 宿主「方案页内发布任务」（PublishRunPanel：自动上传 + 填文案 → 你点「确认发布」才提交）；
 *   - Facebook / Instagram / YouTube → 与海外广告工作台同一套 runOverseasPublish，autoPublish 固定为 false：放好视频与文案就停，最后由人点；
 *   - 其余平台 → 打开平台自己的上传页 + 复制文案，人工上传发布。
 * 最终的「发布」从不由工作台点。
 */
import { computed, reactive, ref } from 'vue';
import { t as i18nT } from '../../i18n';
import PublishRunPanel from '../../components/PublishRunPanel.vue';
import { overseasPublishStepsFor, runOverseasPublish, type OverseasPublishRun } from '../../composables/overseasPublish';
import type { CreatorPlatformId } from '../../../shared/creatorHub/platforms';
import type { CreatorHubBoot, PublishPlatformState, PublishRecord } from '../../../shared/creatorHub/types';
import { errorMessage, fmtTime, hub, platformName, ROUTE_PATH, routeLabel, type StepCtl } from './shared';
import { copyText, openForUser } from './pageIo';

const props = defineProps<{ boot: CreatorHubBoot; ctl: StepCtl }>();
const emit = defineEmits<{ (e: 'changed'): void }>();

const mediaPath = ref('');
const lastMedia = ref('');
const title = ref('');
const caption = ref('');
const picked = ref<CreatorPlatformId[]>([]);
const captions = reactive<Record<string, string>>({});
const confirmed = ref(false);
const busy = ref<'' | 'ai' | 'start'>('');
const dragOver = ref(false);
const focusRunId = ref('');
const overseasRuns = ref<OverseasPublishRun[]>([]);
const manualList = ref<CreatorPlatformId[]>([]);
const message = ref('');
const messageBad = ref(false);
function say(text: string, bad = false): void { message.value = text; messageBad.value = bad; }

const VIDEO_RE = /\.(mp4|mov|m4v|webm)$/i;
const canStart = computed(() => !!mediaPath.value && !!title.value.trim() && picked.value.length > 0 && confirmed.value && busy.value === '');
const routeOf = (id: CreatorPlatformId) => props.boot.platforms.find((p) => p.id === id)?.publish || 'manual';

/**
 * 这里固定 autoPublish=false：宿主只负责打开编辑器 / 上传页并放入视频，然后把没走到的「填写文案 / 提交发布 / 回读」
 * 也收尾成 done（Meta 那条甚至回 status=published）。这几步一律不显示，免得用户以为已经发出去了 ——
 * 文案和最后的发布都由人在平台上完成，工作台不知道人点没点。
 */
const HUMAN_STEPS = new Set(['caption', 'submit', 'verify', 'decide']);
function visibleSteps(r: OverseasPublishRun) {
  return r.steps.filter((s) => !HUMAN_STEPS.has(s.key));
}

function fileName(p: string): string {
  return String(p || '').split(/[\\/]/).pop() || '';
}

function publishStateLabel(s: PublishPlatformState): string {
  switch (s) {
    case 'prepared': return i18nT('已准备');
    case 'handback': return i18nT('等你点发布');
    case 'submitted': return i18nT('已提交');
    case 'manual': return i18nT('人工上传');
    default: return i18nT('未完成');
  }
}

async function pick(): Promise<void> {
  try {
    const r = await hub<{ path: string }>('media.pick');
    if (r.path) mediaPath.value = r.path;
  } catch (e) {
    say(errorMessage(e), true);
  }
}

function onDrop(ev: DragEvent): void {
  dragOver.value = false;
  const f = ev.dataTransfer?.files?.[0];
  if (!f) return;
  const getPath = (window as any).electronAPI?.getPathForFile as ((x: File) => string) | undefined;
  const p = getPath ? getPath(f) : (f as any).path || '';
  if (p && VIDEO_RE.test(p)) mediaPath.value = p;
  else say(i18nT('只支持 mp4 / mov / m4v / webm 视频'), true);
}

async function suggest(): Promise<void> {
  busy.value = 'ai';
  try {
    const r = await hub<Record<string, string>>('publish.captions', { title: title.value, brief: caption.value, platforms: picked.value });
    for (const [k, v] of Object.entries(r)) captions[k] = v;
    const firstCn = domesticPicked.value.find((id) => r[id]);
    if (firstCn) cnCaption.value = r[firstCn];
    say(i18nT('已按平台改写 {n} 条文案，请逐条看过再发布', { n: Object.keys(r).length }));
  } catch (e) {
    say(errorMessage(e), true);
  } finally {
    busy.value = '';
  }
}

const domesticPicked = computed(() => picked.value.filter((id) => routeOf(id) === 'publishRun'));
const otherPicked = computed(() => picked.value.filter((id) => routeOf(id) !== 'publishRun'));
/** 国内平台共用的一条正文 */
const cnCaption = ref('');
const captionFor = (id: string) => ((routeOf(id as CreatorPlatformId) === 'publishRun' ? cnCaption.value : captions[id]) || '').trim() || caption.value.trim() || title.value.trim();

async function start(): Promise<void> {
  if (!canStart.value) return;
  if (!VIDEO_RE.test(mediaPath.value)) { say(i18nT('只支持 mp4 / mov / m4v / webm 视频'), true); return; }
  busy.value = 'start';
  props.ctl.start();
  lastMedia.value = mediaPath.value;
  overseasRuns.value = [];
  manualList.value = [];
  let rec: PublishRecord | null = null;
  const notes: string[] = [];
  /** 哪些平台没准备成（一个平台失败不拦其它平台；最后这一步按有没有失败标完成 / 失败） */
  const failures: string[] = [];
  try {
    rec = await hub<PublishRecord>('publish.record', { title: title.value, caption: caption.value, mediaPath: mediaPath.value, platforms: picked.value.map((id) => ({ id })) });
    const domestic = picked.value.filter((id) => routeOf(id) === 'publishRun');
    const overseas = picked.value.filter((id) => routeOf(id) === 'meta' || routeOf(id) === 'youtube');
    manualList.value = picked.value.filter((id) => routeOf(id) === 'manual');

    if (domestic.length) {
      try {
        const api = (window as any).electronAPI?.publishRuns;
        if (!api?.start) throw new Error(i18nT('当前版本未开放国内平台发布'));
        const run = await api.start({
          kind: 'video',
          ownerPath: ROUTE_PATH,
          input: { videoPath: mediaPath.value, projectName: title.value.trim(), caption: captionFor(domestic[0]), topics: {}, platforms: domestic },
        });
        focusRunId.value = String(run?.id || '');
        for (const id of domestic) await hub('publish.update', { id: rec.id, platform: id, state: 'prepared', note: i18nT('在下方发布预览里确认') });
        notes.push(i18nT('国内平台已进入下方「发布预览」：没登录的平台会先打开登录页，确认无误后由你点「确认发布」。'));
      } catch (e) {
        const msg = errorMessage(e);
        for (const id of domestic) await hub('publish.update', { id: rec.id, platform: id, state: 'failed', note: msg });
        failures.push(`${domestic.map((id) => platformName(id)).join(' / ')}${i18nT('：')}${msg}`);
      }
    }

    for (const id of overseas) {
      const def = props.boot.platforms.find((p) => p.id === id)!;
      const run = reactive<OverseasPublishRun>({
        platformId: id as 'facebook' | 'instagram' | 'youtube',
        platform: platformName(id),
        icon: 'ri-send-plane-line',
        color: def.color,
        file: fileName(mediaPath.value),
        filePath: mediaPath.value,
        steps: overseasPublishStepsFor(id as 'facebook' | 'instagram' | 'youtube'),
        state: 'pending',
        status: '',
        detail: '',
      }) as OverseasPublishRun;
      overseasRuns.value = [...overseasRuns.value, run];
      await runOverseasPublish(run, {
        platform: id as 'facebook' | 'instagram' | 'youtube',
        videoPath: mediaPath.value,
        title: title.value.trim(),
        caption: captionFor(id),
        // 固定停在人工闸门：工作台从不替人点最后的「发布」
        autoPublish: false,
        contextBrief: caption.value.trim() || title.value.trim(),
      });
      const ok = run.state === 'done';
      await hub('publish.update', { id: rec.id, platform: id, state: ok ? 'handback' : 'failed', note: run.detail });
      if (!ok) failures.push(`${platformName(id)}${i18nT('：')}${run.detail}`);
    }

    for (const id of manualList.value) await hub('publish.update', { id: rec.id, platform: id, state: 'manual', note: i18nT('打开上传页由人发布') });
    if (manualList.value.length) {
      await copyText(captionFor(manualList.value[0]));
      notes.push(i18nT('其余平台见下方列表：点「打开上传页」，选择视频、粘贴文案后由你发布。'));
    }
    emit('changed');
    if (failures.length) {
      const msg = i18nT('有平台没准备好：{p0}', { p0: failures.join(i18nT('；')) });
      say([msg, ...notes].join(' '), true);
      props.ctl.fail(msg);
    } else {
      say(notes.join(' ') || i18nT('已准备好'));
      props.ctl.done(i18nT('已准备 {n} 个平台，等你确认发布', { n: picked.value.length }));
    }
    confirmed.value = false;
  } catch (e) {
    say(errorMessage(e), true);
    props.ctl.fail(e);
    emit('changed');
  } finally {
    busy.value = '';
  }
}

async function copyCaption(id: string): Promise<void> {
  const ok = await copyText(captionFor(id));
  say(ok ? i18nT('{p0} 的文案已复制', { p0: platformName(id) }) : i18nT('复制失败，请手动复制'), !ok);
}

async function openUpload(id: CreatorPlatformId): Promise<void> {
  const def = props.boot.platforms.find((p) => p.id === id);
  if (!def) return;
  await copyCaption(id);
  try {
    await openForUser(def.browser, def.id, def.urls.upload);
  } catch (e) {
    say(errorMessage(e), true);
  }
}
</script>
