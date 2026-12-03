/**
 * 视频二创 · 配音：逐句合成 + 按句缓存（同一句同一音色不重复花钱），统一转成 48k 立体声 WAV 并实测时长。
 *
 * 通道：
 *   - auto：宿主统一配音通道（设置里配好的高保真服务；不可用时宿主自动退到本机合成），
 *   - local：本机系统音色，
 *   - clone：你本人的复刻音色（ElevenLabs / MiniMax，密钥在本机加密保存，只能登记你自己的声音）。
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { t as i18nT } from '@totalclaw/i18n';
import { bindTtsRouterToSolution, getTtsRouter, narrationDegradedNote, ttsRouterDeps } from '../../media/ttsRouter';
import { listLocalVoices, synthesizeLocalSpeech } from '../../localTts';
import { readAgentEnv } from '../../mediaModelConfig';
import { CreatorHubError } from '../core';
import type { VoiceProvider } from './model';
import { scriptOf } from './subtitles';
import type { RemixStore, VoiceProfile, CloneProvider } from './store';
import { toWav48, wavDuration, type Tools } from './tools';
import type { ProcRegistry } from '../../charityContent/media';

const SOLUTION_ID = 'workbench-creator-hub';

export interface SynthOptions {
  provider: VoiceProvider;
  voiceId: string;
  lang: string;
  rate: number;
  gender: 'female' | 'male';
}

export interface SynthResult {
  file: string;
  dur: number;
  provider: string;
  note?: string;
  cached: boolean;
}

/** 'auto' 语种：按文字判断（中文 / 阿拉伯文 / 其它当英文） */
export function resolveLang(lang: string, text: string): string {
  if (lang && lang !== 'auto') return lang;
  const s = scriptOf(text);
  return s === 'cjk' ? 'zh-CN' : s === 'arabic' ? 'ar' : 'en-US';
}

const EXT_OF: Record<string, string> = { 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/wave': 'wav', 'audio/ogg': 'ogg', 'audio/aac': 'aac', 'audio/mp4': 'm4a', 'audio/webm': 'webm', 'audio/flac': 'flac' };

export interface VoiceDeps {
  store: RemixStore;
  tools: () => Tools;
  registry?: ProcRegistry;
}

function cacheKey(o: SynthOptions, text: string, tempo: number): string {
  return createHash('sha256').update(JSON.stringify([o.provider, o.voiceId, o.lang, Math.round(o.rate * 100), o.gender, Math.round(tempo * 1000), text])).digest('hex').slice(0, 32);
}
function rawKey(o: SynthOptions, text: string): string {
  return cacheKey(o, text, 1) + '-raw';
}

/** 合成一句（命中缓存直接返回）。tempo：在原始音频上再加速（译制等长用，≤ 1.15） */
export async function synthLine(d: VoiceDeps, text: string, o: SynthOptions, tempo = 1): Promise<SynthResult> {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) throw new CreatorHubError('EMPTY_TEXT', i18nT('这一句没有文字'));
  const dir = d.store.dir('tts-cache');
  const key = cacheKey(o, clean, tempo);
  const out = join(dir, `${key}.wav`);
  const metaFile = join(dir, `${key}.json`);
  if (existsSync(out)) {
    const dur = wavDuration(out);
    if (dur > 0) {
      let meta: { provider?: string; note?: string } = {};
      try { meta = JSON.parse(readFileSync(metaFile, 'utf8')); } catch { /* 没有附注 */ }
      return { file: out, dur, provider: meta.provider || o.provider, note: meta.note, cached: true };
    }
  }
  // 原始音频（不含加速）单独缓存：同一句换个语速不用再请求一次
  const rk = rawKey(o, clean);
  let raw = ['mp3', 'wav', 'ogg', 'm4a', 'aac', 'webm', 'flac'].map((e) => join(dir, `${rk}.${e}`)).find((f) => existsSync(f)) || '';
  let provider: string = o.provider;
  let note: string | undefined;
  if (!raw) {
    const got = await fetchAudio(d, clean, o);
    raw = join(dir, `${rk}.${got.ext}`);
    writeFileSync(raw, got.bytes);
    provider = got.provider;
    note = got.note;
    writeFileSync(join(dir, `${rk}.json`), JSON.stringify({ provider, note }));
  } else {
    try { const m = JSON.parse(readFileSync(join(dir, `${rk}.json`), 'utf8')); provider = m.provider || provider; note = m.note; } catch { /* 没有附注 */ }
  }
  // 直连第三方的通道语速在这里统一做（服务端语速参数各家不一）
  const direct = o.provider === 'clone' || o.provider === 'elevenlabs' || o.provider === 'minimax';
  const t = Math.min(2, Math.max(0.5, tempo * (direct ? o.rate : 1)));
  const ok = await toWav48(d.tools(), raw, out, t, d.registry);
  if (!ok) {
    try { unlinkSync(raw); } catch { /* 坏缓存一起清掉 */ }
    throw new CreatorHubError('TTS_DECODE', i18nT('配音音频转换失败'));
  }
  writeFileSync(metaFile, JSON.stringify({ provider, note }));
  return { file: out, dur: wavDuration(out), provider, note, cached: false };
}

async function fetchAudio(d: VoiceDeps, text: string, o: SynthOptions): Promise<{ bytes: Buffer; ext: string; provider: string; note?: string }> {
  const lang = resolveLang(o.lang, text);
  if (o.provider === 'clone') {
    const prof = d.store.index().voices.find((v) => v.id === o.voiceId);
    if (!prof) throw new CreatorHubError('NO_VOICE', i18nT('没有找到这个本人音色，请先在「配音与音乐」里登记'));
    if (!prof.provider || !prof.providerVoiceId) throw new CreatorHubError('VOICE_NOT_READY', i18nT('这个本人音色还没在配音服务上建好，请先点「建立复刻音色」'));
    const bytes = await cloneSpeak(d.store, prof, text, lang);
    return { bytes, ext: 'mp3', provider: `clone:${prof.provider}` };
  }
  if (o.provider === 'elevenlabs' || o.provider === 'minimax') {
    const voiceId = o.voiceId || (o.provider === 'elevenlabs' ? ELEVEN_DEFAULT_VOICE : o.gender === 'male' ? 'male-qn-jingying' : 'female-shaonv');
    const bytes = await cloneSpeak(d.store, { provider: o.provider, providerVoiceId: voiceId }, text, lang);
    return { bytes, ext: 'mp3', provider: o.provider };
  }
  if (o.provider === 'local') {
    const r = await synthesizeLocalSpeech({ text, voice: o.voiceId || undefined, lang, rate: o.rate });
    if (!r.ok || !r.wavBase64) {
      throw new CreatorHubError('TTS_LOCAL', r.unavailable ? i18nT('本机没有可用的系统合成音色') : i18nT('本机合成失败：{p0}', { p0: r.error || '' }));
    }
    return { bytes: Buffer.from(r.wavBase64, 'base64'), ext: 'wav', provider: 'local' };
  }
  const router = bindTtsRouterToSolution(getTtsRouter(), SOLUTION_ID);
  const r = await router.synthesize({ text, lang, falVoice: o.voiceId || undefined, gender: o.gender, rate: o.rate, timeoutMs: 90_000 }, async (req) => {
    const loc = await synthesizeLocalSpeech({ text: req.text, lang, rate: o.rate });
    if (!loc.ok || !loc.wavBase64) return null;
    return { audioBase64: loc.wavBase64, mimeType: 'audio/wav', provider: 'local' };
  });
  if (!r.ok || !r.audioBase64) {
    throw new CreatorHubError('TTS_FAILED', r.unavailable ? i18nT('配音通道不可用：没有配置配音服务，本机合成也不可用') : i18nT('配音失败：{p0}', { p0: r.error || '' }));
  }
  const ext = EXT_OF[(r.mimeType || '').toLowerCase()] || 'mp3';
  const note = r.degraded ? narrationDegradedNote(r.degradedReason, ttsRouterDeps().agentHome?.()) : undefined;
  return { bytes: Buffer.from(r.audioBase64, 'base64'), ext, provider: r.provider, note };
}

/** 本机音色清单（界面下拉用） */
export async function localVoices(): Promise<{ available: boolean; voices: Array<{ id: string; name: string; lang: string; gender: number; quality: number }> }> {
  try {
    return await listLocalVoices();
  } catch {
    return { available: false, voices: [] };
  }
}

/** 宿主配音通道当前状态（高保真可用 / 退到备用） */
export function routerStatus(): { hifi: boolean; reason?: string } {
  try {
    const s = bindTtsRouterToSolution(getTtsRouter(), SOLUTION_ID).falAvailable();
    return { hifi: s.ok, reason: s.reason };
  } catch {
    return { hifi: false, reason: 'error' };
  }
}

// ── 本人音色复刻（第三方服务） ──

const ELEVEN = 'https://api.elevenlabs.io/v1';
/** ElevenLabs 官方预置音色（多语种） */
const ELEVEN_DEFAULT_VOICE = 'EXAVITQu4vr4xnSDxMaL';
const MINIMAX_DEFAULT = 'https://api.minimaxi.com';

interface CloneKeys { key: string; group: string; base: string; source: 'saved' | 'env' | '' }

export function cloneKeys(store: RemixStore, provider: CloneProvider): CloneKeys {
  const saved = store.getSecret(provider);
  let env: Record<string, string> = {};
  try {
    const home = ttsRouterDeps().agentHome?.();
    if (home) env = readAgentEnv(home);
  } catch { /* 读不到就只看本工作台保存的 */ }
  if (provider === 'elevenlabs') {
    if (saved) return { key: saved, group: '', base: ELEVEN, source: 'saved' };
    return { key: env.ELEVENLABS_API_KEY || '', group: '', base: ELEVEN, source: env.ELEVENLABS_API_KEY ? 'env' : '' };
  }
  const base = (store.getSecret('minimax_base') || MINIMAX_DEFAULT).replace(/\/+$/, '');
  if (saved) return { key: saved, group: store.getSecret('minimax_group'), base, source: 'saved' };
  return { key: env.MINIMAX_API_KEY || '', group: env.MINIMAX_GROUP_ID || '', base, source: env.MINIMAX_API_KEY ? 'env' : '' };
}

async function failText(res: Response): Promise<string> {
  let t = '';
  try { t = (await res.text()).slice(0, 300); } catch { /* 读不到 */ }
  // 不把可能回显的密钥带出去
  return `HTTP ${res.status} ${t.replace(/(sk|key)[-_A-Za-z0-9]{12,}/gi, '***')}`;
}

/** 把你的人声样本在服务上建成复刻音色，返回服务端音色 id */
export async function cloneRegister(store: RemixStore, prof: VoiceProfile, provider: CloneProvider, fetchFn: typeof fetch = fetch): Promise<string> {
  const k = cloneKeys(store, provider);
  if (!k.key) throw new CreatorHubError('NO_KEY', provider === 'elevenlabs' ? i18nT('没有配置 ElevenLabs 密钥') : i18nT('没有配置 MiniMax 密钥'));
  const sample = readFileSync(prof.sample);
  if (provider === 'elevenlabs') {
    const fd = new FormData();
    fd.append('name', prof.name.slice(0, 40));
    fd.append('description', 'Self voice registered by the account owner (self-declared).');
    fd.append('files', new Blob([sample], { type: 'audio/wav' }), 'sample.wav');
    const res = await fetchFn(`${ELEVEN}/voices/add`, { method: 'POST', headers: { 'xi-api-key': k.key }, body: fd });
    if (!res.ok) throw new CreatorHubError('CLONE_FAILED', i18nT('ElevenLabs 建立音色失败：{p0}', { p0: await failText(res) }));
    const j: any = await res.json();
    if (!j?.voice_id) throw new CreatorHubError('CLONE_FAILED', i18nT('ElevenLabs 没有返回音色 id'));
    return String(j.voice_id);
  }
  const q = k.group ? `?GroupId=${encodeURIComponent(k.group)}` : '';
  const fd = new FormData();
  fd.append('purpose', 'voice_clone');
  fd.append('file', new Blob([sample], { type: 'audio/wav' }), 'sample.wav');
  const up = await fetchFn(`${k.base}/v1/files/upload${q}`, { method: 'POST', headers: { Authorization: `Bearer ${k.key}` }, body: fd });
  if (!up.ok) throw new CreatorHubError('CLONE_FAILED', i18nT('MiniMax 上传样本失败：{p0}', { p0: await failText(up) }));
  const uj: any = await up.json();
  const fileId = uj?.file?.file_id;
  if (!fileId) throw new CreatorHubError('CLONE_FAILED', i18nT('MiniMax 上传样本失败：{p0}', { p0: String(uj?.base_resp?.status_msg || '') }));
  // MiniMax 要求自定义音色 id：字母开头、字母数字、≥ 8 位
  const voiceId = `TcSelf${prof.id.replace(/[^A-Za-z0-9]/g, '')}`.slice(0, 40);
  const cl = await fetchFn(`${k.base}/v1/voice_clone${q}`, {
    method: 'POST', headers: { Authorization: `Bearer ${k.key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ file_id: fileId, voice_id: voiceId }),
  });
  if (!cl.ok) throw new CreatorHubError('CLONE_FAILED', i18nT('MiniMax 建立音色失败：{p0}', { p0: await failText(cl) }));
  const cj: any = await cl.json();
  if (cj?.base_resp && Number(cj.base_resp.status_code) !== 0) throw new CreatorHubError('CLONE_FAILED', i18nT('MiniMax 建立音色失败：{p0}', { p0: String(cj.base_resp.status_msg || '') }));
  return voiceId;
}

/** 用本人复刻音色念一句，返回 mp3 字节 */
export async function cloneSpeak(store: RemixStore, prof: Pick<VoiceProfile, 'provider' | 'providerVoiceId'>, text: string, lang: string, fetchFn: typeof fetch = fetch): Promise<Buffer> {
  const provider = prof.provider as CloneProvider;
  const k = cloneKeys(store, provider);
  if (!k.key) throw new CreatorHubError('NO_KEY', provider === 'elevenlabs' ? i18nT('没有配置 ElevenLabs 密钥') : i18nT('没有配置 MiniMax 密钥'));
  if (provider === 'elevenlabs') {
    const res = await fetchFn(`${ELEVEN}/text-to-speech/${encodeURIComponent(prof.providerVoiceId || '')}?output_format=mp3_44100_128`, {
      method: 'POST', headers: { 'xi-api-key': k.key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: JSON.stringify({ text, model_id: 'eleven_multilingual_v2', voice_settings: { stability: 0.5, similarity_boost: 0.85 } }),
    });
    if (!res.ok) throw new CreatorHubError('TTS_FAILED', i18nT('ElevenLabs 合成失败：{p0}', { p0: await failText(res) }));
    return Buffer.from(await res.arrayBuffer());
  }
  const q = k.group ? `?GroupId=${encodeURIComponent(k.group)}` : '';
  const res = await fetchFn(`${k.base}/v1/t2a_v2${q}`, {
    method: 'POST', headers: { Authorization: `Bearer ${k.key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'speech-02-hd', text, stream: false,
      voice_setting: { voice_id: prof.providerVoiceId, speed: 1, vol: 1, pitch: 0 },
      audio_setting: { sample_rate: 32000, bitrate: 128000, format: 'mp3', channel: 1 },
      ...(lang.startsWith('zh') ? { language_boost: 'Chinese' } : lang.startsWith('en') ? { language_boost: 'English' } : lang.startsWith('ar') ? { language_boost: 'Arabic' } : {}),
    }),
  });
  if (!res.ok) throw new CreatorHubError('TTS_FAILED', i18nT('MiniMax 合成失败：{p0}', { p0: await failText(res) }));
  const j: any = await res.json();
  const hex = j?.data?.audio;
  if (!hex || (j?.base_resp && Number(j.base_resp.status_code) !== 0)) throw new CreatorHubError('TTS_FAILED', i18nT('MiniMax 合成失败：{p0}', { p0: String(j?.base_resp?.status_msg || '') }));
  return Buffer.from(String(hex), 'hex');
}

/** 删除服务端音色（只 ElevenLabs 有删除接口；MiniMax 的复刻音色长期不用会被服务端回收） */
export async function cloneDelete(store: RemixStore, prof: VoiceProfile, fetchFn: typeof fetch = fetch): Promise<boolean> {
  if (prof.provider !== 'elevenlabs' || !prof.providerVoiceId) return false;
  const k = cloneKeys(store, 'elevenlabs');
  if (!k.key) return false;
  try {
    const res = await fetchFn(`${ELEVEN}/voices/${encodeURIComponent(prof.providerVoiceId)}`, { method: 'DELETE', headers: { 'xi-api-key': k.key } });
    return res.ok;
  } catch {
    return false;
  }
}

/** 人声样本目录 */
export function voiceDir(store: RemixStore, id: string): string {
  const d = join(store.root(), 'voices', id.replace(/[^A-Za-z0-9_-]/g, ''));
  mkdirSync(d, { recursive: true });
  return d;
}
