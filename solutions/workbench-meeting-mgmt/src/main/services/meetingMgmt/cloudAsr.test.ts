/**
 * 在线语音识别接口：两种协议的请求格式（OpenAI 兼容 transcriptions / 百炼 chat-audio）、地址规范化、错误转中文。
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { setLocale } from '@totalclaw/i18n';
import { classifyHttpFailure, cloudTranscribe, normalizeBaseUrl, parseRetryAfter, silenceWav } from './cloudAsr';

const wav = silenceWav(0.5);
const okJson = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });

describe('cloudTranscribe', () => {
  it('硅基流动 / OpenAI：multipart 传 file + model 到 /audio/transcriptions，取 text', async () => {
    const fetchImpl = vi.fn(async (_u: any, _i: any) => okJson({ text: ' 今天开个短会 ' }));
    const r = await cloudTranscribe({ provider: 'siliconflow', baseUrl: 'https://api.siliconflow.cn/v1/', model: 'TeleAI/TeleSpeechASR', apiKey: 'sk-1' }, wav, { fetchImpl: fetchImpl as any });
    expect(r).toEqual({ ok: true, text: '今天开个短会' });
    const [url, init] = fetchImpl.mock.calls[0]!;
    expect(url).toBe('https://api.siliconflow.cn/v1/audio/transcriptions');
    expect(init.headers).toEqual({ Authorization: 'Bearer sk-1' });
    const form = init.body as FormData;
    expect(form.get('model')).toBe('TeleAI/TeleSpeechASR');
    const file = form.get('file') as File;
    expect(file.type).toBe('audio/wav');
    expect(file.size).toBe(wav.length);
  });

  it('百炼 Qwen3-ASR-Flash：JSON 发到 /chat/completions，音频是 wav data URI，文字在 choices[0].message.content', async () => {
    const fetchImpl = vi.fn(async (_u: any, _i: any) => okJson({ choices: [{ message: { role: 'assistant', content: '侬好，阿拉开会' } }] }));
    const r = await cloudTranscribe({ provider: 'dashscope', baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen3-asr-flash', apiKey: 'sk-2' }, wav, { fetchImpl: fetchImpl as any });
    expect(r).toEqual({ ok: true, text: '侬好，阿拉开会' });
    const [url, init] = fetchImpl.mock.calls[0]!;
    expect(url).toBe('https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions');
    const body = JSON.parse(init.body);
    expect(body.model).toBe('qwen3-asr-flash');
    expect(body.messages[0].content[0].input_audio.data).toBe(`data:audio/wav;base64,${wav.toString('base64')}`);
    expect(body.stream).toBe(false);
  });

  it('错误转中文：401 Key 不对、404 地址或模型不对、429 太频繁、断网连不上、返回不是 JSON', async () => {
    const cfg = { provider: 'openai' as const, baseUrl: 'https://api.openai.com/v1', model: 'whisper-1', apiKey: 'k' };
    const resp = (status: number, body = '{"error":{"message":"bad"}}') => vi.fn(async () => new Response(body, { status }));
    // 2026-12-01 起 429 / 5xx / 断网会自动退避重试：这里把等待换成立即返回，断言不变
    const sleep = async () => {};
    expect((await cloudTranscribe(cfg, wav, { fetchImpl: resp(401) as any, sleep })).error).toContain('API Key 不对');
    expect((await cloudTranscribe(cfg, wav, { fetchImpl: resp(404) as any, sleep })).error).toContain('接口地址或模型名不对');
    expect((await cloudTranscribe(cfg, wav, { fetchImpl: resp(429) as any, sleep })).error).toContain('太频繁');
    expect((await cloudTranscribe(cfg, wav, { fetchImpl: resp(500, 'oops') as any, sleep })).error).toBe('HTTP 500：oops');
    expect((await cloudTranscribe(cfg, wav, { fetchImpl: vi.fn(async () => { throw new Error('ENOTFOUND'); }) as any, sleep })).error).toContain('连不上 api.openai.com');
    expect((await cloudTranscribe(cfg, wav, { fetchImpl: vi.fn(async () => new Response('<html>', { status: 200 })) as any, sleep })).error).toContain('不是 JSON');
    expect((await cloudTranscribe({ ...cfg, apiKey: '' }, wav)).error).toContain('API Key');
  });

  it('地址规范化：去掉结尾斜杠和误贴的接口路径；不是 http(s) 或含空白/查询串不认；已取消 signal 不发请求', async () => {
    expect(normalizeBaseUrl('https://api.siliconflow.cn/v1/audio/transcriptions')).toBe('https://api.siliconflow.cn/v1');
    expect(normalizeBaseUrl(' https://x.cn/compatible-mode/v1/chat/completions/ ')).toBe('https://x.cn/compatible-mode/v1');
    expect(normalizeBaseUrl('ftp://x')).toBeNull();
    expect(normalizeBaseUrl('https://api.openai.com/v1?x=1')).toBeNull();
    expect(normalizeBaseUrl('https://api.openai.com/v1 extra')).toBeNull();
    expect(normalizeBaseUrl('')).toBeNull();

    const ac = new AbortController();
    ac.abort();
    const fetchImpl = vi.fn();
    const r = await cloudTranscribe({ provider: 'openai', baseUrl: 'https://api.openai.com/v1', model: 'whisper-1', apiKey: 'k' }, wav, { fetchImpl: fetchImpl as any, signal: ac.signal });
    expect(r.ok).toBe(false);
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});


describe('cloudTranscribe：可重试 / 致命 / 退避（2026-12-01）', () => {
  const cfg = { provider: 'openai' as const, baseUrl: 'https://api.openai.com/v1', model: 'whisper-1', apiKey: 'k' };
  afterEach(() => { setLocale('zh-CN' as any); });
  const seq = (...rs: Array<() => Response | Promise<Response>>) => {
    let k = 0;
    return vi.fn(async () => { const f = rs[Math.min(k, rs.length - 1)]!; k++; return f(); });
  };
  const r = (status: number, body = '{"error":{"message":"x"}}', headers?: Record<string, string>) => () => new Response(body, { status, headers });

  it('按状态码 / 机器错误码分类：Key / 权限 / 模型 / 额度 = 致命；限流 / 5xx = 可重试；413 / 400 = 都不是', () => {
    expect(classifyHttpFailure(401, '')).toMatchObject({ fatal: true, retryable: false });
    expect(classifyHttpFailure(403, '')).toMatchObject({ fatal: true, retryable: false });
    expect(classifyHttpFailure(404, '')).toMatchObject({ fatal: true, retryable: false });
    expect(classifyHttpFailure(400, '{"error":{"code":"model_not_found","message":"..."}}')).toMatchObject({ fatal: true });
    expect(classifyHttpFailure(400, '{"code":"InvalidApiKey","message":"..."}')).toMatchObject({ fatal: true });
    expect(classifyHttpFailure(429, '{"error":{"code":"insufficient_quota"}}')).toMatchObject({ fatal: true, retryable: false, quota: true });
    expect(classifyHttpFailure(400, '{"code":"Arrearage"}')).toMatchObject({ fatal: true, quota: true });
    expect(classifyHttpFailure(429, '{"error":{"code":"rate_limit_exceeded"}}')).toMatchObject({ fatal: false, retryable: true });
    expect(classifyHttpFailure(429, '{"code":"Throttling.RateQuota"}')).toMatchObject({ fatal: false, retryable: true });
    for (const st of [408, 500, 502, 503, 504, 529]) expect(classifyHttpFailure(st, '')).toMatchObject({ fatal: false, retryable: true });
    expect(classifyHttpFailure(413, '')).toMatchObject({ fatal: false, retryable: false });
    expect(classifyHttpFailure(400, '{"error":{"message":"audio too short"}}')).toMatchObject({ fatal: false, retryable: false });
  });

  it('503、503、200：退避重试后成功；等待按指数增长并带抖动', async () => {
    const waits: number[] = [];
    const fetchImpl = seq(r(503), r(503), () => new Response('{"text":"好"}', { status: 200 }));
    const out = await cloudTranscribe(cfg, wav, { fetchImpl: fetchImpl as any, sleep: async (ms) => { waits.push(ms); }, random: () => 0.5 });
    expect(out).toEqual({ ok: true, text: '好' });
    expect(fetchImpl).toHaveBeenCalledTimes(3);
    expect(waits).toEqual([1000, 2000]);
    const jitter: number[] = [];
    await cloudTranscribe(cfg, wav, { fetchImpl: seq(r(503)) as any, sleep: async (ms) => { jitter.push(ms); }, random: () => 0 });
    expect(jitter).toEqual([500, 1000]);
  });

  it('一直失败：最多 3 次，结果带 status / retryable / attempts', async () => {
    const fetchImpl = seq(r(500, 'oops'));
    const out = await cloudTranscribe(cfg, wav, { fetchImpl: fetchImpl as any, sleep: async () => {} });
    expect(fetchImpl).toHaveBeenCalledTimes(3);
    expect(out).toMatchObject({ ok: false, status: 500, retryable: true, fatal: false, attempts: 3, error: 'HTTP 500：oops' });
  });

  it('致命错误只请求一次：401、额度用完的 429、返回网页', async () => {
    for (const [resp, status] of [[r(401), 401], [r(429, '{"error":{"code":"insufficient_quota","message":"q"}}'), 429], [r(200, '<html>'), 200]] as const) {
      const fetchImpl = seq(resp);
      const out = await cloudTranscribe(cfg, wav, { fetchImpl: fetchImpl as any, sleep: async () => {} });
      expect(fetchImpl).toHaveBeenCalledTimes(1);
      expect(out).toMatchObject({ ok: false, fatal: true, retryable: false, status });
    }
    const quota = await cloudTranscribe(cfg, wav, { fetchImpl: seq(r(429, '{"error":{"code":"insufficient_quota"}}')) as any });
    expect(quota.error).toContain('额度已用完');
  });

  it('配置不全：致命，不发请求', async () => {
    const fetchImpl = vi.fn();
    for (const c of [{ ...cfg, baseUrl: 'ftp://x' }, { ...cfg, model: ' ' }, { ...cfg, apiKey: '' }]) {
      expect(await cloudTranscribe(c, wav, { fetchImpl: fetchImpl as any })).toMatchObject({ ok: false, fatal: true });
    }
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('断网 / 超时：可重试，不致命', async () => {
    const net = await cloudTranscribe(cfg, wav, { fetchImpl: vi.fn(async () => { throw new TypeError('fetch failed'); }) as any, sleep: async () => {} });
    expect(net).toMatchObject({ ok: false, retryable: true, attempts: 3 });
    expect(net.fatal).toBeFalsy();
    const slow = vi.fn((_u: any, init: any) => new Promise<Response>((_res, rej) => { init.signal.addEventListener('abort', () => rej(new Error('aborted'))); }));
    const to = await cloudTranscribe(cfg, wav, { fetchImpl: slow as any, timeoutMs: 20, maxAttempts: 2, sleep: async () => {} });
    expect(slow).toHaveBeenCalledTimes(2);
    expect(to).toMatchObject({ ok: false, retryable: true, attempts: 2 });
    expect(to.error).toContain('超时');
  });

  it('Retry-After：至少等那么久；超过 60 秒不等，原样告诉调用方', async () => {
    const waits: number[] = [];
    const ok = await cloudTranscribe(cfg, wav, {
      fetchImpl: seq(r(429, '{}', { 'Retry-After': '5' }), () => new Response('{"text":"a"}', { status: 200 })) as any,
      sleep: async (ms) => { waits.push(ms); }, random: () => 0.5,
    });
    expect(ok.ok).toBe(true);
    expect(waits).toEqual([5000]);
    const fetchImpl = seq(r(503, '{}', { 'Retry-After': '120' }));
    const long = await cloudTranscribe(cfg, wav, { fetchImpl: fetchImpl as any, sleep: async () => { throw new Error('should not wait'); } });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(long).toMatchObject({ ok: false, retryable: true, retryAfterMs: 120_000, attempts: 1 });
    expect(parseRetryAfter('2.5')).toBe(2500);
    expect(parseRetryAfter(new Date(Date.UTC(2030, 0, 1, 0, 0, 10)).toUTCString(), Date.UTC(2030, 0, 1, 0, 0, 0))).toBe(10_000);
    expect(parseRetryAfter('soon')).toBeNull();
    expect(parseRetryAfter(null)).toBeNull();
  });

  it('退避等待中取消：立刻返回已取消，不再请求', async () => {
    const ac = new AbortController();
    const fetchImpl = seq(r(503));
    const p = cloudTranscribe(cfg, wav, { fetchImpl: fetchImpl as any, signal: ac.signal, baseDelayMs: 60_000 });
    setTimeout(() => ac.abort(), 20);
    const t0 = Date.now();
    const out = await p;
    expect(Date.now() - t0).toBeLessThan(5000);
    expect(out.ok).toBe(false);
    expect(out.error).toContain('取消');
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('maxAttempts=1（测试连接）：不重试', async () => {
    const fetchImpl = seq(r(503));
    await cloudTranscribe(cfg, wav, { fetchImpl: fetchImpl as any, maxAttempts: 1 });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('英文界面下分类结果不变（不靠中文文案判断）', async () => {
    setLocale('en-US' as any);
    const out = await cloudTranscribe(cfg, wav, { fetchImpl: seq(r(429)) as any, sleep: async () => {} });
    expect(out).toMatchObject({ ok: false, status: 429, retryable: true, attempts: 3 });
    const fatal = await cloudTranscribe(cfg, wav, { fetchImpl: seq(r(403)) as any });
    expect(fatal).toMatchObject({ fatal: true, attempts: 1 });
  });
});
