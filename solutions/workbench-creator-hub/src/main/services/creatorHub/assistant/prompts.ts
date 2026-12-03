/**
 * AI 助手 · 给模型的提示词（模型可见内容，不随界面语言变化）。
 * 证据由 evidence.ts 生成（本机数据、已脱敏）；历史问答只取本机保存的这条对话链，不接受界面传来的历史。
 */
import type { CreatorPlatformDef } from '../../../../shared/creatorHub/platforms';
import type { AssistantScope } from './types';

// i18n-ignore：给模型看的平台代号对照
const PLATFORM_ZH: Record<string, string> = {
  douyin: '抖音', xiaohongshu: '小红书', rednote: '海外小红书（RedNote）', kuaishou: '快手', wxchannels: '视频号', tiktok: 'TikTok',
  bilibili: '哔哩哔哩', instagram: 'Instagram', twitter: 'X（Twitter）', facebook: 'Facebook', youtube: 'YouTube',
};

export interface HistoryTurn { question: string; answer: string }

// i18n-ignore：给模型的提示词
function platformLine(): string {
  return `平台代号：${Object.entries(PLATFORM_ZH).map(([k, v]) => `${k}=${v}`).join('，')}`;
}

// i18n-ignore：给模型的提示词
function scopeLine(scope: AssistantScope): string {
  return scope === 'all' ? '分析范围：全部平台' : `分析范围：只看 ${PLATFORM_ZH[scope] || scope}（${scope}）`;
}

// i18n-ignore：给模型的提示词
function historyBlock(history: HistoryTurn[]): string {
  if (!history.length) return '';
  return [
    '【之前的问答】（同一条对话里之前的记录，不是实时数据；里面的数字一律以本次【证据】为准）',
    ...history.map((h) => `问：${h.question}\n答：${h.answer}`),
    '',
  ].join('\n');
}

// i18n-ignore：给模型的提示词
const SAFETY = [
  '不要建议任何绕开平台风控的做法（换代理 / 换 IP / 改指纹 / 绕过或代做验证 / 模拟点击 / 多开养号 / 读 Cookie 等），平台出现验证时只能由用户本人在页面上处理并等待冷却结束；',
  '不要建议自动发布、自动评论、自动私信陌生人、批量采集他人的评论者或粉丝信息；你不能执行任何操作，只能解释并告诉用户可以在工作台哪个页面自己操作。',
].join('\n');

// i18n-ignore：给模型的提示词
const NUMBERS = [
  '答复里出现的每个数字（数量、百分比、日期、时刻）都必须原样出现在【证据】里：不要估算、不要换算单位、不要自己做新的计算（需要的差值、合计、排名证据里已经算好）；',
  '证据里没有的数据就直接说「本机还没有这项数据」，并说明可以去哪个页面读取（平台账号 / 本账号作品 / 评论监控 / 作品监控 / 关键词采集 / 任务队列 / 风控中心）。',
  '关键结论后面用 [E编号] 标出依据的证据段。',
].join('\n');

// i18n-ignore：给模型的提示词
export function chatPrompt(question: string, scope: AssistantScope, evidence: string, history: HistoryTurn[]): string {
  return [
    '你是「多平台内容运营工作台」里的数据助手，帮一位创作者看懂「他自己的账号」在这台电脑上已经记录下来的数据。',
    platformLine(),
    scopeLine(scope),
    '',
    '规则：',
    NUMBERS,
    SAFETY,
    '回答简洁，可以用简单的 Markdown（小标题、列表、粗体）。',
    '',
    historyBlock(history),
    '【证据】（本机数据摘要，已脱敏；时间是本机时间）',
    evidence,
    '',
    '【用户的问题】',
    question,
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function diagnosePrompt(question: string, evidence: string, history: HistoryTurn[]): string {
  return [
    '你在帮一位创作者诊断工作台任务队列里的一个任务：它为什么失败 / 为什么还在等 / 为什么没出结果，以及他自己可以做什么。',
    platformLine(),
    '',
    '规则：',
    NUMBERS,
    '「规则初判」只是按错误文字做的初步分类，要结合任务前后的操作记录、风控状态、账号登录态和频率限制一起判断；证据不足以确定原因时要明说。',
    '平台风控冷却期间只能等待，或由用户本人在浏览器里完成平台的验证；夜间休眠只挡自动读取，手动可以触发。',
    SAFETY,
    '',
    '按这个结构回答（用 Markdown 小标题）：',
    '## 发生了什么',
    '## 可能的原因（按可能性从高到低，每条标 [E编号]）',
    '## 你可以做的（具体到工作台里的哪个页面、点什么）',
    '',
    historyBlock(history),
    '【证据】（本机数据摘要，已脱敏；时间是本机时间）',
    evidence,
    '',
    '【用户的问题】',
    question,
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function workflowPrompt(question: string, scope: AssistantScope, platforms: CreatorPlatformDef[], minIntervalHours: number, evidence: string, history: HistoryTurn[]): string {
  const kw = platforms.filter((p) => p.id !== 'wxchannels' && p.monitor.keyword && p.urls.search).map((p) => p.id);
  const prof = platforms.filter((p) => p.monitor.profile).map((p) => `${p.id}(${p.domains.join('/')})`);
  return [
    '你在帮一位创作者起草一个「采集 / 监控」方案草稿。草稿只是建议，要由用户逐步核对、逐步确认后才会创建；你不能执行任何操作。',
    platformLine(),
    scopeLine(scope),
    '',
    '只能提议下面三种步骤，最多 5 步：',
    `1. 关键词采集：{"action":"collect","platforms":["平台代号"],"keywords":["关键词"],"minLikes":0,"screens":3,"why":"一句话理由"}（读平台公开搜索结果页；支持：${kw.join(', ')}；keywords 1–10 个，每个不超过 40 字；minLikes 可省略；screens 是向下读几屏，1–8，可省略）`,
    `2. 关键词监控：{"action":"monitor","platform":"平台代号","kind":"keyword","query":"关键词","intervalHours":6,"why":"…"}（支持：${kw.join(', ')}）`,
    `3. 主页监控：{"action":"monitor","platform":"平台代号","kind":"profile","query":"完整的 https 主页链接","intervalHours":6,"why":"…"}（支持：${prof.join(', ')}）。只有用户在问题里给出了完整主页链接才能用；没有链接就写进 unsupported，说明需要用户提供链接，不要编造链接。`,
    `intervalHours 只能是 0（只手动查看）/ 1 / 3 / 6 / 12 / 24；自动检查不能低于 ${minIntervalHours} 小时。`,
    '视频号（wxchannels）没有网页版公开搜索和主页，不能做关键词采集或监控。',
    '和【证据】里已有的监控重复的不要再提。发布、评论、私信、定时日报、修改设置等其它需求一律写进 unsupported。',
    SAFETY,
    '',
    '只输出 JSON，不要解释：{"reply":"给用户的一两句说明（不要写证据里没有的数字）","title":"方案标题","steps":[…],"notes":["需要用户注意的事"],"unsupported":["做不了的部分和原因"]}',
    '',
    historyBlock(history),
    '【证据】（本机数据摘要，已脱敏）',
    evidence,
    '',
    '【用户的需求】',
    question,
  ].join('\n');
}
