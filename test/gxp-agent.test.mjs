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

  // 升版：以上一版为基线重新生成，给出变更对照
  const v2 = await call('record.revise', { id: rec.id, reason: '周期回顾' });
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
