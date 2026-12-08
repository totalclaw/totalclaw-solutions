/**
 * 帧序 TVC 工作台的本机服务管理：选 Node、起停 app/local/server.mjs、取一次性打开地址。
 * 不碰宿主模块（host: 只在 index.cjs 里 require），便于用假 spawn / 真 node 单测。
 */
const { spawn: nodeSpawn, execFile } = require('node:child_process');
const { existsSync, mkdirSync, openSync, closeSync, readFileSync } = require('node:fs');
const http = require('node:http');
const { join } = require('node:path');
const { homedir } = require('node:os');

const SERVICE = 'frame-personal-studio';
/** 方案内默认端口：与单独运行的 47835 错开；被占用时依次往后试（换端口浏览器存储会分开，所以记住用过的那个） */
const BASE_PORT = 47836;
const PORT_TRIES = 10;
const MIN_NODE = [22, 13];

const exe = (name) => (process.platform === 'win32' ? `${name}.exe` : name);

function nodeOk(version) {
  const m = /^v?(\d+)\.(\d+)/.exec(String(version || '').trim());
  if (!m) return false;
  const [a, b] = [Number(m[1]), Number(m[2])];
  return a > MIN_NODE[0] || (a === MIN_NODE[0] && b >= MIN_NODE[1]);
}

function versionOf(file, timeout = 4000) {
  return new Promise((resolve) => {
    execFile(file, ['--version'], { timeout, windowsHide: true, env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' } }, (e, out) => resolve(e ? null : String(out).trim()));
  });
}

/**
 * 选运行本机服务的 Node：系统 node（≥22.13，图形界面启动的应用 PATH 常不全，补常见安装位置）→ 宿主自带运行时（ELECTRON_RUN_AS_NODE）。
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

/** 本机服务只认 Host=127.0.0.1:端口、Origin=本机地址 */
function request(port, { method = 'GET', path = '/', headers = {}, timeout = 3000 } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, method, path, headers: { Host: `127.0.0.1:${port}`, ...headers }, timeout }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        let body = null;
        try { body = JSON.parse(text); } catch { /* 非 JSON */ }
        resolve({ status: res.statusCode, body });
      });
    });
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.on('error', reject);
    req.end();
  });
}

async function health(port) {
  try {
    const r = await request(port, { path: '/local-health', timeout: 1500 });
    return r.status === 200 && r.body && r.body.service === SERVICE ? 'ours' : 'other';
  } catch {
    return 'free';
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * 连同子进程一起结束：本机服务会起 libtv / dreamina 子进程（如 `libtv login web` 等回调最长 5 分钟），
 * 只杀服务会把它们留成孤儿。mac / Linux 让服务自成进程组、按组发信号；Windows 用 taskkill /T。
 */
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
 * @param {string} o.workDir     账号数据目录里的工作目录（项目缓存、任务、生成 CLI 放这里）
 * @param {() => number|undefined} [o.savedPort]  上次用的端口
 * @param {(port:number) => void} [o.savePort]
 * @param {{info:Function,warn:Function}} [o.log]
 * @param {() => (object|Promise<object>)} [o.extraEnv]  起服务时追加的环境变量
 */
function createStudio(o) {
  const log = o.log || { info() {}, warn() {} };
  const spawn = o.spawn || nodeSpawn;
  const pick = o.pickNode || pickNode;
  let child = null;
  let port = null;
  let runtime = null;
  let starting = null;
  let lastError = '';

  const keyFile = () => join(o.workDir, 'personal-studio', 'browser.key');
  /** LibTV CLI：环境变量 → 工作目录里放的 → 官方安装脚本的默认位置 ~/.libtv/libtv（LIBTV_CLI_INSTALL_DIR 可改） */
  const libtvCli = () => {
    if (process.env.FRAME_LIBTV_CLI) return process.env.FRAME_LIBTV_CLI;
    const own = join(o.workDir, exe('libtv'));
    if (existsSync(own)) return own;
    const official = join(process.env.LIBTV_CLI_INSTALL_DIR || join(o.home || homedir(), '.libtv'), exe('libtv'));
    return existsSync(official) ? official : own;
  };
  const cli = () => ({
    libtv: libtvCli(),
    dreamina: process.env.FRAME_LOCAL_DREAMINA || join(o.workDir, exe('dreamina')),
    canvas: process.env.FRAME_CANVAS_CLI || join(o.workDir, exe('dreamina-canvas')),
  });

  function portOrder() {
    const saved = Number(o.savedPort && o.savedPort());
    const list = [];
    if (saved > 0) list.push(saved);
    for (let i = 0; i < PORT_TRIES; i++) if (!list.includes(BASE_PORT + i)) list.push(BASE_PORT + i);
    return list;
  }

  async function launchOn(p, node) {
    const logDir = join(o.workDir, 'personal-studio');
    mkdirSync(logDir, { recursive: true });
    const out = openSync(join(logDir, 'server.log'), 'a');
    const err = openSync(join(logDir, 'server.err'), 'a');
    let exited = null;
    let proc;
    // 额外环境变量（如 qiye-app 主模型转发口的地址和 token，见 host-writer.cjs）；取不到就按单独运行处理
    let extra = {};
    try { extra = (o.extraEnv && (await o.extraEnv())) || {}; } catch (e) { log.warn('额外环境变量准备失败', { error: e && e.message }); }
    try {
      proc = spawn(node.command, [join(o.appDir, 'local', 'server.mjs')], {
        cwd: o.appDir,
        env: { ...process.env, ...node.env, ...extra, FRAME_STUDIO_WORK: o.workDir, FRAME_STUDIO_PORT: String(p), FRAME_STUDIO_EMBED: '1', FRAME_STUDIO_EXIT_WITH_PARENT: '1', FRAME_LIBTV_CLI: libtvCli() },
        // stdin 是托管管道：宿主没了管道就断，服务自行退出（见 app/local/server.mjs）
        stdio: ['pipe', out, err],
        windowsHide: true,
        detached: process.platform !== 'win32', // 自成进程组，停服务时整组结束（见 killTree）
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
        log.warn('本机服务已退出', { code });
      }
    });
    proc.on('error', (e) => { exited = -1; lastError = e.message; });
    if (proc.stdin) proc.stdin.on('error', () => { /* 服务先退出时管道写端报 EPIPE，忽略 */ });
    for (let i = 0; i < 60; i++) {
      if (exited !== null) return null;
      if ((await health(p)) === 'ours') return proc;
      await sleep(200);
    }
    killTree(proc);
    return null;
  }

  async function doStart() {
    if (child && port && (await health(port)) === 'ours') return { port };
    for (const p of portOrder()) {
      const state = await health(p);
      if (state === 'other') continue;
      if (state === 'ours') {
        // 上次留下的本方案服务（宿主异常退出时子进程可能还在）：数据目录一致就直接用
        if (await sameWorkDir(p)) {
          port = p;
          o.savePort && o.savePort(p);
          return { port };
        }
        continue;
      }
      runtime = runtime || (await pick());
      if (!runtime) {
        lastError = '找不到可用的 Node.js（需要 22.13 或更高版本）';
        throw new Error(`${lastError}。请安装 Node.js 22 后重试。`);
      }
      const proc = await launchOn(p, runtime);
      if (proc) {
        child = proc;
        port = p;
        lastError = '';
        o.savePort && o.savePort(p);
        log.info('本机服务已启动', { port: p, runtime: runtime.label });
        return { port };
      }
    }
    lastError = lastError || '本机服务没能启动';
    throw new Error(`${lastError}。详情见工作目录里的 personal-studio/server.err。`);
  }

  /** 已在跑的服务是不是用这个工作目录：拿本目录的会话凭据去换打开地址，能换到才算 */
  async function sameWorkDir(p) {
    try {
      const key = readFileSync(keyFile(), 'utf8').trim();
      const r = await request(p, { method: 'POST', path: '/api/local-launch', headers: { Origin: `http://127.0.0.1:${p}`, 'X-Local-Session': key } });
      return r.status === 200;
    } catch {
      return false;
    }
  }

  function start() {
    starting = starting || doStart().finally(() => { starting = null; });
    return starting;
  }

  /** 一次性打开地址（90 秒有效，用一次即失效）：页面打开后把本机会话写进该地址的浏览器存储 */
  async function openUrl() {
    const { port: p } = await start();
    const key = readFileSync(keyFile(), 'utf8').trim();
    const r = await request(p, { method: 'POST', path: '/api/local-launch', headers: { Origin: `http://127.0.0.1:${p}`, 'X-Local-Session': key } });
    if (r.status !== 200 || !r.body || !r.body.url) throw new Error((r.body && r.body.error) || '本机服务没有返回打开地址');
    return r.body.url;
  }

  async function status() {
    const c = cli();
    const running = !!(port && (await health(port)) === 'ours');
    return {
      version: o.version || null,
      running,
      port: running ? port : null,
      origin: running ? `http://127.0.0.1:${port}` : null,
      runtime: runtime ? runtime.label : null,
      workDir: o.workDir,
      cli: Object.fromEntries(Object.entries(c).map(([k, f]) => [k, { path: f, present: existsSync(f) }])),
      error: lastError || null,
    };
  }

  async function stop() {
    const proc = child;
    child = null;
    port = null;
    if (!proc) return;
    await new Promise((resolve) => {
      if (proc.exitCode !== null || proc.signalCode !== null) {
        killTree(proc); // 服务已退出，子进程可能还在
        resolve();
        return;
      }
      const t = setTimeout(() => { killTree(proc, 'SIGKILL'); resolve(); }, 3000);
      proc.once('exit', () => {
        clearTimeout(t);
        killTree(proc, 'SIGKILL'); // 服务退了，组里残留的子进程一并结束
        resolve();
      });
      killTree(proc);
    });
  }

  return { start, openUrl, status, stop };
}

module.exports = { createStudio, pickNode, nodeOk, health, BASE_PORT, SERVICE };
