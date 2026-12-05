// 法务 / 人事工作台（workbench-legal-agent / workbench-hr-agent）：共用文件一致、zip/docx、定位、审查与筛选规则、端到端
// 示例合同与简历全部虚构（人名用「候选人甲」之类占位）。
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { SOLUTIONS_DIR } from '../tools/lib/common.mjs';

const LEGAL = join(SOLUTIONS_DIR, 'workbench-legal-agent');
const HR = join(SOLUTIONS_DIR, 'workbench-hr-agent');
const reqL = createRequire(join(LEGAL, 'src/main/index.cjs'));
const reqH = createRequire(join(HR, 'src/main/index.cjs'));
const { readZip, writeZip } = reqL('./zip.cjs');
const { docxParagraphs, locate, appearsIn, linesToParas } = reqL('./docText.cjs');
const { buildDocx, buildRevisedDocx } = reqL('./docx.cjs');
const R = reqL('./review.cjs');
const S = reqH('./screening.cjs');

const statutes = JSON.parse(readFileSync(join(LEGAL, 'resources/statutes.json'), 'utf8')).items;
const clauseTypes = JSON.parse(readFileSync(join(LEGAL, 'resources/clause-types.json'), 'utf8')).items;
const playbook = JSON.parse(readFileSync(join(LEGAL, 'resources/playbooks/sales-distribution.json'), 'utf8'));

const CONTRACT = [
  '经销合同',
  '甲方：示例电器有限公司　乙方：某某商贸有限公司',
  '第一条　乙方在华东地区独家经销甲方产品，期限三年。',
  '第二条　乙方年度最低采购额为人民币伍佰万元，未达标的按差额的 20% 向甲方支付违约金。',
  '第三条　乙方逾期付款的，每日按应付金额的千分之五支付违约金。',
  '第四条　因本合同发生的争议，由甲方所在地人民法院管辖。',
];
const paras = CONTRACT.map((text, i) => ({ i, page: null, text }));

function fakeCtx(pkgDir, idHint) {
  const dataRoot = mkdtempSync(join(tmpdir(), `${idHint}-`));
  const handlers = new Map();
  return {
    dataRoot,
    handlers,
    ctx: {
      id: idHint,
      version: '1.0.0',
      appVersion: '2.0.5',
      log: { info() {}, warn() {} },
      dataPath: (rel) => join(dataRoot, rel),
      readJson: (rel, fb) => {
        try {
          return JSON.parse(readFileSync(join(dataRoot, rel), 'utf8'));
        } catch {
          return fb;
        }
      },
      writeJson: (rel, v) => {
        mkdirSync(join(dataRoot, rel, '..'), { recursive: true });
        writeFileSync(join(dataRoot, rel), JSON.stringify(v));
      },
      packagePath: (rel) => join(pkgDir, rel),
      handle: (a, fn) => handlers.set(a, fn),
      emit: () => {},
    },
  };
}

test('共用文件在三个方案里内容一致（法务 / 人事 / 运营中心）', () => {
  const HQ = join(SOLUTIONS_DIR, 'workbench-legion-hq');
  for (const f of ['zip.cjs', 'docText.cjs', 'docx.cjs']) {
    const a = readFileSync(join(LEGAL, 'src/main', f), 'utf8');
    assert.equal(a, readFileSync(join(HR, 'src/main', f), 'utf8'), f);
    assert.equal(a, readFileSync(join(HQ, 'src/main', f), 'utf8'), f);
  }
});

test('zip 读写往返', () => {
  const buf = writeZip([{ name: 'a.txt', data: '你好' }, { name: 'd/b.bin', data: Buffer.from([1, 2, 3]) }]);
  const m = readZip(buf);
  assert.equal(m.get('a.txt').toString(), '你好');
  assert.deepEqual([...m.get('d/b.bin')], [1, 2, 3]);
  assert.throws(() => readZip(Buffer.from('not a zip at all, just text')));
});

test('docx 生成 → 解析段落往返（含表格与 XML 转义）', () => {
  const buf = buildDocx([{ text: '标题 <A&B>', style: 'title' }, { text: '正文一' }, { table: [['表头', 'x'], ['单元格', 'y']] }]);
  const ps = docxParagraphs(buf);
  assert.deepEqual(ps, ['标题 <A&B>', '正文一', '表头', 'x', '单元格', 'y']);
  const xml = readZip(buf).get('word/styles.xml').toString();
  assert.match(xml, /微软雅黑/);
});

test('原文定位：忽略空白与全半角、跨段、找不到返回 null；PDF 按行拼段', () => {
  assert.equal(locate(paras, '每日按应付金额的 千分之五').para, 4);
  assert.equal(locate(paras, '第一条 乙方在华东地区独家经销').para, 2);
  assert.equal(locate(paras, '期限三年。第二条　乙方年度最低采购额').para, 2, '跨段回到起始段');
  assert.equal(locate(paras, '乙方可随时解除本合同'), null);
  assert.deepEqual(linesToParas('第一条 甲方应\n按时付款。\n第二条 乙方应\n验收'), ['第一条 甲方应按时付款。', '第二条 乙方应验收']);
});

test('法条格式核对：中文 / 阿拉伯条号、简称、超出条数与不存在的法律丢弃', () => {
  assert.equal(R.articleNumber('第五百八十五条'), 585);
  assert.equal(R.articleNumber('第1260条'), 1260);
  assert.equal(R.articleNumber('第一千二百六十条'), 1260);
  const { kept, dropped } = R.checkLegalBasis(
    [
      { law: '民法典', article: '第五百八十五条' },
      { law: '《中华人民共和国民法典》', article: '第2000条' },
      { law: '合同违约特别法', article: '第3条' },
      { law: '劳动合同法', article: '第十九条' },
    ],
    statutes,
  );
  assert.deepEqual(kept.map((k) => `${k.law}${k.article}`), ['中华人民共和国民法典第585条', '中华人民共和国劳动合同法第19条']);
  assert.equal(dropped, 2);
});

test('审查结果校验：引用找不到的风险丢弃、缺失条款按模板算、汇总由代码算', () => {
  const clauses = R.normalizeClauses(
    { clauses: [{ clauseType: 'exclusivity', quote: '乙方在华东地区独家经销甲方产品' }, { clauseType: 'payment-terms', quote: '编造的付款条款' }, { clauseType: 'nope', quote: '期限三年' }] },
    paras,
    clauseTypes,
  );
  assert.equal(clauses.clauses.length, 1);
  assert.equal(clauses.dropped, 2);
  const rv = R.normalizeReview(
    {
      risks: [
        { clauseType: 'breach-liability', quote: '每日按应付金额的千分之五支付违约金', level: 'high', reason: '违约金过高', legalBasis: [{ law: '民法典', article: '第585条' }], action: 'replace', suggestion: '每日按应付金额的万分之五支付违约金，总额不超过合同金额的 10%。', priority: 'must' },
        { clauseType: 'exclusivity', quote: '这句话合同里没有', level: 'medium', reason: 'x', action: 'replace' },
        { clauseType: 'force-majeure', level: 'low', reason: '缺不可抗力条款', action: 'insert', suggestion: '因不可抗力不能履行的，部分或全部免除责任。' },
      ],
      missing: ['force-majeure', 'not-a-type'],
      framework: { oneSided: { answer: 'yes', note: '只约束乙方' } },
    },
    { paras, clauseTypes, statutes, playbook, clauses: clauses.clauses },
  );
  assert.equal(rv.risks.length, 2);
  assert.equal(rv.stats.droppedQuotes, 1);
  assert.equal(rv.risks[0].level, 'high');
  assert.ok(rv.missing.includes('payment-terms') && rv.missing.includes('force-majeure') && !rv.missing.includes('not-a-type'));
  assert.equal(rv.framework.exitSymmetric.answer, 'unclear');
  const s = R.summarize(rv.risks, rv.missing);
  assert.equal(s.count.high, 1);
  assert.equal(s.verdict, '建议修改后再签');
});

test('修订稿：替换写成修订痕迹 + 批注，新增成插入段落，重叠降级为批注', () => {
  const { buffer, applied, asComment } = buildRevisedDocx(paras, [
    { para: 4, quote: '每日按应付金额的千分之五', action: 'replace', suggestion: '每日按应付金额的万分之五', note: '违约金过高' },
    { para: 4, quote: '应付金额的千分之五支付', action: 'delete', note: '重叠' },
    { para: null, action: 'insert', suggestion: '第五条　不可抗力……' },
  ]);
  const files = readZip(buffer);
  const xml = files.get('word/document.xml').toString();
  assert.match(xml, /<w:del [^>]*><w:r><w:delText xml:space="preserve">每日按应付金额的千分之五<\/w:delText>/);
  assert.match(xml, /<w:ins [^>]*><w:r><w:rPr><\/w:rPr><w:t xml:space="preserve">每日按应付金额的万分之五/);
  assert.match(xml, /第五条　不可抗力/);
  assert.ok(files.get('word/comments.xml').toString().includes('违约金过高'));
  assert.equal(applied, 2);
  assert.equal(asComment, 1);
  // 修订后的正文（去掉删除的文字）仍能被解析
  assert.ok(docxParagraphs(buffer).some((p) => p.includes('万分之五')));
});

test('两版对比：增 / 删 / 改', () => {
  const b = [paras[0], paras[1], { ...paras[2], text: '第一条　乙方在华东地区非独家经销甲方产品，期限一年。' }, paras[4], { i: 9, text: '第六条　新增条款' }];
  const d = R.compareVersions(paras, b);
  assert.ok(d.some((x) => x.type === 'changed' && x.text.includes('非独家')));
  assert.ok(d.some((x) => x.type === 'removed' && x.text.startsWith('第二条')));
  assert.ok(d.some((x) => x.type === 'added' && x.text.includes('新增条款')));
});

test('法务端到端：上传示例合同 → 七步 → 导出修订稿与意见书', async () => {
  const mod = reqL('./index.cjs');
  const { ctx, handlers, dataRoot } = fakeCtx(LEGAL, 'legal');
  mod.__setLlmForTests(async (prompt) => {
    if (prompt.includes('识别基本信息')) return JSON.stringify({ contractType: 'sales-distribution', title: '经销合同', parties: [{ name: '示例电器有限公司', role: '甲方' }, { name: '编造的公司', role: '丙方' }], amount: '伍佰万元', term: '三年', focus: ['违约金'] });
    if (prompt.includes('从合同里找出')) return JSON.stringify({ clauses: [{ clauseType: 'exclusivity', quote: '乙方在华东地区独家经销甲方产品', summary: '独家' }, { clauseType: 'breach-liability', quote: '每日按应付金额的千分之五支付违约金', summary: '逾期违约金' }] });
    if (prompt.includes('逐条给出风险')) return JSON.stringify({ risks: [{ clauseType: 'breach-liability', quote: '每日按应付金额的千分之五支付违约金', level: 'high', reason: '违约金明显过高', legalBasis: [{ law: '民法典', article: '第五百八十五条' }], action: 'replace', suggestion: '每日按应付金额的万分之五支付违约金', fallback: '万分之八', priority: 'must' }], missing: [], framework: {}, overall: '建议修改违约金条款' });
    return '对方可能认为……';
  });
  const acts = [];
  mod.__setActivityForTests((key, a) => acts.push([key, a && a.label]));
  await mod.activate(ctx);
  try {
    const base64 = Buffer.from(CONTRACT.join('\n\n'), 'utf8').toString('base64');
    let r = await handlers.get('review.create')({ fileName: '经销合同.txt', base64 });
    assert.equal(r.paras.length, 6);
    r = await handlers.get('review.preAnalyze')({ id: r.id });
    assert.deepEqual(r.pre.parties.map((p) => p.name), ['示例电器有限公司'], '原文没有的主体被丢弃');
    assert.equal(r.playbook.id, 'sales-distribution');
    r = await handlers.get('review.setStance')({ id: r.id, stance: { side: 'second', partyName: '某某商贸有限公司', mustKeep: '违约金不超过万分之五' } });
    await handlers.get('playbook.save')({ id: 'sales-distribution', entries: playbook.entries.slice(0, 3) });
    r = await handlers.get('review.setPlaybook')({ id: r.id, playbookId: 'sales-distribution' });
    assert.equal(handlers.get('playbooks.list')().find((b) => b.id === 'sales-distribution').versions, 1, '模板改动留版本');
    r = await handlers.get('review.extract')({ id: r.id });
    assert.equal(r.clauses.length, 2);
    r = await handlers.get('review.run')({ id: r.id });
    // LG7：调模型的几步期间报「法务 · 逐条审查」，结束清掉
    assert.deepEqual(acts.slice(-2), [[`legal:${r.id}`, '逐条审查'], [`legal:${r.id}`, null]]);
    assert.equal(r.summary.count.high, 1);
    assert.equal(r.review.risks[0].legalBasis[0].article, '第585条');
    r = await handlers.get('review.accept')({ id: r.id, all: true });
    const ex = await handlers.get('review.exportRevised')({ id: r.id });
    assert.equal(ex.applied, 1);
    assert.ok(existsSync(ex.path));
    const op = await handlers.get('review.exportOpinion')({ id: r.id });
    assert.ok(docxParagraphs(readFileSync(op.path)).some((p) => p.includes('合同审查意见书')));
    r = await handlers.get('review.rebuttal')({ id: r.id, riskId: 'r1' });
    assert.match(r.rebuttals.r1, /对方/);
    assert.equal(handlers.get('review.list')().length, 1);
    assert.ok(readdirSync(join(dataRoot, 'legal-agent')).includes('files'));
  } finally {
    mod.__setLlmForTests(null);
    mod.__setActivityForTests(null);
    mod.__setMailSenderForTests?.(null);
    mod.__setActivityForTests(null);
  }
});

test('JD 体检：歧视性用词给出原文，必备过多提示', () => {
  const r = S.checkJd('招聘销售，限男性优先，男性优先，35岁以下，已婚已育优先，本地户口。', Array.from({ length: 9 }, () => ({ severity: 'must' })));
  assert.deepEqual([...new Set(r.issues.map((x) => x.kind))].sort(), ['婚育', '年龄', '性别', '户籍地域'].sort());
  assert.ok(r.issues.some((x) => x.text === '35岁以下'));
  assert.ok(r.warnings.some((w) => w.includes('9 条')));
  assert.deepEqual(S.normalizeWeights([{ weight: 1 }, { weight: 1 }, { weight: 1 }]).map((d) => d.weight).reduce((a, b) => a + b), 100);
});

const RESUME = '姓名：候选人甲\n电话：13800001111\n邮箱：jia@example.com\n教育：示例大学 计算机科学 本科 2018\n工作：示例科技有限公司 前端工程师 2018-2024，负责 Vue 3 组件库与性能优化，带 3 人小组。\n技能：Vue、TypeScript、Node.js';

test('简历结构化：只收原文里有的字段', () => {
  const r = S.normalizeResume({ basics: { name: '候选人甲', email: 'jia@example.com', phone: '138-0000-1111', location: '上海' }, work: [{ name: '示例科技有限公司', position: '前端工程师' }, { name: '编造的大厂', position: 'CTO' }], education: [{ institution: '示例大学', studyType: '本科' }], skills: ['Vue', 'Rust'] }, RESUME);
  assert.equal(r.basics.name, '候选人甲');
  assert.equal(r.basics.phone, '138-0000-1111', '电话按数字比对');
  assert.equal(r.basics.location, '');
  assert.deepEqual(r.work.map((w) => w.name), ['示例科技有限公司']);
  assert.deepEqual(r.skills, ['Vue']);
});

test('筛选：证据不在简历 → 未知 / 0 分；未提及不判不满足；总分与决定由代码算', () => {
  const job = { title: '前端工程师', gates: [{ id: 'g1', condition: '本科及以上', severity: 'must' }, { id: 'g2', condition: '有英语六级', severity: 'must' }, { id: 'g3', condition: '有大厂经历', severity: 'prefer' }], dims: [{ id: 'd1', name: '前端技术', weight: 60, anchors: [] }, { id: 'd2', name: '带团队', weight: 40, anchors: [] }] };
  const raw = {
    gates: [{ id: 'g1', verdict: 'met', evidence: '示例大学 计算机科学 本科' }, { id: 'g2', verdict: 'unmet', evidence: '' }, { id: 'g3', verdict: 'met', evidence: '在字节跳动工作五年' }],
    scores: [{ id: 'd1', score: 4, evidence: '负责 Vue 3 组件库与性能优化' }, { id: 'd2', score: 3, evidence: '管理 20 人团队' }],
  };
  const r = S.normalizeScreening(raw, job, RESUME);
  assert.equal(r.gates[1].verdict, 'unknown', '没有证据的「不满足」改判未知');
  assert.equal(r.gates[2].verdict, 'unknown', '证据不在简历里改判未知');
  assert.equal(r.scores[1].score, 0);
  assert.equal(r.total, 60);
  assert.equal(r.decision, 'hold', '必备条件未知 → 待定');
  assert.ok(r.flags.length >= 2);
  const r2 = S.normalizeScreening({ ...raw, gates: [{ id: 'g1', verdict: 'unmet', evidence: '大专' }] }, job, `${RESUME}\n大专`);
  assert.equal(r2.decision, 'reject');
});

test('人事端到端：建岗位 → JD → 导入 10 份虚构简历 → 解析 → 预筛 + 筛选 → 面试 / 邀约 / offer / 入职 → 导出', async () => {
  const mod = reqH('./index.cjs');
  const { ctx, handlers } = fakeCtx(HR, 'hr');
  mod.__setLlmForTests(async (prompt) => {
    if (prompt.includes('写一份 JD')) return JSON.stringify({ jd: '岗位职责：负责前端开发。任职要求：本科及以上；熟悉 Vue。我们提供：五险一金。'.repeat(3), gates: [{ condition: '本科及以上', severity: 'must' }, { condition: '熟悉 Vue', severity: 'prefer' }], dimensions: [{ name: '前端技术', weight: 70, anchors: ['无', '入门', '熟练', '精通', '专家'] }, { name: '协作', weight: 50, anchors: [] }] });
    if (prompt.includes('整理成结构化数据')) {
      const name = /姓名：(\S+)/.exec(prompt)?.[1] || '';
      return JSON.stringify({ basics: { name }, work: [], education: [], skills: [{ name: 'Vue' }] });
    }
    if (prompt.includes('评估这份简历')) return JSON.stringify({ gates: [{ id: 'g1', verdict: 'met', evidence: '本科' }, { id: 'g2', verdict: 'met', evidence: 'Vue' }], scores: [{ id: 'd1', score: 3, evidence: '熟悉 Vue' }, { id: 'd2', score: 2, evidence: '团队协作' }], highlights: ['Vue 熟练'], gaps: ['缺少大型项目'] });
    if (prompt.includes('行为面试题')) return JSON.stringify({ questions: [{ q: '讲一个你做性能优化的例子', dimension: '前端技术', lookFor: '有数据' }] });
    if (prompt.includes('面试邀约邮件')) return JSON.stringify({ subject: '面试邀请', body: '您好，面试时间【请填写】' });
    return '录用通知书正文\n\n请于【请填写】报到。';
  });
  const acts = [];
  mod.__setActivityForTests((key, a) => acts.push([key, a && `${a.legionId} ${a.label} ${a.done}/${a.total}`]));
  await mod.activate(ctx);
  try {
    let j = handlers.get('job.create')({ title: '前端工程师', dept: '研发部', location: '北京' });
    j = await handlers.get('jd.generate')({ id: j.id });
    assert.equal(j.dims.reduce((n, d) => n + d.weight, 0), 100, '权重归一到 100');
    assert.deepEqual(j.jdCheck.issues, []);
    const files = Array.from({ length: 10 }, (_, i) => ({
      fileName: `候选人${i + 1}.txt`,
      base64: Buffer.from(i < 8 ? `姓名：候选人${'甲乙丙丁戊己庚辛'[i]}\n学历：本科\n熟悉 Vue，注重团队协作。` : `姓名：候选人${i}\n做过仓库管理。`).toString('base64'),
    }));
    files.push({ fileName: '坏文件.exe', base64: 'AAAA' });
    const up = await handlers.get('resume.upload')({ id: j.id, files });
    assert.equal(up.added, 10);
    assert.equal(up.failed.length, 1);
    const parsed = await handlers.get('resume.parse')({ id: j.id });
    // HR7：批处理期间报「人事 · 解析 n/10」，结束清掉
    assert.equal(acts[0][1], 'legion-hr 解析 0/10');
    assert.ok(acts.some(([, v]) => v === 'legion-hr 解析 10/10'));
    assert.deepEqual(acts[acts.length - 1], [`hr:${j.id}:解析`, null]);
    assert.equal(parsed.job.candidates.filter((c) => c.resume).length, 10);
    const sc = await handlers.get('screen.run')({ id: j.id, keywords: ['Vue'] });
    j = sc.job;
    const pre = j.candidates.filter((c) => c.screening.prefiltered);
    assert.equal(pre.length, 2, '没命中关键词的 2 份预筛淘汰');
    const ok = j.candidates.filter((c) => !c.screening.prefiltered);
    const [w1, w2] = j.dims.map((d) => d.weight);
    assert.deepEqual([w1, w2], [59, 41], '70 / 50 归一成 59 / 41');
    assert.ok(ok.every((c) => c.screening.total === Math.round((w1 * 0.75 + w2 * 0.5) * 10) / 10));
    const c0 = ok[0];
    j = await handlers.get('interview.generate')({ id: j.id, candidateId: c0.id });
    j = handlers.get('interview.score')({ id: j.id, candidateId: c0.id, dimension: '前端技术', score: 4 });
    assert.equal(j.candidates.find((c) => c.id === c0.id).interview.total, w1);
    j = await handlers.get('invite.generate')({ id: j.id, candidateId: c0.id });
    // HR6 发邀约：占位没补 / 地址不对不发；补完真发一次；已发过不重发（除非明确再次发送）
    const sent = [];
    mod.__setMailSenderForTests(async (m) => (sent.push(m), { ok: true, via: 'official', messageId: 'm1', notice: '回信会回到官方邮箱' }));
    await assert.rejects(handlers.get('invite.send')({ id: j.id, candidateId: c0.id, to: 'a@b.com' }), /请填写/);
    j = handlers.get('invite.save')({ id: j.id, candidateId: c0.id, subject: '面试邀请', body: '您好，面试时间 11 月 3 日 14:00。', status: 'draft' });
    await assert.rejects(handlers.get('invite.send')({ id: j.id, candidateId: c0.id, to: 'not-an-email' }), /收件地址/);
    j = await handlers.get('invite.send')({ id: j.id, candidateId: c0.id, to: 'cand@example.com' });
    const inv = j.candidates.find((c) => c.id === c0.id).invite;
    assert.deepEqual([inv.status, inv.sentTo, inv.via], ['sent', 'cand@example.com', 'official']);
    assert.deepEqual(sent[0], { to: ['cand@example.com'], subject: '面试邀请', body: '您好，面试时间 11 月 3 日 14:00。' });
    await assert.rejects(handlers.get('invite.send')({ id: j.id, candidateId: c0.id, to: 'cand@example.com' }), /已经发过/);
    j = handlers.get('invite.save')({ id: j.id, candidateId: c0.id, subject: inv.subject, body: inv.body, status: 'sent' });
    assert.equal(j.candidates.find((c) => c.id === c0.id).invite.sentTo, 'cand@example.com', '保存修改不丢发送记录');
    mod.__setMailSenderForTests(async () => ({ ok: false, message: '未配置发信服务器（SMTP）' }));
    await assert.rejects(handlers.get('invite.send')({ id: j.id, candidateId: c0.id, to: 'cand@example.com', resend: true }), /SMTP/);
    j = await handlers.get('offer.generate')({ id: j.id, candidateId: c0.id, salary: '20k', startDate: '2026-11-01', probation: '3 个月' });
    j = handlers.get('candidate.stage')({ id: j.id, candidateId: c0.id, stage: 'onboarding' });
    j = handlers.get('onboarding.toggle')({ id: j.id, candidateId: c0.id, index: 0, done: true });
    assert.equal(j.candidates.find((c) => c.id === c0.id).onboarding[0].done, true);
    const offer = await handlers.get('offer.export')({ id: j.id, candidateId: c0.id });
    assert.ok(docxParagraphs(readFileSync(offer.path)).includes('录用通知书'));
    const csv = await handlers.get('screen.export')({ id: j.id });
    const text = readFileSync(csv.path, 'utf8');
    assert.ok(text.startsWith('﻿'));
    assert.equal(text.trim().split('\r\n').length, 11);
  } finally {
    mod.__setLlmForTests(null);
    mod.__setMailSenderForTests?.(null);
  }
});

test('appearsIn：证据核对忽略空白', () => {
  assert.ok(appearsIn(RESUME, '负责 Vue 3组件库'));
  assert.ok(!appearsIn(RESUME, 'React'));
});

test('HR2 批量走集群分身：主控 + 2 台员工机轮流分；员工机失败的那份回本机重做；员工机 / 关掉时只在本机', async () => {
  const { EventEmitter } = await import('node:events');
  const mod = reqH('./index.cjs');
  const { ctx, handlers } = fakeCtx(HR, 'hr2');
  const local = [];
  mod.__setLlmForTests(async (prompt) => {
    local.push(prompt);
    if (prompt.includes('整理成结构化数据')) return JSON.stringify({ basics: { name: '本机' }, work: [], education: [], skills: [] });
    return '{}';
  });
  const proc = new EventEmitter();
  proc.getSelf = () => ({ nodeId: 'master', deploymentRole: 'orchestrator' });
  proc.getOnlineNodes = () => [
    { nodeId: 'A', status: 'online', roles: ['employee'] },
    { nodeId: 'B', status: 'online', roles: ['employee'] },
    { nodeId: 'X', status: 'online', roles: ['orchestrator'] },
  ];
  const remote = [];
  proc.dispatchTask = async (d) => {
    remote.push(d.targetNodeId);
    if (d.targetNodeId === 'B') return { status: 'failed', error: '员工机忙' };
    return { status: 'success', output: { text: JSON.stringify({ basics: { name: '员工机A' }, work: [], education: [], skills: [] }) } };
  };
  mod.__setClusterForTests(proc);
  await mod.activate(ctx);
  try {
    assert.equal(handlers.get('meta')().clusterMachines, 2);
    let j = handlers.get('job.create')({ title: '销售', dept: '销售部', location: '北京' });
    const files = Array.from({ length: 6 }, (_, i) => ({ fileName: `c${i}.txt`, base64: Buffer.from(`姓名：候选人${i}\n本科`).toString('base64') }));
    await handlers.get('resume.upload')({ id: j.id, files });
    const r = await handlers.get('resume.parse')({ id: j.id });
    assert.deepEqual(r.cluster, { machines: 3, remote: 2, fallback: 2 });
    assert.deepEqual(remote.sort(), ['A', 'A', 'B', 'B']);
    assert.equal(local.length, 4, '本机 2 份 + 员工机 B 失败回本机 2 份');
    assert.equal(r.job.candidates.filter((c) => c.resume).length, 6);
    handlers.get('settings.save')({ useCluster: false });
    remote.length = 0;
    const r2 = await handlers.get('resume.parse')({ id: j.id, ids: r.job.candidates.map((c) => c.id) });
    assert.equal(r2.cluster, null);
    assert.equal(remote.length, 0);
  } finally {
    mod.__setLlmForTests(null);
    mod.__setClusterForTests(null);
  }
});

test('HR3 向量预筛：按与岗位要求的相似度排序只留前 N%（至少 1 份）；不开时全保留；被筛掉的不调模型并标明原因', async () => {
  const S = reqH('./screening.cjs');
  const job = { title: '前端工程师', jd: '负责 Vue / TypeScript 前端开发', gates: [{ condition: '本科及以上' }], dims: [{ name: '前端技术' }] };
  const cs = [
    { id: 'a', text: '五年前端开发，精通 Vue 与 TypeScript，本科' },
    { id: 'b', text: '仓库管理员，持叉车证' },
    { id: 'c', text: 'React 前端开发三年' },
    { id: 'd', text: '厨师，擅长川菜' },
  ];
  const r = S.vectorPrefilter(job, cs, 0.4);
  assert.deepEqual([...r.keep].sort(), ['a', 'c']);
  assert.ok(r.scores.get('a') > r.scores.get('b'));
  assert.equal(S.vectorPrefilter(job, cs, 0).keep.size, 4);
  assert.equal(S.vectorPrefilter(job, [cs[1]], 0.4).keep.size, 1);

  const mod = reqH('./index.cjs');
  const { ctx, handlers } = fakeCtx(HR, 'hr3');
  const prompts = [];
  mod.__setLlmForTests(async (p) => {
    prompts.push(p);
    return JSON.stringify({ gates: [{ id: 'g1', verdict: 'met', evidence: '本科' }], scores: [{ id: 'd1', score: 3, evidence: '前端' }] });
  });
  await mod.activate(ctx);
  try {
    let j = handlers.get('job.create')({ title: '前端工程师', dept: '研发部', location: '北京' });
    j = handlers.get('jd.save')({ id: j.id, jd: job.jd, gates: [{ condition: '本科及以上', severity: 'must' }], dims: [{ name: '前端技术', weight: 100, anchors: [] }] });
    await handlers.get('resume.upload')({ id: j.id, files: cs.map((c) => ({ fileName: `${c.id}.txt`, base64: Buffer.from(c.text).toString('base64') })) });
    const out = await handlers.get('screen.run')({ id: j.id, vectorKeep: 0.4 });
    const pre = out.job.candidates.filter((c) => c.screening?.prefiltered);
    assert.equal(pre.length, 2);
    assert.ok(pre.every((c) => /向量预筛/.test(c.screening.why) && typeof c.screening.similarity === 'number'));
    assert.equal(prompts.length, 2, '只有留下的 2 份调了模型');
  } finally {
    mod.__setLlmForTests(null);
  }
});

test('HR8 绩效：目标权重归一、建议分证据须是评价原话、没分不出等级、上级改分优先、导出考核表', async () => {
  const P = reqH('./perf.cjs');
  const goals = P.normalizeGoals({ goals: [{ name: '回款', weight: 50, target: '≥ 200 万' }, { name: '新客户', weight: 30 }, { name: '协作', weight: 20 }, { name: '' }] });
  assert.deepEqual(goals.map((g) => [g.id, g.weight]), [['k1', 50], ['k2', 30], ['k3', 20]]);
  const perf = { employee: '张三', period: '2026Q4', goals, selfReview: '本季度回款 230 万元，超额完成。新签客户 3 家。', managerReview: '跨部门配合积极。', managerScores: {} };
  perf.suggestion = P.normalizeSuggestion({ items: [{ id: 'k1', score: 4, evidence: '回款 230 万元' }, { id: 'k2', score: 3, evidence: '新签客户 8 家' }, { id: 'k3', score: 9, evidence: '配合积极' }] }, perf);
  assert.deepEqual(perf.suggestion.items.map((x) => x.score), [4, null, null]);
  assert.match(perf.suggestion.items[1].flag, /不在评价原文/);
  let r = P.computePerf(perf);
  assert.equal(r.complete, false);
  assert.equal(r.grade, null);
  assert.deepEqual(r.missing, ['新客户', '协作']);
  perf.managerScores = { k2: 3, k3: 3, k1: 3 };
  r = P.computePerf(perf);
  assert.deepEqual([r.complete, r.total, r.grade], [true, 75, 'B']);
  assert.ok(r.rows.every((x) => x.by === 'manager'));

  const mod = reqH('./index.cjs');
  const { ctx, handlers } = fakeCtx(HR, 'hr8');
  mod.__setLlmForTests(async (prompt) => {
    if (prompt.includes('绩效考核目标')) return JSON.stringify({ goals: [{ name: '回款', weight: 6, target: '≥ 200 万' }, { name: '新客户', weight: 4, target: '≥ 3 家' }] });
    return JSON.stringify({ items: [{ id: 'k1', score: 4, evidence: '回款 230 万元' }, { id: 'k2', score: 3, evidence: '新签客户 3 家' }], summary: '超额完成' });
  });
  await mod.activate(ctx);
  try {
    let p = handlers.get('perf.create')({ employee: '张三', dept: '销售部', period: '2026Q4' });
    p = await handlers.get('perf.goalsDraft')({ id: p.id });
    assert.deepEqual(p.goals.map((g) => g.weight), [60, 40]);
    await assert.rejects(handlers.get('perf.suggest')({ id: p.id }), /自评或上级评价/);
    p = handlers.get('perf.save')({ id: p.id, selfReview: perf.selfReview, managerReview: perf.managerReview });
    p = await handlers.get('perf.suggest')({ id: p.id });
    assert.deepEqual([p.result.complete, p.result.total, p.result.grade], [true, 90, 'A']);
    p = handlers.get('perf.save')({ id: p.id, managerScores: { k1: 3 } });
    assert.deepEqual([p.result.total, p.result.grade], [75, 'B']);
    assert.equal(handlers.get('perf.list')()[0].grade, 'B');
    const out = await handlers.get('perf.export')({ id: p.id });
    assert.ok(docxParagraphs(readFileSync(out.path)).some((x) => x.includes('总分 75')));
    p = handlers.get('perf.save')({ id: p.id, goals: [{ name: '回款', weight: 1 }] });
    assert.deepEqual([p.suggestion, p.managerScores, p.result.complete], [null, {}, false], '目标改了，旧分清掉');
  } finally {
    mod.__setLlmForTests(null);
  }
});

// ── 2026-12-04 测试报告（B-089 / B-090 / B-091 / B-093–B-097）回归 ──
test('B-089 风险指数：0–100、越高越危险，5 高 3 中 9 缺失不再是 0；旧记录读出时按新算法重算', () => {
  const risks = [...Array(5).fill({ level: 'high' }), ...Array(3).fill({ level: 'medium' })];
  const s = R.summarize(risks, Array(9).fill('x'));
  assert.ok(s.index >= 80 && s.index <= 100, `index=${s.index}`);
  assert.equal(R.summarize([], []).index, 0);
  assert.ok(R.summarize([{ level: 'high' }], []).index > R.summarize([{ level: 'low' }], []).index);
  assert.equal(s.indexVersion, R.RISK_INDEX_VERSION);
});

test('B-090 修订稿：新增条款按条号排序，不再把「第三条」挂到文末；我方是甲方时删掉「甲方逾期视为验收通过」', () => {
  const plain = [
    { i: 0, page: null, text: '技术服务合同' },
    { i: 1, page: null, text: '甲方：青绿科技有限公司 乙方：河马咨询' },
    { i: 2, page: null, text: '服务费用合计人民币 86,400 元。' },
    { i: 3, page: null, text: '甲方（盖章）： 乙方（盖章）：' },
  ];
  const changes = R.orderInserts(plain, [
    { para: 1, action: 'insert', suggestion: '第二条 验收：甲方在收到交付物后 10 个工作日内验收。' },
    { para: 2, action: 'insert', suggestion: '第三条 付款：验收合格后 15 日内付款。' },
    { para: 1, action: 'insert', suggestion: '第一条 服务内容：……' },
    { para: 1, action: 'insert', suggestion: '第四条 保密：……' },
  ]);
  assert.deepEqual(changes.map((c) => c.suggestion.slice(0, 3)), ['第一条', '第二条', '第三条', '第四条']);
  assert.ok(changes.every((c) => c.para === 2), '都放在正文最后一段之后、签署栏之前');
  const xml = readZip(buildRevisedDocx(plain, changes).buffer).get('word/document.xml').toString();
  const at = ['第一条', '第二条', '第三条', '第四条', '甲方（盖章）'].map((k) => xml.indexOf(k));
  assert.deepEqual([...at].sort((a, b) => a - b), at, '导出顺序：第一条 → 第四条 → 签署栏');

  // 原文已有条号：新增的「第三条」插在原文第四条前面
  const numbered = [{ i: 0, text: '第一条 a' }, { i: 1, text: '第二条 b' }, { i: 2, text: '第四条 d' }];
  assert.equal(R.orderInserts(numbered, [{ para: null, action: 'insert', suggestion: '第三条 c' }])[0].para, 1);

  const bad = { action: 'insert', suggestion: '第二条 验收：甲方应在 10 个工作日内验收。甲方逾期未回复的，视为验收通过。', fallback: '' };
  R.guardStance(bad, 'first');
  assert.doesNotMatch(bad.suggestion, /视为验收通过/);
  assert.match(bad.stanceWarning, /视为验收通过/);
  const theirs = { action: 'insert', suggestion: '甲方逾期未回复的，视为验收通过。', fallback: '' };
  R.guardStance(theirs, 'second');
  assert.match(theirs.suggestion, /视为验收通过/, '我方是乙方时，这句对我方有利，保留');
  const only = { action: 'insert', suggestion: '甲方逾期未提出异议的，视为同意。', fallback: '' };
  R.guardStance(only, 'first');
  assert.equal(only.action, 'comment', '删完没有条文就降为批注');
});

test('B-091 审查模板里的条款类别都有中文名（不再露出 non-solicit-employees），并有「合同价款 / 金额」类别', () => {
  const ids = new Set(clauseTypes.map((c) => c.id));
  for (const f of readdirSync(join(LEGAL, 'resources/playbooks'))) {
    const b = JSON.parse(readFileSync(join(LEGAL, 'resources/playbooks', f), 'utf8'));
    for (const id of [...b.entries.map((e) => e.clauseType), ...b.required]) assert.ok(ids.has(id), `${f}: ${id}`);
  }
  assert.ok(ids.has('contract-price'));
  assert.match(R.extractPrompt('合同', clauseTypes), /价款 \/ 金额/);
});

test('B-094 JD 体检：平等声明不误报；补充说明里的「35 岁以下，男性优先」要报出来', () => {
  const r = S.checkJd('我们是平等机会雇主，不因性别、年龄、婚育状况、民族区别对待任何候选人。', [], '要求 35 岁以下，男性优先');
  assert.deepEqual(r.issues.filter((x) => !x.source), [], '平等声明里的「婚育」不报');
  assert.deepEqual(r.issues.filter((x) => x.source === 'notes').map((x) => x.kind).sort(), ['年龄', '性别'].sort());
  assert.ok(S.checkJd('销售岗，男性优先，不限学历。').issues.some((x) => x.text === '男性优先'), '同句有「不限」不影响真问题');
});

test('B-093 / B-095 / B-096 / B-097 人事：没填公司名不写软件厂商名；JSON 后面多写内容也能解析、坏格式自动重试；offer 不猜性别、无星号、标题不重复；年限程序算；决定跟着阶段走', async () => {
  const mod = reqH('./index.cjs');
  const { ctx, handlers } = fakeCtx(HR, 'hr');
  const prompts = [];
  let inviteCalls = 0;
  mod.__setLlmForTests(async (prompt) => {
    prompts.push(prompt);
    if (prompt.includes('写一份 JD')) return JSON.stringify({ jd: '**北京泰途科技有限公司** 诚聘前端工程师。岗位职责：负责前端开发。'.repeat(4), gates: [{ condition: '本科', severity: 'must' }], dimensions: [{ name: '技术', weight: 100, anchors: [] }] });
    if (prompt.includes('整理成结构化数据')) return JSON.stringify({ basics: { name: '张伟' }, work: [{ name: '示例科技有限公司', startDate: '2021.07', endDate: '至今' }] });
    if (prompt.includes('面试邀约邮件')) {
      inviteCalls++;
      if (inviteCalls === 1) return '好的，下面是邮件：{"subject":"面试邀请","body":"张伟先生，您好"';
      return '{"subject":"面试邀请","body":"张伟先生，您好！北京泰途科技有限公司邀请您面试，时间【请填写】"}\n以上邮件供参考 {如需修改请告诉我}';
    }
    return '录用通知书\n\n**张伟先生**：\n\n## 一、岗位与薪资\n**前端开发工程师**，月薪【请填写】。\n\n北京泰途科技有限公司';
  });
  await mod.activate(ctx);
  try {
    assert.equal(handlers.get('meta')().settings.company, '', '默认不带软件厂商名');
    let j = handlers.get('job.create')({ title: '前端开发工程师', notes: '要求 35 岁以下，男性优先' });
    j = await handlers.get('jd.generate')({ id: j.id });
    assert.doesNotMatch(j.jd, /泰途|\*\*/);
    assert.match(prompts[0], /【请填写公司名称】/);
    assert.ok(j.jdCheck.issues.some((x) => x.source === 'notes' && x.kind === '性别'));
    const up = await handlers.get('resume.upload')({ id: j.id, files: [{ fileName: '张伟.txt', base64: Buffer.from('姓名：张伟\n示例科技有限公司 2021.07 至今').toString('base64') }] });
    j = (await handlers.get('resume.parse')({ id: up.job.id })).job;
    const c0 = j.candidates[0];
    assert.equal(handlers.get('job.list')()[0].candidates, 1, '岗位下拉人数');
    j = await handlers.get('invite.generate')({ id: j.id, candidateId: c0.id });
    assert.equal(inviteCalls, 2, '第一次格式坏了自动重试一次');
    const inv = j.candidates[0].invite;
    assert.doesNotMatch(inv.body, /泰途|先生/);
    assert.match(inv.body, /【请填写公司名称】/);
    assert.ok(prompts.some((p) => p.includes('程序按简历日期算') && /约 \d+ 年/.test(p)), '邀约提示词带程序算的年限');
    j = await handlers.get('offer.generate')({ id: j.id, candidateId: c0.id });
    const off = j.candidates[0];
    assert.doesNotMatch(off.offer.text, /\*\*|##|先生|泰途|^录用通知书/);
    assert.equal(off.stage, 'offer');
    assert.equal(off.decision, 'advance', 'Offer 阶段的决定不再是「待定」');
    const ex = await handlers.get('offer.export')({ id: j.id, candidateId: c0.id });
    const paras2 = docxParagraphs(readFileSync(ex.path));
    assert.equal(paras2.filter((p) => p.includes('录用通知书')).length, 1, '标题只出现一次');
    assert.ok(!paras2.some((p) => p.includes('**')));
    assert.equal(paras2[paras2.length - 1], '【请填写公司名称】');
    handlers.get('settings.save')({ company: '青绿科技有限公司' });
    assert.equal(handlers.get('meta')().settings.company, '青绿科技有限公司');
    mod.__setLlmForTests(async () => '完全不是 JSON');
    await assert.rejects(handlers.get('invite.generate')({ id: j.id, candidateId: c0.id }), (e) => /格式不对/.test(e.message) && !/Unexpected|position/.test(e.message));
  } finally {
    mod.__setLlmForTests(null);
  }
  assert.deepEqual(S.experienceSpan([{ startDate: '2021.07', endDate: '至今' }], new Date('2026-12-04')), { months: 65, text: '5 年 5 个月' });
});

test('模型 JSON 宽松解析：外层有尾逗号 / 字符串里裸换行先修补再整体解析；修不好按格式错误重试，绝不退回到里面的小对象（法务 / 人事同一份）', () => {
  for (const pkg of [LEGAL, HR]) {
    const parse = createRequire(join(pkg, 'src/main/index.cjs'))('./index.cjs').__parseJsonLoose;
    const two = parse('{"risks":[{"level":"high","reason":"违约金过高"},{"level":"medium","reason":"管辖"},],"missing":[],}');
    assert.equal(two.risks.length, 2, '尾逗号修补后拿到外层对象，不是第一条风险');
    assert.equal(parse('{"risks":[{"level":"high","reason":"第一行\n第二行"}]}').risks[0].reason, '第一行\n第二行');
    assert.deepEqual(parse('好的，结果如下：\n```json\n{"a":1}\n```\n以上供参考 {如需修改请告诉我}'), { a: 1 });
    assert.equal(parse('{"s":"含 } 和 , ] 的字符串",}').s, '含 } 和 , ] 的字符串', '字符串里的逗号括号不动');
    // 外层坏得修不好（缺逗号）、或被截断：按格式错误抛出，让调用方重试，而不是返回 {"level":"high"}
    assert.throws(() => parse('{"risks":[{"level":"high"},{"level":"low"} "missing": []}'), /格式不对/);
    assert.throws(() => parse('{"risks":[{"level":"high"},{"level":"low"}'), /格式不对/);
    assert.throws(() => parse('没有 JSON'), /格式不对/);
  }
});

test('法务：模型外层 JSON 带尾逗号时风险照常读出，不会变成「0 条风险、风险较低」；外层坏了自动重试一次', async () => {
  const mod = reqL('./index.cjs');
  const { ctx, handlers } = fakeCtx(LEGAL, 'legal');
  let reviewCalls = 0;
  let broken = false;
  mod.__setLlmForTests(async (prompt) => {
    if (prompt.includes('识别基本信息')) return JSON.stringify({ contractType: 'sales-distribution', title: '经销合同', parties: [], focus: [] });
    if (prompt.includes('从合同里找出')) return JSON.stringify({ clauses: [{ clauseType: 'breach-liability', quote: '每日按应付金额的千分之五支付违约金', summary: '逾期违约金' }] });
    if (prompt.includes('逐条给出风险')) {
      reviewCalls++;
      const risk = '{"clauseType":"breach-liability","quote":"每日按应付金额的千分之五支付违约金","level":"high","reason":"违约金明显过高","action":"comment","suggestion":"调低","priority":"must"}';
      if (broken && reviewCalls === 1) return `{"risks":[${risk} "missing":[]}`; // 缺逗号：修不好
      return `{"risks":[${risk},],"missing":[],"overall":"建议修改",}`; // 尾逗号：修得好
    }
    return '';
  });
  await mod.activate(ctx);
  try {
    const base64 = Buffer.from(CONTRACT.join('\n\n'), 'utf8').toString('base64');
    let r = await handlers.get('review.create')({ fileName: '经销合同.txt', base64 });
    r = await handlers.get('review.preAnalyze')({ id: r.id });
    r = await handlers.get('review.setStance')({ id: r.id, stance: { side: 'second', partyName: '某某商贸有限公司' } });
    r = await handlers.get('review.setPlaybook')({ id: r.id, playbookId: 'sales-distribution' });
    r = await handlers.get('review.extract')({ id: r.id });
    r = await handlers.get('review.run')({ id: r.id });
    assert.equal(reviewCalls, 1);
    assert.equal(r.summary.count.high, 1, '尾逗号不再让风险丢光');
    assert.notEqual(r.summary.verdict, '风险较低');
    broken = true;
    reviewCalls = 0;
    r = await handlers.get('review.run')({ id: r.id });
    assert.equal(reviewCalls, 2, '外层修不好 → 按格式错误自动重试一次');
    assert.equal(r.summary.count.high, 1);
  } finally {
    mod.__setLlmForTests(null);
  }
});

test('人事：JD 生成时模型外层 JSON 坏了不会清空已有 JD（按格式错误报出）；尾逗号能读', async () => {
  const mod = reqH('./index.cjs');
  const { ctx, handlers } = fakeCtx(HR, 'hr');
  let mode = 'ok';
  const jdText = '岗位职责：负责前端开发与维护，参与需求评审。任职要求：本科及以上，三年以上前端经验。'.repeat(3);
  mod.__setLlmForTests(async (prompt) => {
    if (!prompt.includes('写一份 JD')) return '{}';
    if (mode === 'ok') return `{"jd":${JSON.stringify(jdText)},"gates":[{"condition":"本科","severity":"must"},],"dimensions":[{"name":"技术","weight":100,"anchors":[]}],}`;
    return '{"jd":"新 JD","gates":[{"condition":"本科","severity":"must"}] "dimensions":[]}'; // 缺逗号：修不好
  });
  await mod.activate(ctx);
  try {
    let j = handlers.get('job.create')({ title: '前端开发工程师' });
    j = await handlers.get('jd.generate')({ id: j.id });
    assert.equal(j.jd, jdText, '尾逗号修补后正常读出');
    assert.equal(j.gates.length, 1);
    mode = 'broken';
    await assert.rejects(handlers.get('jd.generate')({ id: j.id }), /格式不对/);
    assert.equal(handlers.get('job.get')({ id: j.id }).jd, jdText, '已有 JD 没被清空');
  } finally {
    mod.__setLlmForTests(null);
  }
});

test('修订稿签署栏：从文末往前找、只认签署格式；开头「签署本合同如下」、末条「自双方签字盖章之日起生效」都不是签署栏', () => {
  const paras = [
    { i: 0, text: '技术服务合同' },
    { i: 1, text: '甲方：青绿科技有限公司 乙方：河马咨询' },
    { i: 2, text: '甲乙双方经友好协商，就技术服务事宜签署本合同如下：' },
    { i: 3, text: '第一条 服务内容：数据分析。' },
    { i: 4, text: '第二条 费用：人民币 86,400 元。' },
    { i: 5, text: '第三条 本合同自双方签字盖章之日起生效。' },
    { i: 6, text: '（以下无正文）' },
    { i: 7, text: '甲方（盖章）：            乙方（盖章）：' },
    { i: 8, text: '法定代表人（签字）：      法定代表人（签字）：' },
    { i: 9, text: '日期：    年  月  日' },
  ];
  const ch = R.orderInserts(paras, [{ para: 0, action: 'insert', suggestion: '第四条 保密：双方对合作内容保密。' }]);
  assert.equal(ch[0].para, 5, '新增第四条排在第三条（生效条款）之后、「以下无正文」和签署栏之前');
  // 没有「以下无正文」，签署栏前面是「甲方：某某公司」两行
  const p2 = [
    { i: 0, text: '双方签署本合同如下：' },
    { i: 1, text: '第一条 a。' },
    { i: 2, text: '第二条 本合同自双方签字盖章之日起生效。' },
    { i: 3, text: '甲方：青绿科技有限公司' },
    { i: 4, text: '乙方：河马咨询有限公司' },
    { i: 5, text: '甲方代表签字：' },
    { i: 6, text: '乙方代表签字：' },
  ];
  assert.equal(R.orderInserts(p2, [{ para: null, action: 'insert', suggestion: '第三条 c' }])[0].para, 2, '不插到第 0 段，也不插进签署栏里');
  // 没有签署栏：放到文末
  const p3 = [{ i: 0, text: '第一条 a。' }, { i: 1, text: '第二条 双方签字后生效。' }];
  assert.equal(R.orderInserts(p3, [{ para: 0, action: 'insert', suggestion: '第三条 c' }])[0].para, 1);
});

test('JD 体检：平等 / 多元 / 包容只豁免同一小分句；「无论 / 不论」要直接修饰命中词才豁免', () => {
  const kinds = (t) => S.checkJd(t).issues.map((x) => `${x.kind}:${x.text}`);
  assert.deepEqual(kinds('35岁以下，男性优先，团队氛围平等开放。').sort(), ['年龄:35岁以下', '性别:男性优先'].sort(), '「平等」在另一个分句，不豁免');
  assert.deepEqual(kinds('我们是多元包容的团队，要求未婚。'), ['婚育:未婚']);
  assert.deepEqual(kinds('男女平等，限男性。'), ['性别:限男']);
  assert.deepEqual(kinds('无论经验多少都要35岁以下。'), ['年龄:35岁以下'], '「无论」修饰的是经验，不是年龄');
  assert.deepEqual(kinds('不论已婚未婚，35岁以下优先。'), ['年龄:35岁以下']);
  assert.deepEqual(kinds('无论男女、无论是否已婚都欢迎投递。'), [], '「无论是否已婚」直接修饰');
  assert.deepEqual(kinds('我们不因性别、年龄、婚育状况、民族区别对待任何候选人。'), []);
});

test('修订稿签署栏后面跟附件、或签署栏末行是「电子邮箱 / 联系地址 / 通讯地址」：新增条款仍排在签署栏之前，不跑到附件或签名后面', () => {
  const body = [
    { i: 0, text: '技术服务合同' },
    { i: 1, text: '第一条 服务内容：数据分析。' },
    { i: 2, text: '第二条 费用：人民币 86,400 元。' },
    { i: 3, text: '第三条 本合同自双方签字盖章之日起生效。' },
    { i: 4, text: '甲方（盖章）：            乙方（盖章）：' },
    { i: 5, text: '日期：    年  月  日' },
  ];
  const insert = [{ para: 0, action: 'insert', suggestion: '第四条 保密：双方对合作内容保密。' }];
  const at = (ps) => R.orderInserts(ps, insert)[0].para;
  const withTail = (lines) => [...body, ...lines.map((text, k) => ({ i: body.length + k, text }))];
  // 签署栏后面是附件
  const attach = withTail(['附件一：报价清单', '序号 名称 单价 数量', '1 数据分析服务 86,400 1', '附件二：技术规格', '数据分析报告每月一份']);
  assert.equal(at(attach), 3, '签署栏后跟「附件一：报价清单」');
  // 附件自带签字行（授权委托书）：不把附件里的签字行当成合同签署栏
  assert.equal(at(withTail(['附件一：授权委托书', '兹委托张三代表我公司办理本合同签署事宜。', '委托人（签字）：', '日期：    年  月  日'])), 3, '附件里的签字行');
  assert.equal(at(withTail(['附表：付款计划', '首期 50%，验收后 50%'])), 3, '附表');
  assert.equal(at(withTail(['Annex A: Price List', 'Data analysis 86,400'])), 3, 'Annex');
  assert.equal(at(withTail(['Appendix 1', 'Scope of work'])), 3, 'Appendix');
  assert.equal(at(withTail(['Schedule 2 – Payment', '50% upfront'])), 3, 'Schedule');
  // 附件自己从第一条编到第五条：新增「第四条」不插进附件里
  assert.equal(at(withTail(['附件一：技术协议', '第一条 x。', '第二条 x。', '第三条 x。', '第四条 x。', '第五条 x。'])), 3, '附件里的条号');
  // 签署栏末行是没列在原来清单里的标签
  for (const tail of [['电子邮箱：legal@example.com'], ['联系地址：北京市朝阳区某路 1 号'], ['通讯地址：上海市某区某路 2 号', '电子邮箱：'], ['传真号码：010-1234567'], ['开户账号：6222 0000 0000 0000'], ['银行账户：某银行某支行'], ['E-mail：a@b.com'], ['纳税人识别号：91110000XXXXXXXXXX'], ['微信：abc123'], ['微信：abc123', '乙方代表（签字）：']]) {
    assert.equal(at(withTail(tail)), 3, `签署栏末行：${tail.join(' / ')}`);
  }
  // 导出顺序：第三条 → 第四条（新增）→ 签署栏 → 附件
  const ch = R.orderInserts(attach, insert);
  const xml = readZip(buildRevisedDocx(attach, ch).buffer).get('word/document.xml').toString();
  const pos = ['第三条', '第四条', '甲方（盖章）', '附件一'].map((k) => xml.indexOf(k));
  assert.ok(pos.every((p) => p >= 0), `都在修订稿里：${pos}`);
  assert.deepEqual([...pos].sort((a, b) => a - b), pos, '第四条在签署栏与附件之前');
  // 正文里「附件为本合同不可分割的组成部分」不是附件标题
  assert.equal(R.isAttachmentHeading('附件为本合同不可分割的组成部分。'), false);
  assert.equal(R.isAttachmentHeading('Schedule of payments shall be agreed separately.'), false);
});

test('修订稿认不出签署栏时，新增条款放在最后一个「第 N 条」（连同它的续段）之后，不放到文末', () => {
  const at = (texts, suggestion = '第四条 保密：双方对合作内容保密。') => R.orderInserts(texts.map((text, i) => ({ i, text })), [{ para: 0, action: 'insert', suggestion }])[0].para;
  // 签署栏是认不出的写法
  assert.equal(at(['采购合同', '第一条 采购内容：办公桌椅。', '第二条 交付：合同签订后 10 日内交付。', '第三条 验收：到货后 3 日内验收。', '甲方代表：__________', '乙方代表：__________', '二〇二六年十二月一日']), 3);
  // 最后一条有续段：放在续段之后，不把条款拆开
  assert.equal(at(['第一条 采购内容', '办公桌椅 20 套，具体规格见清单。', '第二条 交付', '合同签订后 10 日内交付；逾期按日万分之五计违约金。', '（1）分批交付的，以最后一批到货日为准。', '买方代表：', '卖方代表：']), 4);
  // 没有签署栏、后面直接是附件（附件里自己又从第一条编号）
  assert.equal(at(['第一条 a。', '第二条 b。', '第三条 c。', '附件一：技术协议', '第一条 x。', '第二条 y。']), 2);
  assert.equal(at(['第一条 a。', '第二条 b。', '第三条 c。', '第一条 附件条款。', '第二条 附件条款。']), 2, '条号重新从第一条开始的是附件');
  // 没有「第 N 条」、用「一、二、三、」编号
  assert.equal(at(['采购合同', '一、采购内容：办公桌椅。', '二、交付：10 日内交付。', '三、验收：3 日内验收。', '甲方代表：', '乙方代表：']), 3);
  // 合同本身没有认得出的签署栏，附件（授权委托书）里有签字行：不把附件里的签字行当成合同签署栏
  assert.equal(at(['第一条 a。', '第二条 b。', '第三条 c。', '附件一：授权委托书', '兹委托张三办理。', '委托人（签字）：', '日期：    年  月  日']), 2);
  // 附件清单写在最后一条后面、「以下无正文」前面：新增条款放在最后一条后面
  assert.equal(at(['第一条 a。', '第二条 b。', '第三条 c。', '附件：报价清单、技术规格', '（以下无正文）', '甲方（盖章）：', '乙方（盖章）：']), 2);
  // 全是条款：仍是文末
  assert.equal(at(['第一条 a。', '第二条 双方签字后生效。']), 1);
});

test('JD 体检：平等声明按整句豁免——「男女平等，婚育状况不影响录用」「…婚育状况等，我们一视同仁」不报；分句本身在提要求的照报', () => {
  const kinds = (t) => S.checkJd(t).issues.map((x) => `${x.kind}:${x.text}`);
  // 正常的平等声明：不报
  assert.deepEqual(kinds('公司提倡男女平等，婚育状况不影响录用。'), []);
  assert.deepEqual(kinds('对于性别、年龄、婚育状况等，我们一视同仁。'), []);
  assert.deepEqual(kinds('我们坚持平等雇佣：婚育状况不作为录用条件。'), []);
  assert.deepEqual(kinds('Equal opportunity employer. 公司倡导多元包容；婚育状况、户籍均不作要求。'), []);
  assert.deepEqual(kinds('我们坚持平等雇佣：已婚、未婚均可。'), []);
  // 同一句里有「平等 / 多元」，但命中词所在分句本身在提要求：照报
  assert.deepEqual(kinds('公司倡导平等，要求婚育状况稳定。'), ['婚育:婚育']);
  assert.deepEqual(kinds('婚育状况：已婚已育优先，团队氛围平等。'), ['婚育:已婚已育']);
  assert.deepEqual(kinds('男女平等，已婚优先。'), ['婚育:已婚']);
  assert.deepEqual(kinds('我们一视同仁，25-35岁。'), ['年龄:25-35岁'], '年龄范围本身就是要求');
  // 没有平等声明的「婚育状况」照报
  assert.deepEqual(kinds('婚育状况：已婚已育。').sort(), ['婚育:婚育', '婚育:已婚已育'].sort());
});
