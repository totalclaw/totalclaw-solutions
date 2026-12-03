/**
 * 关键词采集 / 监控多屏 / 本账号弹幕 · 提示词与原文核对（主进程，纯函数可单测）。
 *
 * 模型只做「从一大段页面文字里把条目认出来」；每个输出都回页面原文核对：
 *   - 标题 / 弹幕原文要在原文里出现，否则整条丢弃；
 *   - 数字要在这一条附近的原文里以独立数字出现，否则不采用、标「未核实」；
 *   - 链接只认页面链接清单里真实存在的；作者 ID 要在原文或页面链接里出现过；
 *   - 类型不问模型，看作品链接路径和附近字样。
 * 弹幕不收发送者昵称 / ID（不批量收集他人身份）。
 */
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { PageCapture } from '../../../../shared/creatorHub/types';
import {
  appearsIn, compactText, normalizeText, numberAppearsIn, numberToken, pageForms, parseCount, rowWindow, stableId, tidyText,
} from '../extract';
import { detectKind, parseVideoTime } from './parse';
import type { CollectItem, DanmakuPlatform, DanmakuRecord, ItemKind } from './types';

/** 一次交给模型的页面文字上限 */
export const BATCH_TEXT_LIMIT = 12_000;
const LINK_LIMIT = 150;
export const MAX_ITEMS_PER_CALL = 40;
export const MAX_DANMAKU_PER_CALL = 80;

// i18n-ignore：给模型看的页面正文包装（模型可见内容）
function promptBlock(page: PageCapture): string {
  const text = normalizeText(page.text).slice(0, BATCH_TEXT_LIMIT);
  const links = (page.links || [])
    .filter(([t, h]) => /^https?:/i.test(h) && String(t || '').trim())
    .slice(0, LINK_LIMIT)
    .map(([t, h], i) => `${i + 1}. ${normalizeText(t).slice(0, 80)} | ${h}`)
    .join('\n');
  return `页面地址：${page.url}\n\n页面文字（原样）：\n<<<\n${text}\n>>>\n\n页面链接清单（文字 | 地址）：\n${links || '（无）'}`;
}

// i18n-ignore：给模型的提示词（模型可见内容），界面语言不影响它
export function feedPrompt(platformName: string, what: string, page: PageCapture): string {
  return [
    `下面是${platformName}${what}上正常可见的一段文字（往下翻页新加载的部分）。请把其中的内容条目（视频 / 笔记 / 帖子）列出来。`,
    '只依据页面文字，标题照抄原文，不要编造、不要估算、不要换算单位；页面上没有的字段留空字符串。',
    '输出 JSON：{"items":[{"title":"标题或描述开头（原文）","author":"作者昵称原文","authorId":"作者 ID / @用户名原文（页面上看得到才填）","likes":"点赞数原文","comments":"评论数原文","plays":"播放 / 观看数原文","publishedAt":"发布时间原文","url":"条目链接，只能从链接清单里原样选，没有就空"}]}',
    `最多 ${MAX_ITEMS_PER_CALL} 条，按页面顺序。只输出 JSON，不要解释。`,
    '',
    promptBlock(page),
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function danmakuPrompt(platformName: string, page: PageCapture): string {
  return [
    `下面是一位创作者在${platformName}创作中心「弹幕管理」页面上能看到的文字，弹幕都是发在「他自己作品」上的。请把弹幕列出来。`,
    '只依据页面文字，弹幕内容逐字照抄原文（不要改写、不要翻译、不要合并）；不要输出发送者的昵称、头像或用户 ID。',
    '输出 JSON：{"items":[{"text":"弹幕原文","videoTime":"弹幕在视频里的时间点原文，如 01:23","sentAt":"发送时间原文","likes":"点赞数原文","videoTitle":"所属视频标题原文，看不出就空"}]}',
    `最多 ${MAX_DANMAKU_PER_CALL} 条，按页面顺序。只输出 JSON，不要解释。`,
    '',
    promptBlock(page),
  ].join('\n');
}

function stripHash(href: string): string {
  try {
    const u = new URL(String(href || '').trim());
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
    u.hash = '';
    return u.toString();
  } catch {
    return '';
  }
}

/** 作者 ID：形如 ID 的串，且在页面原文或页面链接里出现过 */
function verifiedAuthorId(raw: unknown, normalized: string, hrefs: string[]): string {
  const v = tidyText(String(raw || '')).replace(/^(id|uid)[:：]\s*/i, '').slice(0, 80);
  if (!/^@?[\w.\-]{2,80}$/.test(v)) return '';
  const bare = v.replace(/^@/, '');
  const lower = normalized.toLowerCase();
  if (lower.includes(v.toLowerCase()) || lower.includes(bare.toLowerCase())) return v;
  const inLink = hrefs.some((h) => {
    try { return decodeURIComponent(h).toLowerCase().includes(bare.toLowerCase()); } catch { return h.toLowerCase().includes(bare.toLowerCase()); }
  });
  return inLink ? v : '';
}

export interface VerifiedItem extends Omit<CollectItem, 'keyword' | 'screen' | 'at'> {
  /** 去重键：链接或标题 */
  key: string;
}

/**
 * 模型整理出的条目 → 核对后的条目。delta = 交给模型的那段页面（原文子集），full = 整页（链接核对用）。
 */
export function verifyFeedItems(
  platform: CreatorPlatformId,
  rawItems: unknown,
  delta: PageCapture,
  full: PageCapture,
): { items: VerifiedItem[]; dropped: number } {
  // 点号千分位按整页判断（交给模型的只是其中一段，语言迹象可能不在这一段里）
  const fullForms = pageForms(full, platform);
  const forms = pageForms(delta, platform, fullForms.dot);
  const fullLinks = fullForms.links;
  const hrefs = [...(full.links || []).map(([, h]) => h)];
  const list = Array.isArray(rawItems) ? rawItems.slice(0, MAX_ITEMS_PER_CALL) : [];
  const out: VerifiedItem[] = [];
  const seen = new Set<string>();
  let dropped = 0;
  for (const r of list) {
    const row = (r && typeof r === 'object' ? r : {}) as Record<string, unknown>;
    const title = tidyText(String(row.title || '')).slice(0, 200);
    if (!title || !appearsIn(forms.compact, title)) { dropped += 1; continue; }
    const k0 = stripHash(String(row.url || ''));
    const url = k0 && fullLinks.has(k0) ? k0 : '';
    const titleKey = `t:${compactText(title).slice(0, 60)}`;
    const key = url ? `u:${url}` : titleKey;
    if (seen.has(key) || seen.has(titleKey)) continue;
    seen.add(key);
    seen.add(titleKey);
    const around = rowWindow(forms.normalized, title);
    const nums: Pick<CollectItem, 'likes' | 'comments' | 'plays'> = {};
    const raw: CollectItem['raw'] = {};
    const unverified: string[] = [];
    for (const f of ['likes', 'comments', 'plays'] as const) {
      const v = tidyText(String(row[f] ?? '')).slice(0, 30);
      if (!v) continue;
      if (numberToken(v, forms.dot) && around && numberAppearsIn(around, v, forms.dot)) {
        nums[f] = parseCount(v, forms.dot);
        raw[f] = v;
      } else {
        nums[f] = null;
        unverified.push(f);
      }
    }
    const author = tidyText(String(row.author || '')).slice(0, 80);
    const authorId = verifiedAuthorId(row.authorId, forms.normalized, hrefs);
    const publishedAt = tidyText(String(row.publishedAt || '')).slice(0, 40);
    if (row.authorId && !authorId) unverified.push('authorId');
    const kind: ItemKind = detectKind(platform, url, around);
    out.push({
      id: stableId(platform, key),
      key,
      platform,
      title,
      ...(author && appearsIn(forms.compact, author) ? { author } : {}),
      ...(authorId ? { authorId } : {}),
      ...(url ? { url } : {}),
      ...nums,
      raw,
      ...(publishedAt && appearsIn(forms.compact, publishedAt) ? { publishedAt } : {}),
      kind,
      unverified,
    });
  }
  return { items: out, dropped };
}

export type VerifiedDanmaku = Omit<DanmakuRecord, 'targetId' | 'isNew' | 'at' | 'acked'>;

/** 弹幕核对：原文对不上整条丢；时间点格式不对或原文里没有就记 null；数字核对附近原文 */
export function verifyDanmaku(platform: DanmakuPlatform, rawItems: unknown, page: PageCapture): { items: VerifiedDanmaku[]; dropped: number } {
  const forms = pageForms(page, platform);
  const list = Array.isArray(rawItems) ? rawItems.slice(0, MAX_DANMAKU_PER_CALL) : [];
  const out: VerifiedDanmaku[] = [];
  const seen = new Set<string>();
  let dropped = 0;
  for (const r of list) {
    const row = (r && typeof r === 'object' ? r : {}) as Record<string, unknown>;
    const text = tidyText(String(row.text || '')).slice(0, 300);
    if (!text || !appearsIn(forms.compact, text)) { dropped += 1; continue; }
    const vt = tidyText(String(row.videoTime || '')).slice(0, 12);
    const around = rowWindow(forms.normalized, text);
    const sec = vt && around.includes(normalizeText(vt)) ? parseVideoTime(vt) : null;
    const likesRaw = tidyText(String(row.likes ?? '')).slice(0, 20);
    const likes = likesRaw && numberToken(likesRaw, forms.dot) && around && numberAppearsIn(around, likesRaw, forms.dot) ? parseCount(likesRaw, forms.dot) : undefined;
    const videoTitle = tidyText(String(row.videoTitle || '')).slice(0, 200);
    const sentAt = tidyText(String(row.sentAt || '')).slice(0, 40);
    const vtitle = videoTitle && appearsIn(forms.compact, videoTitle) ? videoTitle : '';
    const id = stableId(platform, compactText(vtitle).slice(0, 40), String(sec ?? ''), compactText(text));
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({
      id,
      platform,
      text,
      videoSec: sec,
      ...(sec !== null ? { videoTime: vt } : {}),
      ...(sentAt && appearsIn(forms.compact, sentAt) ? { sentAt } : {}),
      ...(likes !== undefined ? { likes } : {}),
      ...(vtitle ? { videoTitle: vtitle } : {}),
    });
  }
  return { items: out, dropped };
}
