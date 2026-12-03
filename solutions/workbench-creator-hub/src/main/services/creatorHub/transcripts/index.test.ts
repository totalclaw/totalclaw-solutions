/**
 * 文案提取功能区（register）的行为测试：只用假数据与假模型，不碰 ffmpeg / 本机模型 / 真实平台。
 * 走纯文字素材（粘贴 / 汇总库文字条目），验证排队→完成、来源限制、模板核对、导出、删除。
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { LibraryItem } from '../../../../shared/creatorHub/types';
import type { ActionRegistrar, AreaEnv, HubCore } from '../core';
import { register } from './index';
import type { TranscriptItem, TranscriptSummary } from './types';

let dir = '';
let files: Record<string, unknown> = {};
let actions: Record<string, (p: any) => unknown> = {};
let provided: Record<string, (...a: any[]) => any> = {};
let boots: Record<string, () => unknown> = {};
let llmJsonReply: unknown = {};
const audits: string[] = [];

// 假的汇总库（虚构条目）
const LIB: LibraryItem[] = [
  { id: 'own:w1', source: 'own', platform: 'douyin', title: '早起的一个小办法：闹钟放客厅。第一周提前了40分钟。', kind: 'text', at: 1 },
  { id: 'collect:x1', source: 'collect', platform: 'douyin', title: '别人的作品', kind: 'text', at: 2 },
];

/** 挂一次功能区（files 不动 = 模拟重启后读同一份索引） */
function mount(): void {
  actions = {};
  provided = { 'library.get': (id: string) => LIB.find((x) => x.id === id), 'library.items': () => LIB };
  boots = {};
  const core = {
    io: {
      read: (rel: string, fallback: unknown) => (rel in files ? JSON.parse(JSON.stringify(files[rel])) : fallback),
      write: (rel: string, v: unknown) => { files[rel] = JSON.parse(JSON.stringify(v)); },
    },
    now: () => Date.now(),
    platforms: () => [],
    audit: (kind: string) => { audits.push(kind); },
    llmText: async () => '',
    llmJson: async () => llmJsonReply,
    account: () => undefined,
    downloadDir: () => join(dir, 'downloads'),
  } as unknown as HubCore;
  const h: ActionRegistrar = (name, fn) => { actions[name] = fn; };
  const env = {
    pickFiles: async () => [],
    savePath: async (_t: string, name: string) => join(dir, name),
    emit: () => undefined,
    bootPart: (k: string, fn: () => unknown) => { boots[k] = fn; },
    provide: (k: string, fn: (...a: any[]) => any) => { provided[k] = fn; },
    use: (k: string) => provided[k],
    dataPath: (rel: string) => join(dir, 'data', rel),
    isE2E: false,
  } as unknown as AreaEnv;
  register(core, h, env);
}

async function call<T = any>(name: string, p: unknown = {}): Promise<T> {
  return (await actions[name](p)) as T;
}

async function waitIdle(): Promise<TranscriptSummary[]> {
  for (let i = 0; i < 100; i += 1) {
    const active = await call<TranscriptSummary[]>('tr.status');
    if (!active.length) return (await call<{ items: TranscriptSummary[] }>('tr.list')).items;
    await new Promise((r) => setTimeout(r, 10));
  }
  throw new Error('timeout');
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'tr-test-'));
  files = {};
  llmJsonReply = {};
  mount();
});
afterEach(() => { rmSync(dir, { recursive: true, force: true }); });

describe('排队 → 完成（文字素材）', () => {
  it('粘贴文字：按段落成逐字稿，不精校，概览摘要与跨区读取都对', async () => {
    const r = await call('tr.enqueue', { sources: [{ text: '第一段口播。\n\n第二段口播。', title: '测试稿' }] });
    expect(r.ids).toHaveLength(1);
    const list = await waitIdle();
    expect(list[0]).toMatchObject({ status: 'done', method: 'text', segments: 2, title: '测试稿' });
    const it = await call<TranscriptItem>('tr.get', { id: r.ids[0] });
    expect(it.raw?.segments.map((s) => s.text)).toEqual(['第一段口播。', '第二段口播。']);
    expect(it.polishedBy).toBe('raw');
    expect(boots.transcripts()).toEqual({ done: 1, running: 0 });
    expect(provided['transcripts.get'](r.ids[0])?.id).toBe(r.ids[0]);
    // 索引按约定字段落盘
    const saved = files['creator-hub/transcripts.json'] as { items: TranscriptItem[] };
    expect(saved.items[0]).toMatchObject({ id: r.ids[0], status: 'done', method: 'text' });
  });

  it('汇总库：本人的收，采集来的拒；同一素材不重复加', async () => {
    const r = await call('tr.enqueue', { sources: [{ itemId: 'own:w1' }, { itemId: 'collect:x1' }] });
    expect(r.ids).toHaveLength(1);
    expect(r.errors).toHaveLength(1);
    expect(r.errors[0].index).toBe(1);
    await waitIdle();
    expect(provided['transcripts.hasFor'](['own:w1', 'collect:x1'])).toEqual(['own:w1']);
    expect(provided['transcripts.get']('own:w1')?.itemId).toBe('own:w1');
    const again = await call('tr.enqueue', { sources: [{ itemId: 'own:w1' }] });
    expect(again.ids).toEqual([]);
    expect(again.existing).toEqual(r.ids);
  });

  it('界面传来的任意本机路径不认（不是本页选的、也不在下载目录）', async () => {
    const outside = join(dir, 'elsewhere.mp4');
    writeFileSync(outside, 'x');
    const r = await call('tr.enqueue', { sources: [{ mediaPath: outside }, { mediaPath: 'relative.mp4' }, { mediaPath: '/x/a.exe' }] });
    expect(r.ids).toEqual([]);
    expect(r.errors).toHaveLength(3);
  });
});

describe('整理 / 导出', () => {
  it('爆款拆解：编的原话去掉并提示；重新分析不重新转写；导出 Markdown 带拆解', async () => {
    const { ids } = await call('tr.enqueue', { sources: [{ itemId: 'own:w1' }] });
    await waitIdle();
    llmJsonReply = {
      hook: { summary: '给办法', quote: '早起的一个小办法' },
      painPoints: [{ point: '编的', quote: '坚持一百天月入十万' }],
      structure: [{ part: '全文', summary: '一段', from: 0, to: 0 }],
      takeaways: ['开头直接给办法'],
    };
    const r = await call('tr.analyze', { id: ids[0], template: 'viral' });
    expect(r.analysis.data.hook.quote).toBe('早起的一个小办法');
    expect(r.analysis.data.painPoints[0].quote).toBeNull();
    expect(r.analysis.warnings.join('|')).toMatch(/1 处引用/);
    expect(r.item.raw.segments).toHaveLength(1);

    const exp = await call('tr.export', { id: ids[0], format: 'md' });
    const md = readFileSync(exp.file, 'utf8');
    expect(md).toContain('## 爆款结构拆解');
    expect(md).toContain('开头直接给办法');
    // 文字素材没有时间轴：不能导出 SRT
    await expect(call('tr.export', { id: ids[0], format: 'srt' })).rejects.toThrow();
  });

  it('改稿保存为「你改过」；自定义预设增删；删除记录', async () => {
    const { ids } = await call('tr.enqueue', { sources: [{ text: '原始文字内容' }] });
    await waitIdle();
    const s = await call('tr.save', { id: ids[0], polished: '改过的文字', title: '新标题' });
    expect(s.item).toMatchObject({ polished: '改过的文字', polishedBy: 'user', title: '新标题' });
    const p = await call('tr.preset.save', { name: '标题', instruction: '写 3 个标题' });
    expect(p.presets).toHaveLength(1);
    await expect(call('tr.preset.save', { name: '', instruction: 'x' })).rejects.toThrow();
    expect((await call('tr.preset.remove', { id: p.presets[0].id })).presets).toEqual([]);
    expect((await call('tr.remove', { ids })).count).toBe(1);
    expect((await call('tr.list')).items).toEqual([]);
  });

  it('重启后进行中的回到排队，续跑接着做完', async () => {
    files['creator-hub/transcripts.json'] = {
      items: [{ id: 'tr-restart1', title: '没跑完的', status: 'running', kind: 'text', source: 'paste', mode: 'auto', textInput: '续跑的文字', createdAt: 1, updatedAt: 1 }],
    };
    mount();
    const before = await call<TranscriptSummary[]>('tr.status', { ids: ['tr-restart1'] });
    expect(before[0].status).toBe('queued');
    expect((await call('tr.resume')).ids).toEqual(['tr-restart1']);
    const list = await waitIdle();
    expect(list[0]).toMatchObject({ id: 'tr-restart1', status: 'done' });
  });
});
