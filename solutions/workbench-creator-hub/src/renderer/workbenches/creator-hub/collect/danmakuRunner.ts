/**
 * 本账号作品弹幕的一次读取：主进程领许可（风控闸门 + 频率）→ 在你本人登录的标签里打开弹幕管理页 → 读几屏 → 收尾。
 * 读页面出错就停（主进程把这个监控标成暂停，人点「恢复」才继续）。
 */
import { ref } from 'vue';
import { t as i18nT } from '../../../i18n';
import type { CreatorPlatformDef } from '../../../../shared/creatorHub/platforms';
import type { PageCapture } from '../../../../shared/creatorHub/types';
import { errorMessage, hub } from '../shared';
import { capturePage } from '../pageIo';
import { TaskCancelled, type TaskHandle } from '../console/hubContext';
import { sleepCancellable } from './labels';

export const danmakuRunning = ref('');

export interface DanmakuRunResult {
  ran: boolean;
  ok: boolean;
  message: string;
  fresh?: number;
  /** 没跑成时主进程给的错误码（闸门不放行时任务队列据此记「已跳过」） */
  code?: string;
}

interface Permit { url: string; browser: CreatorPlatformDef['browser']; contextId: string; screens: number; gapMs: number }
interface Summary { read: number; recorded: number; fresh: number; filtered: number; stop?: string; message?: string }

export async function runDanmaku(id: string, trigger: 'manual' | 'schedule', task?: TaskHandle, capture: typeof capturePage = capturePage): Promise<DanmakuRunResult> {
  if (danmakuRunning.value) return { ran: false, ok: false, message: i18nT('上一个弹幕监控还在读取，等它结束再试'), code: 'BUSY' };
  let permit: Permit;
  try {
    permit = await hub<Permit>('danmaku.begin', { id, trigger });
  } catch (e) {
    return { ran: false, ok: false, message: errorMessage(e), ...((e as any)?.code ? { code: String((e as any).code) } : {}) };
  }
  danmakuRunning.value = id;
  const cancelled = () => !!task?.cancelled();
  let error = '';
  let cancel = false;
  try {
    for (let s = 1; s <= Math.max(1, permit.screens); s += 1) {
      if (cancelled()) { cancel = true; break; }
      task?.stage(i18nT('读弹幕第 {n} 屏', { n: s }), (s - 1) / permit.screens);
      let page: PageCapture;
      try {
        page = await capture(s === 1 ? { browser: permit.browser, contextId: permit.contextId, url: permit.url, scrolls: 0 } : { browser: permit.browser, contextId: permit.contextId, scrolls: 1 });
      } catch (e) {
        error = errorMessage(e);
        break;
      }
      const r = await hub<{ stop?: string; message?: string }>('danmaku.screen', { id, screen: s, page });
      if (r.stop) break;
      if (s < permit.screens) await sleepCancellable(permit.gapMs, cancelled);
    }
  } catch (e) {
    error = errorMessage(e);
  } finally {
    danmakuRunning.value = '';
  }
  const sum = await hub<Summary | null>('danmaku.finish', { id, ...(error ? { error } : {}) }).catch(() => null);
  if (cancel) throw new TaskCancelled();
  if (error) return { ran: true, ok: false, message: error };
  if (sum?.stop === 'risk' || sum?.stop === 'error') return { ran: true, ok: false, message: sum.message || '' };
  return {
    ran: true,
    ok: true,
    fresh: sum?.fresh || 0,
    message: i18nT('读到 {n} 条弹幕，记下 {k} 条，其中新弹幕 {f} 条', { n: sum?.read || 0, k: sum?.recorded || 0, f: sum?.fresh || 0 }),
  };
}
