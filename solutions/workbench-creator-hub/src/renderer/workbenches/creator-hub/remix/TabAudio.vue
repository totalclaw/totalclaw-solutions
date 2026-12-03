<template>
  <div class="rx-tab" data-test="rx-tab-audio-body">
    <div class="ch-card">
      <h4>{{ $t('原声与响度') }}</h4>
      <div class="ch-row wrap">
        <label class="ch-field"><span>{{ $t('原声音量') }} {{ Math.round(audio.originalVolume * 100) }}%</span><input v-model.number="audio.originalVolume" type="range" min="0" max="2" step="0.05" /></label>
        <label class="ch-check"><input v-model="audio.loudnorm" type="checkbox" data-test="rx-loudnorm" />{{ $t('响度标准化到 -14 LUFS（各平台通用的目标响度）') }}</label>
      </div>
    </div>

    <div class="ch-card">
      <h4>{{ $t('配乐') }}</h4>
      <div class="ch-row wrap">
        <button type="button" class="ch-btn sm" data-test="rx-bgm-pick" @click="pickBgm"><i class="ri-music-2-line"></i>{{ audio.bgm.path ? baseName(audio.bgm.path) : $t('选择本机音乐文件') }}</button>
        <button v-if="audio.bgm.path" type="button" class="ch-btn xs ghost" @click="audio.bgm.path = ''">{{ $t('去掉配乐') }}</button>
        <audio v-if="audio.bgm.path" :src="mediaUrl(audio.bgm.path)" controls preload="none" class="rx-audio"></audio>
      </div>
      <p class="ch-muted">{{ $t('请用你有使用权的音乐（自己的、已购买授权的或免版税的）。') }}</p>
      <div v-if="audio.bgm.path" class="ch-row wrap">
        <label class="ch-field"><span>{{ $t('音量') }} {{ Math.round(audio.bgm.volume * 100) }}%</span><input v-model.number="audio.bgm.volume" type="range" min="0" max="1" step="0.01" /></label>
        <label class="ch-check"><input v-model="audio.bgm.duck" type="checkbox" data-test="rx-bgm-duck" />{{ $t('有人声时自动压低配乐（侧链闪避）') }}</label>
        <label class="ch-field"><span>{{ $t('从第几秒开始') }}</span><input v-model.number="audio.bgm.offset" type="number" class="ch-in rx-num" min="0" step="1" /></label>
        <label class="ch-field"><span>{{ $t('淡入（秒）') }}</span><input v-model.number="audio.bgm.fadeIn" type="number" class="ch-in rx-num" min="0" max="10" step="0.5" /></label>
        <label class="ch-field"><span>{{ $t('淡出（秒）') }}</span><input v-model.number="audio.bgm.fadeOut" type="number" class="ch-in rx-num" min="0" max="10" step="0.5" /></label>
      </div>
    </div>

    <div class="ch-card">
      <div class="ch-row wrap">
        <h4>{{ $t('AI 配音') }}</h4>
        <label class="ch-check"><input v-model="voice.enabled" type="checkbox" data-test="rx-voice-enabled" />{{ $t('启用配音') }}</label>
        <span class="grow"></span>
        <button type="button" class="ch-btn sm" @click="voicesOpen = true"><i class="ri-user-voice-line"></i>{{ $t('我的声音（复刻）') }}</button>
        <button type="button" class="ch-btn sm" data-test="rx-dub-open" @click="dubOpen = true"><i class="ri-translate-2"></i>{{ $t('双语等长译制') }}</button>
      </div>
      <template v-if="voice.enabled">
        <div class="ch-row wrap">
          <label class="ch-field"><span>{{ $t('台词来源') }}</span>
            <select v-model="voice.source" class="ch-in"><option value="shots">{{ $t('分镜台词') }}</option><option value="cues">{{ $t('字幕') }}</option></select>
          </label>
          <label v-if="voice.source === 'cues'" class="ch-field"><span>{{ $t('用哪一行') }}</span>
            <select v-model="voice.field" class="ch-in"><option value="text">{{ $t('原文') }}</option><option value="text2">{{ $t('第二行（译文）') }}</option></select>
          </label>
          <label class="ch-field"><span>{{ $t('配音通道') }}</span>
            <select v-model="voice.provider" class="ch-in" data-test="rx-voice-provider" @change="voice.voiceId = ''">
              <option value="auto">{{ $t('默认通道（高保真，不可用时退本机）') }}</option>
              <option value="local">{{ $t('本机系统音色（离线）') }}</option>
              <option value="clone" :disabled="!readyVoices.length">{{ $t('我的复刻音色') }}{{ readyVoices.length ? '' : $t('（还没有）') }}</option>
              <option value="elevenlabs" :disabled="!listing.keys.elevenlabs">ElevenLabs{{ listing.keys.elevenlabs ? '' : $t('（未配置密钥）') }}</option>
              <option value="minimax" :disabled="!listing.keys.minimax">MiniMax{{ listing.keys.minimax ? '' : $t('（未配置密钥）') }}</option>
            </select>
          </label>
          <label v-if="voice.provider === 'clone'" class="ch-field"><span>{{ $t('音色') }}</span>
            <select v-model="voice.voiceId" class="ch-in"><option v-for="v in readyVoices" :key="v.id" :value="v.id">{{ v.name }}</option></select>
          </label>
          <label v-else-if="voice.provider === 'local'" class="ch-field"><span>{{ $t('音色') }}</span>
            <select v-model="voice.voiceId" class="ch-in" @focus="loadLocal"><option value="">{{ $t('按语言自动') }}</option><option v-for="v in localList" :key="v.id" :value="v.id">{{ v.name }} · {{ v.lang }}</option></select>
          </label>
          <label v-else-if="voice.provider === 'elevenlabs' || voice.provider === 'minimax'" class="ch-field"><span>{{ $t('音色 ID（空 = 默认）') }}</span>
            <input v-model="voice.voiceId" class="ch-in" maxlength="120" />
          </label>
          <label class="ch-field"><span>{{ $t('语言') }}</span>
            <select v-model="voice.lang" class="ch-in"><option value="auto">{{ $t('按文字自动') }}</option><option v-for="l in LANG_OPTIONS" :key="l.id" :value="l.id">{{ l.label() }}</option></select>
          </label>
          <label class="ch-field"><span>{{ $t('声音') }}</span>
            <select v-model="voice.gender" class="ch-in"><option value="female">{{ $t('女声') }}</option><option value="male">{{ $t('男声') }}</option></select>
          </label>
          <label class="ch-field"><span>{{ $t('语速') }} {{ voice.rate.toFixed(2) }}×</span><input v-model.number="voice.rate" type="range" min="0.5" max="2" step="0.05" /></label>
          <label class="ch-field"><span>{{ $t('配音音量') }} {{ Math.round(voice.volume * 100) }}%</span><input v-model.number="voice.volume" type="range" min="0" max="2" step="0.05" /></label>
          <label class="ch-field"><span>{{ $t('配音时原声压到') }} {{ Math.round(voice.duckOriginal * 100) }}%</span><input v-model.number="voice.duckOriginal" type="range" min="0" max="1" step="0.05" /></label>
          <label v-if="voice.source === 'shots'" class="ch-check"><input v-model="voice.subtitlesFollow" type="checkbox" />{{ $t('字幕跟着配音走（按配音实际时长重排）') }}</label>
        </div>
        <p v-if="voice.provider === 'auto' && !listing.tts.hifi" class="ch-note warn">{{ $t('高保真配音通道当前不可用，会退到本机系统音色（音质一般）。') }}</p>
        <div class="ch-row wrap">
          <input v-model="previewText" class="ch-in grow" maxlength="300" :placeholder="$t('试听文字（空 = 用第一句台词）')" />
          <button type="button" class="ch-btn sm" :disabled="previewBusy" data-test="rx-voice-preview" @click="preview"><i :class="previewBusy ? 'ri-loader-4-line spin' : 'ri-play-circle-line'"></i>{{ $t('试听') }}</button>
          <audio v-if="previewUrl" ref="previewAudio" :src="previewUrl" controls class="rx-audio"></audio>
        </div>
        <div class="ch-row wrap">
          <button type="button" class="ch-btn sm pri" :disabled="synthBusy" data-test="rx-voice-synth" @click="synth"><i :class="synthBusy ? 'ri-loader-4-line spin' : 'ri-voiceprint-line'"></i>{{ $t('合成全部配音') }}</button>
          <small class="ch-muted">{{ $t('逐句缓存：改了哪句只重合成那一句。渲染时没合成的会自动先合成。') }}</small>
        </div>
        <p v-if="previewNote" class="ch-note">{{ previewNote }}</p>
        <div v-if="voice.segments.length" class="ch-table-wrap rx-segs">
          <table class="ch-table compact">
            <thead><tr><th>{{ $t('开始') }}</th><th>{{ $t('台词') }}</th><th>{{ $t('时长') }}</th><th>{{ $t('时间槽') }}</th></tr></thead>
            <tbody>
              <tr v-for="s in voice.segments" :key="s.id" :class="{ warn: s.slot && s.dur && s.dur > s.slot + 0.05 }">
                <td>{{ fmtSec(s.start) }}</td>
                <td class="rx-cell-text">{{ s.text }}</td>
                <td>{{ s.dur ? `${s.dur.toFixed(1)}s` : '—' }}<small v-if="s.tempo && s.tempo !== 1" class="ch-muted"> ×{{ s.tempo.toFixed(2) }}</small></td>
                <td>{{ s.slot ? `${s.slot.toFixed(1)}s` : '—' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>
    </div>

    <TModal :open="voicesOpen" :title="$t('我的声音（本人声音复刻）')" icon="ri-user-voice-line" size="lg" @close="voicesOpen = false">
      <VoicePanel :listing="listing" @reload="emit('reload')" @use="useVoice" />
    </TModal>

    <TModal :open="dubOpen" :title="$t('双语等长译制')" icon="ri-translate-2" size="lg" :description="$t('把字幕逐句译成目标语言并配音：每句按原句时长给字数预算，读出来放不下就让 AI 精炼，仍放不下才轻微加速（最多 1.15 倍），避免整段倍速失真。原声自动压低，字幕变成双语。')" @close="dubOpen = false">
      <div class="ch-form">
        <p v-if="!project.subtitles.cues.length" class="ch-note warn">{{ $t('先在「字幕」里识别或导入原文字幕') }}</p>
        <div class="ch-row wrap">
          <label class="ch-field"><span>{{ $t('译成') }}</span>
            <select v-model="dubLang" class="ch-in" data-test="rx-dub-lang"><option v-for="l in LANG_OPTIONS" :key="l.id" :value="l.id">{{ l.label() }}</option></select>
          </label>
          <label class="ch-field"><span>{{ $t('精炼轮数') }}</span>
            <select v-model.number="dubRounds" class="ch-in"><option :value="0">0</option><option :value="1">1</option><option :value="2">2</option><option :value="3">3</option></select>
          </label>
          <button type="button" class="ch-btn sm pri" :disabled="dubBusy || !project.subtitles.cues.length" data-test="rx-dub-go" @click="runDub"><i :class="dubBusy ? 'ri-loader-4-line spin' : 'ri-translate-2'"></i>{{ $t('开始译制') }}</button>
        </div>
        <p class="ch-muted">{{ $t('配音用上面「AI 配音」里选的通道与音色；选了你的复刻音色，就是用你自己的声音说外语。') }}</p>
        <ul v-if="dubNotes.length" class="ch-list">
          <li v-for="(n, i) in dubNotes" :key="i" class="ch-muted">{{ n }}</li>
        </ul>
        <div v-if="dubLines.length" class="ch-table-wrap rx-segs">
          <table class="ch-table compact">
            <thead><tr><th>{{ $t('原句') }}</th><th>{{ $t('译文') }}</th><th>{{ $t('槽 / 实际') }}</th><th>{{ $t('结果') }}</th></tr></thead>
            <tbody>
              <tr v-for="l in dubLines" :key="l.id">
                <td class="rx-cell-text">{{ l.source }}</td>
                <td class="rx-cell-text">{{ l.text || '—' }}</td>
                <td>{{ l.slot.toFixed(1) }} / {{ l.dur ? l.dur.toFixed(1) : '—' }}s</td>
                <td><span class="ch-chip" :class="l.status">{{ dubStatus(l.status, l.tempo, l.rounds) }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </TModal>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import TModal from '../../../components/TModal.vue';
import { t as i18nT } from '../../../i18n';
import { TaskCancelled, useHub } from '../console/hubContext';
import { errorMessage } from '../shared';
import type { RemixProject } from '../../../../main/services/creatorHub/remix/model';
import type { DubLine } from '../../../../main/services/creatorHub/remix/ai';
import { LANG_OPTIONS, baseName, fmtSec, mediaUrl, runOp, rx, type RemixListing } from './api';
import VoicePanel from './VoicePanel.vue';

const props = defineProps<{ project: RemixProject; listing: RemixListing }>();
const emit = defineEmits<{ replace: [p: RemixProject]; reload: [] }>();
const ctx = useHub();

const audio = computed(() => props.project.audio);
const voice = computed(() => props.project.audio.voice);
const readyVoices = computed(() => props.listing.voices.filter((v) => v.providerVoiceId));
const voicesOpen = ref(false);

async function pickBgm(): Promise<void> {
  const r = await rx<{ paths: string[] }>('pick', { kind: 'audio', multi: false }).catch(() => ({ paths: [] as string[] }));
  if (r.paths[0]) props.project.audio.bgm.path = r.paths[0];
}

const localList = ref<Array<{ id: string; name: string; lang: string }>>([]);
async function loadLocal(): Promise<void> {
  if (localList.value.length) return;
  const r = await rx<{ available: boolean; voices: Array<{ id: string; name: string; lang: string }> }>('voice.localVoices').catch(() => ({ available: false, voices: [] }));
  localList.value = r.voices;
}

const previewText = ref('');
const previewBusy = ref(false);
const previewUrl = ref('');
const previewNote = ref('');
const previewAudio = ref<HTMLAudioElement | null>(null);
async function preview(): Promise<void> {
  previewBusy.value = true;
  previewNote.value = '';
  try {
    const v = voice.value;
    const first = props.project.shots.find((s) => s.enabled && s.text.trim())?.text || props.project.subtitles.cues[0]?.text || '';
    const r = await rx<{ file: string; dur: number; provider: string; note?: string }>('voice.preview', {
      text: previewText.value.trim() || first, provider: v.provider, voiceId: v.voiceId, lang: v.lang, rate: v.rate, gender: v.gender,
    });
    previewUrl.value = mediaUrl(r.file);
    previewNote.value = r.note || '';
    await nextTick();
    const el = previewAudio.value;
    if (el) {
      el.load();
      void el.play().catch(() => {});
    }
  } catch (e) { ctx.toast('error', errorMessage(e)); } finally { previewBusy.value = false; }
}

const synthBusy = ref(false);
async function synth(): Promise<void> {
  synthBusy.value = true;
  try {
    await rx('save', { project: props.project });
    const r = await runOp<{ project: RemixProject; notes: string[]; synthesized: number; cached: number; segments: unknown[] }>(ctx, i18nT('合成配音：{p0}', { p0: props.project.name }), 'voice.synth', { id: props.project.id }, props.project.id);
    emit('replace', r.project);
    previewNote.value = [i18nT('共 {n} 句：新合成 {a}，用缓存 {b}', { n: r.segments.length, a: r.synthesized, b: r.cached }), ...r.notes].join(i18nT('；'));
  } catch (e) {
    if (!(e instanceof TaskCancelled)) ctx.toast('error', errorMessage(e));
  } finally { synthBusy.value = false; }
}

function useVoice(id: string): void {
  props.project.audio.voice.provider = 'clone';
  props.project.audio.voice.voiceId = id;
  props.project.audio.voice.enabled = true;
  voicesOpen.value = false;
}

const dubOpen = ref(false);
const dubLang = ref('en-US');
const dubRounds = ref(2);
const dubBusy = ref(false);
const dubLines = ref<DubLine[]>([]);
const dubNotes = ref<string[]>([]);
async function runDub(): Promise<void> {
  dubBusy.value = true;
  try {
    await rx('save', { project: props.project });
    const r = await runOp<{ project: RemixProject; lines: DubLine[]; notes: string[] }>(ctx, i18nT('译制：{p0}', { p0: props.project.name }), 'dub', { id: props.project.id, lang: dubLang.value, rounds: dubRounds.value }, props.project.id);
    emit('replace', r.project);
    dubLines.value = r.lines;
    dubNotes.value = r.notes;
    ctx.toast('success', i18nT('译制完成，去「导出」试看'));
  } catch (e) {
    if (!(e instanceof TaskCancelled)) ctx.toast('error', errorMessage(e));
  } finally { dubBusy.value = false; }
}
function dubStatus(s: DubLine['status'], tempo: number, rounds: number): string {
  if (s === 'untranslated') return i18nT('没译出来');
  if (s === 'over') return i18nT('超出时间槽（×{p0}）', { p0: tempo.toFixed(2) });
  if (s === 'tempo') return i18nT('轻微加速 ×{p0}', { p0: tempo.toFixed(2) });
  return rounds ? i18nT('精炼 {n} 轮后放下', { n: rounds }) : i18nT('放得下');
}
</script>

<style scoped>
.rx-tab { display: flex; flex-direction: column; gap: 12px; }
.rx-tab h4 { margin: 0; font-size: 14px; }
.grow { flex: 1; }
.rx-num { width: 80px; }
.rx-audio { height: 32px; max-width: 280px; }
.rx-segs { max-height: 320px; overflow: auto; margin-top: 8px; }
.rx-cell-text { max-width: 320px; }
tr.warn td { color: var(--color-warning, #c77700); }
.ch-chip.over, .ch-chip.untranslated { color: var(--color-danger, #d33); }
</style>
