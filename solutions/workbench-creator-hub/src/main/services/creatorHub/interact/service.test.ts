/**
 * 评论增强 / 规则 / 私信 · 主进程业务串起来跑：假核心（内存存储 + 计数的闸门）+ 模型桩，不碰真实账号与平台。
 */
import { mkdtempSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import * as XLSX from 'xlsx';
import { CREATOR_PLATFORMS, type CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { CreatorAccount, PageCapture } from '../../../../shared/creatorHub/types';
import type { RichComment } from '../../../../shared/creatorHub/interact/types';
import { CreatorHubError, type HubCore } from '../core';
import { FILES, InteractService, applyUpdate } from './service';

const NOW0 = new Date(2026, 11, 2, 12, 0, 0).getTime();

function fakeCore() {
  const files = new Map<string, unknown>();
  let now = NOW0;
  const calls = { gate: [] as string[], trip: [] as string[], readOk: [] as string[], notify: [] as string[], audit: [] as string[] };
  const accounts: Record<string, CreatorAccount> = {};
  const llmJson = vi.fn(async (_m: string, _p: string): Promise<any> => ({}));
  const llmText = vi.fn(async (_m: string, _p: string): Promise<string> => '{}');
  const core: HubCore = {
    io: {
      read: <T>(rel: string, fb: T): T => (files.has(rel) ? JSON.parse(JSON.stringify(files.get(rel))) : fb),
      write: (rel, v) => { files.set(rel, JSON.parse(JSON.stringify(v))); },
      dataPath: (rel) => `/data/${rel}`,
    },
    now: () => now,
    platforms: () => CREATOR_PLATFORMS.map((p) => ({ ...p })),
    def: (p: unknown) => {
      const d = CREATOR_PLATFORMS.find((x) => x.id === p);
      if (!d) throw new CreatorHubError('BAD_PLATFORM', 'bad');
      return { ...d };
    },
    audit: (kind) => { calls.audit.push(kind); },
    llmText: (m, p) => llmText(m, p),
    llmJson: (m, p) => llmJson(m, p),
    notify: (ev) => { calls.notify.push(ev); },
    gate: (p, trig) => { calls.gate.push(`${p}:${trig}`); return { probe: false }; },
    trip: (p, risk) => { calls.trip.push(`${p}:${risk}`); return `stopped ${p}`; },
    readOk: (p) => { calls.readOk.push(p); },
    account: (p) => accounts[p],
    settings: () => ({ scenario: 'steady' }),
    downloadDir: () => '/tmp',
  };
  return { core, files, calls, accounts, llmJson, llmText, tick: (ms: number) => { now += ms; } };
}

let f: ReturnType<typeof fakeCore>;
let svc: InteractService;
let llm: ReturnType<typeof vi.fn>;

const WORK_URL = 'https://www.douyin.com/video/7300000000001';
function seedWorks() {
  f.files.set(FILES.works, { byPlatform: { douyin: { items: [
    { id: 'w1', platform: 'douyin', title: '山野日记', publishedAt: '2026-12-01', url: WORK_URL, metrics: {}, raw: {}, unverified: [], fetchedAt: NOW0 },
    { id: 'w2', platform: 'douyin', title: '没有链接', publishedAt: '2026-12-01', metrics: {}, raw: {}, unverified: [], fetchedAt: NOW0 },
  ] } } });
}
const workPage = (text: string, url = WORK_URL): PageCapture => ({ url, title: '山野日记', text, links: [] });
const WORK_TEXT = ['山野日记 全部评论', '阿花', '这个多少钱呀', '2小时前 · 广东', '山野日记作者', '回复 阿花：不卖的哈', '1小时前', '小李', '拍得真好看，下次去哪里', '3小时前'].join('\n');

beforeEach(() => {
  f = fakeCore();
  f.accounts.douyin = { platform: 'douyin', status: 'logged_in' };
  f.accounts.xiaohongshu = { platform: 'xiaohongshu', status: 'logged_in' };
  llm = vi.fn(async (_m: string, _p: string, _model?: string) => '{}');
  svc = new InteractService({ core: f.core, llm: (m, p, model) => llm(m, p, model) });
  seedWorks();
});

describe('逐作品读取（F02 / F03）', () => {
  it('领许可：要登录、过闸门、两页之间有间隔；作品要有链接', () => {
    expect(() => svc.beginRead('kuaishou', 'list')).toThrow(/还没有确认登录/);
    const p = svc.beginRead('douyin', 'w1', 'auto');
    expect(p).toMatchObject({ url: WORK_URL, target: 'w1' });
    expect(f.calls.gate).toEqual(['douyin:auto']);
    expect(() => svc.beginRead('douyin', 'list')).toThrow(/至少间隔 10 秒/);
    f.tick(11_000);
    expect(() => svc.beginRead('douyin', 'w2')).toThrow(/没有作品页链接/);
    expect(svc.beginRead('douyin', 'list').url).toContain('creator.douyin.com');
  });
  it('每小时上限', () => {
    for (let i = 0; i < 40; i += 1) { svc.beginRead('douyin', 'list'); f.tick(11_000); }
    expect(() => svc.beginRead('douyin', 'list')).toThrow(/上限/);
  });
  it('收作品页评论：原文核对、层级、地区、提醒；不是这条作品的页面不收', async () => {
    f.llmJson.mockResolvedValue({ items: [
      { author: '阿花', text: '这个多少钱呀', time: '2小时前', level: 'top', region: '广东' },
      { author: '山野日记作者', text: '不卖的哈', level: 'reply', replyTo: '阿花' },
      { author: '小李', text: '拍得真好看，下次去哪里', time: '3小时前' },
      { author: '编的', text: '页面上没有这句' },
    ] });
    await expect(svc.ingest('douyin', 'w1', workPage(WORK_TEXT, 'https://www.douyin.com/video/999999999'))).rejects.toThrow(/不是这条作品的作品页/);
    const r = await svc.ingest('douyin', 'w1', workPage(WORK_TEXT));
    expect(r).toMatchObject({ added: 3, dropped: 1, levels: { top: 1, reply: 1, unknown: 1 } });
    const items = (f.files.get(FILES.comments) as any).items as RichComment[];
    expect(items.find((c) => c.author === '阿花')).toMatchObject({ level: 'top', region: '广东', workId: 'w1', workTitle: '山野日记', via: 'work', status: 'new' });
    expect(items.find((c) => c.text === '不卖的哈')).toMatchObject({ level: 'reply', replyTo: '阿花' });
    expect(f.calls.notify).toEqual(['comment_new']);
    expect(f.calls.readOk).toEqual(['douyin']);
    // 再读一遍：不重复加
    const again = await svc.ingest('douyin', 'w1', workPage(WORK_TEXT));
    expect(again.added).toBe(0);
  });
  it('页面出现验证就停（trip）；停在登录页报未登录', async () => {
    await expect(svc.ingest('douyin', 'w1', workPage('请完成安全验证 拖动下方滑块'))).rejects.toThrow(/stopped douyin/);
    expect(f.calls.trip).toHaveLength(1);
    await expect(svc.ingest('douyin', 'list', { url: 'https://creator.douyin.com/login', title: '', text: '扫码登录 密码登录', links: [] })).rejects.toThrow(/登录页/);
  });
  it('列表页只认本账号的评论页', async () => {
    await expect(svc.ingest('douyin', 'list', workPage(WORK_TEXT, 'https://www.douyin.com/search/山野'))).rejects.toThrow(/不是你本账号的评论页/);
  });
  it('「最近几条作品」存 0 就是 0（只读列表页、计划里没有作品页）；列表页和作品页都不读的设置拒绝保存', () => {
    expect(svc.saveSyncParams('douyin', { recentWorks: 0, includeList: true }).recentWorks).toBe(0);
    expect(svc.syncParams().params.douyin.recentWorks).toBe(0);
    expect(svc.plan('douyin').items).toEqual([]);
    expect(() => svc.saveSyncParams('douyin', { recentWorks: 0, includeList: false })).toThrow(/至少要读一种/);
    expect(svc.syncParams().params.douyin).toMatchObject({ recentWorks: 0, includeList: true });
  });
  it('计划与到点', () => {
    svc.saveSyncParams('douyin', { recentWorks: 5, lastDays: 7, intervalHours: 1 });
    expect(svc.syncParams().params.douyin.intervalHours).toBe(3);
    expect(svc.plan('douyin').items.map((x) => x.workId)).toEqual(['w1']);
    expect(svc.dueSync()).toEqual(['douyin']);
    svc.finishSync('douyin', { pages: 2, added: 3, trigger: 'auto' });
    expect(svc.dueSync()).toEqual([]);
    f.tick(3 * 3_600_000);
    expect(svc.dueSync()).toEqual(['douyin']);
  });
});

async function seedComments() {
  f.llmJson.mockResolvedValue({ items: [
    { author: '阿花', text: '这个多少钱呀', time: '2小时前', level: 'top' },
    { author: '小李', text: '拍得真好看，下次去哪里', time: '3小时前', level: 'top' },
  ] });
  await svc.ingest('douyin', 'w1', workPage(WORK_TEXT));
  return ((f.files.get(FILES.comments) as any).items as RichComment[]);
}

describe('确认流与草稿检查', () => {
  it('确认要过检查，人坚持可以；没确认不能标已发出；发出的必须是确认过的文字', () => {
    const c: RichComment = { id: 'x', platform: 'douyin', author: 'a', text: 't', fetchedAt: 1, status: 'drafted', draft: '加我微信聊' };
    const check = () => ['contact' as const];
    expect(() => applyUpdate(c, { status: 'sent' }, 1, check)).toThrow(/先确认/);
    const held = applyUpdate(c, { status: 'approved' }, 1, check);
    expect(held.ok).toBe(false);
    expect(c.status).toBe('drafted');
    expect(applyUpdate(c, { status: 'approved', force: true }, 1, check).ok).toBe(true);
    expect(c.final).toBe('加我微信聊');
    expect(() => applyUpdate(c, { status: 'sent', final: '换了文字' }, 2, check)).toThrow(/先确认/);
    expect(applyUpdate(c, { status: 'sent' }, 2, check).ok).toBe(true);
    expect(() => applyUpdate(c, { status: 'new' }, 3, check)).toThrow(/已经发出/);
  });
  it('人工 AI 起草：人设预设 + 检查；批量确认只确认过了检查的', async () => {
    const items = await seedComments();
    llm.mockImplementation(async (_m: string, prompt: string) => {
      const ids = [...prompt.matchAll(/id=([a-f0-9]+)/g)].map((m) => m[1]);
      return JSON.stringify({ replies: ids.map((id, i) => ({ id, reply: i === 0 ? '感谢关心～这个是自用的' : '今天下单立减 30 元' })) });
    });
    const r = await svc.draft(items.map((c) => c.id), 'service');
    expect(r).toMatchObject({ drafted: 2, flagged: 1 });
    expect(llm.mock.calls[0][1]).toContain('耐心答疑');
    const b = svc.batchApprove(items.map((c) => c.id));
    expect(b.approved).toBe(1);
    expect(b.held[0].issues).toContain('price');
  });
});

describe('规则（Q01 / Q03 / Q05 / Q06 / Q09）', () => {
  const rule = { platform: 'douyin', source: 'comments', match: 'any', include: ['多少钱'], textMode: 'ai_fallback', templates: ['{author} 谢谢关心，这个不卖哦'], personaId: 'natural' };

  it('试跑预览不落库：标出命中与没命中的原因', async () => {
    await seedComments();
    llm.mockResolvedValue('{"replies":[]}');
    const before = JSON.stringify(f.files.get(FILES.comments));
    const p = await svc.preview(rule, false);
    expect(p.matched).toBe(1);
    expect(p.rows.find((r) => !r.matched)?.reason).toBe('没命中关键词 / 正则');
    expect(JSON.stringify(f.files.get(FILES.comments))).toBe(before);
    expect(f.files.has(FILES.rules)).toBe(false);
    // 带 AI 试跑：AI 没给 → 回退模板
    const p2 = await svc.preview(rule, true);
    expect(p2.rows[0]).toMatchObject({ matched: true, outcome: 'draft', origin: 'template', draft: '阿花 谢谢关心，这个不卖哦' });
    expect(JSON.stringify(f.files.get(FILES.comments))).toBe(before);
  });

  it('跑规则只起草；处理过的不会被重复起草；规则级模型传给模型通道', async () => {
    await seedComments();
    const saved = svc.saveRule({ ...rule, model: 'totalclaw/some-model' });
    llm.mockImplementation(async (_m: string, prompt: string) => {
      const id = /id=([a-f0-9]+)/.exec(prompt)?.[1];
      return JSON.stringify({ replies: [{ id, reply: '谢谢关心，这个是自己用的哦' }] });
    });
    const r1 = await svc.runRules({ platform: 'douyin' });
    expect(r1).toMatchObject({ rules: 1, matched: 1, drafted: 1 });
    expect(llm.mock.calls[0][2]).toBe('totalclaw/some-model');
    const items = (f.files.get(FILES.comments) as any).items as RichComment[];
    const hit = items.find((c) => c.author === '阿花')!;
    expect(hit).toMatchObject({ status: 'drafted', ruleId: saved.id, draftOrigin: 'ai', draft: '谢谢关心，这个是自己用的哦' });
    // 没有任何「已发出」
    expect(items.some((c) => c.status === 'sent' || c.status === 'approved')).toBe(false);
    const q = svc.queue();
    expect(q.stats).toMatchObject({ pending: 1, total: 1 });
    // 从队列删除 → 回到待处理，但规则不会再起草它
    svc.queueAct('delete', [{ kind: 'comment', id: hit.id }], {});
    const r2 = await svc.runRules({ platform: 'douyin' });
    expect(r2.matched).toBe(0);
    expect(svc.queue().stats.total).toBe(0);
  });

  it('仅 AI 失败留空：交给你写；队列编辑后确认、批量通过跳过没过检查的', async () => {
    await seedComments();
    svc.saveRule({ ...rule, include: [], textMode: 'ai_draft', templates: [] });
    llm.mockRejectedValue(new Error('timeout'));
    const r = await svc.runRules({});
    expect(r).toMatchObject({ matched: 2, manual: 2, drafted: 0 });
    const q = svc.queue();
    expect(q.stats.manual).toBe(2);
    const [a, b] = q.items;
    svc.queueAct('edit', [{ kind: 'comment', id: a.id }], { text: '谢谢支持' });
    svc.queueAct('edit', [{ kind: 'comment', id: b.id }], { text: '求关注求点赞' });
    const batch = svc.queueAct('approve', [{ kind: 'comment', id: a.id }, { kind: 'comment', id: b.id }], {});
    expect(batch.done).toBe(1);
    expect(batch.held[0]).toMatchObject({ id: b.id, issues: ['bait'] });
    expect(svc.queue().stats).toMatchObject({ approved: 1, pending: 1 });
    // 取消与按状态清理
    svc.queueAct('cancel', [{ kind: 'comment', id: b.id }], {});
    expect(svc.queueClean('cancelled').cleaned).toBe(1);
    expect(svc.queue().stats.total).toBe(1);
  });

  it('复制到别的平台：指定作品改成近期作品，不支持的平台说明原因', () => {
    const src = svc.saveRule({ ...rule, scope: 'works', works: ['w1'] });
    const out = svc.copyRule(src.id, ['xiaohongshu', 'wxchannels', 'douyin']);
    expect(out.find((x) => x.platform === 'xiaohongshu')).toMatchObject({ ok: true });
    expect(out.find((x) => x.platform === 'wxchannels')?.ok).toBe(false);
    expect(out.some((x) => x.platform === 'douyin')).toBe(false);
    const copied = svc.listRules().rules.find((r) => r.platform === 'xiaohongshu')!;
    expect(copied).toMatchObject({ scope: 'recent', works: [], enabled: false });
  });

  it('自定义人设可用、删掉后用到它的规则回到平台默认', () => {
    const p = svc.savePersona({ name: '店长', style: '热情直接' });
    const r = svc.saveRule({ ...rule, personaId: p.id });
    expect(r.personaId).toBe(p.id);
    expect(svc.removePersona(p.id).rulesReset).toBe(1);
    expect(svc.listRules().rules[0].personaId).toBe('natural');
  });
});

const DM_PAGE: PageCapture = {
  url: 'https://www.xiaohongshu.com/chat',
  title: '私信',
  text: ['消息', '阿花', '请问链接在哪里', '12:30', '2', '小李', '谢谢', '昨天'].join('\n'),
  links: [['阿花', 'https://www.xiaohongshu.com/chat/abc']],
};

describe('私信（H01 / H02 / H04 / H05 / H08）', () => {
  it('收件箱核对、汇总、PIN 停下', async () => {
    expect(() => svc.beginDm('kuaishou')).toThrow(/不能在网页版/);
    expect(svc.beginDm('xiaohongshu').url).toBe('https://www.xiaohongshu.com/chat');
    f.llmJson.mockResolvedValueOnce({ conversations: [
      { name: '阿花', lastMessage: '请问链接在哪里', time: '12:30', unread: '2', url: 'https://www.xiaohongshu.com/chat/abc' },
      { name: '小李', lastMessage: '谢谢', time: '昨天', unread: '' },
    ] });
    const r = await svc.ingestInbox('xiaohongshu', DM_PAGE);
    expect(r).toMatchObject({ conversations: 2, unread: 2 });
    expect(svc.dmSummary()).toEqual({ unread: 2, conversations: 2 });
    await expect(svc.ingestInbox('xiaohongshu', { ...DM_PAGE, url: 'https://www.xiaohongshu.com/explore' })).rejects.toThrow(/不是你本人的私信页/);
    f.accounts.twitter = { platform: 'twitter', status: 'logged_in' };
    f.llmJson.mockResolvedValueOnce({ conversations: [] });
    await expect(svc.ingestInbox('twitter', { url: 'https://x.com/messages', title: '', text: 'Enter Passcode to view your encrypted messages on X', links: [] })).rejects.toThrow(/Passcode/);
    expect(svc.dmState().reads.twitter.pin).toBe(true);
  });

  it('新私信提醒：未读比上次读到的多才提醒（同样多 / 变少不提醒），按平台分别比', async () => {
    const page = (n: number) => ({ ...DM_PAGE, text: ['消息', '阿花', '请问链接在哪里', '12:30', String(n)].join('\n') });
    f.llmJson.mockResolvedValueOnce({ conversations: [{ name: '阿花', lastMessage: '请问链接在哪里', time: '12:30', unread: '2' }] });
    await svc.ingestInbox('xiaohongshu', page(2));
    expect(f.calls.notify).toEqual(['dm_new']);
    f.llmJson.mockResolvedValueOnce({ conversations: [{ name: '阿花', lastMessage: '请问链接在哪里', time: '12:30', unread: '2' }] });
    await svc.ingestInbox('xiaohongshu', page(2));
    expect(f.calls.notify).toEqual(['dm_new']); // 没有新增未读
    f.llmJson.mockResolvedValueOnce({ conversations: [{ name: '阿花', lastMessage: '请问链接在哪里', time: '12:30', unread: '1' }] });
    await svc.ingestInbox('xiaohongshu', page(1));
    expect(f.calls.notify).toEqual(['dm_new']); // 变少了（看过一部分）
    f.llmJson.mockResolvedValueOnce({ conversations: [{ name: '阿花', lastMessage: '请问链接在哪里', time: '12:30', unread: '3' }] });
    await svc.ingestInbox('xiaohongshu', page(3));
    expect(f.calls.notify).toEqual(['dm_new', 'dm_new']);
  });

  it('回复已有会话：起草 → 确认 → 人发出；私信规则只起草、有冷却', async () => {
    f.llmJson.mockResolvedValueOnce({ conversations: [{ name: '阿花', lastMessage: '请问链接在哪里', time: '12:30', unread: '2' }] });
    await svc.ingestInbox('xiaohongshu', DM_PAGE);
    const conv = svc.dmState().conversations[0];
    llm.mockResolvedValueOnce('{"reply":"可以看看笔记置顶评论","skip":false}');
    const rep = await svc.draftDm(conv.id, { personaId: 'xhs' });
    expect(rep).toMatchObject({ state: 'drafted', origin: 'ai', draft: '可以看看笔记置顶评论', source: '请问链接在哪里' });
    expect(() => svc.updateDm(rep.id, { status: 'sent' })).toThrow(/先确认/);
    expect(svc.updateDm(rep.id, { status: 'approved' }).ok).toBe(true);
    expect(svc.updateDm(rep.id, { status: 'sent' }).ok).toBe(true);
    expect(svc.dmState().conversations[0].unread).toBe(0);

    // 私信规则：再来一条新消息
    f.tick(60_000);
    f.llmJson.mockResolvedValueOnce({ conversations: [{ name: '阿花', lastMessage: '还有别的链接吗', time: '12:31', unread: '1' }] });
    await svc.ingestInbox('xiaohongshu', { ...DM_PAGE, text: ['消息', '阿花', '还有别的链接吗', '12:31', '1'].join('\n') });
    expect(svc.dmSummary().unread).toBe(1);
    svc.saveRule({ platform: 'xiaohongshu', source: 'dm', match: 'any', include: ['链接'], textMode: 'template', templates: ['你好，具体可以看笔记正文哦'], cooldownMin: 60 });
    const run = await svc.runRules({ source: 'dm' });
    // 一分钟前刚回复过：冷却中
    expect(run.matched).toBe(0);
    f.tick(61 * 60_000);
    const run2 = await svc.runRules({ source: 'dm' });
    expect(run2).toMatchObject({ matched: 1, drafted: 1 });
    expect(svc.queue().items[0]).toMatchObject({ kind: 'dm', state: 'pending', text: '你好，具体可以看笔记正文哦' });
    expect(svc.dmState().replies.filter((r) => r.state === 'sent')).toHaveLength(1);
  });
});

describe('记录管理（F05）', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ch-interact-'));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  it('删除留墓碑、重新读到不加回；导出 Excel 防公式注入', async () => {
    const items = await seedComments();
    expect(svc.deleteComments({ ids: [items[0].id] }).removed).toBe(1);
    f.tick(11_000);
    const again = await svc.ingest('douyin', 'w1', workPage(WORK_TEXT));
    expect(again.added).toBe(0);
    expect(svc.clearTombstones().cleared).toBe(1);
    // 防注入
    const list = (f.files.get(FILES.comments) as any).items as RichComment[];
    list[0].text = '=HYPERLINK("x")';
    f.files.set(FILES.comments, { items: list });
    const file = join(dir, 'c.xlsx');
    const r = svc.exportComments(file, { platform: 'douyin' });
    expect(r.rows).toBe(1);
    expect(existsSync(file)).toBe(true);
    const rows = XLSX.utils.sheet_to_json<string[]>(XLSX.readFile(file).Sheets[XLSX.readFile(file).SheetNames[0]], { header: 1 });
    expect(rows[1]).toContain(`'=HYPERLINK("x")`);
    expect(() => svc.exportComments(file, { platform: 'bilibili' })).toThrow(/没有可导出/);
  });
});

describe('补充：正则含逗号、私信队列重写、人设错误可读', () => {
  it('界面传来的正则字符串只按换行分（{0,3} 不被拆开）', () => {
    const r = svc.saveRule({ platform: 'douyin', source: 'comments', match: 'regex', include: '^这个.{0,3}钱\n怎么买', textMode: 'template', templates: ['谢谢关心'] });
    expect(r.include).toEqual(['^这个.{0,3}钱', '怎么买']);
  });
  it('私信队列里单条 AI 重写：用规则的模型，只改待审核的', async () => {
    f.llmJson.mockResolvedValueOnce({ conversations: [{ name: '阿花', lastMessage: '请问链接在哪里', time: '12:30', unread: '2' }] });
    await svc.ingestInbox('xiaohongshu', DM_PAGE);
    svc.saveRule({ platform: 'xiaohongshu', source: 'dm', match: 'any', include: ['链接'], textMode: 'ai_draft', templates: [], model: 'totalclaw/dm-model' });
    llm.mockImplementationOnce(async (_m: string, prompt: string) => JSON.stringify({ replies: [{ id: /id=(\S+)/.exec(prompt)?.[1], reply: '在笔记正文里哦' }] }));
    await svc.runRules({ source: 'dm' });
    const item = svc.queue().items[0];
    expect(item).toMatchObject({ kind: 'dm', state: 'pending', text: '在笔记正文里哦' });
    llm.mockResolvedValueOnce('{"reply":"加微信细聊","skip":false}');
    const r = await svc.rewriteQueueItem('dm', item.id);
    expect(r.issues).toContain('contact');
    expect(llm.mock.calls.at(-1)?.[2]).toBe('totalclaw/dm-model');
    svc.queueAct('approve', [{ kind: 'dm', id: item.id }], { text: '在笔记正文里哦' });
    await expect(svc.rewriteQueueItem('dm', item.id)).rejects.toThrow(/改回复/);
  });
  it('人设校验失败给可读的错误', () => {
    expect(() => svc.savePersona({ name: '', style: 'x' })).toThrow(CreatorHubError);
  });
});

export type { CreatorPlatformId };
