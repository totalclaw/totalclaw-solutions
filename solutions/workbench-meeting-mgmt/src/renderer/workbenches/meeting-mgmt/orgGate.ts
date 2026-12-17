/**
 * 会议工作台接入统一权限（权限体系 18.8）：受控按钮的判定都走这里。
 *
 * - 工作台在组织目录里的 id 是 wb-meeting（官方工作台目录：qiye-app packages/authz-core/src/officialCatalog.ts）。
 * - 个人账号直接放行（照常弹工作台自己的确认框）；组织成员按「企业管理 → 工作台权限」授的角色判定，
 *   拒绝 / 需确认 / 需审批由 App 统一提示，统一确认卡确认过就不再弹工作台自己的确认框。
 * - 受控的只有：导出录音 / 片段、删除（会议、任务、清空数据）、生成给别人的手机页链接、会议流程里的签核。
 *   催办、下发任务、企业微信通知发给组织内的人，不算外发（扫描器的排除清单写明了原因）。
 */
import { gateInOrg } from '../../org/personal/gate';
import { t as i18nT } from '../../i18n';

type OwnConfirm = () => Promise<boolean>;

/**
 * 动作作用的对象（会议、任务、项目、人）：App 记下本人在这个对象上做过什么，
 * 企业的职责分离（PL-06）按它判断「同一对象上的互斥动作」（平台给会议声明了互斥动作才会起作用）。
 * 旧版 App 不认这个字段，照旧判定。
 */
export const mmObject = (kind: 'meeting' | 'task' | 'project' | 'person', id: string | undefined | null): string | undefined => (id ? `${kind}:${id}` : undefined);

/** 导出会议录音 / 片段到本机 */
export function gateExportAudio(title: string, objectId?: string): Promise<boolean> {
  return gateInOrg('wb-meeting', 'export', title, { sensitiveFields: [i18nT('会议录音')], target: i18nT('本机文件'), objectId });
}

/** 删除会议 / 任务、清空数据（不可恢复）；ownConfirm = 工作台自己的确认框 */
export function gateDelete(title: string, ownConfirm?: OwnConfirm, objectId?: string): Promise<boolean> {
  return gateInOrg('wb-meeting', 'delete', title, { ownConfirm, objectId });
}

/** 生成 / 复制给某个人的手机页专属链接（拿到链接的人能在手机上看到并处理会议事项） */
export function gateShareLink(title: string, objectId?: string): Promise<boolean> {
  return gateInOrg('wb-meeting', 'share', title, { target: i18nT('手机页专属链接'), objectId });
}

/**
 * 会议流程里的签核：纪要定稿、退回发言、进展审核、异议复核 / 裁决、项目归档。
 * 按钮是人点的，按本人签核判定（不是智能体代做：智能体不能执行审批）。
 */
export function gateSignOff(title: string, ownConfirm?: OwnConfirm, objectId?: string): Promise<boolean> {
  return gateInOrg('wb-meeting', 'approve', title, { viaAgent: false, ownConfirm, objectId });
}
