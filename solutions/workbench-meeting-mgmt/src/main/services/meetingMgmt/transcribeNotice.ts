/**
 * 会议录音转写完成 / 失败的通知内容（纯函数，单测覆盖去重规则）。
 *
 * 通知谁：开始这次处理的人（上传 / 重试 / 重新转写，MmProcessState.by）和主持人，去重。
 * 去重规则（同一人、同一场会议、这一次转写完成时最多一条）：
 *   - 他本人就是待确认的发言人 → 不单发「转写完成」，把它并进他的「发言待确认」（标题、摘要都写转写完成）；
 *   - 会议直接进了待终审、他是主持人 → 并进「纪要待终审」；
 *   - 其余情况（待指认、他不用确认发言…）→ 单发一条「转写完成」。
 *   其他发言人照旧只收「发言待确认」。失败时上传人和主持人各一条「转写失败」（是同一个人就一条）。
 * 电脑系统通知（运行方案的这台电脑）：完成 / 失败各一条，点开落到会议详情。
 */
import { t as i18nT } from '@totalclaw/i18n';
import type { MmLink, MmMeeting, MmNoticeType } from '../../../shared/meetingMgmt/types';

export interface NoticeDraft { to: string; type: MmNoticeType; title: string; summary: string; link: MmLink }

/** 电脑系统通知（标题 + 一两句正文；点开去 link） */
export interface DesktopNotice { title: string; body: string; link: MmLink }

export interface TranscribeNoticePlan {
  drafts: NoticeDraft[];
  desktop: DesktopNotice;
}

/** 转写完成 / 失败要通知的人：开始处理的人在前、主持人在后，去重、去空 */
export function transcribeRecipients(m: Pick<MmMeeting, 'hostId' | 'process'>): string[] {
  const out: string[] = [];
  for (const id of [m.process?.by, m.hostId]) if (id && !out.includes(id)) out.push(id);
  return out;
}

/** 一共几段发言、几段的发言人还没认定（声纹拿不准标「待确认」、需要主持人试听指认） */
export function transcribeCounts(m: Pick<MmMeeting, 'segments' | 'speakers'>): { segments: number; unresolved: number } {
  const unresolvedLabels = new Set(m.speakers.filter((s) => !s.personId && s.kind !== 'external' && s.kind !== 'ignored').map((s) => s.label));
  // 段落上的标签在发言人表里找不到，也算没认定
  const known = new Set(m.speakers.map((s) => s.label));
  const unresolved = m.segments.filter((g) => unresolvedLabels.has(g.speakerLabel) || !known.has(g.speakerLabel)).length;
  return { segments: m.segments.length, unresolved };
}

/** 「共 N 段发言，M 段待确认」（都认出来了只写共几段） */
export function countsText(c: { segments: number; unresolved: number }): string {
  return c.unresolved > 0
    ? i18nT('共 {n} 段发言，{m} 段待确认', { n: c.segments, m: c.unresolved })
    : i18nT('共 {n} 段发言', { n: c.segments });
}

/** 下一步该谁做什么（按会议现在的状态；主持人和其他人说法不同） */
function nextStep(m: Pick<MmMeeting, 'status' | 'hostId'>, to: string, pending: string[]): string {
  const host = to === m.hostId;
  switch (m.status) {
    case 'pending_assign': return host ? i18nT('请试听后指认发言人') : i18nT('等主持人指认发言人');
    case 'pending_confirm': return i18nT('已通知 {n} 位发言人确认', { n: pending.length });
    case 'pending_review': return host ? i18nT('请终审纪要') : i18nT('等主持人终审');
    default: return '';
  }
}

const join2 = (a: string, b: string): string => (a && b ? `${a}${i18nT('；')}${b}` : a || b);

/**
 * 流水线成功后的全部通知：发言待确认（照旧发给每位待确认的人）+ 上传人 / 主持人的「转写完成」（按上面的规则合并）。
 * m 是写入结果后的会议；pending 是这次进入「未确认」的发言人。
 */
export function planTranscribeDone(m: MmMeeting, pending: string[], projectName: string): TranscribeNoticePlan {
  const link: MmLink = { kind: 'meeting', id: m.id };
  const counts = transcribeCounts(m);
  const ct = countsText(counts);
  const recipients = transcribeRecipients(m);
  const drafts: NoticeDraft[] = [];
  const merged = new Set<string>();

  if (m.status === 'pending_confirm' && pending.length) {
    for (const to of pending) {
      if (recipients.includes(to)) {
        merged.add(to);
        drafts.push({
          to, type: 'speech_confirm', link,
          title: i18nT('转写完成，发言待确认：{p0}', { p0: m.title }),
          summary: join2(ct, i18nT('请核对并确认你在会上的发言（{p0}）', { p0: projectName })),
        });
      } else {
        drafts.push({
          to, type: 'speech_confirm', link,
          title: i18nT('发言待确认：{p0}', { p0: m.title }),
          summary: i18nT('请核对并确认你在会上的发言（{p0}）', { p0: projectName }),
        });
      }
    }
  } else if (m.status === 'pending_review') {
    merged.add(m.hostId);
    drafts.push({
      to: m.hostId, type: 'minutes_review', link,
      title: i18nT('转写完成，纪要待终审：{p0}', { p0: m.title }),
      summary: join2(ct, i18nT('没有要员工确认的发言，请终审（{p0}）', { p0: projectName })),
    });
  }

  for (const to of recipients) {
    if (merged.has(to)) continue;
    drafts.push({
      to, type: 'transcribe_done', link,
      title: i18nT('转写完成：{p0}', { p0: m.title }),
      summary: i18nT('{p0}（{p1}）', { p0: join2(ct, nextStep(m, to, pending)), p1: projectName }),
    });
  }

  return {
    drafts,
    desktop: { title: i18nT('《{p0}》转写完成', { p0: m.title }), body: join2(ct, nextStep(m, m.hostId, pending)), link },
  };
}

/** 流水线失败后的通知：上传人和主持人各一条「转写失败」；重新转写失败时说明已恢复成原来的结果 */
export function planTranscribeFailed(m: MmMeeting, error: string, projectName: string): TranscribeNoticePlan {
  const link: MmLink = { kind: 'meeting', id: m.id };
  const reason = i18nT('原因：{p0}', { p0: String(error || i18nT('处理失败')).slice(0, 200) });
  const restored = !!m.process?.restoredAt && m.status !== 'failed';
  const tail = restored ? i18nT('重新转写没有完成，已恢复成重转前的结果') : i18nT('可以在会议详情里重试或换文件重新上传');
  const drafts: NoticeDraft[] = transcribeRecipients(m).map((to) => ({
    to, type: 'transcribe_failed' as const, link,
    title: i18nT('转写失败：{p0}', { p0: m.title }),
    summary: i18nT('{p0}（{p1}）', { p0: join2(reason, tail), p1: projectName }),
  }));
  return {
    drafts,
    desktop: { title: i18nT('《{p0}》转写失败', { p0: m.title }), body: join2(reason, restored ? tail : ''), link },
  };
}
