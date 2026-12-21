import { scopedStorageKey } from '../../utils/accountStorageScope';
/**
 * 会议智能管理 · 渲染层共享：动作调用、事件、全局状态、导航、标签与格式。
 * 各页签 / 详情组件只依赖这里和 shared/meetingMgmt/types.ts，彼此不互相 import 内部实现。
 * 动作清单见 docs/meeting-mgmt-workbench.md 第 3.2 节。
 */
import { computed, nextTick, onBeforeUnmount, ref, type Ref } from 'vue';
import type {
  MmEvent, MmLink, MmMe, MmMeetingSource, MmMeetingStatus, MmNoticeType, MmObjection, MmOrgSyncResult,
  MmProjectStatus, MmSettings, MmTaskStatus, MmTodoType,
} from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import { toPlain } from '../../utils/ipcPlain';
import { humanizeErrorMessage } from '../../utils/humanize';

/** 注意：fmtDateTime 来自服务商结算工作台，参数是 ISO 字符串，不是毫秒；毫秒时间用下面的 fmtDate / fmtAgo */
export { errorMessage, fmtDateTime } from '../service-settlement/shared';

/**
 * 主进程 / 下载器 / 企微接口带回来的报错字段（r.error、dl.error、process.error、推送失败原因 …）→ 界面语言的一句话（K23）。
 * 原文是人话的照给（词典里有就翻）；带技术原文（错误码 / 异常 / 内部名 / HTTP 响应体）的换成按类别的一句话，原文只进日志。
 * raw 为空时给 fallback（没有就是空串，模板里 v-if 判断照旧）。
 */
export function errorText(raw: unknown, fallback?: string): string {
  if (raw == null || raw === '') return fallback || '';
  return humanizeErrorMessage(raw, fallback || i18nT('操作失败，请稍后重试'));
}

const IPC_META_SENTINEL = '⟪totalclaw-ipc-meta⟫';

/**
 * 程序分支判断用的报错原文（不给界面显示）：message，加上过桥元信息里的主进程原文
 * （宿主 shared/ipcError.ts 的同一约定，这里自己解析、不 import 宿主模块，免得抬 minAppVersion）。
 * K23 之后 errorMessage 给的是按界面语言改写过的人话（技术原文一律换成「操作失败，请稍后重试」），
 * 拿它认「未知操作」「当前身份无效」这类关键字永远认不出 —— 判断用这个，显示仍用 errorMessage。
 */
export function errorSource(e: unknown): string {
  const raw = e as { message?: unknown; stack?: unknown; sourceMessage?: unknown } | null;
  const texts = [typeof e === 'string' ? e : raw?.message, raw?.sourceMessage, raw?.stack]
    .filter((x): x is string => typeof x === 'string' && !!x);
  const out: string[] = [];
  for (const text of texts) {
    const at = text.indexOf(IPC_META_SENTINEL);
    out.push(at >= 0 ? text.slice(0, at) : text);
    if (at < 0) continue;
    try {
      const src = JSON.parse(text.slice(at + IPC_META_SENTINEL.length).split(/\r?\n/, 1)[0] || '')?.sourceMessage;
      if (typeof src === 'string' && src) out.push(src);
    } catch { /* 元信息坏了只认 message */ }
  }
  return out.join('\n');
}

/** 调主进程：invoke(action, payload)；失败抛中文错误（界面用 errorMessage 显示） */
export async function mm<T = any>(action: string, payload?: unknown): Promise<T> {
  const bridge = (window as any).electronAPI?.workbenches?.meetingMgmt;
  if (!bridge?.invoke) throw new Error(i18nT('泰途会议智能管理接口不可用，请重启应用'));
  return bridge.invoke(action, toPlain(payload ?? {})) as Promise<T>;
}

/** 订阅工作台事件（数据变了 / 处理进度 / 手机页服务）；返回取消订阅 */
export function onMmEvent(cb: (ev: MmEvent) => void): () => void {
  const bridge = (window as any).electronAPI?.workbenches?.meetingMgmt;
  return bridge?.onEvent ? bridge.onEvent(cb) : () => {};
}

/** 企微后台与官方文档直达链接（配置引导与系统设置共用） */
export const WECOM_URLS = {
  contacts: 'https://work.weixin.qq.com/wework_admin/frame#contacts',
  apps: 'https://work.weixin.qq.com/wework_admin/frame#apps',
  profile: 'https://work.weixin.qq.com/wework_admin/frame#profile',
  webhookDoc: 'https://developer.work.weixin.qq.com/document/path/91770',
} as const;

/**
 * 「企业可信 IP」该填什么：泰途转发服务器的固定 IP（主进程 wecom.relay）。
 * 直连被企业微信以 IP 不可信拒绝时，请求会改从转发服务器出去，所以全公司只用填这一个、填一次。
 * 没有这条通道（被关掉 / 方案主进程是旧的）、或应用没登录账号（转发凭登录认人，没登录就不会走它）时给空串，
 * 界面退回「填这台电脑的出口 IP」的说法 —— 和真出错时的提示保持一致。
 */
export async function loadWecomRelayIp(): Promise<string> {
  try {
    const r = await mm<{ enabled?: boolean; ips?: string[]; signedIn?: boolean }>('wecom.relay');
    return r?.enabled && r.signedIn && r.ips?.[0] ? String(r.ips[0]) : '';
  } catch {
    return '';
  }
}

/** 用系统默认浏览器打开外部网页（Electron preload 暴露在 electronAPI.openExternal） */
export function openExternalUrl(url: string): void {
  if (!url) return;
  const api = (window as any).electronAPI;
  if (typeof api?.openExternal === 'function') void api.openExternal(url);
  else if (typeof api?.shell?.openExternal === 'function') void api.shell.openExternal(url);
  else window.open(url, '_blank', 'noopener');
}

// ── 全局状态（boot 的结果）──────────────────────────────

/**
 * 手机页服务状态：lanOnly = 发出去的链接只有公司内网能打开；publicBase = 消息里用的外网地址（设置里填的或自动拿到的）；
 * auto = 自动外网地址（2.12.2，这台电脑自己连泰途转发服务器拿到的；manual = 用的是另外填的地址，自动的没在用）
 */
export interface MmMobileStatus {
  running: boolean; url?: string; lanOnly?: boolean; publicBase?: string;
  auto?: { state: 'off' | 'connecting' | 'online' | 'retrying' | 'signed-out' | 'refused'; url?: string; manual: boolean };
}

export interface MmWecomOrg {
  managed: true; configured: boolean; hasWebhook: boolean; cardBaseUrl: string; dirSource: 'wecom' | 'import' | null; companyAdmin: boolean; following: boolean;
  /** 2.12.1：在组织里企业微信只在企业管理里配，但这台电脑还收不到（'old-app' App 太旧；'unsupported' 快照里还没有） */
  unavailable?: 'old-app' | 'unsupported';
  /** 2.12.1：这台电脑上还留着以前在会议里自己配的企业微信，企业管理配好之前照用 */
  localLeft?: boolean;
}

/** 2.12.0：打开 App 的「企业管理 → 企业微信」（App 用 hash 路由） */
export function openEnterpriseWecom(): void {
  window.location.hash = '#/enterprise?section=wecom';
}

export interface MmBoot {
  me: MmMe;
  org: { source: 'wecom' | 'demo' | 'import' | 'none'; deptCount: number; peopleCount: number; lastSync?: MmOrgSyncResult };
  settings: MmSettings;
  wecomConnected: boolean;
  /** 通知往哪发：自建应用（发给个人）/ 群机器人（发进群）/ 都没配（只进消息中心） */
  pushChannel?: 'app' | 'webhook' | null;
  /** 管理员还没走过配置引导：外壳自动弹引导 */
  setupPending?: boolean;
  /** 这台电脑上能切换身份（管理员，或者通讯录换了、还没有在职管理员） */
  canSwitchIdentity?: boolean;
  /** 2.10.0：在组织里 —— 右上角只显示登录账号：名字、企业角色（owner / admin / member…）、在这个工作台上的角色名（企业管理给的） */
  account?: { name: string; companyRole: string; roleNames: string[] };
  /**
   * 2.10.0：在组织里登录账号对应企业微信组织架构里的哪一位。personId=null = 还没对应：什么都不能做，进来就弹窗对应；
   * orgReady=false = 本机还没有企业微信组织架构（这时谁都能配置）；canConfigure = 还没对应时能不能配置企业微信组织架构；
   * isAdmin = 登录账号能进「设置」（对应好以后只有这些人能改组织架构、改对应）。
   */
  /** mode（2.11.0）：cloud = 对应由企业管理员在「企业管理 → 工作台权限」授权时选（会议里不弹选人窗口）；local = 老 App，本机弹窗对应。wecomName = 云端对应的企业微信成员 */
  binding?: { personId: string | null; orgReady: boolean; canConfigure: boolean; isAdmin: boolean; mode?: 'cloud' | 'local'; wecomName?: string };
  /**
   * 2.12.0：企业微信由「企业管理 → 企业微信」统一配置（App 2.0.38 起、在组织里）：配置自动下发到本机，会议里不能改。
   * configured = 企业管理里配了自建应用；dirSource = 企业管理里的通讯录来源；companyAdmin = 登录账号是企业所有者 / 企业管理员（能去改）；
   * following = 正在取配置 / 同步通讯录。没有这个字段 = 照旧本机配置。
   */
  wecomOrg?: MmWecomOrg | null;
  /** 2.12.2：组织里的企业管理员（所有者在前；宿主 App 2.0.39 起才有）。会议还不能用时告诉成员找谁 */
  admins?: Array<{ name: string; title?: string; role: 'owner' | 'admin' }>;
  mobile: MmMobileStatus;
  /** 发送失败的企微卡片条数（只有管理员拿到非 0） */
  pushFailed?: number;
  badges: { home: number; meetings: number; tasks: number };
}

export const mmBoot = ref<MmBoot | null>(null);

export function assistantHistoryKey(): string {
  const b = mmBoot.value;
  if (!b?.me?.person) return '';
  return scopedStorageKey('mm.assistant.history.v1:' + JSON.stringify([
    b.org?.source, b.settings?.wecom?.corpId, b.me.person.id,
  ]));
}
/** 这次打开应用里已经自动弹过配置引导了（进出工作台不再重复弹；没走完的下次启动再弹） */
export const mmSetupAutoShown = ref(false);

export async function refreshBoot(): Promise<MmBoot> {
  const b = await mm<MmBoot>('boot');
  mmBoot.value = b;
  return b;
}

// ── 顶部身份胶囊显示的角色（「项目负责人 · 林晓」）：各页签按当前打开的对象设置，外壳只负责显示 ──

/** 空串 = 外壳按默认（管理员 / 项目成员）显示 */
export const mmRole = ref('');

// ── 页签导航（首页待办 / 通知点进去直接落到对象详情）──────────

export type MmTab = 'home' | 'meetings' | 'tasks' | 'projects' | 'board' | 'settings';

/** 当前页签 + 要打开的对象；各页签 watch 这个 ref 打开对应详情 */
/** taskForm：打开任务详情后直接展开的表单（2.1.1，看板「⋯」菜单里点「更新进度」等带过来） */
export type MmTaskForm = 'raise' | 'progress' | 'complete' | 'assign';
/** back：这次是「返回」带回来的（页签可据此不重置筛选 / 不弹表单） */
export const mmNav = ref<{ tab: MmTab; link?: MmLink; seq: number; taskForm?: MmTaskForm; back?: boolean }>({ tab: 'home', seq: 0 });

/** 点顶部页签 = 回到这个分区的起点（列表）：清空来路，打开着的详情也收起 */
export function goTab(tab: MmTab): void {
  mmHistory.value = [];
  mmHere.value = null;
  mmNav.value = { tab, seq: mmNav.value.seq + 1 };
}

// ── 返回（2.2.0 连接层）──────────────────────────────
// 在一个对象里点它关联的另一个对象（任务里点会议、会议里点项目…）会换页签；这里记下来路，外壳显示「返回」，
// 点了回到原来的页签、原来打开的对象、原来的滚动位置；筛选 / 搜索放在 mmViewState 里，回来时还在。
// 点顶部页签算重新开始（清空来路）。离开工作台时 resetMmSession 一并清掉（每次进来都从首页开始）。

/** 各页签当前打开着的对象（自己在列表里点开的也算）：打开详情时 setMmHere(link)，关掉时 setMmHere(null) */
export const mmHere = ref<MmLink | null>(null);
export function setMmHere(link: MmLink | null): void { mmHere.value = link; }

export interface MmNavEntry { tab: MmTab; link?: MmLink; scrollTop: number }
export const mmHistory = ref<MmNavEntry[]>([]);
const MM_HISTORY_MAX = 20;

/** 外壳登记「现在滚到哪了」（滚动的是外壳的 .mm-wb） */
let readScroll: () => number = () => 0;
export function setMmScrollReader(fn: () => number): void { readScroll = fn; }
/** 返回后要恢复的滚动位置：外壳等页签内容出来后滚过去，读走后置 null */
export const mmRestoreScroll = ref<number | null>(null);

function pushHistory(): void {
  const cur = mmNav.value;
  const entry: MmNavEntry = { tab: cur.tab, ...(mmHere.value ? { link: mmHere.value } : {}), scrollTop: readScroll() };
  const list = mmHistory.value.slice(-(MM_HISTORY_MAX - 1));
  mmHistory.value = [...list, entry];
}

/** 页签名字（「返回首页」「返回看板」…用） */
export function mmTabTitle(tab: MmTab): string {
  switch (tab) {
    case 'home': return i18nT('首页');
    case 'meetings': return i18nT('会议');
    case 'tasks': return i18nT('任务');
    case 'projects': return i18nT('项目');
    case 'board': return i18nT('看板');
    default: return i18nT('系统设置');
  }
}
/** 有来路时上一处的页签名（外壳页签下的「返回」和任务弹窗里的「返回」共用）；没有来路为空串 */
export const mmBackLabel = computed(() => {
  const prev = mmHistory.value[mmHistory.value.length - 1];
  return prev ? mmTabTitle(prev.tab) : '';
});

/**
 * 页面自己把「返回…」放进了它的路径行（项目详情，2.5.2 用户「从哪来的就返回哪里 不要同时出现」）：
 * 外壳页签下的「返回…」那一行就不放，免得「返回首页」和「← 全部项目」同时出现。
 */
export const mmBackInline = ref(false);

/** 回到上一处；没有来路返回 false */
export function mmBack(): boolean {
  const list = mmHistory.value;
  const prev = list[list.length - 1];
  if (!prev) return false;
  mmHistory.value = list.slice(0, -1);
  mmHere.value = prev.link ?? null;
  mmRestoreScroll.value = prev.scrollTop;
  mmNav.value = { tab: prev.tab, ...(prev.link ? { link: prev.link } : {}), seq: mmNav.value.seq + 1, back: true };
  return true;
}

/**
 * 页签的视图状态（筛选、搜索词、展开的分组、当前子页签…）：存在模块里而不是组件里，
 * 跳去别的对象再「返回」、或切页签再切回来都还在；换身份 / 离开工作台清空。
 * 用法：const filter = mmViewState('tasks.filter', () => 'all')；key 用「页签.名字」，各页签自己的 key 不要重。
 */
const viewStates = new Map<string, Ref<unknown>>();
let viewStateOwner = '';
export function mmViewState<T>(key: string, init: () => T): Ref<T> {
  const owner = mmBoot.value?.me?.person?.id || '';
  if (owner !== viewStateOwner) { viewStates.clear(); viewStateOwner = owner; }
  let r = viewStates.get(key);
  if (!r) { r = ref(init()) as Ref<unknown>; viewStates.set(key, r); }
  return r as Ref<T>;
}

/** 离开工作台：来路、当前对象、各页签的筛选全部清掉 */
export function resetMmSession(): void {
  mmHistory.value = [];
  mmHere.value = null;
  mmRestoreScroll.value = null;
  viewStates.clear();
}

/** 跳到系统设置的某个分区（如首页「推送失败」→ 消息推送）；设置页打开时读走并清空 */
export const mmSettingsSection = ref('');
/** 进了分区以后要滚到哪一块（如 'push-failed' = 推送失败记录）；那一块显示出来后读走并清空 */
export const mmSettingsFocus = ref('');
export function goSettings(section: string, focus = ''): void {
  mmSettingsSection.value = section;
  mmSettingsFocus.value = focus;
  goTab('settings');
}

/** 打开一个对象（跨页签跳转）：先记下来路，外壳会显示「返回」；打开的就是现在这个对象时不记 */
export function openLink(link: MmLink, taskForm?: MmTaskForm): void {
  const tab: MmTab = link.kind === 'task' ? 'tasks'
    : link.kind === 'meeting' || link.kind === 'meeting_plan' ? 'meetings'
      : 'projects';
  const here = mmHere.value;
  if (!(here && here.kind === link.kind && here.id === link.id)) pushHistory();
  mmHere.value = link;
  mmNav.value = { tab, link, seq: mmNav.value.seq + 1, ...(taskForm && link.kind === 'task' ? { taskForm } : {}) };
}

/**
 * 系统通知点进来时路由上带的 ?mmOpen=<kind>:<id>（主进程 meetingOpenPath 生成）→ 要打开的对象；格式不对返回 null。
 * 只认已知的对象类型和安全的 id 字符（参数来自地址栏，不直接信任）。
 */
export function parseOpenParam(v: unknown): MmLink | null {
  const raw = Array.isArray(v) ? v[0] : v;
  if (typeof raw !== 'string') return null;
  const m = /^(meeting|meeting_plan|task|project|project_summary|report):([A-Za-z0-9_-]{1,80})$/.exec(raw.trim());
  return m ? { kind: m[1] as MmLink['kind'], id: m[2]! } : null;
}

// ── 标签 ─────────────────────────────────────────────

export const MEETING_STATUS_LABEL: Record<MmMeetingStatus, string> = {
  pending_upload: i18nT('待上传'),
  processing: i18nT('处理中'),
  failed: i18nT('处理失败'),
  pending_assign: i18nT('待指认'),
  pending_confirm: i18nT('待确认'),
  pending_review: i18nT('待终审'),
  finalized: i18nT('已定稿'),
  ended: i18nT('已结束'),
  pending_owner: i18nT('待指定负责人'),
  plan_confirm: i18nT('方案待确认'),
  dispatched: i18nT('已派发'),
};

/**
 * 会议详情顶部的进度条：上传处理 — 发言确认 — 终审定稿 — 方案 — 已派发。
 * 2.6.0（用户 2026-12-11「上传和处理合并成一个节点」）：「上传」「处理」合成「上传处理」（key 沿用 upload）。
 * 2.6.0（用户 2026-12-11「终审和定稿是不是应该合成一个节点」）：原来「终审」「定稿」两格合成「终审定稿」（key 沿用 review）——
 * 终审时在这一格看纪要、点「审核通过」，通过以后同一格就是定稿纪要（含「要不要生成任务」）。
 */
export const MEETING_STEPS: Array<{ key: string; label: string; statuses: MmMeetingStatus[] }> = [
  { key: 'upload', label: i18nT('上传处理'), statuses: ['pending_upload', 'processing', 'failed'] },
  // 待指认也算「发言确认」这一格（2.6.0，用户截图「这个提示移动到发言人确认节点下展示」）：指认发言人是发言确认的第一步
  { key: 'confirm', label: i18nT('发言确认'), statuses: ['pending_assign', 'pending_confirm'] },
  { key: 'review', label: i18nT('终审定稿'), statuses: ['pending_review', 'finalized', 'ended'] },
  { key: 'plan', label: i18nT('方案'), statuses: ['pending_owner', 'plan_confirm'] },
  { key: 'dispatched', label: i18nT('已派发'), statuses: ['dispatched'] },
];

export function meetingStepIndex(status: MmMeetingStatus): number {
  const i = MEETING_STEPS.findIndex((s) => s.statuses.includes(status));
  return i < 0 ? 0 : i;
}

export const MEETING_SOURCE_LABEL: Record<MmMeetingSource, string> = {
  offline: i18nT('线下'),
  tencent: i18nT('腾讯会议'),
  zoom: i18nT('Zoom'),
};

export const TASK_STATUS_LABEL: Record<MmTaskStatus, string> = {
  to_accept: i18nT('待接收'),
  not_started: i18nT('未开始'),
  in_progress: i18nT('进行中'),
  accepting: i18nT('验收中'),
  done: i18nT('已完成'),
  cancelled: i18nT('已取消'),
};

/** 任务在异议处理中时显示的状态（原型：「异议处理中 · 待裁决」） */
export function objectionLabel(o: MmObjection | undefined): string {
  if (!o) return '';
  if (o.stage === 'review') return i18nT('异议处理中 · 待复核');
  if (o.stage === 'dept_reply') return i18nT('异议处理中 · 待部门回应');
  if (o.stage === 'arbitration') return i18nT('异议处理中 · 待裁决');
  return '';
}

export const OBJECTION_TARGET_LABEL: Record<MmObjection['target'], string> = {
  content: i18nT('任务内容'),
  time: i18nT('时间节点'),
  requirement: i18nT('执行要求'),
};

export const PROJECT_STATUS_LABEL: Record<MmProjectStatus, string> = {
  active: i18nT('进行中'),
  closing: i18nT('结项中'),
  archived: i18nT('已归档'),
};

export const TODO_TYPE_LABEL: Record<MmTodoType, string> = {
  assign_speaker: i18nT('待指认'),
  confirm_speech: i18nT('发言确认'),
  review_minutes: i18nT('纪要终审'),
  decide_tasks: i18nT('定稿待选择'),
  assign_owner: i18nT('指定负责人'),
  confirm_plan: i18nT('方案确认'),
  accept_task: i18nT('待接收'),
  update_progress: i18nT('更新进度'),
  do_task: i18nT('我接收的任务'),
  review_objection: i18nT('异议复核'),
  dept_reply: i18nT('异议回应'),
  arbitrate: i18nT('待裁决'),
  review_report: i18nT('报告审核'),
  retry_process: i18nT('处理失败'),
  resolve_dispute: i18nT('发言人说不是本人'),
  proxy_confirm: i18nT('离职人员待确认'),
  upload_files: i18nT('待上传'),
  regen_report: i18nT('总结报告未生成'),
  review_progress: i18nT('进展待审批'),
  change_host: i18nT('主持人已离职'),
};

/** 待办卡片右侧按钮文字（原型：去裁决 / 查看任务 / 确认发言 / 去终审 / 确认方案） */
export const TODO_ACTION_LABEL: Record<MmTodoType, string> = {
  assign_speaker: i18nT('去指认'),
  confirm_speech: i18nT('确认发言'),
  review_minutes: i18nT('去终审'),
  decide_tasks: i18nT('去选择'),
  assign_owner: i18nT('去指定'),
  confirm_plan: i18nT('确认方案'),
  accept_task: i18nT('去接收'),
  update_progress: i18nT('查看任务'),
  do_task: i18nT('查看任务'),
  review_objection: i18nT('去复核'),
  dept_reply: i18nT('去回应'),
  arbitrate: i18nT('去裁决'),
  review_report: i18nT('去审核'),
  retry_process: i18nT('去重试'),
  resolve_dispute: i18nT('去处理'),
  proxy_confirm: i18nT('去代确认'),
  upload_files: i18nT('去上传'),
  regen_report: i18nT('去生成'),
  review_progress: i18nT('去审批'),
  change_host: i18nT('更换主持人'),
};

export const NOTICE_TYPE_LABEL: Record<MmNoticeType, string> = {
  speech_confirm: i18nT('发言待确认'),
  speech_remind: i18nT('发言确认催办'),
  minutes_review: i18nT('纪要待终审'),
  minutes_final: i18nT('正式纪要已生成'),
  plan_confirm: i18nT('方案待确认'),
  task_new: i18nT('新任务待接收'),
  task_progress_remind: i18nT('进度更新提醒'),
  task_due_remind: i18nT('到期提醒'),
  task_overdue: i18nT('逾期提醒'),
  objection_review: i18nT('异议待复核'),
  plan_adjusted: i18nT('调整后方案待确认'),
  arbitration: i18nT('待裁决'),
  arbitration_result: i18nT('裁决结果'),
  progress_report: i18nT('进度汇总报告'),
  summary_review: i18nT('总结报告待审核'),
  project_archived: i18nT('项目已归档'),
  task_done: i18nT('任务已完成'),
  task_progress: i18nT('进度更新'),
  speech_dispute: i18nT('发言人说不是本人'),
  transcribe_done: i18nT('转写完成'),
  transcribe_failed: i18nT('转写失败'),
  nudge: i18nT('催办'),
  meeting_upload: i18nT('会议待上传'),
  summary_failed: i18nT('总结报告未生成'),
  progress_review: i18nT('进展待审批'),
  progress_result: i18nT('进展审批结果'),
  host_changed: i18nT('你成了会议主持人'),
};

// ── 格式 ─────────────────────────────────────────────

/** 人名头像：取姓（第一个字）；颜色按名字稳定分配 */
const AVATAR_COLORS = ['#e05a8a', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444', '#0ea5a4', '#16a34a', '#6366f1', '#d97706', '#0284c7'];
export function avatarOf(name: string | undefined): { text: string; color: string } {
  const n = String(name || '?');
  let h = 0;
  for (const ch of n) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return { text: n.slice(0, 1), color: AVATAR_COLORS[h % AVATAR_COLORS.length] };
}

/** 'YYYY-MM-DD' → 'MM-DD' */
export const fmtDue = (d: string | undefined): string => d || '-'; // 2.1.1：截止日期一律带年份（年-月-日），不再省成「12-18」

export function fmtDate(ms: number | undefined): string {
  if (!ms) return '-';
  const d = new Date(ms);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** 秒 → 'mm:ss' / 'h:mm:ss'（转写时间戳） */
export function fmtClock(sec: number | undefined): string {
  const s = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const p = (n: number) => String(n).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(r)}` : `${p(m)}:${p(r)}`;
}

/** 多久以前（通知时间：「10 分钟前」「昨天 18:00」） */
export function fmtAgo(ms: number | undefined, now = Date.now()): string {
  if (!ms) return '';
  const diff = now - ms;
  if (diff < 60_000) return i18nT('刚刚');
  if (diff < 3600_000) return i18nT('{n} 分钟前', { n: Math.floor(diff / 60_000) });
  const d = new Date(ms);
  const p = (n: number) => String(n).padStart(2, '0');
  const today = new Date(now);
  const yest = new Date(now - 86_400_000);
  const hm = `${p(d.getHours())}:${p(d.getMinutes())}`;
  if (d.toDateString() === today.toDateString()) return i18nT('今天 {t}', { t: hm });
  if (d.toDateString() === yest.toDateString()) return i18nT('昨天 {t}', { t: hm });
  return `${p(d.getMonth() + 1)}-${p(d.getDate())} ${hm}`;
}

// ── 表格行尾「⋯」操作菜单（2.1.1 渐进式披露，声纹库 / 任务表共用）──
// 菜单挂到 body（表格容器的 overflow 裁不到），贴着按钮结束边摆、下面放不下翻到上面、横向夹在窗口里；RTL 和按钮开始边对齐。
// 收起：再点一次按钮、Esc（捕获阶段吃掉，外面的弹窗不跟着关）、点菜单外面、调用方 close()；窗口缩放 / 滚动时跟着按钮走。
// 菜单里方向键 / Home / End 在菜单项之间移焦点；打开时焦点落到第一项，Esc 收起后回到「⋯」。
export interface RowMenuState { id: string; dir: 'ltr' | 'rtl'; top: number; left: number; placed: boolean }
export function useRowMenu() {
  const GAP = 4;
  const EDGE = 8;
  const state = ref<RowMenuState | null>(null);
  let el: HTMLElement | null = null;
  let btn: HTMLElement | null = null;
  const style = computed(() => (state.value?.placed
    ? { top: `${state.value.top}px`, left: `${state.value.left}px` }
    : { top: '0px', left: '0px', visibility: 'hidden' as const }));

  /** 模板里 :ref="setRowMenuEl"（菜单在 Teleport + v-if 里，元素会来回换） */
  function setEl(e: unknown): void { el = e instanceof HTMLElement ? e : null; }
  function place(): void {
    const m = state.value;
    if (!m || !btn || !el) return;
    const r = btn.getBoundingClientRect();
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    let left = m.dir === 'rtl' ? r.left : r.right - w;
    left = Math.min(Math.max(EDGE, left), Math.max(EDGE, window.innerWidth - w - EDGE));
    const below = window.innerHeight - r.bottom - GAP - EDGE;
    const top = h > below && r.top - GAP - EDGE > below ? Math.max(EDGE, r.top - GAP - h) : r.bottom + GAP;
    state.value = { ...m, top: Math.round(top), left: Math.round(left), placed: true };
  }
  function onDocDown(ev: MouseEvent): void {
    const t = ev.target as Node | null;
    if (t && (el?.contains(t) || btn?.contains(t))) return;
    close(false);
  }
  function onDocKey(ev: KeyboardEvent): void {
    if (ev.key !== 'Escape' || !state.value) return;
    ev.preventDefault();
    ev.stopPropagation();
    close();
  }
  function onScroll(ev: Event): void {
    const t = ev.target as Node | null;
    if (t && el?.contains(t)) return;
    place();
  }
  function close(refocus = true): void {
    document.removeEventListener('mousedown', onDocDown, true);
    document.removeEventListener('keydown', onDocKey, true);
    window.removeEventListener('resize', place);
    window.removeEventListener('scroll', onScroll, true);
    if (!state.value) return;
    state.value = null;
    if (refocus && btn?.isConnected) btn.focus({ preventScroll: true });
    btn = null;
  }
  /** 点「⋯」：同一行再点是收起（返回 false），否则打开这一行的菜单（返回 true） */
  async function toggle(id: string, ev: MouseEvent): Promise<boolean> {
    const again = state.value?.id === id;
    close(false);
    if (again) return false;
    btn = ev.currentTarget instanceof HTMLElement ? ev.currentTarget : null;
    const rtl = btn?.closest('[dir]')?.getAttribute('dir') === 'rtl' || (!!btn && getComputedStyle(btn).direction === 'rtl');
    state.value = { id, dir: rtl ? 'rtl' : 'ltr', top: 0, left: 0, placed: false };
    await nextTick();
    place();
    await nextTick();
    el?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({ preventScroll: true });
    document.addEventListener('mousedown', onDocDown, true);
    document.addEventListener('keydown', onDocKey, true);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', onScroll, true);
    return true;
  }
  /** 菜单内容变了（比如权限取回来多了几项）：按新高度重摆 */
  async function relayout(): Promise<void> {
    await nextTick();
    place();
  }
  function onKey(ev: KeyboardEvent): void {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(ev.key)) return;
    const items = [...(el?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? [])];
    if (!items.length) return;
    ev.preventDefault();
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    const next = ev.key === 'Home' ? 0 : ev.key === 'End' ? items.length - 1
      : ev.key === 'ArrowDown' ? (i + 1) % items.length : (i <= 0 ? items.length - 1 : i - 1);
    items[next]?.focus();
  }
  onBeforeUnmount(() => close(false));
  return { state, style, setEl, toggle, close, relayout, onKey };
}
