import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { canSrt, exportContent, safeName, sidecarSubtitleCandidates, sidecarTargets, toMarkdown, toTxt, xlsxRows } from './exporters';
import type { TranscriptItem } from './types';

// 假数据
function item(extra: Partial<TranscriptItem> = {}): TranscriptItem {
  return {
    id: 'tr-test01',
    title: '测试作品',
    createdAt: 1_700_000_000_000,
    updatedAt: 1_700_000_000_000,
    status: 'done',
    kind: 'video',
    source: 'local',
    mode: 'auto',
    method: 'asr',
    mediaPath: '/fake/dir/clip.mp4',
    raw: { segments: [{ start: 0, end: 1.5, text: '第一句' }, { start: 1.5, end: 3, text: '第二句' }], timed: true, model: 'small', durationSec: 3 },
    ...extra,
  };
}

describe('导出内容', () => {
  it('TXT 优先精校稿，没有就用逐字稿', () => {
    expect(toTxt(item({ polished: '精校过的。' }))).toBe('精校过的。\n');
    expect(toTxt(item())).toContain('第一句');
  });
  it('SRT 只给有时间的', () => {
    expect(canSrt(item())).toBe(true);
    expect(exportContent(item(), 'srt')).toContain('00:00:01,500 --> 00:00:03,000\n第二句');
    expect(canSrt(item({ kind: 'image', raw: { segments: [{ start: 0, end: 0, text: '图上的字' }], timed: false } }))).toBe(false);
  });
  it('Markdown 带信息、逐字稿时间与拆解', () => {
    const md = toMarkdown(item({ polished: '精校稿', analyses: [{ id: 'an-1', template: 'viral', name: '爆款结构拆解', text: '### 钩子', at: 1, warnings: ['1 处引用对不上'] }] }));
    expect(md).toMatch(/^# 测试作品/);
    expect(md).toContain('- [0:01] 第二句');
    expect(md).toContain('## 爆款结构拆解');
    expect(md).toContain('> 1 处引用对不上');
  });
  it('JSON 不带临时字段', () => {
    const j = JSON.parse(exportContent(item({ force: true, progress: 0.5, cancelled: true }), 'json'));
    expect(j.force).toBeUndefined();
    expect(j.progress).toBeUndefined();
    expect(j.raw.segments).toHaveLength(2);
  });
  it('文件名去掉非法字符', () => {
    expect(safeName('a/b:c*?"<>|d')).toBe('a b c d');
    expect(safeName('   ')).toBe('transcript');
  });
});

describe('Excel 总表', () => {
  it('表头 + 每条一行，公式开头的单元格被转义', () => {
    const rows = xlsxRows([item({ title: '=HYPERLINK("http://x")', polished: '+1 好' })]);
    expect(rows).toHaveLength(2);
    expect(rows[1][0]).toBe('\'=HYPERLINK("http://x")');
    expect(rows[1][6]).toBe('\'+1 好');
    expect(rows[1][4]).toBe(3);
  });
});

describe('旁路文件位置（L13）', () => {
  const media = '/fake/dir/clip.mp4';
  it('没有同名文件：clip.transcript.md + clip.srt', () => {
    expect(sidecarTargets(media, () => false, new Set())).toEqual({ md: join('/fake/dir', 'clip.transcript.md'), srt: join('/fake/dir', 'clip.srt') });
  });
  it('你自己的 clip.srt 不覆盖，改写 clip.transcript.srt；我们写过的照常更新', () => {
    const mine = join('/fake/dir', 'clip.srt');
    expect(sidecarTargets(media, (p) => p === mine, new Set()).srt).toBe(join('/fake/dir', 'clip.transcript.srt'));
    expect(sidecarTargets(media, (p) => p === mine, new Set([mine])).srt).toBe(mine);
  });
  it('候选全被你的文件占了：不写', () => {
    const t = sidecarTargets(media, () => true, new Set(), 'ab12');
    expect(t).toEqual({ md: '', srt: '' });
  });
  it('同名字幕候选：中文优先、跳过我们写的', () => {
    const entries = ['clip.en.srt', 'clip.srt', 'clip.zh.vtt', 'clip.transcript.srt', 'other.srt', 'clip.mp4'];
    const ours = new Set([join('/fake/dir', 'clip.srt')]);
    expect(sidecarSubtitleCandidates(media, entries, ours)).toEqual([join('/fake/dir', 'clip.zh.vtt'), join('/fake/dir', 'clip.en.srt')]);
  });
});
