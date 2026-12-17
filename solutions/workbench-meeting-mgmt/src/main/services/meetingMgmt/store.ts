/**
 * 会议智能管理 · 落盘。账号私有目录 meeting-mgmt/ 下：
 *   state.json            组织、设置、声纹、项目、会议、任务、通知、PC 当前身份、手机页令牌（原子写，坏文件留档不当空）
 *   wecom-secret.txt      企微应用 Secret（sealedSecret 加密后的密文；state 里只有 hasSecret）
 *   wecom-webhook.txt     企微群机器人 Webhook 地址（同上加密；state 里只有 hasWebhook 和打码后的样子）
 *   files/<meetingId>/    上传的文件、抽出的音频、发言片段（流水线中间产物也写这里）
 *   voiceprints/          声纹相关文件（向量本身存在 state 里）
 *   uploads/              手机页上传的临时文件（手机页服务的 uploadDir）
 *   demo/                 演示用文字记录样例
 * 设计见 docs/meeting-mgmt-workbench.md 第二章第 4 条。
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, unlinkSync } from 'node:fs';
import { join, relative, resolve, isAbsolute } from 'node:path';
import { randomUUID } from 'node:crypto';
import { accountPath } from '../accountScope';
import { readJsonSafe, writeFileAtomicSync, writeJsonAtomic } from '../../utils/atomicJson';
import {
  MM_DEFAULT_SETTINGS,
  type MmMeeting, type MmNudgeRecord, type MmNotice, type MmOrg, type MmProject, type MmSettings, type MmTask, type MmVoiceprint,
} from '../../../shared/meetingMgmt/types';

export const MM_STATE_VERSION = 1;
/** 消息中心最多留多少条（超出丢最旧的） */
export const MM_MAX_NOTICES = 2000;

export interface MmStoredState {
  version: number;
  org: MmOrg;
  settings: MmSettings;
  voiceprints: MmVoiceprint[];
  projects: MmProject[];
  meetings: MmMeeting[];
  tasks: MmTask[];
  notices: MmNotice[];
  /** PC 端当前身份（人员 id） */
  meId: string | null;
  /** PC 本机操作人（管理员）：切到别人身份代办后仍能切回来 */
  operatorId: string | null;
  /** 手机页 / 企微卡片的每人令牌：personId → token（可重置） */
  tokens: Record<string, string>;
  /** 当前数据是不是演示数据 */
  demoLoaded: boolean;
  /** 手机页服务上次是开着的：应用重启后自动重新开（企微卡片按钮才打得开） */
  mobileOn: boolean;
  /** 管理员走完（或关掉）配置引导的时间；没有 = 打开工作台时自动弹引导 */
  setupDoneAt?: number;
  /** 首页「待跟进」的催办记录：待跟进 id → 最近一次（谁、什么时候、第几次） */
  nudges: Record<string, MmNudgeRecord>;
  /**
   * 企业微信智能机器人（2.2.0，在企微里直接和会议助手对话）：Bot ID 和开关。Secret 走系统加密另存（wecom-bot-secret.txt），这里没有。
   * 不放进 settings：settings.get 手机页也能读，Bot ID 只给管理员在电脑端看。
   */
  wecomBot?: { botId: string; enabled: boolean };
  /**
   * 2.10.0：在组织里，登录账号对应企业微信组织架构里的哪一位（用户 2026-12-16：配置完企业微信架构后进入时弹窗对应，没对应就不能做任何操作）。
   * 登录账号的身份和权限由企业管理决定，会议里的人用企业微信组织架构；对应好之后电脑端按这个人办理。
   */
  accountLink?: { userId: string; personId: string; at: number };
  /**
   * 2.12.2 手机页自动外网地址（mobileServeTunnel.ts）：这台电脑的编号（随机生成后不变，地址按「账号 + 编号」固定），
   * 和最近一次拿到的地址（account = 登录账号的摘要；应用重启后、连上之前先用它，换了账号不用）。
   */
  serve?: { deviceId: string; url?: string; account?: string };
  /**
   * 2.11.0：最近一次把企业微信组织架构传到组织（App 2.0.37 起企业管理员在「工作台权限」授权时从里面选人）。
   * hash = 传的名单的指纹；名单没变就不再传（服务端也会判同，这里省掉每次启动的请求）。
   */
  wecomDirSent?: { hash: string; at: number };
  /** 2.12.0：本机通讯录取自企业管理里导入的名单时，那份名单的版本（变了就重新取） */
  cloudDirVer?: string;
}

export function newId(prefix: string): string {
  return `${prefix}_${randomUUID().replace(/-/g, '').slice(0, 12)}`;
}

export function emptyState(): MmStoredState {
  return {
    version: MM_STATE_VERSION,
    org: { depts: [], people: [], source: 'none' },
    settings: cloneDefaultSettings(),
    voiceprints: [],
    projects: [],
    meetings: [],
    tasks: [],
    notices: [],
    meId: null,
    operatorId: null,
    tokens: {},
    nudges: {},
    demoLoaded: false,
    mobileOn: false,
  };
}

function cloneDefaultSettings(): MmSettings {
  return JSON.parse(JSON.stringify(MM_DEFAULT_SETTINGS)) as MmSettings;
}

const arr = <T>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
const obj = (v: unknown): Record<string, any> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, any>) : {});
const num = (v: unknown, def: number): number => (typeof v === 'number' && Number.isFinite(v) ? v : def);

/** 把读到的任意 JSON 规整成完整状态：缺字段补默认，数组字段保证是数组 */
export function normalizeState(raw: unknown): MmStoredState {
  const r = obj(raw);
  const base = emptyState();
  const o = obj(r.org);
  const s = obj(r.settings);
  const def = cloneDefaultSettings();
  const settings: MmSettings = {
    adminIds: arr<string>(s.adminIds).map(String),
    projectCreatorIds: arr<string>(s.projectCreatorIds).map(String),
    managerIds: arr<string>(s.managerIds).map(String),
    confirmTimeoutHours: num(s.confirmTimeoutHours, def.confirmTimeoutHours),
    dueRemindDays: num(s.dueRemindDays, def.dueRemindDays),
    trackCycleDays: num(s.trackCycleDays, def.trackCycleDays),
    reportCycleDays: num(s.reportCycleDays, def.reportCycleDays),
    wecom: { ...def.wecom, ...obj(s.wecom) },
    ai: { ...def.ai, ...obj(s.ai) },
  };
  // 部门默认下发人（部门 id → 员工 id）：只留字符串对
  const da = obj(s.deptAssignees);
  const deptAssignees = Object.fromEntries(Object.entries(da).filter(([k, v]) => k && typeof v === 'string' && v).map(([k, v]) => [k, String(v)]));
  if (Object.keys(deptAssignees).length) settings.deptAssignees = deptAssignees;
  settings.wecom.hasSecret = settings.wecom.hasSecret === true;
  if (settings.wecom.hasWebhook !== true) { delete settings.wecom.hasWebhook; delete settings.wecom.webhookMasked; }
  const managed = obj(settings.wecom.managed);
  if (typeof managed.ver === 'string' && managed.ver) settings.wecom.managed = { ver: managed.ver.slice(0, 200), at: num(managed.at, 0) };
  else delete settings.wecom.managed;
  return {
    version: MM_STATE_VERSION,
    org: {
      depts: arr<any>(o.depts).map((d) => ({ ...d, leaderIds: arr<string>(d?.leaderIds) })),
      people: arr(o.people),
      source: o.source === 'wecom' || o.source === 'demo' || o.source === 'import' ? o.source : 'none',
      ...(o.lastSync ? { lastSync: o.lastSync } : {}),
    },
    settings,
    voiceprints: arr(r.voiceprints),
    projects: arr<any>(r.projects).map((p) => ({ ...p, memberIds: arr<string>(p?.memberIds), weeklyReports: arr(p?.weeklyReports) })),
    meetings: arr<any>(r.meetings).map((m) => {
      // 2.1.0 起会议和项目多对多（projectIds）：旧数据只有 projectId，补成一项；projectId 始终是第一个关联项目
      const ids = [...new Set(arr<unknown>(m?.projectIds).filter((x) => typeof x === 'string' && x) as string[])];
      const projectIds = ids.length ? ids : (typeof m?.projectId === 'string' && m.projectId ? [m.projectId] : []);
      return {
        ...m,
        projectIds, projectId: projectIds[0] || '',
        attendeeIds: arr<string>(m?.attendeeIds), files: arr(m?.files), speakers: arr(m?.speakers), segments: arr(m?.segments),
        topics: arr(m?.topics), decisions: arr(m?.decisions), summaryLines: arr(m?.summaryLines), confirmations: arr(m?.confirmations), taskIds: arr(m?.taskIds),
      };
    }),
    tasks: arr<any>(r.tasks).map((t) => ({
      ...t,
      // 2.1.0 起任务可以不挂项目 / 会议（空串）
      projectId: typeof t?.projectId === 'string' ? t.projectId : '', meetingId: typeof t?.meetingId === 'string' ? t.meetingId : '',
      planItemId: typeof t?.planItemId === 'string' ? t.planItemId : '',
      objectionHistory: arr(t?.objectionHistory), progressLog: arr(t?.progressLog), events: arr(t?.events), reminders: obj(t?.reminders),
    })),
    notices: arr(r.notices),
    meId: typeof r.meId === 'string' && r.meId ? r.meId : base.meId,
    operatorId: typeof r.operatorId === 'string' && r.operatorId ? r.operatorId : base.operatorId,
    tokens: Object.fromEntries(Object.entries(obj(r.tokens)).filter(([, v]) => typeof v === 'string' && v).map(([k, v]) => [k, String(v)])),
    demoLoaded: r.demoLoaded === true,
    mobileOn: r.mobileOn === true,
    ...(typeof r.setupDoneAt === 'number' && r.setupDoneAt > 0 ? { setupDoneAt: r.setupDoneAt } : {}),
    ...(typeof obj(r.accountLink).userId === 'string' && obj(r.accountLink).userId && typeof obj(r.accountLink).personId === 'string' && obj(r.accountLink).personId
      ? { accountLink: { userId: String(obj(r.accountLink).userId).slice(0, 200), personId: String(obj(r.accountLink).personId).slice(0, 200), at: num(obj(r.accountLink).at, 0) } } : {}),
    ...(typeof r.cloudDirVer === 'string' && r.cloudDirVer ? { cloudDirVer: r.cloudDirVer.slice(0, 100) } : {}),
    ...(typeof obj(r.serve).deviceId === 'string' && /^[A-Za-z0-9_-]{16,64}$/.test(String(obj(r.serve).deviceId))
      ? { serve: {
        deviceId: String(obj(r.serve).deviceId),
        ...(typeof obj(r.serve).url === 'string' && /^https:\/\/[^\s/]+\/[a-z0-9]{16}$/.test(String(obj(r.serve).url)) ? { url: String(obj(r.serve).url) } : {}),
        ...(typeof obj(r.serve).account === 'string' && obj(r.serve).account ? { account: String(obj(r.serve).account).slice(0, 64) } : {}),
      } } : {}),
    ...(typeof obj(r.wecomDirSent).hash === 'string' && obj(r.wecomDirSent).hash
      ? { wecomDirSent: { hash: String(obj(r.wecomDirSent).hash).slice(0, 100), at: num(obj(r.wecomDirSent).at, 0) } } : {}),
    ...(obj(r.wecomBot).botId && typeof obj(r.wecomBot).botId === 'string'
      ? { wecomBot: { botId: String(obj(r.wecomBot).botId).slice(0, 200), enabled: obj(r.wecomBot).enabled === true } } : {}),
    nudges: Object.fromEntries(Object.entries(obj(r.nudges)).flatMap(([k, v]) => {
      const x = obj(v);
      return typeof x.at === 'number' && x.at > 0 && typeof x.by === 'string' && x.by
        ? [[k, { at: x.at, by: x.by, count: Math.max(1, Math.floor(num(x.count, 1))), ...(typeof x.since === 'number' ? { since: x.since } : {}) }]] : [];
    })),
  };
}

/** 路径片段只留安全字符（id 都是本模块生成的，这里是防御） */
const safeSeg = (s: string): string => String(s || '').replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 80) || '_';

export class MeetingMgmtStore {
  private cache: MmStoredState | null = null;
  /**
   * 工作台停掉后（应用退出、方案重载 / 升级换了新实例）不再落盘：旧实例还没退干净的后台活（模型调用回来、上传收尾）
   * 拿着自己的旧缓存整份写回，会把新实例写的内容盖掉（2.16.0）。重新用（reopen）时丢掉缓存、从磁盘重读。
   */
  private closed = false;
  close(): void { this.closed = true; this.cache = null; }
  reopen(): void { if (this.closed) { this.closed = false; this.cache = null; } }
  private cacheDir = '';

  constructor(
    private readonly dirOf: () => string = () => accountPath('meeting-mgmt'),
    private readonly onWarn?: (msg: string) => void,
  ) {}

  /** 数据根目录（换账号后自动换目录、丢缓存） */
  root(): string {
    const d = this.dirOf();
    if (d !== this.cacheDir) { this.cache = null; this.cacheDir = d; }
    mkdirSync(d, { recursive: true });
    return d;
  }

  statePath(): string { return join(this.root(), 'state.json'); }
  secretPath(): string { return join(this.root(), 'wecom-secret.txt'); }
  webhookPath(): string { return join(this.root(), 'wecom-webhook.txt'); }
  cloudAsrKeyPath(): string { return join(this.root(), 'cloud-asr-key.txt'); }
  botSecretPath(): string { return join(this.root(), 'wecom-bot-secret.txt'); }

  private sub(name: string, ...rest: string[]): string {
    const d = join(this.root(), name, ...rest);
    mkdirSync(d, { recursive: true });
    return d;
  }

  /** files/<meetingId>/（流水线的 workDir） */
  filesDir(meetingId: string): string { return this.sub('files', safeSeg(meetingId)); }
  /** task-files/<taskId>/（任务进展的附件，2.1.0） */
  taskFilesDir(taskId: string): string { return this.sub('task-files', safeSeg(taskId)); }
  voiceprintsDir(): string { return this.sub('voiceprints'); }
  uploadsDir(): string { return this.sub('uploads'); }
  demoDir(): string { return this.sub('demo'); }

  removeTaskFiles(taskId: string): void {
    try { rmSync(join(this.root(), 'task-files', safeSeg(taskId)), { recursive: true, force: true }); } catch { /* 删不掉不影响数据 */ }
  }

  /** 返回删干净了没有（Windows 上文件还被进程占着时删不掉）；root = 删哪个账号的（等流水线停下再删时换了账号也删对地方） */
  removeMeetingFiles(meetingId: string, root = this.root()): boolean {
    const d = join(root, 'files', safeSeg(meetingId));
    try { rmSync(d, { recursive: true, force: true }); } catch { /* 删不掉不影响数据 */ }
    return !existsSync(d);
  }

  /**
   * 清掉会议 / 任务已经不在了的 files/<id>、task-files/<id>（删会议时录音还被占着没删掉、删到一半应用退出）。
   * 只在确实读到过会议或任务时清：state.json 坏了读成空的时候不能把全部录音当孤儿删掉。
   */
  sweepOrphanFiles(meetingIds: string[], taskIds: string[]): void {
    if (!meetingIds.length && !taskIds.length) return;
    for (const [sub, ids] of [['files', meetingIds], ['task-files', taskIds]] as const) {
      const keep = new Set(ids.map(safeSeg));
      let names: string[] = [];
      try { names = readdirSync(join(this.root(), sub)); } catch { continue; }
      for (const n of names) if (!keep.has(n)) { try { rmSync(join(this.root(), sub, n), { recursive: true, force: true }); } catch { /* 下次再清 */ } }
    }
  }

  /** p 是否在 dir 之内（防止载荷里带来任意本机路径） */
  static isInside(dir: string, p: string): boolean {
    if (!p) return false;
    const rel = relative(resolve(dir), resolve(p));
    return !!rel && !rel.startsWith('..') && !isAbsolute(rel);
  }

  isInsideRoot(p: string): boolean { return MeetingMgmtStore.isInside(this.root(), p); }

  read(): MmStoredState {
    const file = this.statePath();
    if (!this.cache) this.cache = normalizeState(readJsonSafe<unknown>(file, null, this.onWarn));
    return this.cache;
  }

  /**
   * 在缓存上改，改完整份原子写回。fn 抛错时不落盘，并丢掉缓存 —— 下次从磁盘重读，
   * 磁盘上就是上一次提交的完整状态（每次提交都整份写），等于回滚了 fn 改到一半的内容。
   */
  update<T>(fn: (s: MmStoredState) => T): T {
    if (this.closed) throw new Error('meeting-mgmt store closed: workbench stopped');
    const cur = this.read();
    try {
      const out = fn(cur);
      if (cur.notices.length > MM_MAX_NOTICES) cur.notices = cur.notices.slice(-MM_MAX_NOTICES);
      writeJsonAtomic(this.statePath(), cur);
      return out;
    } catch (e) {
      this.cache = null;
      throw e;
    }
  }

  /** 整份替换（演示数据载入 / 清空） */
  replace(next: MmStoredState): void {
    if (this.closed) throw new Error('meeting-mgmt store closed: workbench stopped');
    this.root();
    const normalized = normalizeState(next);
    writeJsonAtomic(this.statePath(), normalized);
    this.cache = normalized;
  }

  /** 企微 Secret 的密文；没有返回 '' */
  readSecret(): string {
    const f = this.secretPath();
    try { return existsSync(f) ? readFileSync(f, 'utf-8').trim() : ''; } catch { return ''; }
  }

  writeSecret(sealed: string | null): void {
    const f = this.secretPath();
    if (!sealed) { try { unlinkSync(f); } catch { /* 本来就没有 */ } return; }
    writeFileAtomicSync(f, sealed, 0o600);
  }

  /** 群机器人 Webhook 地址的密文；没有返回 '' */
  readWebhook(): string {
    const f = this.webhookPath();
    try { return existsSync(f) ? readFileSync(f, 'utf-8').trim() : ''; } catch { return ''; }
  }

  writeWebhook(sealed: string | null): void {
    const f = this.webhookPath();
    if (!sealed) { try { unlinkSync(f); } catch { /* 本来就没有 */ } return; }
    writeFileAtomicSync(f, sealed, 0o600);
  }

  /** 在线语音识别接口的 API Key（系统加密后的密文） */
  readCloudAsrKey(): string {
    try { return readFileSync(this.cloudAsrKeyPath(), 'utf8').trim(); } catch { return ''; }
  }
  writeCloudAsrKey(sealed: string | null): void {
    const f = this.cloudAsrKeyPath();
    if (!sealed) { try { unlinkSync(f); } catch { /* 本来就没有 */ } return; }
    writeFileAtomicSync(f, sealed, 0o600);
  }

  /** 企业微信智能机器人 Secret 的密文（2.2.0）；没有返回 '' */
  readBotSecret(): string {
    const f = this.botSecretPath();
    try { return existsSync(f) ? readFileSync(f, 'utf-8').trim() : ''; } catch { return ''; }
  }
  writeBotSecret(sealed: string | null): void {
    const f = this.botSecretPath();
    if (!sealed) { try { unlinkSync(f); } catch { /* 本来就没有 */ } return; }
    writeFileAtomicSync(f, sealed, 0o600);
  }
}
