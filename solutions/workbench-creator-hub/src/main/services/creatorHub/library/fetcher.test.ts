/**
 * 链接下载 · 可续传下载与封面缓存。fetch 是假的（本机构造的响应），文件写在临时目录，不访问任何网络。
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { coverName, cacheCover, writeCoverSideFile } from './covers';
import { DownloadFailed, extForType, fetchFile, parseContentRange, uniquePath, type SessionFetch } from './fetcher';

let dir = '';
beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'ch-lib-')); });
afterEach(() => { rmSync(dir, { recursive: true, force: true }); });

const bytes = (...n: number[]) => new Uint8Array(n);
const MB = 1024 * 1024;

/** 记下每次请求的头，按顺序回放响应 */
function scripted(responses: Array<() => Response>): SessionFetch & { calls: Array<Record<string, string>> } {
  const calls: Array<Record<string, string>> = [];
  let i = 0;
  const fn = (async (_url: string, init?: Record<string, unknown>) => {
    calls.push({ ...((init?.headers as Record<string, string>) || {}) });
    const r = responses[Math.min(i, responses.length - 1)];
    i += 1;
    return r();
  }) as SessionFetch & { calls: Array<Record<string, string>> };
  fn.calls = calls;
  return fn;
}

describe('小工具', () => {
  it('扩展名、Content-Range、同名改名', () => {
    expect(extForType('video/mp4; codecs=x', 'https://a/b', '.bin')).toBe('.mp4');
    expect(extForType('application/octet-stream', 'https://a/b/c.JPEG?x=1', '.bin')).toBe('.jpg');
    expect(extForType('', 'https://a/b/c.exe', '.mp4')).toBe('.mp4');
    expect(parseContentRange('bytes 100-199/1000')).toEqual({ start: 100, total: 1000 });
    expect(parseContentRange('bytes 0-1/*')).toEqual({ start: 0 });
    expect(parseContentRange('nope')).toBeNull();
    const p = join(dir, 'a.mp4');
    expect(uniquePath(p)).toBe(p);
    writeFileSync(p, 'x');
    writeFileSync(join(dir, 'a (2).mp4.part'), 'x');
    expect(uniquePath(p)).toBe(join(dir, 'a (3).mp4'));
  });
});

describe('fetchFile', () => {
  it('新下载：按内容类型补扩展名，先写 .part 再改名', async () => {
    const f = scripted([() => new Response(bytes(1, 2, 3, 4), { status: 200, headers: { 'content-type': 'video/mp4', 'content-length': '4' } })]);
    const r = await fetchFile(f, { url: 'https://v.example/x', destBase: join(dir, '抖音', '作品-1'), accept: 'video' }, { maxBytes: MB });
    expect(r).toEqual({ path: join(dir, '抖音', '作品-1.mp4'), bytes: 4, total: 4, resumed: false });
    expect([...readFileSync(r.path)]).toEqual([1, 2, 3, 4]);
    expect(existsSync(`${r.path}.part`)).toBe(false);
    expect(f.calls[0].Range).toBeUndefined();
  });

  it('断点续传：带 Range，206 且区间对得上就接在后面', async () => {
    const dest = join(dir, 'v.mp4');
    writeFileSync(`${dest}.part`, Buffer.from([1, 2, 3]));
    const f = scripted([() => new Response(bytes(4, 5, 6), { status: 206, headers: { 'content-type': 'video/mp4', 'content-range': 'bytes 3-5/6' } })]);
    const r = await fetchFile(f, { url: 'https://v.example/x', dest, accept: 'video', expectedTotal: 6 }, { maxBytes: MB });
    expect(f.calls[0].Range).toBe('bytes=3-');
    expect(r).toMatchObject({ path: dest, bytes: 6, total: 6, resumed: true });
    expect([...readFileSync(dest)]).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('服务器不认 Range（回 200）：从头覆盖，不拼接', async () => {
    const dest = join(dir, 'v.mp4');
    writeFileSync(`${dest}.part`, Buffer.from([9, 9, 9]));
    const f = scripted([() => new Response(bytes(1, 2, 3, 4, 5), { status: 200, headers: { 'content-type': 'video/mp4' } })]);
    const r = await fetchFile(f, { url: 'https://v.example/x', dest, accept: 'video' }, { maxBytes: MB });
    expect(r.resumed).toBe(false);
    expect([...readFileSync(dest)]).toEqual([1, 2, 3, 4, 5]);
  });

  it('断点对不上（总长度变了 = 换了文件）：丢掉半截，从头再下一次', async () => {
    const dest = join(dir, 'v.mp4');
    writeFileSync(`${dest}.part`, Buffer.from([9, 9, 9]));
    const f = scripted([
      () => new Response(bytes(7, 7), { status: 206, headers: { 'content-type': 'video/mp4', 'content-range': 'bytes 3-4/5' } }),
      () => new Response(bytes(1, 2, 3, 4, 5), { status: 200, headers: { 'content-type': 'video/mp4', 'content-length': '5' } }),
    ]);
    const r = await fetchFile(f, { url: 'https://v.example/x', dest, accept: 'video', expectedTotal: 6 }, { maxBytes: MB });
    expect(f.calls).toHaveLength(2);
    expect(f.calls[1].Range).toBeUndefined();
    expect([...readFileSync(r.path)]).toEqual([1, 2, 3, 4, 5]);
  });

  it('416（半截已经是整个文件）：直接收尾', async () => {
    const dest = join(dir, 'v.mp4');
    writeFileSync(`${dest}.part`, Buffer.from([1, 2]));
    const f = scripted([() => new Response(null, { status: 416 })]);
    expect(await fetchFile(f, { url: 'https://v.example/x', dest, accept: 'video' }, { maxBytes: MB })).toMatchObject({ bytes: 2, resumed: true });
    expect(existsSync(dest)).toBe(true);
  });

  it('不是视频 / 图片、类型对不上、超上限、非 http：都不保存', async () => {
    const html = scripted([() => new Response('<html>login</html>', { status: 200, headers: { 'content-type': 'text/html' } })]);
    await expect(fetchFile(html, { url: 'https://v.example/x', destBase: join(dir, 'a'), accept: 'video' }, { maxBytes: MB })).rejects.toThrow(/不是视频/);
    const img = scripted([() => new Response(bytes(1), { status: 200, headers: { 'content-type': 'image/jpeg' } })]);
    await expect(fetchFile(img, { url: 'https://v.example/x', destBase: join(dir, 'a'), accept: 'video' }, { maxBytes: MB })).rejects.toThrow(/图片/);
    const big = scripted([() => new Response(bytes(1), { status: 200, headers: { 'content-type': 'video/mp4', 'content-length': String(5 * MB) } })]);
    await expect(fetchFile(big, { url: 'https://v.example/x', destBase: join(dir, 'a'), accept: 'video' }, { maxBytes: MB })).rejects.toThrow(/MB/);
    const denied = scripted([() => new Response('no', { status: 403 })]);
    await expect(fetchFile(denied, { url: 'https://v.example/x', destBase: join(dir, 'a'), accept: 'video' }, { maxBytes: MB })).rejects.toThrow(/403/);
    await expect(fetchFile(denied, { url: 'file:///etc/passwd', destBase: join(dir, 'a'), accept: 'video' }, { maxBytes: MB })).rejects.toBeInstanceOf(DownloadFailed);
    expect(existsSync(join(dir, 'a.mp4'))).toBe(false);
  });

  it('没下完（连接断了）：半截 .part 留着，报错里带断点位置，下次能接着下', async () => {
    const f = scripted([() => new Response(bytes(1, 2, 3, 4), { status: 200, headers: { 'content-type': 'video/mp4', 'content-length': '10' } })]);
    const e = await fetchFile(f, { url: 'https://v.example/x', destBase: join(dir, 'p'), accept: 'video' }, { maxBytes: MB }).catch((x) => x);
    expect(e).toBeInstanceOf(DownloadFailed);
    expect(e).toMatchObject({ dest: join(dir, 'p.mp4'), bytes: 4, total: 10, cancelled: false });
    expect(readFileSync(join(dir, 'p.mp4.part')).length).toBe(4);
    expect(existsSync(join(dir, 'p.mp4'))).toBe(false);
  });

  it('取消：停下、标 cancelled、半截留着', async () => {
    const ctrl = new AbortController();
    const fetchFn: SessionFetch = async (_u, init) => {
      const signal = init?.signal as AbortSignal;
      const body = new ReadableStream<Uint8Array>({
        start(c) {
          c.enqueue(bytes(1, 2));
          signal.addEventListener('abort', () => c.error(new Error('aborted')));
        },
      });
      return new Response(body, { status: 200, headers: { 'content-type': 'video/mp4', 'content-length': '100' } });
    };
    setTimeout(() => ctrl.abort(), 50);
    const e = await fetchFile(fetchFn, { url: 'https://v.example/x', destBase: join(dir, 'c'), accept: 'video' }, { maxBytes: MB, signal: ctrl.signal }).catch((x) => x);
    expect(e).toBeInstanceOf(DownloadFailed);
    expect(e.cancelled).toBe(true);
    expect(readFileSync(join(dir, 'c.mp4.part')).length).toBe(2);
  });
});

describe('封面缓存（Z08）与旁路封面（K13）', () => {
  it('只存图片；同一地址只取一次；不是图片 / 取不到返回空，不抛', async () => {
    let n = 0;
    const ok: SessionFetch = async () => { n += 1; return new Response(bytes(0xff, 0xd8, 0xff), { status: 200, headers: { 'content-type': 'image/jpeg' } }); };
    const covers = join(dir, 'covers');
    const a = await cacheCover(ok, 'https://p.example/c.jpg?sig=1', covers);
    expect(a).toBe(join(covers, coverName('https://p.example/c.jpg?sig=1')));
    expect(await cacheCover(ok, 'https://p.example/c.jpg?sig=1', covers)).toBe(a);
    expect(n).toBe(1);
    const html: SessionFetch = async () => new Response('<html>', { status: 200, headers: { 'content-type': 'text/html' } });
    expect(await cacheCover(html, 'https://p.example/x', covers)).toBe('');
    const boom: SessionFetch = async () => { throw new Error('offline'); };
    expect(await cacheCover(boom, 'https://p.example/y', covers)).toBe('');
    expect(await cacheCover(ok, 'data:image/png;base64,AAA', covers)).toBe('');
  });

  it('非 JPEG 交给转码；转不了就原样存', async () => {
    const png: SessionFetch = async () => new Response(bytes(1, 2, 3), { status: 200, headers: { 'content-type': 'image/webp' } });
    const out = await cacheCover(png, 'https://p.example/w.webp', join(dir, 'c1'), { toJpeg: async () => Buffer.from([9]) });
    expect([...readFileSync(out)]).toEqual([9]);
    const raw = await cacheCover(png, 'https://p.example/w2.webp', join(dir, 'c2'), { toJpeg: async () => null });
    expect([...readFileSync(raw)]).toEqual([1, 2, 3]);
  });

  it('视频旁放 <名>.cover.jpg；已有不覆盖；缓存不在就不写', () => {
    const cover = join(dir, 'c.jpg');
    writeFileSync(cover, 'A');
    const video = join(dir, '作品-1.mp4');
    expect(writeCoverSideFile(video, cover)).toBe(join(dir, '作品-1.cover.jpg'));
    writeFileSync(cover, 'B');
    writeCoverSideFile(video, cover);
    expect(readFileSync(join(dir, '作品-1.cover.jpg'), 'utf8')).toBe('A');
    expect(writeCoverSideFile(video, join(dir, 'missing.jpg'))).toBe('');
  });
});
