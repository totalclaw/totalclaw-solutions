#!/usr/bin/env node
// 录参赛演示：真实评委网页 + 真模型，1920×1080，英文字幕，右下角留出参赛者摄像头小窗。
// 旁白用 macOS 本机语音（say）逐句合成，录制时按每句时长留足时间，最后混进视频；VOICE 环境变量可换音色。
// 用法：node tools/dubai-record.mjs <agent> <输出目录> [zh]（zh：中文界面与字幕，内部审核用）  → <agent>-demo.mp4 / .srt / -narration.txt
import { createRequire } from 'node:module';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const { chromium } = createRequire(join(root, '../totalclaw-qiye-app/package.json'))('playwright');
const [agent, outDir, lang] = process.argv.slice(2);
const zh = lang === 'zh';
mkdirSync(outDir, { recursive: true });
const sum = JSON.parse(readFileSync(join(root, 'eval/results/summary.json'), 'utf8'))[agent];
const S = JSON.parse(readFileSync(join(root, zh ? 'eval/storyboard.zh.json' : 'eval/storyboard.json'), 'utf8'))[agent];
const fill = (t) => t.replace(/\{(\w+)\}/g, (_, k) => ({ passed: sum.passedRuns, runs: sum.runs, blind: zh ? `${sum.blind.passed}/${sum.blind.total}` : `${sum.blind.passed} of ${sum.blind.total}`, secs: (sum.medianMs / 1000).toFixed(0), usd: sum.medianUsd.toFixed(3), cases: sum.caseCount }[k] ?? `{${k}}`));

const NAME = (zh ? { learning: '泰途AI社区学堂', ceo: '泰途AICEO助理', service: '泰途AI客服销售台' } : { learning: 'Taitu-AI-Community-Learning', ceo: 'Taitu-AI-Chief-of-Staff', service: 'Taitu-AI-Service-Desk' })[agent] || agent;
const tmp = mkdtempSync(join(tmpdir(), 'rec-'));
const port = 8420 + Math.floor(Math.random() * 60);
const srv = spawn(process.execPath, [join(root, 'tools/agent-serve.mjs')], { env: { ...process.env, AGENTS: agent, PORT: String(port), ACCESS_CODE: 'demo-code-1', DATA_DIR: join(tmp, 'data') }, stdio: 'pipe' });
await new Promise((ok, no) => { srv.stdout.on('data', (d) => /Ready/.test(d) && ok()); srv.stderr.on('data', (d) => no(new Error(String(d)))); });
const browser = await chromium.launch({ channel: 'chrome', args: ['--window-size=1440,1000', '--hide-scrollbars'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 810 }, deviceScaleFactor: 4 / 3 });
const VOICE = process.env.VOICE || (zh ? 'Han (Premium)' : 'Daniel');
const clips = new Map();
let speakUntil = 0;
/** 先把每句旁白合成好，量出时长 */
function synth(text) {
  const t = fill(text);
  if (clips.has(t)) return clips.get(t);
  const file = join(tmp, `v${clips.size}.aiff`);
  const spoken = t.replace(/2\.0/g, zh ? '二点零' : 'two point zero').replace(/ID/g, 'I D');
  const r = spawnSync('say', ['-v', VOICE, '-o', file, spoken], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`say: ${r.stderr}`);
  const dur = Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' }).stdout);
  clips.set(t, { file, dur });
  return clips.get(t);
}
for (const c of Object.values(S.cap)) synth(c);
const frames = [];
const captions = [];
let t0 = 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const now = () => (Date.now() - t0) / 1000;

async function caption(text, ms) {
  const t = fill(text);
  const clip = synth(text);
  // 上一句没念完不换字幕
  const wait = speakUntil - Date.now();
  if (wait > 0) await sleep(wait);
  if (captions.length) captions[captions.length - 1].end ??= now();
  captions.push({ start: now(), end: null, text: t, clip });
  speakUntil = Date.now() + clip.dur * 1000 + 250;
  await page.evaluate((x) => { document.querySelector('#rec-cap').textContent = x; }, t);
  if (ms) await sleep(Math.max(ms * (S.pace ?? 1), clip.dur * 1000 + 350));
}
async function slate(html, ms) {
  await page.evaluate((x) => { const e = document.querySelector('#rec-slate'); e.innerHTML = x; e.style.display = x ? 'flex' : 'none'; document.querySelector('#rec-cur').style.display = x ? 'none' : 'block'; }, html ? fill(html) : '');
  if (ms) await sleep(ms);
}
async function click(loc) {
  const l = typeof loc === 'string' ? page.locator(loc).first() : loc;
  await l.scrollIntoViewIfNeeded();
  const b = await l.boundingBox();
  await page.evaluate(([x, y]) => { const c = document.querySelector('#rec-cur'); c.style.left = `${x}px`; c.style.top = `${y}px`; }, [b.x + b.width / 2, b.y + b.height / 2]);
  await sleep(550);
  await l.click();
}
async function runScenario(id, { approveAfter = 4200, decide = 'approve', comment = '', hold = 4500, waitCap, askCap, endCap }) {
  const list = (await page.evaluate(() => fetch('api/meta').then((r) => r.json()))).scenarios;
  await page.evaluate(() => document.querySelector('.ak').scrollTo({ top: 0 }));
  await click(page.locator('.ak-in .ak-card').first().locator('.ak-sc').nth(list.findIndex((s) => s.id === id)));
  await sleep(900);
  await click('[data-t=start]');
  await page.locator('[data-t=result]').waitFor({ state: 'detached', timeout: 3000 }).catch(() => {});
  if (waitCap) await caption(waitCap);
  for (let n = 0; n < 6; n++) {
    await page.waitForSelector('[data-t=approve], [data-t=result]', { timeout: 120_000 });
    if (await page.locator('[data-t=result]').count()) break;
    if (n === 0 && askCap) await caption(askCap);
    await sleep(n === 0 ? approveAfter : 1500);
    if (n === 0 && decide === 'reject') { await page.fill('#ak-c', comment); await sleep(700); await click('[data-t=reject]'); } else await click('[data-t=approve]');
    await sleep(500);
  }
  await page.evaluate(() => document.querySelector('.ak').scrollTo({ top: 0, behavior: 'smooth' }));
  if (endCap) await caption(endCap);
  await sleep(hold);
}

try {
  await page.goto(`http://127.0.0.1:${port}/${agent}/#code=demo-code-1${zh ? '&lang=zh' : ''}`);
  await page.waitForSelector('.ak-sc');
  await page.evaluate(() => {
    const accent = getComputedStyle(document.querySelector('.ak')).getPropertyValue('--ac');
    document.querySelector('#app').style.height = 'calc(100vh - 113px)';
    const add = (id, css) => { const e = document.createElement('div'); e.id = id; e.style.cssText = css; if (id !== 'rec-cur') e.style.zoom = 0.75; document.body.append(e); };
    const font = 'font-family:"Microsoft YaHei",-apple-system,sans-serif;';
    add('rec-bar', 'position:fixed;left:0;right:0;bottom:0;height:150px;background:#171512;z-index:90');
    add('rec-cap', `${font}position:fixed;left:48px;right:430px;bottom:0;height:150px;display:flex;align-items:center;color:#fff;font-size:31px;line-height:1.32;z-index:91`);
    add('rec-slate', `${font}position:fixed;left:0;right:0;top:0;bottom:150px;background:#f6f3ec;z-index:80;display:none;flex-direction:column;justify-content:center;padding:0 140px;color:#1c1b19;--ac:${accent}`);
    add('rec-cur', 'position:fixed;left:960px;top:400px;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:rgba(23,21,18,.28);border:3px solid #171512;z-index:99;transition:left .5s ease,top .5s ease;pointer-events:none');
    const st = document.createElement('style');
    st.textContent = '#rec-slate h1{font-size:96px;margin:0 0 18px;color:var(--ac);line-height:1.05}#rec-slate h2{font-size:60px;margin:0 0 22px;line-height:1.15;max-width:1500px}#rec-slate p{font-size:36px;margin:0 0 14px;max-width:1500px;line-height:1.4}#rec-slate .num{font-size:150px;font-weight:700;color:var(--ac);line-height:1}#rec-slate .src{font-size:22px;color:#66615a;margin-top:26px}#rec-slate .msg{font-size:34px;background:#fffdf8;border:2px solid #d8d0c0;border-radius:16px;padding:26px 32px;max-width:1500px;margin-bottom:26px}#rec-slate table{border-collapse:collapse;font-size:32px}#rec-slate td,#rec-slate th{text-align:left;padding:14px 40px 14px 0;border-bottom:2px solid #ddd5c5}';
    document.head.append(st);
  });
  const cdp = await page.context().newCDPSession(page);
  // 窗口要比视口高出标题栏，否则 fixed 元素按窗口算，底部会留白
  const { windowId } = await cdp.send('Browser.getWindowForTarget');
  await cdp.send('Browser.setWindowBounds', { windowId, bounds: { width: 1440, height: 897 } });
  await sleep(500);
  let i = 0, rolling = true;
  // 逐帧截完整视口（屏幕流只给窗口大小，会裁掉字幕条）
  const roll = async () => {
    while (rolling) {
      const t = Date.now() / 1000;
      const f = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 90, optimizeForSpeed: true, captureBeyondViewport: true, clip: { x: 0, y: 0, width: 1440, height: 810, scale: 4 / 3 } }).catch(() => null);
      if (!f) continue;
      const name = join(tmp, `f${String(i++).padStart(6, '0')}.jpg`);
      writeFileSync(name, Buffer.from(f.data, 'base64'));
      frames.push({ name, t });
    }
  };
  await slate(S.slates.title);
  await sleep(400);
  t0 = Date.now();
  const rolled = roll();
  await caption(S.cap.title, 7500);
  await slate(S.slates.problem);
  await caption(S.cap.problem, 11000);
  await slate('');
  await caption(S.cap.start, 1500);
  await runScenario(S.main.id, { ...S.main, waitCap: S.cap.work, askCap: S.cap.ask, endCap: S.cap.result });
  await click(page.locator('[data-tab=how]'));
  await caption(S.cap.how1, 8500);
  // 记忆与值守：到下一天，智能体自己发起
  await click(page.locator('[data-tab=desk]'));
  await caption(S.cap.desk, 3000);
  for (let d = 0; d < (S.watchDays ?? 1) && !(await page.locator('[data-t=due]').count()); d++) { await click('[data-t=nextday]'); await sleep(900); }
  if (await page.locator('[data-t=due]').count()) { await caption(S.cap.watch, 1200); await click(page.locator('[data-t=due]').first()); await page.waitForSelector('[data-t=approve], [data-t=result]', { timeout: 60_000 }).catch(() => {}); await sleep(1800); const stop = page.locator('.ak-in .ak-row .ak-btn').nth(1); if (await stop.count()) await stop.click().catch(() => {}); }
  await click(page.locator('[data-tab=run]'));
  await runScenario(S.second.id, { ...S.second, waitCap: S.cap.second, askCap: S.cap.secondAsk, endCap: S.cap.secondEnd });
  await click(page.locator('[data-tab=tests]'));
  await caption(S.cap.tests, 8500);
  await slate(S.slates.why);
  await caption(S.cap.why, 9000);
  await slate(S.slates.next);
  await caption(S.cap.next, 7500);
  await sleep(Math.max(0, speakUntil - Date.now()));
  captions[captions.length - 1].end = now();
  const total = now();
  rolling = false;
  await rolled;
  const list = frames.map((f, n) => `file '${f.name}'\nduration ${Math.max(0.001, n + 1 < frames.length ? frames[n + 1].t - f.t : t0 / 1000 + total - f.t).toFixed(4)}`).join('\n');
  writeFileSync(join(tmp, 'list.txt'), `${list}\nfile '${frames[frames.length - 1].name}'\n`);
  const mp4 = join(outDir, zh ? `${NAME}-演示视频.mp4` : `${agent}-demo.mp4`);
  const ff = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(tmp, 'list.txt'), '-vf', 'fps=30,scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-t', total.toFixed(2), '-movflags', '+faststart', join(tmp, 'silent.mp4')], { encoding: 'utf8' });
  if (ff.status !== 0) throw new Error(ff.stderr);
  const inputs = captions.flatMap((c) => ['-i', c.clip.file]);
  const graph = `${captions.map((c, n) => `[${n + 1}:a]aresample=48000,adelay=${Math.round(c.start * 1000) + 120}:all=1[a${n}]`).join(';')};${captions.map((_, n) => `[a${n}]`).join('')}amix=inputs=${captions.length}:normalize=0,loudnorm=I=-16:TP=-1.5,apad[mix]`;
  const mx = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(tmp, 'silent.mp4'), ...inputs, '-filter_complex', graph, '-map', '0:v', '-map', '[mix]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-t', total.toFixed(2), '-movflags', '+faststart', mp4], { encoding: 'utf8' });
  if (mx.status !== 0) throw new Error(mx.stderr);
  const ts = (s) => { const ms = Math.round(s * 1000); const p = (n, w = 2) => String(n).padStart(w, '0'); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
  writeFileSync(join(outDir, zh ? `${NAME}-字幕.srt` : `${agent}-demo.srt`), captions.map((c, n) => `${n + 1}\n${ts(c.start)} --> ${ts(c.end)}\n${c.text}\n`).join('\n'));
  writeFileSync(join(outDir, zh ? `${NAME}-讲解词.txt` : `${agent}-narration.txt`), captions.map((c) => `[${Math.floor(c.start / 60)}:${String(Math.floor(c.start % 60)).padStart(2, '0')}] ${c.text}`).join('\n'));
  console.log(`${agent} ${total.toFixed(1)}s frames ${frames.length} words ${captions.map((c) => c.text).join(' ').split(/\s+/).length} → ${mp4}`);
} finally {
  await browser.close();
  srv.kill();
}
