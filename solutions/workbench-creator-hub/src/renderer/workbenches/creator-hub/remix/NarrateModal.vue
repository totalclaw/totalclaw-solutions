<template>
  <TModal :open="open" :title="$t('看片写解说')" icon="ri-eye-2-line" size="md" :description="$t('给没有台词的素材（风景、产品、操作录屏）配旁白：均匀抽帧拼成带时间码的九宫格交给看图模型，生成卡准秒数的分镜与旁白，再用 AI 配音读出来。')" @close="emit('close')">
    <div class="ch-form" data-test="rx-narrate">
      <button type="button" class="ch-btn sm" data-test="rx-nar-pick" @click="pickFile"><i class="ri-film-line"></i>{{ file ? baseName(file) : $t('选择你的视频') }}</button>
      <div class="ch-row wrap">
        <label class="ch-field"><span>{{ $t('旁白语言') }}</span>
          <select v-model="lang" class="ch-in"><option v-for="l in LANG_OPTIONS" :key="l.id" :value="l.id">{{ l.label() }}</option></select>
        </label>
        <label class="ch-field"><span>{{ $t('平台') }}</span>
          <select v-model="platform" class="ch-in"><option v-for="id in PLATFORM_OPTIONS" :key="id" :value="id">{{ id === 'generic' ? $t('通用') : platformName(id) }}</option></select>
        </label>
      </div>
      <label class="ch-field"><span>{{ $t('风格要求（可空）') }}</span><input v-model="style" class="ch-in" maxlength="200" :placeholder="$t('如：轻松口语、像朋友推荐')" /></label>
      <p class="ch-muted">{{ $t('旁白只描述画面里看得到的东西；含数字的句子会标「未核实」，请你自己确认。看图模型不可用时会按 4 秒切好镜头，旁白由你来写。') }}</p>
      <p v-if="note" class="ch-note warn">{{ note }}</p>
    </div>
    <template #footer>
      <button type="button" class="ch-btn sm ghost" @click="emit('close')">{{ $t('取消') }}</button>
      <button type="button" class="ch-btn sm pri" :disabled="!file || busy" data-test="rx-nar-go" @click="go"><i :class="busy ? 'ri-loader-4-line spin' : 'ri-quill-pen-line'"></i>{{ $t('看片并起草') }}</button>
    </template>
  </TModal>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import TModal from '../../../components/TModal.vue';
import { t as i18nT } from '../../../i18n';
import { TaskCancelled, useHub } from '../console/hubContext';
import { errorMessage, platformName, serverNotice } from '../shared';
import type { RemixProject, TargetPlatform } from '../../../../main/services/creatorHub/remix/model';
import { LANG_OPTIONS, PLATFORM_OPTIONS, baseName, runOp, rx } from './api';

const props = defineProps<{ open: boolean; initialFile?: string }>();
const emit = defineEmits<{ close: []; created: [id: string] }>();
const ctx = useHub();

const file = ref(props.initialFile || '');
const lang = ref('zh-CN');
const style = ref('');
const platform = ref<TargetPlatform>(ctx.platform.value === 'all' ? 'douyin' : (ctx.platform.value as TargetPlatform));
const busy = ref(false);
const note = ref('');

async function pickFile(): Promise<void> {
  const r = await rx<{ paths: string[] }>('pick', { kind: 'video' }).catch(() => ({ paths: [] as string[] }));
  if (r.paths[0]) file.value = r.paths[0];
}
async function go(): Promise<void> {
  busy.value = true;
  note.value = '';
  try {
    const r = await runOp<{ project: RemixProject; vision: boolean; reason?: string; withNumbers: number }>(ctx, i18nT('看片写解说：{p0}', { p0: baseName(file.value) }), 'narrate', {
      path: file.value, lang: lang.value, style: style.value, platform: platform.value,
    });
    if (!r.vision) ctx.toast('warn', serverNotice(r.reason, i18nT('看图模型不可用')));
    else if (r.withNumbers) ctx.toast('warn', i18nT('有 {n} 句旁白含数字，已标「未核实」，请对照画面确认', { n: r.withNumbers }));
    emit('created', r.project.id);
  } catch (e) {
    if (!(e instanceof TaskCancelled)) note.value = errorMessage(e);
  } finally { busy.value = false; }
}
</script>
