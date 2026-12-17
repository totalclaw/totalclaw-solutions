/**
 * 会议智能管理 2.16.0「会议助手支持接收附件、图片、表格、文档、PPT」：附件读成文字，只在这一问里给模型看。
 * 真的服务 + 真落盘（临时目录）+ 假模型（记下每次的提示词）+ 假的文字读取（文档 / 图片识别）。
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

vi.mock('../accountScope', () => ({ accountPath: (...sub: string[]) => join(tmpdir(), 'mm-afiles-unused', ...sub) }));
vi.mock('../sealedSecret', () => ({ canSealSecret: () => true, sealSecret: (s: string) => `S:${s}`, unsealSecret: (s: string) => s.slice(2) }));
vi.mock('../../../renderer/i18n', () => ({ t: (s: string, a?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_: string, k: string) => String(a?.[k] ?? k)) }));

import { MeetingMgmtStore } from './store';
import { MeetingMgmtService } from './service';
import type { MmLlm } from './llm';

const NOW = new Date(2026, 11, 17, 10, 0, 0).getTime();
let tmp = '';
beforeAll(() => { tmp = mkdtempSync(join(tmpdir(), 'mm-afiles-')); });
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

async function make() {
  const prompts: string[] = [];
  const llm: MmLlm = async (prompt) => {
    prompts.push(prompt);
    return /^【会议助手:route】/.test(prompt) ? JSON.stringify({ tool: 'ask_overall', args: {} }) : JSON.stringify({ answer: '好的' });
  };
  const readAttachmentText = vi.fn(async (_p: string, name: string) => (name.endsWith('.xlsx') ? '型号 | 数量\nA2 主板 | 200' : null));
  const readImageText = vi.fn(async (paths: string[]) => new Map(paths.map((p) => [p, '验收单 已签字'])));
  const store = new MeetingMgmtStore(() => join(tmp, 'data'));
  const svc = new MeetingMgmtService({
    store, llm, emit: () => {}, now: () => NOW, logger: { warn: vi.fn(), info: vi.fn() },
    ext: {
      startScheduler: vi.fn(() => () => {}), seal: { can: () => true, seal: (s: string) => `S:${s}`, unseal: (s: string) => s.slice(2) },
      createWecomBot: () => ({ start: () => {}, stop: async () => {} }), readAttachmentText, readImageText,
    } as any,
  });
  const call = <R = any>(actor: string, action: string, payload: unknown = {}, origin: 'pc' | 'mobile' = 'pc'): Promise<R> =>
    svc.dispatch(actor, action, payload, origin) as Promise<R>;
  await call('linxiao', 'boot');
  return { svc, call, prompts, readAttachmentText, readImageText };
}

describe('会议助手收附件（2.16.0）', () => {
  it('表格读出的文字、图片里识别出的字都随这一问给模型；没了的文件照实说；下一问不带就没有', async () => {
    const t = await make();
    const xlsx = join(tmp, '报价单.xlsx');
    const png = join(tmp, '验收单.png');
    writeFileSync(xlsx, 'x');
    writeFileSync(png, 'x');
    await t.call('linxiao', 'assist.chat', {
      message: '这份报价单里 A2 主板要多少', focus: {},
      files: [{ path: xlsx, name: '报价单.xlsx' }, { path: png, name: '验收单.png' }, { path: join(tmp, '已删.docx'), name: '已删.docx' }, { path: 'relative.txt', name: 'relative.txt' }],
    });
    expect(t.prompts.length).toBeGreaterThan(0);
    for (const p of t.prompts) {
      expect(p).toContain('<file name="报价单.xlsx">\n型号 | 数量\nA2 主板 | 200');
      expect(p).toContain('<file name="验收单.png" kind="text recognized from an image">\n验收单 已签字');
      expect(p).toContain('<file name="已删.docx">(the file is no longer on this computer)</file>');
      expect(p).not.toContain('relative.txt'); // 只认绝对路径
    }
    // 同一个文件不重复读
    await t.call('linxiao', 'assist.chat', { message: '那 B 主板呢', focus: {}, files: [{ path: xlsx, name: '报价单.xlsx' }] });
    expect(t.readAttachmentText).toHaveBeenCalledTimes(1);
    // 不带附件的一问：没有附件段
    const n = t.prompts.length;
    await t.call('linxiao', 'assist.chat', { message: '现在有哪些逾期任务', focus: {} });
    expect(t.prompts.slice(n).length).toBeGreaterThan(0);
    for (const p of t.prompts.slice(n)) expect(p).not.toContain('<file name=');
  });

  it('读不出文字的图片：说明看不到，不装作看过', async () => {
    const t = await make();
    t.readImageText.mockResolvedValue(new Map());
    const jpg = join(tmp, '现场.jpg');
    writeFileSync(jpg, 'x');
    await t.call('linxiao', 'assist.chat', { message: '这张图说明什么', focus: {}, files: [{ path: jpg, name: '现场.jpg' }] });
    expect(t.prompts.at(-1)).toMatch(/<file name="现场\.jpg">\((an image with no readable text|an image; text in images can only be read on macOS)[^)]*\)<\/file>/);
  });

  it('调用返回以后（后台接着跑的）问模型不再带附件', async () => {
    const t = await make();
    const xlsx = join(tmp, '后台.xlsx');
    writeFileSync(xlsx, 'x');
    const svc = t.svc as any;
    let leaked: Promise<unknown> | null = null;
    const orig = svc.actions['assist.chat'];
    svc.actions['assist.chat'] = async (c: unknown, p: unknown) => {
      const r = await orig(c, p);
      leaked = new Promise((res) => setTimeout(res, 5)).then(() => svc.llm('后台任务的提示词'));
      return r;
    };
    await t.call('linxiao', 'assist.chat', { message: '看下这个表', focus: {}, files: [{ path: xlsx, name: '后台.xlsx' }] });
    await leaked;
    expect(t.prompts.at(-1)).toBe('后台任务的提示词');
  });
});
