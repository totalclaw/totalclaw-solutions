<template>
  <div class="rx-quick" data-test="rx-quick">
    <StickyProgress :title="$t('一键二创')" :metas="metas" :runtime="steps.runtime" :current-key="steps.currentKey.value" @jump="(k: string) => (steps.currentKey.value = k)" />

    <!-- ① 选素材 -->
    <StepCard step-key="media" :index="0" :title="metas[0].title" :hint="metas[0].hint" :runtime="steps.runtime.media" :is-current="steps.currentKey.value === 'media'">
      <div class="ch-drop" :class="{ over: dragOver }" data-test="rx-quick-drop" @dragover.prevent="dragOver = true" @dragleave="dragOver = false" @drop.prevent="onDrop">
        <div class="ch-row wrap">
          <button type="button" class="ch-btn sm pri" data-test="rx-quick-pick" @click="pick"><i class="ri-folder-video-line"></i>{{ $t('选择你自己的视频 / 图片') }}</button>
          <small class="ch-muted">{{ $t('或把文件拖到这里。只能用你自己拍的、有权使用的素材；别人的作品不能拿来二创。') }}</small>
        </div>
      </div>
      <p v-if="referenceOnly" class="ch-note warn">{{ $t('带过来的「{p0}」不是你自己的作品，只能参考它的结构（工具箱 → 爆款结构复刻），不能当素材。', { p0: referenceTitle }) }}</p>
      <ul v-if="media.length" class="ch-list rx-media">
        <li v-for="(m, i) in media" :key="m">
          <i :class="isImage(m) ? 'ri-image-line' : 'ri-film-line'"></i>
          <span class="grow" :title="m">{{ baseName(m) }}</span>
          <button type="button" class="ch-btn xs ghost" :disabled="i === 0" :aria-label="$t('上移')" @click="move(i, -1)"><i class="ri-arrow-up-line"></i></button>
          <button type="button" class="ch-btn xs ghost" :aria-label="$t('移除')" @click="media.splice(i, 1)"><i class="ri-close-line"></i></button>
        </li>
      </ul>
      <div class="ch-row">
        <span class="grow"></span>
        <button type="button" class="ch-btn sm pri" :disabled="!media.length" data-test="rx-quick-next" @click="steps.done('media', $t('{n} 个文件', { n: media.length }))">{{ $t('下一步') }}</button>
      </div>
    </StepCard>

    <!-- ② 风格 → 生成工程 -->
    <StepCard step-key="style" :index="1" :title="metas[1].title" :hint="metas[1].hint" :runtime="steps.runtime.style" :is-current="steps.currentKey.value === 'style'" :retry="steps.runtime.style.state === 'failed' ? build : undefined">
      <div class="ch-form">
        <div class="ch-row wrap">
          <label class="ch-field"><span>{{ $t('发到哪个平台') }}</span>
            <select v-model="opts.platform" class="ch-in" data-test="rx-quick-platform" @change="opts.aspect = RECOMMENDED_ASPECT[opts.platform]">
              <option v-for="id in PLATFORM_OPTIONS" :key="id" :value="id">{{ id === 'generic' ? $t('通用') : platformName(id) }}</option>
            </select>
          </label>
          <label class="ch-field"><span>{{ $t('画幅') }}</span>
            <select v-model="opts.aspect" class="ch-in" data-test="rx-quick-aspect"><option v-for="a in ASPECTS" :key="a" :value="a">{{ a }}</option></select>
          </label>
          <label class="ch-field grow"><span>{{ $t('标题框（前 3 秒，可空）') }}</span><input v-model="opts.title" class="ch-in" maxlength="40" data-test="rx-quick-title" /></label>
        </div>
        <div class="ch-row wrap">
          <label class="ch-field"><span>{{ $t('调色') }}</span>
            <select v-model="opts.color" class="ch-in"><option v-for="c in COLOR_GRADES" :key="c" :value="c">{{ colorLabel(c) }}</option></select>
          </label>
          <label class="ch-field"><span>{{ $t('转场') }}</span>
            <select v-model="opts.transition" class="ch-in"><option v-for="t in TRANSITIONS" :key="t" :value="t">{{ transitionLabel(t) }}</option></select>
          </label>
          <label class="ch-field"><span>{{ $t('品牌套件') }}</span>
            <select v-model="opts.kitId" class="ch-in"><option value="">{{ $t('不用') }}</option><option v-for="k in listing.brandKits" :key="k.id" :value="k.id">{{ k.name }}</option></select>
          </label>
          <button type="button" class="ch-btn sm ghost" @click="pickBgm"><i class="ri-music-2-line"></i>{{ opts.bgm ? baseName(opts.bgm) : $t('配乐（可选）') }}</button>
          <button v-if="opts.bgm" type="button" class="ch-btn xs ghost" @click="opts.bgm = ''">{{ $t('去掉') }}</button>
        </div>
        <label class="ch-check"><input v-model="opts.subtitles" type="checkbox" />{{ $t('动态字幕（下一步自动识别）') }}</label>
        <p class="ch-muted">{{ $t('默认做法：横竖不合的素材用高斯模糊背景铺满、加标题框、逐字高亮字幕、镜头间转场、整体调色、响度标准化到 -14 LUFS；有配乐时人声出现自动压低配乐。') }}</p>
        <div class="ch-row">
          <span class="grow"></span>
          <button type="button" class="ch-btn sm pri" :disabled="!media.length || steps.runtime.style.state === 'running'" data-test="rx-quick-build" @click="build"><i class="ri-magic-line"></i>{{ $t('生成工程') }}</button>
        </div>
      </div>
    </StepCard>

    <!-- ③ 字幕 -->
    <StepCard step-key="subs" :index="2" :title="metas[2].title" :hint="metas[2].hint" :runtime="steps.runtime.subs" :is-current="steps.currentKey.value === 'subs'" :retry="project ? subs : undefined">
      <p v-if="!project" class="ch-empty">{{ $t('先在上一步生成工程') }}</p>
      <template v-else>
        <p class="ch-muted">{{ $t('本机识别素材里的说话内容生成字幕（声音不上传）。没有人声的素材可以跳过，之后在编辑器里自己写台词或用「看片写解说」。') }}</p>
        <p v-if="subsNote" class="ch-note">{{ subsNote }}</p>
        <div class="ch-row">
          <button type="button" class="ch-btn sm ghost" :disabled="steps.runtime.subs.state === 'running'" @click="steps.done('subs', $t('已跳过'))">{{ $t('跳过') }}</button>
          <span class="grow"></span>
          <button type="button" class="ch-btn sm pri" :disabled="steps.runtime.subs.state === 'running' || !opts.subtitles" data-test="rx-quick-asr" @click="subs"><i class="ri-mic-line"></i>{{ $t('识别字幕') }}</button>
        </div>
      </template>
    </StepCard>

    <!-- ④ 试看 / 成片 -->
    <StepCard step-key="render" :index="3" :title="metas[3].title" :hint="metas[3].hint" :runtime="steps.runtime.render" :is-current="steps.currentKey.value === 'render'" :retry="project ? () => render('full') : undefined">
      <p v-if="!project" class="ch-empty">{{ $t('先生成工程') }}</p>
      <template v-else>
        <div class="ch-row wrap">
          <button type="button" class="ch-btn sm" :disabled="steps.runtime.render.state === 'running'" data-test="rx-quick-preview" @click="render('preview')"><i class="ri-flashlight-line"></i>{{ $t('5 秒极速试看') }}</button>
          <button type="button" class="ch-btn sm pri" :disabled="steps.runtime.render.state === 'running'" data-test="rx-quick-render" @click="render('full')"><i class="ri-film-line"></i>{{ $t('渲染成片') }}</button>
          <button type="button" class="ch-btn sm ghost" @click="emit('open', project.id, 'shots')"><i class="ri-edit-2-line"></i>{{ $t('进编辑器精修') }}</button>
        </div>
        <video v-if="previewPath" :src="mediaUrl(previewPath)" controls class="rx-quick-video" data-test="rx-quick-preview-video"></video>
      </template>
    </StepCard>

    <!-- ⑤ 检查 / 送发布 -->
    <StepCard step-key="publish" :index="4" :title="metas[4].title" :hint="metas[4].hint" :runtime="steps.runtime.publish" :is-current="steps.currentKey.value === 'publish'">
      <p v-if="!output" class="ch-empty">{{ $t('先渲染成片') }}</p>
      <template v-else>
        <video :src="mediaUrl(output)" controls class="rx-quick-video" data-test="rx-quick-output"></video>
        <label class="ch-field"><span>{{ $t('发布文案草稿') }}</span><textarea v-model="caption" class="ch-in" rows="3" maxlength="3000"></textarea></label>
        <p class="ch-muted">{{ $t('送去发布只是把成片和文案带到「发布」页，由你确认后自己点发布，不会自动发出。') }}</p>
        <div class="ch-row wrap">
          <button type="button" class="ch-btn sm ghost" @click="rx('reveal', { path: output })">{{ $t('打开所在文件夹') }}</button>
          <button type="button" class="ch-btn sm ghost" @click="compareOpen = true"><i class="ri-contrast-2-line"></i>{{ $t('原片 / 成片对比') }}</button>
          <span class="grow"></span>
          <button type="button" class="ch-btn sm pri" data-test="rx-quick-send" @click="send"><i class="ri-send-plane-line"></i>{{ $t('送去发布') }}</button>
        </div>
      </template>
    </StepCard>

    <CompareModal v-if="project" :open="compareOpen" :original="firstVideo?.src || ''" :original-in="firstVideo?.in || 0" :result="output" @close="compareOpen = false" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import StickyProgress from '../../service-settlement/StickyProgress.vue';
import StepCard from '../../service-settlement/StepCard.vue';
import { useSteps, type StepMeta } from '../../service-settlement/shared';
import { t as i18nT } from '../../../i18n';
import { TaskCancelled, useHub } from '../console/hubContext';
import { errorMessage, platformName } from '../shared';
import { ASPECTS, COLOR_GRADES, RECOMMENDED_ASPECT, TRANSITIONS, type Aspect, type ColorGrade, type RemixProject, type TargetPlatform, type Transition } from '../../../../main/services/creatorHub/remix/model';
import { PLATFORM_OPTIONS, baseName, colorLabel, droppedPaths, isImage, mediaUrl, runOp, runRender, rx, transitionLabel, type RemixListing } from './api';
import CompareModal from './CompareModal.vue';

const props = defineProps<{ listing: RemixListing; initialMedia?: string[]; itemId?: string; transcriptId?: string; title?: string }>();
const emit = defineEmits<{ open: [id: string, tab?: string]; reload: [] }>();
const ctx = useHub();

const metas: StepMeta[] = [
  { key: 'media', title: i18nT('选素材'), hint: i18nT('你自己的视频或图片，按顺序排好') },
  { key: 'style', title: i18nT('选风格并生成工程'), hint: i18nT('平台、画幅、标题、调色、转场、配乐') },
  { key: 'subs', title: i18nT('自动字幕'), hint: i18nT('本机识别说话内容，逐字高亮') },
  { key: 'render', title: i18nT('试看与出片'), hint: i18nT('5 秒试看核对，满意再渲染成片') },
  { key: 'publish', title: i18nT('检查并送去发布'), hint: i18nT('带着成片和文案去发布页，由你点发布') },
];
const steps = useSteps(metas);

const dragOver = ref(false);
const media = ref<string[]>([...(props.initialMedia || [])]);
const referenceOnly = ref(false);
const referenceTitle = ref('');
const firstPlatform = ctx.platform.value === 'all' ? 'douyin' : (ctx.platform.value as TargetPlatform);
const opts = reactive({
  platform: firstPlatform as TargetPlatform,
  aspect: RECOMMENDED_ASPECT[firstPlatform] as Aspect,
  title: props.title || '',
  color: 'vivid' as ColorGrade,
  transition: 'fade' as Transition,
  kitId: '',
  bgm: '',
  subtitles: true,
});
const project = ref<RemixProject | null>(null);
const subsNote = ref('');
const previewPath = ref('');
const output = ref('');
const caption = ref('');
const compareOpen = ref(false);
const firstVideo = computed(() => project.value?.shots.find((s) => s.enabled && s.kind === 'video'));

onMounted(async () => {
  if (props.itemId) {
    try {
      const r = await rx<{ media: string[]; reference: boolean; title: string }>('fromItem', { itemId: props.itemId });
      if (r.reference) { referenceOnly.value = true; referenceTitle.value = r.title; }
      for (const m of r.media) if (!media.value.includes(m)) media.value.push(m);
      if (!opts.title && r.title && !r.reference) opts.title = r.title.slice(0, 40);
    } catch (e) { ctx.toast('error', errorMessage(e)); }
  }
});

function move(i: number, d: number): void {
  const [m] = media.value.splice(i, 1);
  media.value.splice(i + d, 0, m);
}
async function pick(): Promise<void> {
  const r = await rx<{ paths: string[] }>('pick', { kind: 'media' }).catch(() => ({ paths: [] as string[] }));
  for (const p of r.paths) if (!media.value.includes(p)) media.value.push(p);
  steps.resetAfter('media');
  steps.reset('media');
}
function onDrop(ev: DragEvent): void {
  dragOver.value = false;
  for (const p of droppedPaths(ev)) if (!media.value.includes(p)) media.value.push(p);
}
async function pickBgm(): Promise<void> {
  const r = await rx<{ paths: string[] }>('pick', { kind: 'audio' }).catch(() => ({ paths: [] as string[] }));
  if (r.paths[0]) opts.bgm = r.paths[0];
}

async function build(): Promise<void> {
  steps.start('style');
  steps.resetAfter('style');
  try {
    const r = await rx<{ project: RemixProject; skipped: string[] }>('quick', { media: media.value, ...opts, itemId: props.itemId || '' });
    project.value = r.project;
    previewPath.value = '';
    output.value = '';
    if (r.skipped.length) ctx.toast('warn', i18nT('这些文件读不了，已跳过：{p0}', { p0: r.skipped.join(i18nT('、')) }));
    steps.done('style', i18nT('{n} 个镜头', { n: r.project.shots.length }));
    if (!opts.subtitles) steps.done('subs', i18nT('不加字幕'));
    emit('reload');
  } catch (e) { steps.fail('style', e); }
}

async function subs(): Promise<void> {
  if (!project.value) return;
  steps.start('subs');
  subsNote.value = '';
  try {
    const r = await runOp<{ project: RemixProject; count: number; fromTranscript: number; model?: string }>(
      ctx, i18nT('识别字幕：{p0}', { p0: project.value.name }), 'asr',
      { id: project.value.id, toShots: true, ...(props.transcriptId ? { transcriptId: props.transcriptId } : {}) }, project.value.id,
    );
    project.value = r.project;
    subsNote.value = r.count ? '' : i18nT('没有识别到人声；可以跳过这步，或在编辑器里自己写台词');
    steps.done('subs', i18nT('{n} 句', { n: r.count }));
  } catch (e) {
    if (e instanceof TaskCancelled) steps.reset('subs');
    else steps.fail('subs', e);
  }
}

async function render(kind: 'preview' | 'full'): Promise<void> {
  if (!project.value) return;
  steps.start('render');
  try {
    const rec = await runRender(ctx, project.value, kind, 0);
    if (kind === 'preview') {
      previewPath.value = rec.output || '';
      steps.set('render', { state: 'todo', summary: i18nT('试看好了，满意就渲染成片') });
    } else {
      output.value = rec.output || '';
      project.value = await rx<RemixProject>('get', { id: project.value.id });
      caption.value = project.value.caption || opts.title;
      steps.done('render', baseName(output.value));
    }
    emit('reload');
  } catch (e) {
    if (e instanceof TaskCancelled) steps.reset('render');
    else steps.fail('render', e);
  }
}
async function send(): Promise<void> {
  if (!project.value || !output.value) return;
  try {
    await rx('save', { project: { ...project.value, caption: caption.value } });
  } catch { /* 文案存不上不影响带过去 */ }
  steps.done('publish', i18nT('已带去发布页'));
  ctx.go('publish', { media: output.value, title: opts.title || project.value.name, caption: caption.value });
}
</script>

<style scoped>
.rx-quick { display: flex; flex-direction: column; gap: 10px; }
.grow { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rx-media li { display: flex; align-items: center; gap: 6px; }
.rx-quick-video { max-width: 320px; max-height: 420px; background: #000; border-radius: var(--radius-4); margin-top: 8px; }
</style>
