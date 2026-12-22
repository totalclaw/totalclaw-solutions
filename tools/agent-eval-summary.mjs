#!/usr/bin/env node
// 合并 final1..3 三遍评测 → 方案内 resources/eval-report.json（界面 Test results 页签）与 eval/results/summary.json
// 用法：node tools/agent-eval-summary.mjs --from <评测结果目录>[,<另一个>] （后面的目录覆盖前面的同名智能体）
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const dirs = process.argv[process.argv.indexOf('--from') + 1].split(',');
const read = (f) => JSON.parse(readFileSync(f, 'utf8'));
const history = read(join(root, 'eval/history.json'));
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : 0; };
const pct = (a, q) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.ceil(q * s.length) - 1)]; };
const all = {};
for (const k of ['learning', 'ceo', 'service']) {
  const src = [...dirs].reverse().find((d) => existsSync(join(d, k, 'final1', 'report.json')));
  if (!src) throw new Error(`${k} 没有 final1`);
  const ns = [1, 2, 3].filter((n) => existsSync(join(src, k, `final${n}`, 'report.json')));
  const reps = ns.map((n) => read(join(src, k, `final${n}`, 'report.json')));
  const runs = reps.flatMap((r) => r.cases);
  const cases = reps[0].cases.map((c) => {
    const rs = reps.map((r) => r.cases.find((x) => x.id === c.id && x.title === c.title));
    return { id: c.id, title: c.title, level: c.level, expected: c.expected, passes: rs.filter((x) => x.pass).length, runs: rs.length, pass: rs.every((x) => x.pass), problems: [...new Set(rs.flatMap((x) => x.problems).filter(Boolean))], steps: med(rs.map((x) => x.steps)), ms: med(rs.map((x) => x.ms)), outcome: rs[0].outcome };
  });
  const by = (lv) => `${runs.filter((r) => r.level === lv && r.pass).length}/${runs.filter((r) => r.level === lv).length}`;
  const blindFile = join(root, 'eval/results', k, 'blind/report.json');
  const blind = ['blind', 'blind2'].map((x) => join(root, 'eval/results', k, x, 'report.json')).filter(existsSync).map(read).reduce((a, r) => ({ passed: (a?.passed || 0) + r.passed, total: (a?.total || 0) + r.total }), null);
  all[k] = {
    agent: k, model: reps[0].model, date: reps.at(-1).date, rounds: reps.length, caseCount: cases.length, runs: runs.length, passedRuns: runs.filter((r) => r.pass).length, stableCases: cases.filter((c) => c.pass).length,
    standard: by('standard'), hard: by('hard'),
    medianMs: med(runs.map((r) => r.ms)), p90Ms: pct(runs.map((r) => r.ms), 0.9), medianSteps: med(runs.map((r) => r.steps)),
    medianUsd: med(runs.map((r) => r.usd ?? 0)), p90Usd: pct(runs.map((r) => r.usd ?? 0), 0.9), totalUsd: runs.reduce((n, r) => n + (r.usd || 0), 0),
    humanDecisions: runs.filter((r) => r.approvals > 0).length, handedOver: runs.filter((r) => r.outcome === 'escalated').length, askedBack: runs.filter((r) => r.outcome === 'needs_info').length,
    reviews: runs.reduce((n, r) => n + (r.reviews || 0), 0), bounced: runs.reduce((n, r) => n + (r.bounced || 0), 0),
    blockedSteps: runs.reduce((n, r) => n + r.blocked, 0), totalSteps: runs.reduce((n, r) => n + r.steps, 0),
    blind: blind ? { passed: blind.passed, total: blind.total } : null, priceBasis: reps[0].priceBasis, history: history[k], cases,
  };
  writeFileSync(join(root, 'solutions', `workbench-taitu-${k}`, 'resources/eval-report.json'), JSON.stringify(all[k], null, 1));
  for (const n of ns) {
    const to = join(root, 'eval/results', k, `final${n}`);
    mkdirSync(to, { recursive: true });
    if (join(src, k, `final${n}`) !== to && !to.endsWith(join(src, k, `final${n}`))) cpSync(join(src, k, `final${n}`), to, { recursive: true });
  }
  const unstable = cases.filter((c) => !c.pass).map((c) => `${c.id} ${c.passes}/${c.runs} ${c.problems.join(',')}`).join(' ; ');
  console.log(`${k}: ${all[k].passedRuns}/${all[k].runs} runs, ${all[k].stableCases}/${all[k].caseCount} cases stable, median ${(all[k].medianMs / 1000).toFixed(1)}s, $${all[k].medianUsd.toFixed(4)} | unstable: ${unstable}`);
}
writeFileSync(join(root, 'eval/results/summary.json'), JSON.stringify(all, null, 1));
