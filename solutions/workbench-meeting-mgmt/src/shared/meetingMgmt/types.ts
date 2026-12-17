/**
 * 会议智能管理工作台（workbench-meeting-mgmt）—— 主进程 / 渲染层 / 手机页共用的数据契约。
 * 需求：速腾《会议智能管理系统需求规格说明书（一期）V1.0》，设计与分工见 docs/meeting-mgmt-workbench.md。
 *
 * 约定：
 *   - 所有 id 都是字符串；时间一律毫秒时间戳（number），日期（截止日）用 'YYYY-MM-DD' 字符串。
 *   - 人员只来自组织（企微通讯录同步 / 演示组织），系统内不维护人员信息；角色按项目 / 会议产生。
 *   - 这个文件只放类型和常量，不放逻辑（主进程、渲染层、手机页都会引它）。
 */

// ─── 组织（企微通讯录）────────────────────────────────────────────────

export interface MmDept {
  id: string;
  name: string;
  parentId?: string;
  /** 部门负责人（企微 department_leader 的顺序）；任务下发给第一位 */
  leaderIds: string[];
}

export interface MmPerson {
  id: string;
  name: string;
  /** 主部门 */
  deptId: string;
  title?: string;
  /** 直属上级 */
  leaderId?: string;
  /** 企微 userid（演示组织里与 id 相同） */
  wecomUserId?: string;
  /** 手机号：企微群机器人按它 @ 本人（导入的通讯录表格里带，或管理员手动填） */
  mobile?: string;
  /** 企微账号是管理员手动填的（演示组织里自带的账号是编的，不能拿来 @；手动填过的可以） */
  wecomIdManual?: boolean;
  /** 离职（同步时企微里已经没有了）：保留历史数据，不能再被选 */
  left?: boolean;
}

export interface MmOrgSyncResult {
  at: number;
  by: string;
  /** import = 导入的通讯录表格（企微后台导出） */
  source: 'wecom' | 'demo' | 'import';
  /** 导入时给管理员的提醒（没有负责人的部门、手机号格式不对…） */
  warnings?: string[];
  added: string[];
  changed: string[];
  left: string[];
  error?: string;
}

export interface MmOrg {
  depts: MmDept[];
  people: MmPerson[];
  source: 'wecom' | 'demo' | 'import' | 'none';
  lastSync?: MmOrgSyncResult;
}

// ─── 设置 ─────────────────────────────────────────────────────────────

export interface MmWecomConfig {
  corpId: string;
  agentId: string;
  /** 密钥不出主进程：存在 safeStorage 里，这里只回「有没有配」 */
  hasSecret: boolean;
  /** 卡片按钮跳转的地址前缀（手机页的局域网 / 可信域名地址）；空 = 用手机页服务的局域网地址 */
  cardBaseUrl?: string;
  /**
   * 企微群机器人（群聊「消息推送」）：没有自建应用时把通知发进一个群并 @ 相关人。
   * 地址里的 key 等于凭据，存在 safeStorage 里，这里只回「有没有配」和打码后的样子
   */
  hasWebhook?: boolean;
  webhookMasked?: string;
  /**
   * 2.12.0：这份配置是「企业管理 → 企业微信」统一配置后下发到本机的（ver = 下发的版本）。
   * 有它时会议里不能改企业微信配置（Secret / 群机器人地址也不能查看），企业管理里改了自动跟上。
   */
  managed?: { ver: string; at: number; member?: string };
}

export interface MmSettings {
  /** 管理员（人员 id）；第一次打开时把当前身份设为管理员 */
  adminIds: string[];
  /** 除管理员外可新建项目的人（2.1.0 起所有人都能建项目，这一项不再使用，留着兼容旧数据） */
  projectCreatorIds: string[];
  /** 管理层（2.1.0）：和管理员一样能看全公司的看板（部门负责人只看自己负责的部门） */
  managerIds?: string[];
  /** 参数（需求 9.8） */
  confirmTimeoutHours: number; // 默认 24
  dueRemindDays: number; // 默认 1
  trackCycleDays: number; // 默认 7
  reportCycleDays: number; // 默认 7
  wecom: MmWecomConfig;
  /** AI 能力配置（需求 9.7）：提示词留空 = 内置 */
  ai: {
    /** local = 本机模型；agent = App 自带的 AI 服务；cloud = 自己填的在线语音识别接口（声纹都在本机算） */
    asr: 'local' | 'agent' | 'cloud';
    /** 本机转写用哪个模型：auto = 装了 FireRedASR2 且内存够用它，否则 SenseVoice */
    localAsrModel?: 'auto' | 'firered' | 'sensevoice' | 'whisper';
    /** 在线语音识别接口（API Key 加密单独存，这里只记有没有） */
    cloudAsr?: { provider: 'dashscope' | 'siliconflow' | 'openai' | 'custom'; baseUrl: string; model: string; hasKey: boolean };
    /** 本场参会人声纹比对的相似度下限（0~1） */
    voiceprintThreshold: number;
    planPrompt?: string;
    summaryPrompt?: string;
    organizePrompt?: string;
    /**
     * 转写术语表（热词，2026-12-04）：组织自己的指标名、仓号、班次、产品名等，一行一个（也可用逗号、顿号分隔）。
     * 交给大模型校对（「漏水率」→「漏扫率」「轻松」→「签收」）；没连上大模型时不生效。
     */
    glossary?: string;
  };
  /**
   * 部门默认下发人（2026-12-05）：通讯录里没有（可用的）负责人的部门，主持人 / 任务负责人在方案里手工选过人，
   * 保存或下发时记下来（部门 id → 员工 id），下次生成方案时这个部门默认下发给他。通讯录里有负责人的部门不记、不用。
   * 放在设置里：通讯录重新同步不会冲掉。
   */
  deptAssignees?: Record<string, string>;
}

export const MM_DEFAULT_SETTINGS: MmSettings = {
  adminIds: [],
  projectCreatorIds: [],
  managerIds: [],
  confirmTimeoutHours: 24,
  dueRemindDays: 1,
  trackCycleDays: 7,
  reportCycleDays: 7,
  wecom: { corpId: '', agentId: '', hasSecret: false },
  // 声纹认人门槛：2026-11-16 用真实 67 分钟会议录音实测，同一会议室不同人之间余弦最高 0.53、本人 0.67~0.77，取 0.55
  ai: { asr: 'local', voiceprintThreshold: 0.55 },
};

// ─── 声纹库 ───────────────────────────────────────────────────────────

export interface MmVoiceprint {
  personId: string;
  /** 个保法单独同意：授权人（= 本人）和授权时间 */
  consentAt: number;
  enrolledAt: number;
  /** CAM++ 192 维，已归一化（只装了 ERes2NetV2 时为空数组） */
  vector: number[];
  /** ERes2NetV2 192 维，已归一化（2026-11-17 起采集时装了这个模型就一起算；没有 = 旧声纹，建议重录） */
  vector2?: number[];
  sampleSeconds: number;
  /**
   * 用本人确认过的会议发言自动补充声纹：2026-11-17 起采集同意里已包含，采集时写 true；本人可在声纹库关掉（= false，已补的样本一并删除，重录也保持关）。
   * 缺省（之前采的，当时的同意里没有这一项）= 不补，本人可在声纹库打开。
   */
  autoLearn?: boolean;
  autoLearnAt?: number;
  /** 从本人确认过的会议里补充的样本（最近的在前，最多 MM_VOICEPRINT_MAX_EXTRA 条）：认人时取各样本里最像的那个 */
  extra?: MmVoiceprintSample[];
  /** 授权人（声纹的主人本人；管理员代为采集时也记本人，表示管理员已取得本人同意） */
  consentBy?: string;
  /** 采集人（谁点的提交：本人自采 = 本人；管理员代采 = 管理员） */
  collectedBy?: string;
  /** 采集录音的质量摘要（有效语音时长、信噪比…），只给界面看 */
  quality?: MmVoiceprintQuality;
}

/** 声纹采集录音的质量摘要 */
export interface MmVoiceprintQuality {
  /** 有效语音秒数 */
  speechSec: number;
  /** 人声与底噪的差（dB），越大越干净 */
  snrDb: number;
  /** 人声电平（dB，越接近 0 越响） */
  levelDb: number;
  /** 前后两半的相似度（像不像同一个人） */
  halfSim?: number;
}

/** 新采集的声纹和别人已有的声纹相似到这个程度（余弦）就拒收：多半是录成了别人的声音 */
export const MM_ENROLL_CONFLICT_SIM = 0.85;

export interface MmVoiceprintSample {
  meetingId: string;
  at: number;
  seconds: number;
  vector?: number[];
  vector2?: number[];
}

/** 每人最多保留几条会议补充样本 */
export const MM_VOICEPRINT_MAX_EXTRA = 5;

// ─── 项目 ─────────────────────────────────────────────────────────────

export type MmProjectStatus = 'active' | 'closing' | 'archived';

export interface MmReportStats {
  total: number;
  done: number;
  cancelled: number;
  overdue: number;
  onTime: number;
  late: number;
  /** 0~100 */
  completionRate: number;
}

export interface MmReport {
  id: string;
  kind: 'weekly' | 'summary';
  generatedAt: number;
  /** 周报的统计区间 */
  periodFrom?: number;
  periodTo?: number;
  /** Markdown 正文 */
  markdown: string;
  /** 确定性统计（总结 / 周报里的数字以这里为准，不让模型编） */
  stats: MmReportStats;
  editedAt?: number;
  approvedAt?: number;
  approvedBy?: string;
}

export interface MmCloseCheckItem {
  kind: 'meeting' | 'task' | 'objection';
  id: string;
  title: string;
  reason: string;
}

export interface MmProject {
  id: string;
  name: string;
  desc: string;
  ownerId: string;
  memberIds: string[];
  status: MmProjectStatus;
  createdAt: number;
  createdBy: string;
  /** 最近一次结项检查（不通过时列出未完成事项） */
  closeCheck?: { at: number; ok: boolean; items: MmCloseCheckItem[] };
  summary?: MmReport;
  weeklyReports: MmReport[];
  archivedAt?: number;
}

// ─── 会议与纪要 ───────────────────────────────────────────────────────

export type MmMeetingSource = 'offline' | 'tencent' | 'zoom';

/** 纪要状态（需求 7.2） */
export type MmMeetingStatus =
  | 'pending_upload' // 待上传
  | 'processing' // 处理中（提取音轨、转写、识别、整理）
  | 'failed' // 失败
  | 'pending_assign' // 待指认
  | 'pending_confirm' // 待确认
  | 'pending_review' // 待终审
  | 'finalized' // 已定稿（纪要锁定，等主持人选生成任务 / 无需）
  | 'ended' // 已结束（无需生成任务）
  | 'pending_owner' // 待指定任务负责人（AI 已生成方案）
  | 'plan_confirm' // 方案待确认
  | 'dispatched'; // 已派发

export type MmFileKind = 'audio' | 'video' | 'transcript';

export interface MmMeetingFile {
  id: string;
  name: string;
  kind: MmFileKind;
  size: number;
  /** 拷进工作台数据目录后的路径 */
  path: string;
  uploadedAt: number;
}

/**
 * 转写时间轴上每份音视频原文件占哪一段（多文件首尾相接转写；按段导出时据此回到原文件截取）。
 * offsetSec / durationSec 是转写用的音轨解出来的实际长度，不是文件头里写的时长。
 */
export interface MmAudioSpan { fileId: string; offsetSec: number; durationSec: number }

export type MmProcessStage = 'extract' | 'transcribe' | 'diarize' | 'parse' | 'organize' | 'done';

export interface MmProcessState {
  stage: MmProcessStage;
  /** 0~100 */
  progress: number;
  startedAt?: number;
  finishedAt?: number;
  error?: string;
  log: Array<{ at: number; text: string }>;
  /** 排队中（同一时间只跑一场会议的处理，其余排队、轮到了自动开始） */
  queued?: boolean;
  /** 主持人取消了处理 */
  cancelled?: boolean;
  /** 重新转写没成功（失败 / 取消 / 中断），已恢复成重转前的结果 */
  restoredAt?: number;
  /** 谁开始的这次处理（上传 / 重试 / 重新转写的人）：转写完成 / 失败时通知他 */
  by?: string;
}

/** 识别出来的一位发言人（声纹聚类 / 文字记录昵称） */
export interface MmSpeakerSlot {
  label: string; // 'S1' / 文字记录里的昵称
  personId?: string; // 识别 / 指认到的员工
  matchedBy?: 'voiceprint' | 'nickname' | 'manual';
  score?: number;
  /** 一小段音频（给主持人试听后指认）：工作台数据目录里的 wav 绝对路径 */
  clipPath?: string;
  /**
   * 不是员工（主持人标的）：external = 外部人员（客户 / 嘉宾，称呼在 externalName）；ignored = 无效 / 杂音。
   * 这两种不用确认、不挡流程、不参与声纹学习；有 kind 时没有 personId。
   */
  kind?: 'external' | 'ignored';
  externalName?: string;
  markedBy?: string;
  markedAt?: number;
  /**
   * 分不清是谁的零散短句（2026-12-04）：声音太短、和本场谁都不像，系统不敢归给任何一组，可能来自不同的人。
   * 编号排在最后；界面提示主持人逐段试听、在纪要里逐段改，都是杂音就整组标无效。
   */
  uncertain?: boolean;
}

export interface MmSegment {
  id: string;
  /** 秒 */
  start: number;
  end: number;
  speakerLabel: string;
  text: string;
  /** 原始转写（发言人改过后保留原文） */
  originalText?: string;
  editedBy?: string;
  editedAt?: number;
  /** 主持人把这段改给了别人：识别时的发言人标签（只记第一次） */
  originalSpeakerLabel?: string;
  topicId?: string;
  /** 发言人说「这段不是我」：退回主持人处理（改发言人或确认就是他），处理前不算进他的确认、不拿来学声纹 */
  disputed?: { by: string; at: number; note?: string };
}

export interface MmTopic {
  id: string;
  title: string;
  segmentIds: string[];
}

export interface MmDecision {
  id: string;
  text: string;
  segmentIds: string[];
}

export interface MmConfirmation {
  personId: string;
  status: 'pending' | 'confirmed';
  /** 发出「发言待确认」的时间（超时催办从这里起算；被退回时更新为退回时间） */
  requestedAt?: number;
  confirmedAt?: number;
  /** 最近一次催办（超时催办不改状态） */
  remindedAt?: number;
  /** 被主持人退回 */
  returnedAt?: number;
  returnNote?: string;
  /** 主持人改过这个人的发言（改发言人 / 改文字）就加 1；确认时带上看到的版本，对不上就要先刷新再确认 */
  rev?: number;
  /** 本人已离职：主持人代确认或跳过（记谁、什么时候） */
  proxy?: { by: string; at: number; mode: 'confirm' | 'skip'; note?: string };
}

export interface MmPlanItem {
  id: string;
  deptId: string;
  /** 执行事项 */
  title: string;
  /** 交付标准 */
  standard: string;
  /** 建议 / 设定的完成时间 'YYYY-MM-DD' */
  due: string;
  /** 开始日期（2.6.2，'YYYY-MM-DD'，可不填 = 下发当天）：下发时带到任务上，甘特图从这天画起 */
  start?: string;
  decisionId?: string;
  /** 下发给谁：不填 = 责任部门在通讯录里的第一位负责人；部门没设负责人、或要交给别人时由任务负责人指定（组织里任何在职的人） */
  assigneeId?: string;
  /**
   * 这项任务归哪个项目（2.1.0 起，一个任务最多挂一个项目）：undefined = 默认（会议关联的第一个项目）；'' = 不挂项目；
   * 只能选会议关联的项目之一
   */
  projectId?: string;
  /**
   * 执行建议（任务清单最后一列；2.14.0 叫「行动计划」，2.15.0 用户改名）：几条具体做法，一行一条（「1. …」）。
   * 生成方案时 AI 写好；手动编辑、会议助手都能改；下发时随任务带给接收人。
   * 2.15.0 删掉了原来的「AI分析建议」（support：按钮 + 弹窗、助手整批生成、新建任务里的 AI 生成）——旧数据里的 support 不再读
   */
  actions?: string;
}

export interface MmPlan {
  generatedAt: number;
  /** 方案概述（Markdown） */
  summary: string;
  /** 第一位任务负责人（兼容旧数据；新代码一律用 ownerIds） */
  ownerId?: string;
  /** 任务负责人（主持人指定，可以多位）：其中任何一位都能编辑 / 确认方案；派发出的每个任务都归这几位负责 */
  ownerIds?: string[];
  items: MmPlanItem[];
  confirmedAt?: number;
}

export interface MmMeeting {
  id: string;
  /**
   * 第一个关联项目（兼容旧代码；没关联项目时是空串）。2.1.0 起会议和项目多对多、可以不挂项目：
   * 判断「属于哪些项目」一律用 projectIds（rules.ts::meetingProjectIds），改关联用 rules.ts::setMeetingProjects（两项一起维护）
   */
  projectId: string;
  /** 关联的项目（0 个或多个，2.1.0 起；读的时候一律用 rules.ts::meetingProjectIds，旧数据没有这一项时取 projectId） */
  projectIds?: string[];
  title: string;
  time: number;
  source: MmMeetingSource;
  hostId: string;
  attendeeIds: string[];
  createdBy: string;
  createdAt: number;
  /** 最近一次编辑 / 状态变更时间（排序「最近更新」用） */
  updatedAt?: number;
  status: MmMeetingStatus;
  files: MmMeetingFile[];
  process?: MmProcessState;
  speakers: MmSpeakerSlot[];
  segments: MmSegment[];
  topics: MmTopic[];
  decisions: MmDecision[];
  /** 正式纪要的 3 行摘要（企微卡片用） */
  summaryLines: string[];
  confirmations: MmConfirmation[];
  /** 进入待终审的时间 */
  reviewStartedAt?: number;
  finalizedAt?: number;
  finalizedBy?: string;
  /** 已定稿后主持人的选择 */
  taskDecision?: 'generate' | 'none';
  plan?: MmPlan;
  taskIds: string[];
  /** 时长（秒），处理完后填 */
  durationSec?: number;
  /** 2.0.13 起：转写时间轴上每份音视频文件的起点与长度（按发言导出录音时映射回原文件）；之前处理的会议没有 */
  audioTimeline?: MmAudioSpan[];
  /** 处理这场会议时用的声纹认人门槛（会议补充声纹只取不低于它的声纹匹配） */
  voiceprintThreshold?: number;
  /** 用过的最大发言人编号（S 后面的数）：新开标签不重用已经出现过的编号 */
  labelSeq?: number;
  /** 发过的确认版本号的最大值（只增不减）：重新转写后新的确认从它往上编，转写前打开的旧页面不能确认没看过的新内容 */
  confirmRevSeq?: number;
  /** 发言人改过之后，议题 / 决议 / 摘要可能还写着原来的人：提示主持人「AI 重新整理」 */
  minutesStale?: { at: number; by?: string };
  /** 主持人亲手改过决议 / 摘要（AI 重新整理或重新处理后清掉）：改发言人时不再自动替换纪要里的人名，只标「需要重新整理」 */
  minutesHandEdited?: boolean;
  /** 重新转写前的结果：重转失败 / 取消 / 中断时原样恢复，成功后丢掉 */
  reprocessBackup?: MmMeetingBackup;
}

/** 重新转写前的纪要快照（只在处理中存在） */
export type MmMeetingBackup = Pick<MmMeeting,
  'status' | 'speakers' | 'segments' | 'topics' | 'decisions' | 'summaryLines' | 'confirmations' | 'attendeeIds'
  | 'reviewStartedAt' | 'durationSec' | 'voiceprintThreshold' | 'labelSeq' | 'minutesStale'>;

// ─── 任务、异议 ───────────────────────────────────────────────────────

/** 任务状态（需求 7.3）；逾期是标记不是状态 */
/** accepting = 验收中（2.16.0：执行人标记完成后等任务负责人验收；通过 → done，不通过 → in_progress） */
export type MmTaskStatus = 'to_accept' | 'not_started' | 'in_progress' | 'accepting' | 'done' | 'cancelled';

/** 异议处理阶段（任务处于异议处理中时） */
export type MmObjectionStage = 'review' | 'dept_reply' | 'arbitration' | 'resolved';

export interface MmObjection {
  id: string;
  /** 接收时叫「提出异议」，执行中叫「申请变更」，同一套流程 */
  kind: 'objection' | 'change';
  target: 'content' | 'time' | 'requirement';
  reason: string;
  suggestion: string;
  /** 建议的新截止日（时间类异议） */
  suggestedDue?: string;
  raisedBy: string;
  raisedAt: number;
  /** 发起前的任务状态（接受驳回 / 维持原方案时回到这里） */
  prevStatus: MmTaskStatus;
  stage: MmObjectionStage;
  review?: { by: string; at: number; decision: 'adopt' | 'reject'; note: string };
  arbitration?: { by: string; at: number; decision: 'keep' | 'adjust'; note: string };
  outcome?: 'adopted' | 'accepted_reject' | 'kept' | 'adjusted' | 'cancelled';
  resolvedAt?: number;
}

/** 任务进展里的附件（2.1.0）：存在运行会议管理的这台电脑上，任务自己的附件目录里 */
export interface MmAttachment {
  id: string;
  /** 原文件名（显示用） */
  name: string;
  size: number;
  /** 图片直接显示缩略图，其它按文件下载 / 打开 */
  kind: 'image' | 'file';
  /** 附件目录里的落盘文件名（不含路径） */
  file: string;
}

/** 进展的审批结果（2.1.0：员工交的进展要部门负责人审批） */
export interface MmProgressReview {
  result: 'approved' | 'rejected';
  by: string;
  at: number;
  /** 驳回原因（驳回必填） */
  reason?: string;
}

export interface MmProgressLog {
  at: number;
  by: string;
  status: MmTaskStatus;
  percent: number;
  note: string;
  /** 2.1.0 起：这条进展的编号、附件、链接；要审批的进展还带提交时间和审批结果 */
  id?: string;
  attachments?: MmAttachment[];
  links?: string[];
  /** 员工提交的时间（审批通过后才写进来，at 是生效时间） */
  submittedAt?: number;
  review?: MmProgressReview;
}

/** 等审批 / 被驳回的一次进展提交（员工交的进展：通过后才写进 progressLog、改任务进度） */
export interface MmProgressSubmission {
  id: string;
  at: number;
  by: string;
  /** progress = 更新进度；complete = 标记完成 */
  kind: 'progress' | 'complete';
  status: MmTaskStatus;
  percent: number;
  note: string;
  attachments: MmAttachment[];
  links: string[];
  /** 被驳回的才有 */
  review?: MmProgressReview;
}

export interface MmTaskEvent {
  at: number;
  by: string;
  /** created / accepted / progress / done / objection_raised / review_adopt / review_reject / reply_accept / escalated / arbitrate_keep / arbitrate_adjust / cancelled / adjusted */
  action: string;
  note?: string;
}

export interface MmTask {
  id: string;
  /** 所属项目（2.1.0 起可以不挂：空串）；建好后能改关联 */
  projectId: string;
  /** 来自哪场会议（2.1.0 起可以没有：在任务页直接建的任务是空串）；建好后能改关联 */
  meetingId: string;
  /** 来自执行方案的哪一项（直接建的任务是空串） */
  planItemId: string;
  deptId: string;
  /** 部门负责人（接收人） */
  assigneeId: string;
  /** 第一位任务负责人（兼容旧数据；判断权限 / 发通知一律用 ownerIds） */
  ownerId: string;
  /** 任务负责人（可多位，来自方案）：任何一位都能复核异议；完成 / 进度更新 / 逾期都通知每一位 */
  ownerIds?: string[];
  title: string;
  standard: string;
  due: string;
  /** 开始日期（2.1.1，YYYY-MM-DD）：在任务页直接建任务时选；方案派发的、老数据没有。任务天数 = 截止 − 开始 + 1（含首尾两天） */
  start?: string;
  status: MmTaskStatus;
  percent: number;
  createdAt: number;
  /** 谁建的（在任务页直接建的任务；方案派发的没有这一项） */
  createdBy?: string;
  /**
   * 部门负责人：接下这个任务的人（2.1.0 起任务上三个角色：任务负责人派活验收、部门负责人接活 / 转给员工 / 审批员工的进展、
   * 执行人 assigneeId 干活交进展）。部门负责人没转给别人时执行人就是他自己。旧任务没有这一项：rules.ts::taskDeptLead 推出来
   */
  deptLeadId?: string;
  /** 员工交的、等部门负责人审批的进展（同一时间只有一条；再交就替换） */
  pendingProgress?: MmProgressSubmission;
  /** 被驳回的进展（留着给提交的人看原因） */
  rejectedProgress?: MmProgressSubmission[];
  /** 执行建议（2.14.0 叫行动计划；从方案带过来，一行一条）。2.15.0 起不再有「AI分析建议」（support） */
  actions?: string;
  acceptedAt?: number;
  doneAt?: number;
  /** 处理中的异议（没有 = 不在异议处理中） */
  objection?: MmObjection;
  objectionHistory: MmObjection[];
  progressLog: MmProgressLog[];
  events: MmTaskEvent[];
  /** 提醒记录（只发提醒，不改状态） */
  reminders: { weeklyAt?: number; dueAt?: number; overdueAt?: number };
}

// ─── 消息中心与待办 ───────────────────────────────────────────────────

/** 推送事件（需求 6.8 推送事件清单，外加「任务已完成」通知任务负责人） */
export type MmNoticeType =
  | 'speech_confirm' // 发言待确认
  | 'speech_remind' // 未确认催办
  | 'minutes_review' // 纪要待终审
  | 'minutes_final' // 正式纪要已生成
  | 'plan_confirm' // 方案待确认
  | 'task_new' // 新任务待接收
  | 'task_progress_remind' // 进度更新提醒
  | 'task_due_remind' // 到期提醒
  | 'task_overdue' // 逾期提醒
  | 'objection_review' // 异议待复核
  | 'plan_adjusted' // 调整后方案待确认
  | 'arbitration' // 待裁决
  | 'arbitration_result' // 裁决结果
  | 'progress_report' // 进度汇总报告
  | 'summary_review' // 总结报告待审核
  | 'project_archived' // 项目已归档
  | 'task_done' // 任务已完成（通知任务负责人）
  | 'task_progress' // 任务进度有更新（通知任务负责人）
  | 'speech_dispute' // 发言人标记「这段不是我」（通知主持人）
  | 'transcribe_done' // 会议录音转写完成（通知上传人和主持人；要他本人确认 / 终审时并进那条通知，不单发）
  | 'transcribe_failed' // 会议录音转写失败（通知上传人和主持人）
  | 'nudge' // 催办（派发人在首页「待跟进」里手动催对方处理）
  | 'meeting_upload' // 别人建的会议指定你当主持人，会后要你上传录音 / 文字记录
  | 'summary_failed' // 结项后总结报告没生成出来（通知项目负责人去重新生成）
  | 'progress_review' // 员工交了进展，待部门负责人审批（2.1.0）
  | 'progress_result' // 进展审批结果（通过 / 驳回，通知提交的人）
  | 'host_changed'; // 原主持人离职，你被指定为这场会议的主持人（2.16.0）

export type MmLinkKind = 'meeting' | 'meeting_plan' | 'task' | 'project' | 'project_summary' | 'report';

export interface MmLink {
  kind: MmLinkKind;
  id: string;
  /** 会议纪要页定位到某段 / 报告 id 等 */
  anchor?: string;
}

export interface MmNotice {
  id: string;
  at: number;
  to: string;
  type: MmNoticeType;
  title: string;
  /** 企微卡片只放摘要，长文在系统内看 */
  summary: string;
  link: MmLink;
  read: boolean;
  /**
   * 企微推送结果。maybeSent = 经转发发送时通道中途断了、可能已经发出（「全部重发」不重发它，要人先确认）；
   * final = 不是发送故障（演示组织里的人、通讯录里没有企微账号）：不算进「N 条通知没发出去」
   */
  wecom?: { sentAt?: number; error?: string; maybeSent?: boolean; final?: boolean };
}

export type MmTodoType =
  | 'assign_speaker' // 待指认（主持人）
  | 'confirm_speech' // 待确认发言（发言人）
  | 'review_minutes' // 待终审（主持人）
  | 'decide_tasks' // 已定稿待选择生成任务 / 无需（主持人）
  | 'assign_owner' // 待指定任务负责人（主持人）
  | 'confirm_plan' // 待确认方案（任务负责人）
  | 'accept_task' // 待接收任务（部门负责人）
  | 'update_progress' // 待更新进度（部门负责人，逾期 / 本周未更新）
  | 'do_task' // 我接收的任务（部门负责人：已接收、未完成、还不到催进度的时候）
  | 'review_objection' // 待复核异议（任务负责人）
  | 'dept_reply' // 异议被驳回待回应（部门负责人）
  | 'arbitrate' // 待裁决（项目负责人）
  | 'review_report' // 待审核总结报告（项目负责人）
  | 'retry_process' // 处理失败待重试（主持人）
  | 'resolve_dispute' // 发言人说「这段不是我」待处理（主持人）
  | 'proxy_confirm' // 已离职的发言人还没确认，待代确认或跳过（主持人）
  | 'upload_files' // 会议开过了还没上传录音 / 文字记录（主持人）
  | 'regen_report' // 结项后总结报告没生成出来，待重新生成（项目负责人）
  | 'review_progress' // 员工交的进展待审批（部门负责人，2.1.0）
  | 'change_host'; // 主持人已离职，会议没人推进，待更换主持人（管理员 / 创建人 / 项目负责人，2.16.0）

export interface MmTodo {
  id: string;
  type: MmTodoType;
  title: string;
  subtitle: string;
  /** 紧急：待裁决、逾期；今天：今天到期 / 超时；其余本周 */
  urgency: 'urgent' | 'today' | 'week';
  /** 等了多久 / 还剩多久的提示（「已等待 1 天」「剩 6 小时」「逾期 2 天」） */
  hint?: string;
  link: MmLink;
  at: number;
  group: 'meeting' | 'task' | 'project';
  /** 属于哪个项目 / 哪场会议（首页按项目、会议筛选用；项目类待办没有会议） */
  projectId?: string;
  projectName?: string;
  meetingId?: string;
  meetingTitle?: string;
}

/**
 * 待跟进（我派发出去、等别人处理的事）：
 * 主持人 → 发言人确认发言、任务负责人确认方案；任务负责人 → 部门负责人接收任务 / 更新进度 / 回应异议驳回。
 */
export type MmFollowupType =
  | 'speech_confirm' // 等发言人确认发言（我是主持人）
  | 'plan_confirm' // 等任务负责人确认执行方案（我是主持人）
  | 'accept_task' // 等部门负责人接收任务（含调整后的任务）（我是任务负责人）
  | 'dept_reply' // 我驳回了异议，等部门负责人接受驳回或提交裁决（我是任务负责人）
  | 'task_overdue' // 任务逾期（我是任务负责人）
  | 'task_progress'; // 快到期 / 一个跟踪周期没更新进度（我是任务负责人）

export interface MmFollowup {
  /** `${type}:${会议或任务 id}`，催办记录按它存 */
  id: string;
  type: MmFollowupType;
  title: string;
  /** 卡在哪一步、等谁 */
  subtitle: string;
  /** 等谁处理（在职的人） */
  targets: Array<{ id: string; name: string }>;
  urgency: MmTodo['urgency'];
  /** 「已等待 2 天」「逾期 3 天」 */
  hint: string;
  since: number;
  link: MmLink;
  projectId: string;
  projectName: string;
  meetingId?: string;
  meetingTitle?: string;
  /** 最近一次催办（谁、什么时候、一共催了几次） */
  nudge?: { at: number; byName: string; count: number };
  /** 冷却中：这个时间之后才能再催 */
  nextNudgeAt?: number;
}

/** 催办记录（按待跟进 id） */
export interface MmNudgeRecord {
  at: number;
  by: string;
  count: number;
  /** 催的是哪一轮（待跟进的起算时间）：对方处理过、事情又回来时是新的一轮，次数和冷却重新算 */
  since?: number;
}
/** 同一件事两次催办至少隔多久（几个任务负责人共用，避免对方被连着催） */
export const MM_NUDGE_COOLDOWN_MS = 60 * 60 * 1000;

// ─── 视图模型（invoke 的返回）─────────────────────────────────────────

export interface MmMe {
  person: MmPerson | null;
  isAdmin: boolean;
  /** 2.1.0 起所有人都能建项目（在职就是 true） */
  canCreateProject: boolean;
  /** 管理层（2.1.0） */
  isManager?: boolean;
  /** 能不能看看板（管理员 / 管理层看全公司，部门负责人看自己负责的部门） */
  canSeeBoard?: boolean;
  /**
   * 组织数据范围（2.7.0）：公司管理员在「组织工作台管理 → 工作台权限」里限了这个人能看哪些数据时才有。
   * scopes：self 自己的 ｜ dept 本部门的 ｜ dept_tree 本部门及下级部门的 ｜ project 自己参与的（已去掉被更大一档盖住的）；
   * via：account 登录账号的判定 ｜ member 对上了公司成员 ｜ unmatched 对不上公司成员（按「自己的」）｜ expired 超过 7 天没和服务端核对上（按「自己的」）。
   */
  dataScope?: { scopes: MmOrgDataScope[]; via: 'account' | 'member' | 'unmatched' | 'expired' };
  /**
   * 能进的页签（2.9.0）：在组织里由「企业管理 → 工作台权限」决定时才有（首页恒在）；没有这个字段 = 按原来的规则
   * （设置看 isAdmin，看板看 canSeeBoard）。
   */
  orgPages?: Array<'home' | 'meetings' | 'tasks' | 'projects' | 'board' | 'settings'>;
}

export type MmOrgDataScope = 'self' | 'dept' | 'dept_tree' | 'project' | 'all';

export interface MmTaskView extends MmTask {
  overdue: boolean;
  overdueDays: number;
  projectName: string;
  meetingTitle: string;
  deptName: string;
  assigneeName: string;
  ownerName: string;
  /** 每位任务负责人（= 派发人）的 id、名字和部门：任务页按派发人筛选、任务表「任务负责人」列用；老版本主进程不带（deptName 2.0.46 起才有） */
  owners?: Array<{ id: string; name: string; deptName?: string }>;
  /** 部门负责人（2.1.0 三个角色：接活、转给员工、审批员工的进展）；assigneeName / deptName 是执行人 */
  deptLeadId?: string;
  deptLeadName?: string;
  deptLeadDeptName?: string;
  /** 有员工交的进展在等审批 */
  pendingReview?: boolean;
}

/** people.list 的返回（不含已离职） */
export interface MmPeople {
  depts: MmDept[];
  people: MmPerson[];
}

/** meeting.list 的卡片 */
export interface MmMeetingCard {
  id: string;
  title: string;
  projectName: string;
  time: number;
  /** 最近一次编辑 / 操作时间（ms） */
  updatedAt?: number;
  status: MmMeetingStatus;
  /** 这场会议上有当前身份的待办 */
  needsMe: boolean;
  /** 待确认：「已确认 3/5」；处理中：当前阶段（转写中 / 识别发言人 / 整理中…） */
  confirmText?: string;
  projectId?: string;
  source?: MmMeetingSource;
  hostId?: string;
  hostName?: string;
  /** 当前身份能否删除这场会议（项目未归档，且为主持人 / 创建人 / 项目负责人 / 管理员） */
  canDelete?: boolean;
  /** 已派发的关联任务数（删除确认提示用） */
  taskCount?: number;
  /** 关联的项目（2.1.0 起可以没有、可以多个；projectName 是它们的名字用顿号连起来） */
  projectIds?: string[];
  /** 处理中（2.3.0）：进度 0~100；排队时 queued + 前面还有几场 */
  progress?: number;
  queued?: boolean;
  queueAhead?: number;
}

/** meeting.get 的返回 */
export interface MmMeetingDetail {
  meeting: MmMeeting;
  projectName: string;
  projectStatus: MmProjectStatus;
  /** 关联的项目（2.1.0 起可以没有、可以多个） */
  projects?: Array<{ id: string; name: string; status: MmProjectStatus }>;
  names: Record<string, { name: string; deptName: string; left?: boolean }>;
  /**
   * myLabels：当前身份在这场会议里对应的发言人标签（S1 / 昵称；声纹识别和手动指认都算）；
   * confirmRev：当前身份确认记录的版本（确认时带上，主持人改过就要先刷新）
   */
  my: { isHost: boolean; isSpeaker: boolean; isPlanOwner: boolean; myLabels: string[]; confirmRev?: number };
  confirm: { done: number; total: number };
  tasks: MmTaskView[];
  /** 部门 id → 名称（方案条目显示用） */
  deptNames?: Record<string, string>;
  /**
   * 部门 id → 默认下发给谁：通讯录里的第一负责人；没有可用负责人时是上次给这个部门手工选的人（remembered = true）；
   * 都没有为 null
   */
  deptLeaders?: Record<string, { id: string; name: string; remembered?: boolean } | null>;
  /** AI 方案正在生成 */
  planGenerating?: boolean;
  /** 处理排队：前面还有几场（0 = 正在处理或马上开始） */
  queue?: { ahead: number };
  /** 被发言人标为「不是我」、还没处理的段数 */
  disputes?: number;
  /** 当前身份在这场会议上能做的操作 */
  can?: {
    upload: boolean; retry: boolean; assign: boolean; edit: boolean; confirm: boolean; review: boolean;
    decide: boolean; setOwner: boolean; editPlan: boolean; confirmPlan: boolean;
    /** 取消正在跑 / 排队的处理（主持人） */
    cancel?: boolean;
    /** 替已离职的发言人代确认 / 跳过（主持人） */
    proxy?: boolean;
    /** 主持人离职了，能换主持人（2.16.0） */
    changeHost?: boolean;
  };
}

export interface MmHomeView {
  me: MmMe;
  greetingName: string;
  counts: { todos: number; dueToday: number; overdue: number; unread: number };
  todos: MmTodo[];
  myTasksThisWeek: MmTaskView[];
  projects: Array<{ id: string; name: string; status: MmProjectStatus; done: number; total: number; overdue: number; ownerName: string }>;
  recentMeetings: Array<{ id: string; title: string; projectName: string; status: MmMeetingStatus; time: number }>;
  notices: MmNotice[];
  /** 待跟进：我派发出去、等别人处理的事 */
  followups: MmFollowup[];
  /** 我的项目：项目 → 会议 → 任务 三级树 */
  projectTree: MmTreeProject[];
}

/** 「我的项目」树：任务（第三级） */
export interface MmTreeTask {
  id: string;
  title: string;
  status: MmTaskStatus;
  percent: number;
  due: string;
  overdue: boolean;
  overdueDays: number;
  assigneeName: string;
  ownerNames: string;
  deptName: string;
  /** 我接收的 */
  mine: boolean;
  /** 我派发的（我是任务负责人） */
  byMe: boolean;
  objectionStage?: MmObjectionStage;
  /** 最近一次进度更新（没更新过 = 接收 / 下发时间） */
  lastProgressAt: number;
  doneAt?: number;
  /** 一句话说明：现在卡在哪、等谁 */
  note: string;
}

/** 「我的项目」树：会议（第二级） */
export interface MmTreeMeeting {
  id: string;
  title: string;
  time: number;
  status: MmMeetingStatus;
  hostName: string;
  isHost: boolean;
  /** 这场会派发的任务（不含已删除）：完成 / 总数 / 逾期 */
  done: number;
  total: number;
  overdue: number;
  note: string;
  tasks: MmTreeTask[];
}

/** 「我的项目」树：项目（第一级） */
export interface MmTreeProject {
  id: string;
  name: string;
  status: MmProjectStatus;
  ownerName: string;
  isOwner: boolean;
  /** 全项目任务（不含已删除）完成 / 总数 / 逾期 */
  done: number;
  total: number;
  overdue: number;
  note: string;
  meetings: MmTreeMeeting[];
  /** 会议我看不到的任务（只有任务本身和我有关） */
  otherTasks: MmTreeTask[];
}

/** 本机语音模型后台下载状态（由主进程持久维护，切换页面不重置） */
export interface MmModelDownloadState {
  activeId: string | null;
  queue: string[];
  percent: number | null;
  line: string;
  error: string;
  updatedAt: number;
}

/** 工作台事件（WORKBENCH_MM_EVENT）：数据变了让界面刷新；处理进度；手机页服务状态；模型后台下载进度 */
export type MmEvent =
  | { type: 'changed'; scope: 'all' | 'org' | 'settings' | 'project' | 'meeting' | 'task' | 'notice'; id?: string }
  | { type: 'process'; meetingId: string; stage: MmProcessStage; progress: number; text?: string }
  | { type: 'mobile'; running: boolean; url?: string }
  | { type: 'model_download'; status: MmModelDownloadState };

/** 统一动作通道：invoke(action, payload) → 结果 / 抛中文错误 */
export interface MmInvokeRequest {
  action: string;
  payload?: unknown;
}

// ─── 2.2.0 智能体助手（assist.*） ─────────────────────────────────────────
// 规矩：
//   1. 只出草稿 / 建议，从不改数据；要改状态，界面把草稿给人看过、点确认后走原来的动作（task.progress、followup.nudge…），
//      所以权限与原来完全一致：每个 assist 动作的权限 = 它所服务的那个原动作的权限。
//   2. 数字、排序、日期由代码算；模型只写叙述。引用原话必须能在原文里逐字找到（找不到的引用丢掉）。
//   3. 模型不可用：纯代码能算的部分照常返回，要模型的部分抛中文错误「AI 暂时不可用…」。
//   4. 每个提示词第一行是固定标记「【会议助手:<kind>】」（kind 见下面各动作），E2E 的假模型按它分流。

/** 引用的会议原话（segmentId 必须是这场会议里的；quote 必须是那段原文里的连续文字） */
export interface MmAssistCitation {
  segmentId: string;
  quote: string;
  /** 这段话在录音里的起点（秒），界面用来定位 / 试听 */
  start?: number;
  speakerName?: string;
}

/** assist.progress.draft { taskId, text } → 一句话写进展（kind=progress-draft）。权限同 task.progress / task.complete（执行人） */
export interface MmAssistProgressDraft {
  /** 0~100，按这句话推断；没提到就沿用当前进度 */
  percent: number;
  /** 整理后的进展说明（给审批人看的完整句子） */
  note: string;
  /** 这句话的意思是「做完了」→ 界面建议走「标记完成」 */
  complete: boolean;
  /** 模型没把握、需要本人补的地方（如「没说预计哪天完成」） */
  hints: string[];
}

/** 进展对照交付标准逐条核对的一条 */
export interface MmAssistCheckItem {
  /** 交付标准里的一条要求（从标准原文拆出） */
  requirement: string;
  verdict: 'met' | 'missing' | 'unclear';
  /** 依据：进展说明 / 附件名 / 附件内容里的原文片段；missing 时写缺什么 */
  evidence: string;
}

/**
 * assist.progress.check { taskId, submissionId? } → 审进展 / 验收（kind=progress-check）。
 * 带 submissionId：核对待审批的那次提交，权限同 task.progress.review（审批人）；
 * 不带：核对最近一次已生效的进展（验收用），权限 = 任务负责人或审批人。
 */
export interface MmAssistSubmissionCheck {
  items: MmAssistCheckItem[];
  /** 一两句结论 */
  summary: string;
  /** 有 missing 时给的驳回理由草稿（没有就是空串）；用不用由人定 */
  rejectDraft: string;
  /** 读不出内容的附件名（图片、加密、格式不支持…），界面提示「这几个要自己看」 */
  unreadable: string[];
}

/** assist.meeting.brief { id } → 发言确认前的个人摘要（kind=speaker-brief）。权限：这场会里有我的发言 */
export interface MmAssistSpeakerBrief {
  /** 我在会上说的要点 */
  points: Array<{ text: string; citations: MmAssistCitation[] }>;
  /** 会上交给我 / 我答应的事 */
  assigned: Array<{ text: string; citations: MmAssistCitation[] }>;
  /** 我的发言里可能转写错 / 认错人的段落，建议重点看 */
  suspicious: Array<{ segmentId: string; reason: string }>;
}

/** assist.meeting.ask { id, question, history? } → 问纪要（kind=minutes-ask）。权限同 meeting.get */
export interface MmAssistAnswer {
  answer: string;
  citations: MmAssistCitation[];
  /** 纪要里找不到依据：answer 是「会上没有谈到…」一类的说明 */
  noAnswer: boolean;
}

/**
 * assist.minutes.revise { id, instruction, base?, history? } → 用一句话改纪要的摘要 / 议题（2.3.0，kind=minutes-revise）。
 * 只出草稿：summaryLines / topics 有值才表示要改（没值 = 不改）；点「应用」走 meeting.minutes.save。权限同改纪要摘要（主持人）。
 */
export interface MmAssistMinutesRevision {
  reply: string;
  summaryLines?: string[];
  topics?: Array<{ id?: string; title: string; segmentIds: string[] }>;
  /** 要求不是改摘要 / 议题（比如是在提问），或做不到 */
  unsupported?: boolean;
}

/**
 * assist.project.summary.revise { id, instruction, base?, history? } → 用一句话改项目总结报告（2.4.0，kind=summary-revise）。
 * 只出草稿：markdown 有值才表示要改（没值 = 不改）；点「应用」走 project.summary.save。权限同在线修改总结（项目负责人、结项中）。
 */
export interface MmAssistSummaryRevision {
  reply: string;
  /** 改好的整份正文 */
  markdown?: string;
  /** 这次改了哪些章节（会话里列「改了什么」） */
  changes?: Array<{ heading: string; kind: 'edit' | 'add' | 'remove' }>;
  /** 带了材料里没有的数字、整句删掉的句子数 */
  dropped?: number;
  /** 没改成的地方和原因（只读的长章节、改完超长、章节对不上等） */
  skipped?: string[];
  /** 要求不是改报告（比如是在提问），或做不到 */
  unsupported?: boolean;
}

/** 终审前检查的一条 */
export interface MmAssistPrecheckItem {
  kind: 'decision_no_owner' | 'date_conflict' | 'number_conflict' | 'speaker_uncertain' | 'segment_disputed' | 'other';
  text: string;
  segmentIds: string[];
  decisionId?: string;
}

/** assist.meeting.precheck { id } → 终审前检查（kind=review-precheck）。权限同 meeting.review.approve（主持人）；能由代码判的（认人没把握、被说不是我）不靠模型 */
export interface MmAssistPrecheck {
  items: MmAssistPrecheckItem[];
}

/**
 * assist.objection.brief { taskId } → 异议复核 / 裁决的材料（kind=objection-brief）。
 * 权限：当前能处理这条异议的人（task.get 的 can.review / can.reply / can.arbitrate 之一）。
 */
export interface MmAssistObjectionBrief {
  /** 会上为什么这么定（任务来自会议时有；直接建的任务是空串） */
  background: string;
  backgroundCitations: MmAssistCitation[];
  /** 异议说了什么（整理成一两句） */
  objection: string;
  /** 影响（代码算的事实：截止日变化几天、这个人手上还有几项在办…，模型不编数字） */
  impact: string[];
  /** 两种处理的回复草稿 */
  adoptDraft: string;
  rejectDraft: string;
}

/** 有风险的一件事（任务负责人派出去的） */
export interface MmAssistRiskItem {
  taskId: string;
  title: string;
  assigneeName: string;
  /** 代码算的风险分（越大越该催），只用来排序 */
  score: number;
  /** 代码算的事实：「已逾期 3 天」「12 天没更新进度」「进度 20%，时间已过 80%」 */
  facts: string[];
  /** 模型写的一句话判断 */
  reason: string;
  /** 模型写的催办话术草稿（发不发、改不改由人定） */
  message: string;
  /** 对应首页「待跟进」里的那件事：有就能直接用 followup.nudge { id, note } 发出去 */
  followupId?: string;
}

/** assist.followup.risk {} → 我派出去的任务里哪些有风险（kind=followup-risk）。只看当前身份是任务负责人的任务 */
export interface MmAssistRisk {
  items: MmAssistRiskItem[];
}

/**
 * assist.followup.draft { id } → 首页「待跟进」点「催办」时，AI 按这件事起草催办的话（kind=followup-nudge）。
 * 只能起草自己待跟进里现有的那件事（和 followup.nudge 同一条规则）；只出草稿、不改数据，发出去还是走 followup.nudge { id, note }。
 */
export interface MmAssistNudgeDraft {
  followupId: string;
  /** 系统算的事实：「已过截止日 12 天还没接收」「5 天没更新进度」；发言 / 方案确认是「已等待 2 天」 */
  facts: string[];
  /** 模型写的一句话判断；模型不可用时为空 */
  reason: string;
  /** 催办时附上的话（模型写的；模型不可用时用模板），人可以改 */
  message: string;
}

/** assist.meeting.draft { text } → 一句话建会议（kind=meeting-draft）。所有在职的人都能用（和 meeting.create 一致） */
export interface MmAssistMeetingDraft {
  title: string;
  /** 毫秒时间戳；说不清就 null，界面让人自己选 */
  time: number | null;
  hostId: string;
  attendeeIds: string[];
  /** 只会是当前身份看得到的进行中项目 */
  projectIds: string[];
  /** 代码查的：这些项目上一场会派出去、还没办完的任务，供开会时过一遍（只展示，不保存） */
  carryOver: Array<{ taskId: string; title: string; assigneeName: string; status: MmTaskStatus }>;
  /** 没对上的名字、没说清的时间等，给人看 */
  hints: string[];
}

/** assist.board.ask { question, projectId? } → 看板问答（kind=board-ask）。权限与范围同 board.get */
export interface MmAssistBoardAnswer {
  answer: string;
  /** 答案依据的任务 / 部门，界面做成可点的链接 */
  taskIds: string[];
  deptIds: string[];
}

// ─── 统一会议助手（2.5.0）─────────────────────────────────────────────────
/*
 * 原来嵌在页面里的四个对话（纪要助手、方案对话、总结助手、问看板）收进一个固定在右侧的会议助手。
 * assist.chat { message, focus, history?, targets?, drafts? } → MmAssistChatReply：
 *   后台按「正在看什么」（focus）和现有的权限判断算出这一句能用哪些本事，再让模型挑一个（模型不可用时按关键词挑），
 *   交给原来的处理逻辑（问纪要 / 改纪要 / 改方案 / 改总结 / 问看板）或新加的（改发言原文、问全部）。
 * 边界：只改用户填写的内容和 AI 生成的内容 —— 纪要摘要 / 议题、执行方案、总结报告、终审之前的发言原文；
 *   动作（催办、确认方案并下发、生成分析建议、改关联）只出「提议」，界面上点「执行」才走原来的动作；
 *   不代人确认发言、终审、审核进度、裁决异议，不碰设置、权限、声纹。
 * 草稿一律不保存：纪要 / 总结在页面上预览，点「应用」走原来的保存动作；发言走 assist.transcript.apply；方案填进清单，照旧由人保存 / 下发。
 */

/** 助手的本事（路由的结果） */
export type MmAssistTool =
  | 'ask_meeting' | 'ask_overall'
  | 'revise_minutes' | 'revise_transcript' | 'revise_plan' | 'revise_summary'
  | 'nudge' | 'dispatch_plan' | 'link_meeting_projects' | 'link_task'
  /** 2.6.0：只对正在看的会议 / 任务，出确认卡、点了才执行 */
  | 'confirm_speech' | 'approve_minutes' | 'review_progress' | 'handle_objection'
  /** 2.13.0：建任务 / 会议 / 项目（在哪个页签都能用） */
  | 'create_task' | 'create_meeting' | 'create_project'
  /** 2.13.0：按名字对这个人能处理的任务 / 会议 / 项目（不必正在看），出确认卡、点了才执行；签核类仍只对正在看的 */
  | 'assign_task' | 'accept_task' | 'update_progress' | 'set_task_start' | 'request_change'
  | 'delete_meeting' | 'retry_meeting' | 'edit_project_members' | 'close_project' | 'generate_report'
  /** 2.14.0：点页面上现在有的按钮（「生成任务」「无需生成任务」「指定任务负责人」…），和人点一样 */
  | 'page_action'
  /** 2.16.0：发言人（改 / 指认 / 试听 / 标外部或杂音 / 这段不是我 / 维持原样）和流程里的几个按钮；只对正在看的会议 / 项目，出确认卡、点了走页面上同一个动作 */
  | 'change_speaker' | 'play_speaker_clip' | 'mark_speaker' | 'dispute_segment' | 'keep_disputed'
  | 'proxy_confirm' | 'return_speech' | 'reorganize_minutes' | 'cancel_processing' | 'approve_summary' | 'regenerate_summary';

/** 改发言人的一处（2.16.0）：整位发言人（走 meeting.speaker.assign，和「指认 / 更正发言人」一样）或一段（走 meeting.segment.speaker） */
export type MmAssistSpeakerChange =
  | { kind: 'speaker'; label: string; fromName: string; segments: number; toId: string; toName: string }
  | { kind: 'segment'; segmentId: string; start: number; text: string; fromName: string; toId: string; toName: string };

/** 卡片上列的一段发言（2.16.0） */
export interface MmAssistSegRef { segmentId: string; start: number; text: string; speakerName: string; note?: string }

/**
 * 页面上现在能替人点的按钮（2.14.0，用户 2026-12-17「加上操作页面的能力」）：页面组件登记，助手随每一句带给后台。
 * 后台只拿它出确认卡（按钮叫什么、点了会怎样）；点卡片时界面调页面上同一个按钮的处理函数，权限、确认框和人点完全一样。
 */
export interface MmAssistPageOp {
  /** 页面内唯一（含会议 id，换了会议就对不上） */
  id: string;
  /** 做的事（「生成任务」「指定任务负责人」） */
  label: string;
  /** 页面上按钮的字（「指定」）；和 label 一样时不填 */
  button?: string;
  /** 点了会怎样（一句话） */
  desc: string;
  /** 用户可能怎么说（和原话比对，最长的优先） */
  say?: string[];
  /** 要选人（指定任务负责人）：卡片上带上说的人 */
  people?: boolean;
}

/** 页面上现在能预览 / 套用草稿的地方（对应的组件在场才有）：会议纪要、会议发言、执行方案、总结报告 */
export type MmAssistTarget = 'minutes' | 'transcript' | 'plan' | 'summary';

/** 用户正在看什么 */
export interface MmAssistFocus {
  tab?: string;
  meetingId?: string;
  taskId?: string;
  projectId?: string;
  /** 看板上筛的项目 */
  boardProjectId?: string;
}

/** 改发言原文的一处修改 */
export interface MmAssistTranscriptEdit {
  segmentId: string;
  before: string;
  after: string;
  speakerName: string;
  /** 秒 */
  start: number;
}

/** 执行方案的一句话修改（meeting.plan.revise 的结果） */
export interface MmAssistPlanRevision {
  ok: boolean;
  reply: string;
  ask?: string;
  items: MmPlanItem[];
  summary: string;
  changes: string[];
  changedIds?: string[];
  skipped: string[];
}

/** 助手提议的动作：界面出确认卡，点「执行」才做（走原来的动作，权限照原来的判断） */
export type MmAssistAction =
  | { type: 'nudge'; followupId: string; title: string; targetNames: string[]; hint: string; facts: string[]; message: string }
  | { type: 'dispatch_plan'; meetingId: string; meetingTitle: string; count: number }
  | { type: 'link_meeting_projects'; meetingId: string; meetingTitle: string; projectIds: string[]; projectNames: string[]; beforeNames: string[] }
  | { type: 'link_task'; taskId: string; taskTitle: string; projectId?: string; projectName?: string; meetingId?: string; meetingTitle?: string }
  /** 确认本人发言（2.6.0）：rev = 建卡时看到的版本，主持人之后又改过就不让确认 */
  | { type: 'confirm_speech'; meetingId: string; meetingTitle: string; rev: number; segments: number }
  /** 终审通过（2.6.0）：stale = 发言人改过、纪要还没重新整理 */
  | { type: 'approve_minutes'; meetingId: string; meetingTitle: string; stale: boolean }
  /** 审核执行人交的进展（2.6.0）：驳回要写原因（卡片上填） */
  | { type: 'review_progress'; taskId: string; taskTitle: string; decision: 'approve' | 'reject'; byName: string; kind: 'progress' | 'complete'; percent: number; note: string; reason: string }
  /** 处理异议（2.6.0）：复核 adopt/reject、回应驳回 accept/escalate、裁决 keep/adjust；采纳 / 按异议调整只按异议建议的新截止日改 */
  | { type: 'handle_objection'; taskId: string; taskTitle: string; stage: 'review' | 'dept_reply' | 'arbitration';
    /** cancel（2.13.0）= 删除该任务（采纳 / 裁决时把任务改成「已取消」，和异议面板的「删除该任务」同一个动作） */
    decision: 'adopt' | 'reject' | 'accept' | 'escalate' | 'keep' | 'adjust' | 'cancel'; reason: string; suggestion: string; due: string; suggestedDue?: string; note: string }
  /** 建任务（2.13.0）：走 task.create；卡片上能改每一项，hints 写明哪些是按默认填的 / 没认出来的 */
  | { type: 'create_task'; draft: MmAssistTaskDraft; names: MmAssistNames; options: MmAssistOptions; hints: string[]; unresolved: MmAssistUnresolved }
  /** 建会议（2.13.0）：走 meeting.create；time 认不出来时为 null（卡片上必须选） */
  | { type: 'create_meeting'; draft: MmAssistMeetingCreateDraft; names: MmAssistNames; options: MmAssistOptions; hints: string[]; unresolved: MmAssistUnresolved }
  /** 建项目（2.13.0）：走 project.create */
  | { type: 'create_project'; draft: MmAssistProjectDraft; names: MmAssistNames; hints: string[]; unresolved: MmAssistUnresolved }
  /** 指派 / 改派（2.13.0）：走 task.assign。mode：executor = 部门负责人转给员工；lead = 任务负责人换一位部门负责人 */
  | { type: 'assign_task'; taskId: string; taskTitle: string; fromName: string; toId: string; toName: string; mode: 'executor' | 'lead'; note: string; hints: string[]; unresolved: MmAssistUnresolved }
  /** 接收任务（2.13.0）：走 task.accept */
  | { type: 'accept_task'; taskId: string; taskTitle: string; due: string; ownerNames: string[] }
  /** 更新进度 / 标记完成（2.13.0）：走 task.progress / task.complete；needsReview = 交了要部门负责人审批 */
  /** 2.16.0：标记完成（含进度 100%）要成果链接 link（对话里带不了附件），交了由 acceptorNames 验收；空 = 自己就是任务负责人，直接完成 */
  | { type: 'update_progress'; taskId: string; taskTitle: string; kind: 'progress' | 'complete'; canComplete: boolean; current: number; percent: number; note: string; needsReview: boolean; link?: string; acceptorNames?: string[]; hints: string[] }
  /** 改开始日期（2.13.0）：走 task.start.set；start '' = 清掉 */
  | { type: 'set_task_start'; taskId: string; taskTitle: string; before: string; start: string; due: string; hints: string[] }
  /** 提异议 / 申请变更（2.13.0，执行人）：走 task.objection.raise；改截止日、内容都要由任务负责人复核 */
  | { type: 'request_change'; taskId: string; taskTitle: string; kind: 'objection' | 'change'; target: 'content' | 'time' | 'requirement'; due: string; suggestedDue: string; reason: string; suggestion: string; hints: string[] }
  /** 删除会议（2.13.0）：走 meeting.delete；连同会议里的任务、文件、通知一起删，无法恢复 */
  | { type: 'delete_meeting'; meetingId: string; meetingTitle: string; date: string; taskCount: number; fileCount: number }
  /** 重新处理失败的会议（2.13.0）：走 meeting.retry */
  | { type: 'retry_meeting'; meetingId: string; meetingTitle: string; error: string }
  /** 改项目成员（2.13.0）：走 project.members；memberIds 是卡片上改完后的整组（负责人总在里面），点了只按它和 beforeIds 的差（加入 / 移出）改当时的成员 */
  | { type: 'edit_project_members'; projectId: string; projectName: string; ownerId: string; beforeIds: string[]; memberIds: string[]; names: Record<string, string>; hints: string[]; unresolved: MmAssistUnresolved }
  /** 发起结项（2.13.0）：走 project.close；openItems = 现在还没完成的事项数（有就过不了检查），items = 前 20 条和该谁处理 */
  | { type: 'close_project'; projectId: string; projectName: string; openItems: number; items?: MmAssistCloseItem[] }
  /** 生成进度汇总报告（2.13.0）：走 project.report.generate */
  | { type: 'generate_report'; projectId: string; projectName: string }
  /** 点页面上的按钮（2.14.0）：点卡片 = 点页面上那个按钮（同一个处理函数）；按钮已经不在页面上就说一声 */
  | { type: 'page_action'; opId: string; label: string; button: string; desc: string; personIds: string[]; personNames: string[]; hints: string[] }
  /** 改发言人 / 指认（2.16.0）：changes 就是点了要改的全部（按顺序一处一处改） */
  | { type: 'change_speaker'; meetingId: string; meetingTitle: string; changes: MmAssistSpeakerChange[] }
  /** 试听发言人片段（2.16.0）：走 meeting.speaker.clip，卡片上播放 */
  | { type: 'play_speaker_clip'; meetingId: string; meetingTitle: string; label: string; speakerName: string; segments: number }
  /** 整位发言人标成外部人员（name = 称呼，卡片上能改）/ 无效杂音（2.16.0）：走 meeting.speaker.mark，每位一次 */
  | { type: 'mark_speaker'; meetingId: string; meetingTitle: string; kind: 'external' | 'ignored'; name: string; speakers: Array<{ label: string; speakerName: string; segments: number }> }
  /** 发言人本人标「这段不是我」（2.16.0）：走 meeting.segment.dispute，每段一次 */
  | { type: 'dispute_segment'; meetingId: string; meetingTitle: string; segments: MmAssistSegRef[]; note: string }
  /** 主持人核实「这段就是他说的」（2.16.0）：走 meeting.segment.dispute.keep，每段一次 */
  | { type: 'keep_disputed'; meetingId: string; meetingTitle: string; segments: MmAssistSegRef[] }
  /** 主持人代已离职的发言人确认 / 跳过（2.16.0）：走 meeting.confirm.proxy */
  | { type: 'proxy_confirm'; meetingId: string; meetingTitle: string; personId: string; personName: string; mode: 'confirm' | 'skip'; note: string }
  /** 终审退回某位发言人（2.16.0）：走 meeting.review.return */
  | { type: 'return_speech'; meetingId: string; meetingTitle: string; personId: string; personName: string; note: string }
  /** AI 重新整理纪要（2.16.0）：走 meeting.minutes.reorganize；handEdited = 纪要手改过（会被盖掉） */
  | { type: 'reorganize_minutes'; meetingId: string; meetingTitle: string; handEdited: boolean }
  /** 取消正在处理的会议（2.16.0）：走 meeting.process.cancel */
  | { type: 'cancel_processing'; meetingId: string; meetingTitle: string }
  /** 总结报告审核通过并归档（2.16.0）：走 project.summary.approve */
  | { type: 'approve_summary'; projectId: string; projectName: string }
  /** 重新生成总结报告（2.16.0）：走 project.summary.regenerate；edited = 在线改过（会被盖掉） */
  | { type: 'regenerate_summary'; projectId: string; projectName: string; edited: boolean };

/** 结项检查没过的一项（和项目页「结项检查」一样，多一个该谁处理） */
export interface MmAssistCloseItem extends MmCloseCheckItem {
  /** 会议：主持人；任务 / 异议：执行人 */
  who: string;
}

/** 建任务的草稿（字段和 task.create 一致） */
export interface MmAssistTaskDraft {
  title: string;
  standard: string;
  /** YYYY-MM-DD；'' = 按下发那天 */
  start: string;
  due: string;
  deptId: string;
  /** 下发给（部门负责人）；'' = 按责任部门的默认负责人 */
  assigneeId: string;
  /** 任务负责人（建任务的人总在里面） */
  ownerIds: string[];
  projectId: string;
  meetingId: string;
}
export interface MmAssistMeetingCreateDraft {
  title: string;
  /** 本地时间毫秒；null = 没说清楚，卡片上必须选 */
  time: number | null;
  hostId: string;
  attendeeIds: string[];
  projectIds: string[];
}
export interface MmAssistProjectDraft {
  name: string;
  desc: string;
  ownerId: string;
  memberIds: string[];
}
/** 卡片上显示用的名字（人 / 部门 / 项目 / 会议 id → 名字） */
export type MmAssistNames = Record<string, string>;
/** 卡片上能选的项目 / 会议（这个人能关联的，和新建对话框一致） */
export interface MmAssistOptions {
  projects: Array<{ id: string; name: string }>;
  meetings: Array<{ id: string; title: string }>;
}
/** 话里说了、但没对上人的名字（卡片上按拼音再试一次，还对不上就让人自己选） */
export interface MmAssistUnresolved {
  /** 单选的人（下发给 / 主持人 / 负责人 / 指派给） */
  person?: string;
  /** 多选的人（参会人 / 成员）里没对上的；建任务时 = 说了几个人，只能下发给一个，要选 */
  people?: string[];
}

/** 问全部（不针对一场会议）的回答：链接指向答案依据的会议 / 任务 / 项目 */
export interface MmAssistOverallAnswer {
  answer: string;
  /** dept：看板范围里的部门（在看板上点了筛到这个部门） */
  links: Array<{ kind: 'meeting' | 'task' | 'project' | 'dept'; id: string; label: string }>;
  noAnswer?: boolean;
}

export type MmAssistChatReply =
  | { kind: 'meeting_answer'; meetingId: string; meetingTitle: string; answer: MmAssistAnswer }
  | { kind: 'overall_answer'; answer: MmAssistOverallAnswer }
  | { kind: 'minutes'; meetingId: string; revision: MmAssistMinutesRevision }
  | { kind: 'transcript'; meetingId: string; reply: string; edits: MmAssistTranscriptEdit[]; skipped: string[] }
  | { kind: 'plan'; meetingId: string; revision: MmAssistPlanRevision }
  | { kind: 'summary'; projectId: string; revision: MmAssistSummaryRevision }
  | { kind: 'action'; action: MmAssistAction }
  /** 做不了 / 需要说清楚一点：只回一句话 */
  | { kind: 'text'; text: string };

/**
 * 企微「智能机器人」对话（2.2.0）：员工在企微里直接回复机器人就能接任务、交进展、问任务背景。
 * 机器人凭据（Bot ID + Secret）只在主进程；配置动作 wecom.bot.save { botId, secret?, enabled }（管理员、仅电脑端）。
 */
export interface MmWecomBotState {
  configured: boolean;
  enabled: boolean;
  botId: string;
  status: 'off' | 'connecting' | 'online' | 'error';
  error?: string;
}
