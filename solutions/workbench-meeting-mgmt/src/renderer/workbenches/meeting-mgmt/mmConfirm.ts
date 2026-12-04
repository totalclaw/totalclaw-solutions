/**
 * 会议工作台的确认弹窗（B-105）：取代浏览器原生 window.confirm —— 原生框标题是本地地址、样式和 App 其它确认弹窗不一致。
 * 走 App 统一的应用内确认框（composables/useDialog，宿主模块注册表里已有，旧宿主也带），和其它页面同一个样式、同一个排队规则。
 *
 * 用法：`if (!(await mmConfirm(i18nT('确定删除…？'), { danger: true }))) return;`
 */
import { useDialog } from '../../composables/useDialog';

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
