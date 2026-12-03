import { describe, expect, it } from 'vitest';
import { readings, splitReasoning, stripBypass, verifyNumbers, UNVERIFIED_MARK } from './verify';

const EVIDENCE = JSON.stringify({
  followers: 12345, delta7d: 345, delta7dPct: 2.9, plays: 10000, share: 0.125, works: 12,
  read: '2026-12-02 17:00', published: '2026-11-20', negative: -120, big: 1234567,
});

describe('数字回核', () => {
  it('证据里有的数（含千分位、万 / K / M、百分比、负数绝对值）都认', () => {
    const r = verifyNumbers('粉丝 12,345，约 1.2万；近 7 天涨了 345（2.9%），播放 10K，减少 120，总计 1.23M，占比 12.5%。', EVIDENCE);
    expect(r.unverified).toEqual([]);
    expect(r.text).not.toContain(UNVERIFIED_MARK);
    expect(r.checked).toBeGreaterThanOrEqual(8);
  });

  it('证据里没有的数原地标「未核实」并列出', () => {
    const r = verifyNumbers('粉丝 12345，播放 99999，增长 37%。', EVIDENCE);
    expect(r.unverified).toEqual(['99999', '37%']);
    expect(r.text).toBe(`粉丝 12345，播放 99999${UNVERIFIED_MARK}，增长 37%${UNVERIFIED_MARK}。`);
  });

  it('按显示精度比：1.2万 认 12345，1.3万 不认；12 不能借 12345 蒙混', () => {
    expect(verifyNumbers('1.2万', EVIDENCE).unverified).toEqual([]);
    expect(verifyNumbers('1.3万', EVIDENCE).unverified).toEqual(['1.3万']);
    expect(verifyNumbers('一共 123 个', EVIDENCE).unverified).toEqual(['123']);
  });

  it('日期 / 时刻要在证据里出现；月日写法也认', () => {
    expect(verifyNumbers('最近一次读取是 2026-12-02 17:00，作品 11月20日 发布', EVIDENCE).unverified).toEqual([]);
    expect(verifyNumbers('上次是 2026-12-01 09:30', EVIDENCE).unverified).toEqual(['2026-12-01', '09:30']);
  });

  it('列表序号、证据编号、0–10 的结构性整数不核；用户问题里的数可以复述', () => {
    const r = verifyNumbers('1. 抖音 [E3]\n2. 小红书 E12\n共 3 个平台，第 2 步', EVIDENCE);
    expect(r.unverified).toEqual([]);
    expect(verifyNumbers('近 14 天', `${EVIDENCE}\n近 14 天涨粉最多的是哪个平台`).unverified).toEqual([]);
  });

  it('阿拉伯-印度数字、越南语千分位写法、全角数字也能核', () => {
    expect(verifyNumbers('المتابعون ١٢٣٤٥', EVIDENCE).unverified).toEqual([]);
    expect(verifyNumbers('Người theo dõi: 12.345', EVIDENCE).unverified).toEqual([]);
    expect(verifyNumbers('Pengikut 12,345 orang', EVIDENCE).unverified).toEqual([]);
    expect(verifyNumbers('粉丝１２３４５', EVIDENCE).unverified).toEqual([]);
    expect(verifyNumbers('المتابعون ٩٩٩٩٩', EVIDENCE).unverified).toEqual(['٩٩٩٩٩']);
  });

  it('数字字面量的两种读法', () => {
    expect(readings('12,345').map((c) => c.value)).toEqual([12345, 12.345]);
    expect(readings('1,5').map((c) => c.value)).toEqual([1.5]);
    expect(readings('1.234,5').map((c) => c.value)).toEqual([1234.5]);
  });
});

describe('推理内容', () => {
  it('拆出 <think>；流式中途只有开头时全算推理；没有就原样', () => {
    expect(splitReasoning('<think>先看证据</think>\n结论：抖音')).toEqual({ reasoning: '先看证据', answer: '结论：抖音' });
    expect(splitReasoning('<think>还在想')).toEqual({ reasoning: '还在想', answer: '' });
    expect(splitReasoning('直接回答')).toEqual({ reasoning: '', answer: '直接回答' });
  });
});

describe('风控边界', () => {
  it('删掉建议绕开风控的句子，保留劝阻的说法', () => {
    const r = stripBypass('等冷却结束再读。可以换代理或者换 IP 继续。不要用代理池去绕过验证。\n- 用指纹浏览器多开\n- 在风控中心看冷却时间');
    expect(r.removed).toBe(2);
    expect(r.text).toContain('等冷却结束再读。');
    expect(r.text).toContain('不要用代理池去绕过验证。');
    expect(r.text).not.toContain('换 IP');
    expect(r.text).not.toContain('指纹浏览器');
    expect(r.text).toContain('- 在风控中心看冷却时间');
  });
  it('英文 / 越南语 / 马来语的绕开建议也删', () => {
    expect(stripBypass('You can bypass the captcha with a proxy pool.').removed).toBe(1);
    expect(stripBypass('Never bypass the verification.').removed).toBe(0);
    expect(stripBypass('Hãy đổi IP để tiếp tục.').removed).toBe(1);
    expect(stripBypass('Anda boleh tukar IP.').removed).toBe(1);
  });
});
