/**
 * 会议智能管理 · 企微「智能机器人」对话桥（2.2.0）：员工在企微里直接回复机器人 —— 「收到」接任务、「进度 60%，周五交」交进展、
 * 「这个任务啥背景」问任务。连接用 wecomAiBot.ts（出站长连接，不需要公网地址 / 可信 IP）。
 *
 * 约定（service.ts 只依赖这里导出的接口）：
 *   - 桥自己不读写数据：一律经 deps.dispatch(人员 id, 动作, 参数) 以发消息那个人的身份执行（service 里按 origin='mobile' 跑，
 *     手机页不能做的这里也不能做，权限与点按钮完全一致）。
 *   - 改状态的事先回一条「将要做什么」的确认，对方回「确认」才执行；回别的就作废（作废后这句话照常处理）。
 *   - 认不出的人（企微账号对不上在职人员）只回一句说明（同一个人一小时一次），不执行任何动作。
 *   - 群里不办任务（任务信息不在群里公开），只提示私聊机器人。
 *
 * 能听懂的话（规则先行、确定性匹配；模型只经 assist.progress.draft 整理进展，从不直接改数据）：
 *   「我的任务」「任务」「待办」            → 列出我（执行人）没办完的任务，带编号；编号 30 分钟内有效
 *   「收到」「接收」「接收 2」               → 只有一项待接收或给了编号 → 先说要做什么，回「确认」才 task.accept
 *   带进展意思的话（%、进度、完成、做了、搞定、还差…），可带编号「2 做完了」「第二个进度 60%」
 *                                           → 选定任务 → assist.progress.draft → 给草稿看 → 回「确认」才 task.progress / task.complete
 *   「背景」「怎么做」「要求」[+编号]         → task.get → 标题、截止、交付标准、执行建议（2.15.0 前是 AI分析建议）
 *   只回一个编号                             → 接着上一句「是哪一项」；没有上一句就看这项的详情
 *   「帮助」或认不出的话                     → 简短说明
 * 待确认的操作 10 分钟过期；只有「确认」「是」「好」（去掉首尾空白和句末标点后完全一致）算确认。
 * 每人每分钟最多处理 20 条（防止两边机器人互相回、刷屏）。
 */
import { t as i18nT } from '@totalclaw/i18n';
import type { MmLlm } from './llm';
import type { MmAssistProgressDraft, MmTaskView, MmWecomBotState } from '../../../shared/meetingMgmt/types';
import { AIBOT_MARKDOWN_MAX_BYTES, WecomAiBot, type AiBotInbound, type AiBotState, type WsLike } from './wecomAiBot';
import { escapeMarkdown } from './wecomWebhook';
import { taskStatusLabel } from './rules';
import { userFacingError } from '../../utils/userFacingError';

export interface WecomBotBridgeDeps {
  botId: string;
  secret: string;
  /** 企微 userid → 在职人员 id；认不出返回 null */
  personByWecomUserId(userid: string): string | null;
  /** 在组织里（企业微信由企业管理统一配置）：会议里填不了企微账号，认不出的人要找企业管理员 */
  orgManaged?(): boolean;
  /** 以某人的身份执行动作（service 里 origin='mobile'） */
  dispatch(personId: string, action: string, payload: unknown): Promise<unknown>;
  /** 目前不直接用（进展整理走 assist.progress.draft）；留着给以后规则认不出时的意图分类 */
  llm: MmLlm;
  onStatus(status: MmWecomBotState['status'], error?: string): void;
  log?: (msg: string, meta?: unknown) => void;
  /** 单测注入假连接 */
  wsFactory?: (url: string) => WsLike;
  /** 单测注入时间 */
  now?: () => number;
}

/** 编号列表的有效期（列表变了编号就对不上） */
export const BOT_LIST_TTL_MS = 30 * 60_000;
/** 待确认操作的有效期 */
export const BOT_PENDING_TTL_MS = 10 * 60_000;
/** 「是哪一项？」之后等编号的时间 */
const PICK_TTL_MS = 10 * 60_000;
/** 认不出的人：同一个人多久提示一次 */
export const BOT_UNKNOWN_NOTE_MS = 60 * 60_000;
/** 群里的私聊提示：同一个群里同一个人多久提示一次 */
const GROUP_HINT_MS = 10 * 60_000;
/** 每人每分钟最多处理几条 */
export const BOT_MAX_PER_MINUTE = 20;
/** 列表最多列几项 */
const LIST_MAX = 20;
const HINTS_MAX = 5;

type PickKind = 'accept' | 'progress' | 'background';

interface PendingAccept { kind: 'accept'; taskId: string; title: string; stamp: string; at: number }
interface PendingProgress {
  kind: 'progress';
  taskId: string;
  /** 出草稿时任务的样子（taskStamp）：确认时变了就不执行 */
  stamp: string;
  title: string;
  /** true → task.complete；false → task.progress */
  complete: boolean;
  percent: number;
  note: string;
  /** 要审批时审批人的名字（顿号连起来）；不用审批是空串 */
  reviewers: string;
  /** 标记完成的成果链接（2.16.0，从这句话里取；完成必须有） */
  link: string;
  at: number;
}
type Pending = PendingAccept | PendingProgress;

interface Session {
  list?: { ids: string[]; at: number };
  pending?: Pending;
  /** 上一句问了「是哪一项」：下一句回编号就接着办 */
  pick?: { kind: PickKind; text: string; at: number };
  /** 待确认的操作过期了（下一句告诉对方没执行） */
  expired?: boolean;
}

interface TaskDetail {
  task?: MmTaskView;
  names?: Record<string, { name?: string }>;
  review?: { needed?: boolean; reviewerIds?: string[]; acceptorIds?: string[] };
  can?: Record<string, boolean>;
}

// i18n-ignore：员工在企微里打的字，逐字匹配（不是界面文案，翻译了就认不出了）。中文数字：一…九、十、两
const CN_NUM = '一二三四五六七八九十两';
// i18n-ignore：同上，编号的写法（「2」「第二个」「十二」）
const IDX = '([0-9]{1,2}|[一二三四五六七八九十两]{1,3})';
// i18n-ignore：同上，命令词与「像是在说进展」的词
const RE = {
  confirm: /^(确认|是|好)$/,
  help: /^(帮助|help|\?|？|怎么用|用法|菜单|功能|你好|您好|hi|hello|在吗)$/i,
  list: /^(?:查看|看看|看下)?(?:我的)?(?:任务|待办|任务列表|待办列表|列表|待办任务)$/,
  accept: new RegExp(`^(?:收到|接收|接收任务|接任务|接)(?:了|啦)?\\s*(?:第\\s*)?${IDX}?\\s*(?:个|项|条|号)?$`),
  background: new RegExp(`^(?:看看?|查看|问问?)?(?:这个|这项|该)?(?:任务)?(?:的|啥|什么)?(?:背景|怎么做|要求|交付标准|标准|详情)(?:是什么|是啥|呢|吗)?\\s*(?:第\\s*)?${IDX}?\\s*(?:个|项|条|号)?$`),
  backgroundNumFirst: new RegExp(`^(?:第\\s*)?${IDX}\\s*(?:个|项|条|号)?\\s*(?:的)?(?:背景|怎么做|要求|交付标准|标准|详情)$`),
  number: new RegExp(`^(?:第\\s*)?${IDX}\\s*(?:个|项|条|号)?$`),
  /** 话里指定了第几项：「第二个…」「任务 2 …」「#2 …」 */
  indexAnywhere: new RegExp(`第\\s*${IDX}\\s*(?:个|项|条|号)(?:任务)?|(?:任务|编号|#)\\s*([0-9]{1,2})(?![0-9%.])`),
  /** 开头的编号：「2 做完了」「2、样品到了」「2. 进度 60%」（「3天后交」「60%」「2.5 天」「10 个样品到了」不算） */
  indexLeading: /^([0-9]{1,2})(?:\s*[.、:：)）,，](?![0-9])\s*|\s+(?![个件天套台张份次人万千百%]))(?=\S)/,
  /** 像是在说进展 */
  progressCue: /%|百分之|进度|进展|完成|做完|做好|写完|写好|弄完|弄好|搞定|搞完|做了|还差|已经|差不多|一半|开始|在做|推进|交了|提交了|收尾|到货|到了|好了|结束了|完工|卡住|延期|ok了|done/i,
  /** 句末标点（确认词比对前去掉） */
  tailPunct: /[\s。．.!！~～]+$/,
};

/** 全角数字 / 百分号 / 空格 → 半角，连续空白合成一个 */
export function normalizeBotText(raw: string): string {
  return String(raw ?? '')
    .replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xff10 + 48))
    .replace(/％/g, '%')
    .replace(/[　\s]+/g, ' ')
    .trim();
}

/** 「2」「十二」「两」→ 数字；认不出 → null */
export function parseBotIndex(raw: string | undefined): number | null {
  const s = String(raw ?? '').trim();
  if (!s) return null;
  if (/^[0-9]+$/.test(s)) return Number(s) || null;
  // 一…九 → 1…9，十 → 10，两 → 2；认不出 → -1
  const v = Array.from(s).map((ch) => { const i = CN_NUM.indexOf(ch); return i < 0 ? -1 : i === 10 ? 2 : i + 1; });
  if (v.some((x) => x < 0)) return null;
  const unit = (x: number | undefined): boolean => x !== undefined && x >= 1 && x <= 9;
  if (v.length === 1) return v[0]!;
  if (v.length === 2 && v[0] === 10 && unit(v[1])) return 10 + v[1]!;
  if (v.length === 2 && v[1] === 10 && unit(v[0])) return v[0]! * 10;
  if (v.length === 3 && v[1] === 10 && unit(v[0]) && unit(v[2])) return v[0]! * 10 + v[2]!;
  return null;
}

/** 话里带的编号与去掉编号后的话 */
function splitIndex(text: string): { index: number | null; rest: string } {
  const lead = RE.indexLeading.exec(text);
  if (lead) return { index: parseBotIndex(lead[1]), rest: text.slice(lead[0].length).trim() };
  const hit = RE.indexAnywhere.exec(text);
  if (hit) {
    const rest = (text.slice(0, hit.index) + text.slice(hit.index + hit[0].length)).replace(/^[\s,，、:：]+|[\s,，、]+$/g, '').trim();
    return { index: parseBotIndex(hit[1] || hit[2]), rest };
  }
  return { index: null, rest: text };
}

const utf8Bytes = (s: string): number => Buffer.byteLength(s, 'utf8');
/** 按 UTF-8 字节截断（企微 markdown 上限），截了加省略号 */
function clipBytes(s: string, max: number): string {
  if (utf8Bytes(s) <= max) return s;
  let out = '';
  for (const c of Array.from(s)) { if (utf8Bytes(out + c) + 3 > max) break; out += c; }
  return `${out}…`;
}
/** 任务标题这类单行文字：去换行、限长 */
/** 一行（别人写的标题、AI 写的提示）：格式字符换成全角同形字（不让它变成链接、@某人、标题） */
function oneLine(s: unknown, max = 60): string {
  const t = escapeMarkdown(String(s ?? '').replace(/\s+/g, ' ').trim());
  return t.length > max ? `${t.slice(0, max)}…` : t;
}
/** 多行（交付标准、执行建议）：保留换行和加粗 / 列表，只把能变成链接、@某人的 [ ] < > 换成全角 */
const BLOCK_LOOKALIKE: Record<string, string> = { '[': '［', ']': '］', '<': '＜', '>': '＞' }; // i18n-ignore：转义用的字符
function safeBlock(s: unknown): string {
  return String(s ?? '').replace(/[[\]<>]/g, (c) => BLOCK_LOOKALIKE[c]!);
}
/** 任务在出草稿时的样子：确认时对不上（别处交了进展、状态变了）就不执行 */
function taskStamp(t: Pick<MmTaskView, 'status' | 'percent' | 'pendingProgress' | 'progressLog' | 'objection'>): string {
  return [t.status, Number(t.percent) || 0, t.pendingProgress?.at ?? '', Array.isArray(t.progressLog) ? t.progressLog.length : '', t.objection?.stage ?? ''].join('|');
}
const isOpen = (t: MmTaskView): boolean => t.status !== 'done' && t.status !== 'cancelled';
const hasObjection = (t: MmTaskView): boolean => !!t.objection && t.objection.stage !== 'resolved';
const canProgress = (t: MmTaskView): boolean => (t.status === 'not_started' || t.status === 'in_progress') && !hasObjection(t);

/** 带着现成回复文本的「办不了」：直接回给对方（不是程序错误） */
class BotReply extends Error {}

export class WecomBotBridge {
  private bot: WecomAiBot | null = null;
  private stopped = false;
  private readonly sessions = new Map<string, Session>();
  private readonly unknownAt = new Map<string, number>();
  /** 处理过的消息 id（企微重投同一条时不再处理，免得一条「确认」被执行两次） */
  private readonly seenMsg = new Map<string, number>();
  private readonly groupHintAt = new Map<string, number>();
  private readonly recent = new Map<string, number[]>();
  private readonly queues = new Map<string, Promise<void>>();

  constructor(private readonly deps: WecomBotBridgeDeps) {}

  private now(): number { return this.deps.now ? this.deps.now() : Date.now(); }

  private log(msg: string, meta?: unknown): void {
    try { this.deps.log?.(msg, meta); } catch { /* 日志失败不影响 */ }
  }

  private status(s: MmWecomBotState['status'], error?: string): void {
    try { this.deps.onStatus(s, error); } catch (e) { this.log('wecom bot onStatus failed', { error: (e as Error)?.message }); }
  }

  // ─── 生命周期 ───────────────────────────────────────────────────────

  start(): void {
    if (this.bot) return;
    this.stopped = false;
    const botId = String(this.deps.botId || '').trim();
    const secret = String(this.deps.secret || '');
    if (!botId || !secret) { this.status('off'); return; }
    const bot = new WecomAiBot({
      botId,
      secret,
      ...(this.deps.wsFactory ? { createSocket: this.deps.wsFactory } : {}),
      ...(this.deps.now ? { now: this.deps.now } : {}),
      logger: { info: (m, meta) => this.log(m, meta), warn: (m, meta) => this.log(m, meta) },
      onInbound: (m) => { void this.handleInbound(m); },
      onState: (s, err) => { if (this.bot === bot) this.onBotState(s, err); },
    });
    this.bot = bot;
    bot.start();
  }

  async stop(): Promise<void> {
    this.stopped = true;
    const bot = this.bot;
    this.bot = null;
    if (bot) { try { bot.stop(); } catch { /* */ } }
    this.status('off');
    this.sessions.clear();
    this.unknownAt.clear();
    this.groupHintAt.clear();
    this.recent.clear();
  }

  private onBotState(s: AiBotState, err?: string): void {
    switch (s) {
      case 'online': this.status('online'); return;
      case 'connecting': this.status('connecting'); return;
      // 断了在重连：仍算「连接中」，带上原因（如「机器人鉴权失败…」「连接断开，正在重连」）
      case 'offline': this.status('connecting', err); return;
      case 'auth_failed':
      case 'kicked': this.status('error', err || i18nT('企微智能机器人连不上，请检查 Bot ID 和 Secret')); return;
      default: this.status('off');
    }
  }

  // ─── 收消息 ─────────────────────────────────────────────────────────

  /** 收到一条：同一个人的消息排队按顺序处理（待确认状态不会被并发的两句打乱），处理完回复 */
  handleInbound(m: AiBotInbound): Promise<void> {
    if (this.stopped || !m?.userId) return Promise.resolve();
    const key = m.userId;
    const prev = this.queues.get(key) ?? Promise.resolve();
    const run = prev.then(() => this.process(m)).catch((e) => { this.log('wecom bot handle failed', { error: (e as Error)?.message }); });
    this.queues.set(key, run);
    void run.finally(() => { if (this.queues.get(key) === run) this.queues.delete(key); });
    return run;
  }

  /** 每人每分钟最多处理 BOT_MAX_PER_MINUTE 条；超了丢掉（不处理也不回，防止两边机器人互相回） */
  private allow(userId: string): boolean {
    const t = this.now();
    const list = (this.recent.get(userId) || []).filter((x) => t - x < 60_000);
    if (list.length >= BOT_MAX_PER_MINUTE) { this.recent.set(userId, list); return false; }
    list.push(t);
    this.recent.set(userId, list);
    return true;
  }

  private async process(m: AiBotInbound): Promise<void> {
    if (this.stopped) return;
    if (!this.allow(m.userId)) { this.log('wecom bot rate limited', { userId: m.userId }); return; }
    const reply = await this.respond(m);
    const bot = this.bot;
    if (!reply || this.stopped || !bot) return;
    const text = clipBytes(reply, AIBOT_MARKDOWN_MAX_BYTES);
    const r = await bot.reply(m.reqId, text);
    if (r.ok) return;
    this.log('wecom bot reply failed', { error: r.error, errcode: r.errcode });
    // 企微明确拒了这次回复（如 req_id 过期）：改成主动发一条；超时（-2）可能已经发出去了，不重发免得重复
    if ((r.errcode ?? 0) > 0) {
      const s = await bot.send(m.chatId, m.chatType, text);
      if (!s.ok) this.log('wecom bot send failed', { error: s.error, errcode: s.errcode });
    }
  }

  /** 算出给这条消息的回复（markdown）；null = 不回。不发送（单测直接调） */
  async respond(m: AiBotInbound): Promise<string | null> {
    if (m.kind !== 'message' || !m.userId) return null;
    const now = this.now();
    if (m.msgId) {
      if (this.seenMsg.has(m.msgId)) return null;
      if (this.seenMsg.size > 1000) for (const [k, at] of this.seenMsg) if (now - at > BOT_PENDING_TTL_MS * 3) this.seenMsg.delete(k);
      this.seenMsg.set(m.msgId, now);
    }
    if (m.chatType === 'group') {
      const k = `${m.chatId}\n${m.userId}`;
      if (now - (this.groupHintAt.get(k) ?? -Infinity) < GROUP_HINT_MS) return null;
      this.groupHintAt.set(k, now);
      return i18nT('任务信息不在群里公开。要接任务、交进展、问任务，请单独给我发消息（在企业微信里点开我，发私信）。');
    }
    let personId: string | null = null;
    try { personId = this.deps.personByWecomUserId(m.userId) || null; } catch (e) { this.log('wecom bot person lookup failed', { error: (e as Error)?.message }); }
    if (!personId) {
      if (now - (this.unknownAt.get(m.userId) ?? -Infinity) < BOT_UNKNOWN_NOTE_MS) return null;
      this.unknownAt.set(m.userId, now);
      let org = false;
      try { org = !!this.deps.orgManaged?.(); } catch { /* 判断不了按不在组织里说 */ }
      return org
        ? i18nT('你的企业微信账号还没和会议管理系统里的人对上，暂时不能在这里办事。请联系企业管理员在「企业管理 → 工作台权限」给你授权会议时选出你在企业微信里是谁。')
        : i18nT('你的企业微信账号还没和会议管理系统里的人对上，暂时不能在这里办事。请联系管理员在「通讯录」里给你填上企业微信账号。');
    }
    const text = normalizeBotText(m.text);
    if (!text) return `${i18nT('暂时只能看懂文字消息。')}\n\n${this.helpText()}`;
    try {
      return await this.handleText(m.userId, personId, text);
    } catch (e) {
      if (e instanceof BotReply) return e.message;
      this.log('wecom bot action failed', { error: (e as Error)?.message });
      return userFacingError(e, i18nT('没办成，请稍后再试，或到手机页里操作'));
    }
  }

  // ─── 会话状态 ───────────────────────────────────────────────────────

  private session(userId: string): Session {
    let s = this.sessions.get(userId);
    if (!s) {
      if (this.sessions.size > 500) this.prune();
      s = {};
      this.sessions.set(userId, s);
    }
    const t = this.now();
    if (s.pending && t - s.pending.at > BOT_PENDING_TTL_MS) { s.pending = undefined; s.expired = true; }
    if (s.list && t - s.list.at > BOT_LIST_TTL_MS) s.list = undefined;
    if (s.pick && t - s.pick.at > PICK_TTL_MS) s.pick = undefined;
    return s;
  }

  private prune(): void {
    const t = this.now();
    for (const [k, s] of this.sessions) {
      const live = (s.pending && t - s.pending.at <= BOT_PENDING_TTL_MS) || (s.list && t - s.list.at <= BOT_LIST_TTL_MS) || (s.pick && t - s.pick.at <= PICK_TTL_MS);
      if (!live) this.sessions.delete(k);
    }
  }

  // ─── 分派 ───────────────────────────────────────────────────────────

  private async handleText(userId: string, personId: string, text: string): Promise<string> {
    const s = this.session(userId);
    const bare = text.replace(RE.tailPunct, '');
    const expired = !!s.expired;
    s.expired = false;
    if (RE.confirm.test(bare)) {
      const p = s.pending;
      s.pending = undefined;
      s.pick = undefined;
      if (!p) {
        return expired
          ? i18nT('上一条待确认的操作已经超过 10 分钟，没有执行。请重新说一遍。')
          : i18nT('现在没有等你确认的操作。回复「帮助」看我能做什么。');
      }
      return this.execute(personId, p);
    }
    let prefix = '';
    if (s.pending) { s.pending = undefined; prefix = `${i18nT('（上一条待确认的操作已作废，没有执行）')}\n\n`; }
    else if (expired) prefix = `${i18nT('（上一条待确认的操作已超过 10 分钟，没有执行）')}\n\n`;
    return prefix + await this.route(personId, s, text, bare);
  }

  private async route(personId: string, s: Session, text: string, bare: string): Promise<string> {
    const pick = s.pick;
    s.pick = undefined;
    if (RE.help.test(bare)) return this.helpText();
    if (RE.list.test(bare)) return this.listReply(personId, s);
    let m = RE.accept.exec(bare);
    if (m) return this.acceptFlow(personId, s, parseBotIndex(m[1]));
    m = RE.background.exec(bare) || RE.backgroundNumFirst.exec(bare);
    if (m) return this.backgroundFlow(personId, s, parseBotIndex(m[1]));
    m = RE.number.exec(bare);
    if (m) {
      const idx = parseBotIndex(m[1]);
      if (pick?.kind === 'accept') return this.acceptFlow(personId, s, idx);
      if (pick?.kind === 'progress') return this.progressFlow(personId, s, pick.text, idx);
      // 「是哪一项」之后的编号，或者没头没尾的一个编号：看这项的详情
      return this.backgroundFlow(personId, s, idx);
    }
    const { index, rest } = splitIndex(text);
    if (RE.progressCue.test(rest) || (pick?.kind === 'progress' && index !== null)) {
      const say = rest && RE.progressCue.test(rest) ? rest : pick?.kind === 'progress' ? pick.text : rest;
      return this.progressFlow(personId, s, say, index);
    }
    return this.helpText(true);
  }

  private helpText(unrecognized = false): string {
    return [
      unrecognized ? i18nT('没看懂这句话。我能帮你在企业微信里直接处理会议任务：') : i18nT('我能帮你在企业微信里直接处理会议任务：'),
      i18nT('- 「我的任务」：看你手上没办完的任务（带编号）'),
      i18nT('- 「收到」或「接收 2」：接收任务'),
      i18nT('- 直接说进展，例如「进度 60%，样品已到」「2 做完了」：AI 帮你整理成进展'),
      i18nT('- 「背景 2」：看任务的截止日期、交付标准和要求'),
      i18nT('改状态的操作都会先给你看一眼，回复「确认」才执行。'),
    ].join('\n');
  }

  // ─── 动作 ───────────────────────────────────────────────────────────

  private async call<T>(personId: string, action: string, payload: unknown): Promise<T> {
    return (await this.deps.dispatch(personId, action, payload)) as T;
  }

  /** 我（执行人）没办完的任务，按截止日排好（service 排的） */
  private async openTasks(personId: string): Promise<MmTaskView[]> {
    const r = await this.call<unknown>(personId, 'task.list', { view: 'received', status: 'active' });
    return (Array.isArray(r) ? (r as MmTaskView[]) : []).filter((t) => t && t.id && isOpen(t));
  }

  private taskLine(t: MmTaskView): string {
    const parts = [
      i18nT('截止 {p0}', { p0: t.due || '-' }),
      t.status === 'in_progress' || t.status === 'not_started' ? `${taskStatusLabel(t.status)} ${Number(t.percent) || 0}%` : taskStatusLabel(t.status),
    ];
    if (t.overdue && t.overdueDays) parts.push(i18nT('逾期 {n} 天', { n: t.overdueDays }));
    if (hasObjection(t)) parts.push(i18nT('异议处理中'));
    if (t.pendingReview && t.status !== 'accepting') parts.push(i18nT('进展待审批'));
    return `「${oneLine(t.title)}」 · ${parts.join(' · ')}`;
  }

  /** 列出来并记住编号 */
  private renderList(s: Session, tasks: MmTaskView[]): string {
    const shown = tasks.slice(0, LIST_MAX);
    s.list = { ids: shown.map((t) => t.id), at: this.now() };
    const lines = shown.map((t, i) => `${i + 1}. ${this.taskLine(t)}`);
    if (tasks.length > shown.length) lines.push(i18nT('…还有 {n} 项，在手机页「任务」里看全部', { n: tasks.length - shown.length }));
    return lines.join('\n');
  }

  private async listReply(personId: string, s: Session): Promise<string> {
    const tasks = await this.openTasks(personId);
    if (!tasks.length) { s.list = undefined; return i18nT('你手上现在没有没办完的任务。'); }
    return [
      i18nT('你手上没办完的任务（{n} 项）：', { n: tasks.length }),
      this.renderList(s, tasks),
      '',
      i18nT('回复「收到 编号」接收任务，「背景 编号」看要求，直接说进展（如「2 进度 60%，样品已到」）交进展。'),
    ].join('\n');
  }

  /** 按编号取任务：编号对的是最近一次给他看的列表 */
  private byIndex(s: Session, index: number, tasks: MmTaskView[]): MmTaskView {
    if (!s.list) throw new BotReply(i18nT('编号对不上（还没看过列表，或列表已超过 30 分钟）。请先回复「我的任务」看最新编号。'));
    const id = s.list.ids[index - 1];
    if (!id) throw new BotReply(i18nT('没有第 {n} 项。请回复「我的任务」看最新编号。', { n: index }));
    const t = tasks.find((x) => x.id === id);
    if (!t) throw new BotReply(i18nT('第 {n} 项已经不在你没办完的任务里了。请回复「我的任务」看最新列表。', { n: index }));
    return t;
  }

  /** 没给编号又不止一项：列出来问是哪一项 */
  private askWhich(s: Session, kind: PickKind, text: string, tasks: MmTaskView[], question: string): string {
    const list = this.renderList(s, tasks);
    s.pick = { kind, text, at: this.now() };
    return `${question}\n${list}\n\n${i18nT('回复编号就行，例如「1」。')}`;
  }

  private async acceptFlow(personId: string, s: Session, index: number | null): Promise<string> {
    const tasks = await this.openTasks(personId);
    let t: MmTaskView;
    if (index !== null) {
      t = this.byIndex(s, index, tasks);
    } else {
      const cands = tasks.filter((x) => x.status === 'to_accept' && !hasObjection(x));
      if (!cands.length) return i18nT('你现在没有等接收的任务。回复「我的任务」看全部。');
      if (cands.length > 1) return this.askWhich(s, 'accept', '', cands, i18nT('有 {n} 项任务等你接收，接收哪一项？', { n: cands.length }));
      t = cands[0]!;
    }
    if (t.status !== 'to_accept') return i18nT('「{p0}」现在是「{p1}」，不用再接收。', { p0: oneLine(t.title), p1: taskStatusLabel(t.status) });
    if (hasObjection(t)) return i18nT('「{p0}」正在处理异议，现在不能接收。', { p0: oneLine(t.title) });
    // 确认时按 task.get 比对：这里也按 task.get 记（列表里的任务不带进展记录）
    const fresh = (await this.call<TaskDetail>(personId, 'task.get', { id: t.id }))?.task ?? t;
    s.pending = { kind: 'accept', taskId: t.id, title: oneLine(t.title), stamp: taskStamp(fresh), at: this.now() };
    return [
      i18nT('将接收任务「{p0}」（截止 {p1}）。接收后由你执行，有进展直接回复我。', { p0: oneLine(t.title), p1: t.due || '-' }),
      '',
      i18nT('回复「确认」执行，回复其它内容作废'),
    ].join('\n');
  }

  private async backgroundFlow(personId: string, s: Session, index: number | null): Promise<string> {
    const tasks = await this.openTasks(personId);
    let t: MmTaskView;
    if (index !== null) {
      t = this.byIndex(s, index, tasks);
    } else {
      if (!tasks.length) return i18nT('你手上现在没有没办完的任务。');
      if (tasks.length > 1) return this.askWhich(s, 'background', '', tasks, i18nT('想看哪一项任务？'));
      t = tasks[0]!;
    }
    const d = await this.call<TaskDetail>(personId, 'task.get', { id: t.id });
    const task = d?.task ?? t;
    // 2.15.0：「AI分析建议」删掉了，带上执行建议（从执行方案带过来的几条做法）
    const actions = String(task.actions ?? '').trim();
    const head = [
      `「${oneLine(task.title, 120)}」`,
      `${i18nT('截止 {p0}', { p0: task.due || '-' })} · ${taskStatusLabel(task.status)} ${Number(task.percent) || 0}%`,
      '',
      i18nT('交付标准：'),
      safeBlock(String(task.standard ?? '').trim()) || '-',
    ].join('\n');
    if (!actions) return head;
    const tail = `\n\n${i18nT('执行建议：')}\n`;
    const room = AIBOT_MARKDOWN_MAX_BYTES - utf8Bytes(head + tail) - 16;
    return head + tail + (room > 0 ? clipBytes(safeBlock(actions), room) : '');
  }

  private async progressFlow(personId: string, s: Session, text: string, index: number | null): Promise<string> {
    const tasks = await this.openTasks(personId);
    let t: MmTaskView;
    if (index !== null) {
      t = this.byIndex(s, index, tasks);
    } else {
      const cands = tasks.filter(canProgress);
      if (!cands.length) {
        return tasks.some((x) => x.status === 'to_accept')
          ? i18nT('你的任务还没接收，先回复「收到」接收，再交进展。')
          : i18nT('你手上没有能交进展的任务。回复「我的任务」看全部。');
      }
      if (cands.length > 1) return this.askWhich(s, 'progress', text, cands, i18nT('这是哪一项任务的进展？'));
      t = cands[0]!;
    }
    const title = oneLine(t.title);
    const d = await this.call<TaskDetail>(personId, 'task.get', { id: t.id });
    const can = d?.can ?? {};
    if (!can.progress) {
      if (t.status === 'to_accept') return i18nT('「{p0}」还没接收，先回复「收到」接收，再交进展。', { p0: title });
      if (hasObjection(t)) return i18nT('「{p0}」正在处理异议，暂时不能交进展。', { p0: title });
      return i18nT('「{p0}」现在不能交进展（{p1}）。', { p0: title, p1: taskStatusLabel(t.status) });
    }
    if (!text.trim()) return i18nT('「{p0}」的进展是什么？直接说一句就行，例如「进度 60%，样品已到」。', { p0: title });
    let draft: MmAssistProgressDraft;
    try {
      draft = await this.call<MmAssistProgressDraft>(personId, 'assist.progress.draft', { taskId: t.id, text: text.slice(0, 500) });
    } catch (e) {
      throw new BotReply(`${userFacingError(e, i18nT('AI 暂时不可用'))}\n${i18nT('也可以在手机页的任务里直接填进展。')}`);
    }
    const wantComplete = !!draft?.complete;
    const complete = wantComplete && !!can.complete;
    const raw = Math.round(Number(draft?.percent));
    const percent = complete ? 100 : Number.isFinite(raw) ? Math.max(0, Math.min(100, raw)) : Number(t.percent) || 0;
    // 进度 100% 就是标记完成（2.16.0）：要附上成果，消息里只能带链接，附件到手机页任务里上传
    const link = (text.match(/https?:\/\/[^\s，。、；）)]+/) || [''])[0];
    if ((complete || percent === 100) && !link) {
      return i18nT('「{p0}」标记完成要附上成果：附件和链接至少一项。请把成果链接和进展一起发我，或在手机页的任务里上传附件。', { p0: title });
    }
    const note = String(draft?.note ?? '').trim();
    const hints = (Array.isArray(draft?.hints) ? draft.hints : []).map((h) => oneLine(h, 120)).filter(Boolean).slice(0, HINTS_MAX);
    const names = d?.names ?? {};
    const review = d?.review;
    const needReview = !!review?.needed;
    const reviewers = needReview
      ? (review?.reviewerIds ?? []).map((id) => names[id]?.name || '').filter(Boolean).join(i18nT('、')) || i18nT('部门负责人')
      : '';
    const done = complete || percent === 100;
    const acceptors = done ? (review?.acceptorIds ?? []).map((id) => names[id]?.name || '').filter(Boolean).join(i18nT('、')) : '';
    const pending: PendingProgress = { kind: 'progress', taskId: t.id, stamp: taskStamp(d?.task ?? t), title, complete: done, percent, note, reviewers: done ? acceptors : reviewers, link, at: this.now() };
    s.pending = pending;
    const lines = [
      i18nT('「{p0}」的进展（AI 整理，提交前请核对）：', { p0: title }),
      done ? i18nT('- 提交为：标记完成') : i18nT('- 进度：{n}%', { n: percent }),
      i18nT('- 说明：{p0}', { p0: oneLine(note, 500) || i18nT('（无）') }),
      ...(done ? [i18nT('- 成果链接：{p0}', { p0: link })] : []),
    ];
    if (wantComplete && !complete) lines.push(i18nT('（现在不能标记完成；这次按进度 {n}% 提交）', { n: percent }));
    if (hints.length) lines.push('', i18nT('还可以补充：'), ...hints.map((h) => `- ${h}`));
    if (done) lines.push('', acceptors ? i18nT('提交后任务进入「验收中」，由任务负责人 {p0} 验收，通过才算完成。', { p0: acceptors }) : i18nT('你就是任务负责人，提交后直接完成。'));
    else if (needReview) lines.push('', i18nT('提交后要 {p0} 审批，通过后才生效。', { p0: reviewers }));
    lines.push('', i18nT('回复「确认」提交，回复其它内容作废（想改就直接重说一遍进展）'));
    return lines.join('\n');
  }

  private async execute(personId: string, p: Pending): Promise<string> {
    // 出草稿到回「确认」之间任务可能变了（在手机页 / 电脑上交了进展、被转给别人、有了异议）：变了就不执行，请对方重说
    let now: MmTaskView | undefined;
    try { now = (await this.call<TaskDetail>(personId, 'task.get', { id: p.taskId }))?.task; } catch { now = undefined; }
    if (!now || taskStamp(now) !== p.stamp) {
      return i18nT('「{p0}」在你确认前有了变化（现在是「{p1}」），这次没有执行。请重新说一遍。', { p0: p.title, p1: now ? taskStatusLabel(now.status) : i18nT('看不到了') });
    }
    if (p.kind === 'accept') {
      await this.call(personId, 'task.accept', { id: p.taskId });
      return i18nT('已接收「{p0}」。有进展直接回复我，例如「进度 30%，样品已到」。', { p0: p.title });
    }
    const r = p.complete
      ? await this.call<MmTaskView | null>(personId, 'task.complete', { id: p.taskId, note: p.note, links: [p.link] })
      : await this.call<MmTaskView | null>(personId, 'task.progress', { id: p.taskId, percent: p.percent, note: p.note });
    if (r?.pendingReview && p.complete) return i18nT('已把「{p0}」标记完成，等任务负责人 {p1} 验收，通过才算完成。', { p0: p.title, p1: p.reviewers || i18nT('任务负责人') });
    if (r?.pendingReview) return i18nT('已提交「{p0}」的进展，等 {p1} 审批，通过后才生效。', { p0: p.title, p1: p.reviewers || i18nT('部门负责人') });
    return p.complete
      ? i18nT('已把「{p0}」标记完成。', { p0: p.title })
      : i18nT('已把「{p0}」的进度更新到 {n}%。', { p0: p.title, n: r && Number.isFinite(Number(r.percent)) ? Number(r.percent) : p.percent });
  }
}
