import { describe, expect, it } from 'vitest';
import { buildDataPack, buildTaskPack, loadHubData, packText, PACK_BUDGET, triageTask } from './evidence';
import { redactText, scrub, stripUrl } from './privacy';
import { COMMENTER, COMMENT_TEXT, NOW, SECRET_URL, fakeFiles, memIo } from './__fixtures__/data';

const data = () => loadHubData(memIo().read);

describe('脱敏', () => {
  it('网址只留协议 + 主机 + 路径；key=value 密钥、Cookie 头、sealed 密文、本机路径都抹掉', () => {
    expect(stripUrl('https://a.com/p/q?x=1#h')).toBe('https://a.com/p/q');
    const s = redactText(`看 ${SECRET_URL} 和 token=abc123 以及 Cookie: sid=1; a=2\nsealed:QUJDREVG 存在 /Users/realname/Downloads/x.mp4 和 C:\\Users\\bob\\v.mp4`);
    expect(s).not.toContain('FAKE_SECRET_TOKEN');
    expect(s).not.toContain('abc123');
    expect(s).not.toContain('sid=1');
    expect(s).not.toContain('QUJDREVG');
    expect(s).not.toContain('realname');
    expect(s).not.toContain('bob');
    expect(s).toContain('https://oapi.dingtalk.com/robot/send');
    expect(s).toContain('x.mp4');
  });
  it('像密钥的键整项去掉', () => {
    const o = scrub({ url: 'https://x.com/a?k=1', secret: 's', apiKey: 'k', nested: [{ token: 't', ok: 1 }] });
    expect(o).toEqual({ url: 'https://x.com/a', nested: [{ ok: 1 }] });
  });
});

describe('数据问答证据包', () => {
  it('不含评论人 / 评论原文 / 通知渠道密钥 / 查询串 / 本机路径 / 监控条目作者 / 发布正文', () => {
    const pack = buildDataPack(data(), { scope: 'all', now: NOW, mode: 'chat' });
    const all = packText(pack.items);
    for (const leak of [COMMENTER, COMMENT_TEXT, '另一位评论人', 'FAKE_SECRET_TOKEN', 'SECfakeSecretValue', 'SHOULD_NOT_LEAK', 'QUERYSECRET', 'SECRETQ',
      'SIGSECRET', 'SPMSECRET', 'SECRETSHARE', 'realname', '别的作者甲', '正文不该进证据', 'oapi.dingtalk.com', 'guards']) {
      expect(all, leak).not.toContain(leak);
    }
    expect(pack.chars).toBeLessThanOrEqual(PACK_BUDGET);
  });

  it('只给评论统计数字；预先算好粉丝差值与百分比、作品合计与排名', () => {
    const pack = buildDataPack(data(), { scope: 'all', now: NOW, mode: 'chat' });
    const byLabel = Object.fromEntries(pack.items.map((i) => [i.label, JSON.parse(i.text)]));
    const cm = byLabel['评论统计'];
    expect(cm.total).toBe(3);
    expect(cm.byPlatform.douyin).toMatchObject({ total: 2, new: 1, sent: 1, last7d: 2 });
    const fans = byLabel['粉丝趋势'];
    const dy = fans.platforms.find((p: any) => p.platform === 'douyin');
    expect(dy).toMatchObject({ latestFollowers: 12345, delta7d: 345, delta7dPct: 2.9 });
    expect(fans.rankByDelta7d[0]).toBe('douyin');
    const works = byLabel['本账号作品'];
    expect(works.platforms[0]).toMatchObject({ platform: 'douyin', count: 2, plays: 10000, avgPlays: 5000 });
    expect(works.platforms[0].top[0].title).toBe('秋天的山野露营');
    // 主页监控的地址去掉了查询串
    expect(JSON.stringify(byLabel['关键词与主页监控'])).toContain('https://space.bilibili.com/123');
    // 账号资料：昵称是你本人的，保留
    expect(JSON.stringify(byLabel['账号与资料'])).toContain('山野日记');
  });

  it('按平台视角收窄：只看小红书时不出现抖音的数据', () => {
    const pack = buildDataPack(data(), { scope: 'xiaohongshu', now: NOW, mode: 'chat' });
    const all = packText(pack.items);
    expect(all).not.toContain('douyin');
    expect(all).not.toContain('露营装备');
    expect(all).toContain('xiaohongshu');
  });

  it('文件坏了 / 不存在也能出证据（空数据）', () => {
    const empty = loadHubData(memIo({ 'creator-hub/state.json': 'not an object' as any }).read);
    const pack = buildDataPack(empty, { scope: 'all', now: NOW, mode: 'chat' });
    expect(pack.items.length).toBeGreaterThan(0);
    expect(JSON.parse(pack.items[0].text).loggedIn).toBe(0);
  });

  it('数据很多时整体不超过上限，列表被截短并标明', () => {
    const files = fakeFiles() as any;
    files['creator-hub/tasks.json'].items = Array.from({ length: 400 }, (_, i) => ({ id: `t${i}`, type: 'works.read', platform: 'douyin', title: `任务${i}`.repeat(10), state: 'failed', trigger: 'manual', error: '错误'.repeat(80), createdAt: NOW - i * 1000 }));
    const pack = buildDataPack(loadHubData(memIo(files).read), { scope: 'all', now: NOW, mode: 'chat' });
    expect(pack.chars).toBeLessThanOrEqual(PACK_BUDGET);
    expect(pack.items.find((i) => i.label === '任务队列')?.truncated).toBe(true);
  });
});

describe('任务诊断证据包', () => {
  it('带任务、前后的操作记录、风控、账号、设置与规则初判；不在的任务返回 null', () => {
    const pack = buildTaskPack(data(), { scope: 'all', now: NOW, mode: 'diagnose', taskId: 't-fail' })!;
    const labels = pack.items.map((i) => i.label);
    expect(labels).toEqual(['任务', '任务前后的操作记录', '这个平台的风控状态', '这个平台的账号', '设置与频率限制', '规则初判', '同平台最近的其它任务']);
    const triage = JSON.parse(pack.items[5].text);
    expect(triage.classification).toBe('risk');
    expect(packText(pack.items)).not.toContain('SIGSECRET');
    expect(buildTaskPack(data(), { scope: 'all', now: NOW, mode: 'diagnose', taskId: 'nope' })).toBeNull();
  });
  it('规则初判：没有错误的进行中任务、登录类、网络类', () => {
    expect(triageTask({ id: 'a', type: 'works.read', title: '', state: 'queued', trigger: 'manual', createdAt: NOW }).classification).toBe('in_progress');
    expect(triageTask({ id: 'a', type: 'works.read', title: '', state: 'failed', trigger: 'manual', createdAt: NOW, error: '抖音 还没有确认登录（NOT_LOGGED_IN）' }).classification).toBe('login');
    expect(triageTask({ id: 'a', type: 'works.read', title: '', state: 'failed', trigger: 'manual', createdAt: NOW, error: 'net::ERR_PROXY_CONNECTION_FAILED' }).classification).toBe('network');
    // 初判建议里不出现绕开风控的做法
    expect(triageTask({ id: 'a', type: 'works.read', title: '', state: 'failed', trigger: 'manual', createdAt: NOW, error: '访问过于频繁 captcha' }).checks.join('')).toContain('不要换网络');
  });
});
