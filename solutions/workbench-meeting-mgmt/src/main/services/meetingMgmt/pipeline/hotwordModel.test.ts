import { mkdtempSync, mkdirSync, rmSync, truncateSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { HOTWORD_MODEL_FILES, HOTWORD_MODEL_MB, hotwordModelReadyDir, hotwordModelTargetDir, hotwordsFromGlossary } from './hotwordModel';
import { asrModelArg } from './runtime';

describe('热词增强模型', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'mm-hw-'));
  afterAll(() => rmSync(tmp, { recursive: true, force: true }));

  it('术语表 → 热词：小写（模型词表是小写）、以 率 结尾的加短说法、去重、单字和超过 10 字的不要、最多 200 条', () => {
    expect(hotwordsFromGlossary(['漏扫率', 'D仓', ' 中 班 ', '仓', '超过十个字的一个很长的术语名称', '漏扫'])).toEqual(['漏扫率', '漏扫', 'd仓', '中班']);
    expect(hotwordsFromGlossary(Array.from({ length: 300 }, (_, i) => `术语${i}号`))).toHaveLength(200);
  });

  it('文件齐、大小对才算下好；缺一个或大小不对都不算', () => {
    expect(hotwordModelReadyDir(tmp)).toBeNull();
    const dir = hotwordModelTargetDir(tmp);
    mkdirSync(dir, { recursive: true });
    for (const f of HOTWORD_MODEL_FILES) writeFileSync(join(dir, f.file), Buffer.alloc(f.file.endsWith('.onnx') ? 1 : f.bytes));
    expect(hotwordModelReadyDir(tmp)).toBeNull();
    // onnx 用稀疏文件补到规定大小
    for (const f of HOTWORD_MODEL_FILES) if (f.file.endsWith('.onnx')) { writeFileSync(join(dir, f.file), ''); truncateSync(join(dir, f.file), f.bytes); }
    expect(hotwordModelReadyDir(tmp)).toBe(dir);
    expect(hotwordModelReadyDir(null)).toBeNull();
    expect(HOTWORD_MODEL_MB).toBeGreaterThan(300);
  });

  it('转写参数：中文录音带上热词目录与热词；外语录音不带；没给热词不带', () => {
    const rt = { whisperModel: null, fireRedDir: '/m/fr', senseVoiceDir: '/m/sv' };
    const hot = { dir: '/m/hw', words: ['漏扫率', '漏扫'] };
    const zh = JSON.parse(asrModelArg('firered', rt, 'zh', hot).slice('sherpa:'.length));
    expect(zh).toMatchObject({ kind: 'fire_red_aed', hwDir: '/m/hw', hotwords: ['漏扫率', '漏扫'] });
    expect(JSON.parse(asrModelArg('sensevoice', rt, null, hot).slice('sherpa:'.length))).toMatchObject({ kind: 'sense_voice', hwDir: '/m/hw' });
    expect(asrModelArg('firered', rt, 'en', hot)).not.toContain('hwDir');
    expect(asrModelArg('firered', rt, 'zh')).not.toContain('hwDir');
    expect(asrModelArg('firered', rt, 'zh', { dir: '/m/hw', words: [] })).not.toContain('hwDir');
  });
});
