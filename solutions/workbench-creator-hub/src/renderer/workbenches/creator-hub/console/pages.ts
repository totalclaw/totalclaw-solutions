/**
 * 多平台内容运营工作台 · 控制台页面登记（左侧分组菜单、页头标题说明、角标、平台视角收敛都从这里来）。
 *
 * 加页面：在 pages/ 下写组件，在这里登记一行。平台视角下不支持的页面在菜单里置灰并写明原因（不藏起来）。
 */
import { markRaw, type Component } from 'vue';
import { t as i18nT } from '../../../i18n';
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { CreatorHubBoot } from '../../../../shared/creatorHub/types';
import { alertCounts } from '../../../../shared/creatorHub/stats';
import type { PageId, PlatformScope } from './hubContext';
import OverviewPage from '../pages/OverviewPage.vue';
import AccountsPage from '../pages/AccountsPage.vue';
import MonitorPage from '../pages/MonitorPage.vue';
import CollectPage from '../pages/CollectPage.vue';
import CommentsPage from '../pages/CommentsPage.vue';
import DanmakuPage from '../pages/DanmakuPage.vue';
import DmPage from '../pages/DmPage.vue';
import WorksPage from '../pages/WorksPage.vue';
import LibraryPage from '../pages/LibraryPage.vue';
import TranscriptsPage from '../pages/TranscriptsPage.vue';
import RemixPage from '../pages/RemixPage.vue';
import QueuePage from '../pages/QueuePage.vue';
import PublishPage from '../pages/PublishPage.vue';
import RulesPage from '../pages/RulesPage.vue';
import DownloadsPage from '../pages/DownloadsPage.vue';
import NotifyPage from '../pages/NotifyPage.vue';
import ReportsPage from '../pages/ReportsPage.vue';
import AssistantPage from '../pages/AssistantPage.vue';
import SettingsPage from '../pages/SettingsPage.vue';
import RiskPage from '../pages/RiskPage.vue';
import AuditPage from '../pages/AuditPage.vue';
import DiagnosticsPage from '../pages/DiagnosticsPage.vue';

export type GroupId = 'ops' | 'own' | 'content' | 'tools' | 'safety';

export interface PageDef {
  id: PageId;
  group: GroupId;
  icon: string;
  title: () => string;
  hint: () => string;
  comp: Component;
  /** 菜单角标（0 / undefined 不显示）；warn = 需要处理（红），其余灰 */
  badge?: (b: CreatorHubBoot, scope: PlatformScope, now: number) => { n: number; warn?: boolean } | undefined;
  /** 只支持部分平台（平台视角下不在列表里的置灰） */
  platforms?: readonly CreatorPlatformId[];
}

export const GROUPS: Array<{ id: GroupId; title: () => string }> = [
  { id: 'ops', title: () => i18nT('采集与监控') },
  { id: 'own', title: () => i18nT('本账号管理') },
  { id: 'content', title: () => i18nT('内容') },
  { id: 'tools', title: () => i18nT('运营工具') },
  { id: 'safety', title: () => i18nT('安全') },
];

/** 弹幕：只有抖音、B 站的创作中心有本账号弹幕管理页 */
export const DANMAKU_PLATFORMS: readonly CreatorPlatformId[] = ['douyin', 'bilibili'];
/** 私信：你本人私信页能在网页版看到的平台 */
export const DM_PLATFORMS: readonly CreatorPlatformId[] = ['douyin', 'xiaohongshu', 'bilibili', 'instagram', 'twitter', 'facebook'];
/** 关键词采集：有网页版公开搜索页的平台（视频号没有） */
export const COLLECT_PLATFORMS: readonly CreatorPlatformId[] = ['douyin', 'xiaohongshu', 'rednote', 'kuaishou', 'tiktok', 'bilibili', 'instagram', 'twitter', 'facebook', 'youtube'];

const scoped = <T extends { platform?: string }>(list: T[], scope: PlatformScope) => (scope === 'all' ? list : list.filter((x) => x.platform === scope));

export const PAGES: PageDef[] = [
  { id: 'overview', group: 'ops', icon: 'ri-dashboard-3-line', title: () => i18nT('工作概览'), hint: () => i18nT('先处理这些：登录失效、风控冷却、待回复评论、失败任务；再看各平台态势与近 7 天趋势'), comp: markRaw(OverviewPage) },
  {
    id: 'accounts', group: 'ops', icon: 'ri-user-settings-line', title: () => i18nT('平台账号'), hint: () => i18nT('在内置浏览器里登录你自己的各平台账号；分组、备注、标签、批量检测登录态与刷新资料'), comp: markRaw(AccountsPage),
    badge: (b, s, now) => { const c = alertCounts(b, b.settings.zeroPlayHours || 24, now, s); return c.loginInvalid ? { n: c.loginInvalid, warn: true } : undefined; },
  },
  {
    id: 'monitor', group: 'ops', icon: 'ri-radar-line', title: () => i18nT('作品监控'), hint: () => i18nT('定期查看指定创作者的公开主页 / 频道，新出现的作品入库并提醒；遇到验证即停'), comp: markRaw(MonitorPage),
    badge: (b, s) => { const n = scoped(b.monitors, s).filter((m) => m.pausedReason).length; return n ? { n, warn: true } : undefined; },
  },
  { id: 'collect', group: 'ops', icon: 'ri-search-eye-line', title: () => i18nT('关键词采集'), hint: () => i18nT('一次多个关键词，读平台公开搜索页可见内容；用平台自带的排序与筛选，限屏数、限速'), comp: markRaw(CollectPage), platforms: COLLECT_PLATFORMS },
  {
    id: 'comments', group: 'ops', icon: 'ri-chat-3-line', title: () => i18nT('评论监控'), hint: () => i18nT('读本账号作品的评论 → AI 起草 → 你逐条确认后亲自发出'), comp: markRaw(CommentsPage),
    badge: (b, s) => { const n = scoped(b.comments, s).filter((c) => c.status === 'new' || c.status === 'drafted').length; return n ? { n } : undefined; },
  },
  {
    id: 'danmaku', group: 'ops', icon: 'ri-bubble-chart-line', title: () => i18nT('弹幕监控'), hint: () => i18nT('读本账号作品的弹幕（抖音、B 站创作中心），按视频时间点排列、筛选、导出'), comp: markRaw(DanmakuPage), platforms: DANMAKU_PLATFORMS,
    badge: (b) => (b.ext?.danmaku?.fresh ? { n: b.ext.danmaku.fresh } : undefined),
  },
  {
    id: 'dm', group: 'ops', icon: 'ri-mail-line', title: () => i18nT('私信'), hint: () => i18nT('汇总你本人各平台私信页的会话；AI 起草回复，你确认后在平台上亲自发出'), comp: markRaw(DmPage), platforms: DM_PLATFORMS,
    badge: (b) => (b.ext?.dm?.unread ? { n: b.ext.dm.unread, warn: true } : undefined),
  },
  {
    id: 'works', group: 'own', icon: 'ri-film-line', title: () => i18nT('本账号作品'), hint: () => i18nT('作品列表与数据（多屏读取，数字逐个回原文核对）、粉丝趋势、矩阵对比、0 播放与异常作品'), comp: markRaw(WorksPage),
    badge: (b, s, now) => { const c = alertCounts(b, b.settings.zeroPlayHours || 24, now, s); const n = c.zeroPlay + c.badStatus; return n ? { n, warn: true } : undefined; },
  },
  { id: 'library', group: 'content', icon: 'ri-gallery-line', title: () => i18nT('汇总预览库'), hint: () => i18nT('本账号作品、关键词采集、主页监控、下载、本地上传汇成一个库：筛选、预览、J / K 连续审阅、一键带去提文案 / 二创 / 发布'), comp: markRaw(LibraryPage) },
  { id: 'transcripts', group: 'content', icon: 'ri-file-text-line', title: () => i18nT('文案提取'), hint: () => i18nT('从你自己的视频 / 本地文件提文案：字幕直读 → 本机语音转写 → 本机画面识别兜底；套模板整理、导出'), comp: markRaw(TranscriptsPage) },
  { id: 'remix', group: 'content', icon: 'ri-scissors-cut-line', title: () => i18nT('视频二创'), hint: () => i18nT('用你自己的视频与素材重制：画幅重构、字幕、配音、BGM、分镜台本、拆高光、多钩子；本机渲染'), comp: markRaw(RemixPage) },
  {
    id: 'queue', group: 'tools', icon: 'ri-list-check-2', title: () => i18nT('任务队列'), hint: () => i18nT('读页面、监控、采集、下载、发布、渲染都在这里：进度、等待原因、取消、批量停止、人工核对'), comp: markRaw(QueuePage),
    badge: (b, s) => {
      const list = scoped(b.tasks, s);
      const failed = list.filter((t) => t.state === 'failed' || t.state === 'review').length;
      const live = list.filter((t) => t.state === 'running' || t.state === 'queued' || t.state === 'waiting').length;
      return failed ? { n: failed, warn: true } : live ? { n: live } : undefined;
    },
  },
  {
    id: 'publish', group: 'tools', icon: 'ri-send-plane-line', title: () => i18nT('发布'), hint: () => i18nT('一份内容准备到多个平台：按平台核对字数、可见范围、封面与话题；定时、草稿、错峰；最后的「发布」由你点'), comp: markRaw(PublishPage),
    badge: (b) => (b.ext?.publish?.review ? { n: b.ext.publish.review, warn: true } : undefined),
  },
  {
    id: 'rules', group: 'tools', icon: 'ri-robot-2-line', title: () => i18nT('自动评论'), hint: () => i18nT('按规则给你本账号作品下的评论 / 私信自动起草回复，你逐条或批量确认后亲自发出；不自动发送'), comp: markRaw(RulesPage),
    badge: (b) => (b.ext?.rules?.pending ? { n: b.ext.rules.pending } : undefined),
  },
  { id: 'downloads', group: 'tools', icon: 'ri-download-2-line', title: () => i18nT('链接下载'), hint: () => i18nT('粘贴你本人作品的链接或分享文案即保存（视频 / 图集 / 封面）；下载历史、失败重试'), comp: markRaw(DownloadsPage) },
  { id: 'notify', group: 'tools', icon: 'ri-notification-3-line', title: () => i18nT('通知'), hint: () => i18nT('桌面通知与你自己配置的钉钉 / 企业微信 / 飞书 / Bark / Telegram 机器人；Webhook 订阅'), comp: markRaw(NotifyPage) },
  { id: 'reports', group: 'tools', icon: 'ri-file-excel-2-line', title: () => i18nT('报表导出'), hint: () => i18nT('作品、评论、监控、采集、发布、下载、任务、操作记录导出 Excel（防公式注入）'), comp: markRaw(ReportsPage) },
  { id: 'assistant', group: 'tools', icon: 'ri-sparkling-2-line', title: () => i18nT('AI 助手'), hint: () => i18nT('用本机数据回答「哪个平台涨粉最快」之类的问题、诊断任务、起草采集 / 监控方案；另可开本机只读 MCP'), comp: markRaw(AssistantPage) },
  { id: 'settings', group: 'tools', icon: 'ri-settings-3-line', title: () => i18nT('设置'), hint: () => i18nT('下载目录、运行方案、巡检、配置导出导入、平台能力一览'), comp: markRaw(SettingsPage) },
  {
    id: 'risk', group: 'safety', icon: 'ri-shield-check-line', title: () => i18nT('风控中心'), hint: () => i18nT('遇到验证 / 限频即停，按方案阶梯冷却、到点探测；夜间休眠；人工探测与解除都留记录'), comp: markRaw(RiskPage),
    badge: (b, s, now) => { const c = alertCounts(b, b.settings.zeroPlayHours || 24, now, s); const n = c.riskCooling + c.riskManual; return n ? { n, warn: true } : undefined; },
  },
  { id: 'audit', group: 'safety', icon: 'ri-history-line', title: () => i18nT('操作记录'), hint: () => i18nT('每次读页面、确认、发出、下载、规则修改都留记录，可按平台 / 类型筛选'), comp: markRaw(AuditPage) },
  { id: 'diagnostics', group: 'safety', icon: 'ri-stethoscope-line', title: () => i18nT('日志与诊断'), hint: () => i18nT('运行指标、最近的报错、导出脱敏诊断包、复制排查摘要'), comp: markRaw(DiagnosticsPage) },
];

export function pageDef(id: string): PageDef {
  return PAGES.find((p) => p.id === id) || PAGES[0];
}

/** 当前平台视角下这个页面能不能用；不能用返回原因 */
export function pageBlockedReason(p: PageDef, scope: PlatformScope, platformName: (id: string) => string): string {
  if (scope === 'all' || !p.platforms || p.platforms.includes(scope)) return '';
  return i18nT('{p0} 没有这个功能（支持：{p1}）', { p0: platformName(scope), p1: p.platforms.map(platformName).join(i18nT('、')) });
}
