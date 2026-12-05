<template>
  <div class="rx-voice" data-test="rx-voice-panel">
    <p class="ch-note">
      {{ $t('只能复刻你本人的声音：录一段或选一段 3–15 秒、没有背景音乐的干声，并勾选本人声明。复刻音色由你自己的 ElevenLabs 或 MiniMax 账号生成（需要你的密钥，ElevenLabs 的声音复刻要付费套餐），样本只发给你选的那一家。') }}
    </p>

    <div class="ch-card rx-voice-enroll">
      <h4>{{ $t('登记我的声音') }}</h4>
      <div class="ch-row wrap">
        <label class="ch-field"><span>{{ $t('名称') }}</span><input v-model="name" class="ch-in" maxlength="40" :placeholder="$t('我的声音')" data-test="rx-voice-name" /></label>
        <button v-if="!recording" type="button" class="ch-btn sm" :disabled="busy" data-test="rx-voice-record" @click="startRec"><i class="ri-mic-line"></i>{{ $t('现场录一段') }}</button>
        <button v-else type="button" class="ch-btn sm" data-test="rx-voice-stop" @click="stopRec"><i class="ri-stop-circle-line"></i>{{ $t('停止（{p0} 秒）', { p0: recSec.toFixed(0) }) }}</button>
        <button type="button" class="ch-btn sm ghost" :disabled="busy || recording" data-test="rx-voice-file" @click="pickFile"><i class="ri-folder-music-line"></i>{{ $t('选音频文件') }}</button>
        <span v-if="samplePath" class="ch-chip">{{ baseName(samplePath) }}</span>
        <span v-else-if="recorded" class="ch-chip">{{ $t('录音 {p0} 秒', { p0: recSec.toFixed(1) }) }}</span>
      </div>
      <p class="ch-muted rx-read">{{ $t('录音时可以读这段：今天跟大家分享一个我自己常用的小方法，简单、好上手，看完就能试一试。') }}</p>
      <label class="ch-check rx-declare">
        <input v-model="declared" type="checkbox" data-test="rx-voice-declare" />
        <span>{{ declaration }}</span>
      </label>
      <div class="ch-row">
        <span class="grow"></span>
        <button type="button" class="ch-btn sm pri" :disabled="!declared || busy || (!samplePath && !recorded)" data-test="rx-voice-enroll" @click="enroll">
          <i :class="busy ? 'ri-loader-4-line spin' : 'ri-user-voice-line'"></i>{{ $t('登记') }}
        </button>
      </div>
    </div>

    <div v-if="listing.voices.length" class="ch-card">
      <h4>{{ $t('我的音色') }}</h4>
      <ul class="ch-list">
        <li v-for="v in listing.voices" :key="v.id" class="rx-voice-row" :data-test="`rx-voice-${v.id}`">
          <b>{{ v.name }}</b>
          <small class="ch-muted">{{ $t('{p0} 秒样本', { p0: v.durationSec.toFixed(1) }) }} · {{ fmtTime(v.declaredAt) }}</small>
          <span v-if="v.providerVoiceId" class="ch-chip">{{ v.provider === 'minimax' ? 'MiniMax' : 'ElevenLabs' }} ✓</span>
          <small v-else-if="v.error" class="ch-msg bad">{{ errorMessage(v.error) }}</small>
          <span class="grow"></span>
          <template v-if="!v.providerVoiceId">
            <select v-model="registerWith[v.id]" class="ch-in rx-sel">
              <option value="elevenlabs">ElevenLabs</option><option value="minimax">MiniMax</option>
            </select>
            <button type="button" class="ch-btn xs pri" :disabled="!!regBusy" :data-test="`rx-voice-register-${v.id}`" @click="register(v.id)">
              <i :class="regBusy === v.id ? 'ri-loader-4-line spin' : 'ri-cloud-line'"></i>{{ $t('建立复刻音色') }}
            </button>
          </template>
          <button v-else type="button" class="ch-btn xs" @click="emit('use', v.id)">{{ $t('用它配音') }}</button>
          <button type="button" class="ch-btn xs ghost" :aria-label="$t('删除')" @click="remove(v.id, v.name)"><i class="ri-delete-bin-line"></i></button>
        </li>
      </ul>
    </div>

    <div class="ch-card">
      <h4>{{ $t('配音服务密钥（只存本机，系统钥匙串加密）') }}</h4>
      <p v-if="!listing.keys.canSeal" class="ch-note warn">{{ $t('本机加密存储不可用，无法在这里保存密钥；可以在 AI 运行环境里配置 ELEVENLABS_API_KEY / MINIMAX_API_KEY。') }}</p>
      <div class="ch-row wrap">
        <label class="ch-field grow"><span>ElevenLabs API Key <small class="ch-muted">{{ keyState(listing.keys.elevenlabs) }}</small></span>
          <input v-model="elKey" class="ch-in" type="password" autocomplete="off" :disabled="!listing.keys.canSeal" />
        </label>
        <button type="button" class="ch-btn sm" :disabled="!listing.keys.canSeal || !elKey.trim()" @click="saveKey('elevenlabs')">{{ $t('保存') }}</button>
      </div>
      <div class="ch-row wrap">
        <label class="ch-field grow"><span>MiniMax API Key <small class="ch-muted">{{ keyState(listing.keys.minimax) }}</small></span>
          <input v-model="mmKey" class="ch-in" type="password" autocomplete="off" :disabled="!listing.keys.canSeal" />
        </label>
        <label class="ch-field"><span>Group ID</span><input v-model="mmGroup" class="ch-in" :disabled="!listing.keys.canSeal" /></label>
        <label class="ch-field"><span>{{ $t('服务地址') }}</span>
          <select v-model="mmBase" class="ch-in" :disabled="!listing.keys.canSeal">
            <option value="https://api.minimax.chat">{{ $t('国内') }} api.minimax.chat</option>
            <option value="https://api.minimaxi.com">{{ $t('国内') }} api.minimaxi.com</option>
            <option value="https://api.minimax.io">{{ $t('海外') }} api.minimax.io</option>
          </select>
        </label>
        <button type="button" class="ch-btn sm" :disabled="!listing.keys.canSeal || !mmKey.trim()" @click="saveKey('minimax')">{{ $t('保存') }}</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, reactive, ref } from 'vue';
import { t as i18nT } from '../../../i18n';
import { useHub } from '../console/hubContext';
import { errorMessage, fmtTime } from '../shared';
import { baseName, rx, type RemixListing } from './api';

const props = defineProps<{ listing: RemixListing }>();
const emit = defineEmits<{ reload: []; use: [id: string] }>();
const ctx = useHub();

const declaration = props.listing.declaration;
const name = ref('');
const declared = ref(false);
const busy = ref(false);
const samplePath = ref('');
const recorded = ref<Blob | null>(null);
const recording = ref(false);
const recSec = ref(0);
let recorder: MediaRecorder | null = null;
let stream: MediaStream | null = null;
let tick: ReturnType<typeof setInterval> | null = null;

function keyState(s: string): string {
  return s === 'saved' ? i18nT('（已保存）') : s === 'env' ? i18nT('（读自运行环境）') : i18nT('（未配置）');
}

async function startRec(): Promise<void> {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  } catch {
    ctx.toast('error', i18nT('拿不到麦克风权限，请在系统设置里允许本应用使用麦克风'));
    return;
  }
  const chunks: Blob[] = [];
  recorder = new MediaRecorder(stream);
  recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  recorder.onstop = () => {
    recorded.value = new Blob(chunks, { type: recorder?.mimeType || 'audio/webm' });
    samplePath.value = '';
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
  };
  recSec.value = 0;
  recording.value = true;
  recorder.start(250);
  const t0 = Date.now();
  tick = setInterval(() => {
    recSec.value = (Date.now() - t0) / 1000;
    if (recSec.value >= 15) stopRec();
  }, 200);
}
function stopRec(): void {
  if (tick) { clearInterval(tick); tick = null; }
  recording.value = false;
  if (recorder && recorder.state !== 'inactive') recorder.stop();
}
onBeforeUnmount(() => { stopRec(); stream?.getTracks().forEach((t) => t.stop()); });

async function pickFile(): Promise<void> {
  const r = await rx<{ paths: string[] }>('pick', { kind: 'audio', multi: false }).catch(() => ({ paths: [] as string[] }));
  if (r.paths[0]) { samplePath.value = r.paths[0]; recorded.value = null; }
}
async function blobBase64(b: Blob): Promise<string> {
  const buf = new Uint8Array(await b.arrayBuffer());
  let s = '';
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return btoa(s);
}
async function enroll(): Promise<void> {
  if (!declared.value) return;
  busy.value = true;
  try {
    const payload: Record<string, unknown> = { name: name.value, declareSelf: true };
    if (samplePath.value) payload.path = samplePath.value;
    else if (recorded.value) {
      payload.dataBase64 = await blobBase64(recorded.value);
      payload.ext = /ogg/.test(recorded.value.type) ? 'ogg' : /mp4|m4a/.test(recorded.value.type) ? 'm4a' : 'webm';
    }
    await rx('voice.enroll', payload);
    ctx.toast('success', i18nT('已登记。下一步：选一家服务「建立复刻音色」'));
    name.value = '';
    declared.value = false;
    samplePath.value = '';
    recorded.value = null;
    emit('reload');
  } catch (e) { ctx.toast('error', errorMessage(e)); } finally { busy.value = false; }
}

const registerWith = reactive<Record<string, 'elevenlabs' | 'minimax'>>({});
const regBusy = ref('');
async function register(id: string): Promise<void> {
  const provider = registerWith[id] || 'elevenlabs';
  if (!(await ctx.confirm(i18nT('把这段本人声音样本发给 {p0}，在你的账号下生成复刻音色？', { p0: provider === 'minimax' ? 'MiniMax' : 'ElevenLabs' })))) return;
  regBusy.value = id;
  try {
    await rx('voice.register', { id, provider });
    ctx.toast('success', i18nT('复刻音色已建好'));
  } catch (e) { ctx.toast('error', errorMessage(e)); } finally {
    regBusy.value = '';
    emit('reload');
  }
}
async function remove(id: string, label: string): Promise<void> {
  if (!(await ctx.confirm(i18nT('删除音色「{p0}」？本机样本会删掉；ElevenLabs 上的复刻音色也会一并删除。', { p0: label }), { danger: true }))) return;
  try {
    await rx('voice.remove', { id });
    emit('reload');
  } catch (e) { ctx.toast('error', errorMessage(e)); }
}

const elKey = ref('');
const mmKey = ref('');
const mmGroup = ref('');
const mmBase = ref('https://api.minimax.chat');
async function saveKey(provider: 'elevenlabs' | 'minimax'): Promise<void> {
  try {
    await rx('voice.setKey', provider === 'elevenlabs' ? { provider, key: elKey.value } : { provider, key: mmKey.value, groupId: mmGroup.value, base: mmBase.value });
    if (provider === 'elevenlabs') elKey.value = '';
    else mmKey.value = '';
    ctx.toast('success', i18nT('密钥已加密保存在本机'));
    emit('reload');
  } catch (e) { ctx.toast('error', errorMessage(e)); }
}
</script>

<style scoped>
.rx-voice { display: flex; flex-direction: column; gap: 10px; }
.rx-voice h4 { margin: 0 0 8px; font-size: 14px; }
.grow { flex: 1; }
.rx-read { font-size: 12px; margin: 6px 0; }
.rx-declare { align-items: flex-start; margin: 6px 0; }
.rx-declare span { line-height: 1.5; }
.rx-voice-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.rx-sel { width: 120px; }
</style>
