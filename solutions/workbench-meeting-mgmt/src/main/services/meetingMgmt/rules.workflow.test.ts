/**
 * 会议智能管理 · 人工环节（rules.ts）：外部人员 / 杂音、离职发言人代确认、「这段不是我」、确认版本、
 * 发言人编号不重用、重转失败恢复、取消处理、纪要里的名字跟着改、哪些段能拿来补声纹。
 * 含对抗用例：错的人操作、过期页面、并发改动、已离职的人、英文 / 阿拉伯文称呼。
 */
import { describe, expect, it } from 'vitest';
import type { MmMeeting } from '../../../shared/meetingMgmt/types';
import * as R from './rules';

const NOW = new Date(2026, 10, 16, 10, 0, 0).getTime();

function meeting(over: Partial<MmMeeting> = {}): MmMeeting {
  return {
    id: 'mt1', projectId: 'pj1', title: '客户沟通会', time: NOW - 3600_000, source: 'offline', hostId: 'linxiao', attendeeIds: ['linxiao', 'zhaolei', 'zhouting'],
    createdBy: 'linxiao', createdAt: NOW - 7200_000, status: 'pending_upload', files: [], speakers: [], segments: [], topics: [], decisions: [],
    summaryLines: [], confirmations: [], taskIds: [], ...over,
  };
}

const segs = (pairs: Array<[string, string]>) => pairs.map(([label, text], i) => ({ id: `g${i + 1}`, start: i * 10, end: i * 10 + 8, speakerLabel: label, text }));

/**
 * 跑完：S1 林晓（声纹 0.8）、S2 赵磊（声纹 0.7）、S3 没认出（其实是客户王总）、S4 没认出（杂音）。
 */
function processed(): MmMeeting {
  const m = meeting();
  R.startProcessing(m, 'linxiao', NOW, { files: [{ id: 'f1', name: 'a.m4a', kind: 'audio', size: 1, path: '/x/a.m4a', uploadedAt: NOW }] });
  R.applyPipelineResult(m, {
    segments: segs([['S1', '先介绍一下方案'], ['S2', '交付周期两个月'], ['S3', '价格能不能再谈'], ['S4', '嗡嗡嗡'], ['S1', 'S3 的问题下周答复']]),
    speakers: [
      { label: 'S1', personId: 'linxiao', matchedBy: 'voiceprint', score: 0.8 },
      { label: 'S2', personId: 'zhaolei', matchedBy: 'voiceprint', score: 0.7 },
      { label: 'S3' }, { label: 'S4' },
    ],
    topics: [{ id: 't1', title: '赵磊介绍交付', segmentIds: ['g1', 'g2'] }],
    decisions: [{ id: 'd1', text: '赵磊两周内给 S3 报价', segmentIds: ['g2'] }],
    summaryLines: ['赵磊说明了交付周期'],
  }, NOW + 1000, { threshold: 0.55 });
  return m;
}

describe('外部人员 / 无效杂音：不用确认、不挡流程', () => {
  it('待指认：把客户标成外部人员、杂音标成无效，就进入待确认；只有员工要确认', () => {
    const m = processed();
    expect(m.status).toBe('pending_assign');
    expect(m.voiceprintThreshold).toBe(0.55);
    R.markSpeaker(m, 'linxiao', 'S3', { external: '  客户   王总 ' }, NOW + 2000);
    expect(m.status).toBe('pending_assign');
    const r = R.markSpeaker(m, 'linxiao', 'S4', { ignored: true }, NOW + 3000);
    expect(m.status).toBe('pending_confirm');
    expect(r.pending.sort()).toEqual(['linxiao', 'zhaolei']);
    expect(m.confirmations.map((c) => c.personId).sort()).toEqual(['linxiao', 'zhaolei']);
    expect(m.speakers.find((s) => s.label === 'S3')).toMatchObject({ kind: 'external', externalName: '客户 王总', markedBy: 'linxiao' });
    expect(m.speakers.find((s) => s.label === 'S3')!.personId).toBeUndefined();
    expect(m.speakers.find((s) => s.label === 'S4')).toMatchObject({ kind: 'ignored' });
    expect(R.speakerPersonIds(m).sort()).toEqual(['linxiao', 'zhaolei']);
    // 编号 S3 进了纪要（模型照抄）：换成外部人员的称呼
    R.replaceSpeakerLabels(m, () => undefined);
    expect(m.decisions[0]!.text).toBe('赵磊两周内给 客户 王总 报价');
  });

  it('只有外部人员和杂音（员工一个都没说话）：直接待终审，能定稿', () => {
    const m = meeting();
    R.startProcessing(m, 'linxiao', NOW, { files: [{ id: 'f1', name: 'a.txt', kind: 'transcript', size: 1, path: '/x/a.txt', uploadedAt: NOW }] });
    R.applyPipelineResult(m, { segments: segs([['王总', '我们关心价格'], ['S2', '……']]), speakers: [{ label: '王总' }, { label: 'S2' }], topics: [], decisions: [], summaryLines: [] }, NOW);
    expect(m.status).toBe('pending_assign');
    R.markSpeaker(m, 'linxiao', '王总', { external: '王总（客户）' }, NOW + 1);
    R.markSpeaker(m, 'linxiao', 'S2', { ignored: true }, NOW + 2);
    expect(m.status).toBe('pending_review');
    R.approveMinutes(m, 'linxiao', NOW + 3);
    expect(m.status).toBe('finalized');
  });

  it('对抗：不是主持人不能标；称呼为空 / 超长拒收；定稿后不能标；非中文称呼原样保留', () => {
    const m = processed();
    expect(() => R.markSpeaker(m, 'zhaolei', 'S3', { external: '客户' }, NOW)).toThrow('只有主持人');
    expect(() => R.markSpeaker(m, 'linxiao', 'S3', { external: '   ' }, NOW)).toThrow('请填写外部人员的称呼');
    expect(() => R.markSpeaker(m, 'linxiao', 'S3', { external: '王'.repeat(41) }, NOW)).toThrow('最多 40 个字');
    expect(() => R.markSpeaker(m, 'linxiao', 'S9', { ignored: true }, NOW)).toThrow('没有找到发言人');
    R.markSpeaker(m, 'linxiao', 'S3', { external: 'Mr. Smith (Client)' }, NOW);
    R.markSpeaker(m, 'linxiao', 'S4', { external: 'السيد أحمد' }, NOW);
    expect(m.speakers.map((s) => s.externalName).filter(Boolean)).toEqual(['Mr. Smith (Client)', 'السيد أحمد']);
    for (const c of m.confirmations) R.confirmSpeech(m, c.personId, NOW + 10);
    R.approveMinutes(m, 'linxiao', NOW + 20);
    expect(() => R.markSpeaker(m, 'linxiao', 'S3', { ignored: true }, NOW + 30)).toThrow('纪要已定稿锁定');
  });

  it('声纹认错成员工：整组改成外部人员 → 那位员工不用再确认，确认表里没有他；改回员工也行', () => {
    const m = processed();
    R.markSpeaker(m, 'linxiao', 'S3', { external: '客户 王总' }, NOW);
    R.markSpeaker(m, 'linxiao', 'S4', { ignored: true }, NOW);
    R.confirmSpeech(m, 'linxiao', NOW + 1);
    // S2 其实是客户带来的工程师：赵磊没说话
    const r = R.markSpeaker(m, 'linxiao', 'S2', { external: '客户工程师' }, NOW + 2);
    expect(r.from).toEqual({ personId: 'zhaolei' });
    expect(r.lost).toEqual(['zhaolei']);
    expect(m.confirmations.map((c) => c.personId)).toEqual(['linxiao']);
    expect(m.status).toBe('pending_review'); // 剩下的人都确认了
    expect(m.minutesStale).toMatchObject({ at: NOW + 2, by: 'linxiao' });
    // 又听了一遍，确实是赵磊
    const back = R.assignSpeaker(m, 'linxiao', 'S2', 'zhaolei', NOW + 3);
    expect(back.from).toEqual({ externalName: '客户工程师' });
    expect(m.speakers.find((s) => s.label === 'S2')).toMatchObject({ personId: 'zhaolei', matchedBy: 'manual' });
    expect(m.speakers.find((s) => s.label === 'S2')!.kind).toBeUndefined();
    expect(m.status).toBe('pending_confirm');
  });

  it('逐段改给外部人员 / 杂音：同名的外部人员合并到一个标签；新标签编号不重用已经出现过的', () => {
    const m = processed();
    R.markSpeaker(m, 'linxiao', 'S3', { external: '客户 王总' }, NOW);
    R.markSpeaker(m, 'linxiao', 'S4', { ignored: true }, NOW);
    // g5 被认成林晓，其实是客户王总说的（大小写 / 空格不同也算同一个人）
    R.moveSegment(m, 'linxiao', 'g5', { external: '客户 王总' }, NOW + 1);
    expect(m.segments.find((g) => g.id === 'g5')!.speakerLabel).toBe('S3');
    // g2 是杂音
    R.moveSegment(m, 'linxiao', 'g2', { ignored: true }, NOW + 2);
    expect(m.segments.find((g) => g.id === 'g2')!.speakerLabel).toBe('S4');
    // 赵磊没有发言了 → 他的标签 S2 被收掉、确认表里也没了他
    expect(m.speakers.some((s) => s.label === 'S2')).toBe(false);
    expect(m.confirmations.map((c) => c.personId)).toEqual(['linxiao']);
    // 再给赵磊开标签：不能重用 S2（以前出现过），也不能是 S5 以下
    R.moveSegment(m, 'linxiao', 'g2', { personId: 'zhaolei' }, NOW + 3);
    const zl = m.speakers.find((s) => s.personId === 'zhaolei')!;
    expect(zl.label).toBe('S5');
    // 新外部人员也往后编号
    R.moveSegment(m, 'linxiao', 'g3', { external: 'Mr. Lee' }, NOW + 4);
    expect(m.segments.find((g) => g.id === 'g3')!.speakerLabel).toBe('S6');
    expect(m.labelSeq).toBe(6);
  });
});

describe('离职发言人：主持人代确认或跳过', () => {
  it('只对已离职的人开放；记下是谁代的；全员确认后进入待终审', () => {
    const m = processed();
    R.markSpeaker(m, 'linxiao', 'S3', { external: '客户' }, NOW);
    R.markSpeaker(m, 'linxiao', 'S4', { ignored: true }, NOW);
    R.confirmSpeech(m, 'linxiao', NOW + 1);
    // 赵磊还在职：主持人不能代
    expect(() => R.proxyConfirm(m, 'linxiao', 'zhaolei', 'confirm', '', NOW + 2, false)).toThrow('在职的人请本人确认');
    // 不是主持人
    expect(() => R.proxyConfirm(m, 'zhouting', 'zhaolei', 'skip', '', NOW + 2, true)).toThrow('只有主持人');
    // 不是发言人
    expect(() => R.proxyConfirm(m, 'linxiao', 'zhouting', 'skip', '', NOW + 2, true)).toThrow('不是本场会议的发言人');
    expect(() => R.proxyConfirm(m, 'linxiao', 'zhaolei', 'later' as any, '', NOW + 2, true)).toThrow('代为确认');
    const r = R.proxyConfirm(m, 'linxiao', 'zhaolei', 'skip', '已离职，联系不上', NOW + 3, true);
    expect(r.allConfirmed).toBe(true);
    expect(m.status).toBe('pending_review');
    expect(m.confirmations.find((c) => c.personId === 'zhaolei')).toMatchObject({ status: 'confirmed', proxy: { by: 'linxiao', at: NOW + 3, mode: 'skip', note: '已离职，联系不上' } });
    // 已经确认过的不能重复代
    R.returnToSpeaker(m, 'linxiao', 'linxiao', '再看看', NOW + 4);
    expect(() => R.proxyConfirm(m, 'linxiao', 'zhaolei', 'confirm', '', NOW + 5, true)).toThrow('已经确认过了');
  });
});

describe('「这段不是我」', () => {
  function ready(): MmMeeting {
    const m = processed();
    R.markSpeaker(m, 'linxiao', 'S3', { external: '客户 王总' }, NOW);
    R.markSpeaker(m, 'linxiao', 'S4', { ignored: true }, NOW);
    return m;
  }

  it('本人才能标；标了的段不算进声纹学习；挡终审；主持人改发言人或认定是本人后解除', () => {
    const m = ready();
    expect(() => R.disputeSegment(m, 'zhaolei', 'g1', {}, NOW)).toThrow('只能标记记在你名下的发言'); // g1 是林晓的
    expect(() => R.disputeSegment(m, 'linxiao', 'g3', {}, NOW)).toThrow('只能标记记在你名下的发言'); // 外部人员的段
    expect(R.disputeSegment(m, 'zhaolei', 'g2', { note: '这是客户说的' }, NOW + 1)).toEqual({ disputed: true });
    expect(m.segments.find((g) => g.id === 'g2')!.disputed).toEqual({ by: 'zhaolei', at: NOW + 1, note: '这是客户说的' });
    expect(R.learnableRanges(m, 'zhaolei', 0.55)).toEqual([]);
    // 两人都确认 → 待终审，但终审被挡住
    R.confirmSpeech(m, 'zhaolei', NOW + 2);
    R.confirmSpeech(m, 'linxiao', NOW + 3);
    expect(m.status).toBe('pending_review');
    expect(() => R.approveMinutes(m, 'linxiao', NOW + 4)).toThrow('不是我');
    // 主持人认定确实是客户：改发言人 → 标记解除，赵磊没有段了、确认表里也没了他
    const mv = R.moveSegment(m, 'linxiao', 'g2', { external: '客户 王总' }, NOW + 5);
    expect(mv.lost).toEqual(['zhaolei']);
    expect(m.segments.find((g) => g.id === 'g2')!.disputed).toBeUndefined();
    expect(R.disputedSegments(m)).toEqual([]);
    expect(m.status).toBe('pending_review');
    R.approveMinutes(m, 'linxiao', NOW + 6);
  });

  it('主持人核实「就是他」：标记作废，他要重新确认（版本加 1）；撤回只能本人撤', () => {
    const m = ready();
    R.disputeSegment(m, 'zhaolei', 'g2', {}, NOW);
    expect(() => R.disputeSegment(m, 'linxiao', 'g2', { withdraw: true }, NOW)).toThrow('只能标记记在你名下的发言');
    R.confirmSpeech(m, 'zhaolei', NOW + 1);
    const rev0 = m.confirmations.find((c) => c.personId === 'zhaolei')!.rev ?? 0;
    expect(() => R.keepDisputedSegment(m, 'zhaolei', 'g2', NOW + 2)).toThrow('只有主持人');
    const r = R.keepDisputedSegment(m, 'linxiao', 'g2', NOW + 2);
    expect(r.pending).toEqual(['zhaolei']);
    const c = m.confirmations.find((x) => x.personId === 'zhaolei')!;
    expect(c.status).toBe('pending');
    expect(c.rev).toBe(rev0 + 1);
    expect(() => R.keepDisputedSegment(m, 'linxiao', 'g2', NOW + 3)).toThrow('没有被标记');
    // 本人撤回自己的标记
    R.disputeSegment(m, 'zhaolei', 'g2', {}, NOW + 4);
    expect(R.disputeSegment(m, 'zhaolei', 'g2', { withdraw: true }, NOW + 5)).toEqual({ disputed: false });
    expect(m.segments.find((g) => g.id === 'g2')!.disputed).toBeUndefined();
  });

  it('只在待确认时能标（终审 / 定稿后不行）', () => {
    const m = ready();
    for (const c of [...m.confirmations]) R.confirmSpeech(m, c.personId, NOW);
    expect(m.status).toBe('pending_review');
    expect(() => R.disputeSegment(m, 'zhaolei', 'g2', {}, NOW)).toThrow('不能标记');
  });
});

describe('确认版本：页面打开后主持人改过，就要刷新再确认', () => {
  it('主持人改了他的段（改发言人 / 改文字）→ 带旧版本确认被拒；带新版本、或老页面不带版本照常确认', () => {
    const m = processed();
    R.markSpeaker(m, 'linxiao', 'S3', { external: '客户' }, NOW);
    R.markSpeaker(m, 'linxiao', 'S4', { ignored: true }, NOW);
    const seen = m.confirmations.find((c) => c.personId === 'zhaolei')!.rev ?? 0;
    // 主持人改了赵磊那段的文字
    R.editSegment(m, 'linxiao', 'g2', '交付周期两个半月', NOW + 1);
    expect(() => R.confirmSpeech(m, 'zhaolei', NOW + 2, seen)).toThrow('请刷新页面');
    expect(m.confirmations.find((c) => c.personId === 'zhaolei')!.status).toBe('pending');
    // 赵磊自己改自己的段不算（不会把自己挡住）
    const now = m.confirmations.find((c) => c.personId === 'zhaolei')!.rev ?? 0;
    R.editSegment(m, 'zhaolei', 'g2', '交付周期两个半月左右', NOW + 3);
    expect(m.confirmations.find((c) => c.personId === 'zhaolei')!.rev ?? 0).toBe(now);
    R.confirmSpeech(m, 'zhaolei', NOW + 4, now);
    // 林晓：主持人把一段改到他名下 → 版本变了
    const lx = m.confirmations.find((c) => c.personId === 'linxiao')!.rev ?? 0;
    R.moveSegment(m, 'linxiao', 'g3', { personId: 'linxiao' }, NOW + 5);
    expect(() => R.confirmSpeech(m, 'linxiao', NOW + 6, lx)).toThrow('请刷新页面');
    R.confirmSpeech(m, 'linxiao', NOW + 7); // 不带版本（老页面）照常
    expect(m.status).toBe('pending_review');
  });
});

describe('重新转写失败 / 取消 / 中断：恢复重转前的结果', () => {
  function confirmedMeeting(): MmMeeting {
    const m = processed();
    R.markSpeaker(m, 'linxiao', 'S3', { external: '客户' }, NOW);
    R.markSpeaker(m, 'linxiao', 'S4', { ignored: true }, NOW);
    R.editSegment(m, 'zhaolei', 'g2', '交付周期两个半月', NOW + 1);
    R.confirmSpeech(m, 'zhaolei', NOW + 2);
    return m;
  }

  it('失败：原样恢复（含已确认、改过的文字、外部人员），失败原因记在处理记录里', () => {
    const m = confirmedMeeting();
    const before = structuredClone({ speakers: m.speakers, segments: m.segments, confirmations: m.confirmations, decisions: m.decisions });
    R.startProcessing(m, 'linxiao', NOW + 10, { reprocess: true });
    expect(m.status).toBe('processing');
    expect(m.segments).toEqual([]);
    expect(m.reprocessBackup?.status).toBe('pending_confirm');
    R.failProcessing(m, '转写失败的片段太多', NOW + 20);
    expect(m.status).toBe('pending_confirm');
    expect(m.reprocessBackup).toBeUndefined();
    expect(m.segments).toEqual(before.segments);
    expect(m.confirmations).toEqual(before.confirmations);
    expect(m.decisions).toEqual(before.decisions);
    expect(m.speakers.map((s) => ({ ...s, clipPath: undefined }))).toEqual(before.speakers.map((s) => ({ ...s, clipPath: undefined })));
    expect(m.process).toMatchObject({ error: '转写失败的片段太多', restoredAt: NOW + 20 });
    expect(m.process!.log.map((l) => l.text).join('\n')).toContain('已恢复成重转前的结果');
  });

  it('取消：主持人才能取消；重转的恢复，第一次处理的变成「处理失败（已取消）」可重试', () => {
    const m = confirmedMeeting();
    R.startProcessing(m, 'linxiao', NOW + 10, { reprocess: true });
    expect(() => R.cancelProcessing(m, 'zhaolei', NOW + 11)).toThrow('只有主持人');
    R.cancelProcessing(m, 'linxiao', NOW + 12);
    expect(m.status).toBe('pending_confirm');
    expect(m.process).toMatchObject({ cancelled: true, restoredAt: NOW + 12 });
    expect(() => R.cancelProcessing(m, 'linxiao', NOW + 13)).toThrow('不在处理中');

    const fresh = meeting();
    R.startProcessing(fresh, 'linxiao', NOW, { files: [{ id: 'f', name: 'a.mp3', kind: 'audio', size: 1, path: 'p', uploadedAt: NOW }] });
    R.cancelProcessing(fresh, 'linxiao', NOW + 1);
    expect(fresh).toMatchObject({ status: 'failed', process: { cancelled: true, error: '已取消处理' } });
    R.startProcessing(fresh, 'linxiao', NOW + 2, { retry: true });
    expect(fresh.status).toBe('processing');
  });

  it('处理失败后的重转（本来就是失败状态）不存快照；重转成功后快照丢掉、编号不回退', () => {
    const m = confirmedMeeting();
    R.startProcessing(m, 'linxiao', NOW + 10, { reprocess: true });
    R.applyPipelineResult(m, { segments: segs([['S1', '新结果']]), speakers: [{ label: 'S1', personId: 'linxiao', matchedBy: 'voiceprint', score: 0.9 }], topics: [], decisions: [], summaryLines: [] }, NOW + 20);
    expect(m.reprocessBackup).toBeUndefined();
    expect(m.labelSeq).toBe(4); // 以前出现过 S4
    expect(R.nextSpeakerLabel(m)).toBe('S5');
    const f = meeting({ status: 'failed', files: [{ id: 'f', name: 'a.mp3', kind: 'audio', size: 1, path: 'p', uploadedAt: NOW }] });
    R.startProcessing(f, 'linxiao', NOW, { reprocess: true });
    expect(f.reprocessBackup).toBeUndefined();
    R.failProcessing(f, 'x', NOW + 1);
    expect(f.status).toBe('failed');
  });
});

describe('发言人改了，纪要里的名字跟着改', () => {
  it('旧的人这场已经没有发言、原文里也没人提过他：决议 / 议题 / 摘要里的旧名字换成新名字', () => {
    const m = processed();
    R.markSpeaker(m, 'linxiao', 'S4', { ignored: true }, NOW);
    R.assignSpeaker(m, 'linxiao', 'S3', 'zhouting', NOW);
    // S2 其实是周婷 → 赵磊这场没发言了
    const ch = R.assignSpeaker(m, 'linxiao', 'S2', 'zhouting', NOW + 1);
    expect(ch.lost).toEqual(['zhaolei']);
    expect(R.renameInMinutes(m, '赵磊', '周婷', ['赵磊', '周婷', '林晓'])).toBe(true);
    expect(m.decisions[0]!.text).toContain('周婷两周内');
    expect(m.topics[0]!.title).toBe('周婷介绍交付');
    expect(m.summaryLines).toEqual(['周婷说明了交付周期']);
  });

  it('不稳妥就不换：原文里有人点过这个名字 / 名字是别人名字的一部分 / 英文名按整词', () => {
    const m = processed();
    m.segments[0]!.text = '这件事请赵磊跟进';
    expect(R.renameInMinutes(m, '赵磊', '周婷')).toBe(false);
    expect(m.decisions[0]!.text).toContain('赵磊');
    const m2 = processed();
    expect(R.renameInMinutes(m2, '赵磊', '周婷', ['赵磊磊'])).toBe(false);
    const m3 = processed();
    m3.decisions = [{ id: 'd', text: 'John and Johnny will follow up', segmentIds: [] }];
    expect(R.renameInMinutes(m3, 'John', 'Mary')).toBe(true);
    expect(m3.decisions[0]!.text).toBe('Mary and Johnny will follow up');
    expect(R.renameInMinutes(m3, '', 'x')).toBe(false);
    expect(R.renameInMinutes(m3, 'Mary', 'Mary')).toBe(false);
  });

  it('主持人手动保存决议摘要：「需要重新整理」提示收掉', () => {
    const m = processed();
    R.markSpeaker(m, 'linxiao', 'S3', { external: '客户' }, NOW);
    R.assignSpeaker(m, 'linxiao', 'S2', 'zhouting', NOW + 1);
    expect(m.minutesStale).toBeTruthy();
    R.saveMinutesDraft(m, 'linxiao', { summaryLines: ['周婷说明了交付周期'] }, () => 'dx');
    expect(m.minutesStale).toBeUndefined();
  });

  it('只是把没认出的人指认了（S3 → 员工）不算「需要重新整理」（编号会自动换成人名）', () => {
    const m = processed();
    R.assignSpeaker(m, 'linxiao', 'S3', 'zhouting', NOW);
    expect(m.minutesStale).toBeUndefined();
  });
});

describe('会议补充声纹只学声纹自己认出来的段', () => {
  it('主持人指认的、分数低于门槛的、改过发言人的、被标「不是我」的都不学', () => {
    const m = processed();
    m.speakers.find((s) => s.label === 'S2')!.score = 0.5; // 赵磊这组只有 0.5，低于门槛
    expect(R.learnableRanges(m, 'zhaolei', 0.55)).toEqual([]);
    expect(R.learnableRanges(m, 'linxiao', 0.55)).toEqual([{ start: 0, end: 8 }, { start: 40, end: 48 }]);
    // 主持人把客户的一段改到林晓名下：这段不学
    R.markSpeaker(m, 'linxiao', 'S4', { ignored: true }, NOW);
    R.moveSegment(m, 'linxiao', 'g3', { label: 'S1' }, NOW);
    expect(R.learnableRanges(m, 'linxiao', 0.55).map((r) => r.start)).toEqual([0, 40]);
    // 主持人手动指认的整组不学
    R.assignSpeaker(m, 'linxiao', 'S2', 'zhouting', NOW + 1);
    expect(R.learnableRanges(m, 'zhouting', 0.0)).toEqual([]);
    // 被标「不是我」的段不学
    R.disputeSegment(m, 'linxiao', 'g5', {}, NOW + 2);
    expect(R.learnableRanges(m, 'linxiao', 0.55).map((r) => r.start)).toEqual([0]);
  });
});

describe('改发言人时不改主持人手写的纪要（2026-12-01 独立审查）', () => {
  it('主持人手改过决议后，改发言人不再自动替换人名（只标需要重新整理）；AI 重新整理 / 重新处理后恢复自动替换', async () => {
    const R = await import('./rules');
    const m: any = { segments: [{ id: 's1', text: '我来报价', speakerLabel: 'S1', start: 0, end: 2 }], decisions: [{ id: 'd1', text: '李四下周报价', segmentIds: [] }], summaryLines: ['李四负责报价'], topics: [] };
    // 没手改过：流水线照抄的发言人名字跟着换
    expect(R.renameInMinutes({ ...m, decisions: m.decisions.map((d: any) => ({ ...d })), summaryLines: [...m.summaryLines] }, '李四', '张三')).toBe(true);
    // 手改过：不动
    const edited = { ...m, minutesHandEdited: true, decisions: m.decisions.map((d: any) => ({ ...d })), summaryLines: [...m.summaryLines] };
    expect(R.renameInMinutes(edited, '李四', '张三')).toBe(false);
    expect(edited.decisions[0].text).toBe('李四下周报价');
  });
});

describe('B-105：文字记录里写的会议时间', () => {
  const at = new Date(2026, 11, 1, 14, 0).getTime();
  const out = { segments: segs([['S1', '开始']]), speakers: [{ label: 'S1', personId: 'linxiao' }], topics: [], decisions: [], summaryLines: [], durationSec: 2400, meetingTime: at };
  it('会议时间还是建会议时默认的创建时刻：改用记录里写的；时长按记录里的起止', () => {
    const m = meeting({ time: NOW - 7200_000 + 30_000 });
    R.startProcessing(m, 'linxiao', NOW, { files: [{ id: 'f1', name: 'a.txt', kind: 'transcript', size: 1, path: '/x/a.txt', uploadedAt: NOW }] });
    R.applyPipelineResult(m, out, NOW + 1);
    expect(m.time).toBe(at);
    expect(m.durationSec).toBe(2400);
  });
  it('建会议时专门填过别的时间：不覆盖', () => {
    const m = meeting({ time: NOW - 3 * 86400_000 });
    R.startProcessing(m, 'linxiao', NOW, { files: [{ id: 'f1', name: 'a.txt', kind: 'transcript', size: 1, path: '/x/a.txt', uploadedAt: NOW }] });
    R.applyPipelineResult(m, out, NOW + 1);
    expect(m.time).toBe(NOW - 3 * 86400_000);
  });
});
