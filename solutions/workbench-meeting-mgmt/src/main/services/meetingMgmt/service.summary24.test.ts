/**
 * 会议智能管理 2.4.0 服务层用例：项目总结「一句话改」（assist.project.summary.revise）。
 * 真的服务 + 真的规则 + 真落盘（临时目录），演示组织；总结报告由服务按真流程生成（假模型对叙述不回，走内置文案），
 * 改总结的模型回复按提示词第一行【会议助手:summary-revise】分流。
 *
 *   - 权限和「在线修改」一样：项目负责人、结项中、报告已生成、不在生成中；要求为空要说一句
 *   - 只改模型点名的章节，其余章节（含统计表）一个字不动；报告标题不让改
 *   - 章节正文里材料没有的数字整句删掉并回报删了几句；一二级标题不许写进章节
 *   - 新增章节按 after 插入；和已有章节同名的当成改写；太长的章节只读；不能删光
 *   - 只出草稿不落盘；接着改用 base；应用走 project.summary.save
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

vi.mock('../accountScope', () => ({ accountPath: (...sub: string[]) => join(tmpdir(), 'mm-s24-unused', ...sub) }));
vi.mock('../sealedSecret', () => ({ canSealSecret: () => true, sealSecret: (s: string) => `S:${s}`, unsealSecret: (s: string) => s.slice(2) }));

import { MeetingMgmtStore } from './store';
import { MeetingMgmtService, type MmExternals } from './service';
import { joinReport, splitReport } from './pipeline/assist';
import type { MmLlm } from './llm';

const NOW = new Date(2026, 10, 16, 10, 0, 0).getTime();
let tmp = '';
beforeAll(() => { tmp = mkdtempSync(join(tmpdir(), 'mm-s24-')); });
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

/** 假模型：只认【会议助手:summary-revise】；记下提示词 */
function reviseLlm(reply: ((prompt: string) => unknown) | null): { llm: MmLlm; prompts: string[] } {
  const prompts: string[] = [];
  const llm: MmLlm = async (prompt) => {
    prompts.push(prompt);
    if (!/^【会议助手:summary-revise】/.test(prompt)) return null;
    return reply ? JSON.stringify(reply(prompt)) : null;
  };
  return { llm, prompts };
}

const PID = 'pj_dfactory';

async function make(dir: string, reply: ((prompt: string) => unknown) | null = () => ({ reply: '好的。', changes: [], unsupported: false })) {
  const store = new MeetingMgmtStore(() => join(tmp, dir));
  const ext: Partial<MmExternals> = {
    startScheduler: vi.fn(() => () => {}),
    seal: { can: () => true, seal: (s: string) => `S:${s}`, unseal: (s: string) => s.slice(2) },
    createWecomBot: () => ({ start: () => {}, stop: async () => {} }),
  };
  const { llm, prompts } = reviseLlm(reply);
  const svc = new MeetingMgmtService({ store, llm, emit: () => {}, now: () => NOW, ext, logger: { warn: vi.fn(), info: vi.fn() } });
  const call = <R = any>(actor: string, action: string, payload: unknown = {}): Promise<R> => svc.dispatch(actor, action, payload, 'pc') as Promise<R>;
  await call('linxiao', 'boot');
  // 结项中，按真流程生成一份总结报告
  store.update((s) => { s.projects.find((p) => p.id === PID)!.status = 'closing'; });
  await call('linxiao', 'project.summary.regenerate', { id: PID });
  const saved = (): string => store.read().projects.find((p) => p.id === PID)!.summary!.markdown;
  return { svc, store, call, prompts, saved, file: () => readFileSync(store.statePath(), 'utf8') };
}

describe('报告按章节拆开 / 拼回', () => {
  it('第一个「## 」前面是标题部分；三级标题留在章节里；拼回去内容不变', () => {
    const md = '# 某项目 · 项目总结报告\n\n## 项目概况\n\n- 负责人：林晓\n\n### 细节\n\n正文\n\n## 总结与建议\n\n建议多沟通。\n';
    const r = splitReport(md);
    expect(r.head).toBe('# 某项目 · 项目总结报告');
    expect(r.sections).toEqual([
      { heading: '项目概况', body: '- 负责人：林晓\n\n### 细节\n\n正文' },
      { heading: '总结与建议', body: '建议多沟通。' },
    ]);
    expect(joinReport(r.head, r.sections)).toBe(md);
  });
});

describe('assist.project.summary.revise：项目负责人用一句话改总结报告（只出草稿）', () => {
  it('权限同「在线修改」：不是项目负责人、项目不在结项中、报告还没生成、正在生成都不行；要求为空要说一句', async () => {
    const t = await make('perm');
    await expect(t.call('zhaolei', 'assist.project.summary.revise', { id: PID, instruction: '写具体点' })).rejects.toThrow('只有项目负责人');
    await expect(t.call('linxiao', 'assist.project.summary.revise', { id: PID, instruction: '  ' })).rejects.toThrow('请说一下要怎么改');
    (t.svc as any).summaryJobs.add(PID);
    await expect(t.call('linxiao', 'assist.project.summary.revise', { id: PID, instruction: '写具体点' })).rejects.toThrow('总结报告正在生成');
    (t.svc as any).summaryJobs.delete(PID);
    t.store.update((s) => { s.projects.find((p) => p.id === PID)!.summary = undefined; });
    await expect(t.call('linxiao', 'assist.project.summary.revise', { id: PID, instruction: '写具体点' })).rejects.toThrow('总结报告还没有生成好');
    t.store.update((s) => { s.projects.find((p) => p.id === PID)!.status = 'active'; });
    await expect(t.call('linxiao', 'assist.project.summary.revise', { id: PID, instruction: '写具体点' })).rejects.toThrow('项目还没有通过结项检查');
  });

  it('只改点名的章节，其余章节（统计表）原样；材料没有的数字整句删掉并回报；新增章节按位置插入；不落盘', async () => {
    let sections: Array<{ heading: string; body: string }> = [];
    const t = await make('edit', () => ({
      reply: '把总结与建议写具体了，并加了一节遗留问题。',
      changes: [
        { section: `S${sections.findIndex((x) => x.heading === '总结与建议') + 1}`, text: '## 偷偷加的标题\n项目整体顺利。返工率降到 87.5%。建议后续立项时预留缓冲时间。' },
        { section: 'new', heading: '遗留问题', after: `S${sections.findIndex((x) => x.heading === '任务完成情况') + 1}`, text: '- 暂无遗留问题。' },
        { section: 'S999', text: '不存在的章节' },
      ],
      unsupported: false,
    }));
    const before = t.saved();
    sections = splitReport(before).sections;
    expect(sections.map((x) => x.heading)).toEqual(['项目概况', '关键决策', '任务完成情况', '变更与裁决记录', '总结与建议']);
    const fileBefore = t.file();

    const r = await t.call<any>('linxiao', 'assist.project.summary.revise', { id: PID, instruction: '总结与建议写具体点，再加一节遗留问题' });
    // 提示词里有项目材料和按 S 编号的章节
    const prompt = t.prompts.at(-1)!;
    expect(prompt).toContain('Project material (JSON):');
    expect(prompt).toMatch(/S1: 项目概况/);
    expect(prompt).toContain('总结与建议写具体点，再加一节遗留问题');

    expect(r.reply).toContain('写具体');
    expect(r.dropped).toBe(1);
    const after = splitReport(r.markdown);
    expect(after.head).toBe(splitReport(before).head);
    expect(after.sections.map((x) => x.heading)).toEqual(['项目概况', '关键决策', '任务完成情况', '遗留问题', '变更与裁决记录', '总结与建议']);
    // 没点名的章节一个字不动
    for (const h of ['项目概况', '关键决策', '任务完成情况', '变更与裁决记录']) {
      expect(after.sections.find((x) => x.heading === h)!.body).toBe(sections.find((x) => x.heading === h)!.body);
    }
    const lessons = after.sections.find((x) => x.heading === '总结与建议')!.body;
    expect(lessons).toContain('项目整体顺利。');
    expect(lessons).toContain('建议后续立项时预留缓冲时间。');
    expect(lessons).not.toContain('87.5');
    expect(lessons).not.toContain('偷偷加的标题');
    expect(r.changes).toEqual([{ heading: '总结与建议', kind: 'edit' }, { heading: '遗留问题', kind: 'add' }]);
    // 只出草稿
    expect(t.saved()).toBe(before);
    expect(t.file()).toBe(fileBefore);

    // 应用：走原来的「保存修改」
    await t.call('linxiao', 'project.summary.save', { id: PID, markdown: r.markdown });
    expect(t.saved()).toBe(r.markdown);
  });

  it('接着改：在 base（还没应用的草稿）上改，上一轮带进提示词；同名新章节当成改写；删章节可以，删光不行', async () => {
    const t = await make('base', (prompt) => (prompt.includes('删光')
      ? { reply: '都删了。', changes: [1, 2, 3].map((k) => ({ section: `S${k}`, remove: true })), unsupported: false }
      : { reply: '改了。', changes: [{ section: 'new', heading: '总结', text: '新的总结。' }, { section: 'S2', remove: true }], unsupported: false }));
    const base = '# 草稿\n\n## 概况\n\n旧概况。\n\n## 总结\n\n旧总结。\n\n## 附录\n\n附录内容。\n';
    const r = await t.call<any>('linxiao', 'assist.project.summary.revise', {
      id: PID, instruction: '总结改一下', base, history: [{ question: '把概况写短', answer: '已改短。' }],
    });
    expect(t.prompts.at(-1)).toContain('S1: 概况');
    expect(t.prompts.at(-1)).toContain('Request: 把概况写短');
    // S2（总结）既被「同名新章节」改写、又被要求删：先到的改写生效，后面的删除不再动它
    expect(r.markdown).toBe('# 草稿\n\n## 概况\n\n旧概况。\n\n## 总结\n\n新的总结。\n\n## 附录\n\n附录内容。\n');
    expect(r.changes).toEqual([{ heading: '总结', kind: 'edit' }]);

    const all = await t.call<any>('linxiao', 'assist.project.summary.revise', { id: PID, instruction: '全部删光', base });
    expect(all.markdown).toBeUndefined();
    expect(all.reply).toBe('不能把所有章节都删掉，删除没有做。');
  });

  it('太长的章节只读（提示词里标出来，模型改了也不认）；报告没有章节时不调模型，直接说明', async () => {
    const t = await make('long', () => ({ reply: '改了。', changes: [{ section: 'S1', text: '短了。' }], unsupported: false }));
    const long = `# 标题\n\n## 很长的章节\n\n${'很长的内容。'.repeat(2500)}\n`;
    const r = await t.call<any>('linxiao', 'assist.project.summary.revise', { id: PID, instruction: '写短', base: long });
    expect(t.prompts.at(-1)).toContain('S1: 很长的章节 (read only)');
    expect(r.markdown).toBeUndefined();

    const calls = t.prompts.length;
    const flat = await t.call<any>('linxiao', 'assist.project.summary.revise', { id: PID, instruction: '写短', base: '只有一段，没有小标题。' });
    expect(flat.unsupported).toBe(true);
    expect(flat.reply).toContain('在线修改');
    expect(t.prompts.length).toBe(calls);
  });

  it('不是在改报告：说一句，不带正文；模型不可用：说 AI 暂时不可用', async () => {
    const t = await make('unsupported', () => ({ reply: '这是个问题，不是修改要求。', changes: [{ section: 'S1', text: 'x' }], unsupported: true }));
    const r = await t.call<any>('linxiao', 'assist.project.summary.revise', { id: PID, instruction: '项目一共开了几次会？' });
    expect(r).toEqual({ reply: '这是个问题，不是修改要求。', unsupported: true });

    const down = await make('down', null);
    await expect(down.call('linxiao', 'assist.project.summary.revise', { id: PID, instruction: '写具体点' })).rejects.toThrow('AI 暂时不可用');
  });
});

// ─── 独立审查后补的（每条在修之前的代码上都会失败）──────────────────────────
describe('审查补：章节拆分认代码块和缩进；没改成要如实说；超长不截断；标题不许混进正文；应用时防竞态', () => {
  it('代码块里的「## 」不算章节；正文首行缩进保留；「## C#」的 # 是标题的一部分；拼回去不变', () => {
    const md = '# T\n\n## 代码\n\n    缩进代码\n\n```\n## 不是标题\n```\n\n## C#\n\n正文\n';
    const r = splitReport(md);
    expect(r.sections).toEqual([
      { heading: '代码', body: '    缩进代码\n\n```\n## 不是标题\n```' },
      { heading: 'C#', body: '正文' },
    ]);
    expect(joinReport(r.head, r.sections)).toBe(md);
  });

  const BASE = '# 演练 · 项目总结报告\n\n## 甲\n\n甲的旧内容。\n\n## 乙\n\n乙的旧内容。\n';
  const revise = async (dir: string, changes: unknown[], base = BASE) => {
    const t = await make(dir, () => ({ reply: '改好了。', changes, unsupported: false }));
    return t.call<any>('linxiao', 'assist.project.summary.revise', { id: PID, instruction: '改一下', base });
  };

  it('只点到只读的长章节：不说「改好了」，说没改成和原因', async () => {
    const long = `# T\n\n## 很长的章节\n\n${'很长的内容。'.repeat(2500)}\n`;
    const r = await revise('rv-ro', [{ section: 'S1', text: '短了。' }], long);
    expect(r.markdown).toBeUndefined();
    expect(r.reply).toBe('这次没有改成，原报告没动。');
    expect(r.skipped).toEqual(['「很长的章节」太长，只能用「在线修改」改']);
  });

  it('章节编号写成数字也认；对不上的编号说明那一处没改', async () => {
    const ok = await revise('rv-num', [{ section: 2, text: '乙的新内容。' }]);
    expect(splitReport(ok.markdown).sections[1]).toEqual({ heading: '乙', body: '乙的新内容。' });
    const bad = await revise('rv-bad', [{ section: 'S9', text: '没有这一章。' }]);
    expect(bad.markdown).toBeUndefined();
    expect(bad.reply).toBe('这次没有改成，原报告没动。');
    expect(bad.skipped).toEqual(['AI 指的章节对不上，那一处没有改']);
  });

  it('新章节标题带了材料里没有的数字：整节不加，算进删掉的句子，回复如实', async () => {
    const r = await revise('rv-head', [{ section: 'new', heading: '第 977 项改进', text: '内容。' }]);
    expect(r.markdown).toBeUndefined();
    expect(r.dropped).toBe(1);
    expect(r.reply).toBe('这次没有改成，原报告没动。');
  });

  it('改完的章节超过上限：整条不采用，原来的结尾一个字不丢（不截断）', async () => {
    const body = `${'很长的内容。'.repeat(1960)}结尾句。`;
    const base = `# T\n\n## 长章节\n\n${body}\n\n## 乙\n\n乙的旧内容。\n`;
    const r = await revise('rv-cap', [{ section: 'S1', text: `${body}${'再补充一些说明。'.repeat(60)}` }, { section: 'S2', text: '乙的新内容。' }], base);
    const s = splitReport(r.markdown).sections;
    expect(s[0]!.body).toBe(body);
    expect(s[1]!.body).toBe('乙的新内容。');
    expect(r.changes).toEqual([{ heading: '乙', kind: 'edit' }]);
    expect(r.skipped).toEqual(['改完的「长章节」超过 12000 字，没有采用']);
  });

  it('前面带空格的「 ## 」和 setext 标题（=== / ---）不许混进章节正文', async () => {
    const r = await revise('rv-setext', [{ section: 'S1', text: '甲的新内容。\n ## 偷加的标题\n又一个标题\n===\n第三个\n---\n结尾。' }]);
    const s = splitReport(r.markdown).sections;
    expect(s.map((x) => x.heading)).toEqual(['甲', '乙']);
    expect(s[0]!.body).toBe('甲的新内容。\n又一个标题\n第三个\n结尾。');
  });

  it('模型给的修改和原文一样：不说「改好了」', async () => {
    const r = await revise('rv-same', [{ section: 'S1', text: '甲的旧内容。' }]);
    expect(r.markdown).toBeUndefined();
    expect(r.reply).toBe('改完和原来一样，原报告没动。');
  });

  it('应用（project.summary.save）：正在重新生成时不让存；带 basedOn 时已保存的变了不让存；在线修改（不带 basedOn）照旧', async () => {
    const t = await make('save-guard');
    const before = t.saved();
    (t.svc as any).summaryJobs.add(PID);
    await expect(t.call('linxiao', 'project.summary.save', { id: PID, markdown: '# 新\n' })).rejects.toThrow('总结报告正在生成');
    (t.svc as any).summaryJobs.delete(PID);
    expect(t.saved()).toBe(before);
    await expect(t.call('linxiao', 'project.summary.save', { id: PID, markdown: '# 新\n', basedOn: `${before}旧的` })).rejects.toThrow('总结报告刚被改过');
    expect(t.saved()).toBe(before);
    await t.call('linxiao', 'project.summary.save', { id: PID, markdown: '# 草稿\n', basedOn: before });
    expect(t.saved()).toBe('# 草稿\n');
    await t.call('linxiao', 'project.summary.save', { id: PID, markdown: '# 手改\n' });
    expect(t.saved()).toBe('# 手改\n');
  });
});
