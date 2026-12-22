#!/usr/bin/env node
// 把 packages/agent-kit 同步进三个比赛方案（方案包必须自包含）。--check 只比对。
import { cpSync, existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
export const KIT_SOLUTIONS = ['workbench-taitu-learning', 'workbench-taitu-ceo', 'workbench-taitu-service'];
const pairs = KIT_SOLUTIONS.flatMap((s) => [[join(root, 'packages/agent-kit/main'), join(root, 'solutions', s, 'src/main/kit')], [join(root, 'packages/agent-kit/web'), join(root, 'solutions', s, 'src/renderer/kit')]]);
export function checkKit() {
  const bad = [];
  for (const [from, to] of pairs) {
    const files = readdirSync(from);
    for (const f of files) if (!existsSync(join(to, f)) || !readFileSync(join(from, f)).equals(readFileSync(join(to, f)))) bad.push(join(to, f));
    if (existsSync(to)) for (const f of readdirSync(to)) if (!files.includes(f)) bad.push(`${join(to, f)} (extra)`);
  }
  return bad;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--check')) {
    const bad = checkKit();
    if (bad.length) { console.error(`不一致：\n${bad.join('\n')}`); process.exit(1); }
  } else {
    // 只覆盖不删除；多出来的旧文件由 --check 报出来，人工处理
    for (const [from, to] of pairs) cpSync(from, to, { recursive: true });
    console.log(`已同步到 ${KIT_SOLUTIONS.length} 个方案`);
  }
}
