#!/usr/bin/env node
// 开发核对用：起评委网页，跑一个场景，截图。node tools/dubai-demo-shot.mjs <agent> <scenarioId> <out.png> [ar]
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const root = fileURLToPath(new URL('..', import.meta.url));
const { chromium } = createRequire(join(root, '../totalclaw-qiye-app/package.json'))('playwright');
const [agent, sc, out, lang] = process.argv.slice(2);
const port = 8390 + Math.floor(Math.random() * 100);
const srv = spawn(process.execPath, [join(root, 'tools/agent-serve.mjs')], { env: { ...process.env, AGENTS: agent, PORT: String(port), ACCESS_CODE: 'demo-code-1', DATA_DIR: mkdtempSync(join(tmpdir(), 'ds-')) }, stdio: 'pipe' });
await new Promise((ok, no) => { srv.stdout.on('data', (d) => /Ready/.test(d) && ok()); srv.stderr.on('data', (d) => no(new Error(String(d)))); });
const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/401/.test(m.text()) && errs.push(m.text()));
try {
  await p.goto(`http://127.0.0.1:${port}/${agent}/#code=demo-code-1${lang === 'zh' ? '&lang=zh' : ''}`);
  await p.waitForSelector('.ak-sc');
  const i = (await p.evaluate(() => fetch('api/meta').then((r) => r.json()))).scenarios.findIndex((s) => s.id === sc);
  if (lang === 'ar') await p.click('.ak-util button:nth-child(2)');
  await p.locator('.ak-sc').nth(i).click();
  await p.click('[data-t=start]');
  for (let n = 0; n < 6; n++) {
    await p.waitForSelector('[data-t=approve], [data-t=result]', { timeout: 120000 });
    if (await p.locator('[data-t=result]').count()) break;
    if (n === 0) { await p.waitForTimeout(1200); await p.locator('[data-t=approve]').scrollIntoViewIfNeeded(); await p.waitForTimeout(500); await p.screenshot({ path: out.replace('.png', '-ask.png') }); }
    await p.click('[data-t=approve]'); await p.waitForTimeout(700);
  }
  await p.waitForTimeout(600); await p.evaluate(() => document.querySelector('.ak').scrollTo(0, 0)); await p.screenshot({ path: out });
  console.log('ok', errs);
} finally { await b.close(); srv.kill(); }
