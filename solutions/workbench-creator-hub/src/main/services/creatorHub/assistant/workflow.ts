/**
 * AI 助手 · 工作流草稿（Y03，纯函数）：模型只提议，这里严格校验，人逐步确认后由界面调现成的
 * `monitor.save`（主页 / 关键词监控）与 `collect.job.save`（关键词采集）创建。
 *
 *   - 最多 5 步；只有「关键词监控 / 主页监控 / 关键词采集」三种，别的需求放进「暂不支持」；
 *   - 视频号没有网页版公开搜索与主页：不生成它的关键词步骤，也不生成监控；
 *   - 主页监控只认这个平台域名下的 https 主页链接（模型编的不是链接就拿掉）；
 *   - 自动检查间隔不低于当前风控方案的下限；和已有监控重复的跳过；
 *   - 草稿算一个摘要（hash），确认时核对没被改过。
 */
import { createHash } from 'node:crypto';
import { t as i18nT } from '@totalclaw/i18n';
import { isCreatorPlatformId, urlBelongsToPlatform, type CreatorPlatformDef, type CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import { clip, redactText } from './privacy';
import type { AssistantScope, WorkflowDraft, WorkflowStep } from './types';

export const MAX_STEPS = 5;
const INTERVALS = [0, 1, 3, 6, 12, 24] as const;
const MAX_KEYWORDS = 10;

export interface DraftContext {
  scope: AssistantScope;
  platforms: CreatorPlatformDef[];
  /** 当前风控方案允许的最短自动检查间隔（小时） */
  minIntervalHours: number;
  existingMonitors: Array<{ platform: string; kind: string; query: string }>;
  /** 平台显示名（报错 / 说明用） */
  label: (id: string) => string;
}

const tidy = (s: unknown) => String(s ?? '').replace(/\s+/g, ' ').trim();
const cut = (s: string, n: number) => Array.from(s).slice(0, n).join('');

function keywordCapable(def: CreatorPlatformDef | undefined): boolean {
  return !!def && def.id !== 'wxchannels' && def.monitor.keyword && !!def.urls.search;
}

function intervalAtLeast(v: unknown, min: number): number {
  const n = Number(v);
  const base = (INTERVALS as readonly number[]).includes(n) ? n : 0;
  if (base === 0) return 0;
  if (base >= min) return base;
  return INTERVALS.find((x) => x >= min) ?? 24;
}

function inScope(scope: AssistantScope, p: string): boolean {
  return scope === 'all' || scope === p;
}

export function draftHash(d: Pick<WorkflowDraft, 'title' | 'steps'>): string {
  return createHash('sha256').update(JSON.stringify({ title: d.title, steps: d.steps })).digest('hex').slice(0, 32);
}

/** 模型给的草稿 → 校验过的草稿（不合格的步骤拿掉并写明原因） */
export function validateDraft(raw: unknown, ctx: DraftContext): WorkflowDraft {
  const r = raw && typeof raw === 'object' ? (raw as Record<string, any>) : {};
  const defs = new Map(ctx.platforms.map((p) => [p.id, p]));
  const unsupported: string[] = (Array.isArray(r.unsupported) ? r.unsupported : []).slice(0, 6).map((x: unknown) => clip(redactText(tidy(x)), 200)).filter(Boolean);
  const notes: string[] = (Array.isArray(r.notes) ? r.notes : []).slice(0, 5).map((x: unknown) => clip(redactText(tidy(x)), 200)).filter(Boolean);
  const rawSteps: any[] = Array.isArray(r.steps) ? r.steps : [];
  if (rawSteps.length > MAX_STEPS) unsupported.push(i18nT('草稿超过 {p0} 步，多出的步骤没有收', { p0: MAX_STEPS }));
  const steps: WorkflowStep[] = [];
  const seen = new Set<string>();
  const existing = new Set(ctx.existingMonitors.map((m) => `${m.platform}|${m.kind}|${m.query}`));
  const drop = (why: string) => { if (unsupported.length < 12) unsupported.push(why); };

  for (const s of rawSteps.slice(0, MAX_STEPS)) {
    if (!s || typeof s !== 'object') continue;
    const why = clip(redactText(tidy(s.why)), 120);
    if (s.action === 'monitor') {
      const pid = String(s.platform || '');
      if (!isCreatorPlatformId(pid) || !defs.has(pid)) { drop(i18nT('不认识的平台：{p0}', { p0: clip(pid, 20) })); continue; }
      if (!inScope(ctx.scope, pid)) { drop(i18nT('{p0} 不在当前选的平台范围内，没有收', { p0: ctx.label(pid) })); continue; }
      const def = defs.get(pid)!;
      const kind = s.kind === 'profile' ? 'profile' : 'keyword';
      if (kind === 'keyword') {
        const q = cut(tidy(s.query), 60);
        if (!q || /^https?:/i.test(q)) { drop(i18nT('{p0} 的关键词监控缺少关键词', { p0: ctx.label(pid) })); continue; }
        if (!keywordCapable(def)) { drop(i18nT('{p0} 没有网页版公开搜索，不能做关键词监控', { p0: ctx.label(pid) })); continue; }
        pushStep({ action: 'monitor', platform: pid, kind, query: q, intervalHours: intervalAtLeast(s.intervalHours, ctx.minIntervalHours), ...(why ? { why } : {}) });
      } else {
        const url = tidy(s.query).slice(0, 500);
        if (!def.monitor.profile) { drop(i18nT('{p0} 暂不支持主页监控', { p0: ctx.label(pid) })); continue; }
        let ok = false;
        try { ok = new URL(url).protocol === 'https:' && urlBelongsToPlatform(def, url); } catch { ok = false; }
        if (!ok) { drop(i18nT('{p0} 的主页监控需要你提供完整的 {p0} 主页链接（https）', { p0: ctx.label(pid) })); continue; }
        pushStep({ action: 'monitor', platform: pid, kind, query: url.replace(/#.*$/, ''), intervalHours: intervalAtLeast(s.intervalHours, ctx.minIntervalHours), ...(why ? { why } : {}) });
      }
    } else if (s.action === 'collect') {
      const asked: string[] = (Array.isArray(s.platforms) ? s.platforms : [s.platform]).map((x: unknown) => String(x || '')).filter(Boolean);
      const platforms: CreatorPlatformId[] = [];
      let platformDropped = false;
      for (const pid of asked) {
        platformDropped = true;
        if (!isCreatorPlatformId(pid) || !defs.has(pid)) { drop(i18nT('不认识的平台：{p0}', { p0: clip(pid, 20) })); continue; }
        if (!inScope(ctx.scope, pid)) { drop(i18nT('{p0} 不在当前选的平台范围内，没有收', { p0: ctx.label(pid) })); continue; }
        if (!keywordCapable(defs.get(pid))) { drop(i18nT('{p0} 没有网页版公开搜索，不能做关键词采集', { p0: ctx.label(pid) })); continue; }
        platformDropped = false;
        if (!platforms.includes(pid)) platforms.push(pid);
      }
      // 平台全被拿掉了（原因已经写了）就不再多报一条
      if (!platforms.length && platformDropped) continue;
      const keywords: string[] = [];
      for (const k of Array.isArray(s.keywords) ? s.keywords : [s.keyword]) {
        const q = tidy(k);
        if (!q || q.length > 40 || /^https?:/i.test(q)) continue;
        if (!keywords.includes(q)) keywords.push(q);
      }
      if (keywords.length > MAX_KEYWORDS) keywords.length = MAX_KEYWORDS;
      if (!platforms.length || !keywords.length) { drop(i18nT('有一步关键词采集缺少可用的平台或关键词，没有收')); continue; }
      const minLikes = Number(s.minLikes);
      const screens = Number(s.screens);
      pushStep({
        action: 'collect', platforms, keywords,
        ...(Number.isInteger(minLikes) && minLikes > 0 && minLikes <= 1e9 ? { minLikes } : {}),
        ...(Number.isInteger(screens) && screens >= 1 && screens <= 8 ? { screens } : {}),
        ...(why ? { why } : {}),
      });
    } else {
      drop(i18nT('只能起草关键词采集、关键词监控和主页监控，其它步骤没有收'));
    }
  }

  function pushStep(step: WorkflowStep): void {
    const key = JSON.stringify({ ...step, why: undefined });
    if (seen.has(key)) return;
    seen.add(key);
    if (step.action === 'monitor' && existing.has(`${step.platform}|${step.kind}|${step.query}`)) {
      drop(i18nT('已经有一样的监控了：{p0}', { p0: clip(step.query, 40) }));
      return;
    }
    steps.push(step);
  }

  const title = clip(redactText(tidy(r.title)), 60) || i18nT('采集与监控方案');
  const draft = { title, steps, notes, unsupported };
  return { ...draft, hash: draftHash(draft), stepStates: steps.map(() => ({ state: 'pending' as const })) };
}

/** 一步 → 要调用的现成 action 与参数 */
export function stepAction(step: WorkflowStep): { action: 'monitor.save' | 'collect.job.save'; payload: Record<string, unknown> } {
  if (step.action === 'monitor') {
    return { action: 'monitor.save', payload: { platform: step.platform, kind: step.kind, query: step.query, intervalHours: step.intervalHours ?? 0 } };
  }
  return {
    action: 'collect.job.save',
    payload: {
      platforms: [...(step.platforms || [])], keywords: [...(step.keywords || [])],
      ...(step.minLikes ? { minLikes: step.minLikes } : {}), ...(step.screens ? { screens: step.screens } : {}),
    },
  };
}
