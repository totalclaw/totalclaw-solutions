<template>
  <div class="pc" data-test="pub-composer">
    <StickyProgress :title="draft.id ? $t('编辑发布') : $t('新建发布')" :metas="metas" :runtime="steps.runtime" :current-key="steps.currentKey.value" @jump="(k: string) => (steps.currentKey.value = k)" />

    <!-- ① 内容 -->
    <StepCard step-key="content" :index="0" :title="metas[0].title" :hint="metas[0].hint" :runtime="steps.runtime.content" :is-current="steps.currentKey.value === 'content'">
      <div class="ch-form">
        <div class="ch-row wrap">
          <div class="ch-seg" role="radiogroup" :aria-label="$t('内容类型')" data-test="pub-kind">
            <button v-for="k in PUB_KINDS" :key="k" type="button" :class="{ on: draft.kind === k }" :data-kind="k" @click="setKind(k)">{{ kindLabel(k) }}</button>
          </div>
          <small class="ch-muted">{{ kindHint }}</small>
        </div>

        <div v-if="draft.kind !== 'text'" class="pc-drop" :class="{ over: dragOver }" data-test="pub-drop" @dragover.prevent="dragOver = true" @dragleave="dragOver = false" @drop.prevent="onDrop">
          <div class="pc-media">
            <figure v-for="(m, i) in draft.media" :key="m.path" class="pc-thumb" :class="{ missing: !m.exists }">
              <video v-if="m.type === 'video' && m.url" :src="m.url" muted preload="metadata"></video>
              <img v-else-if="m.url" :src="m.url" alt="" />
              <figcaption :title="m.path">{{ fileName(m.path) }}</figcaption>
              <button type="button" class="pc-x" :aria-label="$t('移除')" @click="draft.media.splice(i, 1)"><i class="ri-close-line"></i></button>
            </figure>
            <button type="button" class="pc-add" data-test="pub-pick-media" @click="pickMedia">
              <i class="ri-add-line"></i>{{ draft.kind === 'images' ? $t('添加图片') : draft.media.length ? $t('换一个视频') : $t('选择视频') }}
            </button>
          </div>
          <small class="ch-muted">{{ $t('也可以把文件拖到这里。只用你自己的作品：汇总库里「本账号作品 / 链接下载 / 本地上传」可以直接带过来。') }}</small>
        </div>

        <label class="ch-field">
          <span>{{ $t('标题') }}</span>
          <input v-model="draft.title" class="ch-in" maxlength="200" data-test="pub-title" />
        </label>
        <label class="ch-field">
          <span>{{ $t('正文') }}</span>
          <textarea v-model="draft.body" class="ch-in" rows="5" data-test="pub-body"></textarea>
        </label>
        <div class="ch-row wrap">
          <label class="ch-field grow">
            <span>{{ $t('话题（空格分隔，# 可有可无）') }}</span>
            <input v-model="draft.topics" class="ch-in" :placeholder="$t('#旅行 #周末')" data-test="pub-topics" />
          </label>
          <label class="ch-field grow">
            <span>{{ $t('@ 提及（填你要提的账号名）') }}</span>
            <input v-model="draft.mentions" class="ch-in" placeholder="@xxx" />
          </label>
        </div>

        <!-- 封面 -->
        <div v-if="draft.kind !== 'text'" class="pc-covers">
          <div class="pc-cover">
            <span>{{ $t('封面') }}</span>
            <img v-if="coverUrls.cover" :src="coverUrls.cover" alt="" />
            <div class="ch-row">
              <button type="button" class="ch-btn xs" @click="pickCover('cover')">{{ $t('选图片') }}</button>
              <button v-if="isVideo" type="button" class="ch-btn xs ghost" :disabled="!!coverBusy" data-test="pub-cover-frame" @click="frameCover('cover', 'source')"><i :class="coverBusy === 'cover' ? 'ri-loader-4-line spin' : 'ri-screenshot-2-line'"></i>{{ $t('截取视频首帧') }}</button>
              <button v-if="draft.cover" type="button" class="ch-btn xs ghost" @click="draft.cover = ''">{{ $t('清除') }}</button>
            </div>
          </div>
          <template v-if="isVideo && draft.platforms.includes('bilibili')">
            <div class="pc-cover">
              <span>{{ $t('B 站 4:3 封面') }}</span>
              <img v-if="coverUrls.coverStd" :src="coverUrls.coverStd" alt="" />
              <div class="ch-row">
                <button type="button" class="ch-btn xs" @click="pickCover('coverStd')">{{ $t('选图片') }}</button>
                <button type="button" class="ch-btn xs ghost" :disabled="!!coverBusy" data-test="pub-cover-43" @click="frameCover('coverStd', '4:3')">{{ $t('从视频截取 4:3') }}</button>
              </div>
            </div>
            <div class="pc-cover">
              <span>{{ $t('B 站 16:9 封面') }}</span>
              <img v-if="coverUrls.coverWide" :src="coverUrls.coverWide" alt="" />
              <div class="ch-row">
                <button type="button" class="ch-btn xs" @click="pickCover('coverWide')">{{ $t('选图片') }}</button>
                <button type="button" class="ch-btn xs ghost" :disabled="!!coverBusy" data-test="pub-cover-169" @click="frameCover('coverWide', '16:9')">{{ $t('从视频截取 16:9') }}</button>
              </div>
            </div>
          </template>
          <div v-if="isVideo && draft.platforms.includes('youtube')" class="pc-cover">
            <span>{{ $t('YouTube 缩略图（16:9）') }}</span>
            <img v-if="coverUrls.thumbnail" :src="coverUrls.thumbnail" alt="" />
            <div class="ch-row">
              <button type="button" class="ch-btn xs" @click="pickCover('thumbnail')">{{ $t('选图片') }}</button>
              <button type="button" class="ch-btn xs ghost" :disabled="!!coverBusy" @click="frameCover('thumbnail', '16:9')">{{ $t('从视频截取 16:9') }}</button>
            </div>
          </div>
        </div>
        <p v-if="notice" class="ch-note warn">{{ notice }}</p>
        <div class="ch-row pc-next">
          <button type="button" class="ch-btn pri" :disabled="!hasContent" data-test="pub-next-content" @click="next('content')">{{ $t('下一步：选平台') }}</button>
        </div>
      </div>
    </StepCard>

    <!-- ② 平台与字段 -->
    <StepCard step-key="platforms" :index="1" :title="metas[1].title" :hint="metas[1].hint" :runtime="steps.runtime.platforms" :is-current="steps.currentKey.value === 'platforms'">
      <div class="pc-plats" data-test="pub-platforms">
        <button
          v-for="d in boot.platforms"
          :key="d.id"
          type="button"
          class="pc-plat"
          :class="{ on: draft.platforms.includes(d.id), off: !kindSupported(d.id, draft.kind) }"
          :disabled="!kindSupported(d.id, draft.kind)"
          :title="kindSupported(d.id, draft.kind) ? '' : $t('{p0} 在这里不能准备「{p1}」', { p0: platformName(d.id), p1: kindLabel(draft.kind) })"
          :data-platform="d.id"
          @click="toggle(d.id)"
        >
          <span class="pc-mark" :style="{ background: d.color }">{{ d.mark }}</span>
          {{ platformName(d.id) }}
          <small v-if="!loggedIn.has(d.id)" class="ch-muted">{{ $t('未登录') }}</small>
        </button>
      </div>
      <p v-if="draft.platforms.some((p) => !loggedIn.has(p))" class="ch-note warn">{{ $t('有平台还没登录：准备时会打开它的发布页，请先在那一页登录你自己的账号。') }}</p>
      <!-- N09 同一平台发到几个账号：每个账号一行，各自在自己的浏览器档案里打开发布页 -->
      <div v-for="id in multiPlatforms" :key="`acc-${id}`" class="pc-accs" :data-platform="id" data-test="pub-accounts">
        <span class="pc-mark" :style="{ background: defOf(id)?.color }">{{ defOf(id)?.mark }}</span>
        <strong>{{ $t('{p0} 发到：', { p0: platformName(id) }) }}</strong>
        <label v-for="a in platformAccounts(boot, id)" :key="a.id" class="ch-check" :data-account="a.id">
          <input type="checkbox" :checked="accountsFor(draft, id).includes(a.id || id)" @change="toggleAccount(draft, id, a.id || id)" />
          {{ accountName(boot, a.id || id, { withPlatform: false }) }}
          <small v-if="a.status !== 'logged_in'" class="ch-muted">{{ $t('未登录') }}</small>
        </label>
        <small v-if="accountsFor(draft, id).some((k) => k !== id)" class="ch-muted">{{ $t('后加的账号走「打开发布页 + 照清单填」，由你在它自己的页面里点发布') }}</small>
      </div>

      <template v-if="draft.platforms.length">
        <div class="ch-row wrap">
          <nav class="ch-tabs pc-ptabs">
            <button v-for="id in draft.platforms" :key="id" type="button" :class="{ on: activePlat === id }" :data-platform="id" @click="activePlat = id">
              {{ platformName(id) }}<i v-if="errorsOf(id)" class="ri-error-warning-fill pc-err"></i>
            </button>
          </nav>
          <span class="grow"></span>
          <button type="button" class="ch-btn sm ghost" :disabled="aiBusy" data-test="pub-ai-captions" @click="aiCaptions"><i :class="aiBusy ? 'ri-loader-4-line spin' : 'ri-magic-line'"></i>{{ $t('AI 按平台改写正文') }}</button>
        </div>
        <PlatformOptions
          v-if="activePlat && draft.opts[activePlat]"
          :key="activePlat"
          :platform="activePlat"
          :kind="draft.kind"
          :content="content"
          :opts="draft.opts[activePlat]!"
          :yt-channels="yt.channels"
          :yt-current="yt.current"
          @read-channels="readChannels"
        />
      </template>
      <div class="ch-row pc-next">
        <button type="button" class="ch-btn ghost" @click="steps.currentKey.value = 'content'">{{ $t('上一步') }}</button>
        <button type="button" class="ch-btn pri" :disabled="!draft.platforms.length" data-test="pub-next-platforms" @click="next('platforms')">{{ $t('下一步：预览核对') }}</button>
      </div>
    </StepCard>

    <!-- ③ 预览核对 -->
    <StepCard step-key="preview" :index="2" :title="metas[2].title" :hint="metas[2].hint" :runtime="steps.runtime.preview" :is-current="steps.currentKey.value === 'preview'">
      <div class="pc-previews">
        <PreviewCard
          v-for="id in draft.platforms"
          :key="id"
          :platform="id"
          :mark="defOf(id)?.mark || ''"
          :color="defOf(id)?.color || '#888'"
          :content="content"
          :opts="optsFor(draft, id)"
          :action="draft.action"
          :media="draft.media"
          :cover-url="coverUrls.cover"
          :issues="issuesOf(id)"
          :dup="dups[id] || null"
        />
      </div>
      <p v-if="totalErrors" class="ch-msg bad">{{ $t('还有 {n} 处要改（红色），改好才能准备或排期', { n: totalErrors }) }}</p>
      <div class="ch-row pc-next">
        <button type="button" class="ch-btn ghost" @click="steps.currentKey.value = 'platforms'">{{ $t('上一步') }}</button>
        <button type="button" class="ch-btn pri" :disabled="!!totalErrors" data-test="pub-next-preview" @click="next('preview')">{{ $t('下一步：准备发布') }}</button>
        <button type="button" class="ch-btn ghost" data-test="pub-save-draft" @click="save('draft')">{{ $t('先存为本地草稿') }}</button>
      </div>
    </StepCard>

    <!-- ④ 准备发布 -->
    <StepCard step-key="prepare" :index="3" :title="metas[3].title" :hint="metas[3].hint" :runtime="steps.runtime.prepare" :is-current="steps.currentKey.value === 'prepare'">
      <div class="ch-form">
        <div class="ch-row wrap">
          <span class="pc-lbl">{{ $t('这次要') }}</span>
          <div class="ch-seg" data-test="pub-action">
            <button type="button" :class="{ on: draft.action === 'publish' }" @click="draft.action = 'publish'">{{ $t('发布') }}</button>
            <button type="button" :class="{ on: draft.action === 'draft' }" data-action="draft" @click="draft.action = 'draft'">{{ $t('存到平台草稿箱') }}</button>
          </div>
        </div>
        <div class="ch-row wrap">
          <span class="pc-lbl">{{ $t('什么时候') }}</span>
          <div class="ch-seg" data-test="pub-schedule">
            <button type="button" :class="{ on: sched.mode === 'now' }" data-mode="now" @click="sched.mode = 'now'">{{ $t('现在准备') }}</button>
            <button type="button" :class="{ on: sched.mode === 'at' }" data-mode="at" @click="sched.mode = 'at'">{{ $t('定时') }}</button>
            <button v-if="rowsOf(draft).length > 1" type="button" :class="{ on: sched.mode === 'stagger' }" data-mode="stagger" @click="sched.mode = 'stagger'">{{ $t('错峰') }}</button>
            <button type="button" :class="{ on: sched.mode === 'draft' }" data-mode="draft" @click="sched.mode = 'draft'">{{ $t('只存本地草稿') }}</button>
          </div>
        </div>
        <div v-if="sched.mode === 'at' || sched.mode === 'stagger'" class="ch-row wrap">
          <label class="ch-field">
            <span>{{ sched.mode === 'stagger' ? $t('第一个平台的时间') : $t('计划时间') }}</span>
            <input v-model="sched.at" type="datetime-local" class="ch-in" data-test="pub-at" />
          </label>
          <label v-if="sched.mode === 'stagger'" class="ch-field">
            <span>{{ $t('每个平台间隔（分钟）') }}</span>
            <input v-model.number="sched.gapMin" type="number" min="1" max="1440" class="ch-in" data-test="pub-gap" />
          </label>
        </div>
        <ul v-if="sched.mode === 'stagger' && staggerPlan.length" class="pc-plan">
          <li v-for="s in staggerPlan" :key="s.id">{{ accountName(boot, s.id) }} · {{ fmtTime(s.at) }}</li>
        </ul>
        <p class="ch-note">{{ scheduleHint }}</p>
        <ul v-if="draft.platforms.length" class="pc-routes">
          <li v-for="r in rowsOf(draft)" :key="r.key"><strong>{{ accountName(boot, r.key) }}</strong>{{ $t('：{p0}', { p0: routeHint(r.key !== r.platform ? 'manual' : routeFor(r.platform, draft.kind, optsFor(draft, r.platform), draft.action), draft.action) }) }}</li>
        </ul>
        <div v-if="Object.keys(overseas).length" class="pc-overseas">
          <div v-for="(r, id) in overseas" :key="id" class="pc-orun">
            <strong>{{ r.platform }}</strong>
            <span v-for="s in r.steps" :key="s.key" class="ch-chip" :class="s.state === 'done' ? 'ok' : s.state === 'failed' ? 'bad' : s.state === 'running' ? 'run' : ''">{{ s.label }}</span>
            <small class="ch-muted">{{ r.detail }}</small>
          </div>
        </div>
        <ul v-if="skipped.length" class="pc-skipped">
          <li v-for="s in skipped" :key="s.platform" class="ch-note warn">{{ $t('{p0}：{p1}', { p0: accountName(boot, s.platform), p1: serverNotice(s.reason, $t('已跳过')) }) }}</li>
        </ul>
        <div class="ch-row pc-next">
          <button type="button" class="ch-btn ghost" @click="steps.currentKey.value = 'preview'">{{ $t('上一步') }}</button>
          <button type="button" class="ch-btn pri" :disabled="saving || !!totalErrors" data-test="pub-go" @click="save(sched.mode)">
            <i :class="saving ? 'ri-loader-4-line spin' : 'ri-send-plane-line'"></i>{{ goLabel }}
          </button>
        </div>
      </div>
    </StepCard>

    <!-- ⑤ 你点发布 / 核对结果 -->
    <StepCard step-key="verify" :index="4" :title="metas[4].title" :hint="metas[4].hint" :runtime="steps.runtime.verify" :is-current="steps.currentKey.value === 'verify'">
      <p v-if="!saved" class="ch-empty">{{ $t('先在上一步保存或准备') }}</p>
      <template v-else>
        <p class="ch-note">{{ $t('每个平台在它自己的页面上由你点发布；点完回来点「我已点发布」，再去作品管理里核对是否发出。国内平台的视频在页面下方「发布预览」里点「确认发布」。') }}</p>
        <div class="pc-targets">
          <TargetCard v-for="t in saved.targets" :key="t.accountId || t.platform" :post="saved" :target="t" :boot="boot" @changed="refreshSaved" @run="(id) => $emit('run', id)" />
        </div>
        <div class="ch-row pc-next">
          <button type="button" class="ch-btn" data-test="pub-new" @click="reset">{{ $t('再发一条') }}</button>
          <button type="button" class="ch-btn ghost" @click="$emit('records', saved.id)">{{ $t('去记录里看') }}</button>
        </div>
      </template>
    </StepCard>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import StickyProgress from '../../service-settlement/StickyProgress.vue';
import StepCard from '../../service-settlement/StepCard.vue';
import { useSteps, type StepMeta } from '../../service-settlement/shared';
import type { OverseasPublishRun } from '../../../composables/overseasPublish';
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { CreatorHubBoot } from '../../../../shared/creatorHub/types';
import { PUB_KINDS, kindSupported, routeFor, staggerTimes, validate, type PubKind } from '../../../../main/services/creatorHub/publish/rules';
import type { DupInfo, PubPost, YtChannel } from '../../../../main/services/creatorHub/publish/store';
import { useHub } from '../console/hubContext';
import { capturePage } from '../pageIo';
import { accountName, errorMessage, fmtTime, hub, loggedInPlatforms, platformAccounts, platformName, serverNotice } from '../shared';
import { prepareAndRecord } from './flow';
import { kindLabel, routeHint } from './labels';
import { accountsFor, emptyDraft, optsFor, parseLocal, rowsOf, savePayload, toContent, toLocalInput, toggleAccount, togglePlatform, type DraftState, type MediaInfo, type ScheduleState } from './model';
import PlatformOptions from './PlatformOptions.vue';
import PreviewCard from './PreviewCard.vue';
import TargetCard from './TargetCard.vue';

const props = defineProps<{
  boot: CreatorHubBoot;
  /** 载入的内容（编辑记录 / 跨页带入）；seedKey 变了才重新载入 */
  seed: DraftState | null;
  seedKey: number;
  notice?: string;
  yt: { channels: YtChannel[]; current?: string };
}>();
const emit = defineEmits<{ saved: [post: PubPost]; run: [runId: string]; records: [id: string]; yt: [] }>();
const ctx = useHub();

const metas: StepMeta[] = [
  { key: 'content', title: i18nT('内容'), hint: i18nT('视频 / 图集 / 纯文本，标题、正文、话题、封面') },
  { key: 'platforms', title: i18nT('平台与字段'), hint: i18nT('勾选平台，逐个平台补全可见范围、分区、标签等，必要时单独改写') },
  { key: 'preview', title: i18nT('预览核对'), hint: i18nT('按各平台真实上限核对字数、媒体数量、必填项与重复') },
  { key: 'prepare', title: i18nT('准备发布'), hint: i18nT('现在准备、定时、错峰，或只存本地草稿') },
  { key: 'verify', title: i18nT('你点发布 / 核对结果'), hint: i18nT('在平台页面上由你点发布，回来核对是否发出') },
];
const steps = useSteps(metas);

const draft = reactive<DraftState>(emptyDraft());
const sched = reactive<ScheduleState>({ mode: 'now', at: toLocalInput(Date.now() + 3_600_000), gapMin: 30 });
const activePlat = ref<CreatorPlatformId | ''>('');
const dragOver = ref(false);
const aiBusy = ref(false);
const coverBusy = ref('');
const saving = ref(false);
const saved = ref<PubPost | null>(null);
const dups = reactive<Partial<Record<CreatorPlatformId, DupInfo | null>>>({});
const overseas = reactive<Record<string, OverseasPublishRun>>({});
const skipped = ref<Array<{ platform: CreatorPlatformId | string; reason: string }>>([]);
/** 勾上的平台里有不止一个账号的（要选发到哪几个账号） */
const multiPlatforms = computed(() => draft.platforms.filter((id) => platformAccounts(props.boot, id).length > 1));
const coverUrls = reactive<Record<string, string>>({});

const content = computed(() => toContent(draft));
const isVideo = computed(() => draft.kind === 'video' && draft.media.some((m) => m.type === 'video'));
const hasContent = computed(() => !!(draft.title.trim() || draft.body.trim() || draft.media.length));
const loggedIn = computed(() => new Set(loggedInPlatforms(props.boot).map((d) => d.id)));
const defOf = (id: CreatorPlatformId) => props.boot.platforms.find((d) => d.id === id);
const fileName = (p: string) => p.split(/[\\/]/).pop() || p;

const kindHint = computed(() => (draft.kind === 'video'
  ? i18nT('一个视频（mp4 / mov / m4v / webm，X 也可以发 GIF）')
  : draft.kind === 'images' ? i18nT('多张图片（Instagram 轮播可混入视频）') : i18nT('只有文字：B 站动态、X、Facebook')));

function issuesOf(id: CreatorPlatformId) {
  const at = sched.mode === 'at' || sched.mode === 'stagger' ? parseLocal(sched.at) : undefined;
  return validate(id, content.value, optsFor(draft, id), { now: Date.now(), at: Number.isFinite(at) ? at : undefined, action: draft.action });
}
const errorsOf = (id: CreatorPlatformId) => issuesOf(id).filter((i) => i.level === 'error').length;
const totalErrors = computed(() => draft.platforms.reduce((n, id) => n + errorsOf(id), 0));

const staggerPlan = computed(() => {
  const at = parseLocal(sched.at);
  if (!Number.isFinite(at)) return [];
  // 错峰按行排：同一平台的几个账号也一个接一个
  const keys = rowsOf(draft).map((r) => r.key) as CreatorPlatformId[];
  const times = staggerTimes(at, keys, sched.gapMin || 0);
  return keys.map((id) => ({ id, at: times[id] }));
});
const scheduleHint = computed(() => {
  switch (sched.mode) {
    case 'now': return i18nT('现在就打开各平台的发布页、放入能自动放的东西，然后停下等你逐项核对、由你点发布。');
    case 'at': return i18nT('到点时工作台会打开发布页并准备好，再提醒你来点发布（需要应用开着）。风控冷却中的平台会顺延。');
    case 'stagger': return i18nT('每个平台错开一段时间准备，避免同一时刻在多个平台集中发布。');
    default: return i18nT('只存在本机，不打开任何平台页面；以后在「记录」里一键入队。');
  }
});
const goLabel = computed(() => (sched.mode === 'now' ? i18nT('保存并准备') : sched.mode === 'draft' ? i18nT('存为本地草稿') : i18nT('保存排期')));

function setKind(k: PubKind): void {
  if (draft.kind === k) return;
  draft.kind = k;
  if (k === 'text') draft.media = [];
  if (k === 'video') draft.media = draft.media.filter((m) => m.type === 'video' || m.type === 'gif').slice(0, 1);
  const dropped = draft.platforms.filter((id) => !kindSupported(id, k));
  draft.platforms = draft.platforms.filter((id) => kindSupported(id, k));
  if (dropped.length) ctx.toast('info', i18nT('{p0} 不支持「{p1}」，已取消勾选', { p0: dropped.map(platformName).join(i18nT('、')), p1: kindLabel(k) }));
  if (draft.opts.instagram) draft.opts.instagram.igKind = k === 'images' ? 'image' : 'reel';
}

function toggle(id: CreatorPlatformId): void {
  togglePlatform(draft, id);
  if (draft.platforms.includes(id)) activePlat.value = id;
  else if (activePlat.value === id) activePlat.value = draft.platforms[0] || '';
}

function addMedia(list: MediaInfo[]): void {
  const ok = list.filter((m) => m.exists);
  if (!ok.length) return;
  if (draft.kind === 'video') {
    const v = ok.find((m) => m.type === 'video' || m.type === 'gif');
    if (!v) { ctx.toast('error', i18nT('只支持 mp4 / mov / m4v / webm 视频')); return; }
    draft.media = [v];
  } else {
    const seen = new Set(draft.media.map((m) => m.path));
    draft.media = [...draft.media, ...ok.filter((m) => !seen.has(m.path))].slice(0, 35);
  }
}

async function pickMedia(): Promise<void> {
  try {
    addMedia(await hub<MediaInfo[]>('pub.pickMedia', { kind: draft.kind === 'images' ? 'images' : 'video' }));
  } catch (e) {
    ctx.toast('error', errorMessage(e));
  }
}

async function onDrop(ev: DragEvent): Promise<void> {
  dragOver.value = false;
  const getPath = (window as any).electronAPI?.getPathForFile as ((x: File) => string) | undefined;
  const paths = [...(ev.dataTransfer?.files || [])].map((f) => (getPath ? getPath(f) : (f as any).path || '')).filter(Boolean);
  if (!paths.length) return;
  try {
    addMedia(await hub<MediaInfo[]>('pub.mediaInfo', { paths }));
  } catch (e) {
    ctx.toast('error', errorMessage(e));
  }
}

type CoverKey = 'cover' | 'coverStd' | 'coverWide' | 'thumbnail';
async function pickCover(key: CoverKey): Promise<void> {
  try {
    const [m] = await hub<MediaInfo[]>('pub.pickMedia', { kind: 'cover' });
    if (m?.exists) { draft[key] = m.path; coverUrls[key] = m.url; }
  } catch (e) {
    ctx.toast('error', errorMessage(e));
  }
}
async function frameCover(key: CoverKey, aspect: 'source' | '4:3' | '16:9'): Promise<void> {
  const v = draft.media.find((m) => m.type === 'video');
  if (!v) return;
  coverBusy.value = key;
  try {
    const m = await hub<MediaInfo>('pub.cover', { input: v.path, aspect, atSec: 0 });
    draft[key] = m.path;
    coverUrls[key] = m.url;
  } catch (e) {
    ctx.toast('error', errorMessage(e));
  } finally {
    coverBusy.value = '';
  }
}
async function refreshCoverUrls(): Promise<void> {
  const keys: CoverKey[] = ['cover', 'coverStd', 'coverWide', 'thumbnail'];
  const paths = keys.map((k) => draft[k]).filter(Boolean);
  for (const k of keys) coverUrls[k] = '';
  if (!paths.length) return;
  try {
    const infos = await hub<MediaInfo[]>('pub.mediaInfo', { paths });
    for (const k of keys) coverUrls[k] = infos.find((i) => i.path === draft[k])?.url || '';
  } catch { /* 预览图拿不到不影响 */ }
}

async function aiCaptions(): Promise<void> {
  aiBusy.value = true;
  try {
    const r = await ctx.runTask({ type: 'publish', title: i18nT('AI 按平台改写正文'), page: 'publish', estimateSec: 30 },
      () => hub<Record<string, string>>('publish.captions', { title: draft.title, brief: draft.body, platforms: draft.platforms }));
    let n = 0;
    for (const id of draft.platforms) {
      if (r[id] && draft.opts[id]) { draft.opts[id]!.body = r[id]; n += 1; }
    }
    ctx.toast('info', i18nT('已按平台改写 {n} 条正文，请逐条看过再发布', { n }));
  } catch (e) {
    ctx.toast('error', errorMessage(e));
  } finally {
    aiBusy.value = false;
  }
}

/** YouTube 频道（R24）：读你本人账号的「切换频道」页 */
async function readChannels(): Promise<void> {
  try {
    await ctx.runTask({ type: 'publish', title: i18nT('读取我的 YouTube 频道'), platform: 'youtube', page: 'publish', estimateSec: 20 }, async (t) => {
      const { url, browser } = await hub<{ url: string; browser: 'embedded' | 'external' }>('pub.yt.begin');
      t.stage(i18nT('打开「切换频道」页'));
      const page = await capturePage({ browser, contextId: 'ads-publish-youtube', url, timeoutMs: 20_000 });
      t.stage(i18nT('认出频道'));
      const yt = await hub<{ channels: YtChannel[] }>('pub.yt.ingest', { page });
      ctx.toast('success', i18nT('读到 {n} 个频道', { n: yt.channels.length }));
    });
    emit('yt');
  } catch (e) {
    ctx.toast('error', errorMessage(e));
  }
}

async function next(key: 'content' | 'platforms' | 'preview'): Promise<void> {
  if (key === 'content') {
    steps.done('content', draft.media.length ? i18nT('{p0} · {n} 个文件', { p0: kindLabel(draft.kind), n: draft.media.length }) : kindLabel(draft.kind));
    if (!draft.platforms.length && ctx.platform.value !== 'all' && kindSupported(ctx.platform.value, draft.kind)) toggle(ctx.platform.value);
    if (!activePlat.value) activePlat.value = draft.platforms[0] || '';
    return;
  }
  if (key === 'platforms') {
    steps.done('platforms', draft.platforms.map(platformName).join(' / '));
    await checkDups();
    return;
  }
  steps.done('preview', i18nT('{n} 个平台核对通过', { n: draft.platforms.length }));
}

async function checkDups(): Promise<void> {
  for (const k of Object.keys(dups)) delete dups[k as CreatorPlatformId];
  try {
    // 按行查（同一平台的每个账号各查各的：矩阵里不同账号发同一条不算重复）；同平台任一账号重复就在这个平台的预览上提示
    const rows = rowsOf(draft).map(({ platform, key }) => ({ platform, ...(key !== platform ? { accountId: key } : {}), opts: optsFor(draft, platform) }));
    const r = await hub<Array<{ platform: CreatorPlatformId; dup: DupInfo | null }>>('pub.dupCheck', { id: draft.id, content: content.value, targets: rows });
    for (const x of r) dups[x.platform] = dups[x.platform] || x.dup;
  } catch { /* 预检失败不拦：准备时主进程还会再查一次 */ }
}

async function save(mode: ScheduleState['mode']): Promise<void> {
  saving.value = true;
  skipped.value = [];
  for (const k of Object.keys(overseas)) delete overseas[k];
  steps.start('prepare');
  try {
    const post = await hub<PubPost>('pub.save', savePayload(draft, { ...sched, mode }));
    draft.id = post.id;
    emit('saved', post);
    if (mode !== 'now') {
      steps.done('prepare', mode === 'draft' ? i18nT('已存为本地草稿') : i18nT('已排期 {n} 个平台', { n: post.targets.length }));
      saved.value = post;
      steps.done('verify', mode === 'draft' ? i18nT('以后在「记录」里一键入队') : i18nT('到点会提醒你'));
      return;
    }
    const out = await ctx.runTask({
      type: 'publish',
      title: i18nT('准备发布：{p0}', { p0: post.content.title || post.content.body.slice(0, 20) || i18nT('未命名') }),
      ref: post.id,
      page: 'publish',
      estimateSec: 45 * post.targets.length,
    }, (t) => prepareAndRecord(post.id, post.targets.map((x) => x.accountId || x.platform), {
      boot: props.boot,
      trigger: 'manual',
      confirm: (text, danger) => ctx.confirm(text, { danger }),
      stage: (s) => t.stage(s),
      onOverseas: (id, run) => { overseas[id] = run; },
      onRun: (id) => emit('run', id),
    }));
    skipped.value = out.skipped;
    const ready = out.results.filter((r) => r.state === 'handback').length;
    const failed = out.results.filter((r) => r.state === 'failed');
    await refreshSaved();
    if (failed.length && !ready) steps.fail('prepare', failed.map((r) => `${platformName(r.platform)}${i18nT('：')}${r.note}`).join(i18nT('；')));
    else steps.done('prepare', i18nT('{n} 个平台已准备好，等你点发布', { n: ready }));
    if (ready) steps.currentKey.value = 'verify';
  } catch (e) {
    steps.fail('prepare', e);
  } finally {
    saving.value = false;
  }
}

async function refreshSaved(): Promise<void> {
  if (!draft.id) return;
  try {
    saved.value = await hub<PubPost>('pub.get', { id: draft.id });
    const all = saved.value.targets.every((t) => ['published', 'drafted', 'cancelled'].includes(t.state));
    if (all) steps.done('verify', i18nT('全部平台已核对'));
    emit('saved', saved.value);
  } catch { /* 记录可能被删了 */ }
}

function reset(): void {
  Object.assign(draft, emptyDraft());
  delete draft.id;
  delete draft.source;
  saved.value = null;
  skipped.value = [];
  activePlat.value = '';
  for (const k of Object.keys(overseas)) delete overseas[k];
  for (const m of metas) steps.reset(m.key);
  steps.currentKey.value = 'content';
  void refreshCoverUrls();
}

// 载入（编辑记录 / 跨页带入）
watch(() => props.seedKey, () => {
  reset();
  if (!props.seed) return;
  Object.assign(draft, JSON.parse(JSON.stringify(props.seed)));
  activePlat.value = draft.platforms[0] || '';
  void refreshCoverUrls();
}, { immediate: true });

// 改了内容 / 平台：后面已完成的核对作废，重新走一遍
watch(() => JSON.stringify([content.value, draft.platforms, draft.opts, draft.action]), () => {
  if (saving.value) return;
  for (const k of ['preview', 'prepare', 'verify']) if (steps.runtime[k].state === 'done' || steps.runtime[k].state === 'failed') steps.reset(k);
  if (steps.runtime.platforms.state === 'done' && !draft.platforms.length) steps.reset('platforms');
});

defineExpose({ reset });
</script>

<style scoped>
.pc { display: flex; flex-direction: column; gap: 12px; }
.grow { flex: 1; }
.pc-drop { border: 1px dashed var(--color-border); border-radius: var(--radius-6); padding: 10px; display: flex; flex-direction: column; gap: 6px; }
.pc-drop.over { border-color: var(--color-brand); background: var(--color-bg-hover); }
.pc-media { display: flex; flex-wrap: wrap; gap: 8px; }
.pc-thumb { position: relative; width: 120px; margin: 0; border-radius: var(--radius-5); overflow: hidden; background: var(--color-bg-hover); }
.pc-thumb video, .pc-thumb img { width: 120px; height: 90px; object-fit: cover; display: block; }
.pc-thumb.missing { outline: 2px solid var(--color-danger); }
.pc-thumb figcaption { font-size: 11px; padding: 2px 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pc-x { position: absolute; top: 2px; right: 2px; border: 0; border-radius: var(--radius-pill); background: rgba(0, 0, 0, 0.55); color: #fff; cursor: pointer; }
.pc-add { width: 120px; height: 110px; border: 1px dashed var(--color-border); border-radius: var(--radius-5); background: transparent; cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; color: var(--color-text-secondary); }
.pc-covers { display: flex; flex-wrap: wrap; gap: 12px; }
.pc-cover { display: flex; flex-direction: column; gap: 4px; font-size: 13px; }
.pc-cover img { width: 160px; max-height: 120px; object-fit: contain; border: 1px solid var(--color-border); border-radius: var(--radius-4); }
.pc-next { justify-content: flex-end; gap: 8px; margin-top: 8px; }
.pc-plats { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
.pc-accs { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; margin-bottom: 8px; padding: 6px 10px; border: 1px dashed var(--color-border); border-radius: var(--radius-4); }
.pc-plat { display: inline-flex; align-items: center; gap: 6px; padding: 6px 10px; border: 1px solid var(--color-border); border-radius: var(--radius-pill); background: var(--color-bg-card); cursor: pointer; }
.pc-plat.on { border-color: var(--color-brand); box-shadow: 0 0 0 1px var(--color-brand) inset; }
.pc-plat.off { opacity: 0.45; cursor: not-allowed; }
.pc-mark { width: 18px; height: 18px; border-radius: var(--radius-4); color: #fff; font-size: 11px; display: inline-flex; align-items: center; justify-content: center; }
.pc-err { color: var(--color-danger); margin-left: 4px; }
.pc-previews, .pc-targets { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 10px; }
.pc-lbl { font-size: 13px; font-weight: 600; min-width: 64px; }
.pc-plan, .pc-routes, .pc-skipped { margin: 0; padding-left: 18px; font-size: 13px; }
.pc-skipped { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 4px; }
.pc-overseas { display: flex; flex-direction: column; gap: 6px; }
.pc-orun { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; font-size: 13px; }
</style>
