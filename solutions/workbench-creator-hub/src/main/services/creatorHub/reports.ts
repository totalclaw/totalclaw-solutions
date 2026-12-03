/**
 * 多平台内容运营工作台 · Excel 报表与诊断包（主进程）。
 *
 * 报表：把本机已存的数据按表导出（作品、账号资料、评论、监控结果、发布、下载、任务、操作记录、每日趋势）。
 *   单元格防公式注入（= + - @ 开头的文字前面加 '）、去掉 XML 不允许的控制字符、单格限长。
 * 诊断包：只放排查需要的东西 —— 版本、设置（不含密钥）、各平台状态与风控、计数、最近的报错；
 *   不放作品标题、评论原文、昵称、页面地址的查询串。
 */
import * as XLSX from 'xlsx';
import AdmZip from 'adm-zip';
import { t as i18nT } from '@totalclaw/i18n';
import type { CreatorHubBoot } from '../../../shared/creatorHub/types';
import { dailySeries, lastDays } from '../../../shared/creatorHub/stats';
import { platformLabel } from './core';

export type ReportSheet = 'works' | 'profiles' | 'comments' | 'monitors' | 'publishes' | 'downloads' | 'tasks' | 'audit' | 'daily' | 'followers' | 'snapshots';

/** 报表范围：只导某个平台；每日趋势取近几天（默认 30，最多 180） */
export interface ReportOpts {
  platform?: string;
  days?: number;
}
export const REPORT_SHEETS: readonly ReportSheet[] = ['works', 'profiles', 'comments', 'monitors', 'publishes', 'downloads', 'tasks', 'audit', 'daily', 'followers', 'snapshots'];

// eslint-disable-next-line no-control-regex
const BAD_XML = /[\u0000-\u0008\u000b\u000c\u000e-\u001f￾￿]/g;

/** 防公式注入 + 清洗非法字符 + 限长 */
export function safeCell(v: unknown): string | number {
  if (typeof v === 'number') return Number.isFinite(v) ? v : '';
  if (v === null || v === undefined) return '';
  let s = String(v).replace(BAD_XML, '').slice(0, 32000);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return s;
}

function ts(n?: number): string {
  if (!n) return '';
  const d = new Date(n);
  const p = (x: number) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

function sheetName(k: ReportSheet): string {
  switch (k) {
    case 'works': return i18nT('作品');
    case 'profiles': return i18nT('账号资料');
    case 'comments': return i18nT('评论');
    case 'monitors': return i18nT('监控结果');
    case 'publishes': return i18nT('发布记录');
    case 'downloads': return i18nT('下载记录');
    case 'tasks': return i18nT('任务');
    case 'audit': return i18nT('操作记录');
    case 'followers': return i18nT('粉丝每日');
    case 'snapshots': return i18nT('作品每日合计');
    default: return i18nT('每日趋势');
  }
}

/** 每张表的行（第一行是表头）。纯函数，单测直接核对 */
export function reportRows(b: CreatorHubBoot, k: ReportSheet, now: number, opts: ReportOpts = {}): Array<Array<string | number>> {
  const P = (id?: string) => (id ? platformLabel(id) : '');
  /** 同平台后加的账号：平台名后带上备注（没有备注带账号 id），默认账号只写平台名 */
  const PA = (platform?: string, accountId?: string) => (accountId && accountId !== platform ? i18nT('{p0}（{p1}）', { p0: P(platform), p1: b.accountMeta?.[accountId]?.alias || b.profiles?.[accountId]?.nickname || accountId }) : P(platform));
  const rows: unknown[][] = [];
  const only = opts.platform && opts.platform !== 'all' ? opts.platform : '';
  const keep = (id?: string) => !only || id === only;
  const days = Math.min(180, Math.max(1, Math.round(Number(opts.days) || 30)));
  const dates = new Set(lastDays(days, now));
  switch (k) {
    case 'works':
      rows.push([i18nT('平台'), i18nT('标题'), i18nT('发布时间'), i18nT('状态'), i18nT('播放'), i18nT('点赞'), i18nT('评论'), i18nT('分享'), i18nT('收藏'), i18nT('链接'), i18nT('未核实'), i18nT('读取时间')]);
      for (const w of Object.values(b.works)) for (const it of w.items) {
        if (!keep(it.platform)) continue;
        rows.push([PA(it.platform, it.accountId || w.accountId), it.title, it.publishedAt || '', it.status || '', it.metrics.plays ?? '', it.metrics.likes ?? '', it.metrics.comments ?? '', it.metrics.shares ?? '', it.metrics.collects ?? '', it.url || '', it.unverified.join(' '), ts(it.fetchedAt)]);
      }
      break;
    case 'profiles':
      rows.push([i18nT('平台'), i18nT('昵称'), i18nT('粉丝'), i18nT('关注'), i18nT('获赞'), i18nT('作品数'), i18nT('未核实'), i18nT('读取时间')]);
      for (const p of Object.values(b.profiles)) if (keep(p.platform)) rows.push([PA(p.platform, p.accountId), p.nickname || '', p.metrics.followers ?? '', p.metrics.following ?? '', p.metrics.likesTotal ?? '', p.metrics.worksCount ?? '', p.unverified.join(' '), ts(p.fetchedAt)]);
      break;
    case 'comments':
      rows.push([i18nT('平台'), i18nT('作品'), i18nT('评论人'), i18nT('评论'), i18nT('时间'), i18nT('状态'), i18nT('回复'), i18nT('读取时间'), i18nT('发出时间')]);
      for (const c of b.comments) if (keep(c.platform)) rows.push([PA(c.platform, c.accountId), c.workTitle || '', c.author, c.text, c.time || '', c.status, c.final || c.draft || '', ts(c.fetchedAt), ts(c.sentAt)]);
      break;
    case 'monitors':
      rows.push([i18nT('平台'), i18nT('类型'), i18nT('关键词 / 主页'), i18nT('查看时间'), i18nT('标题'), i18nT('作者'), i18nT('数据'), i18nT('新内容'), i18nT('链接')]);
      for (const m of b.monitors) for (const r of m.runs) for (const it of r.items) {
        if (!keep(m.platform)) continue;
        rows.push([P(m.platform), m.kind === 'keyword' ? i18nT('关键词') : i18nT('公开主页'), m.query, ts(r.at), it.title, it.author || '', it.metric || '', it.isNew ? i18nT('是') : '', it.url || '']);
      }
      break;
    case 'publishes':
      rows.push([i18nT('时间'), i18nT('标题'), i18nT('平台'), i18nT('状态'), i18nT('说明'), i18nT('视频文件')]);
      for (const p of b.publishes) for (const x of p.platforms) if (keep(x.id)) rows.push([ts(p.at), p.title, P(x.id), x.state, x.note || '', p.mediaPath]);
      break;
    case 'downloads':
      rows.push([i18nT('时间'), i18nT('平台'), i18nT('标题'), i18nT('结果'), i18nT('文件'), i18nT('大小（字节）'), i18nT('原因')]);
      for (const d of b.downloads) if (keep(d.platform)) rows.push([ts(d.at), P(d.platform), d.title, d.state, d.path || '', d.bytes ?? '', d.error || '']);
      break;
    case 'tasks':
      rows.push([i18nT('创建时间'), i18nT('任务'), i18nT('平台'), i18nT('触发'), i18nT('状态'), i18nT('等待原因'), i18nT('出错原因'), i18nT('开始'), i18nT('结束')]);
      for (const t of b.tasks) if (!only || t.platform === only) rows.push([ts(t.createdAt), t.title, P(t.platform), t.trigger, t.state, t.waitReason || '', t.error || '', ts(t.startedAt), ts(t.finishedAt)]);
      break;
    case 'audit':
      rows.push([i18nT('时间'), i18nT('动作'), i18nT('平台'), i18nT('详情')]);
      for (const a of b.audit) if (!only || a.platform === only) rows.push([ts(a.at), a.kind, P(a.platform), a.detail]);
      break;
    case 'followers':
      rows.push([i18nT('日期'), i18nT('平台'), i18nT('粉丝')]);
      for (const f of b.followerSnapshots) if (keep(f.platform) && dates.has(f.date)) rows.push([f.date, P(f.platform), f.followers]);
      break;
    case 'snapshots':
      rows.push([i18nT('日期'), i18nT('平台'), i18nT('作品数'), i18nT('播放'), i18nT('点赞'), i18nT('评论'), i18nT('分享')]);
      for (const x of b.snapshots) if (keep(x.platform) && dates.has(x.date)) rows.push([x.date, P(x.platform), x.count, x.plays, x.likes, x.comments, x.shares]);
      break;
    default:
      rows.push([i18nT('日期'), i18nT('监控新内容'), i18nT('新评论'), i18nT('发布（平台次）'), i18nT('保存作品')]);
      for (const d of dailySeries(b, days, now, (only || 'all') as any)) rows.push([d.date, d.captured, d.comments, d.published, d.downloads]);
  }
  return rows.map((r) => r.map(safeCell));
}

export function writeReport(b: CreatorHubBoot, sheets: ReportSheet[], file: string, now: number, opts: ReportOpts = {}): { file: string; rows: number } {
  const wb = XLSX.utils.book_new();
  let total = 0;
  for (const k of sheets.length ? sheets : REPORT_SHEETS) {
    const rows = reportRows(b, k, now, opts);
    total += rows.length - 1;
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws['!cols'] = rows[0].map((_, i) => ({ wch: Math.min(60, Math.max(8, ...rows.slice(0, 200).map((r) => String(r[i] ?? '').length + 2))) }));
    XLSX.utils.book_append_sheet(wb, ws, sheetName(k).slice(0, 31));
  }
  XLSX.writeFile(wb, file);
  return { file, rows: total };
}

/** 页面地址只留到路径，去掉查询串与锚点（诊断包里不放个人参数） */
export function stripUrl(raw: string): string {
  try {
    const u = new URL(raw);
    return `${u.origin}${u.pathname}`;
  } catch {
    return '';
  }
}

export function diagnosticsSummary(b: CreatorHubBoot, now: number): string {
  const lines: string[] = [];
  lines.push(`# ${i18nT('多平台内容运营工作台 · 排查摘要')}`, '');
  lines.push(`- ${i18nT('生成时间')}: ${new Date(now).toISOString()}`);
  if (b.appVersion) lines.push(`- ${i18nT('应用版本')}: ${b.appVersion}`);
  lines.push(`- ${i18nT('风控方案')}: ${b.settings.scenario} · ${i18nT('夜间休眠')}: ${b.settings.quietHours?.enabled ? `${b.settings.quietHours.start}-${b.settings.quietHours.end}` : 'off'}`);
  lines.push('', `## ${i18nT('平台状态')}`, '', `| ${i18nT('平台')} | ${i18nT('登录')} | ${i18nT('风控')} | ${i18nT('作品')} | ${i18nT('最近检测')} |`, '|---|---|---|---|---|');
  // 每个账号一行（默认账号的 id 就是平台 id；同平台后加的账号 id = <平台>-<6 位>，带独立浏览器档案）
  const keys = b.platforms.flatMap((p) => [p.id as string, ...Object.values(b.accounts || {}).filter((a) => a.platform === p.id && a.id && a.id !== p.id).map((a) => a.id!)]);
  for (const id of keys) {
    const a = b.accounts[id];
    const r = b.risk[id];
    lines.push(`| ${id}${a?.browserProfile ? ' (profile)' : ''} | ${a?.status || '-'}${a?.mainStatus ? ` / main:${a.mainStatus}` : ''} | ${r?.level ? `L${r.level}${r.needsManual ? ' manual' : ''}` : '-'} | ${b.works[id]?.items.length ?? '-'} | ${ts(a?.checkedAt)} |`);
  }
  lines.push('', `## ${i18nT('计数')}`, '');
  lines.push(`- ${i18nT('评论')}: ${b.comments.length} · ${i18nT('监控')}: ${b.monitors.length} · ${i18nT('发布记录')}: ${b.publishes.length} · ${i18nT('下载记录')}: ${b.downloads.length} · ${i18nT('任务')}: ${b.tasks.length}`);
  lines.push(`- ${i18nT('通知渠道')}: ${b.notify.channels.map((c) => `${c.kind}${c.enabled ? '' : '(off)'}`).join(', ')}`);
  const errs = b.tasks.filter((t) => t.state === 'failed').slice(-20);
  lines.push('', `## ${i18nT('最近失败的任务')}`, '');
  for (const t of errs) lines.push(`- ${ts(t.finishedAt)} ${t.type} ${t.platform || ''}: ${String(t.error || '').replace(/https?:\/\/\S+/g, (m) => stripUrl(m))}`);
  const risky = b.audit.filter((a) => /risk|pause|fail|error/.test(a.kind)).slice(0, 30);
  lines.push('', `## ${i18nT('最近的风控与报错记录')}`, '');
  for (const a of risky) lines.push(`- ${ts(a.at)} ${a.kind} ${a.platform || ''}: ${String(a.detail || '').replace(/https?:\/\/\S+/g, (m) => stripUrl(m)).slice(0, 200)}`);
  return `${lines.join('\n')}\n`;
}

/** 诊断包（zip）：summary.md + settings.json（不含密钥）+ risk.json + tasks.json（去掉标题与地址） */
export function writeDiagnostics(b: CreatorHubBoot, file: string, now: number): string {
  const zip = new AdmZip();
  const summary = diagnosticsSummary(b, now);
  zip.addFile('summary.md', Buffer.from(summary, 'utf8'));
  zip.addFile('settings.json', Buffer.from(JSON.stringify({ ...b.settings, downloadDir: b.settings.downloadDir ? '<set>' : '' }, null, 2), 'utf8'));
  zip.addFile('risk.json', Buffer.from(JSON.stringify(b.risk, null, 2), 'utf8'));
  zip.addFile('tasks.json', Buffer.from(JSON.stringify(b.tasks.map((t) => ({ type: t.type, platform: t.platform, trigger: t.trigger, state: t.state, waitReason: t.waitReason, error: t.error, createdAt: t.createdAt, finishedAt: t.finishedAt })), null, 2), 'utf8'));
  zip.writeZip(file);
  return summary;
}
