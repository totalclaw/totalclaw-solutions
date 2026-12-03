<template>
  <div class="rx-projects" data-test="rx-projects">
    <div class="ch-row wrap">
      <input v-model="q" class="ch-in rx-search" :placeholder="$t('搜索工程名')" data-test="rx-search" />
      <span class="grow"></span>
      <label class="ch-field inline"><span>{{ $t('用配方新建') }}</span>
        <select v-model="recipeId" class="ch-in">
          <option value="">{{ $t('不用') }}</option>
          <option v-for="r in listing.recipes" :key="r.id" :value="r.id">{{ r.name }}</option>
        </select>
      </label>
      <button type="button" class="ch-btn sm" data-test="rx-new" @click="createBlank"><i class="ri-add-line"></i>{{ $t('新建空白工程') }}</button>
    </div>

    <p v-if="!filtered.length" class="ch-empty">{{ q ? $t('没有匹配的工程') : $t('还没有二创工程：用「一键二创」或工具箱开始') }}</p>
    <div v-else class="rx-grid">
      <article v-for="p in filtered" :key="p.id" class="ch-card rx-proj" :data-test="`rx-proj-${p.id}`">
        <div class="rx-cover" @click="emit('open', p.id)">
          <img v-if="p.cover && isImage(p.cover)" :src="mediaUrl(p.cover)" alt="" />
          <video v-else-if="p.cover && playable(p.cover)" :src="mediaUrl(p.cover)" muted preload="metadata"></video>
          <i v-else class="ri-film-line"></i>
          <span class="rx-cover-meta">{{ p.aspect }} · {{ fmtSec(p.sec) }}</span>
          <span v-if="busy.has(p.id)" class="rx-cover-busy"><i class="ri-loader-4-line spin"></i>{{ $t('渲染中') }}</span>
        </div>
        <div class="rx-proj-body">
          <b class="rx-proj-name" :title="p.name">{{ p.name }}</b>
          <small class="ch-muted">
            {{ p.platform === 'generic' ? $t('通用') : platformName(p.platform) }} · {{ $t('{n} 镜', { n: p.shots }) }} · {{ fmtTime(p.updatedAt) }}
            <template v-if="originLabel(p.origin)"> · {{ originLabel(p.origin) }}</template>
          </small>
          <div class="ch-row">
            <button type="button" class="ch-btn xs pri" :data-test="`rx-open-${p.id}`" @click="emit('open', p.id)">{{ $t('打开') }}</button>
            <button v-if="p.lastOutput" type="button" class="ch-btn xs ghost" @click="rx('reveal', { path: p.lastOutput }).catch(() => {})">{{ $t('成片') }}</button>
            <span class="grow"></span>
            <button type="button" class="ch-btn xs ghost" :aria-label="$t('复制工程')" @click="duplicate(p.id)"><i class="ri-file-copy-line"></i></button>
            <button type="button" class="ch-btn xs ghost" :aria-label="$t('删除')" :data-test="`rx-del-${p.id}`" @click="askDelete(p)"><i class="ri-delete-bin-line"></i></button>
          </div>
        </div>
      </article>
    </div>

    <TModal :open="!!deleting" :title="$t('删除工程')" icon="ri-delete-bin-line" size="sm" @close="deleting = null">
      <p>{{ $t('删除「{p0}」？工程本身会删掉；渲染出来的成片默认保留。', { p0: deleting?.name || '' }) }}</p>
      <label class="ch-check"><input v-model="cleanOutputs" type="checkbox" data-test="rx-del-outputs" />{{ $t('同时删除它渲染出来的成片文件') }}</label>
      <template #footer>
        <button type="button" class="ch-btn sm ghost" @click="deleting = null">{{ $t('取消') }}</button>
        <button type="button" class="ch-btn sm pri" data-test="rx-del-confirm" @click="doDelete">{{ $t('删除') }}</button>
      </template>
    </TModal>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import TModal from '../../../components/TModal.vue';
import { t as i18nT } from '../../../i18n';
import { useHub } from '../console/hubContext';
import { errorMessage, fmtTime, platformName } from '../shared';
import { searchProjects, type ProjectSummary, type RemixProject, type TargetPlatform } from '../../../../main/services/creatorHub/remix/model';
import { fmtSec, isImage, mediaUrl, originLabel, playable, rx, type RemixListing } from './api';

const props = defineProps<{ listing: RemixListing }>();
const emit = defineEmits<{ open: [id: string]; reload: [] }>();
const ctx = useHub();

const q = ref('');
const recipeId = ref('');
const filtered = computed(() => searchProjects(props.listing.projects, q.value));
const busy = computed(() => new Set(props.listing.renders.filter((r) => r.state === 'running' || r.state === 'queued').map((r) => r.projectId)));

async function createBlank(): Promise<void> {
  const name = await ctx.prompt(i18nT('工程名'), i18nT('未命名二创'));
  if (name === null) return;
  try {
    const platform: TargetPlatform = ctx.platform.value === 'all' ? 'douyin' : (ctx.platform.value as TargetPlatform);
    const r = await rx<{ project: RemixProject }>('create', { name, platform, recipeId: recipeId.value });
    emit('reload');
    emit('open', r.project.id);
  } catch (e) { ctx.toast('error', errorMessage(e)); }
}
async function duplicate(id: string): Promise<void> {
  try {
    await rx('duplicate', { id });
    emit('reload');
  } catch (e) { ctx.toast('error', errorMessage(e)); }
}
const deleting = ref<ProjectSummary | null>(null);
const cleanOutputs = ref(false);
function askDelete(p: ProjectSummary): void {
  deleting.value = p;
  cleanOutputs.value = false;
}
async function doDelete(): Promise<void> {
  if (!deleting.value) return;
  try {
    const r = await rx<{ removedFiles: number }>('delete', { id: deleting.value.id, cleanOutputs: cleanOutputs.value });
    ctx.toast('success', r.removedFiles ? i18nT('已删除，并清理了 {n} 个成片文件', { n: r.removedFiles }) : i18nT('已删除'));
    deleting.value = null;
    emit('reload');
  } catch (e) { ctx.toast('error', errorMessage(e)); }
}
</script>

<style scoped>
.rx-projects { display: flex; flex-direction: column; gap: 10px; }
.grow { flex: 1; }
.rx-search { max-width: 260px; }
.ch-field.inline { display: inline-flex; align-items: center; gap: 6px; }
.rx-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 10px; }
.rx-proj { padding: 0; overflow: hidden; display: flex; flex-direction: column; }
.rx-cover { position: relative; height: 150px; background: #111; display: grid; place-items: center; color: #666; font-size: 28px; cursor: pointer; }
.rx-cover img, .rx-cover video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.rx-cover-meta { position: absolute; right: 6px; bottom: 6px; font-size: 11px; color: #fff; background: rgba(0, 0, 0, 0.6); padding: 0 6px; border-radius: 6px; }
.rx-cover-busy { position: absolute; left: 6px; top: 6px; font-size: 11px; color: #fff; background: var(--color-brand); padding: 0 6px; border-radius: 6px; display: inline-flex; gap: 3px; align-items: center; }
.rx-proj-body { padding: 8px 10px; display: flex; flex-direction: column; gap: 4px; }
.rx-proj-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>
