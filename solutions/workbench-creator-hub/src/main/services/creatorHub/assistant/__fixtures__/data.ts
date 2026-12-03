/**
 * AI 助手单测共用的假数据（全是编的：假账号、假评论人、假密钥，不碰任何真实平台与用户数据）。
 */
import type { HubData } from '../evidence';

/** 相对当前时间（MCP 脚本按真实时钟算统计窗口） */
export const NOW = Math.floor(Date.now() / 60_000) * 60_000;
const DAY = 86_400_000;

export const SECRET_URL = 'https://oapi.dingtalk.com/robot/send?access_token=FAKE_SECRET_TOKEN_123';
export const COMMENTER = '评论人张小喵';
export const COMMENT_TEXT = '这条视频的配乐叫什么呀求告诉';

export function fakeFiles(): Record<string, unknown> {
  const day = (n: number) => {
    const d = new Date(NOW - n * DAY);
    const p = (x: number) => String(x).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  };
  return {
    'creator-hub/state.json': {
      accounts: {
        douyin: { platform: 'douyin', status: 'logged_in', confirmedBy: 'page', checkedAt: NOW - 3_600_000, note: '已在创作者后台页面看到登录后的内容' },
        xiaohongshu: { platform: 'xiaohongshu', status: 'logged_out', checkedAt: NOW - 7_200_000, note: '页面停在登录页 https://creator.xiaohongshu.com/login?redirect=abc&xsec_token=SHOULD_NOT_LEAK' },
        instagram: { platform: 'instagram', status: 'logged_in', profileUrl: 'https://www.instagram.com/fake_creator/?igsh=QUERYSECRET' },
      },
      settings: { scenario: 'steady', zeroPlayHours: 24 },
      audit: [
        { at: NOW - 30 * 60_000, kind: 'read.begin', platform: 'douyin', detail: 'works https://creator.douyin.com/x?sig=SIGSECRET' },
        { at: NOW - 20 * 60_000, kind: 'risk.trip', platform: 'douyin', detail: '页面出现安全验证' },
        { at: NOW - 10 * 60_000, kind: 'download', platform: 'douyin', detail: '保存到 /Users/realname/Downloads/creator/a.mp4' },
      ],
      guards: { 'works:douyin': NOW - 1000 },
      monitorLog: [],
      meta: { douyin: { alias: '主号', tags: ['美食'], groupId: 'g1', pinned: true } },
      groups: [{ id: 'g1', name: '山野人设', color: '#f00', createdAt: NOW - 10 * DAY }],
      profiles: {
        douyin: { platform: 'douyin', nickname: '山野日记', metrics: { followers: 12345, following: 88, likesTotal: 34000, worksCount: 12 }, raw: {}, unverified: [], fetchedAt: NOW - 3_600_000, sourceUrl: 'https://creator.douyin.com/creator-micro/home?from=SECRETQ' },
        xiaohongshu: { platform: 'xiaohongshu', nickname: '山野日记', metrics: { followers: 5000 }, raw: {}, unverified: [], fetchedAt: NOW - DAY, sourceUrl: '' },
      },
      followerSnapshots: [
        { platform: 'douyin', date: day(6), followers: 12000 },
        { platform: 'douyin', date: day(3), followers: 12200 },
        { platform: 'douyin', date: day(0), followers: 12345 },
        { platform: 'xiaohongshu', date: day(5), followers: 4900 },
        { platform: 'xiaohongshu', date: day(0), followers: 5000 },
      ],
      risk: {
        douyin: { platform: 'douyin', level: 1, reason: '安全验证', since: NOW - 20 * 60_000, cooldownUntil: NOW + 10 * 60_000, events: [{ at: NOW - 20 * 60_000, kind: 'challenge', detail: '安全验证' }] },
      },
      notifyChannels: [{ id: 'c1', kind: 'dingtalk', name: '群', enabled: true, url: SECRET_URL, secret: 'SECfakeSecretValue' }],
      notifyLog: [{ at: NOW, event: 'risk', title: '抖音 触发平台验证', results: [{ channel: SECRET_URL, ok: true }] }],
      notifyLast: {},
    },
    'creator-hub/works.json': {
      byPlatform: {
        douyin: {
          platform: 'douyin', fetchedAt: NOW - 2 * 3_600_000, sourceUrl: 'https://creator.douyin.com/creator-micro/content/manage', dropped: 0,
          items: [
            { id: 'w1', platform: 'douyin', title: '秋天的山野露营', publishedAt: '2026-11-20', metrics: { plays: 8800, likes: 320, comments: 41 }, raw: {}, unverified: [], fetchedAt: NOW - 2 * 3_600_000 },
            { id: 'w2', platform: 'douyin', title: '雨后的竹林', publishedAt: '2026-11-25', metrics: { plays: 1200, likes: 80, comments: 5 }, raw: {}, unverified: [], fetchedAt: NOW - 2 * 3_600_000 },
          ],
        },
      },
      snapshots: [{ platform: 'douyin', date: day(1), count: 2, plays: 9900, likes: 390, comments: 45, shares: 0 }],
    },
    'creator-hub/comments.json': {
      items: [
        { id: 'c1', platform: 'douyin', author: COMMENTER, text: COMMENT_TEXT, workTitle: '秋天的山野露营', fetchedAt: NOW - DAY, status: 'new' },
        { id: 'c2', platform: 'douyin', author: '另一位评论人', text: '好看', workTitle: '秋天的山野露营', fetchedAt: NOW - 2 * DAY, status: 'sent' },
        { id: 'c3', platform: 'xiaohongshu', author: '小红书评论人', text: '收藏了', fetchedAt: NOW - 10 * DAY, status: 'drafted' },
      ],
    },
    'creator-hub/monitors.json': {
      items: [
        { id: 'm1', platform: 'douyin', kind: 'keyword', query: '露营装备', intervalHours: 6, createdAt: NOW - 5 * DAY, lastRunAt: NOW - DAY, runs: [{ at: NOW - DAY, url: 'https://www.douyin.com/search/x?type=video', count: 10, newCount: 3, items: [{ key: 'k', title: '别人的露营视频', author: '别的作者甲', url: 'https://www.douyin.com/video/1?share=SECRETSHARE' }] }] },
        { id: 'm2', platform: 'bilibili', kind: 'profile', query: 'https://space.bilibili.com/123?spm_id=SPMSECRET', intervalHours: 0, createdAt: NOW - 3 * DAY, runs: [] },
      ],
    },
    'creator-hub/activity.json': {
      publishes: [{ id: 'p1', at: NOW - DAY, title: '新视频', caption: '正文不该进证据', mediaPath: '/Users/realname/Movies/new.mp4', platforms: [{ id: 'douyin', route: 'publishRun', state: 'submitted' }] }],
      downloads: [{ id: 'd1', at: NOW - DAY, platform: 'douyin', workId: 'w1', title: '秋天的山野露营', path: '/Users/realname/dl/w1.mp4', state: 'done' }],
    },
    'creator-hub/tasks.json': {
      items: [
        { id: 't-fail', type: 'works.read', platform: 'douyin', title: '读本账号作品', state: 'failed', trigger: 'manual', error: '页面出现平台验证，已暂停读取（COOLING）', createdAt: NOW - 25 * 60_000, finishedAt: NOW - 20 * 60_000 },
        { id: 't-wait', type: 'monitor.run', platform: 'douyin', title: '监控：露营装备', state: 'waiting', trigger: 'schedule', waitReason: '风控冷却中', createdAt: NOW - 5 * 60_000 },
        { id: 't-x', type: 'download', platform: 'xiaohongshu', title: '下载', state: 'done', trigger: 'manual', createdAt: NOW - DAY, finishedAt: NOW - DAY + 1000 },
      ],
    },
    'creator-hub/transcripts.json': {
      items: [
        { id: 'tr1', title: '露营视频文案', platform: 'douyin', status: 'done', method: 'whisper', mediaPath: '/tmp/fake/a.mp4', createdAt: NOW - DAY, raw: { segments: [{ start: 0, end: 2.5, text: '大家好欢迎来到山野' }, { start: 2.5, end: 5, text: '今天去露营' }] }, polished: '大家好，欢迎来到山野。今天去露营。', analyses: { hook: '开头问候' } },
        { id: 'tr2', title: '竹林', platform: 'xiaohongshu', status: 'failed', createdAt: NOW - 2 * DAY },
      ],
    },
  };
}

export function memIo(files: Record<string, unknown> = fakeFiles()) {
  const store = new Map<string, unknown>(Object.entries(files).map(([k, v]) => [k, JSON.parse(JSON.stringify(v))]));
  return {
    store,
    read: <T>(rel: string, fallback: T): T => (store.has(rel) ? (JSON.parse(JSON.stringify(store.get(rel))) as T) : fallback),
    write: (rel: string, v: unknown) => { store.set(rel, JSON.parse(JSON.stringify(v))); },
  };
}

export type { HubData };
