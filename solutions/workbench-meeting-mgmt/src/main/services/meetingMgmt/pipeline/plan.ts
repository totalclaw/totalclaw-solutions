/**
 * 从决议生成执行方案与任务清单：每项一个责任部门（多部门的拆开），执行事项、交付标准、建议完成时间。
 *
 * 部门必须是组织里存在的部门；模型给的部门对不上 / 日期不合法时逐项修正；模型不可用或一项都不剩时按规则兜底：
 * 决议里点到的部门名（或点到的人所在部门）各出一项，都没点到就给主持人所在部门；完成时间默认今天起 7~14 天
 * （话里有「尽快 / 本周」取 7 天），决议里写了日期就用那个日期。
 */
import { t as i18nT } from '@totalclaw/i18n';
import type { MmDecision, MmDept, MmMeeting, MmOrg, MmPlan, MmPlanItem, MmProject } from '../../../../shared/meetingMgmt/types';
import { URGENT_WORDS } from './matchWords';
import { fallbackDecisions } from './organize';
import { planPrompt, planRevisePrompt } from './prompts';
import { addDays, daysBetween, guardNumbers, isDateStr, numberTokens, parseLlmJson, truncate } from './util';
import type { MmLlm } from './types';

const DEPT_SUFFIX = /(部门|事业部|中心|部|组|室|处|科|办公室|办|团队|小组)$/;

function deptAliases(d: MmDept): string[] {
  const out = [d.name.trim()];
  const stripped = d.name.trim().replace(DEPT_SUFFIX, '');
  if (stripped.length >= 2 && stripped !== d.name.trim()) out.push(stripped);
  return out.filter(Boolean);
}

/** 模型给的部门（id / 名称 / 「A、B」）→ 组织里的部门 id 列表 */
export function resolveDepts(v: unknown, depts: MmDept[]): string[] {
  const matchExact = (s: string): string | null => {
    const byId = depts.find(d => d.id === s);
    if (byId) return byId.id;
    const byName = depts.filter(d => d.name.trim() === s);
    return byName.length === 1 ? byName[0]!.id : null;
  };
  let raw: string[];
  if (Array.isArray(v)) {
    raw = v.map(x => String(x ?? ''));
  } else if (typeof v === 'string') {
    const whole = v.trim();
    if (!whole) return [];
    const exact = matchExact(whole);
    if (exact) return [exact];
    raw = whole.split(/[、,，/&和及]+/);
  } else {
    raw = v == null ? [] : [String(v)];
  }
  const out: string[] = [];
  for (const r of raw.map(x => x.trim()).filter(Boolean)) {
    const exact = matchExact(r);
    if (exact) { out.push(exact); continue; }
    const rs = r.replace(DEPT_SUFFIX, '');
    const fuzzy = depts.filter(d => deptAliases(d).some(a => r.includes(a) || (rs.length >= 2 && a.includes(rs))));
    if (fuzzy.length === 1) out.push(fuzzy[0]!.id);
  }
  return [...new Set(out)];
}

/** 决议文字里点到的部门（按出现先后）；没点到部门时看点到的人所在部门 */
export function deptsMentioned(text: string, org: MmOrg): string[] {
  const hits: Array<{ id: string; pos: number }> = [];
  for (const d of org.depts) {
    let pos = -1;
    for (const a of deptAliases(d)) {
      const p = text.indexOf(a);
      if (p >= 0 && (pos < 0 || p < pos)) pos = p;
    }
    if (pos >= 0) hits.push({ id: d.id, pos });
  }
  if (!hits.length) {
    for (const p of org.people) {
      if (p.left || p.name.length < 2) continue;
      const pos = text.indexOf(p.name);
      if (pos >= 0 && org.depts.some(d => d.id === p.deptId)) hits.push({ id: p.deptId, pos });
    }
  }
  hits.sort((a, b) => a.pos - b.pos);
  return [...new Set(hits.map(h => h.id))];
}

/** 决议里写的日期：2026-11-30 / 2026年11月30日 / 11月30日 / 11/30；必须在今天之后一年以内 */
export function dueFromText(text: string, today: string): string | null {
  const year = Number(today.slice(0, 4));
  const validFuture = (c: string) => isDateStr(c) && c >= today && daysBetween(today, c) <= 366;
  const fullRe = /(\d{4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})\s*日?/g;
  for (const m of text.matchAll(fullRe)) {
    const c = `${m[1]}-${m[2]!.padStart(2, '0')}-${m[3]!.padStart(2, '0')}`;
    if (validFuture(c)) return c;
  }
  // 去掉已扫描的带年份日期（避免过期的 2026年10月15日 被拆成 10月15日 滚到明年），再扫描后续 M月D日
  const stripped = text.replace(fullRe, ' ');
  for (const m of stripped.matchAll(/(?<![\d/])(\d{1,2})\s*(?:月|\/)\s*(\d{1,2})\s*(?:日|号)?(?![\d/])/g)) {
    const mm = m[1]!.padStart(2, '0');
    const dd = m[2]!.padStart(2, '0');
    let c = `${year}-${mm}-${dd}`;
    if (!isDateStr(c) || c < today) c = `${year + 1}-${mm}-${dd}`;
    if (validFuture(c)) return c;
  }
  return null;
}

export function defaultDue(text: string, today: string): string {
  return addDays(today, URGENT_WORDS.some(w => text.includes(w)) ? 7 : 14);
}

function hostDept(meeting: MmMeeting, project: MmProject, org: MmOrg): string | null {
  for (const pid of [meeting.hostId, project.ownerId, meeting.createdBy]) {
    const p = org.people.find(x => x.id === pid);
    if (p && org.depts.some(d => d.id === p.deptId)) return p.deptId;
  }
  return org.depts[0]?.id ?? null;
}

/** 规则兜底：每条决议按点到的部门拆项 */
export function fallbackPlanItems(decisions: MmDecision[], meeting: MmMeeting, project: MmProject, org: MmOrg, today: string): MmPlanItem[] {
  const items: MmPlanItem[] = [];
  const fallbackDept = hostDept(meeting, project, org);
  for (const d of decisions) {
    let depts = deptsMentioned(d.text, org);
    if (!depts.length && fallbackDept) depts = [fallbackDept];
    const due = dueFromText(d.text, today) || defaultDue(d.text, today);
    const title = truncate(d.text.replace(/[。；;]+$/, ''), 60);
    for (const deptId of depts) {
      items.push({ id: '', deptId, title, standard: defaultStandard(title), due, decisionId: d.id });
    }
  }
  return items;
}

function defaultStandard(title: string): string {
  return i18nT('完成「{p0}」，在系统内更新进度并提交完成说明', { p0: truncate(title, 30) });
}

function fallbackSummary(meeting: MmMeeting, decisions: MmDecision[], items: MmPlanItem[], org: MmOrg): string {
  const deptName = (id: string) => org.depts.find(d => d.id === id)?.name || id;
  const deptCount = new Set(items.map(x => x.deptId)).size;
  const lines = [
    i18nT('根据会议「{p0}」的 {p1} 项决议，拆分为 {p2} 项任务，涉及 {p3} 个部门。', { p0: meeting.title, p1: decisions.length, p2: items.length, p3: deptCount }),
    '',
    ...items.map(x => i18nT('- {p0}：{p1}（{p2} 前完成）', { p0: deptName(x.deptId), p1: x.title, p2: x.due })),
  ];
  return lines.join('\n');
}

export async function generatePlan(i: { meeting: MmMeeting; project: MmProject; org: MmOrg; today: string; prompt?: string; llm: MmLlm }): Promise<MmPlan> {
  const { meeting, project, org, today } = i;
  let decisions = meeting.decisions || [];
  if (!decisions.length && meeting.segments?.length) decisions = fallbackDecisions(meeting.segments);
  const depts = org.depts;
  if (!decisions.length || !depts.length) {
    return {
      generatedAt: Date.now(),
      summary: decisions.length
        ? i18nT('组织里还没有部门，无法生成任务。请先同步通讯录。')
        : i18nT('这次会议没有识别出决议事项，请手动添加任务。'),
      items: [],
    };
  }

  let items: MmPlanItem[] = [];
  let summary = '';
  try {
    const raw = await i.llm(planPrompt({
      today,
      meeting: `${meeting.title} (${project.name})`,
      depts: depts.map(d => `${d.id}: ${d.name}`).join('\n'),
      decisions: decisions.map((d, k) => `${k + 1}. ${d.text}`).join('\n'),
      custom: i.prompt,
    }), { json: true, timeoutMs: 180_000 });
    const j = parseLlmJson<any>(raw);
    if (j && Array.isArray(j.items)) {
      const seen = new Set<string>();
      for (const it of j.items) {
        const title = typeof it?.title === 'string' ? truncate(it.title.replace(/\s+/g, ' '), 120) : '';
        if (title.length < 2) continue;
        const dn = Number(it?.decision);
        const dec = Number.isInteger(dn) && dn >= 1 && dn <= decisions.length ? decisions[dn - 1]! : undefined;
        const deptRaw = it?.dept ?? it?.deptId ?? it?.department;
        let ids = resolveDepts(deptRaw, depts);
        // 模型编了个组织里没有的部门：这一项不要；没给部门才按决议里点到的部门补
        if (!ids.length && (deptRaw === undefined || deptRaw === null || deptRaw === '') && dec) ids = deptsMentioned(dec.text, org);
        if (!ids.length) continue;
        const standard = typeof it?.standard === 'string' && it.standard.trim() ? truncate(it.standard.trim(), 300) : defaultStandard(title);
        let due = typeof it?.due === 'string' ? it.due.trim().slice(0, 10) : '';
        if (!isDateStr(due) || due <= today || daysBetween(today, due) > 366) {
          const t = dec?.text || title;
          due = dueFromText(t, today) || defaultDue(t, today);
        }
        for (const deptId of ids) {
          const key = `${deptId}|${title}`;
          if (seen.has(key)) continue;
          seen.add(key);
          items.push({ id: '', deptId, title, standard, due, decisionId: dec?.id });
        }
      }
      if (items.length && typeof j.summary === 'string' && j.summary.trim()) {
        const allowed = new Set([
          ...numberTokens(decisions.map(d => d.text).join('\n')),
          ...numberTokens(`${today} ${meeting.title} ${project.name}`),
          ...items.flatMap(x => numberTokens(`${x.due} ${x.title} ${x.standard}`)),
          String(items.length), String(decisions.length), String(new Set(items.map(x => x.deptId)).size),
        ]);
        summary = guardNumbers(j.summary.trim(), allowed).text;
      }
    }
  } catch {
    items = [];
  }
  if (!items.length) items = fallbackPlanItems(decisions, meeting, project, org, today);
  items = items.map((x, k) => ({ ...x, id: `pi_${k + 1}` }));
  if (!summary) summary = fallbackSummary(meeting, decisions, items, org);
  return { generatedAt: Date.now(), summary, items };
}

// ─── 一句话改方案（2026-12-05） ───────────────────────────────────────

export interface PlanReviseInput {
  items: MmPlanItem[];
  summary: string;
  instruction: string;
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
  org: MmOrg;
  today: string;
  llm: MmLlm;
}
export interface PlanReviseResult {
  /** false：没改（模型不可用 / 没看懂 / 改完一项不剩），items、summary 原样返回 */
  ok: boolean;
  /** 模型的一句话说明（没改动时多半是在问清楚） */
  reply: string;
  items: MmPlanItem[];
  summary: string;
  /** 代码比对新旧清单算出来的改动（不用模型自己的描述） */
  changes: string[];
  /** 没照办的地方（编的部门 / 人、不合法的日期…），说明原因 */
  skipped: string[];
}

const DEFAULT_ASSIGNEE = /^(默认|\(默认\)|（默认）|部门负责人|default)$/i;

/**
 * 按一句话改执行方案：模型给出改后的完整清单（no = 原序号，新加的不带），代码逐项核对——
 * 部门只认组织里有的（编的：原有项保留原部门，新加的不加）；人只认通讯录里在职且不重名的（不认得就不改下发给）；
 * 日期不合法不改；没提到的字段沿用原值；决议来源跟着原项走。不保存，交界面回填，任务负责人看过再保存 / 确认。
 */
export async function revisePlan(i: PlanReviseInput): Promise<PlanReviseResult> {
  const { org, today } = i;
  const instruction = String(i.instruction || '').trim().slice(0, 1000);
  const fail = (reply: string): PlanReviseResult => ({ ok: false, reply, items: i.items, summary: i.summary, changes: [], skipped: [] });
  if (!instruction) return fail(i18nT('请先说一下要怎么改'));
  const deptName = (id: string): string => org.depts.find((d) => d.id === id)?.name || '';
  const active = org.people.filter((p) => !p.left);
  const personName = (id?: string): string => (id ? org.people.find((p) => p.id === id)?.name || '' : '');
  const lines = i.items.map((x, k) => `${k + 1}. | ${deptName(x.deptId) || '-'} | ${x.title} | ${x.standard || '-'} | ${x.due || '-'} | ${personName(x.assigneeId) || '""'}`);
  const history = (i.history || []).slice(-6).map((h) => `${h.role === 'user' ? 'User' : 'Assistant'}: ${String(h.text || '').slice(0, 300)}`).join('\n');
  let raw: string | null = null;
  try {
    raw = await i.llm(planRevisePrompt({
      today,
      depts: org.depts.map((d) => d.name).join('\n'),
      people: active.slice(0, 400).map((p) => `${p.name} · ${deptName(p.deptId) || '-'}`).join('\n'),
      items: lines.join('\n') || '(none)',
      summary: i.summary || '',
      instruction,
      history: history || undefined,
    }), { json: true, timeoutMs: 120_000 });
  } catch {
    raw = null;
  }
  if (!raw) return fail(i18nT('没有连上大模型，这次没法按一句话改方案；可以直接在任务清单里改'));
  const j = parseLlmJson<any>(raw);
  if (!j || !Array.isArray(j.items)) return fail(i18nT('这次没看懂要怎么改，换个说法试试'));
  const reply = typeof j.reply === 'string' ? truncate(j.reply.trim(), 200) : '';

  const out: MmPlanItem[] = [];
  const skipped: string[] = [];
  const used = new Set<number>();
  let seq = 0;
  for (const it of j.items.slice(0, 200)) {
    const no = Number(it?.no);
    const base = Number.isInteger(no) && no >= 1 && no <= i.items.length && !used.has(no) ? i.items[no - 1] : undefined;
    if (base) used.add(no);
    const label = base ? i18nT('第 {n} 项', { n: no }) : i18nT('新加的一项');
    const t = typeof it?.title === 'string' ? truncate(it.title.replace(/\s+/g, ' ').trim(), 200) : '';
    const title = t.length >= 2 ? t : base?.title || '';
    if (!title) { skipped.push(i18nT('{p0}没写执行事项，没加', { p0: label })); continue; }

    let deptId = base?.deptId || '';
    const dRaw = typeof it?.dept === 'string' ? it.dept.trim() : '';
    if (dRaw && dRaw !== deptName(deptId)) {
      const ids = resolveDepts(dRaw, org.depts);
      if (ids.length) deptId = ids[0]!;
      else {
        skipped.push(base
          ? i18nT('{p0}：通讯录里没有「{p1}」这个部门，保留原部门', { p0: label, p1: truncate(dRaw, 30) })
          : i18nT('{p0}：通讯录里没有「{p1}」这个部门，没加', { p0: label, p1: truncate(dRaw, 30) }));
        if (!base) continue;
      }
    }
    if (!deptId) { skipped.push(i18nT('{p0}没有责任部门，没加', { p0: label })); continue; }

    let due = base?.due || '';
    const dueRaw = typeof it?.due === 'string' ? it.due.trim().slice(0, 10) : '';
    if (dueRaw && dueRaw !== due) {
      if (isDateStr(dueRaw)) due = dueRaw;
      else skipped.push(i18nT('{p0}：「{p1}」不是日期，完成时间没改', { p0: label, p1: truncate(dueRaw, 20) }));
    }
    if (!due) due = dueFromText(title, today) || defaultDue(title, today);

    const standard = typeof it?.standard === 'string' ? truncate(it.standard.trim(), 2000) : base?.standard || '';

    let assigneeId = base?.assigneeId;
    if (typeof it?.assignee === 'string') {
      const a = it.assignee.trim();
      if (!a || DEFAULT_ASSIGNEE.test(a)) assigneeId = undefined;
      else if (a !== personName(assigneeId)) {
        const hit = active.filter((p) => p.name === a);
        if (hit.length === 1) assigneeId = hit[0]!.id;
        else skipped.push(hit.length
          ? i18nT('{p0}：通讯录里有好几位「{p1}」，下发给没改，请在清单里选', { p0: label, p1: truncate(a, 20) })
          : i18nT('{p0}：通讯录里找不到「{p1}」，下发给没改', { p0: label, p1: truncate(a, 20) }));
      }
    }
    out.push({
      id: base?.id || `new-rv-${Date.now().toString(36)}-${seq++}`,
      deptId, title, standard, due,
      ...(base?.decisionId ? { decisionId: base.decisionId } : {}),
      ...(assigneeId ? { assigneeId } : {}),
    });
  }
  if (!out.length) return fail(i18nT('改完一项任务都不剩了，没有应用；要清空请在任务清单里手动删'));

  let summary = i.summary || '';
  if (typeof j.summary === 'string' && j.summary.trim() && j.summary.trim() !== summary.trim()) {
    // 概述里不许冒出材料里没有的数字（同生成方案）
    const allowed = new Set([
      ...numberTokens(`${i.summary} ${instruction} ${today}`),
      ...out.flatMap((x) => numberTokens(`${x.due} ${x.title} ${x.standard}`)),
      String(out.length), String(new Set(out.map((x) => x.deptId)).size),
    ]);
    summary = truncate(guardNumbers(j.summary.trim(), allowed).text, 20000);
  }
  const changes = diffPlanItems(i.items, out, org);
  if (summary !== (i.summary || '')) changes.push(i18nT('方案概述改了'));
  return { ok: true, reply, items: out, summary, changes, skipped };
}

/** 新旧任务清单逐项比对，说人话（第几项按改后的顺序） */
export function diffPlanItems(before: MmPlanItem[], after: MmPlanItem[], org: MmOrg): string[] {
  const deptName = (id: string): string => org.depts.find((d) => d.id === id)?.name || id || '-';
  const who = (id?: string): string => (id ? org.people.find((p) => p.id === id)?.name || id : i18nT('部门默认'));
  const old = new Map(before.map((x) => [x.id, x] as const));
  const out: string[] = [];
  after.forEach((x, k) => {
    const n = k + 1;
    const o = old.get(x.id);
    if (!o) { out.push(i18nT('新加第 {n} 项「{p0}」（{p1}，{p2} 完成）', { n, p0: truncate(x.title, 40), p1: deptName(x.deptId), p2: x.due })); return; }
    const parts: string[] = [];
    if (o.deptId !== x.deptId) parts.push(i18nT('责任部门 {p0} → {p1}', { p0: deptName(o.deptId), p1: deptName(x.deptId) }));
    if (o.title !== x.title) parts.push(i18nT('执行事项改为「{p0}」', { p0: truncate(x.title, 40) }));
    if ((o.standard || '') !== (x.standard || '')) parts.push(i18nT('交付标准改了'));
    if (o.due !== x.due) parts.push(i18nT('完成时间 {p0} → {p1}', { p0: o.due || '-', p1: x.due }));
    if ((o.assigneeId || '') !== (x.assigneeId || '')) parts.push(i18nT('下发给 {p0} → {p1}', { p0: who(o.assigneeId), p1: who(x.assigneeId) }));
    if (parts.length) out.push(i18nT('第 {n} 项「{p0}」：{p1}', { n, p0: truncate(x.title, 30), p1: parts.join(i18nT('；')) }));
  });
  const kept = new Set(after.map((x) => x.id));
  for (const o of before) if (!kept.has(o.id)) out.push(i18nT('删掉了「{p0}」', { p0: truncate(o.title, 40) }));
  return out;
}
