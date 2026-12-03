import { describe, expect, it } from 'vitest';
import {
  QuoteChecker, cleanPolished, fidelity, matchComments, numbersNotIn, polishChunks, renderShotsMd, renderViralMd, transcriptBlock,
  verifyFreeText, verifyRewrite, verifyShots, verifyViral, viralPrompt, type AnalyzeCtx,
} from './analyze';
import type { Segment } from './types';

// 假数据：一条虚构的口播
const SEGS: Segment[] = [
  { start: 0, end: 2.5, text: '你是不是也觉得早起特别难？' },
  { start: 2.5, end: 5, text: '我试了三十天，只靠一个办法。' },
  { start: 5, end: 9, text: '就是前一天晚上把闹钟放到客厅。' },
  { start: 9, end: 12, text: '第一周起床时间提前了40分钟。' },
  { start: 12, end: 14, text: '关注我，下期讲怎么早睡。' },
];

function ctx(extra: Partial<AnalyzeCtx> = {}): AnalyzeCtx {
  return { title: '早起的一个小办法', kind: 'video', segments: SEGS, timed: true, comments: ['闹钟放客厅真的有用', '我也试试'], outLang: '中文', ...extra };
}

describe('原话核对', () => {
  it('逐字稿或精校稿里有才算', () => {
    const qc = new QuoteChecker(SEGS, '我试了 30 天，只靠一个办法。');
    expect(qc.ok('把闹钟放到客厅')).toBe(true);
    expect(qc.ok('我试了 30 天')).toBe(true);
    expect(qc.ok('坚持一百天就能成功')).toBe(false);
    expect(qc.ok('是')).toBe(false);
  });
});

describe('爆款拆解核对', () => {
  it('钩子原话只认前 3 秒；段号转原话；评论只认读到的', () => {
    const { data, warnings } = verifyViral({
      hook: { summary: '反问引共鸣', quote: '你是不是也觉得早起特别难' },
      painPoints: [{ point: '早起难', quote: '早起特别难' }, { point: '编的', quote: '每天五点起床月入十万' }],
      structure: [{ part: '开头', summary: '提问', from: 0, to: 0 }, { part: '方法', summary: '给办法', from: 1, to: 2 }, { part: '坏的', from: 9, to: 12 }],
      shots: [{ scene: '闹钟特写', purpose: '展示', from: 2 }],
      comments: [{ comment: '闹钟放客厅真的有用', insight: '方法被验证' }, { comment: '博主太帅了', insight: '编的评论' }],
      takeaways: ['开头用反问', ''],
    }, ctx());
    expect(data.hook.quote).toBe('你是不是也觉得早起特别难');
    expect(data.painPoints).toEqual([{ point: '早起难', quote: '早起特别难' }, { point: '编的', quote: null }]);
    expect(data.structure.map((s) => [s.part, s.start, s.end])).toEqual([['开头', 0, 2.5], ['方法', 2.5, 9]]);
    expect(data.structure[1].text).toBe('我试了三十天，只靠一个办法。 就是前一天晚上把闹钟放到客厅。');
    expect(data.shots[0].text).toBe('就是前一天晚上把闹钟放到客厅。');
    expect(data.comments).toEqual([{ comment: '闹钟放客厅真的有用', insight: '方法被验证' }]);
    expect(data.takeaways).toEqual(['开头用反问']);
    expect(warnings.join('|')).toMatch(/1 处引用/);
    expect(warnings.join('|')).toMatch(/1 处段号/);
    expect(warnings.join('|')).toMatch(/1 条评论/);
  });
  it('钩子引了第 4 秒以后的话 → 去掉', () => {
    const { data } = verifyViral({ hook: { summary: 'x', quote: '把闹钟放到客厅' } }, ctx());
    expect(data.hook.quote).toBeNull();
  });
  it('模型返回乱的也不抛', () => {
    expect(verifyViral(null, ctx()).data.structure).toEqual([]);
    expect(verifyViral({ structure: 'x', shots: [null], comments: {} }, ctx()).data.shots).toEqual([]);
  });
  it('Markdown 带时间与原话', () => {
    const { data } = verifyViral({ hook: { summary: '反问', quote: '早起特别难' }, structure: [{ part: '开头', summary: '提问', from: 0 }] }, ctx());
    const md = renderViralMd(data, true);
    expect(md).toContain('「早起特别难」');
    expect(md).toContain('| 开头 | 0:00–0:02 | 提问 | 你是不是也觉得早起特别难？ |');
  });
});

describe('分镜表', () => {
  it('补齐漏掉的段落、丢掉重叠的，原话一句不少', () => {
    const { data, warnings } = verifyShots({ shots: [{ shot: '近景', scene: '对镜头', from: 1, to: 2 }, { shot: '特写', from: 2, to: 3 }, { from: 4 }] }, SEGS);
    expect(data.shots.map((r) => [r.from, r.to, r.shot])).toEqual([[0, 0, ''], [1, 2, '近景'], [3, 3, ''], [4, 4, '']]);
    expect(data.shots.map((r) => r.text).join(' ')).toBe(SEGS.map((s) => s.text).join(' '));
    expect(warnings).toHaveLength(1);
    expect(renderShotsMd(data.shots, true).split('\n')).toHaveLength(6);
  });
});

describe('改写核对', () => {
  it('只收要的平台、数字原文没有的标出来', () => {
    const src = `${SEGS.map((s) => s.text).join('')}`;
    const { data, warnings } = verifyRewrite({
      versions: [
        { platform: 'douyin', title: '早起秘诀', body: '我试了三十天，第一周提前了40分钟', tags: ['#早起', '自律'] },
        { platform: 'xiaohongshu', title: '早起', body: '95%的人都不知道' },
        { platform: 'weibo', title: '不要的', body: 'x' },
        { platform: 'douyin', title: '重复的', body: 'y' },
      ],
    }, ['douyin', 'xiaohongshu', 'tiktok'], src, (p) => p.toUpperCase());
    expect(data.versions.map((v) => v.platform)).toEqual(['douyin', 'xiaohongshu']);
    expect(data.versions[0].tags).toEqual(['早起', '自律']);
    expect(data.versions[0].unverifiedNumbers).toEqual([]);
    expect(data.versions[1].unverifiedNumbers).toEqual(['95%']);
    expect(warnings.join('|')).toContain('XIAOHONGSHU');
    expect(warnings.join('|')).toContain('TIKTOK');
  });
  it('数字：一位数不算，千分位与小数照认', () => {
    expect(numbersNotIn('3 个方法，涨粉 1,200，转化 2.5%', '涨粉1200')).toEqual(['2.5%']);
    expect(numbersNotIn('提前 40 分钟', '提前了40分钟')).toEqual([]);
  });
});

describe('自定义预设（自由文本）', () => {
  it('「」里对不上的原话删掉换标记', () => {
    const qc = new QuoteChecker(SEGS);
    const r = verifyFreeText('开头「你是不是也觉得早起特别难」很好；结尾「三连走起」一般。', qc, SEGS.map((s) => s.text).join(''));
    expect(r.text).toBe('开头「你是不是也觉得早起特别难」很好；结尾〔引文未核实，已删除〕一般。');
    expect(r.warnings).toHaveLength(1);
  });
});

describe('精校', () => {
  it('重合度：改标点高，改写低', () => {
    const raw = '我试了三十天只靠一个办法就是前一天晚上把闹钟放到客厅';
    expect(fidelity(raw, '我试了三十天，只靠一个办法：就是前一天晚上，把闹钟放到客厅。')).toBeGreaterThan(0.95);
    expect(fidelity(raw, '坚持早起的人都有一个共同点，那就是自律和目标感。')).toBeLessThan(0.2);
    expect(fidelity(raw, '')).toBe(0);
  });
  it('分批按段落、去掉开场白与围栏', () => {
    const chunks = polishChunks(SEGS, 30);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.join('\n')).toBe(SEGS.map((s) => s.text).join('\n'));
    expect(cleanPolished('```text\n以下是精校后的文案：\n第一段\n\n\n\n第二段\n```')).toBe('第一段\n\n第二段');
  });
});

describe('评论匹配（L08）', () => {
  it('标题对得上、同平台、去重、点赞优先', () => {
    const items = [
      { platform: 'douyin', workTitle: '早起的一个小办法', text: '有用', fetchedAt: 1 },
      { platform: 'douyin', workTitle: '早起的一个小办法', text: '赞多的', likes: 99, fetchedAt: 0 },
      { platform: 'douyin', workTitle: '早起的一个小办法 #自律', text: '有用', fetchedAt: 2 },
      { platform: 'xiaohongshu', workTitle: '早起的一个小办法', text: '别的平台' },
      { platform: 'douyin', workTitle: '完全不相关的作品', text: '不相关' },
    ];
    expect(matchComments(items, '早起的一个小办法', 'douyin')).toEqual(['赞多的', '有用']);
    expect(matchComments(items, '', 'douyin')).toEqual([]);
  });
});

describe('提示词', () => {
  it('带段号与时间、评论只给读到的', () => {
    const p = viralPrompt(ctx());
    expect(p).toContain('#0 [0:00-0:02] 你是不是也觉得早起特别难？');
    expect(p).toContain('闹钟放客厅真的有用');
    expect(transcriptBlock(SEGS, false)).toContain('#1 我试了三十天');
  });
});
