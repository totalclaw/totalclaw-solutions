import { describe, expect, it } from 'vitest';
import { cleanSiteHost, onSite } from './siteFilter';

describe('目标投标网站限定检索', () => {
  it('只认干净域名：去协议 / www / 路径 / 端口；不是域名的当没选', () => {
    expect(cleanSiteHost('ccgp-zhejiang.gov.cn')).toBe('ccgp-zhejiang.gov.cn');
    expect(cleanSiteHost('https://www.ccgp.gov.cn/cggg/')).toBe('ccgp.gov.cn');
    expect(cleanSiteHost('http://a.b.cn:8080/x')).toBe('a.b.cn');
    expect(cleanSiteHost('foo site:evil.com')).toBe('');
    expect(cleanSiteHost('localhost')).toBe('');
    expect(cleanSiteHost(undefined)).toBe('');
  });
  it('站内判断含 www 与子域名', () => {
    expect(onSite('http://www.ccgp.gov.cn/a.html', 'ccgp.gov.cn')).toBe(true);
    expect(onSite('https://search.ccgp.gov.cn/x', 'ccgp.gov.cn')).toBe(true);
    expect(onSite('https://ccgp.gov.cn.evil.com/x', 'ccgp.gov.cn')).toBe(false);
    expect(onSite('not a url', 'ccgp.gov.cn')).toBe(false);
    expect(onSite('https://ccgp.gov.cn/', '')).toBe(false);
  });
});
