/** 目标投标网站下拉：清单覆盖全国 + 31 省 + 兵团 + 计划单列市；按主机名认站；自定义网址补全 */
import { describe, expect, it, vi } from 'vitest';

vi.mock('../../i18n', async (importOriginal) => ({ ...(await importOriginal<typeof import('../../i18n')>()), t: (s: string, p?: Record<string, unknown>) => (p ? s.replace(/\{(\w+)\}/g, (_m, k) => String(p[k] ?? '')) : s) }));

import { allTenderSites, findTenderSite, normalizeSiteUrl, siteHost, tenderSiteGroups } from './tenderSites';

describe('tenderSites', () => {
  it('全国平台 + 中央单位 + 31 个省级地区与兵团（各两站）+ 计划单列市', () => {
    const groups = tenderSiteGroups();
    expect(groups[0].sites.map((s) => s.name)).toContain('中国政府采购网');
    expect(groups[0].sites.map((s) => s.name)).toContain('全国公共资源交易平台');
    const provinces = groups.filter((g) => !['national', 'central', 'cities'].includes(g.id));
    expect(provinces).toHaveLength(32);
    for (const g of provinces) {
      expect(g.sites).toHaveLength(2);
      expect(g.sites[0].name).toBe(`${g.label}政府采购网`);
      expect(g.sites[1].name).toBe(`${g.label}公共资源交易平台`);
    }
    expect(groups.find((g) => g.id === 'cities')?.sites).toHaveLength(5);
  });

  it('网址都是 http(s) 且互不重复；官方域名（gov.cn 为主）', () => {
    const sites = allTenderSites();
    const hosts = sites.map((s) => siteHost(s.url));
    expect(new Set(hosts).size).toBe(sites.length);
    for (const s of sites) expect(s.url).toMatch(/^https?:\/\/[^/]+\.[a-z]+\//i);
    expect(hosts.filter((h) => h.endsWith('gov.cn')).length).toBeGreaterThan(sites.length * 0.8);
  });

  it('按主机名认站：http/https、www、路径不同都算同一个', () => {
    expect(findTenderSite('https://www.ccgp.gov.cn/cggg/zygg/')?.name).toBe('中国政府采购网');
    expect(findTenderSite('ccgp-zhejiang.gov.cn')?.name).toBe('浙江政府采购网');
    expect(findTenderSite('https://example.com/a')).toBeNull();
    expect(findTenderSite('')).toBeNull();
  });

  it('自定义网址：补 https，不像网址的给空串', () => {
    expect(normalizeSiteUrl('zfcg.example.com')).toBe('https://zfcg.example.com/');
    expect(normalizeSiteUrl(' http://a.b.cn/x ')).toBe('http://a.b.cn/x');
    expect(normalizeSiteUrl('随便写的')).toBe('');
    expect(normalizeSiteUrl('localhost')).toBe('');
  });
});
