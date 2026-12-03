/**
 * 多平台内容运营工作台 · 页面文字 → 结构化数据（纯函数，可单测）。
 *
 * 做法：渲染层从用户本人已登录的浏览器标签里读回「页面上正常可见的文字 + 链接」，这里拼提示词交给模型整理，
 * 模型的每一个输出都回页面原文核对 —— 标题 / 评论原文找不到就丢弃；数字找不到就不采用、标「未核实」；
 * 链接只认页面链接清单里真实存在的。模型只做「从一大段文字里把表格认出来」，不让它算数、不让它补全。
 *
 * 不做的事：不调平台私有接口、不算签名、不读 Cookie / localStorage。
 */
import { createHash } from 'node:crypto';
import type { CreatorPlatformDef, CreatorPlatformId } from '../../../shared/creatorHub/platforms';
import {
  METRIC_KEYS, PROFILE_METRIC_KEYS, type AccountProfile, type AccountStatus, type CreatorWork, type MetricKey, type MonitorItem,
  type PageCapture, type ProfileMetricKey,
} from '../../../shared/creatorHub/types';

/** 给模型看的页面文字上限（字符）：创作者后台一屏作品列表远小于这个数 */
export const PROMPT_TEXT_LIMIT = 14_000;
export const PROMPT_LINK_LIMIT = 120;

export function stableId(...parts: string[]): string {
  return createHash('sha1').update(parts.join('\u0001')).digest('hex').slice(0, 12);
}

/** 全角转半角、统一空白 */
export function normalizeText(s: string): string {
  return String(s || '').normalize('NFKC').replace(/[​-‏⁠﻿]/g, '').replace(/\s+/g, ' ').trim();
}

/** 存储用：只收拢空白、去零宽字符，保留原文的全角标点（展示给用户的是页面原文） */
export function tidyText(s: string): string {
  return String(s || '').replace(/[\u200b-\u200f\u2060\ufeff]/g, '').replace(/\s+/g, ' ').trim();
}

/** 用于「原文里有没有这句」的宽松比对：去掉空白与常见标点，小写 */
export function compactText(s: string): string {
  return normalizeText(s)
    .toLowerCase()
    .replace(/[\s·•|,，.。:：;；!！?？"'“”‘’()（）[\]【】<>《》\-—_/\\#@~`^*+=…]/g, '');
}

/**
 * 一段文字在页面原文里出现过。400 字以内整段比；更长的（页面可能把中间折叠成「展开」）比头、中、尾三段，
 * 且三段在原文里的先后顺序要对 —— 两条评论拼起来、或中间被改写过的都过不了。
 */
export function appearsIn(pageCompact: string, snippet: string): boolean {
  const c = compactText(snippet);
  if (c.length < 2) return false;
  if (c.length <= 400) return pageCompact.includes(c);
  const head = pageCompact.indexOf(c.slice(0, 80));
  if (head < 0) return false;
  const mid = c.slice(Math.floor(c.length / 2) - 40, Math.floor(c.length / 2) + 40);
  const midAt = pageCompact.indexOf(mid, head);
  if (midAt < 0) return false;
  const tailAt = pageCompact.indexOf(c.slice(-80), midAt);
  return tailAt >= 0 && tailAt - head <= c.length + 200;
}

// 数字整段取（前后不许再接数字 / 小数点，防止「12views」被回溯成「1」）；单位后面不能紧跟字母（「12min」不是 12 百万）
const NUM_TOKEN = /(?<![\d.])(\d+(?:\.\d+)?)(?![\d.])\s*(万|w|亿|千|k|m)?(?![a-z])/i;

/** 文字里第一个数字（带单位）：「播放 1.2万次」→ { num: '1.2', unit: '万' } */
export function numberToken(raw: unknown): { num: string; unit: string } | null {
  const s = normalizeText(String(raw ?? '')).replace(/(\d),(?=\d{3}(?!\d))/g, '$1');
  const m = NUM_TOKEN.exec(s);
  return m ? { num: m[1], unit: m[2] || '' } : null;
}

/** 「1.2万」「3.4w」「1,234」「12k」「1.5M」「2亿」→ 数字；认不出返回 null */
export function parseCount(raw: unknown): number | null {
  if (typeof raw === 'number') return Number.isFinite(raw) && raw >= 0 ? Math.round(raw) : null;
  const t = numberToken(raw);
  if (!t) return null;
  const n = Number(t.num);
  if (!Number.isFinite(n)) return null;
  const unit = t.unit.toLowerCase();
  const mul = unit === '万' || unit === 'w' ? 1e4 : unit === '亿' ? 1e8 : unit === '千' || unit === 'k' ? 1e3 : unit === 'm' ? 1e6 : 1;
  return Math.round(n * mul);
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * 数字原文核对：模型给的「1.2万」必须在页面原文里以独立数字出现 —— 前后不能紧挨别的数字
 * （防止「12」借「1234」蒙混过关）；模型没带单位时，页面上那个数后面也不能跟单位
 * （防止把「12万」当成 12 收下）。千分位逗号两边都去掉再比。
 */
export function numberAppearsIn(pageNormalized: string, raw: string): boolean {
  const t = numberToken(raw);
  if (!t) return false;
  const latin = /^[a-z]$/i.test(t.unit);
  // i18n-ignore：页面原文里的数量单位，按原样匹配
  const unit = t.unit ? `\\s?${escapeRe(t.unit)}${latin ? '(?![a-z])' : ''}` : '(?!\\s?(?:万|亿|千|[wkm](?![a-z])))';
  // 前后不能紧挨数字、小数点、逗号、日期 / 时间分隔符（- / :）或「空格 + 数字」（「1 234」「1,2」「2026-11-30」「12:30」里的数都不算）；
  // 后面不能是时间单位（「5天前」里的 5 不是 5 个赞）
  const re = new RegExp(`(?<![\\d.,\\-/:])(?<!\\d\\s)${escapeRe(t.num)}(?![\\d.,\\-/:])(?!\\s\\d)${unit}(?!\\s?${TIME_UNIT})`, 'i');
  return re.test(pageNormalized);
}

// i18n-ignore：页面原文里的时间单位，按原样匹配
const TIME_UNIT = '(?:秒|分钟|小时|天|周|个月|月|年|日|h\\b|d\\b|mins?\\b|hours?\\b|days?\\b|weeks?\\b|months?\\b|years?\\b)';

/**
 * 某条作品自己的那一段原文：从标题出现处往前 120 字、往后 400 字（列表里一行的数字都在标题附近）。
 * 用它核对这条作品的数字，别的行的数字借不过来；标题在原文里定位不到时返回 ''（数字一律不采用）。
 */
export function rowWindow(pageNormalized: string, title: string): string {
  const t = normalizeText(title);
  const probe = t.slice(0, Math.min(t.length, 16));
  if (probe.length < 2) return '';
  const at = pageNormalized.indexOf(probe);
  if (at < 0) return '';
  return pageNormalized.slice(Math.max(0, at - 120), at + t.length + 400);
}

/** 页面原文做核对用的两种形态 */
export function pageForms(page: PageCapture): { normalized: string; compact: string; links: Map<string, string> } {
  const normalized = normalizeText(page.text).replace(/(\d),(?=\d{3}(?!\d))/g, '$1');
  const links = new Map<string, string>();
  for (const [text, href] of page.links || []) {
    const key = stripHash(href);
    if (key && !links.has(key)) links.set(key, text);
  }
  return { normalized, compact: compactText(page.text), links };
}

function stripHash(href: string): string {
  try {
    const u = new URL(String(href || ''));
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
    u.hash = '';
    return u.toString();
  } catch {
    return '';
  }
}

/** 模型回复里挖出第一个 JSON 对象（可能裹 ```json、前后有解释） */
export function parseJsonLoose(text: string): any {
  const s = String(text || '').replace(/```(?:json)?/gi, '');
  const a = s.indexOf('{');
  const b = s.lastIndexOf('}');
  if (a < 0 || b <= a) throw new Error('NO_JSON');
  return JSON.parse(s.slice(a, b + 1));
}

/**
 * 平台在拦人（验证码墙 / 限频 / 风控提示）的迹象。命中就停：不重试、不换法子绕，
 * 交给用户本人在页面上处理，隔一段时间再来。
 * 正文里偶然出现这些词（比如搜索结果的视频标题）不算 —— 只在页面很短（拦截页）或地址本身是验证页时才判定。
 */
// i18n-ignore：平台页面上的原文，按原样匹配，不能翻译
const RISK_TEXT = /(安全验证|拖动滑块|滑块验证|完成验证后|人机验证|访问过于频繁|操作过于频繁|请求过于频繁|访问频繁|环境异常|账号存在风险|captcha|unusual traffic|verify (?:that )?you(?:'| a)re (?:a )?human|are you a robot|too many requests|rate limit exceeded|suspicious activity|security check)/i;
const RISK_URL = /(captcha|\/challenge|checkpoint|sec_?verify|verifycenter|\/sorry\/|antispam)/i;

// i18n-ignore：验证弹层的固定话术（不像会出现在作品标题里），长页面上出现也算 —— 验证码常以弹层盖在正常页面上
const RISK_STRONG = /(请完成安全验证|拖动下方滑块|向右拖动滑块|完成拼图|unusual traffic from your|verify you are human|confirm you(?:'| a)re not a robot|we need to confirm that you)/i;

export function detectRisk(page: Pick<PageCapture, 'url' | 'text'>): string {
  const url = String(page.url || '');
  if (RISK_URL.test(url)) return 'url';
  const text = normalizeText(page.text);
  const strong = RISK_STRONG.exec(text);
  if (strong) return strong[1];
  if (text.length < 3000) {
    const m = RISK_TEXT.exec(text);
    if (m) return m[1];
  }
  return '';
}

// i18n-ignore：平台页面上的原文（登录页 / 后台页的固定字样），按原样匹配
const LOGIN_URL = /(passport\.|\/passport\/|\/login|signin|sign_in|sign-in|accounts\.google\.com|\/i\/flow\/login|\/sso\b|\/oauth)/i;
// i18n-ignore：同上
const LOGIN_STRONG = /(扫码登录|密码登录|验证码登录|手机号登录|短信登录|登录\/注册|立即登录|请先登录|log in to|sign in to|create new account|forgot password)/i;
// i18n-ignore：同上
const LOGGED_IN_HINT = /(退出登录|发布作品|作品管理|内容管理|数据中心|创作者服务|数据概览|我的作品|评论管理|上传视频|发布视频|发布笔记|创作中心|稿件管理|内容创作|log out|sign out|dashboard|channel content|analytics|your posts|insights|upload)/i;

/**
 * 登录态判定（只看页面，不读 Cookie）：
 *   地址是登录页 → 未登录；页面有后台字样且没有强登录提示 → 已登录；只有登录字样 → 未登录；其余 → 判断不了，
 *   界面请用户看一眼页面后自己确认。
 */
export function detectLogin(page: Pick<PageCapture, 'url' | 'text'>): { status: AccountStatus; reason: string } {
  const url = String(page.url || '');
  const text = normalizeText(page.text);
  if (!url || url === 'about:blank') return { status: 'unknown', reason: 'blank' };
  if (LOGIN_URL.test(url)) return { status: 'logged_out', reason: 'login_url' };
  if (compactText(text).length < 6) return { status: 'unknown', reason: 'empty' };
  const strong = LOGIN_STRONG.test(text);
  const inHint = LOGGED_IN_HINT.test(text);
  if (inHint && !strong) return { status: 'logged_in', reason: 'console' };
  if (strong && !inHint) return { status: 'logged_out', reason: 'login_prompt' };
  return { status: 'unknown', reason: strong ? 'mixed' : 'no_hint' };
}

function pagePromptBlock(page: PageCapture): string {
  const text = normalizeText(page.text).slice(0, PROMPT_TEXT_LIMIT);
  const links = (page.links || [])
    .filter(([t, h]) => /^https?:/i.test(h) && String(t || '').trim())
    .slice(0, PROMPT_LINK_LIMIT)
    .map(([t, h], i) => `${i + 1}. ${normalizeText(t).slice(0, 80)} | ${h}`)
    .join('\n');
  // i18n-ignore：给模型的提示词（模型可见内容），界面语言不影响它
  return `页面地址：${page.url}\n页面标题：${normalizeText(page.title)}\n\n页面文字（原样）：\n<<<\n${text}\n>>>\n\n页面链接清单（文字 | 地址）：\n${links || '（无）'}`;
}

// i18n-ignore：以下是给模型的提示词（模型可见内容），界面语言不影响它
export function worksPrompt(platformName: string, page: PageCapture): string {
  return [
    `你在帮一位创作者整理「他自己账号」在${platformName}后台页面上能看到的作品数据。`,
    '只依据下面的页面文字，不要编造、不要估算、不要换算单位。页面上没有的字段留空字符串。',
    '输出 JSON：{"items":[{"title":"作品标题或描述开头（页面原文）","publishedAt":"发布时间原文","plays":"播放 / 观看量原文，如 1.2万","likes":"点赞原文","comments":"评论数原文","shares":"分享 / 转发原文","collects":"收藏原文","status":"页面上写着的作品状态原文（如 审核中 / 已发布 / 已下架 / 违规 / 仅自己可见），没有就空","url":"作品链接，只能从链接清单里原样选，没有就空"}]}',
    '最多 50 条，按页面顺序。只输出 JSON，不要解释。',
    '',
    pagePromptBlock(page),
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function commentsPrompt(platformName: string, page: PageCapture): string {
  return [
    `你在帮一位创作者整理「他自己作品」在${platformName}收到的评论。下面是评论管理 / 通知页面上能看到的文字。`,
    '只依据页面文字，评论内容必须逐字照抄原文（不要改写、不要翻译、不要合并），看不出是评论的内容不要收。',
    '输出 JSON：{"items":[{"author":"评论人昵称原文","text":"评论原文","time":"时间原文","workTitle":"评论所在作品的标题原文，看不出就空"}]}',
    '最多 60 条。只输出 JSON，不要解释。',
    '',
    pagePromptBlock(page),
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function monitorPrompt(platformName: string, kind: 'keyword' | 'profile', query: string, page: PageCapture): string {
  const what = kind === 'keyword' ? `关键词「${query}」的公开搜索结果页` : `公开主页 ${query}`;
  return [
    `下面是${platformName}${what}上正常可见的文字。请把页面上的内容条目（视频 / 笔记 / 帖子）列出来。`,
    '只依据页面文字，标题照抄原文，不要编造。',
    '输出 JSON：{"items":[{"title":"标题或描述开头（原文）","author":"作者昵称原文","metric":"页面上显示的点赞 / 播放等数字原文，没有就空","url":"条目链接，只能从链接清单里原样选，没有就空"}]}',
    '最多 30 条，按页面顺序。只输出 JSON，不要解释。',
    '',
    pagePromptBlock(page),
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function replyPrompt(platformName: string, persona: string, items: Array<{ id: string; author: string; text: string; workTitle?: string }>): string {
  return [
    `你是${platformName}账号的运营，替账号本人起草对评论的回复。回复人设与语气：${persona || '真诚、简短、礼貌'}。`,
    '规则：每条回复不超过 60 字；只回应评论本身；不承诺价格 / 优惠 / 效果；不引导加微信或到站外交易；不使用「求关注」「点赞抽奖」之类诱导互动话术；',
    '遇到投诉要先致歉并请对方私信说明具体情况；遇到辱骂或无关广告，reply 写空字符串（交给人决定是否回复）。回复语言与评论语言一致。',
    '输出 JSON：{"replies":[{"id":"原样带回","reply":"回复内容"}]}。只输出 JSON。',
    '',
    '评论：',
    ...items.map((c) => `- id=${c.id} | 作者：${c.author || '（未知）'} | 作品：${c.workTitle || '（未知）'} | 评论：${c.text}`),
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function captionPrompt(title: string, brief: string, platforms: Array<{ id: string; name: string }>): string {
  return [
    '你在帮创作者把同一条内容的发布文案按平台习惯改写。只依据下面给的标题与说明，不要编造事实、数据、价格或活动。',
    '各平台要求：抖音 / 快手 / 视频号 —— 一句强钩子 + 2~4 个话题标签，80 字内；小红书 / 海外小红书 —— 标题感开头 + 分段种草正文 + 3~5 个话题，300 字内；',
    'B 站 —— 简介式说明，150 字内；TikTok / Instagram —— 简短英文或原语言 + 3~5 个 hashtag；X —— 260 字符内；Facebook —— 2~3 句完整说明；YouTube —— 第一行概括 + 两三句补充。',
    '语言跟随原文；没有给的信息不要补。',
    `输出 JSON：{"captions":{${platforms.map((p) => `"${p.id}":"…"`).join(',')}}}。只输出 JSON。`,
    '',
    `标题：${title}`,
    `说明：${brief || '（无）'}`,
    `平台：${platforms.map((p) => `${p.id}=${p.name}`).join('，')}`,
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function profilePrompt(platformName: string, page: PageCapture): string {
  return [
    `下面是一位创作者在${platformName}「他自己账号」的后台首页 / 本人主页上能看到的文字。请找出账号资料。`,
    '只依据页面文字，数字照抄原文（如 1.2万、3,456），不要换算、不要估算；页面上没有的留空字符串。',
    '输出 JSON：{"nickname":"账号昵称原文","followers":"粉丝 / 关注者 / 订阅者数原文","following":"关注数原文","likesTotal":"获赞 / 总点赞原文","worksCount":"作品 / 帖子数原文"}',
    '只输出 JSON，不要解释。',
    '',
    pagePromptBlock(page),
  ].join('\n');
}

/** 资料数字：要在页面上「标签附近」出现过才收（防止把别的数字当粉丝数） */
const PROFILE_LABELS: Record<ProfileMetricKey, RegExp> = {
  followers: /粉丝|关注者|订阅者|订阅|followers?|subscribers?|fans/i,
  following: /关注|following/i,
  likesTotal: /获赞|赞|点赞|likes?/i,
  worksCount: /作品|帖子|笔记|视频|posts?|videos?|notes?/i,
};

export function verifyProfile(platform: CreatorPlatformId, raw: any, page: PageCapture, now: number): AccountProfile {
  const forms = pageForms(page);
  const metrics: AccountProfile['metrics'] = {};
  const rawOut: AccountProfile['raw'] = {};
  const unverified: ProfileMetricKey[] = [];
  for (const key of PROFILE_METRIC_KEYS) {
    const v = tidyText(String(raw?.[key] ?? '')).slice(0, 30);
    if (!v) continue;
    // 在每个标签词前后 30 个字符里找这个数字（「粉丝 1.2万」「1.2万 粉丝」「Followers 3,456」都认）
    let ok = false;
    if (numberToken(v)) {
      const text = forms.normalized;
      const re = new RegExp(PROFILE_LABELS[key].source, 'gi');
      let m: RegExpExecArray | null;
      while (!ok && (m = re.exec(text))) {
        const win = text.slice(Math.max(0, m.index - 30), m.index + m[0].length + 30);
        if (numberAppearsIn(win, v)) ok = true;
        if (m[0].length === 0) re.lastIndex += 1;
      }
    }
    if (ok) {
      metrics[key] = parseCount(v);
      rawOut[key] = v;
    } else {
      metrics[key] = null;
      unverified.push(key);
    }
  }
  const nick = tidyText(String(raw?.nickname || '')).slice(0, 60);
  return {
    platform,
    ...(nick && appearsIn(forms.compact, nick) ? { nickname: nick } : {}),
    metrics,
    raw: rawOut,
    unverified,
    fetchedAt: now,
    sourceUrl: String(page.url || ''),
  };
}

/** 模型整理出的作品 → 核对后的作品；标题对不上原文的整条丢弃 */
export function verifyWorks(
  def: Pick<CreatorPlatformDef, 'id'>,
  rawItems: unknown,
  page: PageCapture,
  now: number,
): { items: CreatorWork[]; dropped: number; droppedKeys: string[] } {
  const forms = pageForms(page);
  const list = Array.isArray(rawItems) ? rawItems.slice(0, 50) : [];
  const items: CreatorWork[] = [];
  const seen = new Set<string>();
  // 丢弃的条目也按收下时同一个键去重：模型把同一条编出来的作品给两次只算一条（多屏合并时跨屏也按它去重）
  const droppedKeys = new Set<string>();
  for (const r of list) {
    const row = (r && typeof r === 'object' ? r : {}) as Record<string, unknown>;
    const title = tidyText(String(row.title || '')).slice(0, 200);
    const url = verifiedLink(forms.links, row.url);
    const id = stableId(def.id, url || compactText(title).slice(0, 40), normalizeText(String(row.publishedAt || '')));
    if (!title || !appearsIn(forms.compact, title)) { droppedKeys.add(id); continue; }
    if (seen.has(id)) continue;
    seen.add(id);
    const metrics: CreatorWork['metrics'] = {};
    const raw: CreatorWork['raw'] = {};
    const unverified: MetricKey[] = [];
    const around = rowWindow(forms.normalized, title);
    for (const key of METRIC_KEYS) {
      const v = tidyText(String(row[key] ?? ''));
      if (!v) continue;
      if (around && numberAppearsIn(around, v)) {
        metrics[key] = parseCount(v);
        raw[key] = v;
      } else {
        metrics[key] = null;
        unverified.push(key);
      }
    }
    const publishedAt = tidyText(String(row.publishedAt || '')).slice(0, 40);
    const status = tidyText(String(row.status || '')).slice(0, 30);
    items.push({
      id,
      platform: def.id,
      title,
      ...(publishedAt && appearsIn(forms.compact, publishedAt) ? { publishedAt } : {}),
      ...(status && around && appearsIn(compactText(around), status) ? { status } : {}),
      ...(url ? { url } : {}),
      metrics,
      raw,
      unverified,
      fetchedAt: now,
    });
  }
  return { items, dropped: droppedKeys.size, droppedKeys: [...droppedKeys] };
}

function verifiedLink(links: Map<string, string>, raw: unknown): string {
  const key = stripHash(String(raw || '').trim());
  return key && links.has(key) ? key : '';
}

/** 模型整理出的评论 → 原文核对；评论正文对不上就丢弃，作者对不上留空 */
export function verifyComments(
  rawItems: unknown,
  page: PageCapture,
): { items: Array<{ author: string; text: string; time?: string; workTitle?: string }>; dropped: number } {
  const forms = pageForms(page);
  const list = Array.isArray(rawItems) ? rawItems.slice(0, 60) : [];
  const out: Array<{ author: string; text: string; time?: string; workTitle?: string }> = [];
  let dropped = 0;
  for (const r of list) {
    const row = (r && typeof r === 'object' ? r : {}) as Record<string, unknown>;
    const text = tidyText(String(row.text || '')).slice(0, 1000);
    if (!text || !appearsIn(forms.compact, text)) { dropped += 1; continue; }
    const author = tidyText(String(row.author || '')).slice(0, 80);
    const time = tidyText(String(row.time || '')).slice(0, 40);
    const workTitle = tidyText(String(row.workTitle || '')).slice(0, 120);
    out.push({
      author: author && appearsIn(forms.compact, author) ? author : '',
      text,
      ...(time && appearsIn(forms.compact, time) ? { time } : {}),
      ...(workTitle && appearsIn(forms.compact, workTitle) ? { workTitle } : {}),
    });
  }
  return { items: out, dropped };
}

/** 监控条目核对：标题对不上原文丢弃；数字原文对不上不留；链接只认链接清单 */
export function verifyMonitorItems(rawItems: unknown, page: PageCapture): { items: MonitorItem[]; dropped: number } {
  const forms = pageForms(page);
  const list = Array.isArray(rawItems) ? rawItems.slice(0, 30) : [];
  const items: MonitorItem[] = [];
  const seen = new Set<string>();
  let dropped = 0;
  for (const r of list) {
    const row = (r && typeof r === 'object' ? r : {}) as Record<string, unknown>;
    const title = tidyText(String(row.title || '')).slice(0, 200);
    if (!title || !appearsIn(forms.compact, title)) { dropped += 1; continue; }
    const url = verifiedLink(forms.links, row.url);
    const titleKey = `t:${compactText(title).slice(0, 60)}`;
    const key = url || titleKey;
    // 同一条（同链接或同标题）只留第一次出现的
    if (seen.has(key) || seen.has(titleKey)) continue;
    seen.add(key);
    seen.add(titleKey);
    const author = tidyText(String(row.author || '')).slice(0, 80);
    const metric = tidyText(String(row.metric || '')).slice(0, 30);
    items.push({
      key,
      title,
      ...(author && appearsIn(forms.compact, author) ? { author } : {}),
      ...(metric && numberAppearsIn(rowWindow(forms.normalized, title), metric) ? { metric } : {}),
      ...(url ? { url } : {}),
    });
  }
  return { items, dropped };
}

/** 本地日期 YYYY-MM-DD */
export function localDate(ts: number): string {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** CSV 单元格（UTF-8 带 BOM 由调用方加） */
export function csvCell(v: unknown): string {
  const s = v == null ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
