// FORMA 珠宝设计工作台（workbench-jewelry）：发布文件够本机服务运行、起停与固定会话、假宿主端到端
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync } from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, normalize, relative } from 'node:path';
import { test } from 'node:test';
import { SOLUTIONS_DIR, walkFiles } from '../tools/lib/common.mjs';

const DIR = join(SOLUTIONS_DIR, 'workbench-jewelry');
const manifest = JSON.parse(readFileSync(join(DIR, 'solution.json'), 'utf8'));
const published = walkFiles(DIR).filter((f) => manifest.distribution.files.some((p) => (p.endsWith('/') ? f.startsWith(p) : f === p)));
const req = createRequire(join(DIR, 'src/main/index.cjs'));
const { createStudio, nodeOk, health } = req('./studio.cjs');

const freePort = () => new Promise((resolve) => {
  const s = http.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => resolve(p)); });
});
const call = (port, path, { method = 'GET', headers = {}, body } = {}) => new Promise((resolve, reject) => {
  const data = body === undefined ? undefined : JSON.stringify(body);
  const r = http.request({ host: '127.0.0.1', port, method, path, headers: { Host: `127.0.0.1:${port}`, ...(data ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } : {}), ...headers } }, (res) => {
    let s = '';
    res.on('data', (c) => { s += c; });
    res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: s }));
  });
  r.on('error', reject);
  r.end(data);
});
const plainNode = async () => ({ command: process.execPath, env: {}, label: 'test' });

function publishedCopy() {
  const root = mkdtempSync(join(tmpdir(), 'forma-pkg-'));
  for (const f of published) {
    mkdirSync(dirname(join(root, f)), { recursive: true });
    cpSync(join(DIR, f), join(root, f));
  }
  return root;
}

test('Node 版本门槛 20', () => {
  for (const v of ['v20.0.0', 'v22.13.0', 'v24.1.0']) assert.ok(nodeOk(v), v);
  for (const v of ['v18.19.0', '', null, 'garbage']) assert.ok(!nodeOk(v), String(v));
});

test('本机服务与页面的静态 import 全部落在发布文件里；单文件不超 2MB', () => {
  const pub = new Set(published);
  const seen = new Set();
  const visit = (rel) => {
    if (seen.has(rel)) return;
    seen.add(rel);
    assert.ok(pub.has(rel), `未发布却被引用：${rel}`);
    const text = readFileSync(join(DIR, rel), 'utf8');
    for (const m of text.matchAll(/(?:from|import)\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g)) {
      visit(relative(DIR, normalize(join(DIR, dirname(rel), m[1]))).split('\\').join('/'));
    }
  };
  visit('app/server.mjs');
  visit('app/dist/app.mjs');
  visit('app/dist/fireflies.mjs');
  assert.ok(seen.size >= 15, `只走到 ${seen.size} 个文件`);
  for (const f of ['index.html', 'style.css', 'assets/mark.svg', 'vendor/model-viewer/model-viewer.min.js']) assert.ok(pub.has(`app/dist/${f}`), f);
  assert.ok(!published.some((f) => f.startsWith('app/tests/') || f.endsWith('.zip')), '测试和托管下载包不下发');
});

test('只有入口文件 require electron；渲染层不 import vue', () => {
  for (const f of ['studio.cjs', 'polish.cjs']) assert.doesNotMatch(readFileSync(join(DIR, 'src/main', f), 'utf8'), /require\(\s*['"](?:electron|host:)/, f);
  assert.doesNotMatch(readFileSync(join(DIR, 'src/renderer/index.mjs'), 'utf8'), /from\s+['"]vue['"]/);
});

test('发布副本：起服务、固定会话、页面可嵌入、数据不写进方案包、停服务', async () => {
  const pkg = publishedCopy();
  const workDir = mkdtempSync(join(tmpdir(), 'forma-work-'));
  const home = mkdtempSync(join(tmpdir(), 'forma-home-'));
  const port = await freePort();
  let saved;
  const studio = createStudio({ appDir: join(pkg, 'app'), workDir, home, savedPort: () => port, savePort: (p) => { saved = p; }, pickNode: plainNode });
  try {
    const url = await studio.openUrl();
    assert.equal(saved, port);
    const m = new RegExp(`^http://127\\.0\\.0\\.1:${port}/#session=([a-f0-9]{64})$`).exec(url);
    assert.ok(m, url);
    assert.equal(await studio.openUrl(), url, '会话固定，重开沿用');
    assert.equal(readFileSync(join(workDir, 'local', 'session.key'), 'utf8'), m[1]);
    const page = await call(port, '/');
    assert.equal(page.status, 200);
    assert.equal(page.headers['x-frame-options'], undefined, '方案内允许嵌入');
    assert.match(page.body, /<title>FORMA · 戒指设计工作台<\/title>/);
    // 页面拿地址里的会话去换 Cookie：同一个会话目录，不新建
    const origin = `http://127.0.0.1:${port}`;
    const s = await call(port, '/api/session', { method: 'POST', headers: { Origin: origin, Authorization: `Bearer ${m[1]}` }, body: {} });
    assert.equal(s.status, 200);
    assert.equal(JSON.parse(s.body).token, m[1]);
    assert.equal(JSON.parse(s.body).hosted, '', '方案内不接托管网页');
    const st = await call(port, '/api/state', { headers: { Authorization: `Bearer ${m[1]}` } });
    assert.equal(st.status, 200);
    assert.deepEqual(JSON.parse(st.body).projects, []);
    // 托管网页来源一律拒绝
    const hosted = await call(port, '/api/state', { headers: { Origin: 'https://forma-ring-atelier-k8m2.candidbuddy10.chatgpt.site', Authorization: `Bearer ${m[1]}` } });
    assert.equal(hosted.status, 403);
    assert.ok(existsSync(join(workDir, 'data', 'profiles')), '会话写在工作目录');
    assert.ok(!existsSync(join(pkg, 'app', '.atelier-data')) && !existsSync(join(pkg, 'app', '.local')), '不往方案包里写数据');
    const status = await studio.status();
    assert.equal(status.running, true);
    assert.equal(status.libtv.present, false);
  } finally {
    await studio.stop();
  }
  assert.equal(await health(port), 'free');
});

test('端口被别的程序占着就顺延；已在跑的同目录服务直接复用，别的目录的不复用', async () => {
  const workDir = mkdtempSync(join(tmpdir(), 'forma-work-'));
  const blocker = http.createServer((_q, r) => r.end('not ours')).listen(0, '127.0.0.1');
  await new Promise((r) => blocker.once('listening', r));
  const taken = blocker.address().port;
  const a = createStudio({ appDir: join(DIR, 'app'), workDir, savedPort: () => taken, pickNode: plainNode });
  const other = mkdtempSync(join(tmpdir(), 'forma-work-'));
  let b;
  try {
    const { port } = await a.start();
    assert.notEqual(port, taken);
    const again = createStudio({ appDir: join(DIR, 'app'), workDir, savedPort: () => port, pickNode: async () => { throw new Error('不该再起一个'); } });
    assert.equal((await again.start()).port, port);
    b = createStudio({ appDir: join(DIR, 'app'), workDir: other, savedPort: () => port, pickNode: plainNode });
    assert.notEqual((await b.start()).port, port, '别的数据目录另起一个');
  } finally {
    await a.stop();
    if (b) await b.stop();
    blocker.close();
  }
});

test('假宿主：activate 注册动作、数据只进 jewelry/、deactivate 停服务；系统浏览器只开白名单网站', async () => {
  const dataRoot = mkdtempSync(join(tmpdir(), 'forma-data-'));
  const port = await freePort();
  const handlers = new Map();
  const store = { 'jewelry/settings.json': { port } };
  const ctx = {
    id: manifest.id,
    version: manifest.version,
    log: { info() {}, warn() {} },
    dataPath: (rel) => {
      assert.ok(rel === 'jewelry' || rel.startsWith('jewelry/'), rel);
      return join(dataRoot, rel);
    },
    packagePath: (rel) => join(DIR, rel),
    readJson: (rel, fb) => (rel in store ? store[rel] : fb),
    writeJson: (rel, v) => { store[rel] = v; },
    handle: (a, fn) => handlers.set(a, fn),
    emit() {},
  };
  const mod = req('./index.cjs');
  mod.activate(ctx);
  for (const a of ['status', 'start', 'open', 'restart', 'openInBrowser', 'openExternal', 'readClipboard', 'polishIdea', 'pickFolder', 'revealWorkDir']) assert.ok(handlers.has(a), a);
  // 假宿主没有 host: 模块（主模型）：润色给出升级提示，不崩
  await assert.rejects(handlers.get('polishIdea')({ idea: '三个钻石' }), /不支持调用主模型/);
  try {
    const st = await handlers.get('start')();
    assert.equal(st.running, true);
    assert.equal(st.port, port);
    assert.equal(st.version, manifest.version);
    const { url } = await handlers.get('open')();
    assert.match(url, /#session=[a-f0-9]{64}$/);
    const re = await handlers.get('restart')();
    assert.equal(re.port, port, '重启后端口不变');
    assert.equal((await handlers.get('open')()).url, url, '重启后会话不变');
  } finally {
    await mod.deactivate();
  }
  assert.equal(await health(port), 'free');
  // 用系统浏览器打开：LibTV 授权页 + 取 API Key 的两个控制台
  for (const good of ['https://www.liblib.tv/auth?x=1', 'https://developers.tripo3d.com/zh/keys', 'https://bailian.console.aliyun.com/?apiKey=1#/api-key', 'https://help.aliyun.com/zh/model-studio/tripo-3d-generation-guide']) assert.equal(mod.allowedExternalUrl(good), good, good);
  for (const bad of ['http://www.liblib.tv/', 'https://evil.com/?liblib.tv', 'https://user:pw@liblib.tv/', 'https://tripo3d.com.evil.cn/keys', 'file:///etc/passwd']) assert.equal(mod.allowedExternalUrl(bad), '', bad);
});

test('AI 润色：带上已选参数、关思考，清掉思考和前缀；空构想、主模型出错给中文提示', async () => {
  const { createPolisher, cleanPolished } = req('./polish.cjs');
  let seen;
  const polish = createPolisher({ complete: async (r) => { seen = r; return '<think>想想</think>\n润色后的设计构想：“三颗圆形明亮式钻石呈一字排列，\n铂金爪镶。”'; } });
  const out = await polish({ idea: '三个钻石', params: [['材质', '铂金'], ['主石切工', '圆形明亮式']] });
  assert.equal(out.idea, '三颗圆形明亮式钻石呈一字排列，铂金爪镶。');
  assert.equal(seen.thinking, false);
  assert.equal(seen.messages[0].role, 'system');
  assert.match(seen.messages[1].content, /材质：铂金\n主石切工：圆形明亮式[\s\S]*三个钻石\n\n必须遵守：\n金属只用铂金。$/);
  assert.match(seen.messages[0].content, /以参数为准/);
  await assert.rejects(polish({ idea: '   ' }), /先写几个字/);
  // 参数优先：无辅石 / 无主石写成排除项；圆环符号换成圆形明亮式；构想为空时只按参数写
  await polish({ idea: '', params: [['类型', '排钻戒'], ['材质', '18K白金'], ['镶嵌', '主石：钻石、辅石：无辅石'], ['主石切工', '圆环符号']] });
  const user = seen.messages[1].content;
  assert.match(user, /主石切工：圆形明亮式/);
  assert.doesNotMatch(user, /圆环符号/);
  assert.match(user, /（空，只根据参数写）/);
  assert.match(user, /必须遵守：\n不要任何辅石、碎钻或彩色点缀（直接不提，不写否定句）。\n金属只用18K白金。/);
  assert.match(user, /类型：排钻戒\n类型说明：戒圈正面一排大小相近的圆钻/);
  assert.match(seen.messages[0].content, /不要写「无辅石」「不设辅石」/);
  const { TYPE_HINTS } = req('./polish.cjs');
  const { catalog } = await import(join(DIR, 'app/dist/catalog.mjs'));
  assert.deepEqual(Object.keys(TYPE_HINTS).sort(), [...catalog.类型[0].values].sort(), '每种类型都有结构说明');
  assert.equal(seen.temperature, 0.4);
  await assert.rejects(createPolisher({ complete: async () => { throw new Error('402 余额不足'); } })({ idea: '三个钻石' }), /主模型没有返回润色结果：402 余额不足/);
  await assert.rejects(createPolisher({ complete: async () => '<think>只有思考</think>' })({ idea: '三个钻石' }), /内容为空/);
  assert.equal(cleanPolished('x'.repeat(2000)).length, 1500);
});

test('设计参数：每个选项都有配图，而且在发布范围内', async () => {
  const { catalog } = await import(join(DIR, 'app/dist/catalog.mjs'));
  const files = new Set(published.map((f) => f.normalize('NFC')));
  const missing = Object.values(catalog).flat().filter((g) => g.field !== 'metal') // 材质图另有文件名对照表
    .flatMap((g) => g.values.map((v) => `app/dist/assets/options/${g.field}/${v}.jpg`)).filter((f) => !files.has(f));
  assert.deepEqual(missing, []);
});
