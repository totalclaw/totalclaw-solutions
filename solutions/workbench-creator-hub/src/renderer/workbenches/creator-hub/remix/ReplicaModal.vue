<template>
  <TModal :open="open" :title="$t('爆款结构复刻')" icon="ri-stack-line" size="lg" :description="$t('只学参考作品的结构：钩子怎么开、分几镜、每镜几秒、哪里收尾。台词由 AI 按你的主题重新写（照搬参考原句的会被清空），画面全部用你自己的素材，生成的是你的原创工程。')" @close="emit('close')">
    <div class="ch-form" data-test="rx-replica">
      <div class="ch-row wrap">
        <div class="ch-seg">
          <button type="button" :class="{ on: refMode === 'paste' }" @click="refMode = 'paste'">{{ $t('粘贴参考逐字稿') }}</button>
          <button type="button" :class="{ on: refMode === 'transcript' }" :disabled="!transcriptId" @click="refMode = 'transcript'">{{ $t('用带过来的文案') }}</button>
          <button type="button" :class="{ on: refMode === 'blank' }" data-test="rx-replica-blank" @click="refMode = 'blank'">{{ $t('不参考，自建空白分镜') }}</button>
        </div>
      </div>
      <textarea v-if="refMode === 'paste'" v-model="reference" class="ch-in" rows="5" maxlength="20000" :placeholder="$t('把参考作品的逐字稿粘贴到这里（可以用「文案提取」先提出来）')" data-test="rx-replica-ref"></textarea>
      <div v-if="refMode === 'blank'" class="ch-row wrap">
        <label class="ch-field"><span>{{ $t('几镜') }}</span><input v-model.number="blankCount" type="number" class="ch-in rx-num" min="2" max="40" /></label>
        <label class="ch-field"><span>{{ $t('每镜秒数') }}</span><input v-model.number="blankSec" type="number" class="ch-in rx-num" min="1" max="30" step="0.5" /></label>
      </div>
      <label v-if="refMode !== 'blank'" class="ch-field"><span>{{ $t('你这条视频要讲什么') }}</span><input v-model="topic" class="ch-in" maxlength="500" :placeholder="$t('如：上班族 10 分钟快手早餐')" data-test="rx-replica-topic" /></label>
      <div class="ch-row wrap">
        <button type="button" class="ch-btn sm" data-test="rx-replica-media" @click="pickMedia"><i class="ri-folder-video-line"></i>{{ $t('选择你的素材（{n}）', { n: media.length }) }}</button>
        <label v-if="refMode !== 'blank'" class="ch-field"><span>{{ $t('最长秒数') }}</span><input v-model.number="maxSec" type="number" class="ch-in rx-num" min="10" max="180" step="5" /></label>
        <label class="ch-field"><span>{{ $t('平台') }}</span>
          <select v-model="platform" class="ch-in"><option v-for="id in PLATFORM_OPTIONS" :key="id" :value="id">{{ id === 'generic' ? $t('通用') : platformName(id) }}</option></select>
        </label>
        <span class="grow"></span>
        <button v-if="refMode !== 'blank'" type="button" class="ch-btn sm pri" :disabled="busy || !topic.trim() || (refMode === 'paste' && reference.trim().length < 20)" data-test="rx-replica-analyze" @click="analyze">
          <i :class="busy ? 'ri-loader-4-line spin' : 'ri-magic-line'"></i>{{ $t('拆结构并起草') }}
        </button>
        <button v-else type="button" class="ch-btn sm pri" @click="blankDraft">{{ $t('生成空白分镜') }}</button>
      </div>

      <template v-if="draft">
        <p v-if="draft.structure" class="ch-note">{{ draft.structure }}</p>
        <p v-if="draft.cleared" class="ch-note warn">{{ $t('有 {n} 句照搬了参考原句或带了你主题里没有的数字，已清空，请自己写', { n: draft.cleared }) }}</p>
        <label class="ch-field"><span>{{ $t('开头钩子 / 标题框') }}</span><input v-model="draft.hook" class="ch-in" maxlength="200" /></label>
        <table class="ch-table compact">
          <thead><tr><th>#</th><th>{{ $t('秒数') }}</th><th>{{ $t('作用') }}</th><th>{{ $t('台词') }}</th><th>{{ $t('画面建议') }}</th><th></th></tr></thead>
          <tbody>
            <tr v-for="(s, i) in draft.shots" :key="i" :class="{ copied: s.copied }">
              <td>{{ i + 1 }}</td>
              <td><input v-model.number="s.sec" type="number" class="ch-in rx-num" min="1" max="30" step="0.5" /></td>
              <td class="ch-muted">{{ s.purpose || roleLabel(s.role) }}</td>
              <td><input v-model="s.line" class="ch-in" maxlength="300" :placeholder="s.copied ? $t('原句照搬了参考，已清空') : ''" /></td>
              <td><input v-model="s.visual" class="ch-in" maxlength="200" /></td>
              <td><button type="button" class="ch-btn xs ghost" :disabled="draft.shots.length <= 2" :aria-label="$t('删除')" @click="draft.shots.splice(i, 1)"><i class="ri-close-line"></i></button></td>
            </tr>
          </tbody>
        </table>
        <p class="ch-muted">{{ $t('合计 {p0} 秒', { p0: draft.shots.reduce((n, s) => n + (Number(s.sec) || 0), 0).toFixed(1) }) }}</p>
      </template>
    </div>
    <template #footer>
      <button type="button" class="ch-btn sm ghost" @click="emit('close')">{{ $t('取消') }}</button>
      <button type="button" class="ch-btn sm pri" :disabled="!draft || !media.length || draft.shots.length < 2" data-test="rx-replica-create" @click="create">{{ $t('生成原创工程') }}</button>
    </template>
  </TModal>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import TModal from '../../../components/TModal.vue';
import { t as i18nT } from '../../../i18n';
import { TaskCancelled, useHub } from '../console/hubContext';
import { errorMessage, platformName } from '../shared';
import type { RemixProject, TargetPlatform } from '../../../../main/services/creatorHub/remix/model';
import type { ReplicaDraft } from '../../../../main/services/creatorHub/remix/ai';
import { PLATFORM_OPTIONS, runOp, rx } from './api';

const props = defineProps<{ open: boolean; transcriptId?: string; itemId?: string; initialMedia?: string[] }>();
const emit = defineEmits<{ close: []; created: [id: string] }>();
const ctx = useHub();

const refMode = ref<'paste' | 'transcript' | 'blank'>(props.transcriptId ? 'transcript' : 'paste');
const reference = ref('');
const topic = ref('');
const maxSec = ref(60);
const media = ref<string[]>([...(props.initialMedia || [])]);
const platform = ref<TargetPlatform>(ctx.platform.value === 'all' ? 'douyin' : (ctx.platform.value as TargetPlatform));
const busy = ref(false);
const draft = ref<ReplicaDraft | null>(null);
const blankCount = ref(5);
const blankSec = ref(3);

function roleLabel(r: string): string {
  return r === 'hook' ? i18nT('钩子') : r === 'cta' ? i18nT('收尾引导') : i18nT('正文');
}
async function pickMedia(): Promise<void> {
  const r = await rx<{ paths: string[] }>('pick', { kind: 'media' }).catch(() => ({ paths: [] as string[] }));
  if (r.paths.length) media.value = r.paths;
}
async function analyze(): Promise<void> {
  busy.value = true;
  try {
    draft.value = await runOp<ReplicaDraft>(ctx, i18nT('拆解结构'), 'replica.analyze', {
      topic: topic.value, media: media.value, maxSec: maxSec.value,
      ...(refMode.value === 'transcript' && props.transcriptId ? { transcriptId: props.transcriptId } : { text: reference.value }),
    });
  } catch (e) {
    if (!(e instanceof TaskCancelled)) ctx.toast('error', errorMessage(e));
  } finally { busy.value = false; }
}
function blankDraft(): void {
  const n = Math.max(2, Math.min(40, Math.floor(blankCount.value) || 5));
  draft.value = {
    hook: '', structure: '', cleared: 0,
    shots: Array.from({ length: n }, (_, i) => ({ sec: Math.max(1, Math.min(30, blankSec.value || 3)), role: i === 0 ? 'hook' : i === n - 1 ? 'cta' : 'body', line: '', visual: '', purpose: '' })),
  };
}
async function create(): Promise<void> {
  if (!draft.value) return;
  try {
    const p = await rx<RemixProject>('replica.create', { draft: draft.value, media: media.value, platform: platform.value, name: topic.value.slice(0, 40), ref: props.itemId || '' });
    ctx.toast('success', i18nT('已生成原创工程，台词请自己过一遍'));
    draft.value = null;
    emit('created', p.id);
  } catch (e) { ctx.toast('error', errorMessage(e)); }
}
</script>

<style scoped>
.grow { flex: 1; }
.rx-num { width: 76px; }
tr.copied td { background: rgba(255, 170, 0, 0.08); }
</style>
