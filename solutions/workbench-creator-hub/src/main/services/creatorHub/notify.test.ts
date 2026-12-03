import { describe, expect, it, vi } from 'vitest';
import { buildRequest, maskChannel, responseError, sendAll, validateChannel } from './notify';
import type { NotifyChannel } from '../../../shared/creatorHub/types';

const MSG = { event: 'risk' as const, title: '抖音 触发平台验证', body: '已暂停读取' };
const NOW = 1764648000000;

describe('渠道地址校验', () => {
  it('只认各家官方域名 + https；Bark 可自建但要 https；回环地址只在 E2E 放行', () => {
    expect(validateChannel({ kind: 'dingtalk', url: 'https://oapi.dingtalk.com/robot/send?access_token=x' })).toBe('');
    expect(validateChannel({ kind: 'dingtalk', url: 'https://oapi.dingtalk.com.evil.cn/robot/send' })).toBe('not_official');
    expect(validateChannel({ kind: 'wecom', url: 'http://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=1' })).toBe('not_https');
    expect(validateChannel({ kind: 'feishu', url: 'https://open.larksuite.com/open-apis/bot/v2/hook/abc' })).toBe('');
    expect(validateChannel({ kind: 'bark', url: 'https://bark.example.org/KEY' })).toBe('');
    expect(validateChannel({ kind: 'bark', url: 'not a url' })).toBe('bad_url');
    expect(validateChannel({ kind: 'wecom', url: 'http://127.0.0.1:9/hook' })).toBe('not_https');
    expect(validateChannel({ kind: 'wecom', url: 'http://127.0.0.1:9/hook' }, true)).toBe('');
    expect(validateChannel({ kind: 'telegram', token: '123456:' + 'a'.repeat(30), chatId: '-1001234' })).toBe('');
    expect(validateChannel({ kind: 'telegram', token: 'bad', chatId: '-1001234' })).toBe('bad_token');
    expect(validateChannel({ kind: 'telegram', token: '123456:' + 'a'.repeat(30), chatId: 'x' })).toBe('bad_chat');
  });

  it('界面上只看打码后的地址和密钥', () => {
    const m = maskChannel({ id: 'a', kind: 'dingtalk', name: '', enabled: true, url: 'https://oapi.dingtalk.com/robot/send?access_token=SECRET_TOKEN', secret: 'SECabc' });
    expect(JSON.stringify(m)).not.toContain('SECRET_TOKEN');
    expect(JSON.stringify(m)).not.toContain('SECabc');
    const t = maskChannel({ id: 'b', kind: 'telegram', name: '', enabled: true, token: '123456:ABCDEFGHIJKLMNOPQRSTUVWX', chatId: '1' });
    expect(t.token).not.toContain('GHIJKLMN');
  });
});

describe('各家机器人请求（签名用独立实现算出的向量核对）', () => {
  it('钉钉加签：HMAC-SHA256(secret, ts\\nsecret) → base64 → URL 编码', () => {
    const r = buildRequest({ id: 'd', kind: 'dingtalk', name: '', enabled: true, url: 'https://oapi.dingtalk.com/robot/send?access_token=x', secret: 'SECdemo123' }, MSG, NOW)!;
    expect(r.url).toBe(`https://oapi.dingtalk.com/robot/send?access_token=x&timestamp=${NOW}&sign=Uh4NkTBWWDqq0AfaLHDv3b1%2BuL074Nsd4vPDQwWhRQI%3D`);
    expect(JSON.parse(r.init.body!)).toMatchObject({ msgtype: 'markdown', markdown: { title: MSG.title } });
  });
  it('飞书加签：HMAC-SHA256(key=ts\\nsecret, 空串)，时间戳用秒', () => {
    const r = buildRequest({ id: 'f', kind: 'feishu', name: '', enabled: true, url: 'https://open.feishu.cn/open-apis/bot/v2/hook/abc', secret: 'SECdemo123' }, MSG, NOW)!;
    expect(JSON.parse(r.init.body!)).toMatchObject({ timestamp: '1764648000', sign: 'O+kZolUwk4Uqlaqh3XXg5Ldh4Lpwfs6Fs/2Bt2KvgwY=', msg_type: 'text' });
  });
  it('企业微信 / Bark / Telegram', () => {
    expect(JSON.parse(buildRequest({ id: 'w', kind: 'wecom', name: '', enabled: true, url: 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=k' }, MSG, NOW)!.init.body!).msgtype).toBe('markdown');
    expect(buildRequest({ id: 'b', kind: 'bark', name: '', enabled: true, url: 'https://api.day.app/KEY/' }, MSG, NOW)!.url).toBe('https://api.day.app/KEY');
    const tg = buildRequest({ id: 't', kind: 'telegram', name: '', enabled: true, token: '1:abc', chatId: '-100' }, MSG, NOW)!;
    expect(tg.url).toBe('https://api.telegram.org/bot1:abc/sendMessage');
    expect(JSON.parse(tg.init.body!).chat_id).toBe('-100');
  });
  it('HTTP 200 但机器人说失败也算失败', () => {
    expect(responseError('dingtalk', 200, '{"errcode":310000,"errmsg":"sign not match"}')).toBe('sign not match');
    expect(responseError('feishu', 200, '{"code":19021,"msg":"sign match fail"}')).toBe('sign match fail');
    expect(responseError('telegram', 200, '{"ok":false,"description":"chat not found"}')).toBe('chat not found');
    expect(responseError('wecom', 200, '{"errcode":0,"errmsg":"ok"}')).toBe('');
    expect(responseError('bark', 500, '')).toBe('HTTP 500');
  });
});

describe('sendAll', () => {
  it('逐个渠道发，某个失败不影响其它，不抛；关掉的渠道不发', async () => {
    const desktop = vi.fn();
    const fetch = vi.fn(async (url: string) => {
      if (url.includes('qyapi')) throw new Error('ECONNREFUSED');
      return { ok: true, status: 200, text: async () => '{"errcode":0}' };
    });
    const chans: NotifyChannel[] = [
      { id: 'desktop', kind: 'desktop', name: '', enabled: true },
      { id: 'w', kind: 'wecom', name: '', enabled: true, url: 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=k' },
      { id: 'd', kind: 'dingtalk', name: '', enabled: true, url: 'https://oapi.dingtalk.com/robot/send?access_token=x' },
      { id: 'off', kind: 'dingtalk', name: '', enabled: false, url: 'https://oapi.dingtalk.com/robot/send?access_token=y' },
      { id: 'bad', kind: 'feishu', name: '', enabled: true, url: 'https://evil.example/hook' },
    ];
    const r = await sendAll(chans, MSG, { fetch, desktop, now: () => NOW });
    expect(desktop).toHaveBeenCalledWith(MSG.title, MSG.body);
    expect(r.results).toEqual([
      { channel: 'desktop', ok: true },
      { channel: 'w', ok: false, error: 'ECONNREFUSED' },
      { channel: 'd', ok: true },
      { channel: 'bad', ok: false, error: 'not_official' },
    ]);
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});
