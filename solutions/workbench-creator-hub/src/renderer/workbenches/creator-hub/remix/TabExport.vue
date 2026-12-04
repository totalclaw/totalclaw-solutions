<template>
  <div class="rx-tab" data-test="rx-tab-export-body">
    <div class="ch-card">
      <div class="ch-row wrap">
        <h4>{{ $t('试看与出片') }}</h4>
        <span class="grow"></span>
        <button type="button" class="ch-btn sm" :disabled="checking" data-test="rx-check" @click="check"><i :class="checking ? 'ri-loader-4-line spin' : 'ri-shield-check-line'"></i>{{ $t('检查素材') }}</button>
        <button type="button" class="ch-btn sm" :disabled="!!rendering" data-test="rx-preview" @click="render('preview')">
          <i :class="rendering === 'preview' ? 'ri-loader-4-line spin' : 'ri-flashlight-line'"></i>{{ $t('5 秒极速试看（从 {p0}）', { p0: fmtSec(time) }) }}
        </button>
        <button type="button" class="ch-btn sm pri" :disabled="!!rendering" data-test="rx-render" @click="render('full')">
          <i :class="rendering === 'full' ? 'ri-loader-4-line spin' : 'ri-film-line'"></i>{{ $t('渲染成片') }}
        </button>
      </div>
      <p class="ch-muted">{{ $t('试看只渲染当前预览位置起的 5 秒（低码率、软件编码），用来快速核对字幕、配音、转场；成片按下面的编码设置出 1080p。渲染在后台排队，可以继续编辑别的工程。') }}</p>
      <ul v-if="problems.length" class="ch-list">
        <li v-for="(x, i) in problems" :key="i" class="ch-msg bad">{{ x }}</li>
      </ul>
      <p v-else-if="checked" class="ch-msg">{{ $t('素材都能读取') }}</p>

      <div v-if="latestPreview" class="rx-out">
        <video :src="mediaUrl(latestPreview.path)" controls class="rx-out-video" data-test="rx-preview-video"></video>
        <small class="ch-muted">{{ $t('试看') }} · {{ fmtTime(latestPreview.at) }}</small>
      </div>
    </div>

    <div class="ch-card">
      <div class="ch-row wrap">
        <h4>{{ $t('成片') }}</h4>
        <span class="grow"></span>
        <button type="button" class="ch-btn sm" :disabled="!latestFull" data-test="rx-compare-open" @click="compareOpen = true"><i class="ri-contrast-2-line"></i>{{ $t('原片 / 成片对比') }}</button>
      </div>
      <p v-if="!fulls.length" class="ch-empty">{{ $t('还没有渲染出成片') }}</p>
      <div v-for="o in fulls" :key="o.path" class="rx-out-row" :data-test="'rx-output'">
        <i class="ri-film-line"></i>
        <span class="grow" :title="o.path">{{ baseName(o.path) }}</span>
        <small class="ch-muted">{{ fmtSec(o.sec) }} · {{ o.encoder }} · {{ fmtTime(o.at) }}</small>
        <button type="button" class="ch-btn xs ghost" @click="rx('open', { path: o.path }).catch(onErr)">{{ $t('播放') }}</button>
        <button type="button" class="ch-btn xs ghost" @click="rx('reveal', { path: o.path }).catch(onErr)">{{ $t('打开所在文件夹') }}</button>
        <button type="button" class="ch-btn xs pri" :data-test="'rx-send-publish'" @click="sendToPublish(o.path)"><i class="ri-send-plane-line"></i>{{ $t('送去发布') }}</button>
      </div>
      <label class="ch-field"><span>{{ $t('发布文案草稿（送去发布时一起带过去，到发布页还能改）') }}</span>
        <textarea v-model="project.caption" class="ch-in" rows="3" maxlength="3000" data-test="rx-caption"></textarea>
      </label>
      <p class="ch-muted">{{ $t('送去发布只是把成片和文案带到「发布」页，不会自动发出；在那里由你确认、自己点发布。') }}</p>
    </div>

    <div class="ch-card">
      <h4>{{ $t('编码') }}</h4>
      <div class="ch-row wrap">
        <label class="ch-field"><span>{{ $t('成片编码器') }}</span>
          <select class="ch-in" :value="listing.settings.encoder" data-test="rx-encoder" @change="setEncoder(($event.target as HTMLSelectElement).value)">
            <option value="auto">{{ $t('自动（能用 GPU 就用）') }}</option>
            <option value="libx264">{{ $t('软件编码 libx264（最稳）') }}</option>
            <option v-for="e in probe?.usable.filter((x) => x !== 'libx264') || []" :key="e" :value="e">{{ e }}</option>
          </select>
        </label>
        <button type="button" class="ch-btn sm" :disabled="probing" data-test="rx-encoders-probe" @click="probeEnc"><i :class="probing ? 'ri-loader-4-line spin' : 'ri-cpu-line'"></i>{{ $t('探测硬件编码') }}</button>
      </div>
      <p v-if="probe" class="ch-muted">
        {{ $t('上次探测：{p0}。可用：{p1}；自动会用 {p2}。', { p0: fmtTime(probe.at), p1: probe.usable.join($t('、')) || '—', p2: probe.chosen }) }}
        <template v-for="(err, k) in probe.errors" :key="k"><br />{{ k }}: {{ err }}</template>
      </p>
      <p v-else class="ch-muted">{{ $t('还没探测过：会用 ffmpeg 实际试编一小段，挑出这台电脑真正能用的 NVENC / QSV / AMF / VideoToolbox；都不行就用 libx264。GPU 出片失败时也会自动退回 libx264 重来。') }}</p>
      <p v-if="listing.tools.legacy" class="ch-note warn">{{ $t('当前用的是系统里较旧的 ffmpeg {p0}，部分转场可能不支持。', { p0: listing.tools.major }) }}</p>
    </div>

    <div class="ch-card">
      <h4>{{ $t('导出到剪映') }}</h4>
      <p class="ch-muted">{{ $t('生成剪映 / CapCut 专业版草稿：镜头、倍速、模糊背景、配音、配乐、字幕、标题与图层文字都放进对应轨道，打开剪映就能接着精修。转场、调色、运镜不导出（在剪映里加）。较新版本的剪映可能会加密草稿而打不开，这时请用成片。') }}</p>
      <div class="ch-row wrap">
        <code class="rx-dir">{{ listing.settings.jianyingDir || $t('没找到剪映草稿目录') }}</code>
        <button type="button" class="ch-btn sm ghost" @click="jianying(true)">{{ $t('换目录') }}</button>
        <button type="button" class="ch-btn sm" :disabled="jyBusy" data-test="rx-jianying" @click="jianying(false)"><i :class="jyBusy ? 'ri-loader-4-line spin' : 'ri-scissors-cut-line'"></i>{{ $t('导出草稿') }}</button>
      </div>
      <p v-if="jyDir" class="ch-msg">{{ $t('已写入：{p0}（在剪映「本地草稿」里刷新即可看到）', { p0: jyDir }) }}</p>
    </div>

    <CompareModal :open="compareOpen" :original="firstShot?.src || ''" :original-in="firstShot?.in || 0" :result="latestFull?.path || ''" @close="compareOpen = false" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { t as i18nT } from '../../../i18n';
import { TaskCancelled, useHub } from '../console/hubContext';
import { errorMessage, fmtTime } from '../shared';
import type { RemixProject } from '../../../../main/services/creatorHub/remix/model';
import { baseName, fmtSec, mediaUrl, runRender, rx, type RemixListing } from './api';
import CompareModal from './CompareModal.vue';

const props = defineProps<{ project: RemixProject; listing: RemixListing; time: number }>();
const emit = defineEmits<{ replace: [p: RemixProject]; reload: []; flush: [] }>();
const ctx = useHub();

const fulls = computed(() => [...props.project.outputs].filter((o) => o.kind === 'full').reverse());
const latestFull = computed(() => fulls.value[0]);
const latestPreview = computed(() => [...props.project.outputs].reverse().find((o) => o.kind === 'preview'));
const firstShot = computed(() => props.project.shots.find((s) => s.enabled && s.kind === 'video'));
const probe = computed(() => props.listing.settings.probe);
const compareOpen = ref(false);

function onErr(e: unknown): void { ctx.toast('error', errorMessage(e)); }

const checking = ref(false);
const checked = ref(false);
const problems = ref<string[]>([]);
async function check(): Promise<void> {
  checking.value = true;
  try {
    await rx('save', { project: props.project });
    problems.value = (await rx<{ problems: string[] }>('check', { id: props.project.id })).problems;
    checked.value = true;
  } catch (e) { onErr(e); } finally { checking.value = false; }
}

const rendering = ref<'' | 'preview' | 'full'>('');
async function render(kind: 'preview' | 'full'): Promise<void> {
  rendering.value = kind;
  try {
    await rx('save', { project: props.project });
    const rec = await runRender(ctx, props.project, kind, props.time);
    const fresh = await rx<RemixProject>('get', { id: props.project.id });
    props.project.outputs = fresh.outputs;
    if (kind === 'full') ctx.toast('success', i18nT('成片已生成：{p0}', { p0: baseName(rec.output || '') }));
    emit('reload');
  } catch (e) {
    if (!(e instanceof TaskCancelled)) onErr(e);
  } finally { rendering.value = ''; }
}

const probing = ref(false);
async function probeEnc(): Promise<void> {
  probing.value = true;
  try {
    await rx('encoders.probe');
    emit('reload');
  } catch (e) { onErr(e); } finally { probing.value = false; }
}
async function setEncoder(v: string): Promise<void> {
  try {
    await rx('settings.set', { encoder: v });
    emit('reload');
  } catch (e) { onErr(e); }
}

const jyBusy = ref(false);
const jyDir = ref('');
async function jianying(choose: boolean): Promise<void> {
  jyBusy.value = true;
  try {
    await rx('save', { project: props.project });
    const r = await rx<{ dir: string; total: number }>('jianying', { id: props.project.id, choose });
    if (r.dir) jyDir.value = r.dir;
    emit('reload');
  } catch (e) { onErr(e); } finally { jyBusy.value = false; }
}

function sendToPublish(path: string): void {
  const title = props.project.title.enabled && props.project.title.text ? props.project.title.text : props.project.name;
  ctx.go('publish', { media: path, title, caption: props.project.caption || '' });
}
</script>

<style scoped>
.rx-tab { display: flex; flex-direction: column; gap: 12px; }
.rx-tab h4 { margin: 0 0 6px; font-size: 14px; }
.grow { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rx-out { display: flex; flex-direction: column; gap: 4px; margin-top: 8px; }
.rx-out-video { max-width: 320px; max-height: 420px; background: #000; border-radius: var(--radius-4); }
.rx-out-row { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px dashed var(--color-border); }
.rx-dir { font-size: 12px; word-break: break-all; }
</style>
