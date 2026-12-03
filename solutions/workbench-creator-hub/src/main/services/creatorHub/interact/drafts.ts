/**
 * 回复草稿的守则（纯函数，可单测）：人设预设、模板渲染、草稿检查。
 *
 * 草稿检查不是「过滤」：检查没过的草稿照样给人看，标出哪里不对；规则起草时 AI 草稿没过检查就算 AI 失败
 * （按文案模式回退模板 / 留空给你写 / 跳过）；人工确认时没过检查要人再点一次「仍然确认」。
 */
import { t as i18nT } from '@totalclaw/i18n';
import { CreatorHubError } from '../core';
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { DraftIssue, PersonaPreset } from '../../../../shared/creatorHub/interact/types';
import { normalizeText, stableId, tidyText } from '../extract';
import { charLength } from './text';

/** 每个平台单条回复的建议上限（字符）：比平台硬上限保守，评论回复本来就该短 */
export const REPLY_LIMIT: Record<CreatorPlatformId, number> = {
  douyin: 100,
  xiaohongshu: 200,
  rednote: 200,
  kuaishou: 100,
  wxchannels: 100,
  tiktok: 150,
  bilibili: 300,
  instagram: 300,
  twitter: 280,
  facebook: 500,
  youtube: 500,
};
/** 私信单条建议上限 */
export const DM_LIMIT = 500;

// i18n-ignore：以下是草稿原文的检查规则（按原文匹配，不翻译）
const PRICE = [
  /\d+(?:\.\d+)?\s*(?:元|块钱|rmb|cny|usd|美元|美金|港币|日元|円|€|£)/i,
  /[¥￥$€£]\s*\d/,
  /包邮|优惠券|领券|折扣|打\s*\d+(?:\.\d)?\s*折|\d+(?:\.\d)?\s*折(?:优惠)?|特价|秒杀|最低价|全网最低|保价|返现|满减|免费送|白送|立减|降价/,
  /保证(?:有效|见效|效果|治好|瘦)|包治|根治|100\s*%\s*(?:有效|保证)|无效退款|零风险|稳赚|包过/,
  /\b(?:\d+\s*%\s*off|discount|coupon|promo code|free shipping|lowest price|guaranteed (?:results?|refund)|money[- ]back)\b/i,
];
const CONTACT = [
  /微信|威信|薇信|v信|vx|wx号|weixin|wechat|加v|加微|➕v|\+v\b/i,
  /\bqq\b|扣扣|企鹅号/i,
  /whats\s*app|telegram|\btg\b|\bline\s*id\b|kakao|signal\b|discord/i,
  /手机号|电话号|联系电话|打电话|拨打/,
  /(?<!\d)1[3-9]\d{9}(?!\d)/,
  /\+\d[\d\s-]{7,}\d/,
  /[\w.+-]+@[\w-]+\.[a-z]{2,}/i,
  /https?:\/\/|www\.|\b[\w-]+\.(?:com|cn|net|top|xyz|io|me|cc|vip|shop)\b/i,
  /私聊我|加我|找我拿|主页(?:有)?(?:联系|微信)|看主页联系|link in (?:my )?bio/i,
];
const BAIT = [
  /求关注|求点赞|求赞|求转发|关注我|关注一下|点个关注|点关注|点个赞|点赞抽|抽奖|转发抽|评论区抽|互粉|互关|回关|互赞|一键三连|三连支持/,
  /\b(?:follow (?:me|back|for follow)|f4f|l4l|like for like|sub4sub|subscribe to my|smash (?:that|the) like|like and subscribe|tag \d+ friends|giveaway)\b/i,
];

export interface DraftCheck {
  issues: DraftIssue[];
  /** 本条用的字数上限 */
  limit: number;
  length: number;
}

/** 检查一条草稿：空、超长（平台建议上限与人设 / 规则上限取小）、承诺价格 / 效果、引导站外联系、诱导互动 */
export function checkDraft(text: string, opts: { platform: CreatorPlatformId; maxChars?: number; dm?: boolean }): DraftCheck {
  const t = tidyText(text);
  const base = opts.dm ? DM_LIMIT : REPLY_LIMIT[opts.platform] ?? 200;
  const limit = opts.maxChars && opts.maxChars > 0 ? Math.min(base, opts.maxChars) : base;
  const issues: DraftIssue[] = [];
  const length = charLength(t);
  if (!t) return { issues: ['empty'], limit, length };
  if (length > limit) issues.push('too_long');
  const n = normalizeText(t);
  if (PRICE.some((re) => re.test(n))) issues.push('price');
  if (CONTACT.some((re) => re.test(n))) issues.push('contact');
  if (BAIT.some((re) => re.test(n))) issues.push('bait');
  return { issues, limit, length };
}

export function issueLabel(i: DraftIssue): string {
  switch (i) {
    case 'empty': return i18nT('内容是空的');
    case 'too_long': return i18nT('超过这个平台单条回复的建议字数');
    case 'price': return i18nT('像是在承诺价格 / 优惠 / 效果');
    case 'contact': return i18nT('像是在引导到站外联系（微信、电话、链接等）');
    default: return i18nT('像是在诱导关注 / 点赞 / 抽奖');
  }
}

/** 模板变量：{author} 评论人 / 会话名，{work} 作品标题 */
export function renderTemplate(tpl: string, vars: { author?: string; work?: string }): string {
  return tidyText(String(tpl || '')
    .replace(/\{author\}/g, vars.author || '')
    .replace(/\{work\}/g, vars.work || ''))
    .replace(/^[，,、\s]+/, '');
}

/** 同一条评论每次挑同一个模板（不随机：可复现、可预览） */
export function pickTemplate(templates: string[], targetId: string): string {
  const list = templates.filter((x) => tidyText(x));
  if (!list.length) return '';
  const h = parseInt(stableId(targetId).slice(0, 8), 16);
  return list[h % list.length];
}

// ── 人设预设（Q12） ──────────────────────────────────

/**
 * 内置人设：名字与说明给人看（按界面语言），style 给模型看（不翻译）。
 * 写成函数：别在模块加载时把界面语言定死。
 */
export function builtinPersonas(): PersonaPreset[] {
  return [
    {
      id: 'natural', builtin: true, maxChars: 45, lang: 'auto',
      name: i18nT('自然口语互动'),
      description: i18nT('像本人随手回复：短、真诚、接住对方说的具体内容'),
      style: STYLE.natural,
    },
    {
      id: 'service', builtin: true, maxChars: 75, lang: 'auto',
      name: i18nT('亲切客服答疑'),
      description: i18nT('回答提问、咨询：先回应问题再致谢，说不清的请对方私信细节'),
      style: STYLE.service,
    },
    {
      id: 'xhs', builtin: true, maxChars: 55, lang: 'zh',
      name: i18nT('小红书种草共鸣'),
      description: i18nT('轻松分享感受、找共鸣，最多一个表情，不堆话题标签'),
      style: STYLE.xhs,
    },
    {
      id: 'bili', builtin: true, maxChars: 55, lang: 'zh',
      name: i18nT('B 站轻松玩梗'),
      description: i18nT('评论区接话、带点幽默，不冒犯、不说教'),
      style: STYLE.bili,
    },
    {
      id: 'global', builtin: true, maxChars: 120, lang: 'auto',
      name: i18nT('海外社媒自然互动'),
      description: i18nT('Instagram / X / Facebook / YouTube：跟随原文语言，口语、简短'),
      style: STYLE.global,
    },
  ];
}

// i18n-ignore：给模型的风格说明（模型可见）
const STYLE = {
  natural: '以账号本人的口吻随手回复，像日常聊天：简短、具体、真诚；接住对方提到的细节，不说万能客套话，不用营销腔。',
  service: '以账号本人身份耐心答疑：先直接回应对方的问题或感谢对方的认可；信息不确定时不要编，礼貌地请对方私信说明具体情况。语气亲切、条理清楚。',
  xhs: '小红书社区的分享口吻：从自己的真实感受或共鸣点切入，轻松自然；最多一个表情；不要堆话题标签，不要夸张的推销词。',
  bili: 'B 站评论区的接话口吻：轻松友好、可以有一点幽默或玩梗，但不冒犯任何人、不阴阳怪气、不说教。',
  global: 'Reply like a real person on international social media: short, warm, conversational. Use the same language as the comment (English if unclear). No hashtags, no links, no corporate tone.',
};

export const BUILTIN_PERSONA_IDS = ['natural', 'service', 'xhs', 'bili', 'global'] as const;

/** 平台的默认人设 */
export function defaultPersonaFor(platform: CreatorPlatformId): string {
  if (platform === 'xiaohongshu' || platform === 'rednote') return 'xhs';
  if (platform === 'bilibili') return 'bili';
  if (['instagram', 'twitter', 'facebook', 'youtube', 'tiktok'].includes(platform)) return 'global';
  return 'natural';
}

/** 自定义人设：校验并补齐（id 只能是字母数字横线下划线） */
export function normalizePersona(raw: any, now: number): PersonaPreset {
  const name = tidyText(String(raw?.name || '')).slice(0, 30);
  if (!name) throw new CreatorHubError('BAD_PERSONA', i18nT('人设名称不能为空'));
  const style = tidyText(String(raw?.style || '')).slice(0, 600);
  if (!style) throw new CreatorHubError('BAD_PERSONA', i18nT('请写一句这个人设的语气要求'));
  const idRaw = String(raw?.id || '').trim();
  const id = /^c-[a-z0-9-]{4,40}$/.test(idRaw) ? idRaw : `c-${stableId('persona', name, String(now))}`;
  const maxChars = Math.min(300, Math.max(15, Math.round(Number(raw?.maxChars) || 60)));
  const lang = raw?.lang === 'zh' || raw?.lang === 'en' ? raw.lang : 'auto';
  return { id, name, description: tidyText(String(raw?.description || '')).slice(0, 80), style, maxChars, lang, builtin: false };
}
