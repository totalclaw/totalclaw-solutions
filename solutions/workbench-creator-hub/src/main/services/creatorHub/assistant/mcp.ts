/**
 * AI 助手 · 本机只读 MCP 的启用 / 停用 / 测试（Y07）。
 *
 * 启用 = 把 mcpScript.ts 生成的脚本写到 creator-hub/mcp/creator-hub-mcp.mjs；停用 = 删掉它。
 * 外部客户端的启动命令用 TotalClaw 自己的可执行文件 + ELECTRON_RUN_AS_NODE=1（不要求另装 Node），
 * 参数是脚本路径和本工作台的数据目录（随当前 TotalClaw 账号）。「测试」就按这条命令真起一个进程，
 * 走 initialize → tools/list → ping，拿到工具清单即通过。
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { t as i18nT } from '@totalclaw/i18n';
import { MCP_SCRIPT_VERSION, MCP_SERVER_NAME, MCP_TOOL_NAMES, mcpScriptSource } from './mcpScript';
import type { AssistantStore } from './store';
import type { McpStatus, McpTestResult } from './types';
import { userFacingError } from '../../../utils/userFacingError';

export const MCP_SCRIPT_REL = 'creator-hub/mcp/creator-hub-mcp.mjs';

export interface ProbeOptions {
  command: string;
  args: string[];
  env?: NodeJS.ProcessEnv;
  timeoutMs?: number;
}

/** 起一个 MCP stdio 进程：initialize → notifications/initialized → tools/list → ping */
export function probeMcp(o: ProbeOptions): Promise<Omit<McpTestResult, 'at'>> {
  const started = Date.now();
  return new Promise((resolve) => {
    let finished = false;
    let buf = '';
    let stderr = '';
    const waiters = new Map<number, (msg: any) => void>();
    const child = spawn(o.command, o.args, { env: o.env, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
    child.stdin.on('error', () => { /* 进程已退出时写入会 EPIPE：由 exit / 超时给结论 */ });
    const done = (r: Omit<McpTestResult, 'at' | 'ms'>) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      try { child.stdin.end(); } catch { /* 已退出 */ }
      try { child.kill(); } catch { /* 已退出 */ }
      resolve({ ...r, ms: Date.now() - started });
    };
    const timer = setTimeout(() => done({ ok: false, tools: [], error: i18nT('{p0} 秒内没有响应', { p0: Math.round((o.timeoutMs ?? 10_000) / 1000) }) + (stderr ? ` · ${stderr.slice(-300)}` : '') }), o.timeoutMs ?? 10_000);
    const request = (id: number, method: string, params?: unknown) => new Promise<any>((res) => {
      waiters.set(id, res);
      child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, ...(params ? { params } : {}) })}\n`);
    });
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk: string) => {
      buf += chunk;
      let nl: number;
      while ((nl = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (!line) continue;
        try {
          const msg = JSON.parse(line);
          const w = typeof msg?.id === 'number' ? waiters.get(msg.id) : undefined;
          if (w) { waiters.delete(msg.id); w(msg); }
        } catch {
          done({ ok: false, tools: [], error: i18nT('服务输出了不是 JSON 的内容：{p0}', { p0: line.slice(0, 120) }) });
        }
      }
    });
    child.stderr.setEncoding('utf8');
    child.stderr.on('data', (c: string) => { stderr = (stderr + c).slice(-2000); });
    child.on('error', (e) => done({ ok: false, tools: [], error: i18nT('启动失败：{p0}', { p0: userFacingError(e, i18nT('操作失败，请稍后重试')) }) }));
    child.on('exit', (code) => done({ ok: false, tools: [], error: i18nT('服务提前退出（退出码 {p0}）', { p0: String(code) }) + (stderr ? ` · ${stderr.slice(-300)}` : '') }));
    void (async () => {
      const init = await request(1, 'initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'totalclaw-self-test', version: '1' } });
      if (init?.error || !init?.result) return done({ ok: false, tools: [], error: String(init?.error?.message || 'initialize failed') });
      child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })}\n`);
      const list = await request(2, 'tools/list');
      const tools: string[] = Array.isArray(list?.result?.tools) ? list.result.tools.map((t: any) => String(t?.name || '')) : [];
      const ping = await request(3, 'ping');
      done({
        ok: tools.length > 0 && !!ping?.result,
        protocolVersion: String(init.result.protocolVersion || ''),
        serverName: String(init.result.serverInfo?.name || ''),
        tools,
        ...(tools.length ? {} : { error: i18nT('服务没有返回工具清单') }),
      });
    })();
  });
}

/** 子进程环境：去掉调试器参数（dev 模式会让子 Node 往 stderr 打「Debugger attached」） */
export function childEnv(base: NodeJS.ProcessEnv = process.env): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...base, ELECTRON_RUN_AS_NODE: '1' };
  delete env.NODE_OPTIONS;
  return env;
}

export interface McpManagerOptions {
  scriptPath: string;
  dataDir: string;
  execPath: string;
  store: AssistantStore;
  now: () => number;
}

export class McpManager {
  constructor(private readonly o: McpManagerOptions) {}

  private current(): string {
    try { return readFileSync(this.o.scriptPath, 'utf8'); } catch { return ''; }
  }

  config(): string {
    return JSON.stringify({
      mcpServers: {
        [MCP_SERVER_NAME]: { command: this.o.execPath, args: [this.o.scriptPath, this.o.dataDir], env: { ELECTRON_RUN_AS_NODE: '1' } },
      },
    }, null, 2);
  }

  status(): McpStatus {
    const enabled = existsSync(this.o.scriptPath);
    const lastTest = this.o.store.load().mcp.lastTest;
    return {
      enabled,
      outdated: enabled && this.current() !== mcpScriptSource(),
      scriptPath: this.o.scriptPath,
      dataDir: this.o.dataDir,
      execPath: this.o.execPath,
      config: this.config(),
      tools: [...MCP_TOOL_NAMES],
      ...(lastTest ? { lastTest } : {}),
    };
  }

  private write(): void {
    mkdirSync(dirname(this.o.scriptPath), { recursive: true });
    const tmp = `${this.o.scriptPath}.${process.pid}.tmp`;
    writeFileSync(tmp, mcpScriptSource(), 'utf8');
    renameSync(tmp, this.o.scriptPath);
  }

  enable(): McpStatus {
    this.write();
    this.o.store.mutate((f) => { f.mcp.enabled = true; });
    return this.status();
  }

  disable(): McpStatus {
    rmSync(this.o.scriptPath, { force: true });
    this.o.store.mutate((f) => { f.mcp = { enabled: false }; });
    return this.status();
  }

  /** 启动时：启用着但脚本是旧版本（应用更新了）就重写；文件被人删了就按停用处理 */
  sync(): void {
    const f = this.o.store.load();
    if (!f.mcp.enabled) return;
    if (!existsSync(this.o.scriptPath)) {
      this.o.store.mutate((x) => { x.mcp.enabled = false; });
      return;
    }
    if (this.current() !== mcpScriptSource()) this.write();
  }

  async test(timeoutMs = 10_000): Promise<McpTestResult> {
    if (!existsSync(this.o.scriptPath)) {
      return { ok: false, at: this.o.now(), ms: 0, tools: [], error: i18nT('还没有启用本机 MCP') };
    }
    const r = await probeMcp({ command: this.o.execPath, args: [this.o.scriptPath, this.o.dataDir], env: childEnv(), timeoutMs });
    const result: McpTestResult = { ...r, at: this.o.now() };
    this.o.store.mutate((f) => { f.mcp.lastTest = result; });
    return result;
  }
}

export { MCP_SCRIPT_VERSION };
