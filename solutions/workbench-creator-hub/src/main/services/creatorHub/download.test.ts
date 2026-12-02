import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { downloadMedia, type FetchFn } from './download';

let dir = '';
beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'ch-dl-')); });
afterEach(() => { rmSync(dir, { recursive: true, force: true }); });

const respond = (body: BodyInit | null, init: ResponseInit): FetchFn => async () => new Response(body, init);

describe('downloadMedia', () => {
  it('视频按内容类型补扩展名，先写 .part 再改名；同名不覆盖', async () => {
    const f = respond(new Uint8Array([1, 2, 3, 4]), { status: 200, headers: { 'content-type': 'video/mp4' } });
    const a = await downloadMedia(f, { url: 'https://v.example.com/x?sig=1', destBase: join(dir, '抖音', '露营-abc'), referer: '' });
    expect(a).toEqual({ path: join(dir, '抖音', '露营-abc.mp4'), bytes: 4 });
    expect([...readFileSync(a.path)]).toEqual([1, 2, 3, 4]);
    const b = await downloadMedia(f, { url: 'https://v.example.com/x', destBase: join(dir, '抖音', '露营-abc'), referer: '' });
    expect(b.path).toBe(join(dir, '抖音', '露营-abc (2).mp4'));
    expect(readdirSync(join(dir, '抖音')).some((n) => n.endsWith('.part'))).toBe(false);
  });

  it('不是视频 / 图片（登录页、接口 JSON）不保存', async () => {
    const f = respond('<html>login</html>', { status: 200, headers: { 'content-type': 'text/html' } });
    await expect(downloadMedia(f, { url: 'https://v.example.com/x', destBase: join(dir, 'a'), referer: '' })).rejects.toThrow(/不是视频/);
    expect(readdirSync(dir)).toEqual([]);
  });

  it('非 2xx、非 http 地址、超过上限都拒绝，且不留半截文件', async () => {
    await expect(downloadMedia(respond('x', { status: 403 }), { url: 'https://v.example.com/x', destBase: join(dir, 'a'), referer: '' })).rejects.toThrow(/403/);
    await expect(downloadMedia(respond('x', { status: 200 }), { url: 'blob:https://x/1', destBase: join(dir, 'a'), referer: '' })).rejects.toThrow();
    const big = respond(new Uint8Array(64), { status: 200, headers: { 'content-type': 'video/mp4' } });
    await expect(downloadMedia(big, { url: 'https://v.example.com/x', destBase: join(dir, 'big'), referer: '' }, { maxBytes: 16 })).rejects.toThrow();
    expect(existsSync(join(dir, 'big.mp4'))).toBe(false);
    expect(existsSync(join(dir, 'big.mp4.part'))).toBe(false);
  });
});
