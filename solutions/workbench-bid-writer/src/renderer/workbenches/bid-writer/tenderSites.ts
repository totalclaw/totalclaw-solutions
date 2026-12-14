/**
 * 中国官方招标 / 采购公告网站清单（「目标投标网站」下拉用，2026-12-14 用户要求：列全国官方招标网站，找不到才自定义）。
 *
 * 来源（2026-12-14 抓取）：
 *   - 中国政府采购网 www.ccgp.gov.cn 首页「地方政府采购网」「中央单位采购」友情链接 —— 各省 / 计划单列市政府采购网、中央集采机构；
 *   - 全国公共资源交易平台 www.ggzy.gov.cn 首页「省级平台」链接 —— 各省公共资源交易平台。
 * 网址照抄官方页面上的链接，不自己拼；以后某个站改域名，改这里一处即可。
 */
import { t as i18nT } from '../../i18n';

export interface TenderSite {
  /** 分组 id（下拉的 optgroup） */
  group: string;
  name: string;
  url: string;
}

export interface TenderSiteGroup {
  id: string;
  label: string;
  sites: TenderSite[];
}

/** 下拉里「自定义网址」那一项的值 */
export const CUSTOM_SITE = '__custom__';

const NATIONAL: Array<[string, string]> = [
  ['中国政府采购网', 'http://www.ccgp.gov.cn/'],
  ['全国公共资源交易平台', 'http://www.ggzy.gov.cn/'],
  ['中国招标投标公共服务平台', 'https://www.cebpubservice.com/'],
];

const CENTRAL: Array<[string, string]> = [
  ['中央国家机关政府采购中心', 'https://www.zycg.gov.cn/'],
  ['中直机关采购中心', 'https://www.zzcg.gov.cn/'],
  ['国家税务总局集中采购中心', 'https://swcg.chinatax.gov.cn/'],
  ['海关总署采购中心', 'http://hgcg.customs.gov.cn/'],
  ['中国人民银行集中采购中心', 'https://jzcg.pbc.gov.cn/'],
];

/** 省级：[地区, 政府采购网, 公共资源交易平台] */
const PROVINCES: Array<[string, string, string]> = [
  ['北京', 'http://www.ccgp-beijing.gov.cn/', 'http://ggzyfw.beijing.gov.cn/'],
  ['天津', 'http://www.ccgp-tianjin.gov.cn/', 'http://ggzy.zwfwb.tj.gov.cn/'],
  ['河北', 'http://www.ccgp-hebei.gov.cn/', 'https://szj.hebei.gov.cn/hbggfwpt/'],
  ['山西', 'http://www.ccgp-shanxi.gov.cn/', 'http://prec.sxzwfw.gov.cn/'],
  ['内蒙古', 'http://www.ccgp-neimenggu.gov.cn/', 'http://ggzyjy.nmg.gov.cn/'],
  ['辽宁', 'http://www.ccgp-liaoning.gov.cn/', 'http://www.lnggzy.gov.cn/'],
  ['吉林', 'http://www.ccgp-jilin.gov.cn/', 'http://www.jl.gov.cn/ggzy/'],
  ['黑龙江', 'http://www.ccgp-heilongj.gov.cn/', 'https://ggzyjyw.hlj.gov.cn/'],
  ['上海', 'http://www.ccgp-shanghai.gov.cn/', 'http://www.shggzy.com/'],
  ['江苏', 'http://www.ccgp-jiangsu.gov.cn/', 'http://jsggzy.jszwfw.gov.cn/'],
  ['浙江', 'http://www.ccgp-zhejiang.gov.cn/', 'https://ggzy.zj.gov.cn/'],
  ['安徽', 'http://www.ccgp-anhui.gov.cn/', 'http://ggzy.ah.gov.cn/'],
  ['福建', 'http://www.ccgp-fujian.gov.cn/', 'https://ggzyfw.fujian.gov.cn/'],
  ['江西', 'https://ccgp-jiangxi.gov.cn/', 'https://www.jxsggzy.cn/'],
  ['山东', 'http://www.ccgp-shandong.gov.cn/', 'https://ggzyjy.shandong.gov.cn/'],
  ['河南', 'http://www.ccgp-henan.gov.cn/', 'http://ggzy.fgw.henan.gov.cn/'],
  ['湖北', 'http://www.ccgp-hubei.gov.cn/', 'http://www.hbggzyfwpt.cn/'],
  ['湖南', 'http://www.ccgp-hunan.gov.cn/', 'http://www.hnsggzy.com/'],
  ['广东', 'https://www.ccgp-guangdong.gov.cn/', 'https://ygp.gdzwfw.gov.cn/'],
  ['广西', 'http://www.ccgp-guangxi.gov.cn/', 'http://ggzy.jgswj.gxzf.gov.cn/gxggzy/'],
  ['海南', 'https://ccgp-hainan.gov.cn/', 'https://ggzy.hainan.gov.cn/'],
  ['重庆', 'http://www.ccgp-chongqing.gov.cn/', 'http://www.cqggzy.com/'],
  ['四川', 'http://www.ccgp-sichuan.gov.cn/', 'http://ggzyjy.sc.gov.cn/'],
  ['贵州', 'http://www.ccgp-guizhou.gov.cn/', 'http://ggzy.guizhou.gov.cn/'],
  ['云南', 'http://www.ccgp-yunnan.gov.cn/', 'https://ggzy.yn.gov.cn/'],
  ['西藏', 'http://www.ccgp-xizang.gov.cn/', 'http://ggzy.xizang.gov.cn/'],
  ['陕西', 'http://www.ccgp-shaanxi.gov.cn/', 'http://www.sxggzyjy.cn/'],
  ['甘肃', 'http://www.ccgp-gansu.gov.cn/', 'https://ggzyjy.gansu.gov.cn/'],
  ['青海', 'http://www.ccgp-qinghai.gov.cn/', 'http://www.qhggzyjy.gov.cn/ggzy/'],
  ['宁夏', 'http://www.ccgp-ningxia.gov.cn/', 'https://ggzyjy.fzggw.nx.gov.cn/'],
  ['新疆', 'http://www.ccgp-xinjiang.gov.cn/', 'https://ggzy.xinjiang.gov.cn/'],
  ['新疆生产建设兵团', 'http://ccgp-bingtuan.gov.cn/', 'http://ggzy.xjbt.gov.cn/'],
];

/** 计划单列市政府采购网 */
const CITIES: Array<[string, string]> = [
  ['深圳', 'http://ccgp-shenzhen.gov.cn/'],
  ['大连', 'http://www.ccgp-dalian.gov.cn/'],
  ['青岛', 'http://www.ccgp-qingdao.gov.cn/qdsite/'],
  ['宁波', 'https://www.ccgp-ningbo.gov.cn/'],
  ['厦门', 'http://ccgp-xiamen.gov.cn/'],
];

export function tenderSiteGroups(): TenderSiteGroup[] {
  const procurement = (region: string) => i18nT('{region}政府采购网', { region });
  const trading = (region: string) => i18nT('{region}公共资源交易平台', { region });
  return [
    { id: 'national', label: i18nT('全国平台'), sites: NATIONAL.map(([name, url]) => ({ group: 'national', name, url })) },
    { id: 'central', label: i18nT('中央单位采购'), sites: CENTRAL.map(([name, url]) => ({ group: 'central', name, url })) },
    ...PROVINCES.map(([region, ccgp, ggzy]) => ({
      id: region,
      label: region,
      sites: [
        { group: region, name: procurement(region), url: ccgp },
        { group: region, name: trading(region), url: ggzy },
      ],
    })),
    {
      id: 'cities',
      label: i18nT('计划单列市'),
      sites: CITIES.map(([city, url]) => ({ group: 'cities', name: procurement(city), url })),
    },
  ];
}

export function allTenderSites(): TenderSite[] {
  return tenderSiteGroups().flatMap((g) => g.sites);
}

/** 网址 → 主机名（不带 www.）；不是网址返回空串 */
export function siteHost(url: string): string {
  const raw = String(url || '').trim();
  if (!raw) return '';
  try {
    return new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return '';
  }
}

/** 按主机名认清单里的站（http/https、带不带 www、路径不同都算同一个站） */
export function findTenderSite(url: string): TenderSite | null {
  const host = siteHost(url);
  if (!host) return null;
  return allTenderSites().find((s) => siteHost(s.url) === host) || null;
}

/** 自定义网址补全成 http(s) 开头；明显不是网址的返回空串 */
export function normalizeSiteUrl(raw: string): string {
  const text = String(raw || '').trim();
  if (!text) return '';
  const withScheme = /^https?:\/\//i.test(text) ? text : `https://${text}`;
  try {
    const u = new URL(withScheme);
    return u.hostname.includes('.') ? u.toString() : '';
  } catch {
    return '';
  }
}
