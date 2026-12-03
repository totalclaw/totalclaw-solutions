/** 操作审计动作名 → 用户可读的中文（再走 i18n）。没登记的动作按前缀归类，最后原样显示。 */
import { t as i18nT, i18nKey } from '../../../i18n';

const KIND_LABELS: Record<string, string> = {
  'login.check': i18nKey('检测登录态'),
  'login.confirm': i18nKey('手动标记登录态'),
  'login.main': i18nKey('检测主站登录'),
  'login.profile': i18nKey('设置本人主页'),
  'profile.read': i18nKey('刷新账号资料'),
  'account.batch': i18nKey('批量修改账号'),
  'account.retire': i18nKey('删除账号记录'),
  'account.add': i18nKey('添加账号'),
  'account.remove': i18nKey('删除账号'),
  'risk.stop': i18nKey('触发风控停止'),
  'risk.recover': i18nKey('风控冷却后恢复'),
  'risk.probe': i18nKey('风控探测'),
  'risk.clear': i18nKey('手动解除风控'),
  'risk.scenario': i18nKey('切换风控场景'),
  'notify.channel': i18nKey('修改通知渠道'),
  'works.read': i18nKey('读取本账号作品'),
  'works.export': i18nKey('导出作品'),
  'comments.read': i18nKey('读取评论'),
  'comments.draft': i18nKey('起草回复'),
  'monitor.save': i18nKey('保存监控'),
  'monitor.run': i18nKey('运行监控'),
  'monitor.pause': i18nKey('暂停监控'),
  'monitor.resume': i18nKey('恢复监控'),
  'monitor.remove': i18nKey('删除监控'),
  'publish.start': i18nKey('开始发布'),
  'publish.update': i18nKey('更新发布结果'),
  'download': i18nKey('保存作品'),
  'task.cancel': i18nKey('取消任务'),
  'task.resolve': i18nKey('处理失败任务'),
  'report.export': i18nKey('导出报表'),
  'config.export': i18nKey('导出配置'),
  'config.import': i18nKey('导入配置'),
  'diag.export': i18nKey('导出诊断包'),
  'read.diag': i18nKey('读取诊断'),
  'read.selftest': i18nKey('读取自检'),
};

const PREFIX_LABELS: Record<string, string> = {
  library: i18nKey('资料库'),
  dl: i18nKey('链接下载'),
  tr: i18nKey('文案提取'),
  remix: i18nKey('视频二创'),
  pub: i18nKey('发布'),
  collect: i18nKey('关键词采集'),
  monx: i18nKey('主页监控'),
  danmaku: i18nKey('弹幕'),
  cm: i18nKey('评论'),
  rules: i18nKey('自动评论规则'),
  dm: i18nKey('私信'),
  ai: i18nKey('AI 助手'),
  webhook: 'Webhook',
  profile: i18nKey('多账号'),
};

export function auditKindLabel(kind: string): string {
  const k = String(kind || '');
  if (KIND_LABELS[k]) return i18nT(KIND_LABELS[k]);
  const prefix = k.split('.')[0];
  if (PREFIX_LABELS[prefix]) return `${i18nT(PREFIX_LABELS[prefix])} · ${k.slice(prefix.length + 1)}`;
  return k;
}

export const AUDIT_PREFIX_GROUPS = Object.keys(PREFIX_LABELS);
