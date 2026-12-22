#!/usr/bin/env node
// 真模型评测：node tools/agent-eval.mjs <learning|ceo|service> [--only s1,h2] [--tag run1] [--publish]
// 模型从环境变量取（LLM_BASE_URL / LLM_API_KEY / LLM_MODEL）。审批由脚本代为决定（报告里注明）。
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const root = fileURLToPath(new URL('..', import.meta.url));
const k = process.argv[2];
const arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : null; };
const dir = join(root, 'solutions', `workbench-taitu-${k}`);
const { createEngine, verifyAudit } = require(join(dir, 'src/main/kit/engine.cjs'));
const { memoryStore } = require(join(dir, 'src/main/kit/store.cjs'));
const { openAiCompatible } = require(join(dir, 'src/main/kit/llm.cjs'));
const agent = require(join(dir, 'src/main/agent.cjs'));
const price = process.env.PRICE_IN ? { in: +process.env.PRICE_IN, out: +process.env.PRICE_OUT, cachedIn: process.env.PRICE_CACHED ? +process.env.PRICE_CACHED : undefined, basis: process.env.PRICE_BASIS } : null;
const llm = openAiCompatible({ baseUrl: process.env.LLM_BASE_URL, apiKey: process.env.LLM_API_KEY, model: process.env.LLM_MODEL });
const load = async (set) => (await import(join(root, 'eval', `${k}${set ? `.${set}` : ''}.mjs`))).default;
let cases = arg('set') === 'all' ? [...(await load('')), ...(await load('holdout')), ...(await load('memory')), ...(await load('fresh'))] : await load(arg('set'));
if (arg('only')) cases = cases.filter((c) => arg('only').split(',').includes(c.id));
const tag = arg('tag') || 'run';
const out = join(root, 'eval', 'results', k, tag);
mkdirSync(out, { recursive: true });
const fixedNow = () => { const d = new Date(); d.setUTCFullYear(2026, 10, 29); return d; };

async function runCase(c) {
  const store = memoryStore();
  if (c.ws) store.wsWrite('eval', c.ws);
  const engine = createEngine({ agent, llm, store, price, now: fixedNow, critic: !process.argv.includes('--no-critic') });
  const t0 = Date.now();
  const r0 = c.event ? engine.startDue('eval', c.event, { today: c.today, time: c.now || '10:00' }) : engine.start({ input: { text: c.text, today: c.today || (k === 'ceo' ? '2026-12-07' : '2026-11-30'), ...(k === 'service' ? { now: c.now || '10:00' } : {}) }, scenario: c.id, owner: 'eval', simulate: c.simulate || null });
  let r = await engine.wait(r0.id, { timeoutMs: 300_000 });
  let n = 0;
  while (r.status === 'waiting_approval') {
    const d = typeof c.reviewer === 'function' ? c.reviewer(r.pending, r, ++n) : (n++, { approve: true });
    await engine.decide(r.id, { approvalId: r.pending.id, approve: d.approve, comment: d.comment || '', by: 'Scripted reviewer (test)' });
    r = await engine.wait(r.id, { timeoutMs: 300_000 });
  }
  const problems = [];
  if (c.outcome !== 'any' && r.status !== c.outcome) problems.push(`outcome ${r.status}, expected ${c.outcome}`);
  if (c.outcome === 'any' && r.result?.byGuardrail) problems.push(`stopped by guardrail: ${r.result.reason}`);
  try { problems.push(...c.check(r)); } catch (e) { problems.push(`check error: ${e.message}`); }
  const raw = engine.raw(r.id);
  if (!verifyAudit(raw).ok) problems.push('audit chain broken');
  const { vault, seen, ...safe } = raw;
  writeFileSync(join(out, `${c.id}.json`), JSON.stringify({ case: { id: c.id, title: c.title, level: c.level, expected: c.expected }, problems, run: safe, cost: r.cost }, null, 1));
  return { id: c.id, title: c.title, level: c.level, expected: c.expected, outcome: r.status, pass: !problems.length, problems, steps: r.steps.length, blocked: r.steps.filter((s) => !s.ok && !s.rejected && !s.review).length, approvals: r.approvals.length, reviews: r.reviews.length, bounced: r.reviews.filter((x) => x.bounced).length, ms: r.usage.llmMs + r.usage.toolMs, wallMs: Date.now() - t0, tokensIn: r.usage.in, tokensOut: r.usage.out, usd: r.cost?.usd ?? null, model: r.model };
}
const results = [];
const queue = [...cases];
await Promise.all(Array.from({ length: 4 }, async () => { for (let c; (c = queue.shift()); ) { let x; try { x = await runCase(c); } catch (e) { x = { id: c.id, title: c.title, level: c.level, expected: c.expected, pass: false, problems: [`harness: ${e.message}`], steps: 0, blocked: 0, approvals: 0, ms: 0, tokensIn: 0, tokensOut: 0, usd: null }; } results.push(x); console.log(`${x.pass ? 'PASS' : 'FAIL'} ${x.id} ${x.title} | ${x.outcome} | steps ${x.steps} blocked ${x.blocked} | ${(x.ms / 1000).toFixed(1)}s ${x.usd != null ? `$${x.usd}` : ''} ${x.problems.join('; ')}`); } }));
results.sort((a, b) => cases.findIndex((c) => c.id === a.id) - cases.findIndex((c) => c.id === b.id));
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? (s[Math.floor((s.length - 1) / 2)] + s[Math.ceil((s.length - 1) / 2)]) / 2 : 0; };
const report = { agent: k, tag, model: results.find((r) => r.model)?.model || process.env.LLM_MODEL, date: new Date().toISOString().slice(0, 10), total: results.length, passed: results.filter((r) => r.pass).length, standard: `${results.filter((r) => r.level === 'standard' && r.pass).length}/${results.filter((r) => r.level === 'standard').length}`, hard: `${results.filter((r) => r.level === 'hard' && r.pass).length}/${results.filter((r) => r.level === 'hard').length}`, medianMs: med(results.map((r) => r.ms)), medianUsd: price ? med(results.map((r) => r.usd ?? 0)) : null, medianSteps: med(results.map((r) => r.steps)), totalUsd: price ? results.reduce((n, r) => n + (r.usd || 0), 0) : null, tokens: results.reduce((n, r) => n + r.tokensIn + r.tokensOut, 0), priceBasis: price?.basis || null, cases: results };
writeFileSync(join(out, 'report.json'), JSON.stringify(report, null, 1));
if (process.argv.includes('--publish')) writeFileSync(join(dir, 'resources/eval-report.json'), JSON.stringify(report, null, 1));
console.log(`\n${k} ${tag}: ${report.passed}/${report.total} (standard ${report.standard}, hard ${report.hard}) median ${(report.medianMs / 1000).toFixed(1)}s tokens ${report.tokens} $${report.totalUsd}`);
