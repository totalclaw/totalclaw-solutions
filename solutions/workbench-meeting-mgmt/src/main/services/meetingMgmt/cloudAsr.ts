/**
 * 会议智能管理 · 在线语音识别接口（用户在配置引导 / 系统设置里自己填）。
 *
 * 两种协议：
 *   - transcriptions：OpenAI 兼容的 POST {baseUrl}/audio/transcriptions（multipart：file + model），回 { text }。
 *     硅基流动（SenseVoiceSmall / TeleSpeechASR 方言）、OpenAI、Groq 和大多数自建网关都是这个。
 *   - chat-audio：阿里云百炼 Qwen3-ASR-Flash 的 OpenAI 兼容模式，POST {baseUrl}/chat/completions，
 *     音频放在 user 消息的 input_audio（data URI，base64 后要小于 10MB），文字在 choices[0].message.content。
 *
 * 只有转写走在线接口；声纹（认人）一直在本机算。录音按停顿切好的片段（每片 ≤ 20 秒）逐片上传。
 * 这里的错误文案给界面直接显示（中文）。
 */
import { t as i18nT } from '@totalclaw/i18n';
import { userFacingError } from '../../utils/userFacingError';

export type CloudAsrProtocol = 'transcriptions' | 'chat-audio';
export type CloudAsrProvider = 'dashscope' | 'siliconflow' | 'openai' | 'custom';

export interface CloudAsrPreset {
  id: CloudAsrProvider;
  protocol: CloudAsrProtocol;
  baseUrl: string;
  models: string[];
  /** 去哪拿 API Key（给界面显示） */
  keyUrl: string;
}

export const CLOUD_ASR_PRESETS: CloudAsrPreset[] = [
  // 百炼新开的工作空间也可能给形如 https://{WorkspaceId}.cn-beijing.maas.aliyuncs.com/compatible-mode/v1 的地址，界面上可以改
  { id: 'dashscope', protocol: 'chat-audio', baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1', models: ['qwen3-asr-flash'], keyUrl: 'https://bailian.console.aliyun.com/?tab=model#/api-key' },
  { id: 'siliconflow', protocol: 'transcriptions', baseUrl: 'https://api.siliconflow.cn/v1', models: ['FunAudioLLM/SenseVoiceSmall', 'TeleAI/TeleSpeechASR'], keyUrl: 'https://cloud.siliconflow.cn/account/ak' },
  { id: 'openai', protocol: 'transcriptions', baseUrl: 'https://api.openai.com/v1', models: ['gpt-4o-transcribe', 'whisper-1'], keyUrl: 'https://platform.openai.com/api-keys' },
  { id: 'custom', protocol: 'transcriptions', baseUrl: '', models: [], keyUrl: '' },
];

export function cloudAsrPreset(id: string | undefined): CloudAsrPreset {
  return CLOUD_ASR_PRESETS.find((p) => p.id === id) ?? CLOUD_ASR_PRESETS[CLOUD_ASR_PRESETS.length - 1]!;
}

export interface CloudAsrConfig {
  provider: CloudAsrProvider;
  baseUrl: string;
  model: string;
  apiKey: string;
}

export interface CloudAsrResult {
  ok: boolean;
  text?: string;
  error?: string;
  /** 接口回的 HTTP 状态码（连不上 / 超时时没有） */
  status?: number;
  /** 等一会儿再试可能就好（429 限流、5xx、超时、断网）；已经按退避重试过 maxAttempts 次 */
  retryable?: boolean;
  /** 再试也没用、整场都会一样失败（Key 不对 / 没权限 / 模型或地址不存在 / 额度用完 / 地址不是接口）：调用方应立刻停下 */
  fatal?: boolean;
  /** 实际请求了几次（失败时才有） */
  attempts?: number;
  /** 服务端要求等这么久（Retry-After 超过上限时不再等，原样告诉调用方） */
  retryAfterMs?: number;
}

export interface CloudTranscribeOptions {
  fetchImpl?: typeof fetch;
  /** 单次请求超时（默认 60 秒） */
  timeoutMs?: number;
  signal?: AbortSignal;
  /** 最多请求几次（含第一次，默认 3，1 = 不重试；测试连接可传 1） */
  maxAttempts?: number;
  /** 退避基数（默认 1 秒：约 1s、2s…，各乘 0.5~1.5 的随机抖动） */
  baseDelayMs?: number;
  /** 单次等待上限（默认 8 秒）；Retry-After 超过 maxRetryAfterMs（默认 60 秒）时不再等 */
  maxDelayMs?: number;
  maxRetryAfterMs?: number;
  /** 测试注入 */
  sleep?: (ms: number, signal?: AbortSignal) => Promise<void>;
  random?: () => number;
}

/** baseUrl 规范化：去掉结尾的 / 和误贴的 /audio/transcriptions、/chat/completions；只认无空白无查询串的 http(s) */
export function normalizeBaseUrl(raw: string): string | null {
  let u = String(raw || '').trim().replace(/\/+$/, '');
  u = u.replace(/\/(audio\/transcriptions|chat\/completions)$/i, '');
  if (!u || /\s/.test(u)) return null;
  try {
    const parsed = new URL(u);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    if (!parsed.hostname || parsed.search || parsed.hash) return null;
    return u;
  } catch {
    return null;
  }
}

/**
 * 接口返回的机器错误码（OpenAI 风格 error.code / error.type、百炼 code），只认这些标识符、不认说明文字：
 * Key 无效 / 鉴权失败 / 模型不存在 / 无权访问 / 额度用完 / 欠费 → 再试也没用
 */
const FATAL_API_CODE_RE = /invalid.?api.?key|incorrect.?api.?key|invalid.?authentication|authentication|unauthori[sz]ed|access.?denied|permission.?denied|model.?not.?found|model.?not.?exist|insufficient.?quota|quota.?exceeded|billing|arrearage|account.?(deactivated|disabled|suspended)/i;

function errorCode(body: string): string {
  try {
    const j = JSON.parse(body);
    const c = j?.error?.code ?? j?.code ?? j?.error?.type ?? j?.type ?? '';
    return typeof c === 'string' || typeof c === 'number' ? String(c) : '';
  } catch {
    return '';
  }
}

function httpErrorText(status: number, detail: string, quota: boolean): string {
  if (quota) return i18nT('在线接口的额度已用完或账户欠费，请充值或换一个 API Key');
  if (status === 401 || status === 403) return i18nT('API Key 不对、已失效，或者这个账号没有开通该模型');
  if (status === 404) return i18nT('接口地址或模型名不对（{p0}）', { p0: detail || status });
  if (status === 413) return i18nT('上传的音频太大，接口拒收');
  if (status === 429) return i18nT('请求太频繁或额度用完了，稍后再试');
  return `HTTP ${status}${detail ? `：${detail}` : ''}`;
}

/** 按状态码 / 错误码判断：值不值得重试、是不是整场都会失败 */
export function classifyHttpFailure(status: number, body: string): { retryable: boolean; fatal: boolean; quota: boolean } {
  const code = errorCode(body);
  const quota = /insufficient.?quota|quota.?exceeded|billing|arrearage/i.test(code);
  if (quota || FATAL_API_CODE_RE.test(code)) return { retryable: false, fatal: true, quota };
  if (status === 401 || status === 403 || status === 404 || status === 405 || status === 501) return { retryable: false, fatal: true, quota: false };
  if (status === 408 || status === 425 || status === 429 || status >= 500) return { retryable: true, fatal: false, quota: false };
  return { retryable: false, fatal: false, quota: false };
}

/** Retry-After：秒数或 HTTP 日期；没有 / 看不懂返回 null */
export function parseRetryAfter(v: string | null | undefined, now = Date.now()): number | null {
  const s = String(v ?? '').trim();
  if (!s) return null;
  if (/^\d+(\.\d+)?$/.test(s)) return Math.round(Number(s) * 1000);
  const t = Date.parse(s);
  return Number.isFinite(t) ? Math.max(0, t - now) : null;
}

/** 接口回的错误说明（OpenAI 风格 {error:{message}} / 百炼 {message} / 纯文本）截短 */
function errorDetail(body: string): string {
  try {
    const j = JSON.parse(body);
    return String(j?.error?.message || j?.message || j?.error || '').slice(0, 160);
  } catch {
    return body.replace(/\s+/g, ' ').trim().slice(0, 160);
  }
}

/** chat-audio 回的 content 可能是字符串，也可能是 [{type:'text',text}] */
function contentText(c: unknown): string {
  if (typeof c === 'string') return c;
  if (Array.isArray(c)) return c.map((x) => (typeof x === 'string' ? x : String((x as any)?.text ?? ''))).join('');
  return '';
}

const defaultSleep = (ms: number, signal?: AbortSignal): Promise<void> => new Promise((resolve) => {
  if (signal?.aborted) { resolve(); return; }
  const t = setTimeout(() => { signal?.removeEventListener('abort', onAbort); resolve(); }, ms);
  const onAbort = () => { clearTimeout(t); resolve(); };
  signal?.addEventListener('abort', onAbort, { once: true });
});

/**
 * 转写一段 16k 单声道 wav。超时 / 断网 / HTTP 错误都回 { ok:false, error, status?, retryable?, fatal? }（不抛）。
 * 限流 / 服务端出错 / 超时 / 断网自动按指数退避（带抖动）重试，最多 maxAttempts 次，服务端给了 Retry-After 就至少等那么久。
 */
export async function cloudTranscribe(cfg: CloudAsrConfig, wav: Buffer, opts: CloudTranscribeOptions = {}): Promise<CloudAsrResult> {
  const base = normalizeBaseUrl(cfg.baseUrl);
  if (!base) return { ok: false, fatal: true, error: i18nT('在线接口地址不对，请填 http:// 或 https:// 开头的地址') };
  if (!cfg.model.trim()) return { ok: false, fatal: true, error: i18nT('请填写在线接口的模型名') };
  if (!cfg.apiKey.trim()) return { ok: false, fatal: true, error: i18nT('请填写在线接口的 API Key') };
  const maxAttempts = Math.max(1, Math.min(6, Math.floor(opts.maxAttempts ?? 3)));
  const baseDelay = Math.max(0, opts.baseDelayMs ?? 1000);
  const maxDelay = Math.max(baseDelay, opts.maxDelayMs ?? 8000);
  const maxRetryAfter = opts.maxRetryAfterMs ?? 60_000;
  const sleep = opts.sleep ?? defaultSleep;
  const random = opts.random ?? Math.random;
  let last: CloudAsrResult = { ok: false, error: i18nT('已取消') };
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    if (opts.signal?.aborted) return { ok: false, error: i18nT('已取消'), attempts: attempt - 1 };
    const { result, retryAfterMs } = await transcribeOnce(cfg, base, wav, opts);
    if (result.ok) return result;
    last = { ...result, attempts: attempt };
    if (!result.retryable || opts.signal?.aborted) break;
    if (retryAfterMs !== null && retryAfterMs > maxRetryAfter) { last.retryAfterMs = retryAfterMs; break; }
    if (attempt === maxAttempts) break;
    const backoff = Math.min(maxDelay, baseDelay * 2 ** (attempt - 1)) * (0.5 + random());
    await sleep(Math.round(Math.max(backoff, retryAfterMs ?? 0)), opts.signal);
  }
  if (opts.signal?.aborted) return { ok: false, error: i18nT('已取消'), attempts: last.attempts };
  return last;
}

async function transcribeOnce(cfg: CloudAsrConfig, base: string, wav: Buffer, opts: CloudTranscribeOptions): Promise<{ result: CloudAsrResult; retryAfterMs: number | null }> {
  const preset = cloudAsrPreset(cfg.provider);
  const fetchImpl = opts.fetchImpl ?? fetch;
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), opts.timeoutMs ?? 60_000);
  const onAbort = () => ctl.abort();
  opts.signal?.addEventListener('abort', onAbort);
  try {
    let res: Response;
    if (preset.protocol === 'chat-audio') {
      res = await fetchImpl(`${base}/chat/completions`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${cfg.apiKey.trim()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: cfg.model.trim(),
          messages: [{ role: 'user', content: [{ type: 'input_audio', input_audio: { data: `data:audio/wav;base64,${wav.toString('base64')}` } }] }],
          stream: false,
          asr_options: { enable_itn: true },
        }),
        signal: ctl.signal,
      });
    } else {
      const form = new FormData();
      form.append('file', new Blob([new Uint8Array(wav)], { type: 'audio/wav' }), 'audio.wav');
      form.append('model', cfg.model.trim());
      res = await fetchImpl(`${base}/audio/transcriptions`, {
        method: 'POST', headers: { Authorization: `Bearer ${cfg.apiKey.trim()}` }, body: form, signal: ctl.signal,
      });
    }
    const body = await res.text();
    if (!res.ok) {
      const c = classifyHttpFailure(res.status, body);
      const retryAfterMs = c.retryable ? parseRetryAfter(res.headers?.get?.('retry-after')) : null;
      return {
        result: { ok: false, status: res.status, retryable: c.retryable, fatal: c.fatal, error: httpErrorText(res.status, errorDetail(body), c.quota) },
        retryAfterMs,
      };
    }
    let j: any;
    try { j = JSON.parse(body); } catch {
      // 200 却不是 JSON：地址多半指到了网页而不是接口，整场都会这样
      return { result: { ok: false, status: res.status, fatal: true, retryable: false, error: i18nT('在线接口返回的不是 JSON，地址可能填错了') }, retryAfterMs: null };
    }
    const text = preset.protocol === 'chat-audio' ? contentText(j?.choices?.[0]?.message?.content) : String(j?.text ?? '');
    return { result: { ok: true, text: text.trim() }, retryAfterMs: null };
  } catch (e) {
    if (opts.signal?.aborted) return { result: { ok: false, error: i18nT('已取消') }, retryAfterMs: null };
    if (ctl.signal.aborted) return { result: { ok: false, retryable: true, error: i18nT('在线接口超时没有响应') }, retryAfterMs: null };
    const host = (() => { try { return new URL(base).host; } catch { return base; } })();
    return { result: { ok: false, retryable: true, error: i18nT('连不上 {p0}：{p1}', { p0: host, p1: userFacingError(e, i18nT('连接失败')) }) }, retryAfterMs: null };
  } finally {
    clearTimeout(timer);
    opts.signal?.removeEventListener('abort', onAbort);
  }
}

/** 测试连接用的 1 秒静音 wav（16k 单声道）：能拿到 200 就说明地址 / Key / 模型都对 */
export function silenceWav(seconds = 1): Buffer {
  const samples = Math.round(16000 * seconds);
  const buf = Buffer.alloc(44 + samples * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + samples * 2, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(16000, 24); buf.writeUInt32LE(32000, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(samples * 2, 40);
  return buf;
}
