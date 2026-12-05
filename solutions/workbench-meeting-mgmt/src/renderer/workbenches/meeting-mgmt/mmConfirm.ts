/**
 * 会议工作台的确认弹窗（B-105）：取代浏览器原生 window.confirm —— 原生框标题是本地地址、样式和 App 其它确认弹窗不一致。
 * 走 App 统一的应用内确认框（composables/useDialog，宿主模块注册表里已有，旧宿主也带），和其它页面同一个样式、同一个排队规则。
 *
 * 用法：`if (!(await mmConfirm(i18nT('确定删除…？'), { danger: true }))) return;`
 */
import { useDialog } from '../../composables/useDialog';
import { t as i18nT } from '../../i18n';

export interface MmConfirmOptions {
  title?: string;
  /** 确认按钮文字，默认「确定」 */
  okText?: string;
  cancelText?: string;
  /** 删除 / 不可恢复类操作：确认按钮标红 */
  danger?: boolean;
}

export function mmConfirm(message: string, o: MmConfirmOptions = {}): Promise<boolean> {
  return useDialog().confirm({
    message,
    ...(o.title ? { title: o.title } : {}),
    ...(o.okText ? { confirmLabel: o.okText } : {}),
    ...(o.cancelText ? { cancelLabel: o.cancelText } : {}),
    ...(o.danger ? { danger: true } : {}),
  });
}

/**
 * 主持人改发言人 / 改发言内容时，要不要问「请他重新确认吗」（2026-12-05 规则 2）：
 * 只在待确认 / 终审；改到已经确认过的人名下、改他的文字，或终审中改给不在确认表里的人时问；主持人自己不问。
 * 还没确认的人（规则 1）不用问 —— 他本来就要确认，也不会被重复通知。
 */
export function reconfirmAsk(
  m: { status: string; confirmations: Array<{ personId: string; status: string }> },
  personId: string | undefined, meId: string | undefined,
): 'confirmed' | 'new' | null {
  if (!personId || personId === meId) return null;
  if (m.status !== 'pending_confirm' && m.status !== 'pending_review') return null;
  const c = m.confirmations.find((x) => x.personId === personId);
  if (c) return c.status === 'confirmed' ? 'confirmed' : null;
  return m.status === 'pending_review' ? 'new' : null;
}

/** 问主持人要不要请这个人重新确认：true 要 / false 不用 / null 取消（这次修改不做） */
export async function askReconfirm(name: string, kind: 'confirmed' | 'new', what: 'speaker' | 'text', inReview: boolean): Promise<boolean | null> {
  const message = kind === 'new'
    ? i18nT('其他发言人都已确认，{name} 不在确认名单里。这次把发言改到他名下，要请他确认吗？', { name })
    : what === 'text'
      ? i18nT('{name} 已经确认过自己的发言。这次改了他的发言内容，要请他重新确认吗？', { name })
      : i18nT('{name} 已经确认过自己的发言。这次把发言改到他名下，要请他重新确认吗？', { name });
  const r = await useDialog().choice<'again' | 'keep'>({
    title: i18nT('要不要重新确认'),
    message,
    options: [
      {
        value: 'again',
        label: kind === 'new' ? i18nT('请 {name} 确认', { name }) : i18nT('请 {name} 重新确认', { name }),
        description: inReview ? i18nT('他会收到通知；会议退回「待确认」，他确认后再回到终审') : i18nT('他回到「未确认」并收到通知'),
        confirmLabel: i18nT('请他确认'),
      },
      {
        value: 'keep',
        label: i18nT('不用，直接生效'),
        description: kind === 'new' ? i18nT('记为主持人代确认，不通知他') : i18nT('保留他的确认，不通知他'),
        confirmLabel: i18nT('直接生效'),
      },
    ],
    defaultValue: 'again',
  });
  return r === null ? null : r === 'again';
}

/**
 * 审核通过时纪要还标着「需要重新整理」（发言人改过、纪要里还写着原来的人）：一个框里二选一（2026-12-05 整合）——
 * 先 AI 重新整理（按现在的发言人和文字，整理完主持人看过再通过）/ 仍然审核通过。返回选了哪个，取消返回 null。
 */
export async function askApproveStale(): Promise<'reorganize' | 'approve' | null> {
  return useDialog().choice<'reorganize' | 'approve'>({
    title: i18nT('纪要可能还写着原来的人'),
    message: i18nT('发言人改过以后纪要还没重新整理，决议和摘要里可能还写着原来的人。'),
    options: [
      {
        value: 'reorganize',
        label: i18nT('先 AI 重新整理'),
        description: i18nT('按现在的发言人和文字重新生成议题、决议和摘要；整理完你核对一下再审核通过'),
        confirmLabel: i18nT('开始整理'),
      },
      {
        value: 'approve',
        label: i18nT('仍然审核通过'),
        description: i18nT('纪要锁定、不能再改，并通知全部参会人'),
        confirmLabel: i18nT('审核通过'),
      },
    ],
    defaultValue: 'reorganize',
  });
}
