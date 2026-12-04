<template>
  <div class="rx-tab" data-test="rx-tab-shots-body">
    <div class="ch-drop rx-drop" :class="{ over: dragOver }" data-test="rx-shots-drop" @dragover.prevent="dragOver = true" @dragleave="dragOver = false" @drop.prevent="onDrop">
      <div class="ch-row wrap">
        <button type="button" class="ch-btn sm pri" data-test="rx-add-media" @click="addMedia"><i class="ri-add-line"></i>{{ $t('添加你自己的视频 / 图片') }}</button>
        <button type="button" class="ch-btn sm" :disabled="!lines.length" data-test="rx-teleprompter-open" @click="tp = true"><i class="ri-slideshow-3-line"></i>{{ $t('提词器') }}</button>
        <button type="button" class="ch-btn sm" @click="brollOpen = true"><i class="ri-film-line"></i>{{ $t('智能配空镜') }}</button>
        <button type="button" class="ch-btn sm" :disabled="!project.shots.length" @click="hooksOpen = true"><i class="ri-git-branch-line"></i>{{ $t('多钩子裂变') }}</button>
        <span class="grow"></span>
        <small class="ch-muted">{{ $t('把文件从桌面拖到这里，按顺序铺到时间轴末尾') }}</small>
      </div>
    </div>

    <p v-if="!project.shots.length" class="ch-empty">{{ $t('还没有镜头：添加或拖入你自己的视频 / 图片') }}</p>

    <article v-for="(s, i) in project.shots" :key="s.id" class="ch-card rx-shot" :class="{ off: !s.enabled, cur: i === curIndex }" :data-test="`rx-shot-${i}`">
      <div class="rx-shot-thumb" @click="emit('seek', startOf(i))">
        <video v-if="thumbKind(s) === 'video'" :src="thumbUrl(s)" muted preload="metadata" @loadedmetadata="(e) => ((e.target as HTMLVideoElement).currentTime = (s.visual ? s.visualIn || 0 : s.in) + 0.1)"></video>
        <img v-else-if="thumbKind(s) === 'image'" :src="thumbUrl(s)" alt="" />
        <div v-else class="rx-shot-nothumb"><i class="ri-film-line"></i></div>
        <span class="rx-shot-no">{{ i + 1 }}</span>
        <span v-if="s.visual" class="rx-shot-broll">B-Roll</span>
      </div>
      <div class="rx-shot-body">
        <div class="ch-row wrap rx-shot-head">
          <b :title="s.src">{{ baseName(s.src) }}</b>
          <small class="ch-muted">{{ $t('{p0} 秒', { p0: dur(s).toFixed(1) }) }}</small>
          <span class="grow"></span>
          <label class="ch-check"><input v-model="s.enabled" type="checkbox" />{{ $t('启用') }}</label>
          <button type="button" class="ch-btn xs ghost" :disabled="i === 0" :aria-label="$t('上移')" @click="move(i, -1)"><i class="ri-arrow-up-line"></i></button>
          <button type="button" class="ch-btn xs ghost" :disabled="i === project.shots.length - 1" :aria-label="$t('下移')" @click="move(i, 1)"><i class="ri-arrow-down-line"></i></button>
          <button type="button" class="ch-btn xs ghost" :aria-label="$t('复制这一镜')" @click="dup(i)"><i class="ri-file-copy-line"></i></button>
          <button type="button" class="ch-btn xs ghost" :aria-label="$t('换素材')" @click="replaceSrc(i)"><i class="ri-exchange-line"></i></button>
          <button type="button" class="ch-btn xs ghost" :aria-label="$t('删除这一镜')" @click="project.shots.splice(i, 1)"><i class="ri-delete-bin-line"></i></button>
        </div>
        <div class="rx-shot-grid">
          <label class="ch-field"><span>{{ s.kind === 'image' ? $t('显示秒数') : $t('起（秒）') }}</span>
            <input v-if="s.kind === 'video'" v-model.number="s.in" type="number" class="ch-in" min="0" step="0.1" />
            <input v-else type="number" class="ch-in" min="0.5" max="60" step="0.5" :value="s.out - s.in" @change="(e) => (s.out = s.in + Math.max(0.5, Number((e.target as HTMLInputElement).value) || 3))" />
          </label>
          <label v-if="s.kind === 'video'" class="ch-field"><span>{{ $t('止（秒）') }}</span><input v-model.number="s.out" type="number" class="ch-in" :min="s.in + 0.1" step="0.1" /></label>
          <label class="ch-field"><span>{{ $t('画幅重构') }}</span>
            <select v-model="s.fit" class="ch-in"><option v-for="f in FIT_MODES" :key="f" :value="f">{{ fitLabel(f) }}</option></select>
          </label>
          <label class="ch-field"><span>{{ $t('景别') }}</span>
            <select class="ch-in" :value="sizeOf(s.zoom)" @change="(e) => (s.zoom = SHOT_SIZES[(e.target as HTMLSelectElement).value as keyof typeof SHOT_SIZES])">
              <option value="wide">{{ $t('原始') }}</option><option value="full">{{ $t('全景') }}</option><option value="medium">{{ $t('中景') }}</option><option value="close">{{ $t('近景') }}</option><option value="extreme">{{ $t('特写') }}</option>
            </select>
          </label>
          <label v-if="s.fit === 'crop' || s.zoom > 1" class="ch-field"><span>{{ $t('画面中心（左 ↔ 右）') }}</span><input v-model.number="s.focusX" type="range" min="0" max="1" step="0.01" /></label>
          <label class="ch-field"><span>{{ $t('运镜') }}</span>
            <select v-model="s.motion" class="ch-in"><option v-for="m in MOTIONS" :key="m" :value="m">{{ motionLabel(m) }}</option></select>
          </label>
          <label v-if="s.kind === 'video'" class="ch-field"><span>{{ $t('倍速') }}</span>
            <select v-model.number="s.speed" class="ch-in"><option v-for="v in SPEEDS" :key="v" :value="v">{{ v }}×</option></select>
          </label>
          <label class="ch-field"><span>{{ $t('调色') }}</span>
            <select v-model="s.color" class="ch-in"><option v-for="c in COLOR_GRADES" :key="c" :value="c">{{ colorLabel(c) }}</option></select>
          </label>
          <label class="ch-field"><span>{{ $t('转到下一镜') }}</span>
            <select v-model="s.transition" class="ch-in" :disabled="i === project.shots.length - 1"><option v-for="t in TRANSITIONS" :key="t" :value="t">{{ transitionLabel(t) }}</option></select>
          </label>
          <label v-if="s.transition !== 'none'" class="ch-field"><span>{{ $t('转场秒数') }}</span><input v-model.number="s.transitionSec" type="number" class="ch-in" min="0.1" max="2" step="0.1" /></label>
          <label v-if="s.kind === 'video'" class="ch-check"><input v-model="s.mute" type="checkbox" />{{ $t('去掉原声') }}</label>
          <label v-if="s.kind === 'video' && !s.mute" class="ch-field"><span>{{ $t('原声音量') }}</span><input v-model.number="s.volume" type="range" min="0" max="2" step="0.05" /></label>
        </div>
        <label class="ch-field"><span>{{ $t('台词 / 旁白（配音、字幕、配空镜都用它）') }}</span><textarea v-model="s.text" class="ch-in" rows="2" maxlength="2000" :data-test="`rx-shot-text-${i}`"></textarea></label>
        <div v-if="s.note" class="ch-muted rx-shot-note"><i class="ri-eye-line"></i>{{ s.note }}</div>
        <div v-if="s.visual" class="ch-row rx-shot-broll-row">
          <small>{{ $t('画面换成：{p0}（声音仍用原片）', { p0: baseName(s.visual) }) }}</small>
          <button type="button" class="ch-btn xs ghost" @click="clearVisual(s)">{{ $t('还原画面') }}</button>
        </div>
      </div>
    </article>

    <Teleprompter :open="tp" :lines="lines" @close="tp = false" />

    <!-- 智能配空镜（M23） -->
    <TModal :open="brollOpen" :title="$t('智能配空镜 / B-Roll')" icon="ri-film-line" size="lg" :description="$t('按每镜台词，从你指定的本机素材文件夹里挑最贴切的空镜（同一素材不重复用）。只扫这个文件夹，不上传任何文件。')" @close="brollOpen = false">
      <div class="ch-form">
        <div class="ch-row wrap">
          <button type="button" class="ch-btn sm" @click="pickBrollDir"><i class="ri-folder-open-line"></i>{{ brollDir ? baseName(brollDir) : $t('选择素材文件夹') }}</button>
          <label class="ch-check"><input v-model="brollAi" type="checkbox" />{{ $t('用 AI 理解台词再挑（否则按文件名关键词）') }}</label>
          <button type="button" class="ch-btn sm pri" :disabled="!brollDir || brollBusy" data-test="rx-broll-match" @click="matchBroll"><i :class="brollBusy ? 'ri-loader-4-line spin' : 'ri-search-line'"></i>{{ $t('匹配') }}</button>
        </div>
        <p v-if="brollNote" class="ch-note">{{ brollNote }}</p>
        <p v-if="brollPicks && !brollPicks.length" class="ch-empty">{{ $t('没有找到和台词相关的素材（文件名里没有相关词）。给素材起个能看懂的文件名会更准。') }}</p>
        <table v-if="brollPicks && brollPicks.length" class="ch-table compact">
          <thead><tr><th></th><th>{{ $t('镜头') }}</th><th>{{ $t('台词') }}</th><th>{{ $t('配上的素材') }}</th></tr></thead>
          <tbody>
            <tr v-for="k in brollPicks" :key="k.shot">
              <td><input v-model="k.use" type="checkbox" /></td>
              <td>{{ k.shot + 1 }}</td>
              <td class="rx-cell-text">{{ project.shots[k.shot]?.text }}</td>
              <td :title="k.path">{{ baseName(k.path) }} <small class="ch-muted">{{ k.by === 'ai' ? 'AI' : $t('关键词') }}</small></td>
            </tr>
          </tbody>
        </table>
      </div>
      <template #footer>
        <button type="button" class="ch-btn sm ghost" @click="brollOpen = false">{{ $t('取消') }}</button>
        <button type="button" class="ch-btn sm pri" :disabled="!brollPicks?.some((k) => k.use)" data-test="rx-broll-apply" @click="applyBroll">{{ $t('套用勾选的') }}</button>
      </template>
    </TModal>

    <!-- 多钩子裂变（M24） -->
    <TModal :open="hooksOpen" :title="$t('多钩子裂变')" icon="ri-git-branch-line" size="lg" :description="$t('主体不动，派生几组不同的前 3 秒开头与标题框，各存成一个工程，方便你测试哪种开头留存更好。钩子文案只依据你镜头里已有的内容。')" @close="hooksOpen = false">
      <div class="ch-form">
        <div class="ch-row">
          <label class="ch-field"><span>{{ $t('要几组') }}</span><select v-model.number="hookCount" class="ch-in"><option :value="2">2</option><option :value="3">3</option><option :value="4">4</option><option :value="5">5</option></select></label>
          <button type="button" class="ch-btn sm pri" :disabled="hooksBusy" data-test="rx-hooks-draft" @click="draftHooks"><i :class="hooksBusy ? 'ri-loader-4-line spin' : 'ri-magic-line'"></i>{{ $t('AI 起草钩子') }}</button>
          <button type="button" class="ch-btn sm ghost" @click="hooks.push({ hook: '', title: '', shot: 0, sec: 2.5 })"><i class="ri-add-line"></i>{{ $t('自己写一组') }}</button>
        </div>
        <p v-if="hooksDropped" class="ch-note warn">{{ $t('有 {n} 组含原文没有的数字，已丢弃', { n: hooksDropped }) }}</p>
        <div v-for="(hk, i) in hooks" :key="i" class="rx-hook">
          <b>{{ String.fromCharCode(65 + i) }}</b>
          <input v-model="hk.hook" class="ch-in grow" maxlength="120" :placeholder="$t('开头那句话')" />
          <input v-model="hk.title" class="ch-in" maxlength="40" :placeholder="$t('标题框')" />
          <select v-model.number="hk.shot" class="ch-in"><option v-for="(s, k) in enabledShots" :key="s.id" :value="k">{{ $t('第 {n} 镜画面', { n: k + 1 }) }}</option></select>
          <input v-model.number="hk.sec" type="number" class="ch-in rx-num" min="1.5" max="3" step="0.5" />
          <button type="button" class="ch-btn xs ghost" :aria-label="$t('删除')" @click="hooks.splice(i, 1)"><i class="ri-close-line"></i></button>
        </div>
      </div>
      <template #footer>
        <button type="button" class="ch-btn sm ghost" @click="hooksOpen = false">{{ $t('取消') }}</button>
        <button type="button" class="ch-btn sm pri" :disabled="!hooks.some((h) => h.hook.trim())" data-test="rx-hooks-create" @click="createHooks">{{ $t('生成 {n} 个工程', { n: hooks.filter((h) => h.hook.trim()).length }) }}</button>
      </template>
    </TModal>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import TModal from '../../../components/TModal.vue';
import { t as i18nT } from '../../../i18n';
import { useHub } from '../console/hubContext';
import { errorMessage } from '../shared';
import {
  COLOR_GRADES, FIT_MODES, MOTIONS, SHOT_SIZES, TRANSITIONS, newId, shotDuration, timeline, type RemixProject, type Shot,
} from '../../../../main/services/creatorHub/remix/model';
import { baseName, colorLabel, droppedPaths, fitLabel, isImage, mediaUrl, motionLabel, playable, runOp, rx, transitionLabel, type RemixListing } from './api';
import Teleprompter from './Teleprompter.vue';

const props = defineProps<{ project: RemixProject; listing: RemixListing; time: number }>();
const emit = defineEmits<{ replace: [p: RemixProject]; seek: [t: number]; 'open-project': [id: string] }>();
const ctx = useHub();

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3];
const dragOver = ref(false);
const tp = ref(false);

const entries = computed(() => timeline(props.project).entries);
const enabledShots = computed(() => props.project.shots.filter((s) => s.enabled));
const curIndex = computed(() => {
  const e = entries.value.find((x) => props.time >= x.start && props.time < x.start + x.dur);
  return e ? props.project.shots.indexOf(e.shot) : -1;
});
const lines = computed(() => props.project.shots.filter((s) => s.enabled && s.text.trim()).map((s) => s.text.trim()));

function dur(s: Shot): number { return shotDuration(s); }
function startOf(i: number): number {
  const e = entries.value.find((x) => x.shot === props.project.shots[i]);
  return e ? e.start + 0.05 : 0;
}
function thumbKind(s: Shot): 'video' | 'image' | '' {
  const f = s.visual || s.src;
  if (isImage(f)) return 'image';
  return playable(f) ? 'video' : '';
}
function thumbUrl(s: Shot): string { return mediaUrl(s.visual || s.src); }
function sizeOf(z: number): string {
  const hit = (Object.entries(SHOT_SIZES) as Array<[string, number]>).reduce((a, b) => (Math.abs(b[1] - z) < Math.abs(a[1] - z) ? b : a));
  return hit[0];
}
function move(i: number, d: number): void {
  const arr = props.project.shots;
  const [s] = arr.splice(i, 1);
  arr.splice(i + d, 0, s);
}
function dup(i: number): void {
  const s = props.project.shots[i];
  props.project.shots.splice(i + 1, 0, { ...JSON.parse(JSON.stringify(s)), id: newId('s') });
}
function clearVisual(s: Shot): void {
  delete s.visual;
  delete s.visualKind;
  delete s.visualIn;
}

async function appendPaths(paths: string[]): Promise<void> {
  if (!paths.length) return;
  try {
    await rx('save', { project: props.project });
    const r = await rx<{ project: RemixProject; skipped: string[] }>('addMedia', { id: props.project.id, paths });
    emit('replace', r.project);
    if (r.skipped.length) ctx.toast('warn', i18nT('这些文件读不了，已跳过：{p0}', { p0: r.skipped.join(i18nT('、')) }));
  } catch (e) { ctx.toast('error', errorMessage(e)); }
}
async function addMedia(): Promise<void> {
  const r = await rx<{ paths: string[] }>('pick', { kind: 'media' }).catch(() => ({ paths: [] as string[] }));
  await appendPaths(r.paths);
}
async function onDrop(ev: DragEvent): Promise<void> {
  dragOver.value = false;
  await appendPaths(droppedPaths(ev));
}
async function replaceSrc(i: number): Promise<void> {
  const r = await rx<{ paths: string[] }>('pick', { kind: 'media', multi: false }).catch(() => ({ paths: [] as string[] }));
  const f = r.paths[0];
  if (!f) return;
  try {
    const probes = await rx<Record<string, { duration: number; hasVideo: boolean } | null>>('probe', { paths: [f] });
    const pr = probes[f];
    if (!pr?.hasVideo) { ctx.toast('error', i18nT('读不了这个文件')); return; }
    const s = props.project.shots[i];
    const keep = s.out - s.in;
    s.src = f;
    if (isImage(f) || pr.duration <= 0.05) { s.kind = 'image'; s.in = 0; s.out = Math.max(1, keep); }
    else { s.kind = 'video'; s.in = 0; s.out = Math.min(pr.duration, Math.max(1, keep)); }
  } catch (e) { ctx.toast('error', errorMessage(e)); }
}

// ── 智能配空镜 ──
const brollOpen = ref(false);
const brollDir = ref(props.listing.settings.brollDir || '');
const brollAi = ref(false);
const brollBusy = ref(false);
const brollNote = ref('');
const brollPicks = ref<Array<{ shot: number; path: string; by: string; use: boolean }> | null>(null);
async function pickBrollDir(): Promise<void> {
  const r = await rx<{ paths: string[] }>('pick', { kind: 'folder' }).catch(() => ({ paths: [] as string[] }));
  if (r.paths[0]) brollDir.value = r.paths[0];
}
async function matchBroll(): Promise<void> {
  brollBusy.value = true;
  brollNote.value = '';
  try {
    await rx('save', { project: props.project });
    const r = await runOp<{ picks: Array<{ shot: number; path: string; by: string }>; candidates: number; ai: boolean; reason?: string }>(ctx, i18nT('匹配空镜'), 'broll.match', { id: props.project.id, dir: brollDir.value, useAi: brollAi.value }, props.project.id);
    brollPicks.value = r.picks.map((k) => ({ ...k, use: true }));
    brollNote.value = [i18nT('文件夹里共 {n} 个素材', { n: r.candidates }), r.reason || ''].filter(Boolean).join(i18nT('；'));
  } catch (e) { ctx.toast('error', errorMessage(e)); } finally { brollBusy.value = false; }
}
async function applyBroll(): Promise<void> {
  try {
    const picks = (brollPicks.value || []).filter((k) => k.use).map((k) => ({ shot: k.shot, path: k.path }));
    emit('replace', await rx<RemixProject>('broll.apply', { id: props.project.id, picks }));
    brollOpen.value = false;
    brollPicks.value = null;
    ctx.toast('success', i18nT('已配上 {n} 段空镜', { n: picks.length }));
  } catch (e) { ctx.toast('error', errorMessage(e)); }
}

// ── 多钩子 ──
const hooksOpen = ref(false);
const hookCount = ref(3);
const hooksBusy = ref(false);
const hooksDropped = ref(0);
const hooks = ref<Array<{ hook: string; title: string; shot: number; sec: number }>>([]);
async function draftHooks(): Promise<void> {
  hooksBusy.value = true;
  try {
    await rx('save', { project: props.project });
    const r = await rx<{ hooks: Array<{ hook: string; title: string; shot: number; sec: number }>; dropped: number }>('hooks.draft', { id: props.project.id, count: hookCount.value });
    hooks.value = r.hooks;
    hooksDropped.value = r.dropped;
    if (!r.hooks.length) ctx.toast('warn', i18nT('模型没给出可用的钩子，请重试或自己写'));
  } catch (e) { ctx.toast('error', errorMessage(e)); } finally { hooksBusy.value = false; }
}
async function createHooks(): Promise<void> {
  try {
    await rx('save', { project: props.project });
    const r = await rx<{ projects: Array<{ id: string; name: string }> }>('hooks.create', { id: props.project.id, hooks: hooks.value.filter((h) => h.hook.trim()) });
    hooksOpen.value = false;
    ctx.toast('success', i18nT('已生成 {n} 个钩子工程（在工程列表里，名字带 A / B / C…）', { n: r.projects.length }));
  } catch (e) { ctx.toast('error', errorMessage(e)); }
}
</script>

<style scoped>
.rx-tab { display: flex; flex-direction: column; gap: 10px; }
.rx-drop { padding: 10px; }
.grow { flex: 1; }
.rx-shot { display: grid; grid-template-columns: 120px 1fr; gap: 12px; padding: 10px; }
.rx-shot.off { opacity: 0.55; }
.rx-shot.cur { box-shadow: 0 0 0 1px var(--color-brand) inset; }
.rx-shot-thumb { position: relative; width: 120px; height: 120px; background: #111; border-radius: var(--radius-4); overflow: hidden; cursor: pointer; }
.rx-shot-thumb video, .rx-shot-thumb img { width: 100%; height: 100%; object-fit: cover; }
.rx-shot-nothumb { display: grid; place-items: center; height: 100%; color: #777; font-size: 24px; }
.rx-shot-no { position: absolute; left: 4px; top: 4px; background: rgba(0, 0, 0, 0.65); color: #fff; font-size: 11px; padding: 0 6px; border-radius: 8px; }
.rx-shot-broll { position: absolute; right: 4px; bottom: 4px; background: var(--color-brand); color: #fff; font-size: 10px; padding: 0 5px; border-radius: 6px; }
.rx-shot-body { min-width: 0; display: flex; flex-direction: column; gap: 6px; }
.rx-shot-head b { max-width: 260px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rx-shot-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 6px 10px; align-items: end; }
.rx-shot-note { font-size: 12px; display: flex; gap: 4px; }
.rx-shot-broll-row { font-size: 12px; }
.rx-cell-text { max-width: 280px; }
.rx-hook { display: flex; gap: 6px; align-items: center; margin-top: 6px; }
.rx-hook .grow { flex: 2; }
.rx-num { width: 70px; }
</style>
