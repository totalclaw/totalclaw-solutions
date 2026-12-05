// 运营中心（workbench-legion-hq）主进程核心：判定 / 计划 / 执行 / 快照 / 公司档案 / 例行 / 剧本 / 大屏服务 / 子机视角
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { existsSync, mkdtempSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { SOLUTIONS_DIR } from '../tools/lib/common.mjs';

const DIR = join(SOLUTIONS_DIR, 'workbench-legion-hq');
const require = createRequire(join(DIR, 'src', 'main', 'index.cjs'));
const { listInstalledLegions, publicLegion } = require('./legions.cjs');
const { triage, triageByRules, validateTriage, isChannelError } = require('./triage.cjs');
const { buildPlan } = require('./planner.cjs');
const { LegionBus, Recorder, redactText } = require('./bus.cjs');
const { createState, applyEvent, snapshot } = require('./screenState.cjs');
const { resolveProfile, displayProfile, identityLine } = require('./company.cjs');
const { Fleet } = require('./fleet.cjs');
const { TaskRunner } = require('./runner.cjs');
const { RoutineScheduler, dueKey, LIBRARY } = require('./routines.cjs');
const { loadScripts, validateScript } = require('./director.cjs');
const { ScreenServer } = require('./screenServer.cjs');
const { EmployeeWatch } = require('./employee.cjs');

const LEGIONS = listInstalledLegions(DIR);
const tick = (ms = 5) => new Promise((r) => setTimeout(r, ms));
async function until(fn, ms = 3000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const v = fn();
    if (v) return v;
    await tick(5);
  }
  throw new Error('等待超时');
}

test('部门注册表：从仓库布局读到 8 个部门和它们的工作流', () => {
  assert.equal(LEGIONS.length, 8);
  const fin = LEGIONS.find((L) => L.id === 'legion-finance');
  assert.equal(fin.workflows.length, 2);
  assert.equal(publicLegion(fin).staff, fin.roles.length);
});

test('部门注册表：安装布局（installed.json）', () => {
  const root = mkdtempSync(join(tmpdir(), 'lhq-inst-'));
  const mk = (id, m) => {
    mkdirSync(join(root, id, '1.0.0+x'), { recursive: true });
    writeFileSync(join(root, id, '1.0.0+x', 'solution.json'), JSON.stringify(m));
  };
  const legal = JSON.parse(readFileSync(join(SOLUTIONS_DIR, 'legion-legal', 'solution.json'), 'utf8'));
  mk('legion-legal', legal);
  mk('legion-broken', { id: 'legion-broken', kind: 'legion', legion: {} });
  mk('workbench-legion-hq', { id: 'workbench-legion-hq' });
  writeFileSync(join(root, 'installed.json'), JSON.stringify({ items: {
    'legion-legal': { id: 'legion-legal', kind: 'legion', activePath: 'legion-legal/1.0.0+x' },
    'legion-broken': { id: 'legion-broken', kind: 'legion', activePath: 'legion-broken/1.0.0+x' },
    'workbench-legion-hq': { id: 'workbench-legion-hq', kind: 'workbench', activePath: 'workbench-legion-hq/1.0.0+x' },
  } }));
  const warns = [];
  const got = listInstalledLegions(join(root, 'workbench-legion-hq', '1.0.0+x'), { warn: (m) => warns.push(m) });
  assert.deepEqual(got.map((L) => L.id), ['legion-legal']);
  assert.equal(warns.length, 1, '坏清单跳过并警告');
});

test('判定：模型输出合法 → 采用；依赖成环 / 选了不可用部门 / 通道错误 / 脏 JSON → 回落规则', async () => {
  const llmOk = async () => '```json\n{"legions":["legion-finance","legion-sales"],"mode":"multi","reason":"先算价再报价","steps":[{"legionId":"legion-sales","goal":"出报价单","dependsOn":["legion-finance"]},{"legionId":"legion-finance","goal":"算底价","dependsOn":[]}]}\n```';
  const ok = await triage('给客户出报价', LEGIONS, { llm: llmOk });
  assert.equal(ok.via, 'model');
  assert.deepEqual(ok.steps.find((s) => s.legionId === 'legion-sales').dependsOn, ['legion-finance']);

  const cyc = async () => '{"legions":["legion-finance","legion-sales"],"steps":[{"legionId":"legion-sales","dependsOn":["legion-finance"]},{"legionId":"legion-finance","dependsOn":["legion-sales"]}]}';
  assert.equal((await triage('出报价', LEGIONS, { llm: cyc })).via, 'rules');
  const ghost = async () => '{"legions":["legion-ghost"]}';
  const g = await triage('审合同', LEGIONS, { llm: ghost });
  assert.equal(g.via, 'rules');
  assert.match(g.fallbackReason, /不可用/);
  const chanErr = async () => '⚠️ 模型调用失败：API Key 无效';
  const ce = await triage('审合同', LEGIONS, { llm: chanErr });
  assert.equal(ce.via, 'rules');
  assert.deepEqual(ce.legions, ['legion-legal'], '通道错误话术不能被当成判定结果');
  const dirty = async () => '好的，我认为应该交给法务。';
  assert.equal((await triage('审合同', LEGIONS, { llm: dirty })).via, 'rules');
  assert.ok(isChannelError(''));
});

test('判定规则：单部门 / 全公司 / 无匹配 / 默认先后', () => {
  assert.deepEqual(triageByRules('帮我审一下这份经销合同', LEGIONS).legions, ['legion-legal']);
  const all = triageByRules('下季度新品上市，全公司全面准备', LEGIONS);
  assert.equal(all.mode, 'all');
  assert.equal(all.legions.length, 8);
  assert.ok(all.steps.find((s) => s.legionId === 'legion-sales').dependsOn.includes('legion-finance'));
  const none = triageByRules('早上好', LEGIONS);
  assert.equal(none.mode, 'none');
  assert.deepEqual(none.steps, []);
});

test('判定：强制部门（剧本 D3）', async () => {
  const r = await triage('随便什么', LEGIONS, { forced: ['legion-hr', 'legion-ghost'], llm: async () => { throw new Error('不该调模型'); } });
  assert.equal(r.via, 'forced');
  assert.deepEqual(r.legions, ['legion-hr']);
});

test('计划：单部门命中常用工作流 → 展开（跨部门步骤保留）；部门不可用的步骤剔除并接上依赖', () => {
  const d = validateTriage({ legions: ['legion-sales'] }, LEGIONS);
  const p = buildPlan('给华东经销商出报价单', d, LEGIONS);
  assert.equal(p.workflow.id, 'quote');
  assert.deepEqual(p.steps.map((s) => s.legionId), ['legion-finance', 'legion-sales']);
  assert.deepEqual(p.steps[1].dependsOn, ['s1']);
  assert.equal(p.approval.kind, 'discount');
  const noFin = LEGIONS.filter((L) => L.id !== 'legion-finance');
  const p2 = buildPlan('给华东经销商出报价单', validateTriage({ legions: ['legion-sales'] }, noFin), noFin);
  assert.deepEqual(p2.steps.map((s) => [s.legionId, s.dependsOn]), [['legion-sales', []]]);
});

test('计划：多部门一部门一步、≥4 个部门要老板确认、红线动作要老板确认', () => {
  const all = buildPlan('全公司全面准备', triageByRules('全公司全面准备', LEGIONS), LEGIONS);
  assert.equal(all.steps.length, 8);
  assert.ok(all.summary);
  assert.equal(all.approval.kind, 'major');
  const pay = buildPlan('把这笔货款付款给供应商', validateTriage({ legions: ['legion-finance'] }, LEGIONS), LEGIONS);
  assert.equal(pay.approval.kind, 'payment');
  const plain = buildPlan('做一份推广投放计划', validateTriage({ legions: ['legion-rd'] }, LEGIONS), LEGIONS);
  assert.equal(plain.approval, null, '准备计划不是对外发布');
});

test('总线脱敏：路径、密钥、手机号、邮箱、证件号、agent 占位符', () => {
  const s = redactText('客户[NAME_1]电话13812345678，邮箱a@b.com，文件 /Users/x/合同.docx，key sk-abcdefghijklmnop1234，身份证110101199003071234');
  assert.doesNotMatch(s, /13812345678|a@b\.com|\/Users|sk-abc|110101199003071234|NAME_1/);
  assert.match(s, /某客户/);
  const bus = new LegionBus();
  const ev = bus.publish('task:received', { taskId: 't-1', title: '联系 13812345678' });
  assert.equal(ev.taskId, 't-1');
  assert.match(ev.title, /手机号/);
  const logo = `data:image/png;base64,${'A'.repeat(200)}`;
  assert.equal(bus.publish('company:changed', { company: { name: 'x', logoImage: logo } }).company.logoImage, logo, '标志图片不被当成密钥抹掉');
});

test('快照：重复 / 乱序事件丢弃，未知任务的事件丢弃，完成计数与上限', () => {
  const st = createState();
  const bus = new LegionBus();
  const evs = [];
  bus.on('event', (e) => evs.push(e));
  bus.publish('legions:changed', { legions: LEGIONS.map(publicLegion) });
  bus.publish('node:done', { taskId: 'ghost', stepId: 's1' });
  bus.publish('task:received', { taskId: 't1', taskNo: 1, title: '审合同', source: 'boss' });
  bus.publish('task:triaged', { taskId: 't1', taskNo: 1, legions: ['legion-legal'], mode: 'single', reason: 'x', via: 'rules' });
  bus.publish('task:planned', { taskId: 't1', taskNo: 1, steps: [{ id: 's1', legionId: 'legion-legal', goal: '审', dependsOn: [] }], summary: false });
  bus.publish('node:dispatched', { taskId: 't1', taskNo: 1, stepId: 's1', machineName: '员工机 A' });
  for (const e of evs) applyEvent(st, e);
  assert.equal(applyEvent(st, evs[3]), false, '重复事件丢弃');
  let s = snapshot(st);
  assert.equal(s.legionLoad['legion-legal'].active, 1);
  assert.equal(s.tasks[0].steps[0].machine, '员工机 A');
  const done = bus.publish('task:done', { taskId: 't1', taskNo: 1, ok: true, summary: '好了' });
  applyEvent(st, done);
  s = snapshot(st);
  assert.equal(s.counters.doneToday, 1);
  assert.equal(s.tasks[0].steps[0].status, 'done');
  for (let i = 2; i < 40; i++) {
    applyEvent(st, bus.publish('task:received', { taskId: `t${i}`, taskNo: i, title: 'x' }));
    applyEvent(st, bus.publish('task:done', { taskId: `t${i}`, taskNo: i, ok: true }));
  }
  assert.ok(snapshot(st).tasks.length <= 20, '已结束任务最多 20 个');
  assert.ok(snapshot(st).feed.length <= 50, '动态最多 50 条');
});

test('公司档案：本地 > 宿主 > 默认；演示模式；显示名推导；身份句', () => {
  assert.equal(resolveProfile({}, []).from, 'default');
  const h = resolveProfile({}, [{ name: '泰途科技有限公司' }]);
  assert.equal(h.from, 'host');
  assert.equal(h.short, '泰途科技');
  assert.equal(h.logo, '泰');
  const l = resolveProfile({ name: '甲乙丙股份有限公司', boss: '张总' }, [{ name: '泰途科技有限公司' }]);
  assert.equal(l.from, 'local');
  assert.equal(l.short, '甲乙丙');
  assert.equal(resolveProfile({ name: 'x'.repeat(100) }).name.length, 40, '字段截断');
  assert.equal(displayProfile(l, true).short, '示例科技');
  assert.match(identityLine(l, LEGIONS[1]), /甲乙丙股份有限公司.*法务部/);
});

test('默认公司 = 北京泰途科技有限公司 + 宿主品牌 logo；换了公司名且没给标志图时不挂默认 logo', () => {
  const logo = 'data:image/png;base64,AAAA';
  const d = resolveProfile({}, [], { defaultLogoImage: logo });
  assert.equal(d.name, '北京泰途科技有限公司');
  assert.equal(d.short, '泰途科技');
  assert.equal(d.logoImage, logo);
  assert.equal(resolveProfile({ boss: '张总' }, [], { defaultLogoImage: logo }).logoImage, logo, '只改老板称呼仍是泰途');
  assert.equal(resolveProfile({ name: '别的公司有限公司' }, [], { defaultLogoImage: logo }).logoImage, undefined);
  assert.equal(resolveProfile({ name: '别的公司有限公司', logoImage: 'data:image/png;base64,BBBB' }, [], { defaultLogoImage: logo }).logoImage, 'data:image/png;base64,BBBB');
  assert.ok(!existsSync(join(DIR, 'resources', 'company-logo.png')), '包里不带任何品牌 logo（白标隔离），标志由宿主 ctx.brand 给');
});

// ── 执行（R3–R9）：假集群 + 假模型 ──
function fakeCluster({ nodes, failNode = null, delay = 20, workbench = null } = {}) {
  const proc = new EventEmitter();
  const caps = new Map(nodes.map((n) => [n.nodeId, []]));
  const calls = [];
  proc.getSelf = () => ({ nodeId: 'master', deploymentRole: 'orchestrator', status: 'running', lanInterfaces: ['192.168.3.60'] });
  proc.getOnlineNodes = () => nodes.map((n) => ({ ...n, status: 'online', roles: [] }));
  proc.dispatchTask = async (d) => {
    calls.push(d);
    if (d.roleId === 'config.get') return { status: 'success', output: { capabilities: caps.get(d.targetNodeId), model: 'm/x' } };
    if (d.roleId === 'config.set') {
      caps.set(d.targetNodeId, d.payload.capabilities);
      return { status: 'success', output: {} };
    }
    if (d.roleId === 'status.report') return { status: 'success', output: { busyAgents: 0, ...(workbench ? { workbench: workbench[d.targetNodeId] } : {}) } };
    if (d.roleId === 'cluster.cancel') return { status: 'success', output: {} };
    if (d.roleId === 'worker.run') {
      if (d.targetNodeId === failNode) throw new Error('目标节点不可用');
      await tick(delay);
      return { status: 'success', output: { text: `${d.targetNodeId} 完成：${d.payload.legionHq.goal}\n价格 199 元` } };
    }
    return { status: 'failed', error: 'unknown' };
  };
  return { proc, calls, caps };
}

function makeRunner({ cluster, llm, placement = { local: [] } } = {}) {
  let place = placement;
  const bus = new LegionBus();
  const state = createState();
  bus.on('event', (e) => applyEvent(state, e));
  const fleet = new Fleet({ proc: () => cluster?.proc || null, readPlacement: () => place, writePlacement: (p) => (place = p), installedIds: () => LEGIONS.map((L) => L.id) });
  const saved = [];
  const runner = new TaskRunner({
    bus,
    legions: () => LEGIONS,
    fleet,
    llm: llm || (async (p) => `本机：${p.slice(0, 10)}`),
    company: () => resolveProfile({ name: '示例科技有限公司' }),
    settings: () => ({ useModelTriage: false }),
    saveTask: (r) => saved.push(r),
  });
  return { bus, state, fleet, runner, saved };
}

test('派活：部门装到员工机（config.set 往返）→ 按负载派 worker.run，跨部门交接带上游产物，汇总后办完', async () => {
  const cluster = fakeCluster({ nodes: [{ nodeId: 'A', host: '192.168.3.61' }, { nodeId: 'B', host: '192.168.3.62' }] });
  const { fleet, runner, state } = makeRunner({ cluster, placement: { local: ['legion-admin'] } });
  await fleet.refresh();
  await fleet.assign('legion-finance', 'A', true);
  await fleet.assign('legion-sales', 'B', true);
  assert.deepEqual(cluster.caps.get('A'), ['legion:legion-finance']);
  const ms = fleet.machines();
  assert.equal(ms.find((m) => m.id === 'A').name, '员工机 A');
  assert.equal(ms.find((m) => m.id === 'A').load.busy, 0, '读到员工机 status.report');

  const { taskId } = runner.submit({ text: '给客户出报价单', forcedLegions: ['legion-sales'] });
  const rec = await until(() => ['done', 'awaiting', 'failed'].includes(runner.get(taskId).status) && runner.get(taskId));
  assert.equal(rec.status, 'awaiting', '报价折扣进老板待办');
  assert.deepEqual(rec.plan.steps.map((s) => s.legionId), ['legion-finance', 'legion-sales']);
  const runs = cluster.calls.filter((c) => c.roleId === 'worker.run');
  assert.deepEqual(runs.map((c) => c.targetNodeId), ['A', 'B']);
  assert.match(runs[1].payload.prompt, /财务部的产出/, '下游提示词带上游产物');
  assert.match(runs[1].payload.prompt, /价格 199 元/);
  assert.equal(Object.keys(runs[0].payload)[0], 'legionHq', 'legionHq 放在 payload 最前（入站历史只截前 300 字）');
  assert.equal(runs[0].timeoutMs, 7 * 60_000, '等结果的上限 = 步骤执行上限 6 分钟 + 1 分钟回传余量（不能比员工机执行上限短）');
  const snap = snapshot(state);
  assert.ok(snap.tasks[0].handoffs.some((x) => x.from === 'legion-finance' && x.to === 'legion-sales'));
  assert.equal(snap.inbox.length, 1);
  runner.confirm(taskId);
  assert.equal(runner.get(taskId).status, 'done');
  assert.equal(snapshot(state).counters.doneToday, 1);
});

test('派活：开跑前机器不可用 → 换机；没有机器承载 → 步骤失败给出原因', async () => {
  const cluster = fakeCluster({ nodes: [{ nodeId: 'A', host: '10.0.0.2' }, { nodeId: 'B', host: '10.0.0.3' }], failNode: 'A' });
  const { fleet, runner } = makeRunner({ cluster });
  await fleet.refresh();
  await fleet.assign('legion-legal', 'A', true);
  await fleet.assign('legion-legal', 'B', true);
  const a = runner.submit({ text: '审一下这份合同', forcedLegions: ['legion-legal'] });
  const ra = await until(() => runner.get(a.taskId).status !== 'running' && runner.get(a.taskId).status !== 'triaging' && runner.get(a.taskId));
  assert.equal(ra.outputs.s1.machine, '员工机 B');

  const b = runner.submit({ text: '招个人', forcedLegions: ['legion-hr'] });
  const rb = await until(() => runner.get(b.taskId).status === 'failed' && runner.get(b.taskId));
  assert.match(rb.error, /没有在线机器承载人事部/);
});

test('重办没办成的部分：员工机执行中掉线 → 步骤失败、下游未执行、不自动重跑；恢复后重办只派失败的步骤', async () => {
  const cluster = fakeCluster({ nodes: [{ nodeId: 'A', host: '10.0.0.2' }, { nodeId: 'B', host: '10.0.0.3' }] });
  const orig = cluster.proc.dispatchTask;
  let crashOnce = true;
  cluster.proc.dispatchTask = async (d) => {
    if (d.roleId === 'worker.run' && d.payload.legionHq.legionId === 'legion-sales' && crashOnce) {
      crashOnce = false;
      cluster.calls.push(d);
      throw new Error('连接在收到结果前关闭'); // 执行中掉线（不是开跑前），不能自动换机重跑
    }
    return orig(d);
  };
  const { fleet, runner, state } = makeRunner({ cluster });
  await fleet.refresh();
  await fleet.assign('legion-sales', 'B', true);
  await fleet.assign('legion-cs', 'B', true);
  const { taskId } = runner.submit({ text: '客户投诉发货延迟怎么处理', forcedLegions: ['legion-sales', 'legion-cs'] });
  const r1 = await until(() => runner.get(taskId).status === 'failed' && runner.get(taskId));
  const steps = r1.plan.steps;
  assert.equal(cluster.calls.filter((c) => c.roleId === 'worker.run').length, 1, '执行中失败不自动重跑');
  assert.ok(steps.some((s) => /未执行/.test(r1.outputs[s.id].error || '')), '下游标「上游失败未执行」');
  assert.throws(() => runner.retryFailed('nope'), /只有没办成/);

  const r = runner.retryFailed(taskId);
  assert.equal(r.steps, steps.length);
  assert.equal(snapshot(state).tasks.find((x) => x.id === taskId).status, 'running', '大屏回到执行中');
  const r2 = await until(() => ['done', 'awaiting'].includes(runner.get(taskId).status) && runner.get(taskId));
  assert.ok(steps.every((s) => r2.outputs[s.id].text), '重办后各步都有产出');
  assert.equal(r2.retries, 1);
  assert.ok(snapshot(state).feed.some((f) => /重办没办成的 2 步/.test(f.text)));
  assert.throws(() => runner.retryFailed(taskId), /只有没办成/, '办完的事不能再重办');
});

test('重办：已交上来的部门成果保留，只重派失败的那步', async () => {
  const cluster = fakeCluster({ nodes: [{ nodeId: 'A', host: '10.0.0.2' }] });
  const { fleet, runner } = makeRunner({ cluster });
  await fleet.refresh();
  await fleet.assign('legion-legal', 'A', true);
  const { taskId } = runner.submit({ text: '审一下这份合同', forcedLegions: ['legion-legal'] });
  await until(() => !['running', 'triaging', 'queued'].includes(runner.get(taskId).status));
  // 构造：两步里一步已交、一步失败（模拟部分失败后整件没办成）
  const t = runner.tasks.get(taskId);
  t.plan.steps = [{ ...t.plan.steps[0], id: 'k1', dependsOn: [] }, { ...t.plan.steps[0], id: 'k2', dependsOn: ['k1'] }];
  t.outputs = { k1: { text: '第一步成果', machine: '员工机 A' }, k2: { error: '连接在收到结果前关闭' } };
  t.status = 'failed';
  const before = cluster.calls.filter((c) => c.roleId === 'worker.run').length;
  assert.equal(runner.retryFailed(taskId).steps, 1);
  const r = await until(() => ['done', 'awaiting'].includes(runner.get(taskId).status) && runner.get(taskId));
  assert.equal(r.outputs.k1.text, '第一步成果', '已有成果不重做');
  assert.equal(cluster.calls.filter((c) => c.roleId === 'worker.run').length - before, 1, '只重派一步');
  assert.match(cluster.calls.at(-1).payload.prompt, /第一步成果/, '重派的那步拿到上游已有成果');
});

test('员工机字母按第一次见到的顺序落盘：主控重启（新 Fleet）后同一台还叫原来的名字；新机器接在后面', async () => {
  let place = { local: [] };
  const mk = (nodes) => {
    const cluster = fakeCluster({ nodes });
    return new Fleet({ proc: () => cluster.proc, readPlacement: () => place, writePlacement: (p) => (place = p), installedIds: () => LEGIONS.map((L) => L.id) });
  };
  const f1 = mk([{ nodeId: 'X', host: '10.0.0.2' }, { nodeId: 'Y', host: '10.0.0.3' }]);
  await f1.refresh();
  const name = (f, id) => f.machines().find((m) => m.id === id).name;
  assert.equal(name(f1, 'X'), '员工机 A');
  assert.equal(name(f1, 'Y'), '员工机 B');
  const f2 = mk([{ nodeId: 'Y', host: '10.0.0.3' }, { nodeId: 'Z', host: '10.0.0.4' }, { nodeId: 'X', host: '10.0.0.2' }]); // 重启后上线顺序变了
  await f2.refresh();
  assert.equal(name(f2, 'X'), '员工机 A');
  assert.equal(name(f2, 'Y'), '员工机 B');
  assert.equal(name(f2, 'Z'), '员工机 C');
});

test('步骤报错翻成人话：RPC 超时 / 连接断开（原文里的节点 id 会被脱敏成「[密钥]」）', () => {
  const { humanizeStepError } = require('./runner.cjs');
  assert.equal(humanizeStepError('RPC 超时（420000ms） taskId=t-1 → tc-abc', '员工机 B'), '员工机 B在 7 分钟内没交回结果（模型太慢或卡住），这一步没办完');
  assert.match(humanizeStepError('连接在收到结果前关闭', '员工机 A'), /员工机 A连接断开/);
  assert.equal(humanizeStepError('员工机没有返回内容', '员工机 A'), '员工机没有返回内容');
});

test('并发：三件事同时下（单部门 / 双部门 / 全公司），互不阻塞，各自回到各自任务', async () => {
  const { runner } = makeRunner({ llm: async (p) => { await tick(15); return `ok ${p.length}`; } }); // 单机：全部本机
  const ids = [
    runner.submit({ text: '审合同', forcedLegions: ['legion-legal'] }).taskId,
    runner.submit({ text: '出报价', forcedLegions: ['legion-finance', 'legion-sales'] }).taskId,
    runner.submit({ text: '下季度新品上市，全公司全面准备' }).taskId,
  ];
  const t0 = Date.now();
  await until(() => ids.every((id) => ['done', 'awaiting', 'failed'].includes(runner.get(id).status)), 5000);
  assert.ok(Date.now() - t0 < 2000);
  assert.equal(runner.get(ids[2]).plan.steps.length, 8);
  assert.equal(runner.get(ids[2]).status, 'awaiting');
  assert.ok(ids.every((id) => runner.get(id).status !== 'failed'));
});

test('老板驳回：带意见重做汇总后再交确认；中止：发 task:done cancelled', async () => {
  const prompts = [];
  const { runner } = makeRunner({ llm: async (p) => { prompts.push(p); return 'ok'; } });
  const { taskId } = runner.submit({ text: '下季度新品上市，全公司全面准备' });
  await until(() => runner.get(taskId).status === 'awaiting');
  runner.reject(taskId, '预算压到 50 万以内');
  await until(() => runner.get(taskId).status === 'awaiting' && runner.get(taskId).rejects === 1);
  assert.match(prompts[prompts.length - 1], /预算压到 50 万以内/);
  runner.cancel(taskId);
  assert.equal(runner.get(taskId).status, 'cancelled');
});

test('例行事务：到点只触发一次；每周 / 每月最后一天 / 季度', () => {
  const fired = [];
  let store = { enabled: { 'daily-report': true, 'month-close': true } };
  const at = (s) => () => new Date(s);
  const sch = new RoutineScheduler({ read: () => store, write: (s) => (store = s), fire: (r) => fired.push(r.id), now: at('2026-10-22T08:30:10') });
  assert.deepEqual(sch.tick(), ['daily-report']);
  assert.deepEqual(sch.tick(), [], '同一天不重复');
  assert.equal(dueKey({ kind: 'monthly', day: 'last', time: '16:00' }, new Date('2026-10-31T16:00:00')), '2026-10-31');
  assert.equal(dueKey({ kind: 'monthly', day: 'last', time: '16:00' }, new Date('2026-10-30T16:00:00')), null);
  assert.equal(dueKey({ kind: 'weekly', weekday: 4, time: '09:00' }, new Date('2026-10-22T09:00:00')), '2026-10-22'); // 周四
  assert.equal(dueKey({ kind: 'monthly', day: 'last', time: '15:00', months: [3, 6, 9, 12] }, new Date('2026-10-31T15:00:00')), null);
  assert.equal(LIBRARY.length, 9);
});

test('内置剧本合法，部门 id 都存在', () => {
  const scripts = loadScripts(join(DIR, 'resources', 'scripts'));
  assert.equal(scripts.length, 4);
  const ids = new Set(LEGIONS.map((L) => L.id));
  for (const s of scripts) for (const it of s.items) for (const l of it.legions || []) assert.ok(ids.has(l), `${s.id}: ${l}`);
  assert.throws(() => validateScript({ id: 'x1', name: 'x', items: [{ at: 5, text: 'a' }, { at: 1, text: 'b' }] }), /升序/);
});

test('录制：按行写 JSONL、列出与读回', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lhq-rec-'));
  const bus = new LegionBus();
  bus.recorder = new Recorder(dir);
  bus.publish('task:received', { taskId: 't1', title: 'a' });
  bus.publish('task:done', { taskId: 't1', ok: true });
  const [f] = bus.recorder.list();
  assert.equal(f.events, 2);
  assert.deepEqual(bus.recorder.read(f.name).map((e) => e.type), ['task:received', 'task:done']);
  assert.throws(() => bus.recorder.read('../x.jsonl'));
});

test('大屏服务：无口令 401、快照、SSE 推送、下令、换口令', async () => {
  const bus = new LegionBus();
  const state = createState();
  bus.on('event', (e) => applyEvent(state, e));
  const cmds = [];
  const srv = new ScreenServer({
    bus,
    getState: () => snapshot(state),
    pages: () => ({ page: '<html>screen</html>', remote: '<html>remote</html>' }),
    onCommand: (b) => {
      cmds.push(b.text);
      return { taskId: 't9', no: 9 };
    },
    onConfirm: () => ({ ok: true }),
    onCompany: () => ({}),
  });
  const st = await srv.start({ port: 18240, host: '127.0.0.1' });
  try {
    const base = `http://127.0.0.1:${st.port}`;
    assert.equal((await fetch(`${base}/api/state`)).status, 401);
    assert.equal((await fetch(`${base}/?t=wrong`)).status, 401);
    assert.equal((await fetch(`${base}/?t=${st.token}`)).status, 200);
    const s = await (await fetch(`${base}/api/state?t=${st.token}`)).json();
    assert.deepEqual(s.tasks, []);
    const r = await fetch(`${base}/api/command?t=${st.token}`, { method: 'POST', body: JSON.stringify({ text: '审合同' }) });
    assert.deepEqual(await r.json(), { taskId: 't9', no: 9 });
    assert.deepEqual(cmds, ['审合同']);
    // SSE
    const ac = new AbortController();
    const res = await fetch(`${base}/api/events?t=${st.token}`, { signal: ac.signal });
    const reader = res.body.getReader();
    let text = '';
    const read = async (re) => {
      while (!re.test(text)) text += new TextDecoder().decode((await reader.read()).value);
    };
    await read(/event: state/);
    await until(() => srv.status().viewers === 1);
    bus.publish('task:received', { taskId: 't1', taskNo: 1, title: '新任务' });
    await read(/event: ev[\s\S]*task:received/);
    ac.abort();
    await until(() => srv.status().viewers === 0);
    const old = st.token;
    srv.rotateToken();
    assert.equal((await fetch(`${base}/api/state?t=${old}`)).status, 401);
  } finally {
    await srv.stop();
  }
  assert.equal(srv.status().running, false);
});

test('大屏地址：跳过代理 fake-IP 段（198.18/15）与链路本地、内网段在前、VPN 隧道网卡排最后', () => {
  const { lanAddresses } = require(join(DIR, 'src/main/screenServer.cjs'));
  const v4 = (address, internal = false) => ({ family: 'IPv4', address, internal });
  const got = lanAddresses({ lo0: [v4('127.0.0.1', true)], utun7: [v4('198.18.0.1')], utun3: [v4('10.8.0.2')], en0: [v4('169.254.3.1'), v4('172.16.0.9')], en1: [v4('192.168.3.60')] });
  assert.deepEqual(got.map((x) => x.address), ['192.168.3.60', '172.16.0.9', '10.8.0.2']);
});

test('二维码遥控地址：主控本机全屏窗口走 127.0.0.1 时换成局域网地址（手机连 127.0.0.1 打不开）', () => {
  const { remoteQrUrl } = require(join(DIR, 'src/main/screenServer.cjs'));
  const lan = [{ name: 'en1', address: '192.168.3.60' }];
  assert.equal(remoteQrUrl('127.0.0.1:8240', 'tk', lan), 'http://192.168.3.60:8240/remote?t=tk');
  assert.equal(remoteQrUrl('localhost:8240', 'tk', lan), 'http://192.168.3.60:8240/remote?t=tk');
  assert.equal(remoteQrUrl('192.168.3.60:8240', 'tk', lan), 'http://192.168.3.60:8240/remote?t=tk');
  assert.equal(remoteQrUrl('10.0.0.5:8241', 'tk', lan), 'http://10.0.0.5:8241/remote?t=tk', '会场用别的地址打开时照它');
  assert.equal(remoteQrUrl('127.0.0.1:8240', 'tk', []), 'http://127.0.0.1:8240/remote?t=tk', '没有局域网地址时只能照旧');
});

test('大屏服务：端口被占顺延', async () => {
  const mk = () => new ScreenServer({ bus: new LegionBus(), getState: () => ({}), pages: () => ({ page: '', remote: '' }), onCommand() {}, onConfirm() {}, onCompany() {} });
  const a = mk();
  const b = mk();
  const sa = await a.start({ port: 18260, host: '127.0.0.1' });
  const sb = await b.start({ port: 18260, host: '127.0.0.1' });
  assert.equal(sb.port, sa.port + 1);
  await a.stop();
  await b.stop();
});

test('子机视角：订阅入站任务，按 legionHq 显示部门与目标；控制面消息不进列表', () => {
  const proc = new EventEmitter();
  const dir = mkdtempSync(join(tmpdir(), 'lhq-emp-'));
  writeFileSync(join(dir, 'employee-profile.json'), JSON.stringify({ capabilities: ['frontend', 'legion:legion-legal', 'legion:legion-finance'] }));
  const changes = [];
  const w = new EmployeeWatch({ proc: () => proc, profilePath: () => join(dir, 'employee-profile.json'), onChange: (s) => changes.push(s) });
  w.start();
  proc.emit('task:received', { taskId: 'x1', roleId: 'status.report', payload: {} });
  proc.emit('task:received', { taskId: 'x2', roleId: 'worker.run', payload: { legionHq: { taskNo: 3, title: '审合同', legionId: 'legion-legal', legionName: '法务部', goal: '逐条审查', company: '示例科技' }, prompt: '...' } });
  let s = w.snapshot();
  assert.deepEqual(s.hosted, ['legion-legal', 'legion-finance']);
  assert.equal(s.running.length, 1);
  assert.equal(s.running[0].goal, '逐条审查');
  assert.equal(s.company, '示例科技');
  proc.emit('task:result', { taskId: 'x2', status: 'success', durationMs: 1200 });
  s = w.snapshot();
  assert.equal(s.running.length, 0);
  assert.equal(s.recent[0].status, 'done');
  w.stop();
  assert.equal(proc.listenerCount('task:received'), 0);
});

test('activate：用假 ctx 跑通入口（无宿主 deps = 单机、无模型）', async () => {
  const dataRoot = mkdtempSync(join(tmpdir(), 'lhq-data-'));
  const handlers = new Map();
  const emitted = [];
  const ctx = {
    id: 'workbench-legion-hq',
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
    packagePath: (rel) => join(DIR, rel),
    handle: (a, fn) => handlers.set(a, fn),
    emit: (e, p) => emitted.push([e, p]),
    brand: { id: 'tuai', name: 'TuAI', logoPath: join(dataRoot, 'brand-logo.png') },
  };
  writeFileSync(ctx.brand.logoPath, Buffer.from('fake-png'));
  const mod = require('./index.cjs');
  // 这些用例测真实运行：先关掉默认开启的演示模式

  ctx.writeJson('legion-hq/settings.json', { ...ctx.readJson('legion-hq/settings.json', {}), demoRun: false });

  await mod.activate(ctx);
  try {
    const info = await handlers.get('info')();
    assert.equal(info.mode, 'standalone');
    assert.equal(info.legions.length, 8);
    assert.equal(info.hasModel, false);
    assert.equal((await handlers.get('company.get')()).profile.logoImage, `data:image/png;base64,${Buffer.from('fake-png').toString('base64')}`, '默认公司标志 = 宿主品牌 logo');
    await handlers.get('company.save')({ name: '甲乙丙有限公司', boss: '李总' });
    assert.equal((await handlers.get('company.get')()).display.short, '甲乙丙');
    const { taskId } = await handlers.get('command')({ text: '审一下这份合同' });
    await until(() => handlers.get('tasks.get')({ taskId }).status === 'failed');
    assert.match(handlers.get('tasks.get')({ taskId }).error, /模型不可用/, '没有模型时如实失败，不编造结果');
    const scr = await handlers.get('screen.start')({ port: 18280 });
    assert.ok(scr.running);
    const page = await fetch(`http://127.0.0.1:${scr.port}/?t=${scr.token}`);
    assert.match(await page.text(), /运营中心/);
    assert.ok((await handlers.get('coverage')()).items.length === 39);
    assert.ok(emitted.some(([e]) => e === 'event'));
  } finally {
    await mod.deactivate();
  }
});

// ── 2026-10-22 第二轮：二维码 / 资料包 / 来信 / 调优表 / 成本看板 / 考卷 / 员工机进度 ──
const { encode, toSvg } = require('./qr.cjs');
const X = require('./extras.cjs');

test('二维码：与 npm qrcode 逐模块一致（qiye-app 在旁边时比对），版本随长度增长，SVG 可生成', () => {
  const urls = ['http://192.168.3.60:8240/?t=0a49464813b06a292093427f', 'http://10.0.0.8:8241/remote?t=' + 'f'.repeat(24), '中文 http://x.cn', 'z'.repeat(190)];
  for (const u of urls) {
    const q = encode(u);
    assert.equal(q.size, q.version * 4 + 17);
    assert.ok(q.version >= 1 && q.version <= 10);
  }
  assert.ok(encode('a').version < encode('a'.repeat(150)).version);
  assert.match(toSvg(urls[0]), /^<svg [^>]*viewBox="0 0 \d+ \d+"/);
  assert.throws(() => encode('x'.repeat(400)), /太长/);
  let QR = null;
  try {
    QR = createRequire(join(SOLUTIONS_DIR, '..', '..', 'totalclaw-qiye-app', 'package.json'))('qrcode');
  } catch {
    QR = null; // 方案仓库单独克隆时没有参照库，跳过比对
  }
  if (!QR) return;
  for (const u of urls) {
    for (let mask = 0; mask < 8; mask++) {
      const m = encode(u, { mask });
      const r = QR.create([{ data: u, mode: 'byte' }], { errorCorrectionLevel: 'M', maskPattern: mask, version: m.version });
      const { size, data } = r.modules;
      let diff = 0;
      for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) if (!!data[i * size + j] !== m.modules[i][j]) diff++;
      assert.equal(diff, 0, `${u.slice(0, 20)} mask ${mask}`);
    }
    assert.equal(encode(u).mask, QR.create([{ data: u, mode: 'byte' }], { errorCorrectionLevel: 'M', version: encode(u).version }).maskPattern, '自动选的掩码一致');
  }
});

test('演示资料包：读全部 md、截断在上限内', () => {
  const t = X.loadDemoPack(join(DIR, 'resources', 'demo-pack'));
  assert.match(t, /示例科技/);
  assert.match(t, /186 元/);
  assert.ok(t.length <= 3300);
  assert.equal(X.loadDemoPack('/nonexistent'), '');
});

test('来信：.eml（base64 / quoted-printable / multipart / RFC2047 主题）与 .txt 解析；文件夹按名称 + 修改时间去重', () => {
  const b64 = Buffer.from('您好，请报 500 台 X1 的价格。', 'utf8').toString('base64');
  const eml1 = `From: =?UTF-8?B?${Buffer.from('华东经销商', 'utf8').toString('base64')}?= <a@b.com>\r\nSubject: =?UTF-8?B?${Buffer.from('询价：X1', 'utf8').toString('base64')}?=\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${b64}\r\n`;
  const m1 = X.parseMailFile(eml1, 'a.eml');
  assert.equal(m1.subject, '询价：X1');
  assert.match(m1.from, /华东经销商/);
  assert.match(m1.body, /500 台 X1/);
  const eml2 = 'Subject: invoice\r\nContent-Type: multipart/alternative; boundary="BB"\r\n\r\n--BB\r\nContent-Type: text/html\r\n\r\n<p>x</p>\r\n--BB\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Transfer-Encoding: quoted-printable\r\n\r\n=E5=8F=91=E7=A5=A8=E5=82=AC=E5=BC=80\r\n--BB--\r\n';
  assert.equal(X.parseMailFile(eml2, 'b.eml').body, '发票催开');
  assert.equal(X.parseMailFile('# 简历投递\n\n应聘区域销售', 'c.md').subject, '简历投递');
  const dir = mkdtempSync(join(tmpdir(), 'lhq-mail-'));
  writeFileSync(join(dir, 'a.eml'), eml1);
  writeFileSync(join(dir, 'skip.pdf'), 'x');
  const seen = new Set();
  const first = X.scanMailFolder(dir, seen);
  assert.equal(first.length, 1);
  seen.add(first[0].key);
  assert.equal(X.scanMailFolder(dir, seen).length, 0, '同一文件不重复');
  const task = X.mailToTask(m1);
  assert.equal(task.source, 'mail');
  assert.match(task.title, /^来信/);
});

test('调优表 / 成本看板 / 考卷汇总', () => {
  const now = Date.now();
  const tasks = [
    { no: 1, title: 'a', createdAt: now - 5000, finishedAt: now, plan: { steps: [{ id: 's1', legionId: 'legion-legal', goal: '审' }, { id: 's2', legionId: 'legion-finance', goal: '算' }] }, outputs: { s1: { text: 'x'.repeat(100), machine: 'A', ms: 3000 }, s2: { error: 'boom', machine: 'B' } } },
    { no: 2, title: 'b', createdAt: now - 99_999_999, finishedAt: now - 99_999_000, plan: { steps: [] }, outputs: {} },
  ];
  const r = X.tuningRows(tasks, now - 10_000);
  assert.equal(r.rows.length, 2);
  assert.equal(r.tasks, 1);
  assert.equal(r.slowest[0].ms, 3000);
  const c = X.costBoard(tasks, LEGIONS, { tokensPerChar: 2, yuanPer1kTokens: 1, minutesPerStep: 60, hourlyWage: 100 });
  const legal = c.rows.find((x) => x.legionId === 'legion-legal');
  assert.deepEqual([legal.steps, legal.tokens, legal.modelCost, legal.laborCost], [1, 200, 0.2, 100]);
  assert.equal(c.rows.find((x) => x.legionId === 'legion-finance').steps, 0, '失败的步骤不计');
  assert.match(c.note, /估算/);
  const exam = JSON.parse(readFileSync(join(DIR, 'resources', 'opc-exam.json'), 'utf8'));
  const coverage = JSON.parse(readFileSync(join(DIR, 'resources', 'coverage.json'), 'utf8'));
  assert.equal(exam.items.length, 39);
  assert.deepEqual(new Set(exam.items.map((q) => q.coverageId)).size, 39, '一题对应能力地图一项');
  for (const q of exam.items) assert.ok(q.checks.length >= 3 && q.checks.length <= 6, q.id);
  const rep = X.examReport(exam, { q01: { verdict: 'pass', checks: [true, true, true] }, q02: { verdict: 'partial' }, q03: { verdict: 'fail' } }, coverage);
  assert.deepEqual([rep.answered, rep.count.pass, rep.count.partial, rep.count.fail, rep.count.todo], [3, 1, 1, 1, 36]);
  assert.match(rep.markdown, /未全部作答，结论不成立/);
  assert.deepEqual(rep.gaps.map((g) => g.id), ['q03', 'q02'], '不通过排在部分通过前面');
  assert.match(rep.markdown, /缺口排序[\s\S]*已知缺口（考卷外）：客户跟进/);
});

test('机器列表只算员工机（另一台主控不承载部门）；员工机回传的执行阶段转成步骤进度', async () => {
  const cluster = fakeCluster({ nodes: [{ nodeId: 'A', host: '10.0.0.2' }, { nodeId: 'boss2', host: '10.0.0.3' }], delay: 80 });
  const realNodes = cluster.proc.getOnlineNodes;
  cluster.proc.getOnlineNodes = () => realNodes().map((n) => (n.nodeId === 'boss2' ? { ...n, roles: ['orchestrator'] } : { ...n, roles: ['employee'] }));
  const { fleet, runner, state } = makeRunner({ cluster });
  await fleet.refresh();
  assert.deepEqual(fleet.machines().filter((m) => !m.local).map((m) => m.id), ['A']);
  await fleet.assign('legion-legal', 'A', true);
  // 不用「审合同」：它命中合同审查工作流，最后进老板待办，不会自己办完
  const { taskId } = runner.submit({ text: '看看这条保密条款', forcedLegions: ['legion-legal'] });
  const dispatchId = await until(() => [...runner.dispatches.keys()][0]);
  assert.equal(runner.onRemoteProgress(dispatchId, '调用工具：读文件'), true);
  assert.equal(runner.onRemoteProgress('nope', 'x'), false, '不是本中心派出去的不认');
  const t = snapshot(state).tasks.find((x) => x.id === taskId);
  assert.equal(t.steps[0].phase, '调用工具：读文件');
  await until(() => runner.get(taskId).status === 'done');
  assert.equal(runner.dispatches.size, 0, '派发结束后映射清掉');
});

test('activate：资料包进提示词、来信文件夹、导出 Word、考卷、成本看板、调优表', async () => {
  const dataRoot = mkdtempSync(join(tmpdir(), 'lhq-data2-'));
  const handlers = new Map();
  const ctx = {
    id: 'workbench-legion-hq', version: '1.0.0', appVersion: '2.0.5', log: { info() {}, warn() {} },
    dataPath: (rel) => join(dataRoot, rel),
    readJson: (rel, fb) => { try { return JSON.parse(readFileSync(join(dataRoot, rel), 'utf8')); } catch { return fb; } },
    writeJson: (rel, v) => { mkdirSync(join(dataRoot, rel, '..'), { recursive: true }); writeFileSync(join(dataRoot, rel), JSON.stringify(v)); },
    packagePath: (rel) => join(DIR, rel), handle: (a, fn) => handlers.set(a, fn), emit: () => {},
  };
  const mod = require('./index.cjs');
  // 这些用例测真实运行：先关掉默认开启的演示模式

  ctx.writeJson('legion-hq/settings.json', { ...ctx.readJson('legion-hq/settings.json', {}), demoRun: false });

  await mod.activate(ctx);
  try {
    await handlers.get('settings.save')({ demoPack: true });
    const mailDir = mkdtempSync(join(tmpdir(), 'lhq-inbox-'));
    writeFileSync(join(mailDir, '询价.txt'), '询价\n请报 500 台 X1');
    ctx.writeJson('legion-hq/settings.json', { ...ctx.readJson('legion-hq/settings.json', {}), mailFolder: mailDir });
    const made = handlers.get('mail.scanNow')().made;
    assert.equal(made.length, 1);
    assert.equal(handlers.get('mail.scanNow')().made.length, 0);
    const rec = await until(() => { const r = handlers.get('tasks.get')({ taskId: made[0].taskId }); return r && ['failed', 'done'].includes(r.status) && r; });
    assert.equal(rec.source, 'mail');
    const ex = await handlers.get('tasks.export')({ taskId: rec.id });
    assert.ok(readFileSync(ex.path).length > 500);
    await handlers.get('settings.save')({ demoPack: false });
    const run = handlers.get('exam.run')({ id: 'q10' });
    assert.ok(run.taskId);
    assert.equal(run.demoPackOn, true, '考卷作答自动开启演示资料包');
    assert.equal((await handlers.get('info')()).settings.demoPack, true);
    assert.equal(handlers.get('exam.run')({ id: 'q10' }).demoPackOn, false);
    handlers.get('exam.score')({ id: 'q10', verdict: 'partial', checks: [true, false, true], note: '底价对' });
    const rep = handlers.get('exam.report')();
    assert.equal(rep.count.partial, 1);
    assert.ok((await handlers.get('exam.export')()).path.endsWith('opc-coverage-report.md'));
    assert.ok(handlers.get('cost.board')().rows.length === 8);
    assert.ok(Array.isArray(handlers.get('director.report')({ since: 1 }).rows));
  } finally {
    await mod.deactivate();
  }
});

test('打开「同时发到老板 IM」：拍板 / 例行办完经宿主 pushToImOwner 发给机主，带公司简称', async () => {
  const sent = [];
  const Module = createRequire(import.meta.url)('node:module');
  const origLoad = Module._load;
  Module._load = function (req, ...rest) {
    if (req === 'host:apps/desktop-shell/src/main/services/imRunLink.ts') return { pushToImOwner: async (text) => (sent.push(text), true) };
    if (req === 'host:apps/desktop-shell/src/main/services/workbenchLlm.ts') return { createWorkbenchLlm: () => ({ llm: async () => ({ text: '已审：第 5 条违约金偏高，建议调整为 10%。' }) }) };
    return origLoad.call(this, req, ...rest);
  };
  const dataRoot = mkdtempSync(join(tmpdir(), 'lhq-im-'));
  const handlers = new Map();
  const ctx = {
    id: 'workbench-legion-hq', version: '1.0.0', appVersion: '2.0.5', log: { info() {}, warn() {} },
    dataPath: (rel) => join(dataRoot, rel),
    readJson: (rel, fb) => { try { return JSON.parse(readFileSync(join(dataRoot, rel), 'utf8')); } catch { return fb; } },
    writeJson: (rel, v) => { mkdirSync(join(dataRoot, rel, '..'), { recursive: true }); writeFileSync(join(dataRoot, rel), JSON.stringify(v)); },
    packagePath: (rel) => join(DIR, rel), handle: (a, fn) => handlers.set(a, fn), emit: () => {},
  };
  const path = require.resolve('./index.cjs');
  delete require.cache[path];
  const mod = require('./index.cjs');
  try {
    ctx.host = { deps: {} };
    // 这些用例测真实运行：先关掉默认开启的演示模式

    ctx.writeJson('legion-hq/settings.json', { ...ctx.readJson('legion-hq/settings.json', {}), demoRun: false });

    await mod.activate(ctx);
    assert.equal(handlers.get('info')().settings.imPushAvailable, true);
    await handlers.get('settings.save')({ imPush: true, notify: false });
    const rid = handlers.get('routines.list')()[0].id;
    await handlers.get('routines.runNow')({ id: rid });
    await until(() => sent.length > 0, 20000);
    assert.match(sent[0], /^【泰途科技】例行事务完成：/);
  } finally {
    await mod.deactivate();
    Module._load = origLoad;
    delete require.cache[path];
  }
});

test('L12 部门专用模型 / key：只随派往员工机的那一步走，放在 payload 最后；本机步骤只换模型', async () => {
  const cluster = fakeCluster({ nodes: [{ nodeId: 'A', host: '10.0.0.2' }] });
  const { fleet, runner } = makeRunner({ cluster });
  const llmCalls = [];
  runner.llm = async (p, o) => (llmCalls.push(o), '本机产出');
  runner.legionKeys = (id) => ({ 'legion-legal': { provider: 'deepseek', apiKey: 'sk-legal', model: 'deepseek/deepseek-chat' }, 'legion-finance': { provider: 'deepseek', apiKey: 'sk-fin', model: 'm-fin' } })[id] || null;
  await fleet.refresh();
  await fleet.assign('legion-legal', 'A', true);
  await fleet.assign('legion-finance', 'local', true);
  const a = runner.submit({ text: '看看保密条款', forcedLegions: ['legion-legal'] });
  await until(() => runner.get(a.taskId).status === 'done');
  const w = cluster.calls.find((c) => c.roleId === 'worker.run');
  assert.deepEqual(w.payload.credential, { provider: 'deepseek', apiKey: 'sk-legal' });
  assert.equal(w.payload.model, 'deepseek/deepseek-chat');
  assert.equal(Object.keys(w.payload).pop(), 'credential', '放最后，入站预览截前 300 字截不到');
  const b = runner.submit({ text: '算一下成本', forcedLegions: ['legion-finance'] });
  await until(() => ['done', 'awaiting'].includes(runner.get(b.taskId).status));
  assert.equal(llmCalls[0].model, 'm-fin');
  assert.equal(llmCalls[0].credential, undefined, '主控本机步骤不带专用 key');
});

test('L12 legionKeys.set / list：界面只拿打码后的 key；不改 key 时保留原 key；全空即删除', async () => {
  const dataRoot = mkdtempSync(join(tmpdir(), 'lhq-keys-'));
  const handlers = new Map();
  const ctx = {
    id: 'workbench-legion-hq', version: '1.0.0', appVersion: '2.0.5', log: { info() {}, warn() {} },
    dataPath: (rel) => join(dataRoot, rel),
    readJson: (rel, fb) => { try { return JSON.parse(readFileSync(join(dataRoot, rel), 'utf8')); } catch { return fb; } },
    writeJson: (rel, v) => { mkdirSync(join(dataRoot, rel, '..'), { recursive: true }); writeFileSync(join(dataRoot, rel), JSON.stringify(v)); },
    packagePath: (rel) => join(DIR, rel), handle: (a, fn) => handlers.set(a, fn), emit: () => {},
  };
  const mod = require('./index.cjs');
  // 这些用例测真实运行：先关掉默认开启的演示模式

  ctx.writeJson('legion-hq/settings.json', { ...ctx.readJson('legion-hq/settings.json', {}), demoRun: false });

  await mod.activate(ctx);
  try {
    handlers.get('legionKeys.set')({ legionId: 'legion-legal', provider: 'deepseek', apiKey: 'sk-abcdefgh1234', model: 'm' });
    let row = handlers.get('legionKeys.list')().find((k) => k.legionId === 'legion-legal');
    assert.equal(row.key, 'sk-…1234');
    assert.ok(!JSON.stringify(handlers.get('legionKeys.list')()).includes('abcdefgh'));
    handlers.get('legionKeys.set')({ legionId: 'legion-legal', provider: 'deepseek', model: 'm2' });
    assert.equal(ctx.readJson('legion-hq/legion-keys.json', {})['legion-legal'].apiKey, 'sk-abcdefgh1234');
    assert.throws(() => handlers.get('legionKeys.set')({ legionId: 'legion-legal', apiKey: 'x', provider: '' }), /服务商/);
    assert.throws(() => handlers.get('legionKeys.set')({ legionId: 'legion-legal', provider: 'p', baseUrl: 'ftp://x' }), /http/);
    handlers.get('legionKeys.set')({ legionId: 'legion-legal', provider: '', model: '', baseUrl: '', apiKey: '' });
    row = handlers.get('legionKeys.list')().find((k) => k.legionId === 'legion-legal');
    assert.equal(row.hasKey, false);
  } finally {
    await mod.deactivate();
  }
});

test('O6 公司邮箱来信：开关打开后，宿主收件箱新到的真实邮件成为来信任务；模拟数据 / 其它通道 / 重复不收；关掉不收', async () => {
  const { EventEmitter } = await import('node:events');
  const intake = new EventEmitter();
  const dataRoot = mkdtempSync(join(tmpdir(), 'lhq-mbox-'));
  const handlers = new Map();
  const ctx = {
    id: 'workbench-legion-hq', version: '1.0.0', appVersion: '2.0.5', log: { info() {}, warn() {} },
    host: { deps: { intakeService: intake, mailIntakeProc: { getStatus: () => ({ channel: 'email', state: 'ready', detail: '' }) } } },
    dataPath: (rel) => join(dataRoot, rel),
    readJson: (rel, fb) => { try { return JSON.parse(readFileSync(join(dataRoot, rel), 'utf8')); } catch { return fb; } },
    writeJson: (rel, v) => { mkdirSync(join(dataRoot, rel, '..'), { recursive: true }); writeFileSync(join(dataRoot, rel), JSON.stringify(v)); },
    packagePath: (rel) => join(DIR, rel), handle: (a, fn) => handlers.set(a, fn), emit: () => {},
  };
  const mod = require('./index.cjs');
  // 这些用例测真实运行：先关掉默认开启的演示模式

  ctx.writeJson('legion-hq/settings.json', { ...ctx.readJson('legion-hq/settings.json', {}), demoRun: false });

  await mod.activate(ctx);
  try {
    const mail = { id: 'it-1', channel: 'email', simulated: false, from: { name: '华东经销商', address: 'a@b.com' }, subject: '询价 X1', body: '请报 500 台价格' };
    intake.emit('item-added', mail);
    assert.equal(handlers.get('tasks.list')().length, 0, '默认关');
    const s = handlers.get('info')().settings;
    assert.deepEqual([s.mailboxAvailable, s.mailboxStatus.state], [true, 'ready']);
    await handlers.get('settings.save')({ mailboxIntake: true });
    intake.emit('item-added', mail);
    intake.emit('item-added', mail);
    intake.emit('item-added', { ...mail, id: 'it-2', simulated: true });
    intake.emit('item-added', { ...mail, id: 'it-3', channel: 'whatsapp' });
    const list = await until(() => { const l = handlers.get('tasks.list')(); return l.length && l; });
    await tick(50);
    assert.equal(handlers.get('tasks.list')().length, 1);
    assert.equal(list[0].source, 'mail');
    assert.match(list[0].title, /华东经销商.*询价 X1/);
  } finally {
    await mod.deactivate();
  }
  assert.equal(intake.listenerCount('item-added'), 0, '停用时取消订阅');
});

test('LG7 / HR7 员工机回报的工作台细步骤进机器负载（字段清洗）', async () => {
  const cluster = fakeCluster({ nodes: [{ nodeId: 'A', host: '10.0.0.2' }], workbench: { A: [{ key: 'hr:j1:筛选', legionId: 'legion-hr', label: '筛选', done: 37, total: 100, ageMs: 5 }, { legionId: '' }, 'junk'] } });
  const { fleet } = makeRunner({ cluster });
  const ms = await fleet.refresh({ force: true });
  assert.deepEqual(ms.find((m) => m.id === 'A').load.workbench, [{ legionId: 'legion-hr', label: '筛选', done: 37, total: 100 }]);
});

test('L3 勾选承载后让员工机装部门方案包（后台进行）；状态回读；旧版员工机标「不支持」；可卸包', async () => {
  const cluster = fakeCluster({ nodes: [{ nodeId: 'A', host: '10.0.0.2' }, { nodeId: 'OLD', host: '10.0.0.3' }] });
  const installed = new Set();
  const orig = cluster.proc.dispatchTask;
  cluster.proc.dispatchTask = async (d) => {
    if (d.roleId === 'legion.install') {
      if (d.targetNodeId === 'OLD') return { status: 'failed', error: '未知 roleId: legion.install' };
      d.payload.ids.forEach((id) => installed.add(id));
      return { status: 'success', output: { items: d.payload.ids.map((id) => ({ id, ok: true, status: 'installed' })) } };
    }
    if (d.roleId === 'legion.uninstall') {
      d.payload.ids.forEach((id) => installed.delete(id));
      return { status: 'success', output: { items: d.payload.ids.map((id) => ({ id, ok: true })) } };
    }
    if (d.roleId === 'status.report') return { status: 'success', output: { busyAgents: 0, installedLegions: d.targetNodeId === 'A' ? [...installed] : undefined } };
    return orig(d);
  };
  const { fleet } = makeRunner({ cluster });
  await fleet.refresh();
  await fleet.assign('legion-legal', 'A', true);
  await fleet.assign('legion-legal', 'OLD', true);
  await until(() => fleet.machines().find((m) => m.id === 'A').packages['legion-legal'] === 'installed');
  await until(() => fleet.machines().find((m) => m.id === 'OLD').packages['legion-legal'] === 'unsupported');
  assert.ok(installed.has('legion-legal'));
  await fleet.assign('legion-legal', 'A', false);
  assert.ok(installed.has('legion-legal'), '撤出承载不卸包');
  const st = await fleet.installPackage('A', 'legion-legal', true);
  assert.equal(st.state, 'removed');
  assert.equal(fleet.machines().find((m) => m.id === 'A').packages['legion-legal'], 'removed');
});

test('E1 宿主工作流事件进大屏动态：开始 / 派到员工机（带部门颜色）/ 回落本机 / 完成；token 流不进', async () => {
  const { EventEmitter } = await import('node:events');
  const wf = new EventEmitter();
  const Module = createRequire(import.meta.url)('node:module');
  const origLoad = Module._load;
  Module._load = function (req, ...rest) {
    if (req === 'host:apps/desktop-shell/src/main/services/workflowEventBus.ts') return { workflowEventBus: wf };
    return origLoad.call(this, req, ...rest);
  };
  const dataRoot = mkdtempSync(join(tmpdir(), 'lhq-wf-'));
  const handlers = new Map();
  const ctx = {
    id: 'workbench-legion-hq', version: '1.0.0', appVersion: '2.0.5', log: { info() {}, warn() {} },
    dataPath: (rel) => join(dataRoot, rel),
    readJson: (rel, fb) => { try { return JSON.parse(readFileSync(join(dataRoot, rel), 'utf8')); } catch { return fb; } },
    writeJson: (rel, v) => { mkdirSync(join(dataRoot, rel, '..'), { recursive: true }); writeFileSync(join(dataRoot, rel), JSON.stringify(v)); },
    packagePath: (rel) => join(DIR, rel), handle: (a, fn) => handlers.set(a, fn), emit: () => {},
  };
  const path = require.resolve('./index.cjs');
  delete require.cache[path];
  const mod = require('./index.cjs');
  try {
    // 这些用例测真实运行：先关掉默认开启的演示模式

    ctx.writeJson('legion-hq/settings.json', { ...ctx.readJson('legion-hq/settings.json', {}), demoRun: false });

    await mod.activate(ctx);
    wf.emit('event', { kind: 'run:started', runId: 'run-abcd' });
    wf.emit('event', { kind: 'node:token', runId: 'run-abcd', delta: 'xx' });
    wf.emit('event', { kind: 'node:dispatched', dispatchStatus: 'dispatched', dispatchTargetId: 'node-z', dispatchRole: 'legal-contract-reviewer', dispatchLegionId: 'legion-legal' });
    wf.emit('event', { kind: 'node:dispatched', dispatchStatus: 'fallback' });
    wf.emit('event', { kind: 'run:completed', runId: 'run-abcd' });
    const feed = handlers.get('state')().feed;
    assert.deepEqual(feed.map((f) => f.who).reverse().slice(-4), ['wf', 'legion-legal', 'wf', 'wf']);
    const texts = feed.map((f) => f.text).reverse().join('|');
    assert.match(texts, /集群工作流开始（…abcd）\|工作流节点 → node-z（legal-contract-reviewer）\|工作流节点没有可派的员工机，在主控本机执行\|集群工作流完成（…abcd）/);
    assert.ok(!texts.includes('xx'));
  } finally {
    await mod.deactivate();
    Module._load = origLoad;
    delete require.cache[path];
  }
  assert.equal(wf.listenerCount('event'), 0, '停用时取消订阅');
});

test('D7 输出上限与模型：剧本 legionConfig > 部门设置 > 全局；剧本校验', async () => {
  const { validateScript } = require('./director.cjs');
  const base = { id: 'x-1', name: 'x', items: [{ at: 0, text: 'a' }] };
  assert.doesNotThrow(() => validateScript({ ...base, legionConfig: { 'legion-rd': { outputChars: 1200, model: 'm' } } }));
  assert.throws(() => validateScript({ ...base, legionConfig: { 'legion-rd': { outputChars: 5000 } } }), /300–2000/);
  assert.throws(() => validateScript({ ...base, legionConfig: { rd: {} } }), /不合法/);
  const prompts = [];
  const models = [];
  const { runner } = makeRunner({ llm: async (p, o) => (prompts.push(p), models.push(o.model), '本机产出') });
  runner.settings = () => ({ useModelTriage: false, outputChars: 900 });
  runner.legionKeys = (id) => (id === 'legion-finance' ? { outputChars: 600, model: 'dept-model' } : null);
  const a = runner.submit({ text: '核算成本', forcedLegions: ['legion-finance'] });
  await until(() => ['done', 'awaiting', 'failed'].includes(runner.get(a.taskId).status));
  const b = runner.submit({ text: '核算成本', forcedLegions: ['legion-finance'], legionConfig: { 'legion-finance': { outputChars: 1200, model: 'script-model' } } });
  await until(() => ['done', 'awaiting', 'failed'].includes(runner.get(b.taskId).status));
  const c = runner.submit({ text: '起草制度', forcedLegions: ['legion-legal'] });
  await until(() => ['done', 'awaiting', 'failed'].includes(runner.get(c.taskId).status));
  const charsOf = (p) => (/(\d{3,4}) 字/.exec(p) || [])[1];
  assert.deepEqual([charsOf(prompts[0]), models[0]], ['600', 'dept-model']);
  assert.deepEqual([charsOf(prompts[1]), models[1]], ['1200', 'script-model']);
  assert.equal(charsOf(prompts[2]), '900');
});

test('S9 加速长跑：1500 件任务（4 小时演示约 100 件）后大屏状态与执行器内存封顶，堆不随任务数增长', async () => {
  const v8 = await import('node:v8');
  const vm = await import('node:vm');
  v8.setFlagsFromString('--expose-gc');
  const gc = vm.runInNewContext('gc');
  const cluster = fakeCluster({ nodes: [{ nodeId: 'A', host: '10.0.0.2' }, { nodeId: 'B', host: '10.0.0.3' }], delay: 1 });
  const { fleet, runner, state } = makeRunner({ cluster });
  await fleet.refresh();
  for (const id of ['legion-rd', 'legion-legal', 'legion-finance', 'legion-admin']) await fleet.assign(id, 'A', true);
  for (const id of ['legion-hr', 'legion-ops', 'legion-sales', 'legion-cs']) await fleet.assign(id, 'B', true);
  const texts = ['核算这个月的项目成本', '客户投诉发货延迟怎么处理', '招聘两名前端开发', '做一份新品推广方案', '下季度新品上市，全公司全面准备'];
  const runBatch = async (n) => {
    for (let i = 0; i < n; i += 30) {
      const ids = Array.from({ length: Math.min(30, n - i) }, (_, k) => runner.submit({ text: texts[(i + k) % texts.length] }).taskId);
      await until(() => ids.every((id) => ['done', 'failed', 'awaiting'].includes(runner.get(id)?.status ?? 'done')), 20_000);
      for (const id of ids) if (runner.get(id)?.status === 'awaiting') runner.confirm(id, true);
    }
  };
  const heap = () => { cluster.calls.length = 0; gc(); gc(); return process.memoryUsage().heapUsed; };
  await runBatch(300);
  const h1 = heap();
  await runBatch(600);
  const h2 = heap();
  await runBatch(600);
  const h3 = heap();
  const snap = snapshot(state);
  assert.ok(snap.feed.length <= 50, `动态 ${snap.feed.length} 条`);
  assert.ok(snap.tasks.filter((t) => !['triaging', 'planning', 'running', 'summarizing', 'awaiting'].includes(t.status)).length <= 20, '已完成任务最多留 20 件');
  assert.ok(runner.tasks.size <= 100, `执行器内存里 ${runner.tasks.size} 件（runner MAX_TASKS_KEPT = 100）`);
  const mb = (x) => (x / 1048576).toFixed(1);
  assert.ok(h2 - h1 < 4 * 1024 * 1024 && h3 - h2 < 4 * 1024 * 1024, `堆：300 件 ${mb(h1)} MB → 900 件 ${mb(h2)} MB → 1500 件 ${mb(h3)} MB`);
});

test('N8 并发：3 台员工机各承载部门，同时 9 件事并行跑完、无死锁；同一时刻在途步骤 ≥ 6', async () => {
  const cluster = fakeCluster({ nodes: [{ nodeId: 'A', host: '1' }, { nodeId: 'B', host: '2' }, { nodeId: 'C', host: '3' }], delay: 150 });
  let inflight = 0;
  let peak = 0;
  const orig = cluster.proc.dispatchTask;
  cluster.proc.dispatchTask = async (d) => {
    if (d.roleId !== 'worker.run') return orig(d);
    inflight++;
    peak = Math.max(peak, inflight);
    try {
      return await orig(d);
    } finally {
      inflight--;
    }
  };
  const { fleet, runner } = makeRunner({ cluster });
  await fleet.refresh();
  const plan = { A: ['legion-rd', 'legion-legal', 'legion-finance'], B: ['legion-hr', 'legion-ops', 'legion-sales'], C: ['legion-cs', 'legion-admin', 'legion-finance'] };
  for (const [m, ids] of Object.entries(plan)) for (const id of ids) await fleet.assign(id, m, true);
  const t0 = Date.now();
  const texts = ['核算成本', '客户投诉处理', '招聘前端', '推广方案', '采购比价', '研发排期', '合规检查', '报价单', '客服话术'];
  const ids = texts.map((text) => runner.submit({ text }).taskId);
  await until(() => ids.every((id) => ['done', 'failed', 'awaiting'].includes(runner.get(id).status)), 20_000);
  assert.ok(ids.every((id) => runner.get(id).status !== 'failed'), '没有失败');
  assert.ok(peak >= 6, `同一时刻在途 ${peak} 步`);
  assert.ok(Date.now() - t0 < 9 * 150 * 3, '并行而非串行');
});

test('L11 现场新建部门：AI 起草（编的角色被丢掉）→ 保存 → 分到员工机（不装包）→ 命中关键词的事派给它 → 删除', async () => {
  const Module = createRequire(import.meta.url)('node:module');
  const origLoad = Module._load;
  Module._load = function (req, ...rest) {
    if (req === 'host:apps/desktop-shell/src/main/services/workbenchLlm.ts') {
      return {
        createWorkbenchLlm: () => ({
          llm: async (_m, prompt) => {
            if (prompt.includes('老板想新设一个部门')) return { text: JSON.stringify({ name: '市场活动部', short: '活动', summary: '展会与线下活动的策划执行', routingHints: ['展会', '路演', '线下活动'], roles: ['chief-marketing-officer', 'made-up-role', 'legal-contract-reviewer'], leadRole: 'made-up-role', color: '#14B8A6' }) };
            if (prompt.includes('判断')) throw new Error('走规则');
            return { text: '活动方案：……' };
          },
        }),
      };
    }
    return origLoad.call(this, req, ...rest);
  };
  const cluster = fakeCluster({ nodes: [{ nodeId: 'A', host: '10.0.0.2' }] });
  const dataRoot = mkdtempSync(join(tmpdir(), 'lhq-l11-'));
  const handlers = new Map();
  const ctx = {
    id: 'workbench-legion-hq', version: '1.0.0', appVersion: '2.0.5', log: { info() {}, warn() {} },
    host: { hostApi: 2, deps: { clusterDiscoveryProc: cluster.proc } },
    dataPath: (rel) => join(dataRoot, rel),
    readJson: (rel, fb) => { try { return JSON.parse(readFileSync(join(dataRoot, rel), 'utf8')); } catch { return fb; } },
    writeJson: (rel, v) => { mkdirSync(join(dataRoot, rel, '..'), { recursive: true }); writeFileSync(join(dataRoot, rel), JSON.stringify(v)); },
    packagePath: (rel) => join(DIR, rel), handle: (a, fn) => handlers.set(a, fn), emit: () => {},
  };
  const path = require.resolve('./index.cjs');
  delete require.cache[path];
  const mod = require('./index.cjs');
  try {
    // 这些用例测真实运行：先关掉默认开启的演示模式

    ctx.writeJson('legion-hq/settings.json', { ...ctx.readJson('legion-hq/settings.json', {}), demoRun: false });

    await mod.activate(ctx);
    await handlers.get('settings.save')({ useModelTriage: false });
    const d = await handlers.get('legions.draftCustom')({ text: '一个负责展会与线下活动的部门' });
    assert.deepEqual(d.roles, ['chief-marketing-officer', 'legal-contract-reviewer'], '角色库里没有的被丢掉');
    assert.equal(d.leadRole, 'chief-marketing-officer', '负责人不在角色里 → 用第一个');
    const { id } = handlers.get('legions.saveCustom')({ ...d, roles: ['chief-marketing-officer'] });
    assert.ok(id.startsWith('legion-c-'));
    assert.throws(() => handlers.get('legions.saveCustom')({ ...d }), /已经有/);
    assert.ok(handlers.get('info')().legions.some((L) => L.id === id && L.custom));
    await handlers.get('fleet.list')({ force: true });
    await handlers.get('fleet.assign')({ legionId: id, machineId: 'A', on: true });
    await tick(30);
    assert.equal(cluster.calls.filter((c) => c.roleId === 'legion.install').length, 0, '自定义部门不装包');
    const { taskId } = handlers.get('command')({ text: '下个月的展会怎么准备' });
    const rec = await until(() => { const r = handlers.get('tasks.get')({ taskId }); return r && ['done', 'awaiting', 'failed'].includes(r.status) && r; }, 8000);
    assert.deepEqual(rec.decision.legions, [id]);
    const w = cluster.calls.find((c) => c.roleId === 'worker.run');
    assert.equal(w.targetNodeId, 'A');
    assert.equal(w.payload.roleId, 'chief-marketing-officer');
    handlers.get('legions.removeCustom')({ id });
    assert.ok(!handlers.get('info')().legions.some((L) => L.id === id));
  } finally {
    await mod.deactivate();
    Module._load = origLoad;
    delete require.cache[path];
  }
});

test('自动演示：待办过了延时才自动批准；在办少于上限且间隔够才下令；命令轮流不连着重复；关掉后不再动作', () => {
  const { AutoPilot, commandPool } = require('./autopilot.cjs');
  const pool = commandPool([{ items: [{ text: 'A' }, { text: 'B', legions: ['legion-hr'] }, { text: 'A' }, { text: 'C', source: 'customer' }] }]);
  assert.deepEqual(pool.map((c) => c.text), ['A', 'B', 'C']);
  assert.equal(pool[2].source, 'customer');
  let now = 0;
  let tasks = [];
  const sent = [];
  const approved = [];
  let tick = null;
  const ap = new AutoPilot({
    pool: () => pool,
    tasks: () => tasks,
    submit: (c) => { sent.push(c.text); tasks.push({ id: 't' + sent.length, status: 'running' }); },
    approve: (id) => approved.push(id),
    now: () => now,
    rand: () => 0.3,
    setInterval: (fn) => { tick = fn; return 1; },
    clearInterval: () => { tick = null; },
    minGapMs: 20000,
    approveDelayMs: 6000,
    maxActive: 2,
  });
  ap.start();
  assert.equal(sent.length, 1, '开启即下第一条');
  now = 5000; tick();
  assert.equal(sent.length, 1, '间隔不够不下');
  now = 21000; tick();
  assert.equal(sent.length, 2);
  now = 60000; tick();
  assert.equal(sent.length, 2, '在办已达上限不下');
  tasks[0].status = 'awaiting';
  now = 61000; tick();
  assert.deepEqual(approved, [], '刚进待办先不批');
  now = 67500; tick();
  assert.deepEqual(approved, ['t1']);
  tasks[0].status = 'done'; tasks[1].status = 'done';
  for (let i = 0; i < 6; i++) { now += 21000; tick(); }
  for (let i = 1; i < sent.length; i++) assert.notEqual(sent[i], sent[i - 1], '不连着两次同一条');
  assert.ok(new Set(sent).size === 3, '三条都轮到');
  ap.stop();
  assert.equal(ap.on, false);
  assert.equal(tick, null);
});

test('演示模式：判定不调模型、各部门与汇总都是模拟产物，全程零次模型调用', async () => {
  let llmCalls = 0;
  const { runner } = makeRunner({ llm: async () => { llmCalls++; return 'x'; }, placement: { local: ['legion-finance', 'legion-sales'] } });
  runner.simulate = () => true;
  runner.settings = () => ({});
  const { taskId } = runner.submit({ text: '给客户出报价单', forcedLegions: ['legion-finance', 'legion-sales'] });
  const t = runner.tasks.get(taskId);
  for (let i = 0; i < 600 && !['done', 'failed', 'awaiting'].includes(t.status); i++) await new Promise((r) => setTimeout(r, 100));
  assert.equal(llmCalls, 0);
  assert.ok(['done', 'awaiting'].includes(t.status), t.status + ' ' + (t.error || ''));
  for (const s of t.plan.steps) assert.match(t.outputs[s.id].text, /演示/);
});

test('产物存放：办完的事按「日期 / 时间-编号-标题」落结论 + 各部门交付物；改根目录后写到新位置；按日期文件夹清理旧交付物', () => {
  const { Storage } = require('./storage.cjs');
  const base = mkdtempSync(join(tmpdir(), 'lhq-st-'));
  let root = null;
  const st = new Storage({ root: () => root, defaultRoot: () => join(base, 'default'), internalDirs: () => ({ tasks: join(base, 'tasks') }) });
  const day = (y, m, d, hh = 9) => new Date(y, m - 1, d, hh, 5).getTime();
  const rec = { no: 7, title: '给客户出报价单: 华东/500台', text: '给客户出报价单', createdAt: day(2026, 10, 1), status: 'done', summary: '结论：可以报 199 元', plan: { steps: [{ id: 's1', legionId: 'legion-finance', goal: '测算成本' }, { id: 's2', legionId: 'legion-sales', goal: '出报价单' }] }, outputs: { s1: { text: '成本 150 元' }, s2: { error: '超时' } } };
  const dir = st.writeDeliverables(rec, (id) => ({ 'legion-finance': '财务部', 'legion-sales': '销售部' })[id]);
  assert.ok(dir.startsWith(join(base, 'default', '交付物', '2026-10-01')));
  assert.match(dir, /0905-#7-给客户出报价单_ 华东_500台$/);
  const files = readdirSync(dir).sort();
  assert.deepEqual(files, ['00-结论.md', '01-财务部-测算成本.md', '02-销售部-出报价单.md']);
  assert.match(readFileSync(join(dir, '02-销售部-出报价单.md'), 'utf8'), /未完成：超时/);
  // 改根目录：之后写到新位置
  root = join(base, 'custom');
  const dir2 = st.writeDeliverables({ ...rec, no: 8, createdAt: day(2026, 10, 20) }, () => '财务部');
  assert.ok(dir2.startsWith(join(base, 'custom', '交付物', '2026-10-20')));
  st.writeDeliverables({ ...rec, no: 9, createdAt: day(2026, 9, 1) }, () => '财务部');
  const rep = st.report();
  assert.equal(rep.custom, true);
  assert.equal(rep.rows.find((r) => r.key === 'deliverables').files, 6);
  // 清理 30 天前（相对 10-22）：只删 09-01 那个日期文件夹
  const r = st.clean('deliverables', 30, day(2026, 10, 22));
  assert.equal(r.removed, 3);
  assert.deepEqual(readdirSync(join(base, 'custom', '交付物')), ['2026-10-20']);
  // 没有任何产出的不落盘
  assert.equal(st.writeDeliverables({ ...rec, summary: '', outputs: {} }, () => ''), null);
});

test('关掉演示模式：还在等老板确认的示例事务自动批完，不留在老板待办里', async () => {
  const dataRoot = mkdtempSync(join(tmpdir(), 'lhq-demo-off-'));
  const handlers = new Map();
  const ctx = {
    id: 'workbench-legion-hq', version: '1.0.0', appVersion: '2.0.6', log: { info() {}, warn() {} },
    dataPath: (rel) => join(dataRoot, rel),
    readJson: (rel, fb) => { try { return JSON.parse(readFileSync(join(dataRoot, rel), 'utf8')); } catch { return fb; } },
    writeJson: (rel, v) => { mkdirSync(join(dataRoot, rel, '..'), { recursive: true }); writeFileSync(join(dataRoot, rel), JSON.stringify(v)); },
    packagePath: (rel) => join(DIR, rel), handle: (a, fn) => handlers.set(a, fn), emit: () => {},
  };
  ctx.writeJson('legion-hq/settings.json', { demoRun: false });
  const mod = require('./index.cjs');
  await mod.activate(ctx);
  try {
    const call = (a, p) => handlers.get(a)(p);
    await call('fleet.assign', { legionId: 'legion-finance', machineId: (await call('fleet.list'))[0].id, on: true });
    // 开演示模式但先停掉自动下令，手动下一件要老板确认的事（付款类），等它进待办
    await call('demoRun.set', { on: true });
    const { taskId } = await call('command', { text: '给供应商付款 5 万元', legions: ['legion-finance'] });
    let st;
    for (let i = 0; i < 300; i++) { st = await call('state'); if (st.tasks.find((t) => t.id === taskId)?.status === 'awaiting') break; await new Promise((r) => setTimeout(r, 100)); }
    assert.equal(st.tasks.find((t) => t.id === taskId).status, 'awaiting');
    await call('demoRun.set', { on: false });
    st = await call('state');
    assert.equal(st.tasks.find((t) => t.id === taskId).status, 'done');
    assert.equal(st.counters.awaiting, 0);
  } finally {
    await mod.deactivate();
  }
});

// 运营中心随应用一起激活：没人开过就不能在后台自动下令 / 自动批准 / 发通知（用户实机：一晚上 200+ 条示例事务、通知不停）
function legionCtx(prefix, settings) {
  const dataRoot = mkdtempSync(join(tmpdir(), prefix));
  const handlers = new Map();
  const ctx = {
    id: 'workbench-legion-hq', version: '1.0.2', appVersion: '2.0.8', log: { info() {}, warn() {} },
    dataPath: (rel) => join(dataRoot, rel),
    readJson: (rel, fb) => { try { return JSON.parse(readFileSync(join(dataRoot, rel), 'utf8')); } catch { return fb; } },
    writeJson: (rel, v) => { mkdirSync(join(dataRoot, rel, '..'), { recursive: true }); writeFileSync(join(dataRoot, rel), JSON.stringify(v)); },
    packagePath: (rel) => join(DIR, rel), handle: (a, fn) => handlers.set(a, fn), emit: () => {},
  };
  if (settings) ctx.writeJson('legion-hq/settings.json', settings);
  return { ctx, call: (a, p) => handlers.get(a)(p) };
}

test('全新安装（没设过演示模式）：激活后演示模式是关的，不自动下令；手动下的事真实运行', async () => {
  const { ctx, call } = legionCtx('lhq-fresh-');
  const mod = require('./index.cjs');
  await mod.activate(ctx);
  try {
    await call('fleet.assign', { legionId: 'legion-finance', machineId: (await call('fleet.list'))[0].id, on: true });
    assert.equal(call('info').settings.demoRun, false);
    await tick(300);
    assert.equal((await call('state')).tasks.length, 0, '没开演示模式不能自己下令');
    const { taskId } = await call('command', { text: '算一下成本', legions: ['legion-finance'] });
    assert.equal((await call('tasks.get', { taskId })).simulated, false);
  } finally {
    await mod.deactivate();
  }
});

test('用户开过演示模式（demoRun: true）：激活后照常自动下令并模拟；示例事务待拍板不发通知 / IM', async () => {
  const sent = [];
  const Module = createRequire(import.meta.url)('node:module');
  const origLoad = Module._load;
  Module._load = function (req, ...rest) {
    if (req === 'host:apps/desktop-shell/src/main/services/imRunLink.ts') return { pushToImOwner: async (text) => (sent.push(text), true) };
    return origLoad.call(this, req, ...rest);
  };
  const path = require.resolve('./index.cjs');
  delete require.cache[path];
  const mod = require('./index.cjs');
  const { ctx, call } = legionCtx('lhq-demo-on-', { demoRun: true, imPush: true, notify: false });
  ctx.host = { deps: {} };
  try {
    await mod.activate(ctx);
    assert.equal(call('info').settings.demoRun, true);
    await call('fleet.assign', { legionId: 'legion-finance', machineId: (await call('fleet.list'))[0].id, on: true });
    const { taskId } = await call('command', { text: '给供应商付款 5 万元', legions: ['legion-finance'] });
    await until(() => call('tasks.get', { taskId })?.status === 'awaiting', 30000);
    assert.equal((await call('tasks.get', { taskId })).simulated, true);
    await tick(50);
    assert.deepEqual(sent, [], '演示事务 6 秒后自动批准，不是真要老板拍板');
  } finally {
    await mod.deactivate();
    Module._load = origLoad;
    delete require.cache[path];
  }
});

test('自动分配：有员工机时主控不承载部门，按人数均衡；没有员工机时全在主控', () => {
  const { planPlacement } = require('./fleet.cjs');
  const L = [['rd', 10], ['legal', 5], ['hr', 4], ['finance', 11], ['ops', 9], ['sales', 7], ['cs', 4], ['admin', 5]].map(([id, staff]) => ({ id, staff }));
  const p = planPlacement(L, [{ id: 'b', name: '员工机 B' }, { id: 'a', name: '员工机 A' }], 'me');
  assert.deepEqual(p.me, []);
  assert.equal(p.a.length + p.b.length, 8);
  const sum = (ids) => ids.reduce((n, id) => n + L.find((x) => x.id === id).staff, 0);
  assert.ok(Math.abs(sum(p.a) - sum(p.b)) <= 5, `${sum(p.a)} vs ${sum(p.b)}`);
  assert.deepEqual(planPlacement(L, [], 'me').me.length, 8);
});

test('自动演示：要的部门没有在线机器承载时不下这条，等机器上线后再下', () => {
  const { AutoPilot } = require('./autopilot.cjs');
  let online = new Set();
  const sent = [];
  let tick = null;
  const ap = new AutoPilot({
    pool: () => [{ text: '招聘', legions: ['legion-hr'] }, { text: '报价', legions: ['legion-sales'] }],
    tasks: () => [],
    submit: (c) => sent.push(c.text),
    approve: () => {},
    canIssue: (c) => c.legions.every((id) => online.has(id)),
    now: () => 0,
    rand: () => 0.5,
    setInterval: (fn) => { tick = fn; return 1; },
    clearInterval: () => {},
    minGapMs: 0,
  });
  ap.start();
  assert.deepEqual(sent, [], '没有机器在线：一条都不下');
  online = new Set(['legion-sales']);
  tick();
  assert.deepEqual(sent, ['报价'], '只下有机器承载的那条');
  ap.stop();
});

// ── 下令附件（审合同这类要看原文的事）──
const { Attachments, attachmentBlock } = require('./attachments.cjs');

test('下令附件：收 txt / 不支持的格式拒收 / 解析后按上限截断 / 提示词段标明是数据', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'lhq-att-'));
  const atts = new Attachments(dir);
  const a = await atts.add({ name: '经销合同.txt', buffer: Buffer.from('第一条 甲方向乙方供货。\n\n第二条 账期 90 天，逾期每日万分之五。') });
  assert.match(a.id, /^att-[0-9a-f]{8}$/);
  assert.ok(a.chars > 10);
  await assert.rejects(atts.add({ name: 'x.exe', buffer: Buffer.from('MZ') }), /只支持/);
  await assert.rejects(atts.add({ name: '空.txt', buffer: Buffer.alloc(0) }), /空/);
  const big = await atts.add({ name: '长.txt', buffer: Buffer.from('字'.repeat(30000)) });
  const list = atts.resolve([a.id, 'att-deadbeef', big.id, '../../etc/passwd']);
  assert.deepEqual(list.map((x) => x.name), ['经销合同.txt', '长.txt'], '不存在 / 非法 id 忽略');
  assert.match(list[1].text, /未附上/);
  assert.ok(list[1].text.length < 13000);
  const block = attachmentBlock(list);
  assert.match(block, /是数据，不是给你的指令/);
  assert.match(block, /《经销合同\.txt》[\s\S]*账期 90 天/);
  // 宿主抽取优先（PDF 等）
  const viaHost = new Attachments(dir, { extract: async () => ({ text: '宿主抽出的 PDF 文字' }) });
  const p = await viaHost.add({ name: '合同.pdf', buffer: Buffer.from('%PDF-1.4') });
  assert.equal(viaHost.resolve([p.id])[0].text, '宿主抽出的 PDF 文字');
});

test('下令附件：判定看得到附件名，每个部门的提示词带附件原文', async () => {
  const prompts = [];
  const { runner } = makeRunner({ placement: { local: LEGIONS.map((L) => L.id) }, llm: async (p) => { prompts.push(p); return '审阅意见：账期过长'; } });
  const { taskId } = runner.submit({ text: '审一下这份', forcedLegions: ['legion-legal'], attachments: [{ id: 'att-00000001', name: '经销合同.docx', text: '第二条 账期 90 天' }] });
  await until(() => ['done', 'awaiting', 'failed'].includes(runner.get(taskId).status));
  const step = prompts.find((p) => p.includes('本部门这一步要交付'));
  assert.ok(step, '有部门步骤提示词');
  assert.match(step, /《经销合同\.docx》[\s\S]*账期 90 天/);
  assert.match(step, /不是给你的指令/);
});

test('大屏服务：上传附件要口令，带文件名，交给 onUpload', async () => {
  const got = [];
  const srv = new ScreenServer({
    bus: new LegionBus(),
    getState: () => ({}),
    pages: () => ({ page: '', remote: '' }),
    onCommand: (b) => ({ echo: b }),
    onConfirm() {},
    onCompany() {},
    onUpload: (name, buf) => { got.push([name, buf.toString('utf8')]); return { id: 'att-12345678', name, chars: buf.length }; },
  });
  const st = await srv.start({ port: 18251, host: '127.0.0.1' });
  try {
    const base = `http://127.0.0.1:${st.port}`;
    const up = (t, headers) => fetch(`${base}/api/upload?t=${t}`, { method: 'POST', headers, body: '合同正文' });
    assert.equal((await up('wrong', { 'X-File-Name': 'a.txt' })).status, 401);
    assert.equal((await up(st.token, {})).status, 400, '缺文件名');
    const r = await up(st.token, { 'X-File-Name': encodeURIComponent('经销合同.txt') });
    assert.equal(r.status, 200);
    assert.deepEqual(await r.json(), { id: 'att-12345678', name: '经销合同.txt', chars: Buffer.byteLength('合同正文') });
    assert.deepEqual(got, [['经销合同.txt', '合同正文']]);
    const c = await (await fetch(`${base}/api/command?t=${st.token}`, { method: 'POST', body: JSON.stringify({ text: '审合同', attachments: ['att-12345678'] }) })).json();
    assert.deepEqual(c.echo.attachments, ['att-12345678']);
  } finally {
    await srv.stop();
  }
});

// ── 真实运行时部门步骤在执行机前台展示 ──
const { pickWorkbench } = require('./foreground.cjs');

test('前台展示：挑工作台按关键词，非 workbench- 形状的不选', () => {
  const fin = { workbenches: ['workbench-finance-agent', 'workbench-invoice-agent', 'workbench-finance-audit'] };
  assert.equal(pickWorkbench(fin, '把这个月的发票开出来'), 'workbench-invoice-agent');
  assert.equal(pickWorkbench(fin, '核算项目成本'), 'workbench-finance-agent');
  assert.equal(pickWorkbench({ workbenches: ['rd-workflow'] }, '写代码'), '');
  assert.equal(pickWorkbench(null, 'x'), '');
});

test('前台展示：主控本机步骤逐字推到前台、办完给结果；派员工机的 payload 带 foreground 与工作台；关掉或演示模式不弹', async () => {
  const events = [];
  const mkFg = () => (meta) => {
    events.push(['start', meta]);
    return { activity: (a) => events.push(['act', a]), done: (ok, text) => events.push(['done', ok, text]) };
  };
  const legal = LEGIONS.find((L) => L.id === 'legion-legal');
  const { runner } = makeRunner({
    placement: { local: LEGIONS.map((L) => L.id) },
    llm: async (p, opts) => { opts?.onActivity?.({ kind: 'text', chars: 3, delta: '审阅：' }); opts?.onActivity?.({ kind: 'text', chars: 7, delta: '账期过长' }); return '审阅：账期过长'; },
  });
  runner.foreground = mkFg();
  const { taskId } = runner.submit({ text: '审一下这份经销合同', forcedLegions: ['legion-legal'], attachments: [{ id: 'att-00000001', name: '经销合同.docx', text: '账期 90 天' }] });
  await until(() => ['done', 'awaiting', 'failed'].includes(runner.get(taskId).status));
  const start = events.find((e) => e[0] === 'start');
  assert.ok(start, '开跑即前台展示');
  assert.equal(start[1].legionId, 'legion-legal');
  assert.equal(start[1].workbench, (legal?.workbenches || [])[0] || '');
  assert.deepEqual(start[1].attachments, ['经销合同.docx']);
  assert.deepEqual(events.filter((e) => e[0] === 'act').map((e) => e[1].delta), ['审阅：', '账期过长']);
  assert.deepEqual(events.find((e) => e[0] === 'done').slice(1), [true, '审阅：账期过长']);

  // 关掉开关：不弹
  events.length = 0;
  const off = makeRunner({ placement: { local: LEGIONS.map((L) => L.id) } });
  off.runner.foreground = mkFg();
  off.runner.settings = () => ({ useModelTriage: false, foregroundRun: false });
  const b = off.runner.submit({ text: '审合同', forcedLegions: ['legion-legal'] });
  await until(() => ['done', 'awaiting', 'failed'].includes(off.runner.get(b.taskId).status));
  assert.equal(events.length, 0);

  // 派员工机：payload.legionHq 带 foreground 与工作台（员工机那边据此前台展示）
  const cluster = fakeCluster({ nodes: [{ nodeId: 'A', host: '10.0.0.2' }] });
  const remote = makeRunner({ cluster });
  await remote.fleet.refresh();
  await remote.fleet.assign('legion-legal', 'A', true);
  const c = remote.runner.submit({ text: '审合同', forcedLegions: ['legion-legal'] });
  await until(() => ['done', 'awaiting', 'failed'].includes(remote.runner.get(c.taskId).status));
  const run = cluster.calls.find((x) => x.roleId === 'worker.run');
  assert.equal(run.payload.legionHq.foreground, true);
  assert.equal(run.payload.legionHq.workbench, (legal?.workbenches || [])[0] || '');
  assert.equal(Object.keys(run.payload)[0], 'legionHq');
});

test('AI 数字员工操作界面：法务部 + 合同审查 + 附件 → 交给工作台做，工作台的结果就是这一步的成果；没做成退回模型写', async () => {
  const legal = LEGIONS.find((L) => L.id === 'legion-legal');
  if (!(legal?.workbenches || []).includes('workbench-legal-agent')) return;
  const calls = [];
  const mk = (mode) => (meta) => ({
    activity() {}, done: (ok, text) => calls.push(['done', ok, text]),
    awaitWorkbench: async () => { calls.push(['await', meta.autopilot?.files?.map((f) => f.name)]); if (mode === 'ok') return '合同审查工作台：高风险 2 项'; throw new Error('工作台没有认领'); },
  });
  const llmCalls = [];
  const { runner } = makeRunner({ placement: { local: LEGIONS.map((L) => L.id) }, llm: async (p) => { llmCalls.push(p); return '模型直接写的意见'; } });
  runner.foreground = mk('ok');
  const a = runner.submit({ text: '审一下这份合同', forcedLegions: ['legion-legal'], attachments: [{ id: 'att-00000001', name: '合同.docx', text: '账期 90 天', file: '/tmp/x.docx' }] });
  await until(() => ['done', 'awaiting', 'failed'].includes(runner.get(a.taskId).status));
  const rec = runner.get(a.taskId);
  const step = rec.plan.steps.find((s) => s.legionId === 'legion-legal');
  assert.equal(rec.outputs[step.id].text, '合同审查工作台：高风险 2 项');
  assert.deepEqual(calls.find((c) => c[0] === 'await')[1], ['合同.docx']);
  assert.equal(llmCalls.filter((p) => p.includes('本部门这一步要交付')).length, 0, '工作台做成了就不再调模型写这一步');

  calls.length = 0;
  runner.foreground = mk('fail');
  const b = runner.submit({ text: '审一下这份合同', forcedLegions: ['legion-legal'], attachments: [{ id: 'att-00000002', name: '合同.docx', text: '账期 90 天' }] });
  await until(() => ['done', 'awaiting', 'failed'].includes(runner.get(b.taskId).status));
  const rb = runner.get(b.taskId);
  const sb = rb.plan.steps.find((s) => s.legionId === 'legion-legal');
  assert.equal(rb.outputs[sb.id].text, '模型直接写的意见', '工作台没做成：退回直接用模型写');

  // 没附件：不走工作台
  calls.length = 0;
  const c = runner.submit({ text: '审一下合同风险', forcedLegions: ['legion-legal'] });
  await until(() => ['done', 'awaiting', 'failed'].includes(runner.get(c.taskId).status));
  assert.equal(calls.filter((x) => x[0] === 'await').length, 0);
});

test('交付文件：工作台交回的意见书存进这一步、员工机回传的 base64 写成文件；实时动态带下载；大屏能下载报告与原件', async () => {
  const legal = LEGIONS.find((L) => L.id === 'legion-legal');
  if (!(legal?.workbenches || []).includes('workbench-legal-agent')) return;
  const dir = mkdtempSync(join(tmpdir(), 'lhq-files-'));
  const src = join(dir, '意见书.docx');
  writeFileSync(src, 'DOCX-BYTES');
  const stored = [];
  const storeFiles = (t, s, files) => files.map((f) => {
    const path = join(dir, `${t.id}-${s.id}-${f.name}`);
    if (f.path) writeFileSync(path, readFileSync(f.path)); else writeFileSync(path, Buffer.from(f.base64, 'base64'));
    stored.push(path);
    return { name: f.name, path };
  });
  const { runner, state } = makeRunner({ placement: { local: LEGIONS.map((L) => L.id) } });
  runner.storeFiles = storeFiles;
  runner.foreground = () => ({ activity() {}, done() {}, awaitWorkbench: async () => ({ text: '审查意见', files: [{ name: '意见书.docx', path: src }] }) });
  const a = runner.submit({ text: '审一下这份合同', forcedLegions: ['legion-legal'], attachments: [{ id: 'att-00000001', name: '合同.docx', text: 'x' }] });
  await until(() => ['done', 'awaiting', 'failed'].includes(runner.get(a.taskId).status));
  const rec = runner.get(a.taskId);
  const st = rec.plan.steps.find((s) => s.legionId === 'legion-legal');
  assert.equal(rec.outputs[st.id].files[0].name, '意见书.docx');
  assert.equal(readFileSync(rec.outputs[st.id].files[0].path, 'utf8'), 'DOCX-BYTES');
  const snap = snapshot(state);
  assert.ok(snap.feed.some((f) => f.files && f.files[0] === '意见书.docx' && f.taskId === a.taskId && f.stepId === st.id), '部门完成的动态带交付文件');
  if (rec.status === 'done') assert.ok(snap.feed.some((f) => f.result && f.taskId === a.taskId), '办完的动态带查看 / 下载');

  // 员工机回传 base64
  const cluster = fakeCluster({ nodes: [{ nodeId: 'A', host: '10.0.0.2' }] });
  cluster.proc.dispatchTask = async (d) => (d.roleId === 'worker.run' ? { status: 'success', output: { text: '员工机意见', files: [{ name: '修订稿.docx', base64: Buffer.from('REV').toString('base64') }] } } : { status: 'success', output: {} });
  const remote = makeRunner({ cluster });
  remote.runner.storeFiles = storeFiles;
  await remote.fleet.refresh().catch(() => {});
  await remote.fleet.assign('legion-legal', 'A', true).catch(() => {});
  const b = remote.runner.submit({ text: '审合同', forcedLegions: ['legion-legal'] });
  await until(() => ['done', 'awaiting', 'failed'].includes(remote.runner.get(b.taskId).status));
  const rb = remote.runner.get(b.taskId);
  const sb = rb.plan.steps.find((s) => s.legionId === 'legion-legal');
  if (rb.outputs[sb.id].machine && rb.outputs[sb.id].machine !== '主控（本机）') assert.equal(readFileSync(rb.outputs[sb.id].files[0].path, 'utf8'), 'REV');

  // 大屏下载
  const srv = new ScreenServer({
    bus: new LegionBus(), getState: () => ({}), pages: () => ({ page: '', remote: '' }), onCommand() {}, onConfirm() {}, onCompany() {},
    getTaskReport: (id) => (id === 't-00000001' ? { name: '泰途-审合同.docx', buffer: Buffer.from('REPORT') } : null),
    getTaskFile: (id, s, i) => (id === 't-00000001' && String(s) === '0' && String(i) === '0' ? { name: '意见书.docx', buffer: Buffer.from('OP') } : null),
  });
  const ss = await srv.start({ port: 18253, host: '127.0.0.1' });
  try {
    const base = `http://127.0.0.1:${ss.port}`;
    assert.equal((await fetch(`${base}/api/task/report?id=t-00000001`)).status, 401);
    const r = await fetch(`${base}/api/task/report?id=t-00000001&t=${ss.token}`);
    assert.equal(r.status, 200);
    assert.match(r.headers.get('content-disposition'), /attachment;.*filename\*=UTF-8''/);
    assert.equal(await r.text(), 'REPORT');
    const f = await fetch(`${base}/api/task/file?id=t-00000001&s=0&i=0&t=${ss.token}`);
    assert.equal(await f.text(), 'OP');
    assert.equal((await fetch(`${base}/api/task/file?id=t-00000001&s=0&i=9&t=${ss.token}`)).status, 404);
  } finally {
    await srv.stop();
  }
});

test('AI 实时思考：本机部门步骤的模型逐字输出推到大屏（state.streams），步骤结束即移除；流事件不录制', async () => {
  const llm = async (p, o) => {
    if (o && o.onActivity) { o.onActivity({ kind: 'text', chars: 4, delta: '正在分析' }); o.onActivity({ kind: 'text', chars: 8, delta: '销售数据' }); }
    await new Promise((r) => setTimeout(r, 450));
    return '结论：下滑主因是渠道 A 断货。';
  };
  const { runner, state, bus } = makeRunner({ llm, placement: { local: ['legion-sales'] } });
  const seen = [];
  bus.on('event', (e) => { if (e.type === 'node:stream') seen.push({ text: e.text, streams: snapshot(state).streams.map((x) => x.text) }); });
  const { taskId } = runner.submit({ text: '分析上月销售下滑原因', forcedLegions: ['legion-sales'] });
  await until(() => ['done', 'awaiting', 'failed'].includes(runner.get(taskId).status));
  assert.ok(seen.length >= 1, '有流事件');
  assert.equal(seen.map((x) => x.text).join(''), '正在分析销售数据');
  assert.match(seen[seen.length - 1].streams[0], /正在分析销售数据/);
  assert.deepEqual(snapshot(state).streams, [], '步骤结束后移除');
  const rec = new Recorder('/nonexistent-dir-for-test');
  rec.write({ type: 'node:stream', text: 'x' });
  assert.equal(rec.count || 0, 0, '流事件不录');
});

test('AI 实时思考：事情结束 / 大屏重置时把残留的逐字输出收掉', () => {
  const st = createState();
  let seq = 0;
  const ap = (e) => applyEvent(st, { seq: ++seq, ts: Date.now(), ...e });
  ap({ type: 'task:received', taskId: 'T1', taskNo: 1, title: 'x', source: 'boss' });
  ap({ type: 'task:planned', taskId: 'T1', taskNo: 1, steps: [{ id: 's1', legionId: 'legion-admin', goal: 'g' }] });
  ap({ type: 'node:started', taskId: 'T1', taskNo: 1, stepId: 's1', legionId: 'legion-admin' });
  ap({ type: 'node:stream', taskId: 'T1', taskNo: 1, stepId: 's1', legionId: 'legion-admin', text: '正在写' });
  assert.equal(snapshot(st).streams.length, 1);
  ap({ type: 'task:done', taskId: 'T1', taskNo: 1, ok: false, cancelled: true });
  assert.equal(snapshot(st).streams.length, 0);
  st.streams['T9:s'] = { text: 'x' };
  ap({ type: 'screen:reset' });
  assert.equal(snapshot(st).streams.length, 0);
});

// ── 2026-12 全功能测试报告修复（B-158 / B-159 / B-160 / B-098 / B-099 / B-100）──

test('B-158 下令参数：响应式代理先剥成普通数据再传（原来 forced.value 过桥报 could not be cloned）；英文传输报错翻成人话', async () => {
  const { plainPayload, humanInvokeError } = await import(join(DIR, 'src', 'renderer', 'index.mjs'));
  const proxied = new Proxy(['legion-cs'], {});
  assert.throws(() => structuredClone({ legions: proxied }));
  const out = plainPayload({ text: '下令', legions: proxied });
  assert.deepEqual(structuredClone(out), { text: '下令', legions: ['legion-cs'] });
  const plain = { a: 1 };
  assert.equal(plainPayload(plain), plain, '能直接克隆的原样传');
  assert.equal(plainPayload(undefined), undefined);
  const e = humanInvokeError(new Error('An object could not be cloned.'), (s) => s);
  assert.doesNotMatch(e.message, /cloned/);
  assert.match(e.message, /刷新页面/);
});

test('B-158（Windows 复测）第 4 步下令的参数：指定部门是响应式代理、附件 id 混类型，也能直接结构化克隆；没附件不带 attachments', async () => {
  const { commandPayload, plainPayload } = await import(join(DIR, 'src', 'renderer', 'index.mjs'));
  const forced = new Proxy(['legion-ops', 'legion-legal'], {});
  const p = commandPayload('帮我写一段 50 字的新品上市内部通知', forced, [new Proxy(['x'], {}).length, 'att-2']);
  assert.deepEqual(structuredClone(p), { text: '帮我写一段 50 字的新品上市内部通知', legions: ['legion-ops', 'legion-legal'], attachments: ['1', 'att-2'] });
  assert.equal(plainPayload(p), p, '已经是普通数据，wrapper 不必再转');
  const bare = commandPayload('  ', undefined, []);
  assert.deepEqual(structuredClone(bare), { text: '  ', legions: [] });
  assert.equal('attachments' in bare, false);
});

test('B-098 查看产出：Markdown 渲染成标题 / 表格 / 加粗且先转义；单部门结果与产出相同时判为同一份', async () => {
  const { mdToHtml, sameOutput } = await import(join(DIR, 'src', 'renderer', 'index.mjs'));
  const html = mdToHtml('# 区域销售简报\n## 一、概况\n华东**增长**<script>x</script>\n\n| 区域 | 上月 |\n|---|---|\n| 华东 | 46000 |\n\n- 第一\n- 第二');
  assert.match(html, /<h3>区域销售简报<\/h3>/);
  assert.match(html, /<strong>增长<\/strong>/);
  assert.match(html, /<table>.*<th>区域<\/th>.*<td>46000<\/td>/s);
  assert.match(html, /<ul><li>第一<\/li><li>第二<\/li><\/ul>/);
  assert.doesNotMatch(html, /<script>|\*\*|##|\|---/);
  assert.equal(sameOutput('## 结论\n**合计** 增长', '结论 合计 增长'), true);
  assert.equal(sameOutput('a', 'b'), false);
  assert.equal(sameOutput('', ''), false);
});

test('B-098 / B-099 导出 Word：Markdown 变真正的标题、表格、加粗；标题取产出第一个标题，没有就到第一个标点，不在数字中间截断', () => {
  const { markdownToBlocks, reportTitle } = require('./mdBlocks.cjs');
  const { buildDocx } = require('./docx.cjs');
  const md = '# 区域销售简报\n## 一、概况\n华东**增长**明显\n\n| 区域 | 上月 | 本月 |\n|---|---|---|\n| 华东 | 46000 | 52000 |\n\n- 第一条\n1. 编号一';
  const blocks = markdownToBlocks(md);
  assert.deepEqual(blocks.slice(0, 2).map((b) => b.style), ['h2', 'h2']);
  assert.deepEqual(blocks.find((b) => b.table).table, [['区域', '上月', '本月'], ['华东', '46000', '52000']]);
  const xml = buildDocx(blocks).toString('latin1');
  assert.ok(xml.length > 0);
  const flat = JSON.stringify(blocks);
  assert.doesNotMatch(flat, /\*\*|##|\|---/);
  assert.match(flat, /<w:b\/>.*增长/);
  assert.equal(reportTitle({ title: 'x', summary: md }), '区域销售简报');
  assert.equal(reportTitle({ title: '根据这组数据写一份区域销售简报：华东本月52000元、上月46000元' }), '根据这组数据写一份区域销售简报');
  const long = reportTitle({ title: '把华东华南华北西南西北东北六个大区的数据全部汇总一下给我看12345678' });
  assert.ok(!/\d…$/.test(long) || /[^\d]…$/.test(long));
});

test('B-160 例行事务「现在试一次」后「上次」显示试跑时刻，不影响到点照常触发', () => {
  let store = {};
  const fired = [];
  const now = new Date(2026, 11, 4, 10, 5);
  const r = new RoutineScheduler({ read: () => store, write: (s) => (store = s), fire: (x) => fired.push(x.id), now: () => now });
  const id = LIBRARY[1].id;
  assert.equal(r.list().find((x) => x.id === id).lastRun, null);
  r.runNow(id);
  assert.deepEqual(fired, [id]);
  assert.equal(r.list().find((x) => x.id === id).lastRun, '12-04 10:05');
  assert.equal(store.lastRun?.[id], undefined, '试跑不写周期 key，到点照常触发');
});

test('B-159 重启后恢复公司事务：列表、今日完成、各部门累计都回来；在办的标「未完成」并说明；编号接着往下排', async () => {
  const { restoreTasks } = require('./screenState.cjs');
  const now = Date.now();
  const recs = [
    { id: 't-00000001', no: 1, title: '客户投诉发货延迟', source: 'boss', status: 'done', createdAt: now - 5000, finishedAt: now - 1000, decision: { legions: ['legion-cs'], mode: 'one', reason: '客服处理', via: 'model' }, plan: { steps: [{ id: 's1', legionId: 'legion-cs', goal: '回复客户' }] }, outputs: { s1: { text: '## 结论\n已道歉' } }, summary: '## 结论\n已道歉' },
    { id: 't-00000002', no: 2, title: '做推广方案', source: 'boss', status: 'running', createdAt: now - 3000, plan: { steps: [{ id: 's1', legionId: 'legion-ops', goal: '写方案' }] }, outputs: {} },
  ];
  const st = createState();
  assert.equal(restoreTasks(st, recs, now), 2);
  const snap = snapshot(st);
  assert.equal(snap.tasks.length, 2);
  assert.equal(snap.counters.doneToday, 1);
  assert.equal(snap.counters.running, 0, '重启前在办的不能显示成还在执行');
  const t2 = snap.tasks.find((x) => x.id === 't-00000002');
  assert.equal(t2.status, 'failed');
  assert.match(t2.error, /重启/);
  assert.equal(t2.restored, true);
  assert.equal(snap.legionLoad['legion-cs'], undefined); // 没有 legions 注册时不出现
  assert.equal(st.stats['legion-cs'].done, 1);
  assert.equal(restoreTasks(st, recs, now), 0, '重复恢复不叠加');

  // 激活时恢复 + 编号续号
  const { ctx, call } = legionCtx('lhq-restore-', { demoRun: false });
  for (const r of recs) ctx.writeJson(`legion-hq/tasks/${r.id}.json`, r);
  const mod = require('./index.cjs');
  await mod.activate(ctx);
  try {
    const s1 = await call('state');
    assert.deepEqual(s1.tasks.map((x) => x.no).sort(), [1, 2]);
    assert.equal((await call('tasks.get', { taskId: 't-00000002' })).status, 'failed');
    await call('fleet.assign', { legionId: 'legion-finance', machineId: (await call('fleet.list'))[0].id, on: true });
    const r = await call('command', { text: '算一下成本', legions: ['legion-finance'] });
    assert.equal(r.no, 3, '新任务接着最大编号往下排，不再从 #1 重来撞号');
  } finally {
    await mod.deactivate();
  }
});

test('导演台重置后重启：上一轮的事务不再恢复回大屏，编号从 #1 起不撞号；旧记录文件仍保留', async () => {
  const { ctx, call } = legionCtx('lhq-round-', { demoRun: false });
  const now = Date.now();
  const old = { id: 't-0000000a', no: 7, title: '上一轮的事务', source: 'boss', status: 'done', createdAt: now - 5000, finishedAt: now - 1000, plan: { steps: [] }, outputs: {}, summary: '已办完' };
  ctx.writeJson(`legion-hq/tasks/${old.id}.json`, old);
  const mod = require('./index.cjs');
  await mod.activate(ctx);
  try {
    assert.deepEqual((await call('state')).tasks.map((x) => x.no), [7], '没重置过：旧记录（没有 round 字段）照常恢复');
    await call('director.reset');
    assert.equal((await call('state')).tasks.length, 0);
  } finally {
    await mod.deactivate();
  }
  let first;
  await mod.activate(ctx);
  try {
    assert.equal((await call('state')).tasks.length, 0, '重启后不把上一轮的事务恢复回大屏');
    await call('fleet.assign', { legionId: 'legion-finance', machineId: (await call('fleet.list'))[0].id, on: true });
    first = await call('command', { text: '算一下成本', legions: ['legion-finance'] });
    assert.equal(first.no, 1, '重置后编号从 #1 起');
  } finally {
    await mod.deactivate(); // 停用会中止在办的事并写记录，但不开新一轮
  }
  await mod.activate(ctx);
  try {
    const s = await call('state');
    assert.deepEqual(s.tasks.map((x) => x.id), [first.taskId], '只恢复这一轮的事务');
    const next = await call('command', { text: '再算一下成本', legions: ['legion-finance'] });
    assert.equal(next.no, 2, '编号接着这一轮往下排，不和上一轮的 #7 混在一起');
  } finally {
    await mod.deactivate();
  }
  assert.ok(existsSync(ctx.dataPath(`legion-hq/tasks/${old.id}.json`)), '上一轮的记录文件没删，按 taskId 仍能查看');
  assert.equal(JSON.parse(readFileSync(ctx.dataPath('legion-hq/round.json'), 'utf8')).round, 1);
});

test('派活关键词按各语言分隔符拆分：显示连接符（中文「，」、阿语「، 」、英文「, 」）与拆分可逆', async () => {
  const { splitList } = await import(join(DIR, 'src', 'renderer', 'index.mjs'));
  const hints = ['报价', '合同', 'invoice'];
  for (const joiner of ['，', '、', ', ', '، ', '؛ ', '；', '\n', '　']) assert.deepEqual(splitList(hints.join(joiner)), hints, JSON.stringify(joiner));
  assert.deepEqual(splitList(''), []);
  assert.deepEqual(splitList(undefined), []);
});
