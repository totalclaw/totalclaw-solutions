/**
 * 本机只读 MCP：把生成的脚本写进临时目录，配上假数据文件，用 node 真起一个 stdio 进程，
 * 按 MCP 的 JSON-RPC 走 initialize / tools/list / tools/call / ping，核对只读、脱敏与参数校验。
 */
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MCP_TOOL_NAMES, mcpScriptSource } from './mcpScript';
import { McpManager, childEnv, probeMcp } from './mcp';
import { AssistantStore } from './store';
import { COMMENTER, COMMENT_TEXT, fakeFiles, memIo } from './__fixtures__/data';

let root = '';
let dataDir = '';
let script = '';

function writeData(dir: string): void {
  for (const [rel, v] of Object.entries(fakeFiles())) {
    const file = join(dir, rel.replace(/^creator-hub\//, ''));
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, JSON.stringify(v));
  }
  mkdirSync(join(dir, 'transcripts'), { recursive: true });
  writeFileSync(join(dir, 'transcripts', 'tr1.json'), JSON.stringify({ polished: { text: '大文件里的精校文案' }, raw: { segments: [{ start: 0, end: 1, text: '大文件分段' }] } }));
}

class Client {
  private buf = '';
  private waiters = new Map<number, (m: any) => void>();
  readonly lines: string[] = [];
  constructor(readonly child: ChildProcessWithoutNullStreams) {
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (c: string) => {
      this.buf += c;
      let nl: number;
      while ((nl = this.buf.indexOf('\n')) >= 0) {
        const line = this.buf.slice(0, nl);
        this.buf = this.buf.slice(nl + 1);
        this.lines.push(line);
        const m = JSON.parse(line);
        this.waiters.get(m.id)?.(m);
        this.waiters.delete(m.id);
      }
    });
  }
  raw(line: string): void { this.child.stdin.write(`${line}\n`); }
  call(id: number, method: string, params?: unknown): Promise<any> {
    return new Promise((res) => {
      this.waiters.set(id, res);
      this.raw(JSON.stringify({ jsonrpc: '2.0', id, method, ...(params !== undefined ? { params } : {}) }));
    });
  }
  tool(id: number, name: string, args?: unknown): Promise<any> {
    return this.call(id, 'tools/call', { name, ...(args !== undefined ? { arguments: args } : {}) });
  }
}

let client: Client;

beforeAll(async () => {
  root = mkdtempSync(join(tmpdir(), 'ch-mcp-'));
  dataDir = join(root, 'creator-hub');
  mkdirSync(dataDir, { recursive: true });
  writeData(dataDir);
  script = join(dataDir, 'mcp', 'creator-hub-mcp.mjs');
  mkdirSync(join(dataDir, 'mcp'), { recursive: true });
  writeFileSync(script, mcpScriptSource());
  client = new Client(spawn(process.execPath, [script, dataDir], { env: childEnv(), stdio: ['pipe', 'pipe', 'pipe'] }));
});

afterAll(() => {
  try { client.child.kill(); } catch { /* */ }
  rmSync(root, { recursive: true, force: true });
});

describe('MCP stdio 协议', () => {
  it('initialize 协商协议版本；tools/list 只列 7 个只读工具；ping 回空对象', async () => {
    const init = await client.call(1, 'initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '0' } });
    expect(init.result.protocolVersion).toBe('2025-06-18');
    expect(init.result.capabilities.tools).toBeTruthy();
    expect(init.result.serverInfo.name).toBe('totalclaw-creator-hub');
    client.raw(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }));
    const list = await client.call(2, 'tools/list');
    const tools = list.result.tools;
    expect(tools.map((t: any) => t.name)).toEqual([...MCP_TOOL_NAMES]);
    for (const t of tools) {
      expect(t.annotations).toMatchObject({ readOnlyHint: true, destructiveHint: false });
      expect(t.inputSchema.type).toBe('object');
    }
    expect((await client.call(3, 'ping')).result).toEqual({});
    // 不认识的协议版本回落到服务支持的最新版
    expect((await client.call(4, 'initialize', { protocolVersion: '1999-01-01' })).result.protocolVersion).toBe('2025-11-25');
  });

  it('list_accounts / list_tasks / get_task / get_metrics / get_risk_events 返回本机数据', async () => {
    const acc = (await client.tool(10, 'list_accounts', {})).result;
    expect(acc.isError).toBe(false);
    const a = acc.structuredContent.accounts;
    expect(a.find((x: any) => x.platform === 'douyin')).toMatchObject({ login: 'logged_in', followers: 12345, alias: '主号', group: '山野人设', riskLevel: 1 });
    expect(a.find((x: any) => x.platform === 'instagram').ownProfileUrl).toBe('https://www.instagram.com/fake_creator/');
    expect(JSON.parse(acc.content[0].text).accounts.length).toBe(a.length);

    const tasks = (await client.tool(11, 'list_tasks', { platform: 'douyin', limit: 5 })).result.structuredContent;
    expect(tasks.tasks.map((t: any) => t.id)).toEqual(['t-wait', 't-fail']);

    const task = (await client.tool(12, 'get_task', { task_id: 't-fail' })).result.structuredContent;
    expect(task.task.state).toBe('failed');
    expect(task.triage.classification).toBe('risk');
    expect(task.risk).toMatchObject({ platform: 'douyin', level: 1 });
    expect(task.operations.length).toBeGreaterThan(0);

    const m = (await client.tool(13, 'get_metrics', { days: 7 })).result.structuredContent;
    const dy = m.platforms.find((x: any) => x.platform === 'douyin');
    expect(dy.followers).toMatchObject({ latest: 12345, change: 345 });
    expect(dy.works).toMatchObject({ count: 2, plays: 10000 });
    expect(dy.comments).toMatchObject({ total: 2, byStatus: { new: 1, sent: 1 } });

    const r = (await client.tool(14, 'get_risk_events', { platform: 'douyin' })).result.structuredContent;
    expect(r.platforms[0]).toMatchObject({ platform: 'douyin', level: 1 });
    expect(r.events[0].kind).toBe('challenge');
  });

  it('文案：检索 + 读单条（大内容放在 transcripts/<id>.json 的也合并进来）', async () => {
    const list = (await client.tool(20, 'list_media_transcripts', { q: '露营' })).result.structuredContent;
    expect(list.transcripts.map((t: any) => t.id)).toEqual(['tr1']);
    expect(list.transcripts[0].hasAnalyses).toBe(true);
    const one = (await client.tool(21, 'get_media_transcript', { id: 'tr1' })).result.structuredContent.transcript;
    expect(one.polished).toEqual({ text: '大文件里的精校文案' });
    expect(one.segments).toEqual([{ start: 0, end: 1, text: '大文件分段' }]);
    expect(one.analyses).toEqual({ hook: '开头问候' });
    const miss = (await client.tool(22, 'get_media_transcript', { id: '../state' })).result;
    expect(miss.isError).toBe(true);
  });

  it('输出里没有通知渠道密钥、查询串、评论人和评论原文', async () => {
    const outputs: string[] = [];
    let id = 30;
    for (const name of MCP_TOOL_NAMES) {
      const args = name === 'get_task' ? { task_id: 't-fail' } : name === 'get_media_transcript' ? { id: 'tr1' } : {};
      outputs.push(JSON.stringify((await client.tool(id++, name, args)).result));
    }
    const all = outputs.join('\n');
    for (const leak of ['FAKE_SECRET_TOKEN', 'SECfakeSecretValue', 'SHOULD_NOT_LEAK', 'QUERYSECRET', 'SIGSECRET', 'SPMSECRET', COMMENTER, COMMENT_TEXT, 'notifyChannels']) {
      expect(all, leak).not.toContain(leak);
    }
  });

  it('参数严格校验：多余参数 / 类型不对 / 缺必填 → isError；不认识的工具与方法 → JSON-RPC 错误；坏 JSON → Parse error', async () => {
    expect((await client.tool(40, 'list_tasks', { foo: 1 })).result.isError).toBe(true);
    expect((await client.tool(41, 'list_tasks', { limit: '5' })).result.isError).toBe(true);
    expect((await client.tool(42, 'list_tasks', { limit: 500 })).result.isError).toBe(true);
    expect((await client.tool(43, 'list_accounts', { platform: 'weibo' })).result.isError).toBe(true);
    expect((await client.tool(44, 'get_task', {})).result.isError).toBe(true);
    expect((await client.tool(45, 'delete_everything', {})).error.code).toBe(-32602);
    expect((await client.call(46, 'resources/list')).error.code).toBe(-32601);
    const before = client.lines.length;
    client.raw('{not json');
    await client.call(47, 'ping');
    const parseErr = client.lines.slice(before).map((l) => JSON.parse(l)).find((m) => m.error?.code === -32700);
    expect(parseErr).toBeTruthy();
  });
});

describe('启用 / 停用 / 测试', () => {
  it('启用写脚本、测试真起进程拿到 7 个工具、停用删脚本；配置里是本机可执行文件 + ELECTRON_RUN_AS_NODE', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'ch-mcp-mgr-'));
    try {
      writeData(dir);
      const store = new AssistantStore(memIo({}));
      const mgr = new McpManager({ scriptPath: join(dir, 'mcp', 'creator-hub-mcp.mjs'), dataDir: dir, execPath: process.execPath, store, now: () => 1 });
      expect(mgr.status().enabled).toBe(false);
      expect((await mgr.test()).ok).toBe(false);
      const on = mgr.enable();
      expect(on.enabled).toBe(true);
      expect(on.outdated).toBe(false);
      const cfg = JSON.parse(on.config).mcpServers['totalclaw-creator-hub'];
      expect(cfg).toEqual({ command: process.execPath, args: [on.scriptPath, dir], env: { ELECTRON_RUN_AS_NODE: '1' } });
      const r = await mgr.test();
      expect(r.ok).toBe(true);
      expect(r.tools).toEqual([...MCP_TOOL_NAMES]);
      expect(store.load().mcp.lastTest?.ok).toBe(true);
      // 脚本被改过（旧版本）→ 启动时同步重写
      writeFileSync(on.scriptPath, '// old');
      expect(mgr.status().outdated).toBe(true);
      mgr.sync();
      expect(mgr.status().outdated).toBe(false);
      const off = mgr.disable();
      expect(off.enabled).toBe(false);
      expect(existsSync(on.scriptPath)).toBe(false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('探测：进程起不来 / 提前退出时给出原因，不挂住', async () => {
    const bad = await probeMcp({ command: join(tmpdir(), 'no-such-binary-xyz'), args: [], timeoutMs: 3000 });
    expect(bad.ok).toBe(false);
    expect(bad.error).toBeTruthy();
    const quit = await probeMcp({ command: process.execPath, args: ['-e', 'process.exit(3)'], env: childEnv(), timeoutMs: 3000 });
    expect(quit.ok).toBe(false);
    expect(quit.error).toContain('3');
  });
});
