// @vitest-environment happy-dom
/**
 * 「企业可信 IP」提示过两层报错整理后还在不在：五种界面语言 × 转发那条路的各种失败原因。
 *
 * 界面上显示的话要先过主进程 userFacingError（WecomClient.test() / sendCard 里），再过渲染层 humanizeErrorMessage。
 * 两层见到技术字样（timeout、HTTP 502…）都会把整句换成通用提示 ——「该往企业可信 IP 里加哪个」就丢了。
 * 审查时实测过：英文界面下转发超时（"Request timeout"）、任何语言下经转发回 HTTP 5xx，原来都会丢。
 * 这里核对：第一个 IPv4 是转发服务器的固定 IP（引导界面按这个取出来给人复制）、带企微错误码 60020。
 *
 * 词典取方案包自己的 i18n/（方案仓库里是 ../../../../i18n；App 叠加区里去同级的 totalclaw-solutions 找），找不到就跳过。
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { setLocale, setSolutionDictionaries, t as coreT } from '@totalclaw/i18n';
import { i18n } from '../../../renderer/i18n';
import { humanizeErrorMessage } from '../../../renderer/utils/humanize';
import { WecomClient, clearWecomTokenCache, type WecomRelayLike } from './wecom';

// happy-dom 环境下 import.meta.url 不是 file: 地址，用 vitest 注入的 __dirname
const HERE = __dirname;
const DICT_DIR = [
  join(HERE, '../../../../i18n'),
  join(process.env.TOTALCLAW_SOLUTIONS_DIR || join(HERE, '../../../../../../../totalclaw-solutions'), 'solutions/workbench-meeting-mgmt/i18n'),
].find((d) => existsSync(join(d, 'en.json')));
const LOCALES = [['zh-CN', ''], ['en-US', 'en'], ['ar', 'ar'], ['ms', 'ms'], ['vi', 'vi']] as const;

const RELAY_IP = '39.103.124.158';
const LOCAL_IP = '113.87.12.34';
const untrusted = (ip: string) => ({ errcode: 60020, errmsg: `not allow to access from your ip, hint: [1700000000_1_abc], from ip: ${ip}, more info at https://open.work.weixin.qq.com/devtool/query?e=60020` });
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json' } });
const cfg = { corpId: 'wwTEST', agentId: '1000002', secret: 's3cr3t' };
/** 直连：取令牌能通（取令牌不查 IP），别的接口一律 60020 */
const direct = (async (url: string) => (String(url).includes('/gettoken') ? json({ errcode: 0, access_token: 'tok1', expires_in: 7200 }) : json(untrusted(LOCAL_IP)))) as unknown as typeof fetch;
/** 通道抛的错，和 wecomRelay.ts 的 WecomRelayError 一样带 code / phase；message 是当前语言下的人话 */
const relayErr = (key: string, code: string, phase: 'connect' | 'transfer') => async (): Promise<Response> => {
  throw Object.assign(new Error(coreT(key)), { name: 'WecomRelayError', code, phase });
};

const CASES: Array<{ name: string; fetch: () => Promise<Response> }> = [
  { name: '转发也被企微拒绝', fetch: async () => json(untrusted(RELAY_IP)) },
  { name: '连不上转发服务器', fetch: relayErr('连不上泰途转发服务器', 'unreachable', 'connect') },
  { name: '转发服务器暂时不可用', fetch: relayErr('泰途转发服务器暂时不可用', 'unreachable', 'connect') },
  { name: '登录过期', fetch: relayErr('应用的账号登录已过期，请重新登录', 'denied', 'connect') },
  { name: '没登录', fetch: relayErr('应用还没有登录账号', 'signed-out', 'connect') },
  { name: '转发服务器繁忙', fetch: relayErr('泰途转发服务器繁忙', 'busy', 'connect') },
  { name: '加密连接没建起来', fetch: relayErr('经转发服务器和企业微信的加密连接没建起来', 'tls', 'connect') },
  { name: '请求超时', fetch: relayErr('请求超时', 'broken', 'transfer') },
  { name: '系统超时（AbortSignal）', fetch: async () => { throw Object.assign(new Error('The operation was aborted due to timeout'), { name: 'TimeoutError', phase: 'transfer' }); } },
  { name: '连接中断', fetch: relayErr('连接中断', 'broken', 'transfer') },
  { name: '经转发回 HTTP 502', fetch: async () => new Response('bad gateway', { status: 502 }) },
  { name: '经转发回的内容解析不了', fetch: async () => new Response('<html>', { status: 200 }) },
];

function useLocale(loc: string, code: string): void {
  const dicts: Record<string, Record<string, string>> = {};
  for (const [l, f] of LOCALES) if (f) dicts[l] = JSON.parse(readFileSync(join(DICT_DIR!, `${f}.json`), 'utf8'));
  setSolutionDictionaries('workbench-meeting-mgmt', dicts);
  setLocale(loc as Parameters<typeof setLocale>[0]);
  (i18n.global.locale as unknown as { value: string }).value = loc;
  // 渲染层 vue-i18n 的消息表：宿主装方案时会把方案词典并进去（App 已有的键以 App 为准），这里照做
  if (code) {
    const m = i18n.global.getLocaleMessage(loc) as Record<string, string>;
    for (const [k, v] of Object.entries(dicts[loc])) if (!(k in m)) m[k] = v;
  }
}
const firstIp = (s: string) => /(\d{1,3}(?:\.\d{1,3}){3})/.exec(s)?.[1] ?? '';

afterAll(() => { setLocale('zh-CN'); (i18n.global.locale as unknown as { value: string }).value = 'zh-CN'; });

describe.skipIf(!DICT_DIR)('企业可信 IP 的提示过两层报错整理后还在', () => {
  for (const [loc, code] of LOCALES) {
    it(`${loc}：两条路都没走通时，第一个 IP 是转发服务器的、带 60020`, async () => {
      useLocale(loc, code);
      const lost: string[] = [];
      for (const c of CASES) {
        clearWecomTokenCache();
        const relay: WecomRelayLike = { ready: () => true, ips: () => [RELAY_IP], fetch: c.fetch };
        const fromMain = String((await new WecomClient(cfg, direct, { relay }).test()).error || '');
        const shown = humanizeErrorMessage(fromMain, coreT('连接失败'));
        for (const [layer, text] of [['主进程', fromMain], ['界面', shown]] as const) {
          if (firstIp(text) !== RELAY_IP || !text.includes('60020')) lost.push(`${c.name}（${layer}）：${text.slice(0, 160)}`);
        }
      }
      expect(lost).toEqual([]);
    }, 60_000);

    it(`${loc}：发卡片时通道中途断开的那句原样到界面（让人先确认再重发）`, async () => {
      useLocale(loc, code);
      clearWecomTokenCache();
      const ok = (async (url: string) => json(String(url).includes('/gettoken') ? { errcode: 0, access_token: 'tok1', expires_in: 7200 } : untrusted(LOCAL_IP))) as unknown as typeof fetch;
      const relay: WecomRelayLike = {
        ready: () => true,
        ips: () => [RELAY_IP],
        fetch: async (url) => {
          if (String(url).includes('/agent/get')) return json({ errcode: 0, name: 'x', close: 0 });
          throw Object.assign(new Error(coreT('连接中断')), { name: 'WecomRelayError', code: 'broken', phase: 'transfer' });
        },
      };
      const c = new WecomClient(cfg, ok, { relay });
      expect((await c.test()).ok).toBe(true); // 先让它记住走转发
      const r = await c.sendCard(['lin'], { title: 't', description: 'd', url: 'https://x.example/m' });
      const want = coreT('经泰途转发服务器发送时连接断开，这条消息可能已经发出：请先确认对方有没有收到，再决定要不要重发');
      if (code) expect(want).not.toMatch(/[一-鿿]/); // 这个语言下确实有译文
      expect(r.error).toBe(want);
      expect(humanizeErrorMessage(r.error!, coreT('发送失败'))).toBe(want);
    });
  }
});
