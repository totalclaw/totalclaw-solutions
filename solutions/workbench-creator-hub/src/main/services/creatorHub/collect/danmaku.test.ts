/**
 * 本账号作品弹幕：只认创作中心里的弹幕管理页、原文核对（不收发送者）、第一次记为已有、之后新弹幕提醒、
 * 筛选与上限、按视频时间点排序、删除、导出表格（作者 ID 列 / 防公式注入）。全部假页面、假模型。
 */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as XLSX from 'xlsx';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CreatorHubService, type HubDeps } from '../service';
import type { PageCapture } from '../../../../shared/creatorHub/types';
import { DanmakuService, inCreatorConsole } from './danmaku';
import { collectRows, danmakuRows, writeSheet } from './excel';
import { verifyDanmaku } from './extractItems';

function memIo() {
  const files = new Map<string, unknown>();
  return {
    files,
    read: <T>(rel: string, fallback: T): T => (files.has(rel) ? JSON.parse(JSON.stringify(files.get(rel))) : fallback),
    write: (rel: string, v: unknown) => { files.set(rel, JSON.parse(JSON.stringify(v))); },
    dataPath: (rel: string) => `/nonexistent-test-data/${rel}`,
  };
}

const PAGE_URL = 'https://creator.douyin.com/creator-micro/interactive/danmaku?item=1';
/** 假弹幕管理页：每条「mm:ss 弹幕N号 点赞 N」，所属视频「我的露营vlog」 */
function page(nums: number[], url = PAGE_URL): PageCapture {
  const rows = ['弹幕管理', '视频：我的露营vlog'];
  for (const n of nums) rows.push(`00:${String(n).padStart(2, '0')}`, `弹幕${n}号说得好`, `用户昵称${n}`, `点赞 ${n}`);
  return { url, title: '弹幕管理', text: rows.join('\n'), links: [] };
}

let io: ReturnType<typeof memIo>;
let now: number;
let svc: CreatorHubService;
let dm: DanmakuService;
let notes: Array<{ event: string; title: string; key?: string }>;

beforeEach(() => {
  io = memIo();
  now = new Date(2026, 11, 2, 12, 0, 0).getTime();
  notes = [];
  const deps: HubDeps = {
    io,
    now: () => now,
    llm: vi.fn(async (_m: string, prompt: string) => {
      const nums = [...new Set([...prompt.matchAll(/弹幕(\d+)号说得好/g)].map((m) => Number(m[1])))];
      const items: Array<Record<string, string>> = nums.map((n) => ({
        text: `弹幕${n}号说得好`, videoTime: `00:${String(n).padStart(2, '0')}`, likes: String(n), videoTitle: '我的露营vlog', sender: `用户昵称${n}`,
      }));
      items.push({ text: '模型编造的弹幕', videoTime: '00:01' });
      if (items[0]) items[0].videoTime = '09:59';
      return JSON.stringify({ items });
    }),
  };
  svc = new CreatorHubService(deps);
  svc.notify = (event, title, _b, key) => { notes.push({ event, title, key }); };
  dm = new DanmakuService(svc);
});

async function run(id: string, screens: PageCapture[]) {
  const b = dm.begin(id, 'manual');
  for (let s = 1; s <= Math.min(b.screens, screens.length); s += 1) {
    const r = await dm.ingest(id, s, screens[s - 1]);
    if (r.stop) break;
  }
  return dm.finish(id);
}

describe('只认你本人创作中心里的弹幕页', () => {
  it('地址必须在创作中心；页面要像弹幕管理页；只支持抖音、B 站', () => {
    expect(inCreatorConsole({ consolePrefix: 'https://creator.douyin.com/' }, PAGE_URL)).toBe(true);
    expect(() => dm.save({ platform: 'douyin', pageUrl: 'https://www.douyin.com/video/1' })).toThrow();
    expect(() => dm.save({ platform: 'kuaishou', pageUrl: PAGE_URL })).toThrow();
    expect(dm.checkPage('douyin', page([1]))).toMatchObject({ ok: true });
    expect(dm.checkPage('douyin', { ...page([1]), text: '评论管理 作品' })).toMatchObject({ ok: false });
    expect(dm.checkPage('douyin', page([1], 'https://www.douyin.com/video/1'))).toMatchObject({ ok: false });
    expect(dm.entry('bilibili').url).toContain('member.bilibili.com');
  });

  it('「用当前页」先领闸门许可；页面要验证就记风控、不收这页', () => {
    expect(dm.peek('douyin')).toMatchObject({ contextId: 'creator-hub-douyin-danmaku' });
    expect(() => dm.peek('kuaishou')).toThrow();
    const trip = vi.spyOn(svc, 'trip');
    const r = dm.checkPage('douyin', { ...page([1]), text: '请完成下列验证后继续 拖动滑块完成拼图' });
    expect(r.ok).toBe(false);
    expect(trip).toHaveBeenCalled();
  });

  it('原文核对：编的丢、时间点对不上记 null、不收发送者', () => {
    const r = verifyDanmaku('douyin', [
      { text: '弹幕3号说得好', videoTime: '00:03', likes: '3', sender: '用户昵称3' },
      { text: '弹幕4号说得好', videoTime: '07:77', likes: '999' },
      { text: '没有这条' },
    ], page([3, 4]));
    expect(r.dropped).toBe(1);
    expect(r.items[0]).toMatchObject({ text: '弹幕3号说得好', videoSec: 3, likes: 3 });
    expect(r.items[1]).toMatchObject({ videoSec: null });
    expect(r.items[1].likes).toBeUndefined();
    expect(JSON.stringify(r.items)).not.toContain('用户昵称');
  });
});

describe('读取、基线与新弹幕提醒', () => {
  it('第一次记为已有不提醒；之后新出现的按筛选收、按时间点排序并提醒；静音不提醒', async () => {
    const t = dm.save({ platform: 'douyin', pageUrl: PAGE_URL, videoTitle: '我的露营vlog', screens: 2, intervalHours: 6, filters: { fromSec: 2, include: '说得好' } });
    const first = await run(t.id, [page([1, 2, 3]), page([1, 2, 3, 4])]);
    expect(first).toMatchObject({ fresh: 0 });
    // 第 1 条时间点被编成 09:59 → 对不上原文 → null → 时间段筛选下不收；编造的那条丢弃
    let recs = dm.records(t.id);
    expect(recs.map((r) => r.text)).toEqual(['弹幕2号说得好', '弹幕3号说得好', '弹幕4号说得好']);
    expect(recs.every((r) => !r.isNew)).toBe(true);
    expect(notes).toEqual([]);
    // 10 分钟内不能再手动读
    expect(() => dm.begin(t.id, 'manual')).toThrow();
    now += 11 * 60_000;
    const second = await run(t.id, [page([7, 5, 6, 2])]);
    expect(second).toMatchObject({ fresh: 2 });
    recs = dm.records(t.id);
    // 第 7 条的时间点被编成 09:59 → null → 不在时间段内不收；第 2 条已有不重复
    expect(recs.map((r) => r.videoSec)).toEqual([2, 3, 4, 5, 6]);
    expect(dm.fresh()).toBe(2);
    expect(notes).toHaveLength(1);
    expect(notes[0]).toMatchObject({ event: 'comment_new' });
    expect(notes[0].key!.startsWith(`danmaku:${t.id}:`)).toBe(true);
    expect(dm.ack()).toBe(2);
    expect(dm.fresh()).toBe(0);

    dm.save({ id: t.id, platform: 'douyin', pageUrl: PAGE_URL, muted: true, filters: {} });
    now += 11 * 60_000;
    await run(t.id, [page([8, 9])]);
    expect(notes).toHaveLength(1);
  });

  it('每轮上限、页面验证停下、读错暂停、删除', async () => {
    const t = dm.save({ platform: 'douyin', pageUrl: PAGE_URL, screens: 1, filters: { perRunCap: 2 } });
    await run(t.id, [page([1, 2, 3, 4, 5])]);
    expect(dm.records(t.id)).toHaveLength(2);
    now += 11 * 60_000;
    const risky = await run(t.id, [{ ...page([6]), text: '请完成安全验证 拖动下方滑块' }]);
    expect(risky?.stop).toBe('risk');
    expect(dm.target(t.id).pausedReason).toBeUndefined();
    const ids = dm.records(t.id).map((r) => `${r.targetId}:${r.id}`);
    expect(dm.removeRecords([ids[0]])).toBe(1);
    expect(dm.records(t.id)).toHaveLength(1);
    expect(dm.remove([t.id], true)).toBe(1);
    expect(dm.list()).toHaveLength(0);
  });
});

describe('导出表格', () => {
  it('采集结果带作者 ID 列；写文件前防公式注入', () => {
    const rows = collectRows([{
      id: 'a', platform: 'douyin', keyword: '咖啡', title: '=HYPERLINK("http://x")', author: '小王', authorId: '@wang', likes: 12, comments: null, raw: { likes: '12' },
      kind: 'video', unverified: ['comments'], screen: 1, at: now,
    }]);
    expect(rows[0]).toContain('作者 ID');
    expect(rows[1]).toContain('@wang');
    const dir = mkdtempSync(join(tmpdir(), 'ch-collect-'));
    try {
      const file = join(dir, 'a.xlsx');
      expect(writeSheet(file, '采集结果', rows)).toBe(1);
      const ws = XLSX.readFile(file).Sheets['采集结果'];
      const data = XLSX.utils.sheet_to_json<string[]>(ws, { header: 1 });
      expect(String(data[1][2]).startsWith("'=")).toBe(true);
      expect(Object.values(ws).some((c) => c && typeof c === 'object' && 'f' in (c as object))).toBe(false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
    const d = danmakuRows([{ id: 'x', targetId: 't', platform: 'bilibili', text: '好', videoSec: 83, isNew: true, at: now }]);
    expect(d[1]).toContain('01:23');
  });
});
