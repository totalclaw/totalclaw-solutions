/**
 * 多平台内容运营工作台 · 评论管理增强、自动回复规则、私信（主进程功能区入口）。
 *
 * action 前缀：cm.（评论读取 / 起草 / 确认 / 记录）、rules.（规则 / 人设 / 审核队列）、dm.（私信）。
 * boot.ext 摘要：rules = { rules: 启用的规则数, pending: 队列里等你处理的 }，dm = { unread, conversations }。
 *
 * 规则与 AI 只起草：这里没有任何「发送」—— 人确认后复制回复、打开平台页面，由人亲自发出再回来点「我已发出」。
 */
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { t as i18nT } from '@totalclaw/i18n';
import { createWorkbenchLlm } from '../../workbenchLlm';
import { CreatorHubError, type ActionRegistrar, type AreaEnv, type HubCore } from '../core';
import { localDate } from '../extract';
import { InteractService } from './service';
import { userFacingError } from '../../../utils/userFacingError';

/**
 * 一页读不成但不该停下整次读取的情况（这条作品页跳走了 / 页面空白 / 模型格式不对 / 两页间隔还没到）：
 * 不抛错，回 { ok: false, code, message }，渲染层记下原因接着读下一页。验证 / 未登录 / 冷却之类照样抛错、整次停下。
 */
const SOFT = new Set(['NOT_OWN_PAGE', 'EMPTY_PAGE', 'LLM_FORMAT', 'TOO_SOON', 'NO_WORK', 'EMPTY_THREAD']);
async function soft<T>(fn: () => T | Promise<T>): Promise<T | { ok: false; code: string; message: string; waitSec?: number }> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof CreatorHubError && SOFT.has(e.code)) {
      const waitSec = Number((e as any).waitSec) || 0;
      return { ok: false, code: e.code, message: e.message, ...(waitSec ? { waitSec } : {}) }; // user-error-ok：CreatorHubError 的文案是本方案写好的人话（按 code 分的软失败）
    }
    throw e;
  }
}

/** 规则指定模型时的模块名前缀：createWorkbenchLlm 按模块取模型（宿主 2.0.24 起支持按模块指定） */
const MODEL_MODULE = 'creator-hub-rule:';

/** E2E：平台地址换成本机假页面时，私信页也走 <base>/<平台>/dm */
function localBaseOf(core: HubCore): string {
  try {
    const login = core.platforms()[0]?.urls.login || '';
    const m = /^(http:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?)\/[^/]+\/home$/.exec(login);
    return m ? m[1] : '';
  } catch {
    return '';
  }
}

export function register(core: HubCore, h: ActionRegistrar, env: AreaEnv): void {
  let wl: ReturnType<typeof createWorkbenchLlm> | null = null;
  const llmHost = () => (wl ||= createWorkbenchLlm(env.deps, {
    logTag: 'creator-hub',
    moduleModel: (m) => (m.startsWith(MODEL_MODULE) ? m.slice(MODEL_MODULE.length) : ''),
  }));
  const svc = new InteractService({
    core,
    llm: async (module, prompt, model) => {
      if (!model) return core.llmText(module, prompt);
      try {
        return (await llmHost().llm(`${MODEL_MODULE}${model}`, prompt)).text;
      } catch (e) {
        throw new CreatorHubError('LLM_ERROR', i18nT('调用模型失败：{p0}', { p0: userFacingError(e, i18nT('操作失败，请稍后重试')) }));
      }
    },
    localBase: env.isE2E ? localBaseOf(core) : '',
  });

  // 读取自检打开评论页：和评论 / 私信读取共用一份「两页间隔 + 每小时上限」（按账号）
  env.provide?.('interact.takePage', (key: string) => svc.takePage(String(key)));

  env.bootPart('rules', () => {
    const r = svc.listRules();
    return { rules: r.rules.filter((x) => x.enabled).length, pending: r.stats.pending + r.stats.manual };
  });
  env.bootPart('dm', () => svc.dmSummary());

  // ── 评论（F02–F05） ──
  h('cm.params', () => svc.syncParams());
  h('cm.params.save', (p) => svc.saveSyncParams(p.platform, p.params));
  // accountId：同平台后加的账号（不给 = 这个平台的默认账号）
  h('cm.plan', (p) => svc.plan(p.platform, p.accountId));
  h('cm.begin', (p) => soft(() => svc.beginRead(p.platform, p.target, p.trigger, p.accountId)));
  h('cm.ingest', (p) => soft(() => svc.ingest(p.platform, p.target, p.page, p.layout, p.accountId)));
  h('cm.finish', (p) => svc.finishSync(p.platform, p, p.accountId));
  h('cm.due', () => svc.dueSync());
  h('cm.draft', (p) => svc.draft(p.ids, p.personaId, p.personaText, p.hint));
  h('cm.update', (p) => svc.updateComment(p.id, { status: p.status, final: p.final, force: p.force }));
  h('cm.approveBatch', (p) => svc.batchApprove(p.ids));
  h('cm.rewrite', (p) => svc.rewrite(p.id, { personaId: p.personaId, personaText: p.personaText, hint: p.hint }));
  h('cm.delete', (p) => svc.deleteComments({ ids: p.ids, status: p.status, platform: p.platform, includeApproved: p.includeApproved }));
  h('cm.tombstones.clear', () => svc.clearTombstones());
  h('cm.export', async (p) => {
    const name = `${i18nT('评论记录')}-${localDate(Date.now())}-${Date.now() % 100000}.xlsx`;
    const file = p.pick ? await env.savePath(i18nT('导出评论记录'), name, 'xlsx', 'Excel') : join(core.downloadDir(), name);
    if (!file) return { file: '', rows: 0 };
    mkdirSync(core.downloadDir(), { recursive: true });
    return svc.exportComments(file, p.filter);
  });

  // ── 规则 / 人设 / 审核队列（Q01–Q12） ──
  h('rules.list', () => svc.listRules());
  h('rules.models', async () => {
    try {
      const r = await llmHost().modelOptions();
      return { options: r.options.slice(0, 200), defaultLabel: r.defaultLabel };
    } catch {
      return { options: [], defaultLabel: '' };
    }
  });
  h('rules.save', (p) => svc.saveRule(p.rule));
  h('rules.remove', (p) => svc.removeRule(p.id));
  h('rules.toggle', (p) => svc.toggleRule(p.id, p.enabled));
  h('rules.copy', (p) => svc.copyRule(p.id, p.platforms));
  h('rules.preview', (p) => svc.preview(p.rule, p.withAi, p.limit));
  h('rules.run', (p) => svc.runRules({ id: p.id, platform: p.platform, source: p.source, trigger: p.trigger }));
  h('rules.queue', (p) => svc.queue(p.platform));
  h('rules.queue.act', (p) => svc.queueAct(p.op, p.items, { text: p.text, force: p.force }));
  h('rules.queue.clean', (p) => svc.queueClean(p.state, p.platform));
  h('rules.queue.rewrite', (p) => svc.rewriteQueueItem(p.kind, p.id, p.hint));
  h('rules.persona.save', (p) => svc.savePersona(p.persona));
  h('rules.persona.remove', (p) => svc.removePersona(p.id));

  // ── 私信（H01–H08） ──
  h('dm.state', () => svc.dmState());
  h('dm.settings', (p) => svc.saveDmSettings(p));
  h('dm.due', () => svc.dueDm());
  h('dm.begin', (p) => soft(() => svc.beginDm(p.platform, p.convId, p.trigger, p.accountId)));
  h('dm.ingest', (p) => svc.ingestInbox(p.platform, p.page, p.accountId));
  h('dm.thread', (p) => soft(() => svc.ingestThread(p.platform, p.convId, p.page, p.layout)));
  h('dm.draft', (p) => svc.draftDm(p.convId, { personaId: p.personaId, personaText: p.personaText, hint: p.hint, ...(p.text !== undefined ? { text: p.text } : {}) }));
  h('dm.update', (p) => svc.updateDm(p.id, { status: p.status, final: p.final, force: p.force }));
  h('dm.remove', (p) => svc.removeConversations(p.ids));
}
