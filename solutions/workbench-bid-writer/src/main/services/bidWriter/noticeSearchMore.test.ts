import { describe, expect, it, vi } from 'vitest';
vi.mock('electron', () => ({ BrowserWindow: class {}, session: { fromPartition: () => ({ setUserAgent() {} }) } }));
vi.mock('../embeddedBrowserTabs', () => ({ chromeCompatibleUserAgent: () => 'ua' }));
vi.mock('./noticeFetch', () => ({ browserPartition: () => 'p' }));
import { MAX_LIST, cleanTitle, hitStatus, parseResultDate, pickDate, pickDeadline, rankAll } from './noticeSearchMore';

describe('公告列表检索', () => {
  it('不再只留 12 条：几十条公告都列出来，上限 60', () => {
    const raw = Array.from({ length: 80 }, (_, i) => ({ title: `某市智能体平台建设项目${i}公开招标公告`, url: `https://www.ccgp.gov.cn/cggg/dfgg/gkzb/202612/t2026120${i}_1.htm` }));
    const hits = rankAll(raw, '智能体');
    expect(hits).toHaveLength(MAX_LIST);
    expect(hits[0].source).toBe('中国政府采购网');
  });
  it('丢首页 / 栏目页与不像公告的新闻；去重', () => {
    const hits = rankAll([
      { title: '中国政府采购网https://www.ccgp.gov.cn', url: 'https://www.ccgp.gov.cn/' },
      { title: '智能体行业观察', url: 'https://news.example.com/a/1.html' },
      { title: 'XX 局智能体采购项目竞争性磋商公告', url: 'https://ggzy.example.gov.cn/jyxx/2026/12/01/abc123.html' },
      { title: 'XX 局智能体采购项目竞争性磋商公告', url: 'https://ggzy.example.gov.cn/jyxx/2026/12/01/abc123.html' },
    ], '智能体');
    expect(hits.map((h) => h.title)).toEqual(['XX 局智能体采购项目竞争性磋商公告']);
  });
  it('选了目标网站：站内结果排前', () => {
    const hits = rankAll([
      { title: 'A 单位智能体采购公告', url: 'https://other.example.gov.cn/x/2026/1201/a1.html' },
      { title: 'B 单位智能体采购公告', url: 'http://www.ccgp-zhejiang.gov.cn/x/2026/1201/b1.html' },
    ], '智能体', 'ccgp-zhejiang.gov.cn');
    expect(hits[0].url).toContain('ccgp-zhejiang');
  });
  it('标题去掉粘着的网址 / 站名尾巴；摘要里认日期', () => {
    expect(cleanTitle('某项目采购公告https://www.ccgp.gov.cn/x')).toBe('某项目采购公告');
    expect(cleanTitle('某项目采购公告 - 浙江政府采购网')).toBe('某项目采购公告');
    expect(pickDate('发布时间：2026年12月1日 10:00')).toBe('2026-12-01');
    expect(pickDate('无')).toBeUndefined();
  });
  it('认截止日期、分出还没截止 / 已截止 / 结果公告，没截止的排前', () => {
    expect(pickDeadline('投标截止时间：2026年12月30日 09:30')).toBe('2026-12-30');
    expect(pickDeadline('发布时间 2026-12-01')).toBeUndefined();
    expect(hitStatus('某项目中标结果公告', '2026-12-30', '2026-12-14')).toBe('result');
    expect(hitStatus('某项目公开招标公告', '2026-12-01', '2026-12-14')).toBe('closed');
    expect(hitStatus('某项目公开招标公告', undefined, '2026-12-14')).toBe('unknown');
    const hits = rankAll([
      { title: 'A 局智能体平台采购项目中标结果公告', url: 'https://a.example.gov.cn/x/2026/1201/a1.html' },
      { title: 'B 局智能体平台公开招标公告', url: 'https://b.example.gov.cn/x/2026/1101/b1.html', snippet: '提交投标文件截止时间：2026年11月20日' },
      { title: 'C 局智能体平台公开招标公告', url: 'https://c.example.gov.cn/x/2026/1210/c1.html', snippet: '投标截止时间：2026年12月30日' },
    ], '智能体', '', 60, '2026-12-14');
    expect(hits.map((h) => h.status)).toEqual(['open', 'closed', 'result']);
  });
  it('百度结果页日期（「7天前」「昨天」）和「日期在前」的截止写法', () => {
    const now = new Date(2026, 11, 14);
    expect(parseResultDate('7天前', now)).toBe('2026-12-07');
    expect(parseResultDate('昨天 10:20', now)).toBe('2026-12-13');
    expect(parseResultDate('2026年11月20日', now)).toBe('2026-11-20');
    expect(pickDeadline('潜在投标人应在上海市政府采购网获取招标文件,并于2026年11月30日 10:00(北京时间)前递交投标文件')).toBe('2026-11-30');
  });
  it('标题只是平台名、摘要开头写着中标结果的，算结果公告', () => {
    const [h] = rankAll([{ title: '中国·深圳政府采购', url: 'http://zfcg.szggzy.com/gsgg/002001/002001002/20261201/abc.html', snippet: '中标（成交）结果公告 一、项目编号：SZCG2026001608 二、项目名称：智能体平台' }], '智能体');
    expect(h.status).toBe('result');
  });
  it('摘要开头的「5天前」「2026年11月7日」去掉', () => {
    const [h] = rankAll([{ title: '某局智能体平台公开招标公告', url: 'https://a.example.gov.cn/x/2026/1201/a1.html', snippet: '5天前某局智能体平台招标项目的潜在投标人应在…' }], '智能体');
    expect(h.snippet?.startsWith('某局')).toBe(true);
  });
});
