/**
 * 多平台内容运营工作台 · 发布：从你本人页面上读频道列表、起草首条评论（模型提示词 + 回原文核对）。
 *
 *   - YouTube 品牌频道（R24）：读你本人 YouTube 账号的「切换频道」页（youtube.com/channel_switcher）上可见的频道名，
 *     先按页面结构直接认（频道名下一行是 @账号），认不出再交给模型整理；模型给的频道名必须在页面原文里出现才收。
 *   - 首条评论（P27 / P34 / P42 / P53）：模型只根据你写的标题和正文起草；不许编数字和链接，
 *     草稿里出现的链接必须是你正文里本来就有的，否则删掉。最后由你在平台上贴出。
 */
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { PageCapture } from '../../../../shared/creatorHub/types';
import { appearsIn, compactText, normalizeText } from '../extract';
import { charCount, splitUrls, truncateChars, xTruncate, xWeight } from './rules';
import type { YtChannel } from './store';

const HANDLE = /^@[\p{L}\p{N}._·-]{2,40}$/u;

/** 频道切换页：频道名的下一行是 @账号 —— 直接按页面结构认出来 */
export function parseChannelSwitcher(page: Pick<PageCapture, 'text'>): YtChannel[] {
  const lines = String(page.text || '').split(/\r?\n+/).map((l) => l.trim()).filter(Boolean);
  const out: YtChannel[] = [];
  for (let i = 1; i < lines.length; i += 1) {
    if (!HANDLE.test(lines[i])) continue;
    const name = lines[i - 1];
    if (!name || HANDLE.test(name) || name.length > 100) continue;
    if (!out.some((c) => c.handle === lines[i])) out.push({ name, handle: lines[i] });
    if (out.length >= 50) break;
  }
  return out;
}

// i18n-ignore：给模型的提示词
export function channelsPrompt(page: PageCapture): string {
  return [
    '下面是用户本人 YouTube 账号的「切换频道」页面上可见的文字。',
    '请列出页面上显示的、这个账号可以切换到的频道（含品牌频道）。只抄页面上原样出现的频道名与 @账号，不要补充、不要猜。',
    '只输出 JSON：{"channels":[{"name":"频道名","handle":"@账号或空"}]}',
    '',
    `页面地址：${page.url}`,
    '页面文字（原样）：',
    '<<<',
    normalizeText(page.text).slice(0, 8000),
    '>>>',
  ].join('\n');
}

/** 模型整理出的频道：名称必须在页面原文里出现，@账号不在原文里就去掉 */
export function verifyChannels(raw: any, page: PageCapture): YtChannel[] {
  const compact = compactText(page.text);
  const norm = normalizeText(page.text);
  const out: YtChannel[] = [];
  for (const it of Array.isArray(raw?.channels) ? raw.channels : []) {
    const name = String(it?.name || '').trim().slice(0, 100);
    if (!name || !appearsIn(compact, name) || out.some((c) => c.name === name)) continue;
    const handle = String(it?.handle || '').trim();
    out.push(HANDLE.test(handle) && norm.includes(handle) ? { name, handle } : { name });
    if (out.length >= 50) break;
  }
  return out;
}

// i18n-ignore：给模型的提示词
export function firstCommentPrompt(platformName: string, title: string, body: string): string {
  return [
    `请为一条刚在 ${platformName} 发出的作品起草「作者自己的第一条评论」（置顶补充 / 引导互动）。`,
    '要求：',
    '- 只根据下面作者自己写的标题和正文；不要编造数字、价格、日期、链接、联系方式或任何正文里没有的事实；',
    '- 语言与正文一致；一两句话，自然、不像广告；不加话题标签；',
    '- 只输出评论正文本身，不要解释。',
    '',
    `标题：${title || '（无）'}`,
    `正文：${body || '（无）'}`,
  ].join('\n');
}

/** 首评草稿收尾：去掉正文里没有的链接、限长（X 按加权字数保链截断） */
export function tidyFirstComment(raw: string, source: string, platform: CreatorPlatformId): string {
  const allowed = new Set(splitUrls(source).filter((p) => p.url).map((p) => p.text));
  let text = splitUrls(String(raw || '').replace(/^["“”']+|["“”']+$/g, '').trim())
    .map((p) => (p.url && !allowed.has(p.text) ? '' : p.text))
    .join('')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
  if (platform === 'twitter') {
    if (xWeight(text) > 280) text = xTruncate(text, 280);
  } else if (charCount(text) > 500) {
    text = truncateChars(text, 500);
  }
  return text;
}
