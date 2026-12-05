import { describe, expect, it } from 'vitest';
import type { MmSegment } from '../../../../shared/meetingMgmt/types';
import {
  acceptProofreadText,
  parseGlossary,
  revertUnbackedSentences,
  normalizeSpokenNumbersZh,
  parseCnDecimal,
  proofreadSegments,
  stripAsrArtifacts,
  transferPunctuation,
} from './proofread';

describe('stripAsrArtifacts', () => {
  it('去掉模型泄漏标签、极端复读与口吃', () => {
    expect(stripAsrArtifacts('还有一个这个啊<sil>然后的话<unk>继续<|zh|>')).toBe('还有一个这个啊然后的话继续');
    expect(stripAsrArtifacts('我们都都都都是可以的')).toBe('我们都是可以的');
    expect(stripAsrArtifacts('系好您的安全带系好您的安全带系好您的安全带')).toBe('系好您的安全带');
    // 正常中文叠词不受影响
    expect(stripAsrArtifacts('大家慢慢看看，哈哈哈哈')).toBe('大家慢慢看看，哈');
    expect(stripAsrArtifacts('大家慢慢看看，哈哈哈')).toBe('大家慢慢看看，哈哈哈');
    // 连续数字与省略号绝不能被复读压缩误伤
    expect(stripAsrArtifacts('金额1000000元，热线88888888，进度......正常')).toBe('金额1000000元，热线88888888，进度......正常');
  });

  it('去掉中文发言里 FireRedASR2 偶发的连续全大写英文幻听，保留正常缩写和纯英文句', () => {
    expect(stripAsrArtifacts("IT'S CALLED PANDORA COVID EXAMPLE UM UM 可能比较差的点都有")).toBe('可能比较差的点都有');
    expect(stripAsrArtifacts('A GOOD EXAMPLE OF THIS 我们继续看下一个议题')).toBe('我们继续看下一个议题');
    // 正常中英混说缩写全部保留
    expect(stripAsrArtifacts('现在做 AI 私域，OK 没问题，MES ERP 对接，API SDK URL 三个接口')).toBe('现在做 AI 私域，OK 没问题，MES ERP 对接，API SDK URL 三个接口');
    // 纯英文句不动
    expect(stripAsrArtifacts('THANK YOU FOR JOINING THIS MEETING')).toBe('THANK YOU FOR JOINING THIS MEETING');
    // 含大量撇号的异常输入不触发正则回溯（线性时间）
    const t0 = Date.now();
    expect(stripAsrArtifacts(`中文测试 ${"A'".repeat(200)}Ax`)).toContain('中文测试');
    expect(Date.now() - t0).toBeLessThan(200);
  });
});

describe('normalizeSpokenNumbersZh', () => {
  it('解析中文整数与小数并规整比例、百分点与明确钟点', () => {
    expect(parseCnDecimal('八点九八')).toBe('8.98');
    expect(parseCnDecimal('零点零五')).toBe('0.05');
    expect(parseCnDecimal('六十五')).toBe('65');
    expect(normalizeSpokenNumbersZh('整体漏扫率在百分之八点九八，环比上升千分之零点五，差了三个百分点，从万分之十七降到万分之十三'))
      .toBe('整体漏扫率在8.98%，环比上升0.5‰，差了3个百分点，从万分之17降到万分之13');
    // 连续两个「百分之」绝不能贪婪吞掉后一个「百」
    expect(normalizeSpokenNumbersZh('占比超过了百分之六十五百分之七十五')).toBe('占比超过了65%75%');
    expect(normalizeSpokenNumbersZh('百分之百达标')).toBe('100%达标');
    expect(normalizeSpokenNumbersZh('五点钟之后卸下来，四点半回来，晚上九点钟的报告，十点零五分开始'))
      .toBe('5点钟之后卸下来，4点半回来，晚上9点钟的报告，10点05分开始');
  });

  it('绝不误改惯用语和含「点」的非钟点词', () => {
    const safe = '百分百达标，万一有问题，差一点就超时，我们网点有三个重点和特点，一点点改进';
    expect(normalizeSpokenNumbersZh(safe)).toBe(safe);
    // 概数区间、序数与时长表达（「一点五分钟 / 一点半小时」等）绝不误改
    const edge = '差了两三个百分点，大约百分之二三，一两点钟再说，两三点钟联系，第一点十分重要，这两点十分明显，第一点半小时讲完，大概一点五分钟就跑完，会议推迟了三点五分钟，大约一点十分钟后结束，花了一点半小时';
    expect(normalizeSpokenNumbersZh(edge)).toBe(edge);
    expect(parseCnDecimal('二三')).toBeNull();
    // 有明确时间语境的「晚上十点十分」仍正常规整
    expect(normalizeSpokenNumbersZh('晚上十点十分开始开会')).toBe('晚上10点10分开始开会');
  });

  it('数字后面紧跟的词不被吞进数字里：「九十一定」是 90% + 一定，「五十两个月」是 50% + 两个月', () => {
    expect(normalizeSpokenNumbersZh('良率百分之九十一定要保持')).toBe('良率90%一定要保持');
    expect(normalizeSpokenNumbersZh('百分之八十一般没问题')).toBe('80%一般没问题');
    expect(normalizeSpokenNumbersZh('降了百分之五十两个月内补回来')).toBe('降了50%两个月内补回来');
    expect(normalizeSpokenNumbersZh('这批占百分之二十一共三百台')).toBe('这批占20%一共三百台');
    expect(normalizeSpokenNumbersZh('千分之十五一直没动，万分之三十一个月统计一次')).toBe('15‰一直没动，万分之30一个月统计一次');
    // 真的是 91 / 81 / 21：后面不是「一」开头的词，照常
    expect(normalizeSpokenNumbersZh('良率百分之九十一，比上月高')).toBe('良率91%，比上月高');
    expect(normalizeSpokenNumbersZh('百分之八十一的人到了，百分之二十一左右')).toBe('81%的人到了，21%左右');
    expect(normalizeSpokenNumbersZh('百分之九十一点五')).toBe('91.5%');
    // 只有一个字的不拆
    expect(normalizeSpokenNumbersZh('只有百分之一，百分之两左右')).toBe('只有1%，2%左右');
  });

  it('口语省位按实际意思换：「百分之一百二」是 120%；带量级的约数「七八十」「二三十」不换', () => {
    expect(normalizeSpokenNumbersZh('完成率百分之一百二，去年是百分之一百零二')).toBe('完成率120%，去年是102%');
    expect(normalizeSpokenNumbersZh('涨了百分之一百五十，另一条线百分之一百五')).toBe('涨了150%，另一条线150%');
    expect(parseCnDecimal('一千五')).toBe('1500');
    expect(parseCnDecimal('三万六')).toBe('36000');
    expect(parseCnDecimal('一百零二')).toBe('102');
    expect(parseCnDecimal('一百二十')).toBe('120');
    const approx = '大概百分之七八十，差了二三十个百分点，千分之三四十';
    expect(normalizeSpokenNumbersZh(approx)).toBe(approx);
    expect(parseCnDecimal('七八十')).toBeNull();
    expect(parseCnDecimal('三四百')).toBeNull();
  });
});

describe('校对护栏：不带单位的数按位置核对、串段按顺序比', () => {
  it('「十二月十五号」被改成「12月5号」：原文别处有个「五」也不放过，这一句退回原文，别的句子的纠错照留', () => {
    const orig = '采购部负责在十二月十五号前到货。然后这边安排五个人去验收，签收单要拍照。';
    const cand = '采购部负责在12月5号前到货。然后这边安排5个人去验收，签收单要拍照留存。';
    const r = revertUnbackedSentences(orig, cand)!;
    expect(r.reverted).toBe(1);
    expect(r.text).toContain('十二月十五号');
    expect(r.text).not.toContain('12月5号');
    expect(r.text).toContain('安排5个人去验收，签收单要拍照留存');
    // 写对了的（15 号）照收
    const ok = revertUnbackedSentences(orig, '采购部负责在12月15号前到货。然后这边安排5个人去验收，签收单要拍照。')!;
    expect(ok.reverted).toBe(0);
    // 辅助转写里有这个数（同一句被另一个引擎听成 5 号）：两个引擎各有依据，照旧放行
    expect(revertUnbackedSentences(orig, cand, '采购部负责在12月5号前到货，然后这边安排5个人去验收。')!.reverted).toBe(0);
  });

  it('模型把别的段的内容填到了这一段（常用字都有，顺序完全对不上）：不收；正常的纠错（改几个字、加标点）照收', () => {
    const orig = '我们这边的测试环境已经搭好了下周一开始第一轮回归的话是没有问题的';
    const shifted = '是的我们下周的环境问题已经没有了，第一个开始搭的是这边的测试。';
    expect(acceptProofreadText(orig, shifted)).toBeNull();
    const other = '销售部反馈的是客户希望月底之前能拿到样机，价格的话还要再谈一轮。';
    expect(acceptProofreadText(orig, other)).toBeNull();
    const good = '我们这边的测试环境已经搭好了，下周一开始第一轮回归的话，是没有问题的。';
    expect(acceptProofreadText(orig, good)).toBe(good);
    const fixed = '我们这边的测试环境已经搭好了，下周一开始第一轮回归是没有问题的。';
    expect(acceptProofreadText(orig, fixed)).toBe(fixed);
  });
});

describe('transferPunctuation', () => {
  it('把并行 SenseVoice 的标点精准迁到无标点 FireRedASR2 文本上', () => {
    const fr = '先说好不是说要靠 AI 在朋友圈刷屏卖货而是红利的底层逻辑一模一样门槛不高依托社交关系个体和小团队都能下场早进场的人更容易吃到增量';
    const sv = '先说好，不是说要靠AI在朋友圈刷屏卖货，而是红利的底层逻辑一模一样，门槛不高，依托社交关系，个体和小团队都能下场。早进场的人更容易吃到增量。';
    const out = transferPunctuation(fr, sv);
    expect(out).toContain('先说好，不是说要靠 AI 在朋友圈刷屏卖货，而是红利的底层逻辑一模一样，门槛不高，依托社交关系，个体和小团队都能下场。早进场的人更容易吃到增量。');
  });

  it('同音错字紧邻标点时通过两侧锚点内插迁移，且不破坏小数或已有标点', () => {
    const fr = '他现在是按件数我们是按票来算占比超过了8.9%我们需要尽快处理';
    const sv = '他现在是按件速，我们是按票来算，占比超过了8.9%，我们需要尽快处理。';
    const out = transferPunctuation(fr, sv);
    expect(out).toBe('他现在是按件数，我们是按票来算，占比超过了8.9%，我们需要尽快处理。');
    // 主转写已有标点时保持原样
    const already = '今天开个短会，主要对齐两件事。第一件是设备到货，第二件是试产准备。';
    expect(transferPunctuation(already, sv)).toBe(already);
    // 辅助转写结尾有错字/少字时，句末句号只落在真正结尾，绝不在最后两字中间硬插「百。分比。」
    expect(transferPunctuation('我们就会给予您该项目的总和百分比', '我们就会给予你该项目的总额百比分成。'))
      .toBe('我们就会给予您该项目的总和百分比。');
    // 两者完全不相关时不乱插标点
    expect(transferPunctuation('今天讨论新线设备到货和安装进度情况', '完全不相关的另一段文字，这里有逗号，还有句号。'))
      .toBe('今天讨论新线设备到货和安装进度情况');
    // 主转写长文本只有稀疏 1 个标点时，仍从辅助转写补齐其余断句标点
    const sparse = '第一项讨论产线设备验收时间安排第二项核对供应商报价细节，第三项明确下周试产责任人和交付节点第四项同步华东仓备料进度';
    const dense = '第一项讨论产线设备验收时间安排，第二项核对供应商报价细节，第三项明确下周试产责任人和交付节点，第四项同步华东仓备料进度。';
    expect(transferPunctuation(sparse, dense)).toBe(dense);
    // >500 字长段（走 banded 对齐）且中间局部改词：精准迁移且不乱跳插标点
    const unitFr = '今天主要核对各车间设备到货时间与现场安装进度确保试产按期推进';
    const unitSv = '今天主要核对各车间设备到货时间与现场安装进度，确保试产按期推进。';
    const longFr = Array.from({ length: 18 }, () => unitFr).join('');
    const longSv = Array.from({ length: 18 }, () => unitSv).join('');
    const longOut = transferPunctuation(longFr, longSv);
    expect(longOut.length).toBeGreaterThan(500);
    expect((longOut.match(/[，。]/g) || []).length).toBe(36);
  });
});

describe('acceptProofreadText 护栏', () => {
  it('接受正常的标点恢复、同音纠错、双模型融合与数字规整', () => {
    const ok = acceptProofreadText(
      '在宿舍还搬车我们现在看速腾流仓的占比超过了65%',
      '在速腾的班车，我们现在看速腾留仓的占比超过了65%。',
      '那速腾的班车，我们现在看速腾刘仓的占比超过了65%。',
      'zh',
    );
    expect(ok).toBe('在速腾的班车，我们现在看速腾留仓的占比超过了65%。');
    // 支持口语省位数字与中文数字转阿拉伯（含万/千尾数与时钟冒号格式）
    expect(acceptProofreadText('预算一百五左右，第三点先跳过', '预算150左右，第3点先跳过。')).toBe('预算150左右，第3点先跳过。');
    expect(acceptProofreadText('项目预算二十五万左右', '项目预算25万左右。')).toBe('项目预算25万左右。');
    expect(acceptProofreadText('明天十点三十分准时评审', '明天10:30准时评审。')).toBe('明天10:30准时评审。');
  });

  it('拦截摘要缩水、凭空扩写、编造数字、串段错位与元说明泄漏', () => {
    const orig = '我们今天主要讨论班车交接和留仓问题，首先请东莞的何品良介绍一下本周的留仓数据和网点签收情况。';
    // 摘要缩水
    expect(acceptProofreadText(orig, '讨论班车交接和留仓。')).toBeNull();
    // 凭空扩写
    expect(acceptProofreadText('我们下周三发货', '我们下周三上午九点准时安排物流从华东仓库发出全部六台贴片机设备并通知收货人。')).toBeNull();
    // 编造数字
    expect(acceptProofreadText('整体漏扫率有所上升，需要重点关注C仓中转。', '整体漏扫率上升到12.5%，需要重点关注C仓中转。')).toBeNull();
    // 串段错位（与原文几乎无字面重合）
    expect(acceptProofreadText(orig, '设备厂家昨天回复首批两台贴片机下周三发货，回流焊炉报价还在沟通中。')).toBeNull();
    // 元说明泄漏
    expect(acceptProofreadText('我们今天开会讨论一下', '校对后：我们今天开会讨论一下。')).toBeNull();
  });
});

describe('proofreadSegments', () => {
  const segs: MmSegment[] = [
    { id: 'seg_1', start: 0, end: 15, speakerLabel: 'S1', text: '各个职能部门也有参加还要求杨总负责后下会议记录' },
    { id: 'seg_2', start: 16, end: 35, speakerLabel: 'S2', text: '整体的漏水率是在8.98%环比上升0.5‰' },
  ];

  it('带会议上下文与参考转写批量校对，且不写 originalText（保留给人工编辑标记）', async () => {
    let seenPrompt = '';
    const r = await proofreadSegments({
      segments: segs,
      altTexts: ['各个职能部门也有参加，还应请杨总负责做下会议记录。', '整体的漏扫率是在8.9‰，环比上升0.5‰。'],
      speakerNames: { S1: '杨总', S2: '罗雄菲' },
      meetingTitle: '速腾会议记录',
      projectName: '华南营运例会',
      attendeeNames: ['杨总', '罗雄菲'],
      deptNames: ['品控部', '操作部'],
      lang: 'zh',
      llm: async (p) => {
        seenPrompt = p;
        return JSON.stringify({
          items: [
            { id: 1, text: '各个职能部门也有参加，还要求杨总负责做下会议记录。' },
            { id: 2, text: '整体的漏扫率是在8.9‰，环比上升0.5‰。' },
          ],
        });
      },
    });
    expect(seenPrompt).toContain('Meeting: 速腾会议记录');
    expect(seenPrompt).toContain('Departments: 品控部、操作部');
    expect(seenPrompt).toContain('[参考]: 各个职能部门也有参加，还应请杨总负责做下会议记录。');
    expect(r.llmAvailable).toBe(true);
    expect(r.corrected).toBe(2);
    expect(r.rejected).toBe(0);
    expect(r.segments[0]!.text).toBe('各个职能部门也有参加，还要求杨总负责做下会议记录。');
    expect(r.segments[1]!.text).toBe('整体的漏扫率是在8.9‰，环比上升0.5‰。');
    expect(r.segments.every(s => s.originalText === undefined)).toBe(true);
  });

  it('单段未过护栏仅回落该段；模型不可用时首批即快退', async () => {
    const r = await proofreadSegments({
      segments: segs,
      speakerNames: { S1: 'S1', S2: 'S2' },
      llm: async () => JSON.stringify({
        items: [
          { id: 1, text: '各个职能部门也有参加，还要求杨总负责做下会议记录。' },
          { id: 2, text: '整体漏扫率达到99.9%，上升50‰。' }, // 编造数字 → 拒收
        ],
      }),
    });
    expect(r.corrected).toBe(1);
    expect(r.rejected).toBe(1);
    expect(r.segments[0]!.text).toBe('各个职能部门也有参加，还要求杨总负责做下会议记录。');
    expect(r.segments[1]!.text).toBe(segs[1]!.text);

    // 模型不可用（多批次场景）：只调 1 次即快退
    let calls = 0;
    const many: MmSegment[] = Array.from({ length: 40 }, (_, k) => ({
      id: `s${k}`, start: k * 10, end: k * 10 + 8, speakerLabel: 'S1', text: '这是一段用于测试批量校对快退机制的会议发言内容。'.repeat(3),
    }));
    const off = await proofreadSegments({
      segments: many,
      speakerNames: { S1: 'S1' },
      llm: async () => { calls++; return null; },
    });
    expect(calls).toBe(1);
    expect(off.llmAvailable).toBe(false);
    expect(off.segments).toEqual(many);
  });

  it('AbortSignal 在 LLM 等待期间触发时立即中止，不挂起等待模型返回', async () => {
    const ctrl = new AbortController();
    const t0 = Date.now();
    const p = proofreadSegments({
      segments: segs,
      speakerNames: { S1: '杨总', S2: '罗雄菲' },
      signal: ctrl.signal,
      llm: () => new Promise<string | null>(() => { /* 模拟挂起的请求 */ }),
    });
    setTimeout(() => ctrl.abort(), 20);
    const r = await p;
    expect(Date.now() - t0).toBeLessThan(1000);
    expect(r.corrected).toBe(0);
    expect(r.segments).toEqual(segs);
  });
});

describe('术语表与逐句修补（2026-12-04：用户会议录音对照钉钉）', () => {
  it('parseGlossary：换行 / 逗号 / 顿号 / 分号分隔，去空、去重，超长的丢掉', () => {
    expect(parseGlossary('漏扫率\n错分率，签收率、D仓;中班\n\n漏扫率\n' + '很'.repeat(31))).toEqual(['漏扫率', '错分率', '签收率', 'D仓', '中班']);
    expect(parseGlossary(undefined)).toEqual([]);
    expect(parseGlossary(['  C 仓 ', 'C 仓'])).toEqual(['C 仓']);
  });

  it('提示词：始终要求保留口语原话、不补全半句、不编数字；有术语表时带术语表规则和 Glossary 行，没有就不带', async () => {
    const prompts: string[] = [];
    const llm = async (p: string) => { prompts.push(p); return null; };
    const segs: MmSegment[] = [{ id: 'a', start: 0, end: 5, speakerLabel: 'S1', text: '整体的漏水率有所上升' }];
    await proofreadSegments({ segments: segs, speakerNames: { S1: 'S1' }, glossary: ['漏扫率', '错分率', 'D仓'], llm });
    await proofreadSegments({ segments: segs, speakerNames: { S1: 'S1' }, llm });
    expect(prompts[0]).toContain("Keep the speaker's own wording");
    expect(prompts[0]).toContain('Do not complete a sentence that is cut off');
    expect(prompts[0]).toContain('Glossary: 漏扫率、错分率、D仓');
    expect(prompts[0]).toContain('8. Glossary:');
    expect(prompts[1]).toContain("Keep the speaker's own wording");
    expect(prompts[1]).not.toContain('Glossary');
  });

  it('借参考转写里的数要连单位一起对得上：「千分之8.9」可以把「8.98%」改成「8.9‰」，乱码「万分之3，13」不能把「万分之33」改成「万分之13」', () => {
    expect(acceptProofreadText('整体的漏水率是在8.98%以上', '整体的漏扫率是在8.9‰以上。', '整体的落转率是在千分之8.9以上')).toBe('整体的漏扫率是在8.9‰以上。');
    expect(acceptProofreadText('D仓从万分之17下降到万分之33', 'D仓从万分之17下降到万分之13。', '第3从万分之17下降到万分之3，13下降')).toBeNull();
    // 原文里本来就有的数，换个写法照常通过
    expect(acceptProofreadText('从万分之十七下降到万分之三十三', '从万分之17下降到万分之33。')).toBe('从万分之17下降到万分之33。');
  });

  const ORIG = '整体的漏水率是在8.98%以上。那么各仓的话除了C仓是下降，最后明显的低烧从万分之17下降到万分之33下降的比较明显。第一组的那个中班C线的上升到15‰。也就是百分之。';
  const ALT = '整体的落转率是在千分之8.9以上。那么各仓的话除了C仓是下降，最为明显第3从万分之17下降到万分之3，13下降也比较明显。第一组的那个中班C线的上升了千分之15也就是%。';
  const CAND = '整体的漏扫率是在8.9‰以上。那么各仓的话，除了C仓是下降，最为明显的D仓从万分之17下降到万分之13，下降得比较明显。第一组的那个中班C线的上升到15‰，也就是1.5%。';

  it('一段里有句子编了数：只把那几句换回原文，其它句的纠正（漏扫率、8.9‰）保留', () => {
    expect(acceptProofreadText(ORIG, CAND, ALT, 'zh')).toBeNull();
    const r = revertUnbackedSentences(ORIG, CAND, ALT, 'zh')!;
    expect(r).toMatchObject({ reverted: 2, kept: 1 });
    const ok = acceptProofreadText(ORIG, r.text, ALT, 'zh')!;
    expect(ok).toContain('整体的漏扫率是在8.9‰以上。');
    expect(ok).toContain('万分之33');
    expect(ok).not.toContain('万分之13');
    expect(ok).not.toContain('1.5%');
    expect(ok).toContain('也就是百分之');
  });

  it('按位置核对：原文别处有「3个百分点」，也不许把这一句的「万分之33」换成辅助转写乱码里的「万分之3」；同一句里别的单位换了读法照收', () => {
    const orig = '赣州差了3个百分点。D仓从万分之17下降到万分之33下降的比较明显。漏水率是在8.98%环比上升0.5‰。';
    const alt = '赣州差了三个百分点。第3从万分之17下降到万分之3，13下降也比较明显。落转率是在千分之8.9环比上升千分之0.5。';
    const cand = '赣州差了3个百分点。D仓从万分之17下降到万分之3，下降得比较明显。漏扫率是在8.9‰，环比上升0.5‰。';
    // 整段只看数值能不能找到出处：3 在原文和辅助转写里都有，挡不住
    expect(acceptProofreadText(orig, cand, alt, 'zh')).not.toBeNull();
    const r = revertUnbackedSentences(orig, cand, alt, 'zh')!;
    expect(r.reverted).toBe(1);
    expect(r.text).toContain('万分之33');
    expect(r.text).not.toContain('万分之3，');
    // 8.98% → 8.9‰：原文那一句里被删的是「%」的数，新出现的是「‰」的数，辅助转写里有千分之8.9 → 照收
    expect(r.text).toContain('漏扫率是在8.9‰，环比上升0.5‰。');
  });

  it('proofreadSegments：数字对不上的句子换回原文、其余照收，计入 corrected 与 repaired，不算 rejected', async () => {
    const r = await proofreadSegments({
      segments: [{ id: 'x', start: 0, end: 60, speakerLabel: 'S1', text: ORIG }],
      altTexts: [ALT],
      speakerNames: { S1: '罗锦翠' },
      glossary: ['漏扫率', 'D仓'],
      lang: 'zh',
      llm: async () => JSON.stringify({ items: [{ id: 1, text: CAND }] }),
    });
    expect(r).toMatchObject({ corrected: 1, repaired: 1, rejected: 0, llmAvailable: true });
    expect(r.segments[0]!.text).toContain('漏扫率');
    expect(r.segments[0]!.text).toContain('万分之33');
    expect(r.segments[0]!.text).not.toContain('1.5%');
  });
});
