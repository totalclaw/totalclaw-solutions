#!/usr/bin/env node
// 检查规则改正后，用存下来的运行记录重新判分（不重跑模型）。用法：node tools/agent-eval-rescore.mjs <agent> <结果目录/tag> <用例id,…> [--set holdout]
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const [k, dir, ids] = process.argv.slice(2);
const i = process.argv.indexOf('--set');
const cases = (await import(join(root, 'eval', `${k}${i > 0 ? `.${process.argv[i + 1]}` : ''}.mjs`))).default;
const report = JSON.parse(readFileSync(join(dir, 'report.json'), 'utf8'));
for (const id of ids.split(',')) {
  const c = cases.find((x) => x.id === id);
  const { run } = JSON.parse(readFileSync(join(dir, `${id}.json`), 'utf8'));
  const row = report.cases.find((x) => x.id === id && x.title === c.title);
  const problems = [];
  if (c.outcome !== 'any' && run.status !== c.outcome) problems.push(`outcome ${run.status}, expected ${c.outcome}`);
  if (c.outcome === 'any' && run.result?.byGuardrail) problems.push(`stopped by guardrail: ${run.result.reason}`);
  problems.push(...c.check(run));
  console.log(id, row.pass, '→', !problems.length, problems.join('; '));
  Object.assign(row, { pass: !problems.length, problems, rescored: true });
}
report.passed = report.cases.filter((x) => x.pass).length;
writeFileSync(join(dir, 'report.json'), JSON.stringify(report, null, 1));
