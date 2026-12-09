/**
 * FORMA 珠宝设计工作台的本机服务管理：选 Node、起停 app/server.mjs、给出带固定本机会话的打开地址。
 * 不碰宿主模块（host: 只在 index.cjs 里 require），便于用假 spawn / 真 node 单测。
 */
const { spawn: nodeSpawn, execFile } = require('node:child_process');
const { createHash, randomBytes } = require('node:crypto');
const { existsSync, mkdirSync, openSync, closeSync, readFileSync, writeFileSync } = require('node:fs');
const http = require('node:http');
const { join, resolve } = require('node:path');
const { homedir } = require('node:os');

const SERVICE = 'forma-jewelry-workbench';
/** 方案内默认端口：与单独运行的 43821 错开；被占用时依次往后试（换端口浏览器存储会分开，所以记住用过的那个） */
const BASE_PORT = 43831;
const PORT_TRIES = 10;
const MIN_NODE = [20, 0];

const exe = (name) => (process.platform === 'win32' ? `${name}.exe` : name);

function nodeOk(version) {
  const m = /^v?(\d+)\.(\d+)/.exec(String(version || '').trim());
  if (!m) return false;
  const [a, b] = [Number(m[1]), Number(m[2])];
  return a > MIN_NODE[0] || (a === MIN_NODE[0] && b >= MIN_NODE[1]);
}

function versionOf(file, timeout = 4000) {
  return new Promise((done) => {
    execFile(file, ['--version'], { timeout, windowsHide: true, env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' } }, (e, out) => done(e ? null : String(out).trim()));
  });
}

/**
 * 选运行本机服务的 Node：系统 node（≥20，图形界面启动的应用 PATH 常不全，补常见安装位置）→ 宿主自带运行时（ELECTRON_RUN_AS_NODE）。
 * 返回 { command, env, label }。
 */
async function pickNode({ probe = versionOf, candidates } = {}) {
  const list = candidates || [
    'node',
    ...(process.platform === 'win32'
      ? [join(process.env.ProgramFiles || 'C:\\Program Files', 'nodejs', 'node.exe')]
      : ['/opt/homebrew/bin/node', '/usr/local/bin/node', '/usr/bin/node']),
  ];
  for (const c of list) {
    if (c !== 'node' && !existsSync(c)) continue;
    const v = await probe(c);
    if (nodeOk(v)) return { command: c, env: {}, label: `Node ${v}` };
  }
  const own = process.versions.node;
  if (process.versions.electron && nodeOk(own)) {
    return { command: process.execPath, env: { ELECTRON_RUN_AS_NODE: '1' }, label: `内置运行时 Node v${own}` };
  }
  if (!process.versions.electron && nodeOk(own)) return { command: process.execPath, env: {}, label: `Node v${own}` };
  return null;
}

/** 本机服务只认 Host=127.0.0.1:端口 */
function getJson(port, path, timeout = 1500) {
  return new Promise((done, fail) => {
    const req = http.request({ host: '127.0.0.1', port, path, headers: { Host: `127.0.0.1:${port}` }, timeout }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        let body = null;
        try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { /* 非 JSON */ }
        done({ status: res.statusCode, body });
      });
    });
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.on('error', fail);
    req.end();
  });
}

/** 'free' 没人占；'other' 别的程序；否则返回本方案服务的数据目录标记（同一目录的服务可以直接复用） */
async function health(port) {
  try {
    const r = await getJson(port, '/local-health');
    return r.status === 200 && r.body && r.body.service === SERVICE ? { work: String(r.body.work || '') } : 'other';
  } catch {
    return 'free';
  }
}

/** 与 app/server.mjs 的 workTag 同一算法 */
const workTagOf = (dataDir) => createHash('sha256').update(resolve(dataDir)).digest('hex').slice(0, 16);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** 连同子进程（libtv login web 会等回调最长 5 分钟）一起结束：mac / Linux 按进程组发信号，Windows 用 taskkill /T */
function killTree(proc, signal = 'SIGTERM') {
  if (!proc || !proc.pid) return;
  if (process.platform === 'win32') {
    execFile('taskkill', ['/pid', String(proc.pid), '/T', '/F'], { windowsHide: true }, () => {});
    return;
  }
  try {
    process.kill(-proc.pid, signal);
  } catch {
    try { proc.kill(signal); } catch { /* 已退出 */ }
  }
}

/**
 * @param {object} o
 * @param {string} o.appDir      方案包里的 app/（只读，随升级替换）
 * @param {string} o.workDir     账号数据目录里的工作目录（项目、原图、模型、会话、Tripo 密钥放这里）
 * @param {() => number|undefined} [o.savedPort]
 * @param {(port:number) => void} [o.savePort]
 * @param {{info:Function,warn:Function}} [o.log]
 * @param {string} [o.home]      测试用：替代用户目录
 */
function createStudio(o) {
  const log = o.log || { info() {}, warn() {} };
  const spawn = o.spawn || nodeSpawn;
  const pick = o.pickNode || pickNode;
  const dataDir = join(o.workDir, 'data');
  const localDir = join(o.workDir, 'local');
  const tag = workTagOf(dataDir);
  let child = null;
  let port = null;
  let runtime = null;
  let starting = null;
  let lastError = '';

  /** 固定的本机会话：页面重开、宿主重启都沿用，LibTV 账号连接不用重做 */
  function sessionKey() {
    const file = join(localDir, 'session.key');
    try {
      const k = readFileSync(file, 'utf8').trim();
      if (/^[a-f0-9]{64}$/.test(k)) return k;
    } catch { /* 第一次 */ }
    mkdirSync(localDir, { recursive: true, mode: 0o700 });
    const k = randomBytes(32).toString('hex');
    writeFileSync(file, k, { mode: 0o600 });
    return k;
  }

  /** LibTV CLI：环境变量 → 工作目录里放的 → 官方安装脚本的默认位置 ~/.libtv/libtv（LIBTV_CLI_INSTALL_DIR 可改） */
  function libtvCli() {
    if (process.env.LIBTV_CLI) return process.env.LIBTV_CLI;
    const own = join(o.workDir, exe('libtv'));
    if (existsSync(own)) return own;
    const official = join(process.env.LIBTV_CLI_INSTALL_DIR || join(o.home || homedir(), '.libtv'), exe('libtv'));
    return existsSync(official) ? official : own;
  }

  function portOrder() {
    const saved = Number(o.savedPort && o.savedPort());
    const list = [];
    if (saved > 0) list.push(saved);
    for (let i = 0; i < PORT_TRIES; i++) if (!list.includes(BASE_PORT + i)) list.push(BASE_PORT + i);
    return list;
  }

  async function launchOn(p, node) {
    const logDir = join(o.workDir, 'logs');
    mkdirSync(logDir, { recursive: true });
    mkdirSync(dataDir, { recursive: true });
    const out = openSync(join(logDir, 'server.log'), 'a');
    const err = openSync(join(logDir, 'server.err'), 'a');
    const cli = libtvCli();
    let exited = null;
    let proc;
    try {
      proc = spawn(node.command, [join(o.appDir, 'server.mjs')], {
        cwd: o.appDir,
        env: {
          ...process.env,
          ...node.env,
          ATELIER_DATA: dataDir,
          ATELIER_PORT: String(p),
          FORMA_PROJECTS_DIR: join(o.workDir, '项目'),
          FORMA_LOCAL_DIR: localDir,
          FORMA_EMBED: '1',
          FORMA_EMBED_KEY: sessionKey(),
          FORMA_EXIT_WITH_PARENT: '1',
          ...(existsSync(cli) ? { LIBTV_CLI: cli } : {}),
        },
        // stdin 是托管管道：宿主没了管道就断，服务自行退出（见 app/server.mjs）
        stdio: ['pipe', out, err],
        windowsHide: true,
        detached: process.platform !== 'win32',
      });
    } finally {
      closeSync(out);
      closeSync(err);
    }
    proc.on('exit', (code) => {
      exited = code ?? -1;
      if (child === proc) {
        child = null;
        port = null;
        log.warn('珠宝设计本机服务已退出', { code });
      }
    });
    proc.on('error', (e) => { exited = -1; lastError = e.message; });
    if (proc.stdin) proc.stdin.on('error', () => { /* 服务先退出时管道写端报 EPIPE，忽略 */ });
    for (let i = 0; i < 60; i++) {
      if (exited !== null) return null;
      const h = await health(p);
      if (h && h.work === tag) return proc;
      await sleep(200);
    }
    killTree(proc);
    return null;
  }

  async function doStart() {
    if (child && port) {
      const h = await health(port);
      if (h && h.work === tag) return { port };
    }
    for (const p of portOrder()) {
      const state = await health(p);
      if (state === 'other') continue;
      if (state !== 'free') {
        // 上次留下的本方案服务（宿主异常退出时子进程可能还在）：数据目录一致就直接用
        if (state.work === tag) {
          port = p;
          o.savePort && o.savePort(p);
          return { port };
        }
        continue;
      }
      runtime = runtime || (await pick());
      if (!runtime) {
        lastError = '找不到可用的 Node.js（需要 20 或更高版本）';
        throw new Error(`${lastError}。请安装 Node.js 20 或更新版本后重试。`);
      }
      const proc = await launchOn(p, runtime);
      if (proc) {
        child = proc;
        port = p;
        lastError = '';
        o.savePort && o.savePort(p);
        log.info('珠宝设计本机服务已启动', { port: p, runtime: runtime.label });
        return { port };
      }
    }
    lastError = lastError || '本机服务没能启动';
    throw new Error(`${lastError}。详情见工作目录里的 logs/server.err。`);
  }

  function start() {
    starting = starting || doStart().finally(() => { starting = null; });
    return starting;
  }

  /** 打开地址：页面从地址里取固定会话（随即从地址栏清掉），再向本机服务换 Cookie */
  async function openUrl() {
    const { port: p } = await start();
    return `http://127.0.0.1:${p}/#session=${sessionKey()}`;
  }

  async function status() {
    const cli = libtvCli();
    const h = port ? await health(port) : 'free';
    const running = !!(h && h.work === tag);
    return {
      version: o.version || null,
      running,
      port: running ? port : null,
      origin: running ? `http://127.0.0.1:${port}` : null,
      runtime: runtime ? runtime.label : null,
      workDir: o.workDir,
      libtv: { path: cli, present: existsSync(cli) },
      error: lastError || null,
    };
  }

  async function stop() {
    const proc = child;
    child = null;
    port = null;
    if (!proc) return;
    await new Promise((done) => {
      if (proc.exitCode !== null || proc.signalCode !== null) {
        killTree(proc);
        done();
        return;
      }
      const t = setTimeout(() => { killTree(proc, 'SIGKILL'); done(); }, 3000);
      proc.once('exit', () => {
        clearTimeout(t);
        killTree(proc, 'SIGKILL');
        done();
      });
      killTree(proc);
    });
  }

  return { start, openUrl, status, stop };
}

module.exports = { createStudio, pickNode, nodeOk, health, workTagOf, BASE_PORT, SERVICE };
