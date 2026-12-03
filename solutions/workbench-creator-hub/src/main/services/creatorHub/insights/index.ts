/**
 * 多平台内容运营工作台 · 平台专属数据页（J08–J12）：B 站单稿诊断 / 播放来源、小红书已发布笔记、
 * Facebook 管理的主页与加入的群组、YouTube 频道数据分析、海外小红书本人笔记。
 * 只读本人登录后能看到的页面；数字回原文核对；每页留最近 30 次读取作趋势。
 */
import { t as i18nT } from '@totalclaw/i18n';
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { PageCapture } from '../../../../shared/creatorHub/types';
import {
  INSIGHT_PAGES, MAX_INSIGHT_READS, insightDef, insightPageAllowed, insightUrl,
  type InsightRead, type InsightsFile,
} from '../../../../shared/creatorHub/insights';
import { CreatorHubError, platformLabel, type ActionRegistrar, type AreaEnv, type HubCore } from '../core';
import { detectRisk, normalizeText } from '../extract';
import { insightPrompt, verifyInsightItems, verifyInsightMetrics } from './extract';

const FILE = 'creator-hub/insights.json';

/** 渲染层送来的页面内容：只留需要的字段、限长 */
function toPage(raw: unknown): PageCapture {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const links = Array.isArray(p.links) ? p.links : [];
  return {
    url: String(p.url || '').slice(0, 2000),
    title: String(p.title || '').slice(0, 300),
    text: String(p.text || '').slice(0, 60_000),
    links: links
      .filter((l): l is [unknown, unknown] => Array.isArray(l) && l.length >= 2)
      .slice(0, 200)
      .map(([t, h]) => [String(t || '').slice(0, 200), String(h || '').slice(0, 2000)] as [string, string]),
  };
}

export function createInsights(core: HubCore) {
  const load = (): InsightsFile => {
    const f = core.io.read<InsightsFile>(FILE, { byId: {} });
    return f && typeof f.byId === 'object' && f.byId ? f : { byId: {} };
  };
  const save = (f: InsightsFile) => core.io.write(FILE, f);

  function profileUrl(platform: CreatorPlatformId): string {
    const st = core.io.read<any>('creator-hub/state.json', {});
    return String(st?.accounts?.[platform]?.profileUrl || '');
  }

  /** 打开前：给入口地址和浏览器；风控冷却 / 夜间休眠照常拦 */
  function begin(id: unknown): { url: string; browser: 'embedded' | 'external' } {
    const def = insightDef(id);
    if (!def) throw new CreatorHubError('BAD_INSIGHT', i18nT('不认识这个页面'));
    const p = core.def(def.platform);
    core.gate(p.id, 'manual');
    const url = insightUrl(def, p, profileUrl(p.id));
    if (!url) throw new CreatorHubError('NO_PROFILE', i18nT('先在「平台账号」里填写你自己的 {p0} 主页链接', { p0: platformLabel(p.id) }));
    return { url, browser: p.browser };
  }

  async function ingest(id: unknown, page: PageCapture): Promise<InsightRead> {
    const def = insightDef(id);
    if (!def) throw new CreatorHubError('BAD_INSIGHT', i18nT('不认识这个页面'));
    const p = core.def(def.platform);
    const risk = detectRisk(page);
    if (risk) throw new CreatorHubError('PLATFORM_CHALLENGE', core.trip(p.id, risk));
    const entry = insightUrl(def, p, profileUrl(p.id));
    if (!insightPageAllowed(def, entry, page.url)) {
      throw new CreatorHubError('NOT_OWN_PAGE', i18nT('这不是「{p0}」的页面（{p1}），没有读取。请在打开的页面里操作，不要跳到别的网站', { p0: i18nT(def.title), p1: String(page.url || '').slice(0, 80) }));
    }
    if (normalizeText(page.text).length < 20) throw new CreatorHubError('EMPTY_PAGE', i18nT('页面还没加载出内容，请等数字显示出来后再读'));
    const json = await core.llmJson('insights', insightPrompt(platformLabel(p.id), def, page));
    const m = def.kind === 'metrics' ? verifyInsightMetrics(json, page) : { metrics: [], dropped: 0 };
    const l = def.kind === 'list' ? verifyInsightItems(json, page) : { items: [], dropped: 0 };
    if (!m.metrics.length && !l.items.length) {
      throw new CreatorHubError('NOTHING_VERIFIED', i18nT('页面上没有找到能核对上的{p0}（丢弃 {p1} 条对不上原文的），请等页面完全显示后再读', { p0: def.kind === 'metrics' ? i18nT('数字') : i18nT('条目'), p1: m.dropped + l.dropped }));
    }
    const read: InsightRead = {
      id: def.id,
      at: core.now(),
      url: String(page.url || '').slice(0, 500),
      pageTitle: String(page.title || '').slice(0, 200),
      metrics: m.metrics,
      items: l.items,
      dropped: m.dropped + l.dropped,
    };
    const f = load();
    f.byId[def.id] = [...(f.byId[def.id] || []), read].slice(-MAX_INSIGHT_READS);
    save(f);
    core.readOk(p.id);
    core.audit(`insight.read`, i18nT('读取「{p0}」：{p1} 项（丢弃 {p2} 项对不上原文的）', { p0: i18nT(def.title), p1: read.metrics.length + read.items.length, p2: read.dropped }), p.id);
    return read;
  }

  function list(): { pages: typeof INSIGHT_PAGES; reads: Record<string, InsightRead[]> } {
    return { pages: INSIGHT_PAGES, reads: load().byId };
  }

  /** 删一次读取（给 at）或这个页面的全部读取（不给 at） */
  function remove(id: unknown, at: unknown): number {
    const f = load();
    const key = String(id || '');
    const before = f.byId[key]?.length || 0;
    if (at === undefined || at === null) delete f.byId[key];
    else f.byId[key] = (f.byId[key] || []).filter((r) => r.at !== Number(at));
    save(f);
    return before - (f.byId[key]?.length || 0);
  }

  return { begin, ingest, list, remove };
}

export function register(core: HubCore, h: ActionRegistrar, env: AreaEnv): void {
  const svc = createInsights(core);
  h('insight.list', () => svc.list());
  h('insight.begin', (p) => svc.begin(p?.id));
  h('insight.ingest', (p) => svc.ingest(p?.id, toPage(p?.page)));
  h('insight.remove', (p) => ({ removed: svc.remove(p?.id, p?.at) }));
  env.bootPart('insights', () => {
    const reads = svc.list().reads;
    return { pages: Object.keys(reads).length, lastAt: Math.max(0, ...Object.values(reads).flat().map((r) => r.at)) };
  });
}
