/**
 * 企微智能机器人的真连接（2.2.0）：用运行时自带的 WebSocket，不依赖 ws 包（方案包里用不到 ws）。
 * 起一个本机假企微长连接服务，走一遍 鉴权 → 收消息 → 回复。
 */
import { afterEach, describe, expect, it } from 'vitest';
import { WebSocketServer } from 'ws';
import type { AddressInfo } from 'node:net';
import { WecomAiBot, defaultSocket, type AiBotInbound } from './wecomAiBot';

let server: WebSocketServer | null = null;
afterEach(async () => {
  await new Promise<void>((r) => (server ? server.close(() => r()) : r()));
  server = null;
});

function startFakeWecom(): Promise<{ url: string; frames: any[] }> {
  const frames: any[] = [];
  server = new WebSocketServer({ port: 0, host: '127.0.0.1' });
  server.on('connection', (sock) => {
    sock.on('message', (raw) => {
      const f = JSON.parse(String(raw));
      frames.push(f);
      if (f.cmd === 'aibot_subscribe') {
        sock.send(JSON.stringify({ headers: { req_id: f.headers.req_id }, errcode: f.body.secret === 'good' ? 0 : 40001, errmsg: 'ok' }));
        if (f.body.secret === 'good') {
          sock.send(JSON.stringify({ cmd: 'aibot_msg_callback', headers: { req_id: 'in_1' }, body: { chattype: 'single', from: { userid: 'zhangsan' }, msgtype: 'text', text: { content: '我的任务' } } }));
        }
      } else if (f.cmd === 'aibot_respond_msg') {
        sock.send(JSON.stringify({ headers: { req_id: f.headers.req_id }, errcode: 0 }));
      }
    });
  });
  return new Promise((resolve) => server!.on('listening', () => {
    resolve({ url: `ws://127.0.0.1:${(server!.address() as AddressInfo).port}`, frames });
  }));
}

describe('defaultSocket', () => {
  it('没有 WebSocket 的环境给出可读的错误', () => {
    expect(() => defaultSocket('ws://x', null)).toThrow('当前运行环境不支持长连接');
  });

  it('自带 WebSocket：鉴权成功 → 收到单聊消息 → 回复成功', async () => {
    const { url, frames } = await startFakeWecom();
    const inbound: AiBotInbound[] = [];
    const states: string[] = [];
    let bot: WecomAiBot;
    const got = new Promise<AiBotInbound>((resolve) => {
      bot = new WecomAiBot({
        botId: 'b1', secret: 'good',
        createSocket: () => defaultSocket(url),
        onState: (s) => states.push(s),
        onInbound: (m) => { inbound.push(m); resolve(m); },
      });
      bot.start();
    });
    const m = await got;
    expect(m).toMatchObject({ kind: 'message', chatType: 'single', chatId: 'zhangsan', userId: 'zhangsan', text: '我的任务', reqId: 'in_1' });
    expect(states).toContain('online');
    const r = await bot!.reply(m.reqId, '你有 2 项任务');
    expect(r).toEqual({ ok: true });
    expect(frames.find((f) => f.cmd === 'aibot_respond_msg')?.body.markdown.content).toBe('你有 2 项任务');
    bot!.stop();
  });

  it('Secret 不对：报鉴权失败，不当成在线', async () => {
    const { url } = await startFakeWecom();
    const errors: string[] = [];
    const bot = new WecomAiBot({ botId: 'b1', secret: 'bad', createSocket: () => defaultSocket(url), onState: (s, e) => { if (e) errors.push(`${s}:${e}`); } });
    bot.start();
    await expect.poll(() => errors.length, { timeout: 5000 }).toBeGreaterThan(0);
    expect(errors[0]).toContain('鉴权失败');
    expect(bot.state).not.toBe('online');
    bot.stop();
  });
});
