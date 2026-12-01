/**
 * 「重新下载」不再拿好模型冒险（2026-12-01）：
 *   - 先核对 SHA-256，只重下坏的文件；完好的一个字节都不动、不发请求；
 *   - CDN 不通 / 中途断开时旧文件原样保留，.part 留着下次续传；
 *   - 磁盘空间不够先拦下（code=disk_full），写盘时磁盘满不重试；
 *   - 新文件校验通过才替换，替换失败旧文件还在；
 *   - 核对 / 重下的是运行时真正在用的那份（HF 缓存里那份坏了时不再白下到另一个目录）。
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ fakeFree: null as number | null, activeDir: null as string | null, archiveDir: '', speakerPath: null as string | null, modelsDir: '' }));
vi.mock('fs', async (orig) => {
  const real = await orig<typeof import('fs')>();
  return { ...real, statfsSync: ((p: any, o?: any) => (h.fakeFree !== null ? { bavail: h.fakeFree, bsize: 1 } : real.statfsSync(p, o))) as typeof real.statfsSync };
});
vi.mock('../streamingAsrModel', () => ({
  streamingAsrSpec: (id: string) => (id === 'asr-meeting-sensevoice' ? { id, files: [{ file: 'model.int8.onnx', sha256: SHA_A, bytes: A.length }] } : undefined),
  streamingAsrModelDir: () => h.activeDir,
  streamingArchiveDir: () => h.archiveDir,
}));
vi.mock('../speakerModel', () => ({
  SPEAKER_MODEL: { repoId: 'x/spk', revision: 'r1', file: 'spk.onnx', sha256: SHA_A, bytes: A.length },
  OVERLAP_MODEL: { repoId: 'x/ovl', revision: 'r2', file: 'ovl.onnx', sha256: SHA_A, bytes: A.length },
  pinnedSpeakerModelPath: () => h.speakerPath,
}));
vi.mock('../whisperModels', () => ({ whisperModelsDir: () => h.modelsDir }));

const A = Buffer.from('model-file-A-0123456789-abcdefghij');
const B = Buffer.from('tokens-file-B-xyz');
const SHA_A = createHash('sha256').update(A).digest('hex');
const SHA_B = createHash('sha256').update(B).digest('hex');

import {
  downloadMeetingModelFromCdn, inspectMeetingModelFiles, quarantineCorruptMeetingModelFiles, safeReplaceFile, verifyMeetingModelIntegrity,
} from './setupCheck';

let dir = '';
beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'mm-redl-')); });
afterEach(() => { h.fakeFree = null; h.activeDir = null; h.speakerPath = null; rmSync(dir, { recursive: true, force: true }); });

/** 先给一块数据、下一次读时出错（start 里 enqueue 后立刻 error 会把排队的数据一起丢掉，模拟不了「下到一半断开」） */
const chunkThenError = (chunk: Buffer, err: Error) => {
  let n = 0;
  return new ReadableStream<Uint8Array>({
    pull(c) {
      if (n++ === 0) c.enqueue(new Uint8Array(chunk));
      else c.error(err);
    },
  });
};
const files = () => [{ file: 'a.onnx', sha256: SHA_A, bytes: A.length }, { file: 'b.txt', sha256: SHA_B, bytes: B.length }];
const target = () => ({ destDir: dir, label: 'T', files: files() });
const serve = (map: Record<string, Buffer>, calls: string[]) => (async (url: any, init: any) => {
  const name = String(url).split('/').pop()!;
  const range = init?.headers?.Range as string | undefined;
  calls.push(`${name}${range ? `@${range}` : ''}`);
  const body = map[name]!;
  const start = range ? Number(range.replace(/^bytes=(\d+)-$/, '$1')) : 0;
  return new Response(new Uint8Array(body.subarray(start)), { status: start > 0 ? 206 : 200 });
}) as typeof fetch;

describe('重新下载 = 先核对、只重下坏的', () => {
  it('文件全部完好：不发任何请求、不动文件，提示「校验通过，无需重新下载」', async () => {
    writeFileSync(join(dir, 'a.onnx'), A);
    writeFileSync(join(dir, 'b.txt'), B);
    const before = statSync(join(dir, 'a.onnx')).mtimeMs;
    const calls: string[] = [];
    const lines: string[] = [];
    const r = await downloadMeetingModelFromCdn('x', { force: true, fetchImpl: serve({}, calls), targetOverride: target(), onProgress: p => lines.push(p.line) });
    expect(r).toEqual({ ok: true, destDir: dir });
    expect(calls).toEqual([]);
    expect(statSync(join(dir, 'a.onnx')).mtimeMs).toBe(before);
    expect(lines.some(l => l.includes('无需重新下载'))).toBe(true);
  });

  it('只有一个文件内容坏（大小对）：只重下它，另一个不碰', async () => {
    writeFileSync(join(dir, 'a.onnx'), Buffer.alloc(A.length, 0x58));
    writeFileSync(join(dir, 'b.txt'), B);
    const calls: string[] = [];
    const r = await downloadMeetingModelFromCdn('x', { force: true, fetchImpl: serve({ 'a.onnx': A, 'b.txt': B }, calls), targetOverride: target() });
    expect(r.ok).toBe(true);
    expect(calls).toEqual(['a.onnx']);
    expect(readFileSync(join(dir, 'a.onnx')).equals(A)).toBe(true);
    expect(await verifyMeetingModelIntegrity('x', { targetOverride: target() })).toBe(true);
  });

  it('CDN 被墙 / 断网：重新下载失败时旧文件原样保留（code=failed），不留 .old / .corrupt', async () => {
    const old = Buffer.alloc(A.length, 0x58);
    writeFileSync(join(dir, 'a.onnx'), old);
    writeFileSync(join(dir, 'b.txt'), B);
    const fetchImpl = (async () => { throw new TypeError('fetch failed'); }) as typeof fetch;
    const r = await downloadMeetingModelFromCdn('x', { force: true, fetchImpl, maxRetries: 2, targetOverride: target() });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('failed');
    expect(readFileSync(join(dir, 'a.onnx')).equals(old)).toBe(true);
    expect(readFileSync(join(dir, 'b.txt')).equals(B)).toBe(true);
    expect(readdirSync(dir).sort()).toEqual(['a.onnx', 'b.txt']);
  });

  it('下到一半断开：旧文件不动，.part 留着；下一次重新下载从断点续传', async () => {
    const old = Buffer.alloc(A.length, 0x58);
    writeFileSync(join(dir, 'a.onnx'), old);
    writeFileSync(join(dir, 'b.txt'), B);
    // 第一次：只给前 10 字节就断
    const cut = (async () => new Response(chunkThenError(A.subarray(0, 10), new Error('ECONNRESET')), { status: 200 })) as typeof fetch;
    const r1 = await downloadMeetingModelFromCdn('x', { force: true, fetchImpl: cut, maxRetries: 1, targetOverride: target() });
    expect(r1.ok).toBe(false);
    expect(readFileSync(join(dir, 'a.onnx')).equals(old)).toBe(true);
    expect(statSync(join(dir, 'a.onnx.part')).size).toBe(10);
    const calls: string[] = [];
    const r2 = await downloadMeetingModelFromCdn('x', { force: true, fetchImpl: serve({ 'a.onnx': A }, calls), targetOverride: target() });
    expect(r2.ok).toBe(true);
    expect(calls).toEqual(['a.onnx@bytes=10-']);
    expect(readFileSync(join(dir, 'a.onnx')).equals(A)).toBe(true);
  });

  it('取消：code=cancelled，旧文件保留', async () => {
    writeFileSync(join(dir, 'a.onnx'), Buffer.alloc(A.length, 0x58));
    const ac = new AbortController();
    const fetchImpl = (async () => { ac.abort(); throw new Error('aborted'); }) as typeof fetch;
    const r = await downloadMeetingModelFromCdn('x', { force: true, fetchImpl, signal: ac.signal, targetOverride: target() });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('cancelled');
    expect(existsSync(join(dir, 'a.onnx'))).toBe(true);
  });
});

describe('磁盘空间', () => {
  it('放不下要下的文件：不发请求，code=disk_full，文案说清剩多少、要多少', async () => {
    h.fakeFree = 1024;
    const calls: string[] = [];
    const r = await downloadMeetingModelFromCdn('x', { fetchImpl: serve({ 'a.onnx': A, 'b.txt': B }, calls), targetOverride: target() });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.code).toBe('disk_full');
      expect(r.error).toContain('磁盘空间不足');
    }
    expect(calls).toEqual([]);
  });

  it('写盘时磁盘满（ENOSPC）：不重试，直接 disk_full，.part 保留以便清理后续传', async () => {
    let n = 0;
    const fetchImpl = (async () => {
      n++;
      return new Response(chunkThenError(A.subarray(0, 5), Object.assign(new Error('write ENOSPC'), { code: 'ENOSPC' })), { status: 200 });
    }) as typeof fetch;
    const r = await downloadMeetingModelFromCdn('x', { fetchImpl, maxRetries: 3, targetOverride: { destDir: dir, label: 'T', files: [files()[0]!] } });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('disk_full');
    expect(n).toBe(1);
    expect(existsSync(join(dir, 'a.onnx'))).toBe(false);
    expect(statSync(join(dir, 'a.onnx.part')).size).toBe(5);
  });
});

describe('替换与隔离', () => {
  it('safeReplaceFile：换的时候失败，旧文件挪回原处', () => {
    const to = join(dir, 'm.onnx');
    writeFileSync(to, 'OLD');
    expect(() => safeReplaceFile(join(dir, 'missing.part'), to)).toThrow();
    expect(readFileSync(to, 'utf8')).toBe('OLD');
    expect(readdirSync(dir)).toEqual(['m.onnx']);
    writeFileSync(join(dir, 'new.part'), 'NEW');
    safeReplaceFile(join(dir, 'new.part'), to);
    expect(readFileSync(to, 'utf8')).toBe('NEW');
  });

  it('inspect：完好 / 缺失 / 大小不对 / 内容不对', async () => {
    writeFileSync(join(dir, 'a.onnx'), Buffer.alloc(A.length, 0x58));
    const t = { destDir: dir, label: 'T', files: [...files(), { file: 'c.bin', sha256: SHA_B, bytes: 999 }] };
    writeFileSync(join(dir, 'c.bin'), 'short');
    writeFileSync(join(dir, 'b.txt'), B);
    const r = await inspectMeetingModelFiles('x', { targetOverride: t });
    expect(r!.files.map(f => [f.file, f.status])).toEqual([['a.onnx', 'sha'], ['b.txt', 'ok'], ['c.bin', 'size']]);
    rmSync(join(dir, 'b.txt'));
    expect((await inspectMeetingModelFiles('x', { targetOverride: t }))!.files[1]!.status).toBe('missing');
  });

  it('quarantine：只挪坏文件；restore 原样挪回；discard 删掉坏的；装上新文件后 restore 不覆盖新文件', async () => {
    const bad = Buffer.alloc(A.length, 0x58);
    writeFileSync(join(dir, 'a.onnx'), bad);
    writeFileSync(join(dir, 'b.txt'), B);
    const q = await quarantineCorruptMeetingModelFiles('x', { targetOverride: target() });
    expect(q.moved).toEqual([join(dir, 'a.onnx')]);
    expect(existsSync(join(dir, 'a.onnx'))).toBe(false);
    expect(readFileSync(join(dir, 'b.txt')).equals(B)).toBe(true);
    q.restore();
    expect(readFileSync(join(dir, 'a.onnx')).equals(bad)).toBe(true);
    expect(readdirSync(dir).sort()).toEqual(['a.onnx', 'b.txt']);

    const q2 = await quarantineCorruptMeetingModelFiles('x', { targetOverride: target() });
    writeFileSync(join(dir, 'a.onnx'), A); // 备用通道装上了好文件
    q2.restore();
    expect(readFileSync(join(dir, 'a.onnx')).equals(A)).toBe(true);
    expect(readdirSync(dir).sort()).toEqual(['a.onnx', 'b.txt']);

    writeFileSync(join(dir, 'a.onnx'), bad);
    const q3 = await quarantineCorruptMeetingModelFiles('x', { targetOverride: target() });
    q3.discard();
    expect(readdirSync(dir).sort()).toEqual(['b.txt']);
  });
});

describe('核对 / 重下的是运行时在用的那份', () => {
  it('转写模型：HF 缓存那份（运行时在用）坏了 → 核对发现、重下就地修好它，不去另一个目录白下', async () => {
    const hf = join(dir, 'hf', 'snapshots', 'rev');
    mkdirSync(hf, { recursive: true });
    h.activeDir = hf;
    h.archiveDir = join(dir, 'archive');
    writeFileSync(join(hf, 'model.int8.onnx'), Buffer.alloc(A.length, 0x58));
    expect(await verifyMeetingModelIntegrity('asr-meeting-sensevoice')).toBe(false);
    const calls: string[] = [];
    const r = await downloadMeetingModelFromCdn('asr-meeting-sensevoice', { force: true, fetchImpl: serve({ 'model.int8.onnx': A }, calls) });
    expect(r).toEqual({ ok: true, destDir: hf });
    expect(readFileSync(join(hf, 'model.int8.onnx')).equals(A)).toBe(true);
    expect(existsSync(h.archiveDir)).toBe(false);
    expect(await verifyMeetingModelIntegrity('asr-meeting-sensevoice')).toBe(true);
  });

  it('还没装过：落到默认位置', async () => {
    h.activeDir = null;
    h.archiveDir = join(dir, 'archive');
    const r = await downloadMeetingModelFromCdn('asr-meeting-sensevoice', { fetchImpl: serve({ 'model.int8.onnx': A }, []) });
    expect(r).toEqual({ ok: true, destDir: h.archiveDir });
  });

  it('声纹模型：在用的那份在另一个缓存根目录 → 就地核对与修复，refs/main 写在它自己的仓库目录', async () => {
    const other = join(dir, 'hub', 'models--x--spk', 'snapshots', 'r1');
    mkdirSync(other, { recursive: true });
    writeFileSync(join(other, 'spk.onnx'), Buffer.alloc(A.length, 0x58));
    h.speakerPath = join(other, 'spk.onnx');
    h.modelsDir = join(dir, 'models');
    const r = await downloadMeetingModelFromCdn('speaker-campplus', { force: true, fetchImpl: serve({ 'spk.onnx': A }, []) });
    expect(r).toEqual({ ok: true, destDir: other });
    expect(readFileSync(join(other, 'spk.onnx')).equals(A)).toBe(true);
    expect(readFileSync(join(dir, 'hub', 'models--x--spk', 'refs', 'main'), 'utf8')).toBe('r1');
    expect(existsSync(h.modelsDir)).toBe(false);
  });
});
