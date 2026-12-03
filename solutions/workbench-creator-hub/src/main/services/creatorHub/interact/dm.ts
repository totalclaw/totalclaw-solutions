/**
 * 私信（纯函数，可单测）：你本人私信页的地址、会话列表 / 会话消息的整理与原文核对、未读核对、加密私信 PIN 提示识别。
 *
 * 只读你本人私信页上「正常可见」的会话：会话名、最后一条消息、页面上显示的未读标记 —— 每一项都回页面原文核对，
 * 核对不上的不收（未读数核对不上就当 0）。不调平台私有接口、不读 Cookie、不点「标为已读」、不拉更早历史。
 * 不主动私信陌生人：回复只针对收件箱里已经存在的会话。
 */
import { t as i18nT } from '@totalclaw/i18n';
import { urlHasPrefix, type CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { PageCapture } from '../../../../shared/creatorHub/types';
import type { DmConversation, DmMessage, LayoutLine } from '../../../../shared/creatorHub/interact/types';
import { appearsIn, compactText, normalizeText, numberAppearsIn, pageForms, parseCount, stableId, tidyText } from '../extract';
import { linkOnPage, pageBlock, windowAround } from './text';

/** 打开哪一页看私信（你本人的收件箱） */
export const DM_URLS: Partial<Record<CreatorPlatformId, string>> = {
  douyin: 'https://creator.douyin.com/creator-micro/data/following/chat',
  xiaohongshu: 'https://www.xiaohongshu.com/chat',
  bilibili: 'https://message.bilibili.com/#/whisper',
  instagram: 'https://www.instagram.com/direct/inbox/',
  twitter: 'https://x.com/messages',
  facebook: 'https://www.facebook.com/messages/t/',
};

/** 认作「私信区域」的地址前缀（读页面、会话链接都只认这些） */
export const DM_PREFIXES: Partial<Record<CreatorPlatformId, string[]>> = {
  douyin: ['https://creator.douyin.com/creator-micro/data/following/chat', 'https://creator.douyin.com/creator-micro/interactive/', 'https://www.douyin.com/chat'],
  xiaohongshu: ['https://www.xiaohongshu.com/chat', 'https://www.xiaohongshu.com/im', 'https://pro.xiaohongshu.com/im'],
  bilibili: ['https://message.bilibili.com/'],
  instagram: ['https://www.instagram.com/direct/'],
  twitter: ['https://x.com/messages', 'https://twitter.com/messages', 'https://x.com/i/chat', 'https://x.com/i/messages'],
  facebook: ['https://www.facebook.com/messages/', 'https://www.messenger.com/', 'https://business.facebook.com/latest/inbox'],
};

export function dmUrlFor(platform: CreatorPlatformId, local?: (url: string) => string): string {
  const u = DM_URLS[platform] || '';
  return u && local ? local(u) : u;
}

/** E2E：本机假页面时私信页是 <base>/<平台>/dm */
export function isDmPage(platform: CreatorPlatformId, url: string, localBase?: string): boolean {
  if (localBase && urlHasPrefix(url, `${localBase}/${platform}/dm`)) return true;
  const u = String(url || '');
  // 哔哩哔哩消息中心的私信在 #/whisper 下；地址前缀只比到路径，锚点要另看
  if (platform === 'bilibili') return urlHasPrefix(u, 'https://message.bilibili.com/') && /#\/whisper/i.test(u);
  return (DM_PREFIXES[platform] || []).some((p) => urlHasPrefix(u, p));
}

// ── 加密私信 PIN（H08） ──────────────────────────────

// i18n-ignore：页面原文（加密私信 PIN / 密码输入页的固定字样），按原样匹配
const PIN_TEXT = /(enter (?:your )?(?:passcode|pin)|create (?:a )?passcode|verify (?:your )?(?:passcode|pin)|restore (?:your )?chat history|your chats? (?:are|is) (?:locked|end-to-end encrypted)|enter the pin|输入.{0,8}(?:pin|passcode|密码)|恢复聊天记录|加密聊天|加密私信|端到端加密)/i;

/** 页面停在加密私信的 PIN / Passcode 输入处（只在会话列表读不出来时判定，正文里偶尔提到「端到端加密」不算） */
export function detectPinPrompt(page: Pick<PageCapture, 'text'>, conversationsFound: number): boolean {
  const text = normalizeText(page.text);
  if (!PIN_TEXT.test(text)) return false;
  return conversationsFound === 0 || text.length < 1500;
}

export function pinGuidance(platform: CreatorPlatformId): string {
  if (platform === 'twitter') {
    return i18nT('X 的加密私信要先输入你自己设置的 4 位 Passcode 才能看到会话：请你本人在右侧页面输入（工作台不会代填、不会保存 PIN），能看到会话列表后再点「读取私信」。忘了 Passcode 可以在 X 的「设置 → 私信」里重置，重置会清掉加密私信的历史。');
  }
  if (platform === 'facebook') {
    return i18nT('Messenger 的端到端加密聊天要输入 PIN 才能恢复聊天记录：请你本人在右侧页面输入（工作台不会代填、不会保存 PIN），聊天记录出来后再点「读取私信」。没设过 PIN 的，按页面提示由你自己设置。');
  }
  return i18nT('Instagram 的加密聊天需要你在页面上验证后才显示：请你本人在右侧页面完成，会话出来后再点「读取私信」。工作台不会代填、不会保存任何密码。');
}

// ── 会话列表（H01 / H02） ────────────────────────────

// i18n-ignore：给模型的提示词
export function inboxPrompt(platformName: string, page: PageCapture): string {
  return [
    `下面是一位创作者在${platformName}「他自己的私信页」上能看到的文字。请把左侧（或上方）的会话列表认出来。`,
    '只依据页面文字，照抄原文，不要编造。正在打开的对话框里的单条消息不是会话，不要收。',
    'unread：会话旁边页面上显示的未读数字或未读标记原文（如「3」「99+」「未读」「New」），没有就空。',
    '输出 JSON：{"conversations":[{"name":"会话名 / 对方昵称原文","lastMessage":"最后一条消息预览原文，没有就空","time":"时间原文","unread":"未读标记原文","url":"会话链接，只能从链接清单里原样选，没有就空"}]}',
    '最多 50 条，按页面顺序。只输出 JSON，不要解释。',
    '',
    pageBlock(page),
  ].join('\n');
}

// i18n-ignore：页面原文里的未读字样
const UNREAD_WORD = /(未读|新消息|条新|unread|\bnew\b)/i;

export interface VerifiedConv {
  id: string;
  name: string;
  lastMessage?: string;
  time?: string;
  unread: number;
  url?: string;
}

/**
 * 会话列表核对：会话名在页面上找不到整条丢弃；最后一条消息、时间找不到就不留；
 * 未读数要在会话名附近以独立数字出现，或附近有「未读 / New」字样（算 1）；都没有 = 0。会话链接只认链接清单里、在私信区域里的。
 */
export function verifyInbox(platform: CreatorPlatformId, raw: unknown, page: PageCapture, isDm: (url: string) => boolean): { items: VerifiedConv[]; dropped: number } {
  const forms = pageForms(page);
  const list = Array.isArray(raw) ? raw.slice(0, 50) : [];
  const items: VerifiedConv[] = [];
  const seen = new Set<string>();
  let dropped = 0;
  for (const r of list) {
    const row = (r && typeof r === 'object' ? r : {}) as Record<string, unknown>;
    const name = tidyText(String(row.name || '')).slice(0, 80);
    if (!name || compactText(name).length < 1 || !appearsIn(forms.compact, name)) { dropped += 1; continue; }
    const lastRaw = tidyText(String(row.lastMessage || '')).slice(0, 300);
    const lastMessage = lastRaw && appearsIn(forms.compact, lastRaw) ? lastRaw : '';
    const timeRaw = tidyText(String(row.time || '')).slice(0, 40);
    const time = timeRaw && appearsIn(forms.compact, timeRaw) ? timeRaw : '';
    const around = windowAround(forms.normalized, name, 20, lastMessage.length + time.length + 60);
    const unreadRaw = tidyText(String(row.unread || '')).slice(0, 12);
    let unread = 0;
    if (unreadRaw && around) {
      const n = parseCount(unreadRaw);
      if (n !== null && n > 0 && numberAppearsIn(stripKnown(around, [name, lastMessage, time]), unreadRaw)) unread = Math.min(n, 999);
      else if (UNREAD_WORD.test(unreadRaw) && UNREAD_WORD.test(around)) unread = 1;
    }
    const link = linkOnPage(page, row.url);
    const url = link && isDm(link) ? link : '';
    const id = stableId('dm', platform, url || `n:${compactText(name)}`);
    if (seen.has(id)) continue;
    seen.add(id);
    items.push({ id, name, ...(lastMessage ? { lastMessage } : {}), ...(time ? { time } : {}), unread, ...(url ? { url } : {}) });
  }
  return { items, dropped };
}

/** 未读数核对时，把最后一条消息与时间原文从窗口里挖掉（消息里的数字、「12:30」不能冒充未读数） */
function stripKnown(window: string, parts: string[]): string {
  let w = window;
  for (const p of parts) {
    const n = normalizeText(p);
    if (n) w = w.split(n).join(' ');
  }
  return w;
}

/**
 * 并进本机会话记录：同 id 更新预览 / 未读；最后一条消息变了记下变化时刻；这次没看到的保留（未读汇总只算这次看到的）。
 */
export function mergeInbox(prev: DmConversation[], platform: CreatorPlatformId, items: VerifiedConv[], now: number, accountId?: string): { list: DmConversation[]; added: number; changed: number } {
  const byId = new Map(prev.map((c) => [c.id, c]));
  let added = 0;
  let changed = 0;
  for (const it of items) {
    const old = byId.get(it.id);
    if (!old) {
      byId.set(it.id, {
        id: it.id, platform, ...(accountId ? { accountId } : {}), name: it.name, ...(it.lastMessage ? { lastMessage: it.lastMessage } : {}), ...(it.time ? { lastTime: it.time } : {}),
        unread: it.unread, ...(it.url ? { url: it.url } : {}), seenAt: now, firstSeenAt: now, changedAt: now,
      });
      added += 1;
      continue;
    }
    const msgChanged = !!it.lastMessage && it.lastMessage !== old.lastMessage;
    if (msgChanged) changed += 1;
    byId.set(it.id, {
      ...old,
      name: it.name,
      ...(it.lastMessage ? { lastMessage: it.lastMessage } : {}),
      ...(it.time ? { lastTime: it.time } : {}),
      unread: it.unread,
      ...(it.url ? { url: it.url } : {}),
      seenAt: now,
      changedAt: msgChanged ? now : old.changedAt,
    });
  }
  return { list: [...byId.values()], added, changed };
}

/** 收件箱汇总：每个平台只算最近一次读取时看到的会话 */
export function inboxSummary(list: DmConversation[], reads: Record<string, { at: number } | undefined>): { unread: number; conversations: number; byPlatform: Record<string, { unread: number; conversations: number }> } {
  const byPlatform: Record<string, { unread: number; conversations: number }> = {};
  let unread = 0;
  let conversations = 0;
  for (const c of list) {
    // 收件箱按账号读：默认账号的键是平台 id，后加的账号用账号 id
    const at = reads[c.accountId || c.platform]?.at;
    if (!at || c.seenAt !== at) continue;
    const b = byPlatform[c.platform] || (byPlatform[c.platform] = { unread: 0, conversations: 0 });
    b.conversations += 1;
    b.unread += c.unread;
    unread += c.unread;
    conversations += 1;
  }
  return { unread, conversations, byPlatform };
}

// ── 会话消息（H01 历史，可见部分） ────────────────────

// i18n-ignore：给模型的提示词
export function threadPrompt(platformName: string, name: string, page: PageCapture): string {
  return [
    `下面是一位创作者在${platformName}和「${name}」的私信对话页面上能看到的文字。请把对话框里的消息按先后认出来。`,
    '只依据页面文字，消息内容逐字照抄原文，不要改写、不要翻译。from：创作者本人发的写 me，对方发的写 them，看不出写 unknown。',
    '输出 JSON：{"messages":[{"from":"me|them|unknown","text":"消息原文","time":"时间原文，没有就空"}]}',
    '最多 40 条，按页面顺序。只输出 JSON，不要解释。',
    '',
    pageBlock(page),
  ].join('\n');
}

/**
 * 消息核对：正文要逐字出现在页面上；发送方用页面几何判断（只读 DOM：自己发的消息靠右），
 * 没有几何信息时用模型的判断但标为 unknown 以外的只认 me / them 两种写法。
 */
export function verifyThread(raw: unknown, page: PageCapture, layout: LayoutLine[], now: number): { messages: DmMessage[]; dropped: number } {
  const forms = pageForms(page);
  const list = Array.isArray(raw) ? raw.slice(0, 40) : [];
  const xs = layout.map(([x]) => x);
  const mid = xs.length >= 4 ? (Math.min(...xs) + Math.max(...xs)) / 2 : null;
  const messages: DmMessage[] = [];
  let dropped = 0;
  for (const r of list) {
    const row = (r && typeof r === 'object' ? r : {}) as Record<string, unknown>;
    const text = tidyText(String(row.text || '')).slice(0, 1000);
    if (!text || !appearsIn(forms.compact, text)) { dropped += 1; continue; }
    const time = tidyText(String(row.time || '')).slice(0, 40);
    let from: DmMessage['from'] = row.from === 'me' || row.from === 'them' ? row.from : 'unknown';
    if (mid !== null) {
      const head = compactText(text).slice(0, 12);
      const line = layout.find(([, t]) => head.length >= 2 && compactText(t).includes(head));
      if (line) from = line[0] > mid ? 'me' : 'them';
    }
    messages.push({ from, text, ...(time && appearsIn(forms.compact, time) ? { time } : {}), seenAt: now });
  }
  return { messages, dropped };
}

/** 要回复的那条：会话里最后一条对方发的；没读过会话就用收件箱里的最后一条预览 */
export function incomingOf(c: DmConversation): string {
  const msgs = c.messages || [];
  for (let i = msgs.length - 1; i >= 0; i -= 1) if (msgs[i].from === 'them') return msgs[i].text;
  return c.lastMessage || '';
}

// i18n-ignore：给模型的提示词
export function dmReplyPrompt(input: { platformName: string; name: string; style: string; maxChars: number; lang: string; history: DmMessage[]; incoming: string; hint?: string }): string {
  return [
    `你是${input.platformName}账号的本人，正在回复粉丝「${input.name}」发来的私信。只起草，不会自动发送，账号本人会看过、改过再亲自发出。`,
    `语气要求：${input.style}`,
    `规则：不超过 ${input.maxChars} 字；只回应对方说的内容；不承诺价格 / 优惠 / 效果；不留微信、电话、链接或任何站外联系方式；不诱导关注、点赞、抽奖；`,
    '对方在投诉就先致歉并请对方说明具体情况；对方在辱骂、发广告或内容与账号无关，skip 写 true、reply 写空。',
    input.lang === 'zh' ? '用中文回复。' : input.lang === 'en' ? 'Reply in English.' : '回复语言与对方消息的语言一致。',
    input.hint ? `本人补充要求：${input.hint}` : '',
    '输出 JSON：{"reply":"回复内容","skip":false}。只输出 JSON。',
    '',
    '最近的对话（me = 本人，them = 对方）：',
    ...(input.history.length ? input.history.slice(-10).map((m) => `- ${m.from}: ${m.text}`) : ['（没有读过这段对话的历史）']),
    '',
    `要回复的消息：${input.incoming}`,
  ].filter((x) => x !== '').join('\n');
}
