import { describe, expect, it } from 'vitest';
import { methodOrder, enoughText, textSegments } from './pipeline';
import { DEFAULT_SETTINGS, MAX_ITEMS, capItems, findReusable, loadIndex, requeueInterrupted, sanitizeSettings, summarize } from './store';
import type { TranscriptItem } from './types';

const SHA = 'a'.repeat(64);

// 假数据
function item(id: string, extra: Partial<TranscriptItem> = {}): TranscriptItem {
  return { id, title: id, createdAt: 1, updatedAt: 1, status: 'done', kind: 'video', source: 'local', mode: 'auto', ...extra };
}

describe('索引读取（宽松修复）', () => {
  it('坏条目跳过、字段类型不对的丢掉、设置补默认', () => {
    const idx = loadIndex({
      items: [
        { id: 'tr-good1', title: 'ok', status: 'done', kind: 'audio', source: 'download', platform: 'douyin', sha256: SHA, raw: { segments: [{ start: 1, end: 2, text: ' 你好 ' }, { text: '' }, null] } },
        { id: '../bad', title: 'x' },
        null,
        { id: 'tr-good1', title: '重复的' },
        { id: 'tr-good2', status: 'weird', platform: 'nope', sha256: 'zz', analyses: [{ template: 'viral', text: '内容', at: 5 }, { template: '', text: 'x' }] },
      ],
      settings: { mode: 'asr', model: 'huge', autoPolish: false },
      presets: [{ id: 'ps-0001', name: '标题', instruction: '写 5 个标题' }, { id: 'x', name: '', instruction: '' }],
    });
    expect(idx.items.map((x) => x.id)).toEqual(['tr-good1', 'tr-good2']);
    expect(idx.items[0].raw).toEqual({ segments: [{ start: 1, end: 2, text: '你好' }], timed: true });
    expect(idx.items[0].platform).toBe('douyin');
    expect(idx.items[1].status).toBe('failed');
    expect(idx.items[1].platform).toBeUndefined();
    expect(idx.items[1].sha256).toBeUndefined();
    expect(idx.items[1].analyses?.map((a) => a.template)).toEqual(['viral']);
    expect(idx.settings).toEqual({ ...DEFAULT_SETTINGS, mode: 'asr', autoPolish: false });
    expect(idx.presets.map((p) => p.id)).toEqual(['ps-0001']);
    expect(loadIndex('garbage').items).toEqual([]);
  });
  it('设置保存只认合法值', () => {
    expect(sanitizeSettings({ model: 'small', language: 'xx', sidecarLocal: 'yes' }, DEFAULT_SETTINGS)).toEqual({ ...DEFAULT_SETTINGS, model: 'small' });
  });
});

describe('上限与摘要', () => {
  it('超出上限先丢最旧的已结束条目，排队的不丢', () => {
    const many = Array.from({ length: MAX_ITEMS + 2 }, (_, i) => item(`tr-${String(i).padStart(4, '0')}`, { updatedAt: i, status: i < 3 ? 'queued' : 'done' }));
    const out = capItems(many);
    expect(out).toHaveLength(MAX_ITEMS);
    expect(out.slice(0, 3).map((x) => x.status)).toEqual(['queued', 'queued', 'queued']);
    expect(out.some((x) => x.id === 'tr-0003')).toBe(false);
  });
  it('摘要不带逐字稿，字数按精校稿算', () => {
    const s = summarize(item('tr-sum1', { polished: '一二 三', raw: { segments: [{ start: 0, end: 1, text: '原话' }], timed: true, reusedFrom: 'tr-x' } }));
    expect(s.chars).toBe(3);
    expect(s.segments).toBe(1);
    expect(s.reused).toBe(true);
    expect((s as any).raw).toBeUndefined();
  });
});

describe('指纹复用（L10）与重启续跑', () => {
  const done = item('tr-old1', { sha256: SHA, method: 'subtitle', updatedAt: 5, raw: { segments: [{ start: 0, end: 1, text: 'x' }], timed: true } });
  it('同一指纹、已完成、有内容才复用；指定方式不同不复用', () => {
    expect(findReusable([done], SHA, { id: 'tr-new1', mode: 'auto' })?.id).toBe('tr-old1');
    expect(findReusable([done], SHA, { id: 'tr-new1', mode: 'asr' })).toBeUndefined();
    expect(findReusable([done], SHA, { id: 'tr-old1', mode: 'auto' })).toBeUndefined();
    expect(findReusable([{ ...done, status: 'failed' }], SHA, { id: 'tr-new1', mode: 'auto' })).toBeUndefined();
    expect(findReusable([done], '', { id: 'tr-new1', mode: 'auto' })).toBeUndefined();
  });
  it('进行中的回到排队', () => {
    const items = [item('tr-run1', { status: 'running', progress: 0.4 }), item('tr-done1')];
    expect(requeueInterrupted(items, 99, '等待继续')).toBe(1);
    expect(items[0]).toMatchObject({ status: 'queued', stage: '等待继续', updatedAt: 99 });
    expect(items[0].progress).toBeUndefined();
  });
});

describe('提取顺序（L01–L03）', () => {
  it('视频：字幕 → 语音 → 画面；音频没有画面；图片只识别；文字直用', () => {
    expect(methodOrder('video', 'auto')).toEqual(['subtitle', 'asr', 'ocr']);
    expect(methodOrder('audio', 'auto')).toEqual(['subtitle', 'asr']);
    expect(methodOrder('audio', 'ocr')).toEqual([]);
    expect(methodOrder('video', 'ocr')).toEqual(['ocr']);
    expect(methodOrder('image', 'asr')).toEqual(['ocr']);
    expect(methodOrder('text', 'auto')).toEqual(['text']);
  });
  it('文字够不够、纯文字分段', () => {
    expect(enoughText([{ start: 0, end: 0, text: '嗯。' }])).toBe(false);
    expect(enoughText([{ start: 0, end: 0, text: '今天聊选题' }])).toBe(true);
    expect(textSegments('第一段\r\n\r\n第二段\n  ')).toEqual([{ start: 0, end: 0, text: '第一段' }, { start: 0, end: 0, text: '第二段' }]);
  });
});
