// 报错原文不许直接摆给用户（K23）：方案界面 / 主进程回执里不直接放 e.message、r.error、stderr 这类原文。
// 规则与 qiye-app 的 scripts/check-user-facing-errors.mjs 同一份（--solutions 模式扫本仓库每个方案的 src）；
// qiye-app 不在本机（同级目录或 TOTALCLAW_QIYE_APP_DIR）时跳过。确需原样给的，在该行或上一行写 `user-error-ok：理由`。
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const QIYE = resolve(process.env.TOTALCLAW_QIYE_APP_DIR || join(REPO_ROOT, '..', 'totalclaw-qiye-app'));
const GUARD = join(QIYE, 'scripts', 'check-user-facing-errors.mjs');

test('方案源码里没有把报错原文直接给用户的写法', { skip: existsSync(GUARD) ? false : `找不到 qiye-app（${QIYE}），跳过` }, () => {
  const r = spawnSync(process.execPath, [GUARD, '--solutions', REPO_ROOT], { encoding: 'utf8' });
  assert.equal(r.status, 0, `${r.stdout}\n${r.stderr}`);
  assert.match(r.stdout, /✓/);
});
