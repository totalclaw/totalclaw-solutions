// GxP AI 智能体平台（workbench-gxp-agent）：共用文件一致、审计哈希链、记录状态机、统计口径、校稿比对、引用核对、端到端（假模型 + 假宿主）
// 示例数据全部虚构（resources/demo）。
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, appendFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { SOLUTIONS_DIR } from '../tools/lib/common.mjs';

const GXP = join(SOLUTIONS_DIR, 'workbench-gxp-agent');
const LEGAL = join(SOLUTIONS_DIR, 'workbench-legal-agent');
const req = createRequire(join(GXP, 'src/main/index.cjs'));
const core = req('./core.cjs');
const S = req('./stats.cjs');
const C = req('./check.cjs');
const G = req('./gen.cjs');
const K = req('./kb.cjs');
const RG = req('./regs.cjs');
const T = req('./terms.cjs');
const { readZip } = req('./zip.cjs');
const { docxParagraphs } = req('./docText.cjs');
const { buildControlledDocx } = req('./gxpDocx.cjs');
const { parseCsv, readXlsx } = req('./table.cjs');
const { writeZip } = req('./zip.cjs');

const demo = (n) => join(GXP, 'resources/demo', n);
const b64 = (f) => readFileSync(f).toString('base64');

test('共用文件与法务方案逐字一致（zip / docText / docx）', () => {
  for (const f of ['zip.cjs', 'docText.cjs', 'docx.cjs']) assert.equal(readFileSync(join(GXP, 'src/main', f), 'utf8'), readFileSync(join(LEGAL, 'src/main', f), 'utf8'), f);
});

test('只有入口文件 require host: 模块', () => {
  const { readdirSync } = req('node:fs');
  for (const f of readdirSync(join(GXP, 'src/main'))) {
    if (f === 'index.cjs') continue;
    assert.doesNotMatch(readFileSync(join(GXP, 'src/main', f), 'utf8'), /require\(\s*['"`]host:/, f);
  }
  const hm = JSON.parse(readFileSync(join(GXP, 'src/host-modules.json'), 'utf8')).main;
  const used = [...readFileSync(join(GXP, 'src/main/index.cjs'), 'utf8').matchAll(/host:(apps\/[^'"`)]+)/g)].map((m) => m[1]);
  for (const u of used) assert.ok(hm.includes(u), `host-modules.json 未声明 ${u}`);
});

test('审计哈希链：追加、校验、篡改与截断都能发现', () => {
  const dir = mkdtempSync(join(tmpdir(), 'gxp-audit-'));
  const a = core.createAudit(dir);
  for (let i = 0; i < 5; i++) a.append({ user: '测试员', action: 'x.do', object: { type: 't', id: String(i), title: `对象${i}` } });
  assert.deepEqual(a.verify().ok, true);
  const file = join(dir, 'log.jsonl');
  const lines = readFileSync(file, 'utf8').trim().split('\n');
  const tampered = JSON.parse(lines[2]);
  tampered.user = '他人';
  writeFileSync(file, [...lines.slice(0, 2), JSON.stringify(tampered), ...lines.slice(3)].join('\n') + '\n');
  const v = a.verify();
  assert.equal(v.ok, false);
  assert.equal(v.brokenAt, 3);
  writeFileSync(file, lines.slice(0, 4).join('\n') + '\n');
  assert.equal(core.createAudit(dir).verify().ok, false, '截断最后一条');
  writeFileSync(file, lines.join('\n') + '\n');
  appendFileSync(file, '');
  assert.equal(core.createAudit(dir).verify().ok, true);
});

test('记录状态机：草稿 → 待审核 → 已批准只读 → 升版 → 新版批准后旧版被替代', () => {
  const dir = mkdtempSync(join(tmpdir(), 'gxp-rec-'));
  const audit = core.createAudit(join(dir, 'audit'));
  const op = { name: '质量员甲', pinHash: core.hashPin('1234') };
  const recs = core.createRecords(join(dir, 'records'), { audit, operator: () => op, settings: () => ({}) });
  const r = recs.create({ kind: 'doc', title: '测试 SOP', content: { sections: [] }, pending: 1 });
  assert.equal(r.status, 'draft');
  assert.throws(() => recs.submit(r.id), /人工确认/);
  recs.update(r.id, (x) => { x.pending = 0; x.content.sections.push({ key: 'a' }); });
  recs.submit(r.id);
  assert.throws(() => recs.update(r.id, () => {}), /审核中/);
  assert.throws(() => recs.approve(r.id, { name: '别人', pin: '1234' }), /不一致/);
  assert.throws(() => recs.approve(r.id, { name: '质量员甲', pin: '0000' }), /口令/);
  const ok = recs.approve(r.id, { name: '质量员甲', pin: '1234', reason: '同意' });
  assert.equal(ok.status, 'approved');
  assert.throws(() => recs.update(r.id, () => {}), /只读/);
  const v2 = recs.revise(r.id, '年度回顾');
  assert.equal(v2.version, 2);
  assert.equal(v2.content.baseline.version, 1);
  assert.throws(() => recs.revise(r.id), /已有升版/);
  recs.submit(v2.id);
  recs.approve(v2.id, { name: '质量员甲', pin: '1234' });
  assert.equal(recs.get(r.id).status, 'superseded');
  assert.ok(audit.verify().ok);
  assert.ok(audit.list({ objectId: r.id }).some((e) => e.action === 'record.supersede'));
  assert.throws(() => recs.reject(v2.id, ''), /待审核/);
});

test('库房验证统计：口径与手算一致，万级数据秒级', () => {
  const rows = [['时间', 'A', 'B', 'C'], ['t1', '10', '12', '11'], ['t2', '14', '12', '13'], ['t3', '12', '', '9']];
  const m = S.mapping(rows, { setpoint: 12, lower: 10, upper: 13.5, decimals: 2 });
  assert.equal(m.overall.max.value, 14);
  assert.equal(m.overall.max.probe, 'A');
  assert.equal(m.overall.min.value, 9);
  assert.equal(m.overall.meanMax.value, 12); // A 均值 12，B 12，C 11 → 平均最大 12
  assert.equal(m.overall.meanMin.value, 11);
  // 均匀度：每时刻(max-min) = 2, 2, 3 → 平均 2.33
  assert.equal(m.overall.uniformity, 2.33);
  assert.equal(m.probes.find((p) => p.name === 'A').fluctuation, 2); // (14-10)/2
  assert.equal(m.overall.out.low, 1); // C=9
  assert.equal(m.overall.out.high, 1); // A=14
  assert.equal(m.overall.missing, 1);
  assert.equal(m.overall.pass, false);
  const csv = parseCsv(readFileSync(demo('阴凉库温度分布数据（示例）.csv'), 'utf8'));
  const t0 = Date.now();
  const big = S.mapping(csv, { lower: 10, upper: 20 });
  assert.ok(Date.now() - t0 < 3000);
  assert.equal(big.overall.probes, 15);
  assert.equal(big.overall.points, 2880 * 15);
  assert.equal(big.overall.max.probe, 'T07'); // 示例数据里 T07 门口短时升温
});

test('表格读取：CSV 引号与 GBK、xlsx 共享字符串与日期', () => {
  assert.deepEqual(parseCsv('a,"b,c",d\n1,"x""y",3\n'), [['a', 'b,c', 'd'], ['1', 'x"y', '3']]);
  const sheet = '<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row><row r="2"><c r="A2"><v>46204.5</v></c><c r="B2"><v>16.5</v></c></row></sheetData></worksheet>';
  const buf = writeZip([
    { name: 'xl/workbook.xml', data: '<workbook><sheets><sheet name="数据" sheetId="1" r:id="rId1"/></sheets></workbook>' },
    { name: 'xl/_rels/workbook.xml.rels', data: '<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>' },
    { name: 'xl/sharedStrings.xml', data: '<sst><si><t>时间</t></si><si><t>T01</t></si></sst>' },
    { name: 'xl/worksheets/sheet1.xml', data: sheet },
  ]);
  const sh = readXlsx(buf);
  assert.equal(sh[0].name, '数据');
  assert.deepEqual(sh[0].rows[0], ['时间', 'T01']);
  assert.match(sh[0].rows[1][0], /^2026-07-01 12:00$/);
});

test('包材校稿：逐字差异定位与分类、关键字段核对', () => {
  const lines = (f) => readFileSync(demo(f), 'utf8').split('\n').filter((x) => x.trim()).map((text, i) => ({ i, page: null, text }));
  const a = lines('说明书-批准稿（示例）.txt');
  const b = lines('说明书-印刷样稿（示例，含差错）.txt');
  const d = C.proofDiff(a, b);
  const pairs = d.map((x) => `${x.approvedText}→${x.sampleText}`);
  assert.ok(pairs.includes('份→分'), pairs.join(' | '));
  assert.ok(pairs.includes('1→2'));
  assert.ok(pairs.includes('24→36'));
  assert.ok(d.find((x) => x.approvedText === '1').level === '高');
  assert.ok(d.some((x) => x.kind === '缺失' && x.approvedText === '。'));
  const k = C.keyFieldCheck(a.map((x) => x.text).join('\n'), b.map((x) => x.text).join('\n'));
  assert.equal(k.find((x) => x.field === '有效期').ok, false);
  assert.equal(k.find((x) => x.field === '批准文号').ok, true);
});

test('异常审核规则：空签名、无效日期、超标', () => {
  const paras = readFileSync(demo('BPR-2601 维生素C片批生产记录（示例，含异常）.txt'), 'utf8').split('\n').filter((x) => x.trim()).map((text, i) => ({ i, page: null, text }));
  const f = C.ruleFindings(paras, { today: new Date('2026-12-01') });
  const types = f.map((x) => `${x.type}:${x.desc}`);
  assert.ok(types.some((x) => x.startsWith('签名缺失') && x.includes('复核人')), types.join('\n'));
  assert.ok(types.some((x) => x.startsWith('日期无效')));
  assert.ok(types.some((x) => x.includes('3.12')));
  assert.ok(types.some((x) => x.includes('4.1')));
  assert.ok(!types.some((x) => x.includes('10.06')), '在范围内的不报');
});

test('法规拆条与引用核对；差距结果中找不到条文原文的丢弃', () => {
  const paras = readFileSync(demo('演示法规条款（虚构，非法规原文）.txt'), 'utf8').split('\n').filter((x) => x.trim()).map((text, i) => ({ i, page: null, text }));
  const { style, clauses } = RG.splitClauses(paras);
  assert.equal(style, 'cn');
  assert.equal(clauses.length, 6);
  assert.equal(RG.clauseKey('第十二条'), '第12条');
  assert.equal(RG.clauseKey('§ 211.68'), '§211.68');
  const regs = [{ id: 'r1', name: '演示条款', clauses }];
  assert.ok(RG.verifyCitation(regs, { regId: 'r1', no: '第三条', quote: '疏水性除菌过滤器' }).ok);
  assert.equal(RG.verifyCitation(regs, { regId: 'r1', no: '第三条', quote: '每日更换' }).ok, false);
  assert.equal(RG.verifyCitation(regs, { regId: 'r1', no: '第九条' }).ok, false);
  const cl = clauses.map((c, i) => ({ ...c, rid: `R${i + 1}`, regId: 'r1', regName: '演示条款', version: '演示版' }));
  const sop = [{ i: 0, page: null, text: '每周对储罐呼吸器滤芯进行完整性检查' }];
  const res = RG.normalizeGaps({ gaps: [{ clause: 'R3', clauseQuote: '应当安装疏水性除菌过滤器', sopQuote: '每周对储罐呼吸器滤芯', gap: '未规定过滤器类型', severity: '中', remediation: '补充' }, { clause: 'R2', clauseQuote: '编造的条文', gap: 'x' }] }, { paras: sop, clauses: cl });
  assert.equal(res.gaps.length, 1);
  assert.equal(res.dropped, 1);
  assert.equal(res.gaps[0].sopPara, 0);
});

test('引用核对与数字核对；风险评估 RPN 由程序计算', () => {
  const agent = { name: '测', sections: [{ key: 'a', title: 'A' }, { key: 'risk', title: 'R', kind: 'table', columns: ['版块', '风险描述', '严重性S(1-5)', '可能性O(1-5)', '可检测性D(1-5)', '建议行动措施'] }], special: 'risk' };
  const src = { name: '资料', paras: [{ i: 0, page: 2, text: '干燥温度控制在60～65℃，干燥时间120分钟。' }] };
  const check = G.makeCiteChecker({ srcMap: new Map([['S1', src]]) });
  const raw = { sections: [{ key: 'a', paragraphs: [{ text: '干燥温度 60～65℃，时间 150 分钟。', cites: [{ s: 'S1', quote: '干燥温度控制在60～65℃' }, { s: 'S1', quote: '编造的原文' }] }] }, { key: 'risk', rows: [{ cells: ['质量标准', '杂质谱变化', '4', '3', '4', '对比检验'] }, { cells: ['稳定性', 'x', '5', '1', '1', 'y'] }] }] };
  const allowed = new Set(['60', '65', '120']);
  const res = G.normalizeDraft(raw, { agent, check, allowedNumbers: allowed, settings: { risk: { high: 40, medium: 16 } } });
  const p = res.sections[0].paragraphs[0];
  assert.equal(p.cites.length, 1);
  assert.equal(p.cites[0].page, 2);
  assert.equal(p.unverified.length, 1);
  assert.deepEqual(p.numberIssues, ['150']);
  const rows = res.sections[1].rows;
  assert.deepEqual(rows[0].cells.slice(-2), ['48', '高']);
  assert.deepEqual(rows[1].cells.slice(-2), ['5', '高'], '严重性 5 一律高');
});

test('溯源问答：出处原话必须在所引块中', () => {
  const hits = [{ key: 'C1', docId: 'd1', docTitle: 'SOP', docNumber: 'SOP-1', docVersion: '3', from: 0, to: 1, page: null, text: '纯化水储罐温度控制在65～80℃。\n循环回水流速不低于1.0m/s。' }];
  const paras = [{ i: 0, page: null, text: '纯化水储罐温度控制在65～80℃。' }, { i: 1, page: null, text: '循环回水流速不低于1.0m/s。' }];
  const r = K.normalizeAnswer({ found: true, answer: [{ text: '回水流速不低于1.0m/s', cites: [{ c: 'C1', quote: '循环回水流速不低于1.0m/s' }] }, { text: '每天消毒', cites: [{ c: 'C1', quote: '每天消毒一次' }] }] }, hits, () => paras);
  assert.equal(r.answer[0].cites[0].para, 1);
  assert.equal(r.answer[1].unsupported, true);
  assert.equal(r.droppedCites, 1);
  const none = K.normalizeAnswer({ found: true, answer: [{ text: '编的', cites: [] }] }, hits, () => paras);
  assert.equal(none.found, false);
});

test('元数据识别与文件清单核对', () => {
  const paras = readFileSync(demo('SOP-QA-001 纯化水系统日常运行操作规程（示例）.txt'), 'utf8').split('\n').filter((x) => x.trim()).map((text, i) => ({ i, page: null, text }));
  const m = K.detectMeta(paras, 'x.txt');
  assert.equal(m.number, 'SOP-QA-001');
  assert.equal(m.version, '3');
  assert.equal(m.effectiveDate, '2026-03-01');
  assert.equal(m.docType, 'SOP');
  assert.equal(m.title, '纯化水系统日常运行操作规程');
  const rows = parseCsv(readFileSync(demo('文件清单（示例）.csv'), 'utf8'));
  const r = K.checkAgainstList(rows, [{ id: 'a', number: 'SOP-QA-001', title: '纯化水系统日常运行操作规程', version: '3' }, { id: 'b', number: 'MPI-PD-021', title: '维生素C片工艺规程', version: '4' }]);
  assert.equal(r.items.find((x) => x.number === 'SOP-QA-001').ok, true);
  assert.match(r.items.find((x) => x.number === 'MPI-PD-021').issues[0].msg, /版本不一致/);
  assert.match(r.items.find((x) => x.number === 'SOP-QA-002').issues[0].msg, /没有/);
  const refs = K.checkReferences({ number: 'SOP-QA-001' }, paras, [{ number: 'SOP-QA-002', version: '3' }, { number: 'SMP-QA-009', version: '1' }]);
  assert.ok(refs.some((x) => x.ref === 'SOP-QA-002' && /版本/.test(x.msg)));
  assert.ok(refs.some((x) => x.ref === 'SOP-EQ-015' && /找不到/.test(x.msg)));
});

test('双语对齐、术语核对、同句异译', () => {
  const paras = readFileSync(demo('双语文件（示例）.txt'), 'utf8').split('\n').filter((x) => x.trim()).map((text, i) => ({ i, page: null, text }));
  const pairs = T.alignBilingual(paras);
  assert.equal(pairs.length, 7);
  assert.deepEqual(pairs[1], { i: 2, zh: '1 目的', en: 'Purpose' });
  const terms = [{ zh: '质量保证部', en: 'Quality Assurance Department', status: 'approved' }];
  const issues = T.termIssues('质量保证部负责监督本规程的执行。', 'QA Dept. supervises the implementation of this procedure.', terms);
  assert.equal(issues.length, 1);
  const inc = T.inconsistencies([{ i: 0, zh: '目的', en: 'Purpose' }, { i: 1, zh: '1 目的', en: 'Objective' }]);
  assert.equal(inc.length, 1);
  const cands = T.termCandidates(pairs, 'x');
  assert.ok(cands.some((c) => c.zh === '范围' && c.en === 'Scope'));
});

test('AI 标注：用到模型的记录草稿与批准稿都标「AI 仅用于起草」，纯程序结果不标 AI', () => {
  const { aiNotice, aiFooter } = req('./gxpDocx.cjs');
  assert.match(aiNotice({ draft: true, ai: true }), /^草稿 · AI 仅用于起草/);
  assert.match(aiNotice({ draft: false, ai: true }), /AI 仅用于起草/);
  assert.doesNotMatch(aiNotice({ draft: true, ai: false }), /AI/);
  assert.equal(aiNotice({ draft: false, ai: false }), '');
  assert.match(aiFooter({ draft: false, ai: true }), /^受控文件 · AI 仅用于起草/);
  assert.doesNotMatch(aiFooter({ draft: true, ai: false }), /AI/);
  assert.equal(core.aiUsed({ trace: { model: 'm', promptSha256: 'x' } }), true);
  assert.equal(core.aiUsed({ trace: { perDoc: [{ docId: 'd', model: 'm' }] } }), true);
  assert.equal(core.aiUsed({ trace: { method: '程序核对（编号 / 名称 / 版本 / 引用）' } }), false);
  assert.equal(core.aiUsed({ ai: true, trace: { revisedFrom: { id: 'a' } } }), true);
  // 批准稿：正文首行与页脚都写明 AI 仅用于起草；纯程序结果的草稿只写未经批准不得使用
  const approved = readZip(buildControlledDocx({ draft: false, ai: true, blocks: [{ text: '正文' }] }));
  assert.match(approved.get('word/document.xml').toString(), /AI 仅用于起草/);
  assert.match(approved.get('word/footer1.xml').toString(), /AI 仅用于起草/);
  assert.doesNotMatch(approved.get('word/footer1.xml').toString(), /草稿/);
  const prog = readZip(buildControlledDocx({ draft: true, ai: false, blocks: [{ text: '统计结果' }] }));
  assert.doesNotMatch(prog.get('word/document.xml').toString() + prog.get('word/footer1.xml').toString(), /AI/);
});

test('受控 Word：页眉编号版本、草稿声明、双语蓝色英文、签署栏', () => {
  const buf = buildControlledDocx({ header: { company: '示例公司', title: '测试规程', number: 'SOP-1', version: '01' }, draft: true, blocks: [{ text: '1 目的', style: 'h1' }, { bi: { zh: '目的', en: 'Purpose' }, style: 'h1' }, { bi: { zh: '正文。', en: 'Body.' }, style: 'p' }, { table: [['a', 'b'], ['1', '2']] }], signatures: [{ role: '批准', name: '甲' }] });
  const z = readZip(buf);
  assert.match(z.get('word/header1.xml').toString(), /SOP-1/);
  assert.match(z.get('word/footer1.xml').toString(), /草稿/);
  const doc = z.get('word/document.xml').toString();
  assert.match(doc, /0070C0/);
  assert.match(doc, /w:firstLineChars="200"/);
  const ps = docxParagraphs(buf);
  assert.ok(ps.includes('目的 Purpose'), '标题英文接在中文后');
  assert.ok(ps.includes('Body.'), '正文英文另起一行');
  assert.ok(ps.includes('批准'));
});

test('异常因素分析：供应商与水分排在前面', () => {
  const rows = parseCsv(readFileSync(demo('批次数据（示例）.csv'), 'utf8'));
  const r = S.factors([{ name: '批次', rows }], { col: '溶出度', rule: 'lt', value: 90 });
  assert.ok(r.nAbnormal > 0 && r.nNormal > 0);
  const top2 = r.ranking.slice(0, 2).map((x) => x.factor);
  assert.ok(top2.includes('颗粒水分') || top2.includes('原料供应商'), top2.join(','));
});

// ───────── 端到端：假宿主上下文 + 假模型 ─────────

function fakeCtx() {
  const dataRoot = mkdtempSync(join(tmpdir(), 'gxp-e2e-'));
  const handlers = new Map();
  const ctx = {
    id: 'workbench-gxp-agent',
    version: '1.0.0',
    appVersion: '2.0.20',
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
    packagePath: (rel) => join(GXP, rel),
    handle: (a, fn) => handlers.set(a, fn),
    emit: () => {},
  };
  const call = async (a, p) => {
    const fn = handlers.get(a);
    if (!fn) throw new Error(`no handler ${a}`);
    return fn(p);
  };
  return { dataRoot, handlers, call, ctx };
}

/** 假模型：按提示词类型给出「引用真实原文」的回答 */
function fakeLlm(prompt) {
  const srcBlock = (tag) => {
    const m = new RegExp(`\\[${tag}\\][^\\n]*\\n([^\\n]+)`).exec(prompt);
    return m ? m[1] : '';
  };
  if (prompt.includes('文件查询助手')) {
    const t = srcBlock('C1');
    const blocks = [...prompt.matchAll(/\[(C\d+)\]《([^》]+)》[^\n]*\n([^\n]+)/g)];
    const other = blocks.find((b) => b[2] !== blocks[0][2]);
    const conflicts = other ? [{ topic: '电导率要求', sides: [{ c: blocks[0][1], quote: blocks[0][3].slice(0, 10), claim: 'A' }, { c: other[1], quote: other[3].slice(0, 10), claim: 'B' }] }] : [];
    return JSON.stringify({ found: true, answer: [{ text: '答案', cites: [{ c: 'C1', quote: t.slice(0, 15) }] }], conflicts });
  }
  if (prompt.includes('质量会议的记录员')) return JSON.stringify({ summary: '偏差调查', speakers: [{ name: '王主任', points: ['颗粒水分 4.1% 超标，结论返工重新干燥'] }, { name: '李工', points: ['干燥温度 63℃ 在批记录范围内，工艺规程写的是 60～70℃', '负责修订工艺规程'] }, { name: '路人甲', points: ['不是发言人'] }], items: [{ topic: '水分超标', discussion: 'd', conclusion: '返工重新干燥', quote: '本批颗粒返工重新干燥' }, { topic: '编的', conclusion: 'x', quote: '会上没说过的话' }], actions: [{ task: '修订工艺规程', owner: '李工', due: '2026-12-15', type: '纠正措施', quote: '李工负责在 2026-12-15 前修订工艺规程' }, { task: '复测水分', owner: '赵质检', due: '2026-12-10', type: '跟进事项', quote: '完成返工后颗粒水分复测' }, { task: '无主任务', owner: '路人甲', due: '', type: '预防措施', quote: '' }], risks: ['物料平衡'] });
  if (prompt.includes('格式调整要求')) return JSON.stringify({ bodySize: 12, lineSpacing: 1.5, firstLineIndentChars: 9, evil: 1 });
  if (prompt.includes('GMP 文件起草助手')) {
    const keys = [...prompt.matchAll(/^- ([\w-]+)「[^」]+」：(表格|正文)/gm)].map((m) => [m[1], m[2]]);
    const s1 = srcBlock('S1');
    const sections = keys.map(([k, kind]) => (kind === '表格' ? { key: k, rows: [{ cells: ['项目', '方法', '4', '3', '2', '措施'], cites: [{ s: 'S1', quote: s1.slice(0, 12) }] }] } : { key: k, paragraphs: [{ text: `${k} 段落【待确认】`, cites: [{ s: 'S1', quote: s1.slice(0, 12) }, { s: 'S9', quote: '不存在' }] }] }));
    return JSON.stringify({ sections, openQuestions: ['生效日期'], changes: [{ section: keys[0]?.[0], what: '更新', why: '新数据' }] });
  }
  if (prompt.includes('现行文件】（每段前是段号）')) return JSON.stringify({ edits: [{ para: 'P8', action: 'replace', newText: '1 目的（修订）', reason: '测试' }, { para: 'P999', action: 'delete' }], summary: '测试升版' });
  if (prompt.includes('GMP 合规专家')) {
    const m = /\[R(\d+)\][^\n]*\n([^\n]+)/.exec(prompt);
    return JSON.stringify({ gaps: [{ clause: `R${m[1]}`, clauseQuote: m[2].slice(4, 20), sopQuote: '', gap: '未覆盖', severity: '高', remediation: '补充条款' }, { clause: 'R1', clauseQuote: '凭空编造', gap: 'x' }], summary: '有差距' });
  }
  if (prompt.includes('关键工艺 / 质量参数')) {
    const m = /干燥温度[^\n，,]*?(\d+～\d+)℃/.exec(prompt);
    const line = prompt.split('\n').find((l) => m && l.includes(`${m[1]}℃`) && l.includes('干燥温度'));
    return JSON.stringify({ params: m ? [{ name: '干燥温度', step: '干燥', value: m[1], unit: '℃', quote: line.slice(0, 40) }] : [] });
  }
  if (prompt.includes('QA 审核员')) return JSON.stringify({ findings: [{ type: '计算', desc: '物料平衡超限', quote: '物料平衡 = (12.60 + 0.30 + 0.10) / 13.18 = 103.6%', severity: '高' }, { type: 'x', desc: '编的', quote: '不存在的原文内容' }] });
  if (prompt.includes('专业译员')) {
    const items = [...prompt.matchAll(/^#(\d+)｜(.+)$/gm)].map((m) => ({ i: Number(m[1]), en: m[2].includes('质量保证部') ? 'QA dept is responsible' : `EN ${m[1]}` }));
    return JSON.stringify({ items });
  }
  if (prompt.includes('资深英文审校')) return JSON.stringify({ issues: [{ i: 6, problem: '部门名称不规范', suggestion: 'The Quality Assurance Department supervises the implementation of this procedure.', term: { zh: '质量保证部', en: 'Quality Assurance Department' } }] });
  if (prompt.includes('辅助分析')) return JSON.stringify({ text: '颗粒水分偏高最可能，强度见排序，另有 99.9 这个数是编的。' });
  if (prompt.includes('整理成会议纪要')) return JSON.stringify({ summary: '讨论纯化水', items: [{ topic: '电导率', discussion: 'd', conclusion: '加强监测', quote: '回水电导率超标两次' }], actions: [{ task: '修订SOP', owner: '设备部', due: '月底', quote: '修订SOP' }] });
  if (prompt.includes('抽取「确认项目')) return JSON.stringify({ items: [{ project: '纯化水系统', stage: 'PQ', test: '回水电导率', criterion: '不大于2.0μS/cm', quote: '回水电导率应不大于2.0μS/cm' }] });
  return '{}';
}

test('端到端：示例数据 → 知识库问答 → 智能体起草 → 审批 → 升版 → 导出；审计链完整', async () => {
  const mod = req('./index.cjs');
  const saved = [];
  mod.__setLlmForTests(async (p) => fakeLlm(p));
  mod.__setSaveForTests((name, buf) => {
    saved.push({ name, buf });
    return { path: `/tmp/${name}` };
  });
  const hostCalls = [];
  mod.__setHostApiForTests({
    mask: async (text) => ({ sessionId: 's1', text: text.replace(/张某/g, '[NAME_1]'), stats: { name: 1 } }),
    restore: async (sid, text) => text.replace(/\[NAME_1\]/g, '张某'),
    mirrorAudit: (e) => hostCalls.push(['audit', e.action]),
    reviewSubmit: async (x) => (hostCalls.push(['submit', x.recordId]), { id: 'item-1', status: 'pending' }),
    reviewDecide: async (x) => (hostCalls.push(['decide', x.itemId, x.approve]), { id: x.itemId, status: x.approve ? 'approved' : 'rejected' }),
    ocrPdf: async () => [],
    info: () => ({ qiye: true }),
    appKnowledgeDocs: () => ({ available: true, documents: [{ id: 'k1', name: 'SOP-QA-001.txt', path: demo('SOP-QA-001 纯化水系统日常运行操作规程（示例）.txt') }] }),
    multiAgentReview: async () => ({ runId: 'wf-1', vars: { final: { output: '## 必须修改\n- 示例' } } }),
    listSkills: async () => ({ skills: [] }),
    publishSkill: async (x) => (hostCalls.push(['skill', x.name]), { ok: true }),
    transcribe: async () => '回水电导率超标两次，需要修订SOP。',
    complianceStatus: async () => ({ available: true }),
  });
  const { call, ctx } = fakeCtx();
  mod.activate(ctx);

  // 设置操作人与签署口令
  await call('settings.save', { operator: { name: '质量员甲', dept: 'QA' }, company: '示例制药（虚构）', pin: '2468' });
  const meta = await call('meta');
  // 演示与示例入口默认关闭（交付客户），可在平台与设置打开
  assert.equal(meta.settings.showDemo, false);
  await call('settings.save', { showDemo: true });
  assert.equal((await call('meta')).settings.showDemo, true);
  await call('settings.save', { showDemo: false });
  assert.equal(meta.urs.length, 34);
  assert.equal(meta.settings.hasPin, true);
  assert.equal(meta.settings.pinHash, undefined);

  // 示例数据
  const demoRes = await call('demo.load');
  assert.equal(demoRes.regs.length, 1);
  assert.ok(demoRes.kb.length >= 5);
  const kb = await call('kb.list');
  const sop = kb.find((d) => d.number === 'SOP-QA-001');
  assert.ok(sop && sop.version === '3');
  const again = await call('demo.load');
  assert.ok(again.kb.every((x) => x.duplicate), '重复导入跳过');
  const fromApp = await call('kb.importFromApp', { ids: ['k1'] });
  assert.equal(fromApp[0].duplicate, true);

  // 溯源问答
  const qa = await call('kb.ask', { q: '纯化水回水电导率要求是多少' });
  assert.equal(qa.found, true);
  assert.ok(qa.answer[0].cites[0].docId);
  assert.equal(qa.masked, true, '经 App 脱敏服务');

  // 文件信息核对
  const chk = await call('kb.checkList', { list: { name: '文件清单.csv', base64: b64(demo('文件清单（示例）.csv')) } });
  assert.ok(chk.content.list.bad >= 1);

  // 智能体起草（SOP）
  const agents = await call('agents.list');
  assert.ok(agents.length >= 16);
  const rec = await call('doc.generate', { agentId: 'sop', form: { subject: '纯化水系统清洁消毒规程', points: '每月消毒一次' }, kbDocIds: [sop.id], header: { number: 'SOP-EQ-015', title: '纯化水系统清洁消毒规程' } });
  assert.equal(rec.status, 'draft');
  assert.equal(rec.kind, 'doc');
  assert.ok(rec.content.stats.cites > 0);
  assert.ok(rec.content.stats.unverified > 0, '不存在的资料编号记为未核实');
  assert.ok(rec.trace.promptSha256 && rec.trace.templateVersion === 1);
  assert.ok(rec.trace.masked);

  // 幻觉管控（严格模式）：未核实出处 / 【待确认】须人修改或逐条确认才能提交
  assert.ok(rec.pending > 0);
  assert.ok(rec.trace.steps.length === 3 && rec.trace.steps.every((x) => x.ok), '分步留痕');
  await assert.rejects(call('record.submit', { id: rec.id }), /人工确认/);
  await call('doc.editParagraph', { id: rec.id, key: 'purpose', index: 0, text: '规范纯化水系统清洁消毒。' });
  await assert.rejects(call('doc.confirmItem', { id: rec.id, key: 'scope', index: 0 }), /核对意见/);
  let cur = await call('record.get', { id: rec.id });
  for (const s of cur.content.sections) for (let i = 0; i < (s.kind === 'table' ? s.rows : s.paragraphs).length; i++) cur = await call('doc.confirmItem', { id: rec.id, key: s.key, index: i, note: '已与原件核对' });
  assert.equal(cur.pending, 0);
  const acc = await call('doc.acceptance', { id: rec.id });
  assert.ok(acc.items.some((x) => x.name === '出处核实率' && !x.ok), '未核实出处在验收清单中如实显示');
  const cons = await call('doc.consistency', { id: rec.id, n: 2 });
  assert.equal(cons.content.consistency.runs, 2);
  assert.ok(cons.content.consistency.score > 0.5);
  await assert.rejects(call('record.approve', { id: rec.id, sig: { name: '质量员甲', pin: '2468' } }), /待审核/);
  await call('record.submit', { id: rec.id });
  await assert.rejects(call('doc.editParagraph', { id: rec.id, key: 'purpose', index: 0, text: 'x' }), /审核中/);
  const ok = await call('record.approve', { id: rec.id, sig: { name: '质量员甲', pin: '2468', reason: '同意发布' } });
  assert.equal(ok.status, 'approved');
  assert.equal(ok.hostReview.status, 'approved');
  assert.ok(hostCalls.some((c) => c[0] === 'submit') && hostCalls.some((c) => c[0] === 'decide' && c[2] === true));
  await call('record.export', { id: rec.id });
  const word = saved.pop();
  assert.match(word.name, /已批准\.docx$/);
  assert.doesNotMatch(readZip(word.buf).get('word/footer1.xml').toString(), /草稿/);
  // 批准后仍标明 AI 仅用于起草（界面与导出一致）
  assert.equal(ok.ai, true);
  assert.match(readZip(word.buf).get('word/footer1.xml').toString(), /AI 仅用于起草/);
  assert.ok((await call('records.list', {})).some((x) => x.id === rec.id && x.ai === true));

  // 升版：以上一版为基线重新生成，给出变更对照
  const v2 = await call('record.revise', { id: rec.id, reason: '周期回顾' });
  assert.equal(v2.ai, true, '升版自 AI 起草的记录仍标 AI');
  const v2g = await call('doc.generate', { intoId: v2.id });
  assert.ok(Array.isArray(v2g.content.changes));
  assert.equal(v2g.version, 2);

  // 策略：锁定后改策略须管理员口令；警示模式不拦提交
  await call('policy.lock', { adminPin: 'admin-123' });
  await assert.rejects(call('settings.save', { citeMode: 'warn' }), /管理员口令/);
  await call('settings.save', { citeMode: 'warn', adminPin: 'admin-123' });
  assert.equal((await call('meta')).settings.citeMode, 'warn');

  // 风险评估：RPN 程序算
  const risk = await call('doc.generate', { agentId: 'change-risk', form: { change: '新增淀粉供应商B' }, kbDocIds: [sop.id] });
  const rs = risk.content.sections.find((s) => s.key === 'risk');
  assert.deepEqual(rs.rows[0].cells.slice(-2), ['24', '中']);
  await call('doc.editRow', { id: risk.id, key: 'risk', index: 0, cells: ['质量标准', 'x', '5', '3', '4', 'y', '', ''] });
  const rr = await call('record.get', { id: risk.id });
  assert.deepEqual(rr.content.sections.find((s) => s.key === 'risk').rows[0].cells.slice(-2), ['60', '高']);

  // 质量标准：检验记录表由程序生成
  const spec = await call('doc.generate', { agentId: 'spec', form: { product: '维生素C片' }, kbDocIds: [sop.id] });
  assert.equal(spec.content.extra.recordTable[0][0], '检验项目');

  // 文件优化升版：不存在的段号丢弃，修订痕迹导出
  const up = await call('doc.generate', { agentId: 'doc-upgrade', form: { baseDoc: sop.id, points: '按新法规修订' } });
  assert.equal(up.content.edits.length, 1);
  assert.equal(up.trace.droppedEdits, 1);
  assert.equal(up.content.metrics.untouchedIdentical, true);
  assert.equal(up.content.metrics.changedParas, 1);
  assert.ok(up.content.metrics.ratio > 0 && up.content.metrics.ratio < 10);
  await call('record.export', { id: up.id, format: 'revised' });
  assert.match(readZip(saved.pop().buf).get('word/document.xml').toString(), /w:del /);

  // 差距分析
  const regs = await call('regs.list');
  const gap = await call('gap.run', { docId: sop.id, regIds: [regs[0].id] });
  assert.equal(gap.content.gaps.length, 1);
  assert.equal(gap.trace.droppedGaps, 1);
  await assert.rejects(call('record.submit', { id: gap.id }), /人工确认/);
  await call('gap.decide', { id: gap.id, gid: 'g1', decision: 'accepted' });
  await call('record.submit', { id: gap.id });

  // 可接受标准：从知识库抽取（依据程序核对）
  const ce = await call('criteria.extract', { docId: sop.id });
  assert.equal(ce.added, 1);
  const crit = await call('criteria.list');
  assert.equal(crit[0].basisOk, true);

  // 包材校稿
  const pf = await call('proof.run', { approved: { file: { name: 'a.txt', base64: b64(demo('说明书-批准稿（示例）.txt')) } }, sample: { file: { name: 'b.txt', base64: b64(demo('说明书-印刷样稿（示例，含差错）.txt')) } } });
  assert.ok(pf.pending > 3);
  await assert.rejects(call('proof.decide', { id: pf.id, did: 'd1', decision: 'acceptable' }), /理由/);

  // 参数联动
  const kb2 = await call('kb.list');
  const mpi = kb2.find((d) => d.number === 'MPI-PD-021');
  const bpr = kb2.find((d) => d.number === 'BPR-PD-021');
  const pr = await call('param.run', { docIds: [mpi.id, bpr.id], product: '维生素C片' });
  const g = pr.content.groups.find((x) => x.name === '干燥温度');
  assert.equal(g.consistent, false);
  await call('param.setBaseline', { id: pr.id, gid: g.id, value: '60～65', note: '以注册工艺为准' });
  await call('record.export', { id: pr.id, format: `revised:${mpi.id}` });
  assert.match(readZip(saved.pop().buf).get('word/document.xml').toString(), /60～65/);

  // 异常审核：AI 提示原文须找得到；逐条确认后才能提交
  const an = await call('anomaly.run', { docId: bpr.id });
  assert.ok(an.content.findings.some((f) => f.source === 'ai' && f.desc === '物料平衡超限'));
  assert.ok(!an.content.findings.some((f) => f.desc === '编的'));
  for (const f of an.content.findings) await call('anomaly.decide', { id: an.id, fid: f.id, decision: 'confirmed', note: '已核实' });
  assert.equal((await call('record.submit', { id: an.id })).status, 'review');

  // 库房验证统计
  const pv = await call('stats.preview', { file: { name: '温度.csv', base64: b64(demo('阴凉库温度分布数据（示例）.csv')) } });
  const st = await call('stats.mapping', { ref: pv.ref, options: { lower: 8, upper: 20 } });
  assert.equal(st.content.result.overall.probes, 15);
  await call('record.export', { id: st.id, format: 'csv' });
  assert.match(saved.pop().name, /\.csv$/);

  // 异常因素：辅助分析里编造的数字被标出
  const fa = await call('factor.run', { files: [{ name: '批次.csv', base64: b64(demo('批次数据（示例）.csv')) }], target: { col: '溶出度', rule: 'lt', value: 90 } });
  assert.ok(fa.trace.numberIssues.includes('99.9'));

  // 翻译与术语
  const imp = await call('terms.importBilingual', { file: { name: '双语.txt', base64: b64(demo('双语文件（示例）.txt')) } });
  assert.equal(imp.pairs, 7);
  const tr = await call('translate.run', { text: '质量保证部负责监督。\n适用于固体制剂车间纯化水系统。' });
  assert.equal(tr.content.pairs[0].issues.length, 1, '未按术语库翻译「质量保证部」');
  assert.equal(tr.content.pairs[1].from, 'tm', '翻译记忆复用');
  const tc = await call('translate.check', { file: { name: '双语.txt', base64: b64(demo('双语文件（示例）.txt')) } });
  await call('translate.decide', { id: tc.id, rid: tc.content.review[0].id, accept: true, toTerm: true });
  const terms = await call('terms.list', { q: '质量保证部' });
  assert.equal(terms[0].source.startsWith('译文复核'), true);
  await call('record.export', { id: tc.id, format: 'bilingual' });
  assert.match(readZip(saved.pop().buf).get('word/document.xml').toString(), /0070C0/);

  // 会议纪要
  const tx = await call('minutes.transcribe', { file: { name: 'a.mp3', base64: Buffer.from('fake').toString('base64') } });
  const mn = await call('minutes.generate', { title: '纯化水周会', transcript: tx.text });
  assert.equal(mn.content.items[0].verified, true);

  // 多智能体复核、发布为 App 技能
  const sop2 = await call('doc.generate', { agentId: 'smp', form: { subject: '偏差管理规程', points: '要求' } });
  const mr = await call('doc.multiReview', { id: sop2.id });
  assert.match(mr.content.aiReview.text, /必须修改/);
  const sk = await call('agents.publishSkill', { id: 'deviation' });
  assert.equal(sk.skill, 'gxp-deviation');

  // 自建智能体与模板版本
  const ca = await call('agents.saveCustom', { agent: { name: '清洁验证方案', inputs: [{ label: '设备', type: 'text', required: true }], sections: [{ title: '1 目的' }, { title: '2 取样点', kind: 'table', columns: '位置,方法' }] } });
  assert.equal(ca.custom, true);
  const tv = await call('template.save', { agentId: 'sop', sections: (await call('agents.get', { id: 'sop' })).sections, rules: ['x'], note: '按公司 2026 版模板' });
  assert.equal(tv.templateVersion, 2);

  // 审计：完整、同步到 App
  const v = await call('audit.verify');
  assert.equal(v.ok, true);
  assert.ok(v.count > 40);
  assert.ok(hostCalls.filter((c) => c[0] === 'audit').length > 40);
  const hist = await call('record.history', { id: rec.id });
  assert.deepEqual(new Set(hist.map((e) => e.action)).has('record.approve'), true);
  const dash = await call('dashboard');
  assert.ok(dash.counts.kb >= 5 && dash.audit.ok);

  mod.__setLlmForTests(null);
  mod.__setSaveForTests(null);
  mod.__setHostApiForTests(null);
});


test('端到端 2：客户关注点（冲突裁定、内部标准工作流、模板保真、口述格式、系统对接、部门可见、趋势、试用）', async () => {
  const mod = req('./index.cjs');
  const saved = [];
  mod.__setLlmForTests(async (p) => fakeLlm(p));
  mod.__setSaveForTests((name, buf) => (saved.push({ name, buf }), { path: `/tmp/${name}` }));
  mod.__setHostApiForTests({ mask: async () => null, restore: async (s, t) => t, mirrorAudit: () => {}, reviewSubmit: async () => null, reviewDecide: async () => null, info: () => ({}), appKnowledgeDocs: () => ({ available: false, documents: [] }) });
  const { call, ctx, dataRoot } = fakeCtx();
  mod.activate(ctx);
  await call('settings.save', { operator: { name: '管理员乙', dept: 'QA', role: 'admin' }, departments: ['QA', '生产部'] });
  await call('demo.load');
  const kb = await call('kb.list');
  const sop = kb.find((d) => d.number === 'SOP-QA-001');
  const bpr = kb.find((d) => d.number === 'BPR-PD-021');
  const mpi = kb.find((d) => d.number === 'MPI-PD-021');

  // 5. 知识库冲突：列出各方，人工裁定后入库，再问时带上裁定
  const qa = await call('kb.ask', { q: '电导率 干燥温度 规定', docIds: [sop.id, mpi.id] });
  assert.equal(qa.conflicts.length, 1);
  await assert.rejects(call('kb.rule', { qaId: qa.id, index: 0, side: 0 }), /理由/);
  const ruled = await call('kb.rule', { qaId: qa.id, index: 0, side: 0, reason: '以现行版本为准，另一份走变更修订' });
  assert.ok(ruled.conflicts[0].ruling);
  assert.equal((await call('kb.rulings')).length, 1);

  // 1. 按内部现行标准审核的一键工作流
  const flow = await call('flow.reviewDoc', { docId: bpr.id, stdDocIds: [mpi.id] });
  assert.equal(flow.steps.length, 3);
  assert.ok(flow.steps.every((x) => x.ok), JSON.stringify(flow.steps));
  const gapRec = await call('record.get', { id: flow.steps[1].recordId });
  assert.match(gapRec.title, /内部标准条款审核/);
  assert.ok(gapRec.content.regsUsed[0].internal);

  // 2. 套用公司模板：页眉 LOGO / 样式 / 占位符保留与替换
  const tf = await call('template.fromDocx', { file: { name: 'tpl.docx', base64: b64(demo('公司SOP模板（示例，含占位符）.docx')) } });
  assert.ok(tf.placeholders.includes('文件编号'));
  const ag = await call('agents.get', { id: 'sop' });
  await call('template.save', { agentId: 'sop', sections: ag.sections, rules: ag.rules, note: '启用公司模板', docx: tf.ref });
  const doc = await call('doc.generate', { agentId: 'sop', form: { subject: '测试规程', points: 'x' }, kbDocIds: [sop.id], header: { number: 'SOP-QA-099', title: '测试规程' } });
  const fm = await call('doc.format', { id: doc.id, instruction: '正文小四，1.5 倍行距' });
  assert.deepEqual(fm.content.format, { bodySize: 12, lineSpacing: 1.5, firstLineIndentChars: 4 }, '白名单与范围校验');
  await call('record.export', { id: doc.id });
  const z = readZip(saved.pop().buf);
  assert.match(z.get('word/header1.xml').toString(), /SOP-QA-099/);
  assert.match(z.get('word/header1.xml').toString(), /LOGO/);
  assert.doesNotMatch(z.get('word/document.xml').toString(), /\{\{正文\}\}/);
  assert.match(z.get('word/document.xml').toString(), /w:line="360"/);

  // 8/11. 系统对接：LIMS 目录拉数据集、DMS / TMS 推送
  const lims = mkdtempSync(join(tmpdir(), 'gxp-lims-'));
  writeFileSync(join(lims, 'LIMS-检验结果.csv'), readFileSync(demo('批次数据（示例）.csv')));
  const out = mkdtempSync(join(tmpdir(), 'gxp-dms-'));
  const c1 = await call('connectors.save', { item: { name: 'LIMS 导出', system: 'LIMS', direction: 'pull', mode: 'dir', target: 'data', dir: lims } });
  const c2 = await call('connectors.save', { item: { name: 'DMS 回写', system: 'DMS', direction: 'push', mode: 'dir', dir: out, pushKinds: ['document', 'training'], headers: { Authorization: 'Bearer secret-token' } } });
  assert.match(c2.headers.Authorization, /\*\*\*/, '凭据掩码');
  assert.equal((await call('connectors.pull', { id: c1.id })).added, 1);
  const ds = await call('datasets.list');
  assert.equal(ds[0].system, 'LIMS');
  // 9. 趋势分析用拉来的数据集
  const tr = await call('trend.run', { datasetId: ds[0].id, specs: { 溶出度: { lsl: 85 } } });
  assert.ok(tr.content.result.metrics.find((m) => m.name === '溶出度').cpk != null);
  // PQR 用数据集，趋势自动并入数据汇总
  const pqr = await call('doc.generate', { agentId: 'pqr', form: { product: '维生素C片', period: '2026' }, tables: [{ datasetId: ds[0].id }] });
  assert.ok(pqr.inputs.some((x) => x.name.includes('LIMS')));
  // 批准后推送到 DMS 目录（文件 + 元数据）与培训任务
  await call('settings.save', { citeMode: 'warn' });
  await call('record.submit', { id: doc.id });
  const ap = await call('record.approve', { id: doc.id, sig: { name: '管理员乙' } });
  assert.ok(ap.pushes && ap.pushes[0].ok, JSON.stringify(ap.pushes));
  const { readdirSync } = req('node:fs');
  const files = readdirSync(out);
  assert.ok(files.some((f) => f.endsWith('.docx')) && files.some((f) => f.endsWith('.docx.json')) && files.includes('GxP-培训任务.csv'), files.join(','));

  // 8. 部门可见范围
  await call('kb.update', { id: bpr.id, meta: { depts: ['生产部'] } });
  await call('settings.save', { operator: { name: '质检员丙', dept: 'QC', role: 'user' } });
  assert.ok(!(await call('kb.list')).some((d) => d.id === bpr.id), 'QC 看不到生产部文件');
  await assert.rejects(call('kb.get', { id: bpr.id }), /无权/);
  assert.equal((await call('records.list')).length, 0, '看不到 QA 部门的记录');
  await assert.rejects(call('kb.update', { id: sop.id, meta: { depts: ['QC'] } }), /管理员/);

  // 13. 试用：指标自动统计、目标比对、反馈汇总
  await call('trial.savePlan', { plan: { name: '一期试用', depts: 'QA、QC、生产部', criteria: [{ metric: 'docs', target: '≥ 2' }, { metric: 'citeRate', target: '≥ 99' }] } });
  await call('trial.feedback', { item: { dept: 'QC', module: '审核校对', urs: 'URS-F-10', issue: '扫描件识别慢', severity: '中' } });
  const trial = await call('trial.get');
  await call('settings.save', { operator: { name: '管理员乙', dept: 'QA', role: 'admin' } });
  const trial2 = await call('trial.get');
  assert.equal(trial2.criteria[0].pass, true);
  assert.equal(typeof trial2.criteria[1].pass, 'boolean');
  assert.equal(trial.byDept.QC.total, 1);
  assert.ok(['达标', '未达标'].includes(trial2.verdict));
  assert.ok((await call('audit.verify')).ok);
  void dataRoot;
  mod.__setLlmForTests(null);
  mod.__setSaveForTests(null);
  mod.__setHostApiForTests(null);
});


test('端到端 3：质量会议闭环（指认、发言确认、纪要、终审签署、行动项接收 / 异议裁决 / 有效性确认、归档）', async () => {
  const mod = req('./index.cjs');
  mod.__setLlmForTests(async (p) => fakeLlm(p));
  mod.__setSaveForTests((name) => ({ path: `/tmp/${name}` }));
  mod.__setHostApiForTests({ mask: async () => null, restore: async (s, t) => t, mirrorAudit: () => {}, reviewSubmit: async () => null, reviewDecide: async () => null, info: () => ({}) });
  const { call, ctx } = fakeCtx();
  mod.activate(ctx);
  await call('settings.save', { operator: { name: '王主任', dept: 'QA', role: 'user' }, pin: '1357' });
  const m0 = await call('meeting.create', { title: 'DEV-2026-018 偏差调查会', type: '偏差调查会', attendees: '李工/生产部\n赵质检/QC', linkedNo: 'DEV-2026-018' });
  assert.equal(m0.attendees.length, 3, '主持人自动加入参会人');
  // 一段无发言人标记 → 需要指认
  const text = readFileSync(demo('偏差调查会-会议记录（示例）.txt'), 'utf8') + '\n发言人3：会上补充一句，注意物料平衡。';
  let m = await call('meeting.setTranscript', { id: m0.id, text });
  assert.equal(m.status, 'pending_assign');
  const un = m.segments.filter((s) => !s.speaker).map((s) => s.id);
  await assert.rejects(call('meeting.assign', { id: m.id, segIds: un, speaker: '路人' }), /参会人/);
  m = await call('meeting.assign', { id: m.id, segIds: un, speaker: '王主任' });
  assert.equal(m.status, 'pending_confirm');
  await assert.rejects(call('meeting.generate', { id: m.id }), /不能生成纪要/);
  // 本人确认（可修改）、代为确认须理由
  m = await call('meeting.confirm', { id: m.id, speaker: '王主任', edits: [{ segId: un[0], text: '会上补充：注意物料平衡。' }] });
  await assert.rejects(call('meeting.confirm', { id: m.id, speaker: '李工' }), /理由/);
  await call('meeting.confirm', { id: m.id, speaker: '李工', note: '本人已口头确认' });
  m = await call('meeting.confirm', { id: m.id, speaker: '赵质检', note: '本人已口头确认' });
  assert.equal(m.status, 'pending_minutes');
  m = await call('meeting.generate', { id: m.id });
  assert.equal(m.status, 'pending_review');
  assert.equal(m.minutes.items[0].segId != null, true);
  assert.equal(m.minutes.items[1].segId, null, '编造的原文找不到');
  assert.equal(m.minutes.actions[2].owner, '', '非参会人不能当负责人');
  await assert.rejects(call('meeting.finalize', { id: m.id, sig: { name: '王主任', pin: '1357' } }), /负责人或期限/);
  m = await call('meeting.editMinutes', { id: m.id, action: { id: m.minutes.actions[2].id, remove: true } });
  await assert.rejects(call('meeting.finalize', { id: m.id, sig: { name: '王主任', pin: '0000' } }), /口令/);
  m = await call('meeting.finalize', { id: m.id, sig: { name: '王主任', pin: '1357' } });
  assert.equal(m.status, 'finalized');
  assert.equal(m.tasks.length, 2);
  const rec = await call('record.get', { id: m.minutesRecordId });
  assert.equal(rec.status, 'approved');
  // 行动项：接收、异议裁决、完成、有效性确认
  const [t1, t2] = m.tasks;
  await call('meeting.task', { id: m.id, taskId: t1.id, op: 'accept' });
  await call('meeting.task', { id: m.id, taskId: t1.id, op: 'progress', pct: 50, note: '草稿已完成' });
  await call('meeting.task', { id: m.id, taskId: t2.id, op: 'object', target: '期限', note: '复测设备校验中，需延期' });
  await assert.rejects(call('meeting.archive', { id: m.id }), /未关闭/);
  await call('meeting.task', { id: m.id, taskId: t2.id, op: 'rule', decision: '调整', due: '2026-12-12', note: '同意延期两天' });
  await call('meeting.task', { id: m.id, taskId: t2.id, op: 'accept' });
  await call('meeting.task', { id: m.id, taskId: t2.id, op: 'complete', note: '复测 3.1%，报告 QC-2026-301' });
  m = await call('meeting.task', { id: m.id, taskId: t1.id, op: 'complete', note: 'MPI-PD-021 已修订为第 05 版' });
  assert.equal(m.tasks.find((t) => t.id === t1.id).status, '待有效性确认', '纠正措施须确认有效性');
  assert.equal(m.tasks.find((t) => t.id === t2.id).status, '已完成');
  const todos = await call('meeting.todos');
  assert.ok(todos.some((x) => x.type === '有效性确认'));
  m = await call('meeting.task', { id: m.id, taskId: t1.id, op: 'verify', result: '有效', note: '后续 3 批水分均合格' });
  m = await call('meeting.archive', { id: m.id });
  assert.equal(m.status, 'closed');
  const fu = await call('meeting.tasks');
  assert.equal(fu.counts.done, 2);
  await call('meeting.export', { id: m.id });
  assert.ok((await call('audit.verify')).ok);
  mod.__setLlmForTests(null);
  mod.__setSaveForTests(null);
  mod.__setHostApiForTests(null);
});

test('系统对接：网页系统（密码加密、只在本域名自动登录、抓取页面入知识库 / 数据集）', async () => {
  const mod = req('./index.cjs');
  const secure = { isEncryptionAvailable: () => true, encryptString: (s) => Buffer.from(`enc:${s}`), decryptString: (b) => b.toString().replace(/^enc:/, '') };
  let currentUrl = 'https://qms.example.local/login';
  const scripts = [];
  const tabs = {
    create: async ({ url, contextId }) => ({ id: `tab-${contextId}`, url }),
    setAutomationPaused() {},
    setVisible() {},
    currentUrlOf: () => currentUrl,
    tabIdForAgentContext: (ctxId) => `tab-${ctxId}`,
    evalInTab: async (id, expr) => {
      scripts.push(expr);
      if (expr.includes("return 'filled'")) return expr.includes('"qms.example.local"') ? 'filled' : 'off-site';
      return { url: currentUrl, host: new URL(currentUrl).hostname, title: '偏差台账', text: '偏差台账\nDEV-2026-018 颗粒水分超标 进行中', table: [['编号', '标题', '状态'], ['DEV-2026-018', '颗粒水分超标', '进行中'], ['DEV-2026-019', '物料平衡超限', '待调查']], tableCount: 1 };
    },
  };
  mod.__setBrowserForTests(tabs, secure);
  mod.__setHostApiForTests({ mask: async () => null, restore: async (s, t) => t, mirrorAudit: () => {}, info: () => ({}) });
  const { call, ctx, dataRoot } = fakeCtx();
  mod.activate(ctx);
  await call('settings.save', { operator: { name: '甲', dept: 'QA' } });
  const c = await call('connectors.save', { item: { name: 'QMS 网页', system: 'QMS', mode: 'web', url: 'https://qms.example.local/login', username: 'qa01', password: 'S3cret!' } });
  assert.equal(c.direction, 'web');
  assert.equal(c.hasPassword, true);
  assert.equal(c.passwordCipher, undefined, '密文不回传界面');
  assert.ok(!JSON.stringify(await call('connectors.list')).includes('S3cret'), '列表里没有明文');
  assert.ok(!readFileSync(join(dataRoot, 'gxp-agent/connectors.json'), 'utf8').includes('S3cret'), '明文不落盘');
  // 留空密码 = 沿用
  await call('connectors.save', { item: { id: c.id, name: 'QMS 网页', system: 'QMS', mode: 'web', url: 'https://qms.example.local/login', username: 'qa01', password: '' } });
  const r = await call('connectors.openWeb', { id: c.id, fast: true });
  assert.equal(r.filled, true);
  assert.ok(scripts.some((x) => x.includes('S3cret!') && x.includes('"qms.example.local"')));
  // 页面跳到别的域名：不填
  currentUrl = 'https://evil.example.com/login';
  scripts.length = 0;
  const r2 = await call('connectors.openWeb', { id: c.id, fast: true });
  assert.equal(r2.filled, false);
  assert.ok(!scripts.some((x) => x.includes('S3cret!')), '别的域名上不执行填密码脚本');
  await assert.rejects(call('connectors.webCapture', { id: c.id, as: 'kb' }), /域名/);
  currentUrl = 'https://qms.example.local/deviations';
  const kb = await call('connectors.webCapture', { id: c.id, as: 'kb' });
  assert.equal(kb.as, 'kb');
  assert.ok((await call('kb.list')).some((d) => d.source === 'QMS 网页'));
  const ds = await call('connectors.webCapture', { id: c.id, as: 'data' });
  assert.equal(ds.rows, 2);
  assert.ok((await call('audit.list', { action: 'connector' })).every((e) => !JSON.stringify(e).includes('S3cret')), '审计里没有密码');
  mod.__setBrowserForTests(null, null);
  mod.__setHostApiForTests(null);
});

test('翻译：段内换行逐行译、漏译补译、不完整标出；双语 Word 每段都在，页眉标题不用长段落', async () => {
  const mod = req('./index.cjs');
  const saved = [];
  const prompts = [];
  // 假模型：只认「#编号｜」开头的行（真模型对段内换行后的内容常常漏译）；多段一批时故意漏掉第 2 条
  mod.__setLlmForTests(async (p) => {
    prompts.push(p);
    if (!p.includes('专业译员')) return '{}';
    const items = [...p.matchAll(/^#(\d+)｜(.+)$/gm)].map((m) => ({ i: Number(m[1]), en: `EN${m[1]} ${'w'.repeat([...m[2]].length * 2)}` }));
    return JSON.stringify({ items: items.length > 1 ? items.filter((_, k) => k !== 1) : items });
  });
  mod.__setSaveForTests((name, buf) => (saved.push({ name, buf }), { path: `/tmp/${name}` }));
  mod.__setHostApiForTests({ info: () => ({}), mirrorAudit: () => {}, ocrPdf: async () => [] });
  const { call, ctx } = fakeCtx();
  mod.activate(ctx);
  await call('settings.save', { operator: { name: '质量员甲', dept: 'QA' } });

  const long = '1.在AI办公上，这个当下没有技术壁垒\n专业回答：我们理解这个看法。市面上很多产品功能看着相似，但产品能力落地能力不同。\n简易回答：单点技术没有壁垒，落地和持续稳定的工程能力，才是壁垒。';
  const src = buildControlledDocx({ draft: false, blocks: [{ text: long }, { text: '别人可以抄功能，但抄不走我们在行业里沉淀的场景经验和踩坑积累。' }, { text: '能快速做出Demo不难\n难的是长期稳定、低成本、规模化交付' }] });
  const tr = await call('translate.run', { file: { name: '销售问题知识库.docx', base64: src.toString('base64') } });
  const zhs = tr.content.pairs.map((x) => x.zh);
  assert.ok(zhs.includes('专业回答：我们理解这个看法。市面上很多产品功能看着相似，但产品能力落地能力不同。'), '段内换行拆成独立的行');
  assert.ok(zhs.every((z) => !z.includes('\n')));
  assert.ok(tr.content.pairs.every((x) => x.en && x.from === 'model'), `每行都有译文（漏译的单独补译）：${JSON.stringify(tr.content.pairs.map((x) => x.from))}`);
  assert.match(prompts.find((p) => p.includes('专业译员')), /完整译出全部内容/);

  // 不完整的译文被标出
  assert.equal(req('./terms.cjs').completenessIssues('市面上很多产品功能看着相似，但产品能力落地能力不同。', 'Many products.')[0].type, 'incomplete');
  assert.equal(req('./terms.cjs').translateBatches(Array.from({ length: 10 }, () => ({ zh: '字'.repeat(500) }))).length, 4, '按字数分批');

  // 双语 Word：每一行中英都在；页眉标题 = 文件名，不是第一段长文
  await call('record.export', { id: tr.id, format: 'bilingual' });
  const out = saved.pop();
  const xml = readZip(out.buf).get('word/document.xml').toString();
  const hdr = readZip(out.buf).get('word/header1.xml').toString();
  const plain = docxParagraphs(out.buf).join('\n');
  for (const p of tr.content.pairs) {
    assert.ok(plain.includes(p.zh), `导出缺中文：${p.zh}`);
    assert.ok(plain.includes(p.en.slice(0, 20)), `导出缺英文：${p.i}`);
  }
  assert.match(hdr, /销售问题知识库/);
  assert.doesNotMatch(hdr, /技术壁垒/);
  assert.match(xml, /0070C0/);

  // 没有译文的段也导出（标「译文缺失」），不会从文件里消失
  const T = req('./terms.cjs');
  const blocks = T.bilingualBlocks([{ zh: '很长的第一段'.repeat(10), en: '' }, { zh: '第二段', en: 'Para 2' }], '某文件');
  assert.equal(blocks[0].style, 'title');
  assert.equal(blocks[0].text, '某文件');
  assert.equal(blocks[1].bi.en, '【译文缺失，待人工补充】');
  assert.equal(blocks.length, 3);
});

test('质量会议：还没生成纪要就导出 → 先按每个人的发言整理纪要，文件有逐人要点、议题结论、行动项与会议记录', async () => {
  const mod = req('./index.cjs');
  const saved = [];
  mod.__setLlmForTests(async (p) => fakeLlm(p));
  mod.__setSaveForTests((name, buf) => (saved.push({ name, buf }), { path: `/tmp/${name}` }));
  mod.__setHostApiForTests({ mask: async () => null, restore: async (s, t) => t, mirrorAudit: () => {}, reviewSubmit: async () => null, reviewDecide: async () => null, info: () => ({}) });
  const { call, ctx } = fakeCtx();
  mod.activate(ctx);
  await call('settings.save', { operator: { name: '王主任', dept: 'QA', role: 'user' } });
  const m0 = await call('meeting.create', { title: '偏差调查会', type: '偏差调查会', attendees: '李工/生产部\n赵质检/QC' });
  await assert.rejects(call('meeting.export', { id: m0.id }), /还没有会议记录/);
  const text = readFileSync(demo('偏差调查会-会议记录（示例）.txt'), 'utf8');
  let m = await call('meeting.setTranscript', { id: m0.id, text });
  assert.equal(m.status, 'pending_confirm');

  // 发言未全部确认：导出 AI 草稿，不改会议状态、不保存纪要
  let x = await call('meeting.export', { id: m.id });
  assert.equal(x.generated, 'draft');
  let doc = docxParagraphs(saved.pop().buf).join('\n');
  assert.match(doc, /发言尚未全部确认/);
  assert.match(doc, /各发言人发言要点/);
  m = await call('meeting.get', { id: m.id });
  assert.equal(m.minutes, null);
  assert.equal(m.status, 'pending_confirm');

  for (const sp of m.speakers) await call('meeting.confirm', { id: m.id, speaker: sp, ...(sp === '王主任' ? {} : { note: '本人已口头确认' }) });
  m = await call('meeting.get', { id: m.id });
  assert.equal(m.status, 'pending_minutes');

  // 待生成纪要：导出时整理并保存（同「生成纪要」）
  x = await call('meeting.export', { id: m.id });
  assert.equal(x.generated, 'saved');
  assert.equal(x.meeting.status, 'pending_review');
  const out = saved.pop();
  assert.match(out.name, /会议纪要\.docx$/);
  doc = docxParagraphs(out.buf).join('\n');
  for (const s of ['一、会议概要', '偏差调查', '二、各发言人发言要点', '干燥温度 63℃ 在批记录范围内', '负责修订工艺规程', '三、议题、讨论与结论', '返工重新干燥', '四、行动项', '修订工艺规程', '附：会议记录']) assert.ok(doc.includes(s), `导出缺：${s}`);
  assert.doesNotMatch(doc, /不是发言人/, '非发言人的要点不收');
  m = await call('meeting.get', { id: m.id });
  const sp = Object.fromEntries(m.minutes.speakers.map((y) => [y.name, y]));
  assert.equal(sp['李工'].points.length, 2);
  assert.ok(sp['李工'].segIds.length > 0);
  assert.equal(sp['赵质检'].missing, true, '模型漏掉的发言人标出');

  // 已有纪要再导出：不再调模型
  const before = (await call('audit.list', { action: 'meeting.generate' })).length;
  await call('meeting.export', { id: m.id });
  assert.equal((await call('audit.list', { action: 'meeting.generate' })).length, before);
  mod.__setLlmForTests(null);
  mod.__setSaveForTests(null);
  mod.__setHostApiForTests(null);
});

test('译文核查：程序查出的术语问题进待采纳清单（模型一条建议都没给时也一样），人工改好才能采纳，改对了自动标已修正', async () => {
  const mod = req('./index.cjs');
  const prompts = [];
  mod.__setLlmForTests(async (p) => (prompts.push(p), JSON.stringify({ issues: [] })));
  mod.__setHostApiForTests({ info: () => ({}), mirrorAudit: () => {} });
  const { call, ctx } = fakeCtx();
  mod.activate(ctx);
  await call('settings.save', { operator: { name: '质量员甲', dept: 'QA' } });
  let rec = await call('translate.check', { file: { name: '双语.txt', base64: b64(demo('双语文件（示例）.txt')) } });
  const termPairs = rec.content.pairs.filter((x) => x.issues.some((y) => y.type === 'term'));
  assert.ok(termPairs.length >= 2, '示例里有「职责」「质量保证部」两处术语问题');
  const items = rec.content.review.filter((x) => x.source === 'term');
  assert.equal(items.length, termPairs.reduce((n, x) => n + x.issues.filter((y) => y.type === 'term').length, 0), '每处术语问题都有一条待采纳');
  assert.equal(rec.pending, rec.content.review.length);
  assert.match(prompts.at(-1), /程序已查出的术语问题/);
  assert.match(prompts.at(-1), /「职责」应译为/);

  const zz = items.find((x) => x.term.zh === '职责');
  await assert.rejects(call('translate.decide', { id: rec.id, rid: zz.id, accept: true }), /先在框里/);
  await assert.rejects(call('translate.decide', { id: rec.id, rid: zz.id, accept: true, text: '3 Responsibility' }), /仍没有用/);
  rec = await call('translate.decide', { id: rec.id, rid: zz.id, accept: true, text: `3 ${zz.term.en}` });
  assert.equal(rec.content.review.find((x) => x.id === zz.id).decision, 'accepted');
  assert.equal(rec.content.pairs.find((x) => x.i === zz.i).en, `3 ${zz.term.en}`);
  assert.equal(rec.pending, items.length - 1);

  // 在中英对照里直接改对 → 自动标「已修正」
  const qa = items.find((x) => x.term.zh === '质量保证部');
  rec = await call('translate.editPair', { id: rec.id, i: qa.i, en: `The ${qa.term.en} supervises the implementation of this procedure.` });
  assert.equal(rec.content.review.find((x) => x.id === qa.id).decision, 'fixed');
  assert.equal(rec.pending, items.length - 2);

  // 模型给了用上正确术语的整句：并到那条，不重复出术语条目
  const T = req('./terms.cjs');
  const merged = T.mergeTermReview([{ id: 'r1', i: 5, problem: '部门名称不规范', suggestion: 'The Quality Assurance Department supervises it.', term: null, decision: null }], [{ i: 5, zh: '质量保证部负责监督。', en: 'QA dept supervises.', issues: [{ type: 'term', zh: '质量保证部', expected: 'Quality Assurance Department', msg: '「质量保证部」应译为「Quality Assurance Department」' }] }]);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].term.zh, '质量保证部');

  // 翻译模式：术语问题同样进待采纳
  mod.__setLlmForTests(async (p) => JSON.stringify({ items: [...p.matchAll(/^#(\d+)｜(.+)$/gm)].map((m) => ({ i: Number(m[1]), en: 'QA dept is responsible for supervision of this.' })) }));
  const tr = await call('translate.run', { text: '质量保证部负责监督。' });
  assert.equal(tr.content.review.filter((x) => x.source === 'term').length, 1);
  assert.equal(tr.pending, 1);
  mod.__setLlmForTests(null);
  mod.__setHostApiForTests(null);
});

// ───────── 1.0.8 审查修复回归 ─────────

/** 最小 XML 良构检查：每个标签的属性值不含未转义的 < & "，文本里的 & 只能是实体 */
function assertWellFormedXml(xml, label) {
  const ENT = /&(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);/g;
  let i = 0;
  while (i < xml.length) {
    const lt = xml.indexOf('<', i);
    const text = xml.slice(i, lt < 0 ? xml.length : lt);
    assert.doesNotMatch(text.replace(ENT, ''), /[&>]/, `${label}：文本里有未转义字符 @${i}`);
    if (lt < 0) break;
    const m = /^<(?:\?xml[^?]*\?>|\/?[\w:]+(?:\s+[\w:]+="[^"<&]*(?:&(?:amp|lt|gt|quot|apos);[^"<&]*)*")*\s*\/?>)/.exec(xml.slice(lt, lt + 2000));
    assert.ok(m, `${label}：标签不良构 @${lt}：${xml.slice(lt, lt + 120)}`);
    i = lt + m[0].length;
  }
}

function gxpEnv(extraHost = {}) {
  const mod = req('./index.cjs');
  const saved = [];
  mod.__setLlmForTests(async (p) => fakeLlm(p));
  mod.__setSaveForTests((name, buf) => (saved.push({ name, buf }), { path: `/tmp/${name}` }));
  mod.__setHostApiForTests({ mask: async () => null, restore: async (s, t) => t, mirrorAudit: () => {}, reviewSubmit: async () => null, reviewDecide: async () => null, info: () => ({}), ocrPdf: async () => [], ...extraHost });
  const f = fakeCtx();
  mod.activate(f.ctx);
  const done = () => {
    mod.__setLlmForTests(null);
    mod.__setSaveForTests(null);
    mod.__setHostApiForTests(null);
  };
  return { ...f, mod, saved, done };
}
test('操作人默认取 TotalClaw 登录账号；平台里填了姓名以填的为准', async () => {
  const mod = req('./index.cjs');
  mod.__setAppUserForTests({ id: 'u-1', name: '张工', dept: 'QA' });
  const env = gxpEnv();
  try {
    const { call } = env;
    let op = (await call('meta')).settings.operator;
    assert.equal(op.name, '张工');
    assert.equal(op.dept, 'QA');
    assert.equal(op.source, 'app');
    const r = await cleanRecord(call);
    assert.equal(r.createdBy, '张工');
    assert.equal((await lastAudit(call, 'record.create')).user, '张工');
    await call('settings.save', { operator: { name: '李四', dept: 'QC' } });
    op = (await call('meta')).settings.operator;
    assert.equal(op.name, '李四');
    assert.equal(op.source, 'local');
  } finally {
    mod.__setAppUserForTests(undefined);
    env.done();
  }
});

const lastAudit = async (call, action) => (await call('audit.list', { action }))[0];
/** 差异为 0、可直接提交的一条受控记录 */
const cleanRecord = async (call) => {
  const r = await call('proof.run', { approved: { text: '本品为白色片。' }, sample: { text: '本品为白色片。' }, title: '测试' });
  assert.equal(r.pending, 0);
  return r;
};

test('1.0.8 #1 策略文件路径受管理员锁保护：不输管理员口令换不了路径，换了的进审计；IT 策略文件生效时本机不能改', async () => {
  const { call, dataRoot, done } = gxpEnv();
  await call('settings.save', { operator: { name: '质量员甲', dept: 'QA' } });
  // 普通用户把路径指向自己写的宽松策略：citeMode:warn / maskMode:off / requireDifferentApprover:false
  const lax = join(dataRoot, 'lax-policy.json');
  writeFileSync(lax, JSON.stringify({ citeMode: 'warn', maskMode: 'off', requireDifferentApprover: false, policyFile: '/somewhere/else.json' }));
  await call('settings.save', { requireDifferentApprover: true });
  await call('policy.lock', { adminPin: 'admin-777' });
  await assert.rejects(call('settings.save', { policyFile: lax }), /管理员口令/);
  await assert.rejects(call('settings.save', { policyFile: lax, adminPin: 'wrong-pin' }), /管理员口令/);
  let m = await call('meta');
  assert.equal(m.settings.citeMode, 'strict');
  assert.equal(m.settings.maskMode, 'auto');
  assert.equal(m.settings.requireDifferentApprover, true);
  // 路径没变（界面整表保存时回传原值 ''）不算改策略，不要管理员口令
  await call('settings.save', { company: '示例制药（虚构）', policyFile: '' });
  // 管理员口令正确：可以换，审计 before / after 有这一项
  await call('settings.save', { policyFile: lax, adminPin: 'admin-777' });
  const e = await lastAudit(call, 'settings.save');
  assert.equal(e.before.policyFile, '');
  assert.equal(e.after.policyFile, lax);
  m = await call('meta');
  assert.equal(m.settings.policySource, 'file');
  assert.equal(m.settings.citeMode, 'warn');
  assert.equal(m.settings.policyFile, lax, '策略文件不能再指定 policyFile');
  // IT 策略文件生效时：清空 / 换路径一律不行（管理员口令也不行）
  await assert.rejects(call('settings.save', { policyFile: '', adminPin: 'admin-777' }), /IT 统一下发/);
  done();
});

test('1.0.8 #2 签署身份：提交后改名换不了身份；改名受策略锁约束并进审计；切换到已登记签署人须本人口令', async () => {
  const { call, dataRoot, done } = gxpEnv();
  await call('settings.save', { operator: { name: '张三', dept: 'QA', role: 'user' }, pin: '1111' });
  await call('policy.lock', { adminPin: 'admin-777' });
  await call('settings.save', { requireDifferentApprover: true, adminPin: 'admin-777' });
  const r = await cleanRecord(call);
  const sub = await call('record.submit', { id: r.id });
  assert.equal(sub.submittedBy, '张三');
  assert.match(sub.submittedById, /^sg-/);
  const raw = readFileSync(join(dataRoot, 'gxp-agent/settings.json'), 'utf8');
  assert.doesNotMatch(raw, /"pinHash":\s*"[^"]+",\s*"company"/, '口令只在签署人档案里');

  // 冒充：改名成李四（未登记）→ 须管理员口令
  await assert.rejects(call('settings.save', { operator: { name: '李四', dept: 'QA', role: 'user' } }), /管理员口令/);
  // 清掉自己的口令再重新登记：档案 id 变了，但姓名相同，照样拦
  await call('settings.save', { pin: '', oldPin: '1111' });
  await call('settings.save', { pin: '2222' });
  await assert.rejects(call('record.approve', { id: r.id, sig: { name: '张三', pin: '2222' } }), /不能与提交人相同/);
  // 用自己的口令登记成别人的名字：改名一步就过不去；带管理员口令改名后，登记新的签署口令同样要管理员口令
  await call('settings.save', { operator: { name: '李四', dept: 'QA', role: 'user' }, adminPin: 'admin-777' });
  let e = await lastAudit(call, 'settings.save');
  assert.deepEqual([e.detail.identity.from, e.detail.identity.to, e.detail.identity.via], ['张三', '李四', 'adminPin']);
  assert.equal(e.before.operator.name, '张三');
  assert.equal(e.after.operator.name, '李四');
  assert.equal((await call('meta')).settings.hasPin, false, '改名不会带走张三的口令');
  await assert.rejects(call('settings.save', { pin: '3333' }), /管理员口令/);
  await call('settings.save', { pin: '3333', adminPin: 'admin-777' });
  // 切回张三：须张三本人的口令
  await assert.rejects(call('settings.save', { operator: { name: '张三', dept: 'QA', role: 'user' } }), /本人的签署口令/);
  await assert.rejects(call('settings.save', { operator: { name: '张三', dept: 'QA', role: 'user' }, switchPin: '3333' }), /本人的签署口令/);
  await call('settings.save', { operator: { name: '张三', dept: 'QA', role: 'user' }, switchPin: '2222' });
  e = await lastAudit(call, 'settings.save');
  assert.equal(e.detail.identity.via, 'signerPin');
  await assert.rejects(call('record.approve', { id: r.id, sig: { name: '张三', pin: '2222' } }), /不能与提交人相同/);
  // 李四本人切过来批准：通过，签署记下档案 id
  await call('settings.save', { operator: { name: '李四', dept: 'QA', role: 'user' }, switchPin: '3333' });
  await assert.rejects(call('record.approve', { id: r.id, sig: { name: '李四', pin: '2222' } }), /口令不正确/);
  const ok = await call('record.approve', { id: r.id, sig: { name: '李四', pin: '3333', reason: '复核通过' } });
  assert.equal(ok.status, 'approved');
  assert.match(ok.approvals[0].signerId, /^sg-/);
  assert.notEqual(ok.approvals[0].signerId, ok.submittedById);
  const meta = await call('meta');
  assert.deepEqual(meta.settings.signers.map((x) => x.name).sort(), ['张三', '李四'].sort());
  assert.ok(meta.settings.signers.every((x) => !('pinHash' in x)), '界面拿不到口令哈希');
  assert.ok((await call('audit.verify')).ok);
  done();
});

test('1.0.8 #2 没锁策略但要求「批准人不能与提交人相同」：提交后改名同样要管理员口令（没设就提示先锁定）', async () => {
  const { call, done } = gxpEnv();
  await call('settings.save', { operator: { name: '张三', dept: 'QA', role: 'user' }, pin: '1111', requireDifferentApprover: true });
  const r = await cleanRecord(call);
  await call('record.submit', { id: r.id });
  await assert.rejects(call('settings.save', { operator: { name: '李四', dept: 'QA', role: 'user' } }), /锁定策略/);
  await assert.rejects(call('record.approve', { id: r.id, sig: { name: '张三', pin: '1111' } }), /不能与提交人相同/);
  // 没要求双人复核、也没锁：改名照旧自由（单人使用不受影响），口令不随名字走
  await call('settings.save', { requireDifferentApprover: false });
  await call('settings.save', { operator: { name: '李四', dept: 'QA', role: 'user' } });
  assert.equal((await call('meta')).settings.hasPin, false);
  done();
});

test('1.0.8 #2 不受控时改名也绕不过口令：本机有人登记了口令，没登记的操作人签不了；登记新签署人须已登记的人确认', async () => {
  const { call, done } = gxpEnv();
  await call('settings.save', { operator: { name: '张三', dept: 'QA', role: 'user' }, pin: '1111' });
  const r = await cleanRecord(call);
  await call('record.submit', { id: r.id });
  // 不知道口令的人把姓名改成王五（不受控时改名自由）
  await call('settings.save', { operator: { name: '王五', dept: 'QA', role: 'user' } });
  await assert.rejects(call('record.approve', { id: r.id, sig: { name: '王五' } }), /还没有登记签署口令/);
  await assert.rejects(call('settings.save', { pin: '5555' }), /已登记的签署人输入其口令确认/);
  await assert.rejects(call('settings.save', { pin: '5555', vouchPin: '0000' }), /已登记的签署人输入其口令确认/);
  // 张三本人改名（如改错字）：用自己的口令确认，给新名字登记
  await call('settings.save', { pin: '5555', vouchPin: '1111' });
  const e = await lastAudit(call, 'settings.save');
  assert.match(e.detail.signer.via, /^vouch:sg-/);
  const ok = await call('record.approve', { id: r.id, sig: { name: '王五', pin: '5555' } });
  assert.equal(ok.status, 'approved');
  done();
});

test('1.0.8 #2 签署人管理：管理员（管理员口令）可列出与撤销签署人；没锁策略不能管理；锁定后登记新签署人须管理员口令；撤销后须管理员口令重新登记', async () => {
  const { call, done } = gxpEnv();
  await call('settings.save', { operator: { name: '张三', dept: 'QA', role: 'user' }, pin: '1111' });
  const r = await cleanRecord(call);
  await call('record.submit', { id: r.id });
  // 不受控时：已登记的张三用自己的口令确认，给「王五」登记了口令
  await call('settings.save', { operator: { name: '王五', dept: 'QA', role: 'user' } });
  await call('settings.save', { pin: '5555', vouchPin: '1111' });
  // 还没设管理员口令：不能管理签署人
  await assert.rejects(call('signer.list', { adminPin: 'admin-777' }), /锁定策略/);
  await assert.rejects(call('signer.revoke', { name: '王五', adminPin: 'admin-777' }), /锁定策略/);
  await call('policy.lock', { adminPin: 'admin-777' });
  // 锁定后：登记新名字须管理员口令（已登记的人确认不再够）
  await call('settings.save', { operator: { name: '赵六', dept: 'QA', role: 'user' }, adminPin: 'admin-777' });
  await assert.rejects(call('settings.save', { pin: '6666', vouchPin: '1111' }), /管理员口令/);
  await call('settings.save', { operator: { name: '王五', dept: 'QA', role: 'user' }, switchPin: '5555' });
  // 列出签署人：须管理员口令；返回登记方式与担保人，不带口令哈希
  await assert.rejects(call('signer.list', {}), /管理员口令/);
  await assert.rejects(call('signer.list', { adminPin: 'wrong-pin' }), /管理员口令/);
  const list = await call('signer.list', { adminPin: 'admin-777' });
  assert.deepEqual(list.map((x) => x.name).sort(), ['张三', '王五'].sort());
  assert.ok(list.every((x) => /^sg-/.test(x.id) && !('pinHash' in x)), '只给档案 id，不给口令哈希');
  const wang = list.find((x) => x.name === '王五');
  assert.match(wang.via, /^vouch:sg-/);
  assert.equal(wang.vouchedBy, '张三');
  // 撤销：须管理员口令；按姓名或档案 id
  await assert.rejects(call('signer.revoke', { name: '王五' }), /管理员口令/);
  await assert.rejects(call('signer.revoke', { name: '王五', adminPin: 'wrong-pin' }), /管理员口令/);
  await assert.rejects(call('signer.revoke', { name: '不存在的人', adminPin: 'admin-777' }), /没有登记/);
  const after = await call('signer.revoke', { id: wang.id, adminPin: 'admin-777', reason: '离职' });
  assert.deepEqual(after.signers.map((x) => x.name), ['张三']);
  assert.equal(after.hasPin, false, '当前操作人王五的口令被撤销');
  const e = await lastAudit(call, 'signer.revoke');
  assert.deepEqual([e.detail.signer.op, e.detail.signer.id, e.detail.signer.name, e.detail.signer.via], ['revoke', wang.id, '王五', 'adminPin']);
  assert.equal(e.reason, '离职');
  // 撤销后签不了；重新登记（重置口令）须管理员口令
  await assert.rejects(call('record.approve', { id: r.id, sig: { name: '王五', pin: '5555' } }), /还没有登记签署口令/);
  await assert.rejects(call('settings.save', { pin: '7777' }), /管理员口令/);
  await call('settings.save', { pin: '7777', adminPin: 'admin-777' });
  assert.equal((await call('meta')).settings.hasPin, true);
  assert.ok((await call('audit.verify')).ok);
  done();
});

test('1.0.8 #2 旧版单口令迁移：口令归改名前的操作人，改名后旧口令不跟着走', async () => {
  const { call, dataRoot, done } = gxpEnv();
  writeFileSync(join(dataRoot, 'gxp-agent/settings.json'), JSON.stringify({ operator: { name: '张三', dept: 'QA' }, pinHash: core.hashPin('1234') }));
  assert.equal((await call('meta')).settings.hasPin, true);
  await call('settings.save', { operator: { name: '李四', dept: 'QA', role: 'user' } });
  const s = JSON.parse(readFileSync(join(dataRoot, 'gxp-agent/settings.json'), 'utf8'));
  assert.equal(s.pinHash, undefined);
  assert.deepEqual(s.signers.map((x) => x.name), ['张三']);
  assert.equal((await call('meta')).settings.hasPin, false);
  await assert.rejects(call('settings.save', { operator: { name: '张三', dept: 'QA', role: 'user' }, switchPin: '0000' }), /本人的签署口令/);
  await call('settings.save', { operator: { name: '张三', dept: 'QA', role: 'user' }, switchPin: '1234' });
  assert.equal((await call('meta')).settings.hasPin, true);
  done();
});

test('1.0.8 #3 风险评估：S/O/D 写【待确认】或留空不再被当成 1，等级保留【待确认】且不能逐条确认带过', async () => {
  // 纯函数
  assert.equal(G.riskScore('【待确认】'), null);
  assert.equal(G.riskScore(''), null);
  assert.equal(G.riskScore('—'), null);
  assert.equal(G.riskScore('高'), null);
  assert.equal(G.riskScore('4（较高）'), 4);
  assert.equal(G.riskScore('7'), 5);
  assert.equal(G.riskScore('0'), 1);
  const agent = { name: '测', sections: [{ key: 'risk', title: 'R', kind: 'table', columns: ['版块', '风险描述', '严重性S(1-5)', '可能性O(1-5)', '可检测性D(1-5)', '建议行动措施'] }], special: 'risk' };
  const check = G.makeCiteChecker({ srcMap: new Map() });
  const res = G.normalizeDraft({ sections: [{ key: 'risk', rows: [{ cells: ['质量标准', '杂质', '【待确认】', '3', '2', 'x'] }, { cells: ['稳定性', 'y', '', '2', '2', 'z'] }, { cells: ['工艺', 'w', '4', '3', '2', 'v'] }] }] }, { agent, check, settings: { risk: { high: 40, medium: 16 } } });
  const rows = res.sections[0].rows;
  assert.deepEqual(rows[0].cells.slice(2, 5), ['【待确认】', '3', '2'], '占位符原样保留');
  assert.deepEqual(rows[0].cells.slice(-2), ['—', '【待确认】']);
  assert.deepEqual(rows[1].cells.slice(-2), ['—', '【待确认】']);
  assert.deepEqual(rows[2].cells.slice(-2), ['24', '中']);
  assert.equal(res.stats.placeholders, 3, 'S 列 1 处 + 两行等级各 1 处');

  // 端到端：严格模式下这一行确认不了、人改过但没补齐也照样待处理，补齐才能提交
  const { call, mod, done } = gxpEnv();
  mod.__setLlmForTests(async (p) => {
    const out = fakeLlm(p);
    if (!p.includes('GMP 文件起草助手')) return out;
    const j = JSON.parse(out);
    for (const s of j.sections) if (s.rows) s.rows = [{ ...s.rows[0], cells: ['质量标准', '杂质谱变化', '【待确认】', '3', '2', '对比检验'] }, s.rows[0]];
    return JSON.stringify(j);
  });
  await call('settings.save', { operator: { name: '质量员甲', dept: 'QA' } });
  await call('demo.load');
  const sop = (await call('kb.list')).find((d) => d.number === 'SOP-QA-001');
  const risk = await call('doc.generate', { agentId: 'change-risk', form: { change: '新增淀粉供应商B' }, kbDocIds: [sop.id] });
  const rs = risk.content.sections.find((s) => s.key === 'risk');
  assert.deepEqual(rs.rows[0].cells.slice(-2), ['—', '【待确认】'], '原来这里会变成 S=1、RPN=6、等级「低」');
  assert.equal(rs.rows[0].cells[2], '【待确认】');
  assert.deepEqual(rs.rows[1].cells.slice(-2), ['24', '中']);
  let cur = risk;
  for (const s of cur.content.sections) {
    const n = (s.kind === 'table' ? s.rows : s.paragraphs).length;
    for (let i = 0; i < n; i++) {
      if (s.key === 'risk' && i === 0) {
        await assert.rejects(call('doc.confirmItem', { id: risk.id, key: s.key, index: i, note: '已核对' }), /还没填全/);
        continue;
      }
      cur = await call('doc.confirmItem', { id: risk.id, key: s.key, index: i, note: '已核对' });
    }
  }
  assert.equal(cur.pending, 1);
  await assert.rejects(call('record.submit', { id: risk.id }), /1 项需人工确认/);
  // 人改了这一行但 S 仍空：照样待处理，RPN / 等级不会被算成 1 / 低
  cur = await call('doc.editRow', { id: risk.id, key: 'risk', index: 0, cells: ['质量标准', '杂质谱变化', '', '3', '2', '对比检验', '', ''] });
  assert.deepEqual(cur.content.sections.find((s) => s.key === 'risk').rows[0].cells.slice(-2), ['—', '【待确认】']);
  assert.equal(cur.pending, 1);
  cur = await call('doc.editRow', { id: risk.id, key: 'risk', index: 0, cells: ['质量标准', '杂质谱变化', '4', '3', '2', '对比检验', '', ''] });
  assert.deepEqual(cur.content.sections.find((s) => s.key === 'risk').rows[0].cells.slice(-2), ['24', '中']);
  assert.equal(cur.pending, 0);
  assert.equal((await call('record.submit', { id: risk.id })).status, 'review');
  done();
});

test('1.0.8 #4 包材校稿差异超过 2000 处：没展示的差异计入待确认，看完前 2000 处也不能提交；导出写明截断', async () => {
  const { call, dataRoot, saved, done } = gxpEnv();
  await call('settings.save', { operator: { name: '质量员甲', dept: 'QA' } });
  const rec = await call('proof.run', { approved: { text: 'ab'.repeat(2100) }, sample: { text: 'axb'.repeat(2100) }, title: '超长' });
  assert.equal(rec.content.diffs.length, 2000);
  assert.equal(rec.content.totalDiffs, 2100);
  assert.equal(rec.content.hiddenDiffs, 100);
  assert.equal(rec.content.truncated, true);
  const keysOpen = rec.content.keyFields.filter((k) => !k.decision).length;
  assert.equal(rec.pending, 2100 + keysOpen);
  // 把展示出来的 2000 处除最后一处外都判掉（直接写记录文件，省 1999 次调用），最后一处走正常接口
  const file = join(dataRoot, 'gxp-agent/records', `${rec.id}.json`);
  const r = JSON.parse(readFileSync(file, 'utf8'));
  r.content.diffs.slice(0, -1).forEach((d) => { d.decision = 'error'; });
  r.content.keyFields.forEach((k) => { k.decision = k.decision || 'error'; });
  writeFileSync(file, JSON.stringify(r));
  const last = r.content.diffs.at(-1);
  const after = await call('proof.decide', { id: rec.id, did: last.id, decision: 'error' });
  assert.equal(after.pending, 100, '原来这里会变成 0，可以直接提交批准');
  await assert.rejects(call('record.submit', { id: rec.id }), /100 项需人工确认/);
  await call('record.export', { id: rec.id });
  const doc = readZip(saved.pop().buf).get('word/document.xml').toString();
  assert.match(doc, /差异共 2100 处，超过 2000 处：本报告只列出前 2000 处，其余 100 处未逐处确认/);
  assert.match(doc, /共 2100 处，列出前 2000 处/);
  // 旧记录：只有 truncated 标记、没记总数 → 至少算 1 处，照样拦
  const old = await call('proof.run', { approved: { text: '本品为白色片。' }, sample: { text: '本品为红色片。' }, title: '旧' });
  const o = JSON.parse(readFileSync(join(dataRoot, 'gxp-agent/records', `${old.id}.json`), 'utf8'));
  delete o.content.totalDiffs;
  delete o.content.hiddenDiffs;
  o.content.truncated = true;
  o.content.keyFields.forEach((k) => { k.decision = k.decision || 'error'; });
  writeFileSync(join(dataRoot, 'gxp-agent/records', `${old.id}.json`), JSON.stringify(o));
  const od = await call('proof.decide', { id: old.id, did: o.content.diffs[0].id, decision: 'error' });
  assert.equal(od.pending, o.content.diffs.length - 1 + 1);
  done();
});

test('1.0.8 #5 译文核查：「不采纳」的术语问题重算时不再生成新条目，待处理数能降下来', async () => {
  const pair = { i: 5, zh: '质量保证部负责监督。', en: 'QA dept supervises.', issues: [{ type: 'term', zh: '质量保证部', expected: 'Quality Assurance Department', msg: '「质量保证部」应译为「Quality Assurance Department」' }] };
  const rej = [{ id: 't1', i: 5, problem: `未按专用英文库翻译：${pair.issues[0].msg}`, suggestion: '', term: { zh: '质量保证部', en: 'Quality Assurance Department' }, source: 'term', decision: 'rejected' }];
  assert.equal(T.mergeTermReview(rej, [pair]).length, 1, '原来这里会再冒出一条 t2');
  // 并入过这条术语问题的模型建议被「不采纳」：同样算已决定
  const rejModel = [{ id: 'r1', i: 5, problem: `部门名不规范；${pair.issues[0].msg}`, suggestion: 'QA Department supervises.', term: null, source: 'model', decision: 'rejected' }];
  assert.equal(T.mergeTermReview(rejModel, [pair]).length, 1);
  // 只是同一个中文词、模型建议了别的英文（没给人看过这条术语问题）：术语问题照常进清单
  const otherModel = [{ id: 'r1', i: 5, problem: '部门名不规范', suggestion: 'QA Dept supervises.', term: { zh: '质量保证部', en: 'QA Dept' }, source: 'model', decision: 'rejected' }];
  assert.equal(T.mergeTermReview(otherModel, [pair]).filter((x) => x.source === 'term').length, 1);
  // 采纳 / 已修正之后又改回去：是新问题，照常生成
  assert.equal(T.mergeTermReview([{ ...rej[0], decision: 'fixed' }], [pair]).length, 2);

  // 端到端：不采纳 → 待处理数降 1；再改别的段、重新复核，都不再冒出新条目
  const { call, mod, done } = gxpEnv();
  mod.__setLlmForTests(async () => JSON.stringify({ issues: [] }));
  await call('settings.save', { operator: { name: '质量员甲', dept: 'QA' } });
  let rec = await call('translate.check', { file: { name: '双语.txt', base64: b64(demo('双语文件（示例）.txt')) } });
  const items = rec.content.review.filter((x) => x.source === 'term');
  assert.ok(items.length >= 2);
  const p0 = rec.pending;
  rec = await call('translate.decide', { id: rec.id, rid: items[0].id, accept: false });
  assert.equal(rec.pending, p0 - 1);
  assert.equal(rec.content.review.length, items.length);
  const other = rec.content.pairs.find((x) => x.i !== items[0].i);
  rec = await call('translate.editPair', { id: rec.id, i: other.i, en: other.en });
  assert.equal(rec.pending, p0 - 1);
  rec = await call('translate.review', { id: rec.id });
  assert.equal(rec.pending, p0 - 1);
  assert.equal(rec.content.review.filter((x) => x.source === 'term' && x.i === items[0].i && x.term.zh === items[0].term.zh).length, 1);
  done();
});

test('1.0.8 #6 审计哈希链：中间删改必被发现；删末尾并改写校验头本机发现不了——界面不再宣称「任何删改」', () => {
  const dir = mkdtempSync(join(tmpdir(), 'gxp-audit-tail-'));
  const a = core.createAudit(dir);
  for (let i = 0; i < 5; i++) a.append({ user: '测试员', action: 'x.do', object: { type: 't', id: String(i), title: `对象${i}` } });
  const file = join(dir, 'log.jsonl');
  const lines = readFileSync(file, 'utf8').trim().split('\n');
  writeFileSync(file, [lines[0], lines[1], lines[3], lines[4]].join('\n') + '\n');
  assert.equal(core.createAudit(dir).verify().ok, false, '删中间一条');
  writeFileSync(file, lines.slice(0, 3).join('\n') + '\n');
  const tail = JSON.parse(lines[2]);
  writeFileSync(join(dir, 'head.json'), JSON.stringify({ seq: tail.seq, hash: tail.hash }));
  assert.equal(core.createAudit(dir).verify().ok, true, '本机校验的边界：截尾并同时改写 head.json');
  const ui = readFileSync(join(GXP, 'src/renderer/pages-b.mjs'), 'utf8');
  assert.doesNotMatch(ui, /任何删改都会/);
  assert.doesNotMatch(ui, /删改与截断都能被校验出来/);
  assert.match(ui, /App 治理审计日志/);
});

test('1.0.8 #7 双语字体名含 & " < 时受控 Word 照样良构；设置保存时颜色 / 缩进清洗', async () => {
  const TD = req('./tplDocx.cjs');
  const rules = { zhFont: '宋体&"<x>', enFont: 'A&B "C" <D>', zhColor: '"/><evil', enColor: '#00ff00', bodyEnIndentChars: '2"' };
  const buf = buildControlledDocx({ header: { title: 'T&"<' }, draft: true, blocks: [{ bi: { zh: '目的', en: 'Purpose' }, style: 'h1' }, { bi: { zh: '正文。', en: 'Body.' }, style: 'p' }, { table: [['a', 'b']] }], signatures: [{ role: '批准', name: '甲' }], rules });
  const z = readZip(buf);
  for (const part of ['word/document.xml', 'word/styles.xml', 'word/header1.xml', 'word/footer1.xml']) assertWellFormedXml(z.get(part).toString(), part);
  assert.match(z.get('word/styles.xml').toString(), /w:ascii="A&amp;B &quot;C&quot; &lt;D&gt;"/);
  assert.match(z.get('word/document.xml').toString(), /w:val="00ff00"/);
  assert.ok(docxParagraphs(buf).includes('Body.'));
  // 套公司模板导出（口述格式字体走白名单；双语颜色来自设置）
  const tpl = readFileSync(demo('公司SOP模板（示例，含占位符）.docx'));
  const out = TD.buildFromTemplate(tpl, { blocks: [{ bi: { zh: '正文。', en: 'Body.' }, style: 'p' }], fields: {}, format: {}, rules });
  assertWellFormedXml(readZip(out).get('word/document.xml').toString(), 'tpl document.xml');

  const { call, done } = gxpEnv();
  await call('settings.save', { operator: { name: '甲', dept: 'QA' }, bilingual: rules });
  const b = (await call('meta')).settings.bilingual;
  assert.equal(b.enFont, 'A&B "C" <D>', '字体名原样保留（写 Word 时转义）');
  assert.equal(b.zhColor, '000000', '坏颜色回默认');
  assert.equal(b.enColor, '00FF00');
  assert.equal(b.bodyEnIndentChars, 2);
  done();
});

test('工作台搜索框：写需求直达对应智能体的操作页（逐字重合也认），能认出的供应商名称带进表单；拿不准时模型只能从清单里选', async () => {
  const S = await import('../solutions/workbench-gxp-agent/src/renderer/search.mjs');
  const agents = req('../../resources/agents.json').items;
  const tr = (s, p) => (p ? s.replace(/\{(\w+)\}/g, (_, k) => p[k]) : s);
  const top = (q) => { const r = S.rankSearch(q, { agents }, tr); return { first: r[0], ok: S.confident(r) }; };
  for (const [q, agentId] of [['给华东药业写一份供应商审计报告', 'supplier-audit'], ['我要做供应商审计', 'supplier-audit'], ['帮我写供应商的审计报告', 'supplier-audit'], ['写SOP', 'sop'], ['做年度质量回顾', 'pqr'], ['新增一个原辅料供应商要评估风险', 'change-risk'], ['写个稳定性方案', 'stability']]) {
    const { first, ok } = top(q);
    assert.equal(first.agentId, agentId, q);
    assert.ok(ok, `${q} 应直接跳`);
  }
  for (const [q, key] of [['审计追踪', 'audit'], ['把说明书和印刷样稿对一下', 'check.proof'], ['翻译成英文', 'translate.translate'], ['设置签署口令', 'platform']]) assert.equal(top(q).first.key, key, q);
  assert.deepEqual(S.prefillFromNeed(agents.find((a) => a.id === 'supplier-audit'), '给华东药业写一份供应商审计报告'), { supplier: '华东药业' });
  assert.deepEqual(S.prefillFromNeed(agents.find((a) => a.id === 'supplier-audit'), '帮我写上海某某化工有限公司的供应商审计报告'), { supplier: '上海某某化工有限公司' });
  assert.deepEqual(S.prefillFromNeed(agents.find((a) => a.id === 'sop'), '给华东药业写SOP'), {});

  const mod = req('./index.cjs');
  const prompts = [];
  let reply = { key: 'agent.deviation', reason: '偏差调查要写原因分析' };
  mod.__setLlmForTests(async (p) => (prompts.push(p), JSON.stringify(reply)));
  const { call, ctx } = fakeCtx();
  mod.activate(ctx);
  const options = [{ key: 'kb.ask', label: '知识库 › 溯源问答' }, { key: 'agent.deviation', label: '文档智能体 › 起草：偏差原因分析与措施建议' }];
  assert.equal((await call('search.route', { q: '昨天压片机出了个问题要调查', options })).key, 'agent.deviation');
  assert.match(prompts.at(-1), /昨天压片机出了个问题要调查/);
  reply = { key: 'agent.not-in-list' };
  assert.equal(await call('search.route', { q: '随便', options }), null, '清单以外的 key 不认');
  mod.__setLlmForTests(null);
});

test('验收与交付：标准须双方确认才能判定通过、改标准作废原判定、15.4 自检、对外资料去个人信息、对外发送检查、追溯报告', async () => {
  const mod = req('./index.cjs');
  mod.__setLlmForTests(async (p) => fakeLlm(p));
  mod.__setHostApiForTests({ info: () => ({}), mirrorAudit: () => {} });
  const saved = [];
  mod.__setSaveForTests((name, buf) => (saved.push({ name, buf }), { path: `/tmp/${name}` }));
  const { call, ctx, dataRoot } = fakeCtx();
  mod.activate(ctx);
  await call('settings.save', { operator: { name: '王质量', dept: 'QA', role: 'admin' } });

  let d = await call('accept.get');
  assert.equal(d.items.length, 34);
  assert.equal(d.premises.length, 4);
  assert.equal(d.summary.confirmed, 0);
  const f10 = d.items.find((x) => x.id === 'URS-F-10');
  assert.match(f10.criteriaText, /漏检／误报的允许范围/);
  assert.ok(f10.criteria.metric && f10.criteria.seeded, '有供应商建议的初始值');
  assert.equal(f10.response.conclusion, '符合');

  // 未确认：不能判定通过；判定要写依据
  await assert.rejects(call('accept.result.save', { id: 'URS-F-10', verdict: 'pass', evidence: 'TR-1' }), /双方确认/);
  await assert.rejects(call('accept.result.save', { id: 'URS-F-10', verdict: 'fail' }), /判定依据/);
  // 只有一方确认也不行
  await call('accept.criteria.confirm', { id: 'URS-F-10', side: 'user' });
  await assert.rejects(call('accept.result.save', { id: 'URS-F-10', verdict: 'pass', evidence: 'TR-1' }), /双方确认/);
  await assert.rejects(call('accept.criteria.confirm', { id: 'URS-F-10', side: 'supplier' }), /供应商确认人/);
  const c = await call('accept.criteria.confirm', { id: 'URS-F-10', side: 'supplier', by: '供应商项目经理' });
  assert.equal(c.status, 'confirmed');
  await call('accept.result.save', { id: 'URS-F-10', verdict: 'pass', actual: '30 / 30', evidence: 'TR-URS-F-10' });
  d = await call('accept.get');
  assert.equal(d.summary.pass, 1);
  // 改标准：变回建议值，原「通过」作废
  await call('accept.criteria.save', { id: 'URS-F-10', metric: '已知错误检出率', target: '= 100%', sample: '5 份' });
  d = await call('accept.get');
  const x10 = d.items.find((x) => x.id === 'URS-F-10');
  assert.equal(x10.criteria.confirmed, false);
  assert.equal(x10.result.verdict, 'pending');
  assert.equal(d.premises[3].ok, false);
  assert.ok(d.premises[3].checks[1][1], '没有未确认却通过的条目');

  // 普通用户不能代表用户方确认
  await call('settings.save', { operator: { name: '李化验', dept: 'QC', role: 'user' } });
  await assert.rejects(call('accept.criteria.confirm', { id: 'URS-F-01', side: 'user' }), /管理员/);
  await call('settings.save', { operator: { name: '王质量', dept: 'QA', role: 'admin' } });
  // 登记了签署口令：用户方确认与签署批准一样须输入本人口令（角色可自改，不能只凭角色）
  await call('settings.save', { pin: '2468' });
  await assert.rejects(call('accept.criteria.confirm', { id: 'URS-F-01', side: 'user' }), /签署口令不正确/);
  await assert.rejects(call('accept.criteria.confirm', { id: 'URS-F-01', side: 'user', pin: '0000' }), /签署口令不正确/);
  assert.ok((await call('accept.criteria.confirm', { id: 'URS-F-01', side: 'user', pin: '2468' })).userConfirm.by === '王质量');

  // 供应商响应
  await assert.rejects(call('accept.response.save', { id: 'URS-F-20', conclusion: '大概符合' }), /符合性结论只能是/);
  await call('accept.response.save', { id: 'URS-F-20', conclusion: '部分符合', note: '目录同步已具备；接口待用户方提供 联系王质量 13812345678', prereq: '接口清单' });

  // 对外版：人名、手机号去掉；内部版保留
  await call('accept.export', { doc: 'response' });
  const outXml = readZip(saved.pop().buf).get('word/document.xml').toString();
  assert.doesNotMatch(outXml, /王质量|13812345678|李化验/);
  assert.match(outXml, /部分符合/);
  assert.match(outXml, /〔人员〕/);
  for (const doc of ['funcspec', 'config', 'testtpl', 'rtm']) {
    const r = await call('accept.export', { doc });
    assert.match(r.path, /对外版/);
    const xml = readZip(saved.pop().buf).get('word/document.xml').toString();
    assert.doesNotMatch(xml, new RegExp(dataRoot.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `${doc} 对外版不含本机路径`);
    if (doc === 'rtm') assert.match(xml, /TR-URS-F-01/);
    if (doc === 'testtpl') assert.match(xml, /口径确认前不得判定通过/);
  }
  d = await call('accept.get');
  assert.equal(d.premises[2].ok, true, '四份验证资料都导出过');
  await call('accept.export', { doc: 'criteria' });
  assert.match(readZip(saved.pop().buf).get('word/document.xml').toString(), /双方已确认|建议值/);

  // 对外发送检查：人员信息表 / 含手机号邮箱的文件拦下；干净的文件放行；不留副本
  const bad = Buffer.from('姓名,手机号,邮箱\n张三,13900001111,zs@example.com\n').toString('base64');
  const okTxt = Buffer.from('GxP AI 智能体平台 URS V0.2\n系统应支持草稿审核。\n').toString('base64');
  const r = await call('outbound.check', { files: [{ name: '药搭测试账号人员信息收集.csv', base64: bad }, { name: 'URS.txt', base64: okTxt }, { name: '说明.txt', base64: Buffer.from('请联系王质量。').toString('base64') }] });
  assert.equal(r[0].ok, false);
  assert.ok(r[0].reasons.some((x) => /原始收集表/.test(x)) && r[0].reasons.some((x) => /个人信息列/.test(x)));
  assert.ok(r[0].byType['手机号'] && r[0].byType['邮箱']);
  assert.ok(!JSON.stringify(r).includes('13900001111'), '结果里只给打码后的值');
  assert.equal(r[1].ok, true);
  assert.equal(r[2].ok, false);
  assert.equal(r[2].byType['姓名'], 1);
  const { existsSync } = req('node:fs');
  assert.equal(existsSync(join(dataRoot, `gxp-agent/inputs/${r[0].sha256.slice(0, 16)}`, '药搭测试账号人员信息收集.csv')), false, '检查后不留副本');
  // 检查前已在输入目录的同一文件（如会议录音、其他功能的输入）检查后保留
  const keepBuf = Buffer.from('会议纪要附件\n');
  const keepAbs = join(dataRoot, `gxp-agent/inputs/${core.sha256(keepBuf).slice(0, 16)}`, '附件.txt');
  mkdirSync(join(keepAbs, '..'), { recursive: true });
  writeFileSync(keepAbs, keepBuf);
  await call('outbound.check', { files: [{ name: '附件.txt', base64: keepBuf.toString('base64') }] });
  assert.equal(existsSync(keepAbs), true, '检查前已存在的输入文件不删');

  // 追溯与留痕报告：任何记录
  const tr = await call('translate.run', { text: '质量保证部负责监督。' });
  await call('record.export', { id: tr.id, format: 'trace' });
  const tx = readZip(saved.pop().buf).get('word/document.xml').toString();
  assert.match(tx, /追溯与留痕报告/);
  assert.match(tx, /record\.create/);
  assert.match(tx, /审计哈希链校验：完整/);

  d = await call('accept.get');
  assert.equal(d.premises[0].ok, true, 'AI 输出控制自检通过');
  assert.equal(d.premises[1].checks[0][1], true);
  mod.__setLlmForTests(null);
  mod.__setHostApiForTests(null);
  mod.__setSaveForTests(null);
});
