import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { __setHubSdkForTests, errorMessage, isNetworkError, serverNotice } from './shared';
import { isWaitError, outcomeOf, resultError, runTask, worstOutcome } from './console/taskRunner';
import { TaskCancelled } from './console/hubContext';

describe('网络 / 代理类错误给出可操作的提示', () => {
  it('Chromium 代理隧道失败、宿主 45 秒加载超时：认成网络问题并提示设直连', () => {
    for (const raw of [
      "Error invoking remote method 'browser-tab:create': Error: 页面加载超过 45 秒仍未完成：https://creator.xiaohongshu.com/",
      'net::ERR_TUNNEL_CONNECTION_FAILED https://fe-static.xhscdn.com/a.js',
      'ERR_PROXY_CONNECTION_FAILED (-130) loading https://creator.douyin.com/',
      'ERR_NAME_NOT_RESOLVED',
    ]) {
      const msg = errorMessage(new Error(raw));
      expect(isNetworkError(msg)).toBe(true);
      expect(msg).toContain('直连');
      expect(msg).not.toMatch(/^Error/);
      // 错误码 / 网址只进日志，不进提示（K23）
      expect(msg).not.toMatch(/ERR_|https?:|\(-\d+\)/);
    }
  });

  it('宿主把认不出的错误换成「操作失败」、原文放在元信息尾巴里：取原文判断，元信息绝不露给用户（2026-12-02 真窗口截图）', () => {
    const raw = "Error invoking remote method 'browser-tab:create': 操作失败，请稍后重试\n⟪totalclaw-ipc-meta⟫{\"channel\":\"browser-tab:create\",\"sourceMessage\":\"ERR_CONNECTION_REFUSED (-102) loading 'http://127.0.0.1:50740/'\"}";
    const msg = errorMessage(new Error(raw));
    expect(msg).not.toContain('ERR_CONNECTION_REFUSED');
    expect(msg).not.toContain('127.0.0.1');
    expect(msg).toContain('直连');
    expect(msg).not.toContain('totalclaw-ipc-meta');
    expect(msg).not.toContain('操作失败');
    expect(msg).not.toContain('{');
  });

  it('平台 / 模型 / 业务错误不加网络提示，元信息尾巴同样剥掉', () => {
    for (const raw of ['页面出现平台验证 / 限频提示', '模型通道不可用', 'ERR_ABORTED', 'MY_ERR_TIMED_OUTX']) {
      expect(isNetworkError(raw)).toBe(false);
      expect(errorMessage(new Error(raw))).not.toContain('直连');
    }
    expect(errorMessage(new Error('读取失败\n⟪totalclaw-ipc-meta⟫{"channel":"x","sourceMessage":"读取失败"}'))).toBe('读取失败');
  });

  it('技术原文（异常类名 / 系统错误码 / 内部名 / JSON 响应体）不原样给用户，换成界面语言的一句话（K23）', () => {
    for (const raw of [
      "Cannot read properties of undefined (reading 'items')",
      'spawn ENOENT /usr/local/bin/ffmpeg',
      'HTTP 500 {"detail":"internal error"}',
      'ERR_ABORTED (-3) loading https://business.facebook.com/',
      "Error invoking remote method 'solution-rt:invoke': 操作失败，请稍后重试\n⟪totalclaw-ipc-meta⟫{\"channel\":\"solution-rt:invoke\",\"sourceMessage\":\"TypeError: x is not a function\"}",
    ]) {
      const msg = errorMessage(new Error(raw));
      expect(msg, raw).not.toMatch(/Cannot read|ENOENT|HTTP 500|"detail"|ERR_ABORTED|TypeError|is not a function|totalclaw-ipc-meta/);
      expect(msg.length, raw).toBeGreaterThan(0);
    }
  });

  it('主进程带回的提示：词典句照给，技术原文换成调用方兜底', () => {
    expect(serverNotice('', '已完成')).toBe('已完成');
    expect(serverNotice('采集完成', '兜底')).toBe('采集完成');
    expect(serverNotice('ECONNREFUSED 127.0.0.1:9222', '没连上')).not.toMatch(/ECONNREFUSED|127\.0\.0\.1/);
  });
});

describe('任务结果与配色按动作结果判定，不看文案（2026-12-03：带数字的拒绝提示曾显示成成功的绿底）', () => {
  afterEach(() => { __setHubSdkForTests(null); });

  it('闸门错误只认错误码；文案里有没有数字、是什么语言都不影响', () => {
    const gate = (code: string, msg = 'whatever 60') => Object.assign(new Error(msg), { code });
    for (const c of ['TOO_SOON', 'COOLING', 'QUIET', 'HOURLY_CAP', 'RISK_MANUAL', 'BUSY']) expect(isWaitError(gate(c))).toBe(true);
    expect(isWaitError(new Error('为避免频繁访问平台，同一页面 60 秒内只读一次'))).toBe(false);
    expect(isWaitError(gate('PLATFORM_CHALLENGE', '页面出现验证'))).toBe(false);
    expect(outcomeOf(gate('TOO_SOON', 'Please retry in 52 seconds'))).toBe('blocked');
    expect(outcomeOf(new TaskCancelled())).toBe('blocked');
    expect(outcomeOf(gate('PLATFORM_CHALLENGE', '已停止该平台的全部读取'))).toBe('error');
    expect(outcomeOf(new Error('ERR_CONNECTION_REFUSED'))).toBe('error');
    expect(worstOutcome(['ok', 'ok'])).toBe('ok');
    expect(worstOutcome(['ok', 'blocked'])).toBe('blocked');
    expect(worstOutcome(['blocked', 'error', 'ok'])).toBe('error');
    expect(resultError('冷却中', 'COOLING')).toMatchObject({ message: '冷却中', code: 'COOLING' });
    expect((resultError('出错了') as any).code).toBeUndefined();
  });

  it('闸门没放行 → 任务记成「已跳过」（终态，带原因）；别的错误 → 失败；做成 → 完成', async () => {
    const upserts: any[] = [];
    let n = 0;
    __setHubSdkForTests({ invoke: vi.fn(async (action: string, p: any) => { if (action === 'task.upsert') { upserts.push(p); return { id: p.id || `t${++n}`, ...p }; } return null; }) } as any);
    const tooSoon = Object.assign(new Error('同一页面 60 秒内只读一次，请 52 秒后再试'), { code: 'TOO_SOON' });
    await expect(runTask({ type: 'works.read', title: 'a' }, async () => { throw tooSoon; })).rejects.toBe(tooSoon);
    expect(upserts.at(-1)).toMatchObject({ state: 'skipped', waitReason: '同一页面 60 秒内只读一次，请 52 秒后再试' });
    await expect(runTask({ type: 'works.read', title: 'b' }, async () => { throw new Error('页面打不开'); })).rejects.toThrow('页面打不开');
    expect(upserts.at(-1)).toMatchObject({ state: 'failed', error: '页面打不开' });
    await expect(runTask({ type: 'works.read', title: 'c' }, async () => 1)).resolves.toBe(1);
    expect(upserts.at(-1)).toMatchObject({ state: 'done' });
    expect(upserts.some((u) => u.state === 'waiting')).toBe(false);
  });
});

describe('分步卡片的编号与进度条一致（2026-12-03：发布页卡片写「第 6 步」、进度条写「第 5 / 5 步」）', () => {
  /** 本工作台全部 .vue 里的 <StepCard>：:index 必须从 0 起、依次加一，且与 metas 的顺序（step-key / 标题）对得上 */
  const root = `${__dirname}/`;
  const vueFiles = (function walk(d: string): string[] {
    return readdirSync(d).flatMap((n) => {
      const p = join(d, n);
      return statSync(p).isDirectory() ? walk(p) : n.endsWith('.vue') ? [p] : [];
    });
  })(root);

  it('每个用了 StepCard 的页面：index 0..n-1、step-key 与 metas 同序、标题取 metas[index]', () => {
    const checked: string[] = [];
    for (const f of vueFiles) {
      const src = readFileSync(f, 'utf8');
      const cards = [...src.matchAll(/<StepCard\b([\s\S]*?)>/g)].map((m) => m[1]);
      if (!cards.length) continue;
      checked.push(f.slice(root.length));
      const metaKeys = [...(/const metas[^=]*=\s*\[([\s\S]*?)\];/.exec(src)?.[1] || '').matchAll(/key:\s*'([^']+)'/g)].map((m) => m[1]);
      cards.forEach((attrs, i) => {
        const where = `${f.slice(root.length)} 第 ${i + 1} 张卡`;
        expect(/:index="(\d+)"/.exec(attrs)?.[1], where).toBe(String(i));
        expect(/step-key="([^"]+)"/.exec(attrs)?.[1], where).toBe(metaKeys[i]);
        expect(/:title="metas\[(\d+)\]\.title"/.exec(attrs)?.[1], where).toBe(String(i));
      });
      expect(cards.length, f).toBe(metaKeys.length);
    }
    expect(checked.length).toBeGreaterThanOrEqual(7);
    expect(checked).toContain(join('publish', 'Composer.vue'));
  });
});
