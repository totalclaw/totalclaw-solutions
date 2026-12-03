<template>
  <TModal :open="open" :title="$t('图文轮播卡')" icon="ri-gallery-view-2" size="lg" :description="$t('把视频的内容整理成一组图文卡：3:4 适合小红书种草图文，4:5 适合 Instagram 轮播。底图取自工程里你自己的镜头画面。')" @close="emit('close')">
    <div class="ch-form" data-test="rx-cards">
      <div class="ch-row wrap">
        <div class="ch-seg">
          <button type="button" :class="{ on: aspect === '3:4' }" @click="aspect = '3:4'">3:4 {{ $t('种草卡') }}</button>
          <button type="button" :class="{ on: aspect === '4:5' }" @click="aspect = '4:5'">4:5 {{ $t('轮播卡') }}</button>
        </div>
        <label class="ch-field"><span>{{ $t('卡片张数') }}</span><input v-model.number="count" type="number" class="ch-in rx-num" min="3" max="9" /></label>
        <label class="ch-field"><span>{{ $t('强调色') }}</span><input v-model="accent" type="color" class="ch-in rx-color" /></label>
        <label class="ch-field"><span>{{ $t('角标文字') }}</span><input v-model="badge" class="ch-in" maxlength="30" :placeholder="$t('如 @你的账号')" /></label>
        <span class="grow"></span>
        <button type="button" class="ch-btn sm pri" :disabled="busy" data-test="rx-cards-draft" @click="draft"><i :class="busy ? 'ri-loader-4-line spin' : 'ri-magic-line'"></i>{{ $t('AI 整理成卡片') }}</button>
      </div>
      <textarea v-if="!projectId" v-model="text" class="ch-in" rows="4" maxlength="20000" :placeholder="$t('粘贴你自己的文案 / 逐字稿')"></textarea>
      <p v-if="dropped" class="ch-note warn">{{ $t('有 {n} 张含原文没有的数字，已丢弃', { n: dropped }) }}</p>
      <div v-for="(c, i) in cards" :key="i" class="rx-card-row" :data-test="`rx-card-${i}`">
        <b>{{ i + 1 }}</b>
        <div class="grow ch-form">
          <input v-model="c.title" class="ch-in" maxlength="40" :placeholder="$t('卡片标题')" />
          <textarea v-model="c.body" class="ch-in" rows="2" maxlength="300" :placeholder="$t('正文')"></textarea>
        </div>
        <div class="rx-card-img">
          <img v-if="c.image" :src="mediaUrl(c.image)" alt="" />
          <small v-else-if="c.frame" class="ch-muted">{{ $t('镜头画面 {p0}s', { p0: c.frame.sec.toFixed(1) }) }}</small>
          <small v-else class="ch-muted">{{ $t('纯色底') }}</small>
          <button type="button" class="ch-btn xs ghost" @click="pickImage(i)">{{ $t('换图') }}</button>
        </div>
        <button type="button" class="ch-btn xs ghost" :aria-label="$t('删除')" @click="cards.splice(i, 1)"><i class="ri-close-line"></i></button>
      </div>
      <button v-if="cards.length" type="button" class="ch-btn xs ghost" @click="cards.push({ title: '', body: '', image: '' })"><i class="ri-add-line"></i>{{ $t('加一张') }}</button>
      <div v-if="files.length" class="rx-card-out">
        <img v-for="f in files" :key="f" :src="mediaUrl(f)" alt="" />
      </div>
    </div>
    <template #footer>
      <button v-if="outDir" type="button" class="ch-btn sm ghost" @click="rx('reveal', { path: files[0] })">{{ $t('打开所在文件夹') }}</button>
      <button v-if="files.length" type="button" class="ch-btn sm" data-test="rx-cards-publish" @click="toPublish">{{ $t('送去发布（图文）') }}</button>
      <button type="button" class="ch-btn sm pri" :disabled="!cards.some((c) => c.title || c.body) || rendering" data-test="rx-cards-render" @click="render"><i :class="rendering ? 'ri-loader-4-line spin' : 'ri-image-2-line'"></i>{{ $t('生成图片') }}</button>
    </template>
  </TModal>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import TModal from '../../../components/TModal.vue';
import { t as i18nT } from '../../../i18n';
import { useHub } from '../console/hubContext';
import { errorMessage } from '../shared';
import { mediaUrl, rx } from './api';

interface Card { title: string; body: string; image: string; frame?: { src: string; sec: number } }

const props = defineProps<{ open: boolean; projectId?: string; transcriptId?: string; caption?: string }>();
const emit = defineEmits<{ close: [] }>();
const ctx = useHub();

const aspect = ref<'3:4' | '4:5'>('3:4');
const count = ref(5);
const accent = ref('#FF2D55');
const badge = ref('');
const text = ref('');
const busy = ref(false);
const rendering = ref(false);
const cards = ref<Card[]>([]);
const dropped = ref(0);
const files = ref<string[]>([]);
const outDir = ref('');

async function draft(): Promise<void> {
  busy.value = true;
  try {
    const r = await rx<{ cards: Card[]; dropped: number }>('cards.draft', {
      ...(props.projectId ? { id: props.projectId } : {}), ...(props.transcriptId ? { transcriptId: props.transcriptId } : {}), text: text.value, count: count.value, aspect: aspect.value,
    });
    cards.value = r.cards;
    dropped.value = r.dropped;
    files.value = [];
  } catch (e) { ctx.toast('error', errorMessage(e)); } finally { busy.value = false; }
}
async function pickImage(i: number): Promise<void> {
  const r = await rx<{ paths: string[] }>('pick', { kind: 'image' }).catch(() => ({ paths: [] as string[] }));
  if (r.paths[0]) { cards.value[i].image = r.paths[0]; delete cards.value[i].frame; }
}
async function render(): Promise<void> {
  rendering.value = true;
  try {
    const r = await rx<{ dir: string; files: string[] }>('cards.render', { cards: cards.value, aspect: aspect.value, accent: accent.value, badge: badge.value });
    files.value = r.files;
    outDir.value = r.dir;
    ctx.toast('success', i18nT('已生成 {n} 张图片', { n: r.files.length }));
  } catch (e) { ctx.toast('error', errorMessage(e)); } finally { rendering.value = false; }
}
function toPublish(): void {
  ctx.go('publish', { media: files.value.join('\n'), title: cards.value[0]?.title || '', caption: props.caption || cards.value.map((c) => `${c.title}\n${c.body}`).join('\n\n') });
}
</script>

<style scoped>
.grow { flex: 1; }
.rx-num { width: 70px; }
.rx-color { width: 46px; padding: 2px; }
.rx-card-row { display: flex; gap: 8px; align-items: flex-start; margin-top: 8px; }
.rx-card-img { width: 90px; display: flex; flex-direction: column; gap: 4px; align-items: center; }
.rx-card-img img { width: 90px; height: 110px; object-fit: cover; border-radius: var(--radius-4); }
.rx-card-out { display: flex; gap: 6px; overflow-x: auto; margin-top: 10px; }
.rx-card-out img { height: 180px; border-radius: var(--radius-4); }
</style>
