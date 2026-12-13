/**
 * 会议智能管理 · 首页 / 会议页签自用的纯逻辑与小状态（代理 D1）。
 * 通用的动作调用、事件、导航、状态标签在 ./shared.ts；这里只放首页、会议详情要用的分组、格式和视图模型类型。
 */
import { ref } from 'vue';
import type {
  MmFileKind, MmFollowup, MmFollowupType, MmHomeView, MmMeeting, MmMeetingStatus, MmProcessStage, MmProjectStatus, MmSegment, MmSpeakerSlot, MmTaskView, MmTodo,
} from '../../../shared/meetingMgmt/types';
import { i18n, t as i18nT } from '../../i18n';
import { mm, TODO_TYPE_LABEL } from './shared';

// ── 视图模型（docs 3.2 meeting.list / meeting.get 的返回；契约里没有具名类型，先在这里写）──

export interface MmMeetingCard {
  id: string;
  title: string;
  projectName: string;
  time: number;
  updatedAt?: number;
  status: MmMeetingStatus;
  needsMe: boolean;
  confirmText?: string;
  canDelete?: boolean;
  taskCount?: number;
  /** 处理中（2.3.0）：进度 0~100；排队时 queued + 前面还有几场 */
  progress?: number;
  queued?: boolean;
  queueAhead?: number;
}

/** 已定稿之后的状态（和主进程 meeting.list 的「已定稿」筛选同一口径） */
export const MEETING_FINAL_STATUSES: ReadonlySet<MmMeetingStatus> = new Set<MmMeetingStatus>(['finalized', 'ended', 'pending_owner', 'plan_confirm', 'dispatched']);
export type MeetingGroupKey = 'processing' | 'mine' | 'flow' | 'final' | 'rest';
export interface MeetingGroup { key: MeetingGroupKey; title: string; items: MmMeetingCard[] }
/** 会议列表的排序方式：最近更新（默认）/ 待处理（按要不要我处理分组）/ 会议时间 */
export type MeetingSortKey = 'recent' | 'todo' | 'time';
/**
 * 会议列表分组（2.3.0 用户定：正在上传 / 转写的会议不能混在「其他」里、要到下面去找进度）：
 * 不管按什么排序，「处理中」（转写 / 识别 / 整理、排队）都单独一组放最上面；其余的：
 * - 待处理：需要我处理 → 进行中（等别人确认 / 终审…）→ 已定稿；
 * - 最近更新 / 会议时间：一组排下来（上面有「处理中」时这组叫「其余会议」，否则不带组名）。
 * 不给 sort 时按「待处理」分组、组内保持服务端的顺序（新的在前）；给了 activityOf 时组内按最近活动排。
 */
export function groupMeetingCards(
  cards: MmMeetingCard[] | null | undefined,
  opts: { sort?: MeetingSortKey; activityOf?: (c: MmMeetingCard) => number } = {},
): MeetingGroup[] {
  const list = Array.isArray(cards) ? [...cards] : [];
  const act = opts.activityOf;
  const byActivity = (a: MmMeetingCard, b: MmMeetingCard) => (act ? act(b) - act(a) : 0) || ((b.time || 0) - (a.time || 0));
  if (act || opts.sort === 'time') {
    list.sort(opts.sort === 'time' ? (a, b) => ((b.time || 0) - (a.time || 0)) || (act ? act(b) - act(a) : 0) : byActivity);
  }
  const processing = list.filter((c) => c.status === 'processing');
  const rest = list.filter((c) => c.status !== 'processing');
  const head: MeetingGroup = { key: 'processing', title: i18nT('处理中'), items: processing };
  if (opts.sort === 'recent' || opts.sort === 'time') {
    return [head, { key: 'rest', title: processing.length ? i18nT('其余会议') : '', items: rest }];
  }
  return [
    head,
    { key: 'mine', title: i18nT('需要我处理'), items: rest.filter((c) => c.needsMe) },
    { key: 'flow', title: i18nT('进行中'), items: rest.filter((c) => !c.needsMe && !MEETING_FINAL_STATUSES.has(c.status)) },
    { key: 'final', title: i18nT('已定稿'), items: rest.filter((c) => !c.needsMe && MEETING_FINAL_STATUSES.has(c.status)) },
  ];
}

export interface MmMeetingDetail {
  meeting: MmMeeting;
  projectName: string;
  projectStatus: MmProjectStatus;
  /** 关联的项目（2.1.0 起可以没有、可以多个） */
  projects?: Array<{ id: string; name: string; status: MmProjectStatus }>;
  /** left：已离职 / 不在通讯录里了 */
  names: Record<string, { name: string; deptName: string; left?: boolean }>;
  /** myLabels：当前身份在这场会议里对应的发言人标签（S1 / 昵称），用来认「本人段」；confirmRev：确认时带上的版本 */
  my: { isHost: boolean; isSpeaker: boolean; isPlanOwner: boolean; myLabels: string[]; confirmRev?: number };
  confirm: { done: number; total: number };
  tasks: MmTaskView[];
  /** 处理排队：前面还有几场 */
  queue?: { ahead: number };
  /** 被发言人标为「不是我」、还没处理的段数 */
  disputes?: number;
  can?: { cancel?: boolean; proxy?: boolean; [k: string]: boolean | undefined };
  /** 部门 id → 默认下发给谁：通讯录第一负责人；没有时是上次给这个部门手工选的人（remembered）；都没有为 null（旧主进程不给） */
  deptLeaders?: Record<string, { id: string; name: string; remembered?: boolean } | null>;
}

export interface MmPeople {
  depts: Array<{ id: string; name: string; parentId?: string; leaderIds: string[] }>;
  people: Array<{ id: string; name: string; deptId: string; title?: string; left?: boolean }>;
}

// ── 跨页签的小状态 ─────────────────────────────────────

/** 首页「新建会议」→ 跳到会议页签后自动打开新建弹窗 */
export const pendingCreateMeeting = ref(false);
/** 会议页签上次选中的会议（切走再切回来时恢复） */
export const lastMeetingId = ref('');

/**
 * 坐在这台电脑前的管理员（切成别人之后还能切回来）。
 * 契约只说「管理员或尚未设管理员时可切」，切成普通成员后 boot.me.isAdmin 会变 false —— 记住切换前的管理员，
 * 身份下拉里给一个「回到管理员」入口，切不切得动以主进程为准。
 */
const OPERATOR_KEY = 'totalclaw:meeting-mgmt-operator:v1';
function readOperator(): string {
  try { return localStorage.getItem(OPERATOR_KEY) || ''; } catch { return ''; }
}
export const operatorAdminId = ref(readOperator());
export function rememberOperatorAdmin(personId: string): void {
  operatorAdminId.value = personId;
  try { localStorage.setItem(OPERATOR_KEY, personId); } catch { /* 忽略 */ }
}

let peopleCache: { at: number; data: Promise<MmPeople> } | null = null;
/** 组织人员（people.list），短时间缓存；组织变了传 force */
export function loadPeople(force = false): Promise<MmPeople> {
  if (!force && peopleCache && Date.now() - peopleCache.at < 30_000) return peopleCache.data;
  const data = mm<MmPeople>('people.list').then((r) => ({ depts: r?.depts ?? [], people: r?.people ?? [] }));
  peopleCache = { at: Date.now(), data };
  data.catch(() => { peopleCache = null; });
  return data;
}
export function clearPeopleCache(): void { peopleCache = null; }

/** 按部门分组（搜索时只留命中的人；没有部门的人归到「其他」） */
export function groupPeopleByDept(src: MmPeople, q = '', only?: string[]): Array<{ id: string; name: string; people: MmPeople['people'] }> {
  const k = q.trim().toLowerCase();
  const allow = only ? new Set(only) : null;
  const people = src.people.filter((p) => !p.left && (!allow || allow.has(p.id)) && (!k || p.name.toLowerCase().includes(k) || (p.title || '').toLowerCase().includes(k)));
  const out: Array<{ id: string; name: string; people: MmPeople['people'] }> = [];
  const seen = new Set<string>();
  for (const d of src.depts) {
    const list = people.filter((p) => p.deptId === d.id);
    seen.add(d.id);
    if (list.length) out.push({ id: d.id, name: d.name, people: list });
  }
  const rest = people.filter((p) => !seen.has(p.deptId));
  if (rest.length) out.push({ id: '', name: i18nT('其他'), people: rest });
  return out;
}

// ── 格式 ─────────────────────────────────────────────

const pad = (n: number) => String(n).padStart(2, '0');

/** 毫秒 → 'YYYY-MM-DD HH:mm' */
export function fmtMs(ms: number | undefined): string {
  if (!ms) return '-';
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** 毫秒 → 'MM-DD' */
export function fmtMd(ms: number | undefined): string {
  if (!ms) return '-';
  const d = new Date(ms);
  return `${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** 本地日期 'YYYY-MM-DD' */
export function ymd(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** datetime-local 输入框的值 ↔ 毫秒 */
export function toLocalInput(ms: number): string {
  const d = new Date(ms);
  return `${ymd(ms)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
export function fromLocalInput(v: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(v || '');
  if (!m) return NaN;
  return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]).getTime();
}

export function fmtSize(bytes: number | undefined): string {
  const b = Number(bytes) || 0;
  if (b >= 1024 ** 3) return `${(b / 1024 ** 3).toFixed(2)} GB`;
  if (b >= 1024 ** 2) return `${(b / 1024 ** 2).toFixed(1)} MB`;
  if (b >= 1024) return `${Math.round(b / 1024)} KB`;
  return `${b} B`;
}

/** 秒 → 「52 分钟」「1 小时 07 分」 */
export function fmtDuration(sec: number | undefined): string {
  const s = Math.round(Number(sec) || 0);
  if (!s) return '';
  const m = Math.max(1, Math.round(s / 60));
  if (m < 60) return i18nT('{n} 分钟', { n: m });
  return i18nT('{h} 小时 {m} 分', { h: Math.floor(m / 60), m: pad(m % 60) });
}

/** 毫秒时长 → 「3 分 20 秒」 */
export function fmtElapsed(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  if (s < 60) return i18nT('{n} 秒', { n: s });
  const m = Math.floor(s / 60);
  if (m < 60) return i18nT('{m} 分 {s} 秒', { m, s: s % 60 });
  return i18nT('{h} 小时 {m} 分', { h: Math.floor(m / 60), m: pad(m % 60) });
}

/** 问候语按钟点：早上好 / 中午好 / 下午好 / 晚上好 */
export function greetingOf(hour: number): string {
  if (hour >= 5 && hour < 11) return i18nT('早上好');
  if (hour >= 11 && hour < 13) return i18nT('中午好');
  if (hour >= 13 && hour < 18) return i18nT('下午好');
  return i18nT('晚上好');
}

const weekdays = (): string[] => [i18nT('周日'), i18nT('周一'), i18nT('周二'), i18nT('周三'), i18nT('周四'), i18nT('周五'), i18nT('周六')];
/** 截止日 'YYYY-MM-DD' → { day: 今天 / 明天 / 周五, md: '11-13' } */
export function dueDayLabel(due: string, now = Date.now()): { day: string; md: string } {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(due || '');
  if (!m) return { day: '', md: due || '-' };
  const md = `${m[2]}-${m[3]}`;
  if (due === ymd(now)) return { day: i18nT('今天'), md };
  if (due === ymd(now + 86_400_000)) return { day: i18nT('明天'), md };
  const wd = new Date(+m[1], +m[2] - 1, +m[3]).getDay();
  return { day: weekdays()[wd], md };
}

/**
 * 议题序号：中文界面「一、二、三」，其它语言用阿拉伯数字。
 * i18n-ignore：只在中文界面拼序号用，不是展示文案（其它语言走阿拉伯数字）
 */
const CN_DIGITS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
export function topicNo(i: number): string {
  const n = i + 1;
  let zh = false;
  try { zh = String(i18n.global.locale.value || 'zh-CN') === 'zh-CN'; } catch { zh = true; }
  if (!zh) return String(n);
  const ten = CN_DIGITS[10];
  if (n <= 10) return CN_DIGITS[n];
  if (n < 20) return ten + CN_DIGITS[n - 10];
  if (n < 100) return CN_DIGITS[Math.floor(n / 10)] + ten + (n % 10 ? CN_DIGITS[n % 10] : '');
  return String(n);
}

// ── 状态色 ───────────────────────────────────────────

export type MmTone = 'brand' | 'ok' | 'warn' | 'bad' | 'muted';

export const MEETING_STATUS_TONE: Record<MmMeetingStatus, MmTone> = {
  pending_upload: 'warn',
  processing: 'muted',
  failed: 'bad',
  pending_assign: 'warn',
  pending_confirm: 'brand',
  pending_review: 'brand',
  finalized: 'ok',
  ended: 'muted',
  pending_owner: 'brand',
  plan_confirm: 'brand',
  dispatched: 'ok',
};

export const STAGE_LABEL: Record<MmProcessStage, string> = {
  extract: i18nT('提取音轨'),
  transcribe: i18nT('转写'),
  diarize: i18nT('识别发言人'),
  parse: i18nT('解析文字记录'),
  organize: i18nT('AI 整理纪要'),
  done: i18nT('处理完成'),
};

export const FILE_KIND_LABEL: Record<MmFileKind, string> = {
  audio: i18nT('录音'),
  video: i18nT('录屏'),
  transcript: i18nT('文字记录'),
};

// ── 首页：待办分组 ───────────────────────────────────

/** 待办 / 待跟进共有的「属于哪个项目、哪场会议」 */
export interface ScopeTagged {
  projectId?: string;
  projectName?: string;
  meetingId?: string;
  meetingTitle?: string;
}
/** 首页按项目、会议筛选（空 = 全部） */
export interface ScopeFilter {
  projectId: string;
  meetingId: string;
}
export interface ScopeOption {
  id: string;
  label: string;
  count: number;
}

/**
 * 筛选下拉的选项（只列手上有事项的项目 / 会议，带件数，按事项里第一次出现的先后）：
 * 会议只列所选项目下的；没选项目时会议名后面带项目名；同名会议再按出现先后编号，免得两个「周例会」分不清。
 */
export function scopeOptions(items: ScopeTagged[] | null | undefined, projectId: string): { projects: ScopeOption[]; meetings: ScopeOption[] } {
  const list = Array.isArray(items) ? items : [];
  const projects = new Map<string, ScopeOption>();
  const meetings = new Map<string, ScopeOption & { title: string; projectName: string }>();
  for (const x of list) {
    if (x.projectId) {
      const p = projects.get(x.projectId) ?? { id: x.projectId, label: x.projectName || x.projectId, count: 0 };
      p.count += 1;
      projects.set(x.projectId, p);
    }
    if (x.meetingId && (!projectId || x.projectId === projectId)) {
      const m = meetings.get(x.meetingId) ?? { id: x.meetingId, label: '', title: x.meetingTitle || x.meetingId, projectName: x.projectName || '', count: 0 };
      m.count += 1;
      meetings.set(x.meetingId, m);
    }
  }
  const named = [...meetings.values()].map((m) => ({ ...m, label: projectId || !m.projectName ? m.title : `${m.title} · ${m.projectName}` }));
  const seen = new Map<string, number>();
  for (const m of named) {
    const n = (seen.get(m.label) ?? 0) + 1;
    seen.set(m.label, n);
    if (n > 1) m.label = `${m.label} (${n})`;
  }
  // 按出现先后：事项本来就按紧急程度排好，越急的项目 / 会议越靠前（也不受本机语言排序规则影响）
  return {
    projects: [...projects.values()],
    meetings: named.map(({ id, label, count }) => ({ id, label, count })),
  };
}

/** 按项目、会议筛选（会议筛选只认会议本身，项目类事项在选了会议时不显示） */
export function applyScope<T extends ScopeTagged>(items: T[] | null | undefined, f: ScopeFilter): T[] {
  const list = Array.isArray(items) ? items : [];
  return list.filter((x) => (!f.projectId || x.projectId === f.projectId) && (!f.meetingId || x.meetingId === f.meetingId));
}

/** 首页「待我处理」按紧急程度分的一组（2026-12-05 用户定：按紧急程度分，和手机页一致；每条标出来自哪个模块） */
export interface TodoUrgencyGroup {
  key: MmTodo['urgency'];
  title: string;
  /** 紧急组（标红） */
  urgent: boolean;
  items: MmTodo[];
}
const URGENCY_RANK: Record<MmTodo['urgency'], number> = { urgent: 0, today: 1, week: 2 };
const URGENCY_ORDER: Array<MmTodo['urgency']> = ['urgent', 'today', 'week'];
const URGENCY_TITLE: Record<MmTodo['urgency'], string> = { urgent: i18nT('紧急'), today: i18nT('今天'), week: i18nT('本周') };
/** 待办来自哪个模块（卡片上的小标签，和页签同名） */
export const TODO_MODULE_LABEL: Record<MmTodo['group'], string> = { meeting: i18nT('会议'), task: i18nT('任务'), project: i18nT('项目') };

/** 多久之内到的待办算「新到的」（首页标「新」、排在组内最前） */
export const TODO_FRESH_MS = 24 * 3_600_000;
/** 这条待办是不是刚到的（给了 now 才算） */
export function isFreshTodo(t: Pick<MmTodo, 'at'>, now?: number): boolean {
  return typeof now === 'number' && !!t.at && now - t.at >= 0 && now - t.at < TODO_FRESH_MS;
}
/**
 * 首页「待处理」按紧急程度分组：紧急 → 今天 → 本周（只出有事项的）。
 * 组内（2.3.0 用户定：刚收到的不能被挤到最后、等到逾期才被看见）：给了 now 时，24 小时内新到的排最前（新的在前），
 * 其余等得久的在前；不给 now 照旧只按等的时间排。
 */
export function groupTodosByUrgency(todos: MmTodo[] | null | undefined, now?: number): TodoUrgencyGroup[] {
  const list = Array.isArray(todos) ? todos : [];
  const order = (a: MmTodo, b: MmTodo): number => {
    const fa = isFreshTodo(a, now);
    const fb = isFreshTodo(b, now);
    if (fa !== fb) return fa ? -1 : 1;
    return fa ? (b.at || 0) - (a.at || 0) : (a.at || 0) - (b.at || 0);
  };
  return URGENCY_ORDER
    .map((key) => {
      const items = list.filter((t) => (t.urgency || 'week') === key).sort(order);
      return { key, title: URGENCY_TITLE[key], urgent: key === 'urgent', items };
    })
    .filter((g) => g.items.length);
}


/** 待跟进的类型名（站在派发人这边说：等对方做什么） */
export const FOLLOWUP_TYPE_LABEL: Record<MmFollowupType, string> = {
  speech_confirm: i18nT('等确认发言'),
  plan_confirm: i18nT('等确认方案'),
  accept_task: i18nT('等接收任务'),
  dept_reply: i18nT('等回应驳回'),
  task_overdue: i18nT('任务逾期'),
  task_progress: i18nT('等更新进度'),
};
const FOLLOWUP_ORDER: MmFollowupType[] = ['speech_confirm', 'plan_confirm', 'accept_task', 'dept_reply', 'task_overdue', 'task_progress'];

export interface FollowupGroup {
  key: MmFollowupType;
  title: string;
  urgent: boolean;
  items: MmFollowup[];
}

/** 首页「待跟进」按类型分组：有紧急的组在前，其余按流程先后；组内紧急 → 今天 → 本周、等得久的在前 */
export function groupFollowups(list: MmFollowup[] | null | undefined): FollowupGroup[] {
  const by = new Map<MmFollowupType, MmFollowup[]>();
  for (const f of Array.isArray(list) ? list : []) {
    if (!by.has(f.type)) by.set(f.type, []);
    by.get(f.type)!.push(f);
  }
  const order = (k: MmFollowupType) => { const i = FOLLOWUP_ORDER.indexOf(k); return i < 0 ? FOLLOWUP_ORDER.length : i; };
  return [...by.entries()]
    .map(([key, items]) => ({
      key,
      title: FOLLOWUP_TYPE_LABEL[key] || key,
      urgent: items.some((f) => f.urgency === 'urgent'),
      items: [...items].sort((a, b) => URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency] || (a.since || 0) - (b.since || 0)),
    }))
    .sort((a, b) => Number(b.urgent) - Number(a.urgent) || order(a.key) - order(b.key));
}

/** 首页身份胶囊：我负责的项目 → 项目负责人；否则按手上的待办推断 */
export function homeRoleLabel(view: MmHomeView | null | undefined): string {
  if (!view) return '';
  const name = view.me?.person?.name;
  if (name && (view.projects || []).some((p) => p.ownerName === name)) return i18nT('项目负责人');
  const types = new Set((view.todos || []).map((t) => t.type));
  if (types.has('arbitrate') || types.has('review_report') || types.has('regen_report')) return i18nT('项目负责人');
  if (types.has('review_minutes') || types.has('assign_speaker') || types.has('decide_tasks') || types.has('assign_owner') || types.has('retry_process')
    || types.has('resolve_dispute') || types.has('proxy_confirm') || types.has('upload_files')) return i18nT('主持人');
  if (types.has('confirm_plan') || types.has('review_objection')) return i18nT('任务负责人');
  if (types.has('accept_task') || types.has('update_progress') || types.has('do_task') || types.has('dept_reply')) return i18nT('部门负责人');
  if (types.has('confirm_speech')) return i18nT('发言人');
  if (view.me?.isAdmin) return i18nT('管理员');
  return i18nT('项目成员');
}

// ── 会议详情 ─────────────────────────────────────────

/** 会议详情里身份胶囊显示的角色 */
export function meetingRoleLabel(d: MmMeetingDetail | null | undefined, meId: string | undefined): string {
  if (!d) return '';
  const st = d.meeting.status;
  if (d.my.isPlanOwner && (st === 'plan_confirm' || st === 'dispatched')) return i18nT('任务负责人');
  if (d.my.isHost) return i18nT('主持人');
  if (d.my.isPlanOwner) return i18nT('任务负责人');
  if (d.my.isSpeaker) return i18nT('发言人');
  if (meId && d.meeting.attendeeIds.includes(meId)) return i18nT('参会人');
  return i18nT('项目成员');
}

/** 发言人标签 → 员工 id（没识别 / 没指认时为空） */
export function speakerPersonId(meeting: MmMeeting, label: string): string | undefined {
  return meeting.speakers.find((s) => s.label === label)?.personId;
}

export function speakerSlot(meeting: MmMeeting, label: string): MmSpeakerSlot | undefined {
  return meeting.speakers.find((s) => s.label === label);
}

/** 这段被主持人标成了「无效 / 杂音」 */
export function isIgnoredLabel(meeting: MmMeeting, label: string): boolean {
  return speakerSlot(meeting, label)?.kind === 'ignored';
}

/** 段落显示的发言人名字：认出来的用员工名；外部人员用主持人填的称呼；杂音「无效 / 杂音」；没认出来的「未识别 S3」 */
export function speakerName(d: MmMeetingDetail, label: string): string {
  const slot = speakerSlot(d.meeting, label);
  if (slot?.kind === 'external') return slot.externalName || label;
  if (slot?.kind === 'ignored') return i18nT('无效 / 杂音');
  const pid = slot?.personId;
  if (pid && d.names[pid]) return d.names[pid].name;
  return i18nT('未识别 {label}', { label });
}

/** 名字后面的小标注：外部人员「外部」、已离职「已离职」 */
export function speakerTag(d: MmMeetingDetail, label: string): string {
  const slot = speakerSlot(d.meeting, label);
  if (slot?.kind === 'external') return i18nT('外部');
  if (slot?.personId && d.names[slot.personId]?.left) return i18nT('已离职');
  return '';
}

/** 是不是当前身份本人的段落（外部人员 / 杂音的标签不算任何员工的） */
export function isOwnSegment(d: MmMeetingDetail, label: string, meId: string | undefined): boolean {
  if (speakerSlot(d.meeting, label)?.kind) return false;
  if (d.my.myLabels.includes(label)) return true;
  const pid = speakerPersonId(d.meeting, label);
  return !!meId && pid === meId;
}

/**
 * 发言确认默认是否只看本人发言：
 * 处于「待确认」且本人有发言时，非主持人默认只看本人；主持人若自己也尚未确认，先看本人待核对发言，确认后再回全部。
 */
export function defaultOwnFilter(d: MmMeetingDetail, meId: string | undefined): boolean {
  const m = d.meeting;
  if (m.status !== 'pending_confirm') return false;
  if (!m.segments.some((s) => isOwnSegment(d, s.speakerLabel, meId))) return false;
  if (!d.my.isHost) return true;
  const myConf = meId ? m.confirmations.find((c) => c.personId === meId) : undefined;
  return myConf?.status === 'pending';
}

/**
 * 按会议时间序，为每段「本人发言」找出紧邻的 1~maxCount 条非本人上文（默认 2 条）。
 * 向前遇到本人上一条发言即停止，避免把已经紧挨着展示的本人发言重复塞进前情里。
 */
export function precedingContextMap(d: MmMeetingDetail, meId: string | undefined, maxCount = 2): Map<string, MmSegment[]> {
  const ordered = d.meeting.segments
    .map((s, idx) => ({ s, idx }))
    .sort((a, b) => (a.s.start - b.s.start) || (a.idx - b.idx))
    .map((x) => x.s);
  const out = new Map<string, MmSegment[]>();
  for (let i = 0; i < ordered.length; i++) {
    const cur = ordered[i];
    if (!isOwnSegment(d, cur.speakerLabel, meId)) continue;
    const prev: MmSegment[] = [];
    for (let j = i - 1; j >= 0 && prev.length < maxCount; j--) {
      const cand = ordered[j];
      if (isOwnSegment(d, cand.speakerLabel, meId)) break;
      prev.unshift(cand);
    }
    if (prev.length) out.set(cur.id, prev);
  }
  return out;
}

export interface TopicBlock {
  id: string;
  title: string;
  segmentIds: string[];
  /** 本议题出现的发言人名字（去重，按首次出现） */
  speakers: string[];
}

/** 按议题分块；没归到任何议题的段落收进最后的「其他发言」 */
export function topicBlocks(d: MmMeetingDetail): TopicBlock[] {
  const m = d.meeting;
  const byId = new Map(m.segments.map((s) => [s.id, s] as const));
  const used = new Set<string>();
  const blocks: TopicBlock[] = [];
  const namesOf = (ids: string[]) => {
    const out: string[] = [];
    for (const id of ids) {
      const s = byId.get(id);
      if (!s) continue;
      const n = speakerName(d, s.speakerLabel);
      if (!out.includes(n)) out.push(n);
    }
    return out;
  };
  for (const t of m.topics || []) {
    const ids = (t.segmentIds || []).filter((id) => byId.has(id) && !used.has(id));
    ids.forEach((id) => used.add(id));
    blocks.push({ id: t.id, title: t.title, segmentIds: ids, speakers: namesOf(ids) });
  }
  const rest = m.segments.filter((s) => !used.has(s.id)).sort((a, b) => a.start - b.start).map((s) => s.id);
  if (rest.length) blocks.push({ id: '__rest', title: blocks.length ? i18nT('其他发言') : i18nT('全部发言'), segmentIds: rest, speakers: namesOf(rest) });
  return blocks;
}

/** 处理进度的「最后一次有动静」时间：事件 > 日志最后一条 > 开始时间 */
export function lastProgressAt(process: MmMeeting['process'], liveAt?: number): number | undefined {
  const logAt = process?.log?.length ? process.log[process.log.length - 1].at : undefined;
  return Math.max(liveAt || 0, logAt || 0, process?.startedAt || 0) || undefined;
}

/** 处理多久没动静算「可能卡住」（长录音转写一段可能好几分钟，放宽到 10 分钟） */
export const PROCESS_STALL_MS = 10 * 60_000;

// ── 组织数据范围（2.7.0）：公司管理员限了这个人能看哪些数据时，界面上写明白 ──

/** 说法和 App「组织工作台管理 → 工作台权限」里的选项一致 */
export function orgScopeLabels(scopes: readonly string[] | undefined): string {
  const label: Record<string, string> = {
    self: i18nT('自己的'), dept: i18nT('本部门的'), dept_tree: i18nT('本部门及下级部门的'), project: i18nT('自己参与的'), all: i18nT('全部数据'),
  };
  return (scopes ?? []).map((x) => label[x]).filter(Boolean).join(i18nT('、'));
}

/** 为什么是这个范围（悬停说明） */
export function orgScopeReason(via: string | undefined): string {
  if (via === 'unmatched') return i18nT('公司管理员给这个工作台设置了数据范围，但这个人在通讯录里的企业微信账号、手机号都对不上公司成员，所以只按「自己的」显示。在「系统设置 → 组织」里把他的手机号或企业微信账号补对就能按他的设置来。');
  if (via === 'expired') return i18nT('超过 7 天没有连上泰途云核对权限，暂时只显示自己的数据；联网后自动恢复。');
  return i18nT('公司管理员在「组织工作台管理 → 工作台权限」里设置了能看哪些数据；这里只收紧看得到什么，轮到你办的事照常能办。');
}
