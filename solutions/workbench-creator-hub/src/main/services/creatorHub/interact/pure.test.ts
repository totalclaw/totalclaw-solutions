/**
 * 评论增强 / 规则 / 私信 · 纯函数：安全正则、草稿检查、规则匹配与文案模式、评论核对（层级 / 地区）、记录操作、私信核对。
 * 全部假数据，不碰真实账号与平台。
 */
import { describe, expect, it } from 'vitest';
import type { CreatorWork, PageCapture } from '../../../../shared/creatorHub/types';
import type { DmReply, ReplyRule, RichComment } from '../../../../shared/creatorHub/interact/types';
import { compileSafeRegex, safeTest } from './safeRegex';
import { checkDraft, normalizePersona, pickTemplate, renderTemplate } from './drafts';
import { buildQueue, compileRule, decideOutcome, matchRule, normalizeRule, queueStats, type MatchItem } from './rules';
import {
  filterComments, isOwnCommentsPage, isWorkPage, layoutXOf, mergeComments, normalizeSyncParams, removeComments, syncPlan,
  trimComments, verifyCommentItems, verifyLevel, exportRows,
} from './comments';
import { detectPinPrompt, inboxSummary, isDmPage, mergeInbox, verifyInbox, verifyThread } from './dm';
import { parseRelativeTime } from './text';
import { CREATOR_PLATFORMS } from '../../../../shared/creatorHub/platforms';

const NOW = new Date(2026, 11, 2, 12, 0, 0).getTime();
const def = (id: string) => CREATOR_PLATFORMS.find((p) => p.id === id)!;

describe('安全正则', () => {
  it('收常规写法，拒绝回溯炸弹与反向引用', () => {
    expect('re' in compileSafeRegex('多少钱|价格')).toBe(true);
    expect('re' in compileSafeRegex('^怎么(买|下单)')).toBe(true);
    expect(compileSafeRegex('(a+)+$')).toEqual({ error: 'nested' });
    expect(compileSafeRegex('(a*)*b')).toEqual({ error: 'nested' });
    expect(compileSafeRegex('((ab)+c)+')).toEqual({ error: 'nested' });
    expect(compileSafeRegex('(\\w)\\1')).toEqual({ error: 'backref' });
    expect(compileSafeRegex('[')).toEqual({ error: 'syntax' });
    expect(compileSafeRegex('x'.repeat(121))).toEqual({ error: 'too_long' });
    expect(compileSafeRegex('  ')).toEqual({ error: 'empty' });
  });
  it('静态查不出的指数回溯在逐级加长的实测里被拦下（不会卡死）', () => {
    const t0 = Date.now();
    const r = compileSafeRegex('^(a|aa)+$');
    expect(r).toEqual({ error: 'slow' });
    expect(Date.now() - t0).toBeLessThan(3000);
  });
  it('超时用注入的时钟判定', () => {
    let t = 0;
    const r = compileSafeRegex('abc', () => (t += 100));
    expect(r).toEqual({ error: 'slow' });
  });
  it('匹配时原文截断', () => {
    const r = compileSafeRegex('尾巴$');
    if (!('re' in r)) throw new Error('should compile');
    expect(safeTest(r.re, `${'啊'.repeat(2000)}尾巴`)).toBe(false);
    expect(safeTest(r.re, '有尾巴')).toBe(true);
  });
});

describe('草稿检查', () => {
  it('价格 / 站外联系 / 诱导互动 / 超长', () => {
    expect(checkDraft('谢谢喜欢～', { platform: 'douyin' }).issues).toEqual([]);
    expect(checkDraft('今天下单立减 30 元，包邮哦', { platform: 'douyin' }).issues).toContain('price');
    expect(checkDraft('加我微信 abc123 细聊', { platform: 'douyin' }).issues).toContain('contact');
    expect(checkDraft('电话 13812345678', { platform: 'douyin' }).issues).toContain('contact');
    expect(checkDraft('详情看 www.example.com', { platform: 'douyin' }).issues).toContain('contact');
    expect(checkDraft('求关注求点赞！', { platform: 'douyin' }).issues).toContain('bait');
    expect(checkDraft('Follow me for more and like and subscribe', { platform: 'youtube' }).issues).toContain('bait');
    expect(checkDraft('x'.repeat(101), { platform: 'douyin' }).issues).toContain('too_long');
    expect(checkDraft('x'.repeat(101), { platform: 'bilibili' }).issues).toEqual([]);
    expect(checkDraft('x'.repeat(50), { platform: 'bilibili', maxChars: 45 }).issues).toEqual(['too_long']);
    expect(checkDraft('  ', { platform: 'douyin' }).issues).toEqual(['empty']);
    // 同平台私信不算站外
    expect(checkDraft('方便的话私信我说说具体情况', { platform: 'douyin' }).issues).toEqual([]);
    // 按字符计数（表情不按两个算）
    expect(checkDraft('😀'.repeat(100), { platform: 'douyin' }).issues).toEqual([]);
  });
  it('模板渲染与固定挑选', () => {
    expect(renderTemplate('{author} 谢谢支持《{work}》', { author: '小明', work: '山野日记' })).toBe('小明 谢谢支持《山野日记》');
    expect(renderTemplate('{author}，谢谢', { author: '' })).toBe('谢谢');
    const a = pickTemplate(['一', '二', '三'], 'c1');
    expect(pickTemplate(['一', '二', '三'], 'c1')).toBe(a);
    expect(pickTemplate(['', ' '], 'c1')).toBe('');
  });
  it('自定义人设校验', () => {
    expect(() => normalizePersona({ name: '', style: 'x' }, NOW)).toThrow();
    const p = normalizePersona({ name: '店长', style: '热情', maxChars: 999, lang: 'xx' }, NOW);
    expect(p.maxChars).toBe(300);
    expect(p.lang).toBe('auto');
    expect(p.id.startsWith('c-')).toBe(true);
  });
});

const ctx = {
  now: NOW,
  workTitleOf: (_p: string, id: string) => (id === 'w1' ? '山野日记' : id === 'w2' ? '城市夜跑' : undefined),
  personaIds: ['natural', 'service', 'xhs', 'bili', 'global'],
};
const baseRule = { platform: 'douyin', source: 'comments', match: 'any', include: ['多少钱', '怎么买'], textMode: 'template', templates: ['{author} 感谢关心，细节请私信说明哦'] };

describe('规则校验', () => {
  it('补齐默认值', () => {
    const r = normalizeRule(baseRule, ctx);
    expect(r.id).toMatch(/^r-[a-f0-9]{12}$/);
    expect(r.level).toBe('all');
    expect(r.enabled).toBe(true);
    expect(r.cooldownMin).toBe(0);
  });
  it('不合格的规则说人话拒绝', () => {
    expect(() => normalizeRule({ ...baseRule, platform: 'wxchannels' }, ctx)).toThrow(/没有评论回复规则/);
    expect(() => normalizeRule({ ...baseRule, source: 'dm', platform: 'douyin' }, ctx)).toThrow(/私信规则/);
    expect(() => normalizeRule({ ...baseRule, match: 'regex', include: ['(a+)+'] }, ctx)).toThrow(/量词套量词/);
    expect(() => normalizeRule({ ...baseRule, templates: [] }, ctx)).toThrow(/模板/);
    expect(() => normalizeRule({ ...baseRule, templates: ['加我微信聊'] }, ctx)).toThrow(/草稿检查/);
    expect(() => normalizeRule({ ...baseRule, scope: 'works', works: ['nope'] }, ctx)).toThrow(/指定作品/);
    expect(() => normalizeRule({ ...baseRule, model: 'bad model' }, ctx)).toThrow(/模型/);
  });
  it('指定作品只收本账号作品列表里有的', () => {
    const r = normalizeRule({ ...baseRule, scope: 'works', works: ['w1', 'zzz', { id: 'w2' }] }, ctx);
    expect(r.works).toEqual([{ id: 'w1', title: '山野日记' }, { id: 'w2', title: '城市夜跑' }]);
  });
});

const item = (over: Partial<MatchItem> = {}): MatchItem => ({ id: 'c1', platform: 'douyin', kind: 'comment', author: '阿花', text: '这个多少钱呀', fetchedAt: NOW, level: 'top', workId: 'w1', workTitle: '山野日记', ...over });

describe('规则匹配', () => {
  const mctx = { now: NOW, recentWorks: [{ id: 'w1', title: '山野日记' }, { id: 'w2', title: '城市夜跑' }, { id: 'w3', title: '旧作' }] };
  it('任意词 / 全部词 / 排除词 / 正则', () => {
    const any = compileRule(normalizeRule(baseRule, ctx));
    expect(matchRule(any, item(), mctx)).toEqual({ ok: true });
    expect(matchRule(any, item({ text: '拍得真好' }), mctx)).toEqual({ ok: false, reason: 'include' });
    const all = compileRule(normalizeRule({ ...baseRule, match: 'all', include: ['多少', '钱'] }, ctx));
    expect(matchRule(all, item(), mctx).ok).toBe(true);
    expect(matchRule(all, item({ text: '多少人去过' }), mctx).ok).toBe(false);
    const ex = compileRule(normalizeRule({ ...baseRule, exclude: ['呀'] }, ctx));
    expect(matchRule(ex, item(), mctx)).toEqual({ ok: false, reason: 'exclude' });
    const re = compileRule(normalizeRule({ ...baseRule, match: 'regex', include: ['^这个.{0,3}钱'] }, ctx));
    expect(matchRule(re, item(), mctx).ok).toBe(true);
    // 全角 / 大小写归一
    const en = compileRule(normalizeRule({ ...baseRule, platform: 'youtube', include: ['PRICE'] }, ctx));
    expect(matchRule(en, item({ platform: 'youtube', text: 'what is the price？' }), mctx).ok).toBe(true);
  });
  it('层级 / 字数 / 时效 / 作品范围', () => {
    const top = compileRule(normalizeRule({ ...baseRule, level: 'top' }, ctx));
    expect(matchRule(top, item({ level: 'reply' }), mctx)).toEqual({ ok: false, reason: 'level' });
    expect(matchRule(top, item({ level: undefined }), mctx)).toEqual({ ok: false, reason: 'level' });
    const len = compileRule(normalizeRule({ ...baseRule, minLength: 10 }, ctx));
    expect(matchRule(len, item(), mctx)).toEqual({ ok: false, reason: 'length' });
    const age = compileRule(normalizeRule({ ...baseRule, maxAgeHours: 24 }, ctx));
    expect(matchRule(age, item({ time: '3天前' }), mctx)).toEqual({ ok: false, reason: 'age' });
    expect(matchRule(age, item({ time: '5小时前' }), mctx).ok).toBe(true);
    const recent2 = compileRule(normalizeRule({ ...baseRule, recentWorks: 2 }, ctx));
    expect(matchRule(recent2, item({ workId: 'w3', workTitle: '旧作' }), mctx)).toEqual({ ok: false, reason: 'work' });
    // 列表页的评论只有作品标题：按标题对
    expect(matchRule(recent2, item({ workId: undefined, workTitle: '城市夜跑' }), mctx).ok).toBe(true);
    const works = compileRule(normalizeRule({ ...baseRule, scope: 'works', works: ['w2'] }, ctx));
    expect(matchRule(works, item(), mctx)).toEqual({ ok: false, reason: 'work' });
  });
  it('私信冷却', () => {
    const dm = compileRule(normalizeRule({ ...baseRule, platform: 'xiaohongshu', source: 'dm', cooldownMin: 60 }, ctx));
    expect(matchRule(dm, item({ platform: 'xiaohongshu', kind: 'dm', lastDraftAt: NOW - 10 * 60_000 }), mctx)).toEqual({ ok: false, reason: 'cooldown' });
    expect(matchRule(dm, item({ platform: 'xiaohongshu', kind: 'dm', lastDraftAt: NOW - 61 * 60_000 }), mctx).ok).toBe(true);
    expect(matchRule(dm, item({ platform: 'xiaohongshu', kind: 'comment' }), mctx)).toEqual({ ok: false, reason: 'source' });
  });
});

describe('文案模式', () => {
  const check = (t: string) => checkDraft(t, { platform: 'douyin' }).issues;
  it('四种模式的回退', () => {
    const good = { text: '谢谢你的喜欢' };
    const bad = { text: '加微信 abc 详聊' };
    const fail = { error: 'timeout' };
    expect(decideOutcome('template', good, '模板回复', check)).toMatchObject({ kind: 'draft', text: '模板回复', origin: 'template' });
    expect(decideOutcome('ai_fallback', good, '模板回复', check)).toMatchObject({ kind: 'draft', text: '谢谢你的喜欢', origin: 'ai' });
    expect(decideOutcome('ai_fallback', bad, '模板回复', check)).toMatchObject({ kind: 'draft', text: '模板回复', origin: 'template' });
    expect(decideOutcome('ai_fallback', fail, '模板回复', check)).toMatchObject({ kind: 'draft', origin: 'template' });
    expect(decideOutcome('ai_draft', fail, '模板回复', check)).toMatchObject({ kind: 'manual', text: '' });
    expect(decideOutcome('ai_draft', bad, '', check)).toMatchObject({ kind: 'manual' });
    expect(decideOutcome('ai_skip', fail, '', check)).toMatchObject({ kind: 'skip' });
    expect(decideOutcome('ai_skip', good, '', check)).toMatchObject({ kind: 'draft' });
  });
  it('模型判断不宜回复时不拿模板去回广告', () => {
    expect(decideOutcome('ai_fallback', { skip: true }, '模板回复', check)).toMatchObject({ kind: 'manual', text: '' });
    expect(decideOutcome('ai_skip', { skip: true }, '模板回复', check)).toMatchObject({ kind: 'skip' });
  });
});

describe('审核队列汇出', () => {
  it('评论与私信按状态归集', () => {
    const comments = [
      { id: 'a', platform: 'douyin', author: 'x', text: 't', fetchedAt: 1, status: 'drafted', draft: 'd', ruleId: 'r1' },
      { id: 'b', platform: 'douyin', author: 'x', text: 't', fetchedAt: 2, status: 'new', ruleId: 'r1' },
      { id: 'c', platform: 'douyin', author: 'x', text: 't', fetchedAt: 3, status: 'approved', final: 'f', ruleId: 'r1' },
      { id: 'd', platform: 'douyin', author: 'x', text: 't', fetchedAt: 4, status: 'skipped', ruleId: 'r1' },
      { id: 'e', platform: 'douyin', author: 'x', text: 't', fetchedAt: 5, status: 'drafted', draft: 'd' },
    ] as RichComment[];
    const replies = [{ id: 'r', convId: 'c1', platform: 'xiaohongshu', name: 'n', source: 's', draft: 'hi', state: 'drafted', origin: 'ai', issues: [], createdAt: 9, ruleId: 'r2' }] as DmReply[];
    const q = buildQueue(comments, replies);
    expect(q.map((x) => `${x.id}:${x.state}`)).toEqual(['r:pending', 'd:cancelled', 'c:approved', 'b:manual', 'a:pending']);
    expect(queueStats(q)).toMatchObject({ pending: 2, manual: 1, approved: 1, cancelled: 1, total: 5 });
  });
});

describe('页面时间', () => {
  it('相对时间与日期', () => {
    expect(parseRelativeTime('刚刚', NOW)).toBe(NOW);
    expect(parseRelativeTime('5分钟前', NOW)).toBe(NOW - 5 * 60_000);
    expect(parseRelativeTime('2h', NOW)).toBe(NOW - 2 * 3_600_000);
    expect(parseRelativeTime('3 days ago', NOW)).toBe(NOW - 3 * 86_400_000);
    expect(new Date(parseRelativeTime('昨天 09:30', NOW)!).getDate()).toBe(1);
    expect(new Date(parseRelativeTime('11-30', NOW)!).getMonth()).toBe(10);
    // 「12-25」在 12 月 2 日看是去年的
    expect(new Date(parseRelativeTime('12-25', NOW)!).getFullYear()).toBe(2025);
    expect(parseRelativeTime('2026-11-20', NOW)).toBe(new Date(2026, 10, 20, 12).getTime());
    expect(parseRelativeTime('3天前 · 广东', NOW)).toBe(NOW - 3 * 86_400_000);
    expect(parseRelativeTime('不知道', NOW)).toBeNull();
  });
});

const work = (id: string, title: string, publishedAt?: string, url?: string): CreatorWork => ({
  id, platform: 'douyin', title, ...(publishedAt ? { publishedAt } : {}), ...(url ? { url } : {}), metrics: {}, raw: {}, unverified: [], fetchedAt: NOW,
});

describe('逐作品读取计划（F02 / F04）', () => {
  it('按发布时间新到旧、只取有链接的、近 N 天、最多 N 条', () => {
    const works = [
      work('a', '旧作', '2026-10-01', 'https://www.douyin.com/video/111111'),
      work('b', '新作', '2026-12-01', 'https://www.douyin.com/video/222222'),
      work('c', '没链接', '2026-12-02'),
      work('d', '中间', '2026-11-28', 'https://www.douyin.com/video/333333'),
      work('e', '看不出时间', undefined, 'https://www.douyin.com/video/444444'),
    ];
    const p = syncPlan(works, normalizeSyncParams({ recentWorks: 3, lastDays: 7 }, 3), NOW);
    expect(p.map((x) => x.workId)).toEqual(['b', 'd', 'e']);
    expect(syncPlan(works, normalizeSyncParams({ recentWorks: 10, lastDays: 0 }, 3), NOW).map((x) => x.workId)).toEqual(['b', 'd', 'a', 'e']);
  });
  it('「最近几条作品」= 0：不逐条打开作品页（只读列表页）；负数按 0，超出按 20', () => {
    const works = [work('a', '有链接', '2026-12-01', 'https://www.douyin.com/video/111111')];
    const p = normalizeSyncParams({ recentWorks: 0, includeList: true }, 3);
    expect(p.recentWorks).toBe(0);
    expect(syncPlan(works, p, NOW)).toEqual([]);
    expect(normalizeSyncParams({ recentWorks: -3 }, 3).recentWorks).toBe(0);
    expect(normalizeSyncParams({ recentWorks: 21 }, 3).recentWorks).toBe(20);
    expect(normalizeSyncParams({}, 3).recentWorks).toBe(5);
  });
  it('参数夹紧，自动间隔不低于风控方案下限', () => {
    const p = normalizeSyncParams({ recentWorks: 99, lastDays: -1, pageDepth: 9, intervalHours: 1 }, 3);
    expect(p).toMatchObject({ recentWorks: 20, lastDays: 0, pageDepth: 5, intervalHours: 3 });
    expect(normalizeSyncParams({ intervalHours: 7 }, 3).intervalHours).toBe(0);
  });
  it('作品页核对：同页或跳转后仍带作品 id', () => {
    const d = def('douyin');
    expect(isWorkPage(d, 'https://www.douyin.com/video/7300000000001', 'https://www.douyin.com/video/7300000000001?modal_id=1')).toBe(true);
    expect(isWorkPage(d, 'https://www.douyin.com/video/7300000000001', 'https://www.douyin.com/jingxuan?modal_id=7300000000001')).toBe(false);
    expect(isWorkPage(d, 'https://www.douyin.com/video/7300000000001', 'https://www.douyin.com/note/7300000000001')).toBe(true);
    expect(isWorkPage(d, 'https://www.douyin.com/video/7300000000001', 'https://evil.example.com/video/7300000000001')).toBe(false);
    expect(isOwnCommentsPage(d, 'https://creator.douyin.com/creator-micro/interactive/comment')).toBe(true);
    expect(isOwnCommentsPage(d, 'https://www.douyin.com/search/x')).toBe(false);
    expect(isOwnCommentsPage(def('twitter'), 'https://x.com/me/status/1', 'https://x.com/me')).toBe(true);
  });
});

const PAGE = (text: string, url = 'https://www.douyin.com/video/7300000000001'): PageCapture => ({ url, title: '', text, links: [] });

describe('评论核对（F03 层级 / 地区）', () => {
  const text = [
    '山野日记 全部评论 128',
    '阿花',
    '这个地方在哪里呀',
    '2天前 · 广东',
    '回复',
    '山野日记作者',
    '回复 阿花：在云南大理',
    '1天前 · 云南',
    '小李',
    '拍得真好',
    'IP属地：北京',
  ].join('\n');
  it('正文对不上丢弃；层级按页面文字核对；地区要挨着标签', () => {
    const raw = [
      { author: '阿花', text: '这个地方在哪里呀', time: '2天前', level: 'top', region: '广东' },
      { author: '山野日记作者', text: '在云南大理', level: 'reply', replyTo: '阿花', region: '云南' },
      { author: '小李', text: '拍得真好', level: 'reply', region: '北京' },
      { author: '编的', text: '这条页面上没有', level: 'top' },
      { author: '阿花', text: '这个地方在哪里呀', region: '上海' },
    ];
    const v = verifyCommentItems(raw, PAGE(text), [], { title: '山野日记' });
    expect(v.dropped).toBe(1);
    expect(v.items).toHaveLength(3);
    expect(v.items[0]).toMatchObject({ author: '阿花', level: 'top', region: '广东', workTitle: '山野日记', time: '2天前' });
    expect(v.items[1]).toMatchObject({ level: 'reply', replyTo: '阿花', region: '云南' });
    // 模型说是回复、页面上没有依据 → 不标层级
    expect(v.items[2].level).toBeUndefined();
    expect(v.items[2].region).toBe('北京');
  });
  it('页面几何：缩进的行是楼中楼', () => {
    const layout: Array<[number, string]> = [[100, '阿花'], [100, '这个地方在哪里呀'], [148, '在云南大理'], [100, '拍得真好']];
    const raw = [
      { author: '阿花', text: '这个地方在哪里呀' },
      { author: '作者', text: '在云南大理' },
      { author: '小李', text: '拍得真好', level: 'reply' },
    ];
    const v = verifyCommentItems(raw, PAGE(text), layout);
    expect(v.items.map((x) => x.level)).toEqual(['top', 'reply', 'top']);
    expect(layoutXOf(layout, '在云南大理')).toBe(148);
  });
  it('正文自带「回复 @某某：」也算楼中楼', () => {
    expect(verifyLevel({ text: '回复 @阿花：谢谢', modelLevel: '', normalized: '回复 @阿花：谢谢' })).toBe('reply');
    expect(verifyLevel({ text: '谢谢', modelLevel: 'top', normalized: '谢谢' })).toBe('top');
  });
});

describe('评论记录（F05）', () => {
  const mk = (id: string, status: RichComment['status'], over: Partial<RichComment> = {}): RichComment => ({ id, platform: 'douyin', author: 'a', text: `t${id}`, fetchedAt: 1, status, ...over });
  it('并入：新增 / 只补字段 / 墓碑不加回', () => {
    const items: RichComment[] = [mk('old', 'approved', { author: '阿花', text: '你好' })];
    // 让已有那条的 id 与算法一致
    const idOf = (a: string, t: string) => mergeComments([], [{ author: a, text: t }], { platform: 'douyin', now: 1, via: 'list' }, new Set()).addedIds[0];
    items[0].id = idOf('阿花', '你好');
    const tomb = new Set([idOf('删过', '的评论')]);
    const r = mergeComments(items, [
      { author: '阿花', text: '你好', level: 'top', region: '广东' },
      { author: '新人', text: '第一次来' },
      { author: '删过', text: '的评论' },
    ], { platform: 'douyin', now: 5, via: 'work', workId: 'w1', workUrl: 'u' }, tomb);
    expect(r).toMatchObject({ added: 1, updated: 1, tombstoned: 1 });
    expect(items[0]).toMatchObject({ status: 'approved', level: 'top', region: '广东', workId: 'w1' });
    expect(items[1]).toMatchObject({ status: 'new', via: 'work', workId: 'w1' });
  });
  it('删除 / 按状态清理不碰「已确认待发出」，除非显式要求', () => {
    const items = [mk('1', 'new'), mk('2', 'approved'), mk('3', 'sent'), mk('4', 'sent', { platform: 'bilibili' })];
    expect(removeComments(items, { ids: ['1', '2'] }).removed).toEqual(['1']);
    expect(removeComments(items, { ids: ['2'], includeApproved: true }).removed).toEqual(['2']);
    expect(removeComments(items, { status: 'sent', platform: 'douyin' }).removed).toEqual(['3']);
    expect(removeComments(items, { status: 'bogus' }).removed).toEqual([]);
  });
  it('筛选', () => {
    const items = [mk('1', 'new', { level: 'top', region: '广东', workTitle: 'A' }), mk('2', 'drafted', { level: 'reply' }), mk('3', 'sent', { platform: 'bilibili' })];
    expect(filterComments(items, { status: 'todo' }).map((x) => x.id)).toEqual(['1', '2']);
    expect(filterComments(items, { level: 'reply' }).map((x) => x.id)).toEqual(['2']);
    expect(filterComments(items, { level: 'unknown' }).map((x) => x.id)).toEqual(['3']);
    expect(filterComments(items, { region: '广东', work: 'A' }).map((x) => x.id)).toEqual(['1']);
    expect(filterComments(items, { platform: 'bilibili' }).map((x) => x.id)).toEqual(['3']);
    expect(filterComments(items, { q: 't2' }).map((x) => x.id)).toEqual(['2']);
  });
  it('上限：先丢最早的已处理', () => {
    const many = Array.from({ length: 605 }, (_, i) => mk(String(i), i < 10 ? 'sent' : 'new', { fetchedAt: i }));
    const kept = trimComments(many);
    expect(kept).toHaveLength(600);
    expect(kept.some((x) => x.id === '0')).toBe(false);
    expect(kept.some((x) => x.id === '604')).toBe(true);
  });
  it('导出行带层级与地区', () => {
    const rows = exportRows([mk('1', 'new', { level: 'reply', region: '广东', replyTo: '阿花' })], (p) => p, () => '');
    expect(rows).toHaveLength(2);
    expect(rows[1]).toContain('广东');
    expect(rows[1]).toContain('阿花');
  });
});

describe('私信核对（H01 / H02 / H08）', () => {
  const page: PageCapture = {
    url: 'https://www.xiaohongshu.com/chat',
    title: '私信',
    text: ['消息', '阿花', '请问在哪里买的', '12:30', '3', '小李 123', '谢谢分享', '昨天', '路人甲', '你好', '11-28'].join('\n'),
    links: [['阿花', 'https://www.xiaohongshu.com/chat/abc'], ['外链', 'https://evil.example.com/chat']],
  };
  const isDm = (u: string) => isDmPage('xiaohongshu', u);
  it('会话名对不上丢弃；未读数要在会话附近以独立数字出现；链接只认私信区域里的', () => {
    const v = verifyInbox('xiaohongshu', [
      { name: '阿花', lastMessage: '请问在哪里买的', time: '12:30', unread: '3', url: 'https://www.xiaohongshu.com/chat/abc' },
      // 名字里的数字、时间里的数字都不能冒充未读
      { name: '小李 123', lastMessage: '谢谢分享', time: '昨天', unread: '123' },
      { name: '路人甲', lastMessage: '编的消息', unread: '5', url: 'https://evil.example.com/chat' },
      { name: '不存在', lastMessage: '你好' },
    ], page, isDm);
    expect(v.dropped).toBe(1);
    expect(v.items[0]).toMatchObject({ name: '阿花', unread: 3, url: 'https://www.xiaohongshu.com/chat/abc', time: '12:30' });
    expect(v.items[1].unread).toBe(0);
    expect(v.items[2]).toMatchObject({ name: '路人甲', unread: 0 });
    expect(v.items[2].lastMessage).toBeUndefined();
    expect(v.items[2].url).toBeUndefined();
  });
  it('「未读」字样算 1 条', () => {
    const p2 = { ...page, text: '阿花 新消息 未读 请问' };
    const v = verifyInbox('xiaohongshu', [{ name: '阿花', unread: '未读' }], p2, isDm);
    expect(v.items[0].unread).toBe(1);
  });
  it('并入与汇总只算最近一次看到的', () => {
    const m1 = mergeInbox([], 'xiaohongshu', [{ id: 'a', name: '阿花', unread: 2, lastMessage: 'x' }, { id: 'b', name: '小李', unread: 1 }], 100);
    const m2 = mergeInbox(m1.list, 'xiaohongshu', [{ id: 'a', name: '阿花', unread: 0, lastMessage: 'y' }], 200);
    expect(m2.changed).toBe(1);
    expect(m2.list.find((c) => c.id === 'a')).toMatchObject({ changedAt: 200, firstSeenAt: 100, unread: 0 });
    const s = inboxSummary(m2.list, { xiaohongshu: { at: 200 } });
    expect(s).toMatchObject({ conversations: 1, unread: 0 });
    expect(inboxSummary(m1.list, { xiaohongshu: { at: 100 } }).unread).toBe(3);
  });
  it('加密私信 PIN 提示', () => {
    expect(detectPinPrompt({ text: 'Enter Passcode to view your encrypted messages' }, 0)).toBe(true);
    expect(detectPinPrompt({ text: '输入 PIN 以恢复聊天记录' }, 0)).toBe(true);
    expect(detectPinPrompt({ text: `${'消息 '.repeat(500)}端到端加密` }, 12)).toBe(false);
    expect(detectPinPrompt({ text: '阿花 你好' }, 0)).toBe(false);
  });
  it('私信区域地址', () => {
    expect(isDmPage('bilibili', 'https://message.bilibili.com/#/whisper/mid123')).toBe(true);
    expect(isDmPage('bilibili', 'https://message.bilibili.com/#/reply')).toBe(false);
    expect(isDmPage('twitter', 'https://x.com/messages/123-456')).toBe(true);
    expect(isDmPage('twitter', 'https://x.com/home')).toBe(false);
    expect(isDmPage('douyin', 'http://127.0.0.1:9/douyin/dm', 'http://127.0.0.1:9')).toBe(true);
  });
  it('会话消息：正文要在页面上；靠右的是本人发的', () => {
    const p: PageCapture = { url: 'https://www.instagram.com/direct/t/1', title: '', text: '你好呀\n请问有货吗\n有的，可以看看橱窗', links: [] };
    const layout: Array<[number, string]> = [[40, '你好呀'], [40, '请问有货吗'], [600, '有的，可以看看橱窗'], [40, '对方']];
    const v = verifyThread([
      { from: 'them', text: '你好呀' },
      { from: 'them', text: '请问有货吗' },
      { from: 'them', text: '有的，可以看看橱窗' },
      { from: 'me', text: '编的' },
    ], p, layout, NOW);
    expect(v.dropped).toBe(1);
    expect(v.messages.map((m) => m.from)).toEqual(['them', 'them', 'me']);
  });
});

export type { ReplyRule };
