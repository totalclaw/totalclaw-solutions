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
import { calendarHint, planPrompt, planRevisePrompt } from './prompts';
import { addDays, allowedNumbers, cnToInt, daysBetween, guardNumbers, isDateStr, parseLlmJson, truncate } from './util';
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

/**
 * 决议文字里点到的部门（按出现先后）；没点到部门时看点到的人所在部门。
 * support = 决议出处（decisionSupport）：给了就只认出处里也出现的人名 —— 模型整理决议时可能写进会上没人说过的名字，不能按它派活。
 */
export function deptsMentioned(text: string, org: MmOrg, support?: string): string[] {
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
      if (pos >= 0 && (support === undefined || support.includes(p.name)) && org.depts.some(d => d.id === p.deptId)) hits.push({ id: p.deptId, pos });
    }
  }
  hits.sort((a, b) => a.pos - b.pos);
  return [...new Set(hits.map(h => h.id))];
}

/** 决议的出处：支撑它的发言原文 + 这些发言的发言人姓名；手加的决议没有出处（不核对，返回 undefined） */
export function decisionSupport(d: MmDecision, meeting: Pick<MmMeeting, 'segments' | 'speakers'>, org: MmOrg): string | undefined {
  if (!d.segmentIds?.length) return undefined;
  const ids = new Set(d.segmentIds);
  const segs = (meeting.segments || []).filter((s) => ids.has(s.id));
  const speaker = (label: string) => org.people.find((p) => p.id === (meeting.speakers || []).find((x) => x.label === label)?.personId)?.name || '';
  return segs.map((s) => `${speaker(s.speakerLabel)} ${s.text}`).join('\n');
}

/** 「十二月十五号」「二〇二七年一月五日」里的中文数字换成阿拉伯数字（转写出来的决议常是这种写法）；只动「年 / 月 / 日 / 号」前面的 */
function cnDatesToDigits(text: string): string {
  const num = (raw: string, max: number): string | null => {
    const v = cnToInt(raw);
    return v !== null && Number.isInteger(v) && v >= 1 && v <= max ? String(v) : null;
  };
  return text
    .replace(/([零〇一二三四五六七八九]{4})年/g, (m, y: string) => { const v = cnToInt(y); return v !== null && v >= 2000 && v <= 2100 ? `${v}年` : m; })
    .replace(/([一二两三四五六七八九十]{1,3})月([一二两三四五六七八九十]{1,3})(日|号)/g, (m, mo: string, d: string, tail: string) => {
      const mm = num(mo, 12);
      const dd = num(d, 31);
      return mm && dd ? `${mm}月${dd}${tail}` : m;
    });
}

/** 文字里写明的日期，按出现顺序；full = 带着年份写的。只要今天之后一年以内的 */
function scanDates(text: string, today: string): Array<{ at: number; date: string; full: boolean }> {
  const year = Number(today.slice(0, 4));
  const validFuture = (c: string) => isDateStr(c) && c >= today && daysBetween(today, c) <= 366;
  const src = cnDatesToDigits(text);
  const found: Array<{ at: number; date: string; full: boolean }> = [];
  const fullRe = /(\d{4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})\s*日?/g;
  for (const m of src.matchAll(fullRe)) {
    const c = `${m[1]}-${m[2]!.padStart(2, '0')}-${m[3]!.padStart(2, '0')}`;
    if (validFuture(c)) found.push({ at: m.index!, date: c, full: true });
  }
  // 带年份的日期先用等长空格盖掉（避免过期的 2026年10月15日 被拆成 10月15日 滚到明年；位置不变，才能按出现顺序排），再扫 M月D日
  const stripped = src.replace(fullRe, (m) => ' '.repeat(m.length));
  for (const m of stripped.matchAll(/(?<![\d/])(\d{1,2})\s*(?:月|\/)\s*(\d{1,2})\s*(?:日|号)?(?![\d/])/g)) {
    const mm = m[1]!.padStart(2, '0');
    const dd = m[2]!.padStart(2, '0');
    let c = `${year}-${mm}-${dd}`;
    if (!isDateStr(c) || c < today) c = `${year + 1}-${mm}-${dd}`;
    if (validFuture(c)) found.push({ at: m.index!, date: c, full: false });
  }
  return found.sort((a, b) => a.at - b.at);
}

/** 文字里写明的全部日期（按出现顺序、去重）：2026-11-30 / 2026年11月30日 / 11月30日 / 11/30 / 十二月十五号 */
export function datesFromText(text: string, today: string): string[] {
  return [...new Set(scanDates(text, today).map((x) => x.date))];
}

/** 决议里写的日期：带年份的优先，其次按出现顺序；必须在今天之后一年以内，没有返回 null */
export function dueFromText(text: string, today: string): string | null {
  const all = scanDates(text, today);
  return (all.find((x) => x.full) ?? all[0])?.date ?? null;
}

export function defaultDue(text: string, today: string): string {
  return addDays(today, URGENT_WORDS.some(w => text.includes(w)) ? 7 : 14);
}

function hostDept(meeting: MmMeeting, project: MmProject | undefined, org: MmOrg): string | null {
  for (const pid of [meeting.hostId, project?.ownerId, meeting.createdBy]) {
    const p = org.people.find(x => x.id === pid);
    if (p && org.depts.some(d => d.id === p.deptId)) return p.deptId;
  }
  return org.depts[0]?.id ?? null;
}

/** 规则兜底：每条决议按点到的部门拆项 */
export function fallbackPlanItems(decisions: MmDecision[], meeting: MmMeeting, project: MmProject | undefined, org: MmOrg, today: string): MmPlanItem[] {
  const items: MmPlanItem[] = [];
  const fallbackDept = hostDept(meeting, project, org);
  for (const d of decisions) {
    let depts = deptsMentioned(d.text, org, decisionSupport(d, meeting, org));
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

/**
 * 2.1.0 起会议可以不挂项目、也可以关联多个项目：project 是第一个关联项目（可以没有），projects 是全部关联项目。
 * 关联了多个项目时让模型给每项任务建议一个（只能选列出来的，或不挂）；只有一个 / 没有时不问。
 */
export async function generatePlan(i: { meeting: MmMeeting; project?: MmProject; projects?: MmProject[]; org: MmOrg; today: string; prompt?: string; llm: MmLlm }): Promise<MmPlan> {
  const { meeting, org, today } = i;
  const projects = i.projects ?? (i.project ? [i.project] : []);
  const project = i.project ?? projects[0];
  const projectLabel = projects.map((p) => p.name).join('、');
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
      meeting: projectLabel ? `${meeting.title} (${projectLabel})` : meeting.title,
      depts: depts.map(d => `${d.id}: ${d.name}`).join('\n'),
      decisions: decisions.map((d, k) => `${k + 1}. ${d.text}`).join('\n'),
      material: meeting.decisions?.length ? decisionMaterial({ decisions, segments: meeting.segments }) || undefined : undefined,
      custom: i.prompt,
      ...(projects.length > 1 ? { projects: projects.map((p) => `${p.id}: ${p.name}`).join('\n') } : {}),
    }), { json: true, timeoutMs: 180_000 });
    const j = parseLlmJson<any>(raw);
    if (j && Array.isArray(j.items)) {
      const seen = new Set<string>();
      // 执行建议里的数字只认决议、会议材料里有的（同概述）
      const actionNums = new Set([
        ...allowedNumbers([decisions.map((d) => d.text).join('\n'), decisionMaterial({ decisions, segments: meeting.segments }), `${meeting.title} ${projectLabel}`]),
        ...allowedNumbers(today, { strict: true }),
      ]);
      for (const it of j.items) {
        // 执行事项、完成标准里的数字同执行建议：只认决议、会议材料里有的（模型给的完成时间也认），对不上的句子去掉
        const dueRaw = typeof it?.due === 'string' ? it.due.trim().slice(0, 10) : '';
        const dueOk = isDateStr(dueRaw) && dueRaw > today && daysBetween(today, dueRaw) <= 366;
        const itemNums = dueOk ? new Set([...actionNums, ...allowedNumbers(dueRaw)]) : actionNums;
        const title = typeof it?.title === 'string' ? guardNumbers(truncate(it.title.replace(/\s+/g, ' '), 120), itemNums).text : '';
        if (title.length < 2) continue;
        const dn = Number(it?.decision);
        const dec = Number.isInteger(dn) && dn >= 1 && dn <= decisions.length ? decisions[dn - 1]! : undefined;
        const deptRaw = it?.dept ?? it?.deptId ?? it?.department;
        let ids = resolveDepts(deptRaw, depts);
        // 模型编了个组织里没有的部门：这一项不要；没给部门才按决议里点到的部门补
        if (!ids.length && (deptRaw === undefined || deptRaw === null || deptRaw === '') && dec) ids = deptsMentioned(dec.text, org, decisionSupport(dec, meeting, org));
        if (!ids.length) continue;
        const standard = (typeof it?.standard === 'string' ? guardNumbers(truncate(it.standard.trim(), 300), itemNums).text : '') || defaultStandard(title);
        let due = dueRaw;
        if (!dueOk) {
          const t = dec?.text || title;
          due = dueFromText(t, today) || defaultDue(t, today);
        } else if (dec) {
          // 决议里写明了期限，模型给的完成时间却比它还晚：以决议为准（比决议早的不动 —— 可能是前置步骤）
          const written = datesFromText(dec.text, today);
          if (written.length && due > written.reduce((a, b) => (a > b ? a : b))) due = dueFromText(dec.text, today)!;
        }
        // 多个项目时模型建议的项目：认 id 或名字；认不出的不填（= 默认第一个项目，任务负责人在方案里改）；"" = 不挂项目
        let projectId: string | undefined;
        if (projects.length > 1 && it?.project !== undefined && it?.project !== null) {
          const raw = String(it.project).trim();
          projectId = raw === '' ? '' : projects.find((p) => p.id === raw || p.name === raw)?.id;
        }
        const actions = normActions(it?.actions ?? it?.steps, new Set([...actionNums, ...allowedNumbers(`${title} ${standard} ${due}`)]));
        for (const deptId of ids) {
          const key = `${deptId}|${title}`;
          if (seen.has(key)) continue;
          seen.add(key);
          items.push({ id: '', deptId, title, standard, due, decisionId: dec?.id, ...(projectId !== undefined ? { projectId } : {}), ...(actions ? { actions } : {}) });
        }
      }
      if (items.length && typeof j.summary === 'string' && j.summary.trim()) {
        // 今天的日期只给同一个日期作证（不让「12-09」放过「9 项」）；决议和任务内容里的日期拆开也认
        const allowed = new Set([
          ...allowedNumbers([decisions.map(d => d.text).join('\n'), `${meeting.title} ${projectLabel}`, ...items.map(x => `${x.due} ${x.title} ${x.standard}`)]),
          ...allowedNumbers(today, { strict: true }),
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

/**
 * 执行建议（2.14.0 叫行动计划）：一行一步、统一编号「1. 」；最多 8 步、每步 160 字。模型给数组或带编号的多行都认；
 * 一步里有材料里没有的数字，这一步去掉（同概述的数字核对）。
 */
export function normActions(v: unknown, allowed: Set<string>): string {
  const raw = Array.isArray(v) ? v.map((x) => String(x ?? '')).join('\n') : typeof v === 'string' ? v : '';
  const steps = raw.split(/\r?\n/)
    .map((l) => l.replace(/^\s*(?:[-*+•·]|[（(]?\d{1,2}[.)）、．]|[一二三四五六七八九十]+[、.．])\s*/, '').replace(/\s+/g, ' ').trim())
    .filter((l) => l.length >= 2)
    .slice(0, 8)
    .map((l) => guardNumbers(truncate(l, 160), allowed).text.trim())
    .filter((l) => l.length >= 2);
  return steps.map((l, k) => `${k + 1}. ${l}`).join('\n');
}
/** 执行建议给模型看的一格最多多少字（整份清单的执行建议加起来不超过 ACTIONS_FULL_CAP 时给全文） */
const ACTIONS_INLINE = 240;
const ACTIONS_FULL_CAP = 12_000;
/** 给模型看的一格：多行压成一行（「1. … / 2. …」）；full=false 时太长截断 */
function actionsInline(a?: string, full = false): string {
  const t = a?.trim() ? a.trim().replace(/\n+/g, ' / ') : '';
  return t ? (full ? t : truncate(t, ACTIONS_INLINE)) : '""';
}

// ─── 一句话改方案（2026-12-05） ───────────────────────────────────────

/**
 * 会议材料（2.6.3，客户「拆的不够细」）：每条决议 + 支撑它的发言原文（按 decision.segmentIds），给生成方案和「拆细」用——
 * 只给决议一句话时模型只能把一句话切两半（真模型实测）。每条发言材料限 600 字、总共限 maxChars。
 */
export function decisionMaterial(meeting: Pick<MmMeeting, 'decisions' | 'segments'>, maxChars = 8000): string {
  const segText = new Map((meeting.segments || []).map((s) => [s.id, String(s.text || '').replace(/\s+/g, ' ').trim()] as const));
  const out: string[] = [];
  let total = 0;
  (meeting.decisions || []).forEach((d, k) => {
    const said = (d.segmentIds || []).map((id) => segText.get(id) || '').filter(Boolean).join(' / ');
    const line = `${k + 1}. ${d.text}${said ? `\n   said: ${truncate(said, 600)}` : ''}`;
    if (total + line.length > maxChars) return;
    total += line.length;
    out.push(line);
  });
  return out.join('\n');
}

export interface PlanReviseInput {
  /** 会议材料（决议 + 支撑发言，见 decisionMaterial）：「拆细」时让模型有东西可拆 */
  material?: string;
  /** 决议 id → 序号（清单里标「来自决议几」，和材料里的序号对上） */
  decisionNo?: Record<string, number>;
  items: MmPlanItem[];
  summary: string;
  instruction: string;
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
  org: MmOrg;
  today: string;
  llm: MmLlm;
  /** 部门 id → 默认下发给谁（名字）：给模型回答「这项现在谁负责」用；不给就只知道「部门默认」 */
  defaults?: Record<string, string>;
}
export interface PlanReviseResult {
  /** false：没改（模型不可用 / 没看懂 / 改完一项不剩），items、summary 原样返回 */
  ok: boolean;
  /** 一句话说明：没有改动时是原因（代码判定「没有改动」在前，模型的解释在后） */
  reply: string;
  /** 模型要先问清楚（指代不清、没说改成什么）：它的问题；这一轮通常没有改动 */
  ask?: string;
  items: MmPlanItem[];
  summary: string;
  /** 代码比对新旧清单算出来的改动（不用模型自己的描述） */
  changes: string[];
  /** 改过 / 新加 / 挪过位置的任务 id（界面据此高亮并滚到第一处） */
  changedIds: string[];
  /** 没照办的地方（编的部门 / 人、不合法或已过去的日期、对不上号的序号…），说明原因 */
  skipped: string[];
}

// i18n-ignore：「（把）销售部（的任务）都下发给张晶晶」「所有任务都交给…」「市场部和销售部的任务统一由…负责」（和用户原话比对）
const BULK_ASSIGN = /^(?:请|麻烦|帮我|帮忙)?\s*(?:把|将)?\s*(.+?)\s*(?:都|全部|全都|统一|一律)\s*(?:下发给|交给|派给|分给|由)\s*([^，,。；;！!？?\s]{1,24}?)\s*(?:来?\s*负责|吧)?\s*[。.!！]?$/;
// 「这些 / 上面的」指的是哪几项要看上文（助手看不到），不当成所有任务
const ALL_SCOPE = /^(?:清单里|方案里|这里)?\s*的?\s*(?:所有|全部|全|每一?项|各项)?\s*的?\s*(?:任务|事项)?$/;
/**
 * 整组改「下发给」：范围是所有任务，或者一个 / 几个部门（名字和通讯录里的部门一字不差）；认不准返回 null（交给模型）。
 * 返回逐项的 update（人名照原话，后面按通讯录认人、重名按任务所在部门认，认不出的列在「没照办」里）。
 */
export function bulkAssignOps(instruction: string, items: MmPlanItem[], org: MmOrg): Array<{ op: 'update'; no: number; assignee: string }> | null {
  const m = BULK_ASSIGN.exec(String(instruction || '').trim());
  if (!m) return null;
  const scope = m[1]!.replace(/\s*的?\s*(任务|事项)\s*$/, '').replace(/\s*的\s*$/, '').trim();
  let pick: (x: MmPlanItem) => boolean;
  if (!scope || ALL_SCOPE.test(scope) || ALL_SCOPE.test(m[1]!.trim())) pick = () => true;
  else {
    const ids: string[] = [];
    for (const part of scope.split(/\s*[、,，/和及]\s*/).filter(Boolean)) {
      const d = org.depts.filter((x) => x.name.trim() === part);
      if (d.length !== 1) return null;
      ids.push(d[0]!.id);
    }
    pick = (x) => ids.includes(x.deptId);
  }
  const who = m[2]!.trim();
  if (!who || DEFAULT_ASSIGNEE.test(who)) return null;
  const ops = items.map((x, k) => (pick(x) ? { op: 'update' as const, no: k + 1, assignee: who } : null)).filter((x): x is { op: 'update'; no: number; assignee: string } => !!x);
  return ops.length ? ops : null;
}

const DEFAULT_ASSIGNEE = /^(默认|\(默认\)|（默认）|部门负责人|部门默认|default)$/i;
/** 「名字@部门」「名字·部门」「名字（部门）」：重名时模型用来指明是哪位 */
const NAME_WITH_DEPT = /^(.+?)\s*(?:[@·•|｜]\s*(.+)|[（(]\s*(.+?)\s*[）)])$/;

/**
 * 对话改任务：模型只给出要做的操作（update / add / delete / move，no = 当前清单里的序号），代码逐条核对后应用——
 * 没提到的任务不经过模型（整份重写时模型漏写一项就等于删掉一项）。
 * 部门只认组织里有的（编的：原有项保留原部门，新加的不加）；人只认通讯录里在职的，重名按「名字@部门」或任务所在部门认，认不出就不改并列出是哪几位；
 * 日期不合法 / 已经过去的不改；序号对不上的跳过；决议来源跟着原项走。不保存，交界面回填，任务负责人看过再保存 / 确认。
 */
export async function revisePlan(i: PlanReviseInput): Promise<PlanReviseResult> {
  const { org, today } = i;
  const instruction = String(i.instruction || '').trim().slice(0, 1000);
  const fail = (reply: string): PlanReviseResult => ({ ok: false, reply, items: i.items, summary: i.summary, changes: [], changedIds: [], skipped: [] });
  if (!instruction) return fail(i18nT('请先说一下要怎么改'));
  const deptName = (id: string): string => org.depts.find((d) => d.id === id)?.name || '';
  const active = org.people.filter((p) => !p.left);
  const personName = (id?: string): string => (id ? org.people.find((p) => p.id === id)?.name || '' : '');
  // 执行建议给全文（只给前 240 字时改其中一步，后面几步就丢了）；整份太长才截断，截断了的那格下面不让改
  const fullActions = i.items.reduce((n, x) => n + (x.actions?.length || 0), 0) <= ACTIONS_FULL_CAP;
  const lines = i.items.map((x, k) => `${k + 1}. | ${deptName(x.deptId) || '-'} | ${x.title} | ${x.standard || '-'} | ${x.start || '""'} | ${x.due || '-'} | ${personName(x.assigneeId) || '""'} | ${actionsInline(x.actions, fullActions)} | ${(x.decisionId && i.decisionNo?.[x.decisionId]) || '-'}`);
  const history = (i.history || []).slice(-6).map((h) => `${h.role === 'user' ? 'User' : 'Assistant'}: ${String(h.text || '').slice(0, 300)}`).join('\n');
  // 2.14.0「销售部的任务都下发给张晶晶」「所有任务都交给…」：整组改下发给谁不经过模型（模型逐项列 update 时会漏项）；认不准的照常交给模型
  const fast = bulkAssignOps(instruction, i.items, org);
  // 整组下发给一个重名的人：按各项所在部门认会分给不同的人 / 有的认不出 —— 先问是哪一位，不拆开
  if (fast) {
    const cands = active.filter((p) => p.name === fast[0]!.assignee);
    const picks = new Set(fast.map((o) => { const c = cands.filter((p) => p.deptId === i.items[o.no - 1]!.deptId); return c.length === 1 ? c[0]!.id : ''; }));
    if (cands.length > 1 && (picks.size !== 1 || picks.has(''))) {
      const list = cands.map((p) => i18nT('{p0}（{p1}）', { p0: p.name, p1: deptName(p.deptId) || '-' })).join(i18nT('、'));
      return { ...fail(''), ok: true, ask: i18nT('通讯录里有 {n} 位「{p0}」：{p1}。要下发给哪一位？可以说「{p0}@部门」', { n: cands.length, p0: fast[0]!.assignee, p1: list }) };
    }
  }
  let raw: string | null = fast ? JSON.stringify({ ops: fast, reply: '' }) : null;
  if (!fast) {
    try {
      raw = await i.llm(planRevisePrompt({
        calendar: calendarHint(today),
        depts: org.depts.map((d) => d.name).join('\n'),
        people: active.slice(0, 400).map((p) => `${p.name} · ${deptName(p.deptId) || '-'}`).join('\n'),
        defaults: i.defaults ? [...new Set(i.items.map((x) => x.deptId))].filter((d) => deptName(d)).map((d) => `${deptName(d)}: ${i.defaults![d] || '(none)'}`).join('\n') : undefined,
        items: lines.join('\n') || '(none)',
        summary: i.summary || '',
        instruction,
        history: history || undefined,
        material: i.material?.trim() || undefined,
      }), { json: true, timeoutMs: 120_000 });
    } catch {
      raw = null;
    }
  }
  if (!raw) return fail(i18nT('没有连上大模型，这次没法按对话改任务；可以直接在任务清单里改'));
  const j = parseLlmJson<any>(raw);
  const ask = typeof j?.ask === 'string' ? truncate(j.ask.trim(), 300) : '';
  // 只认 ops；旧协议那种整份 items 不认（把「只列了要改的几项」当成整份清单会误删其余的）
  if (!j || typeof j !== 'object' || (!Array.isArray(j.ops) && !ask && typeof j.summary !== 'string' && typeof j.reply !== 'string')) return fail(i18nT('这次没看懂要怎么改，换个说法试试'));
  const ops: any[] = Array.isArray(j.ops) ? j.ops.slice(0, 400) : [];
  const modelReply = typeof j.reply === 'string' ? truncate(j.reply.trim(), 200) : '';

  interface Row { item: MmPlanItem; no?: number; deleted?: boolean; after?: number }
  const reviseNums = new Set([
    ...allowedNumbers([instruction, i.material || '', ...i.items.map((x) => `${x.title} ${x.standard} ${x.start || ''} ${x.due} ${x.actions || ''}`)]),
    ...allowedNumbers(today, { strict: true }),
  ]);
  const rows: Row[] = i.items.map((x, k) => ({ item: { ...x }, no: k + 1 }));
  const byNo = (n: number): Row | undefined => rows.find((r) => r.no === n && !r.deleted);
  const skipped: string[] = [];
  let seq = 0;
  let valid = 0;

  /** 认人：'' / 「默认」= 清空；整串就是一个人名优先（名字里本身带 · 的）；重名看「名字@部门」，没写部门看任务所在部门 */
  const pickAssignee = (text: string, deptId: string, label: string): { id?: string; ok: boolean } => {
    const a = text.trim();
    if (!a || DEFAULT_ASSIGNEE.test(a)) return { ok: true };
    let cands = active.filter((p) => p.name === a);
    let hint = '';
    const m = NAME_WITH_DEPT.exec(a);
    if (!cands.length && m) {
      cands = active.filter((p) => p.name === m[1]!.trim());
      hint = (m[2] || m[3] || '').trim();
    }
    const shown = truncate(m && !active.some((p) => p.name === a) ? m[1]!.trim() : a, 20);
    if (!cands.length) {
      skipped.push(i18nT('{p0}：通讯录里找不到「{p1}」，下发给没改', { p0: label, p1: shown }));
      return { ok: false };
    }
    if (cands.length === 1) return { id: cands[0]!.id, ok: true };
    const hinted = hint ? resolveDepts(hint, org.depts) : [];
    const narrowed = hint ? cands.filter((p) => hinted.includes(p.deptId)) : cands.filter((p) => p.deptId === deptId);
    if (narrowed.length === 1) return { id: narrowed[0]!.id, ok: true };
    const where = [...new Set(cands.map((p) => deptName(p.deptId) || '-'))].join(i18nT('、'));
    skipped.push(i18nT('{p0}：通讯录里有 {n} 位「{p1}」（{p2}），下发给没改，请说明是哪个部门的', { p0: label, n: cands.length, p1: shown, p2: where }));
    return { ok: false };
  };

  /** 把一步操作里的字段套到一项任务上（isNew：新加的，部门 / 执行事项不合格就整项不加）；返回 false = 这项不要了 */
  const applyFields = (item: MmPlanItem, op: any, label: string, isNew: boolean): boolean => {
    const t = typeof op?.title === 'string' ? truncate(op.title.replace(/\s+/g, ' ').trim(), 200) : '';
    if (t.length >= 2) item.title = t;
    if (!item.title && isNew) { skipped.push(i18nT('{p0}没写执行事项，没加', { p0: label })); return false; }

    const dRaw = typeof op?.dept === 'string' ? op.dept.trim() : '';
    let deptChanged = false;
    if (dRaw && dRaw !== deptName(item.deptId)) {
      const ids = resolveDepts(dRaw, org.depts);
      if (ids.length) { deptChanged = ids[0] !== item.deptId; item.deptId = ids[0]!; }
      else {
        skipped.push(isNew
          ? i18nT('{p0}：通讯录里没有「{p1}」这个部门，没加', { p0: label, p1: truncate(dRaw, 30) })
          : i18nT('{p0}：通讯录里没有「{p1}」这个部门，保留原部门', { p0: label, p1: truncate(dRaw, 30) }));
        if (isNew) return false;
      }
    }
    if (!item.deptId && isNew) { skipped.push(i18nT('{p0}没有责任部门，没加', { p0: label })); return false; }

    const dueRaw = typeof op?.due === 'string' ? op.due.trim().slice(0, 10) : '';
    if (dueRaw && dueRaw !== item.due) {
      if (!isDateStr(dueRaw)) skipped.push(i18nT('{p0}：「{p1}」不是日期，完成时间没改', { p0: label, p1: truncate(dueRaw, 20) }));
      else if (dueRaw < today) skipped.push(i18nT('{p0}：{p1} 已经过去了，完成时间没改', { p0: label, p1: dueRaw }));
      else item.due = dueRaw;
    }
    if (!item.due && isNew) {
      item.due = dueFromText(item.title, today) || defaultDue(item.title, today);
      skipped.push(i18nT('{p0}：没有给出可用的完成时间，先填了 {p1}，请核对', { p0: label, p1: item.due }));
    }

    // 2.6.3 开始日期（实测：说「开始日期改成 X」模型只能改完成时间）：'' = 清掉（下发当天）；不能晚于完成时间
    if (typeof op?.start === 'string') {
      const sRaw = op.start.trim().slice(0, 10);
      if (!sRaw) delete item.start;
      else if (!isDateStr(sRaw)) skipped.push(i18nT('{p0}：「{p1}」不是日期，开始日期没改', { p0: label, p1: truncate(sRaw, 20) }));
      else if (item.due && sRaw > item.due) skipped.push(i18nT('{p0}：开始日期 {p1} 晚于完成时间 {p2}，没改', { p0: label, p1: sRaw, p2: item.due }));
      else item.start = sRaw;
    }

    if (typeof op?.standard === 'string') item.standard = truncate(op.standard.trim(), 2000);

    // 执行建议（2.14.0 叫行动计划）：'' = 清掉；数字只认这句话、会议材料、清单里有的
    if ((typeof op?.actions === 'string' || Array.isArray(op?.actions)) && !isNew && actionsInline(item.actions, fullActions) !== actionsInline(item.actions, true)) {
      // 这格没给模型看全：照它写的改会丢掉没看到的那几步
      skipped.push(i18nT('{p0}：执行建议太长，这次没法让 AI 看全，没改；请在任务清单里直接改', { p0: label }));
    } else if (typeof op?.actions === 'string' || Array.isArray(op?.actions)) {
      const a = normActions(op.actions, new Set([...reviseNums, ...allowedNumbers(`${item.title} ${item.standard} ${item.start || ''} ${item.due}`)]));
      if (a) item.actions = a;
      else if (typeof op.actions === 'string' && !op.actions.trim()) delete item.actions;
      else skipped.push(i18nT('{p0}：执行建议没写出可用的内容，没改', { p0: label }));
    }

    if (typeof op?.assignee === 'string') {
      if (op.assignee.trim() !== personName(item.assigneeId) || deptChanged) {
        const got = pickAssignee(op.assignee, item.deptId, label);
        if (got.ok) { if (got.id) item.assigneeId = got.id; else delete item.assigneeId; }
      }
    } else if (deptChanged && item.assigneeId) {
      // 换了责任部门又没说交给谁：原来点名的人不跟过去，交给新部门的默认下发人
      delete item.assigneeId;
    }
    return true;
  };

  for (const op of ops) {
    const kind = String(op?.op || '').trim().toLowerCase();
    const no = Number(op?.no);
    if (kind === 'update' || kind === 'delete' || kind === 'move') {
      const row = Number.isInteger(no) ? byNo(no) : undefined;
      if (!row) { skipped.push(i18nT('清单里没有第 {n} 项，这一步没做', { n: Number.isFinite(no) ? no : '?' })); continue; }
      if (kind === 'delete') { row.deleted = true; valid++; continue; }
      if (kind === 'update') { applyFields(row.item, op, i18nT('第 {n} 项', { n: no }), false); valid++; continue; }
      const to = Number(op?.to);
      if (!Number.isInteger(to)) { skipped.push(i18nT('第 {n} 项要挪到哪儿没说清楚，这一步没做', { n: no })); continue; }
      rows.splice(rows.indexOf(row), 1);
      const live = rows.filter((r) => !r.deleted);
      const anchor = live[Math.min(Math.max(1, to), live.length + 1) - 1];
      rows.splice(anchor ? rows.indexOf(anchor) : rows.length, 0, row);
      valid++;
      continue;
    }
    if (kind === 'add') {
      const item: MmPlanItem = { id: `new-rv-${Date.now().toString(36)}-${seq++}`, deptId: '', title: '', standard: '', due: '' };
      const t = typeof op?.title === 'string' ? op.title.replace(/\s+/g, ' ').trim() : '';
      if (!applyFields(item, op, t ? i18nT('新加的「{p0}」', { p0: truncate(t, 20) }) : i18nT('新加的一项'), true)) continue;
      const after = Number(op?.after);
      let at = rows.length;
      if (Number.isInteger(after)) {
        const k = rows.findIndex((r) => r.no === after);
        if (k >= 0) {
          at = k + 1;
          // 同一项后面连着加几项：按给出的先后排
          while (at < rows.length && rows[at]!.no === undefined && rows[at]!.after === after) at++;
        }
      }
      // 拆细（跟在第 N 项后面加）：决议来源、所属项目跟着第 N 项走（「来自决议几」不丢）
      const src = Number.isInteger(after) ? rows.find((r) => r.no === after)?.item : undefined;
      if (src?.decisionId && !item.decisionId) item.decisionId = src.decisionId;
      if (src && src.projectId !== undefined && item.projectId === undefined) item.projectId = src.projectId;
      rows.splice(at, 0, { item, ...(Number.isInteger(after) ? { after } : {}) });
      valid++;
      continue;
    }
    skipped.push(i18nT('有一步操作没看懂，跳过了'));
  }

  const out = rows.filter((r) => !r.deleted).map((r) => r.item);
  if (!out.length) return fail(i18nT('改完一项任务都不剩了，没有应用；要清空请在任务清单里手动删'));

  let summary = i.summary || '';
  if (typeof j.summary === 'string' && j.summary.trim() && j.summary.trim() !== summary.trim()) {
    // 概述里不许冒出材料里没有的数字（同生成方案）
    const allowed = new Set([
      ...allowedNumbers([`${i.summary} ${instruction}`, ...out.map((x) => `${x.due} ${x.title} ${x.standard}`)]),
      ...allowedNumbers(today, { strict: true }),
      String(out.length), String(new Set(out.map((x) => x.deptId)).size),
    ]);
    summary = truncate(guardNumbers(j.summary.trim(), allowed).text, 20000);
  }
  const diff = diffPlan(i.items, out, org);
  const changes = diff.lines;
  if (summary !== (i.summary || '')) changes.push(i18nT('方案概述改了'));
  // 没有改动时的那句话由代码定调：模型说「已改好」而实际一处没动的，不能照搬
  let reply = modelReply;
  if (!changes.length && !skipped.length && !ask) {
    reply = valid ? i18nT('没有改动：任务清单里已经是这样了') : i18nT('没有改动。{p0}', { p0: modelReply }).trim();
  }
  return { ok: true, reply, ...(ask ? { ask } : {}), items: out, summary, changes, changedIds: diff.ids, skipped };
}

/**
 * 新旧任务清单逐项比对，说人话。序号用改之前的（用户说「第 8 项」时看到的就是那个号）；
 * 位置因为前面删 / 加 / 挪了而变了的，补一句现在排第几。
 */
export function diffPlanItems(before: MmPlanItem[], after: MmPlanItem[], org: MmOrg): string[] {
  return diffPlan(before, after, org).lines;
}
function diffPlan(before: MmPlanItem[], after: MmPlanItem[], org: MmOrg): { lines: string[]; ids: string[] } {
  const deptName = (id: string): string => org.depts.find((d) => d.id === id)?.name || id || '-';
  const who = (id?: string): string => {
    if (!id) return i18nT('部门默认');
    const p = org.people.find((x) => x.id === id);
    if (!p) return id;
    // 重名的带上部门，免得看不出换成了哪一位
    return org.people.filter((x) => !x.left && x.name === p.name).length > 1 ? i18nT('{p0}（{p1}）', { p0: p.name, p1: deptName(p.deptId) }) : p.name;
  };
  const oldNo = new Map(before.map((x, k) => [x.id, k + 1] as const));
  const old = new Map(before.map((x) => [x.id, x] as const));

  // 留下来的项里哪些是「被挪动的」：按新顺序读它们的旧序号，不在最长递增子序列里的就是
  const kept = after.filter((x) => oldNo.has(x.id));
  const seqNo = kept.map((x) => oldNo.get(x.id)!);
  const len = seqNo.map(() => 1);
  const prev = seqNo.map(() => -1);
  let best = -1;
  for (let a = 0; a < seqNo.length; a++) {
    for (let b = 0; b < a; b++) if (seqNo[b]! < seqNo[a]! && len[b]! + 1 > len[a]!) { len[a] = len[b]! + 1; prev[a] = b; }
    if (best < 0 || len[a]! > len[best]!) best = a;
  }
  const still = new Set<string>();
  for (let k = best; k >= 0; k = prev[k]!) still.add(kept[k]!.id);
  const moved = new Set(kept.filter((x) => !still.has(x.id)).map((x) => x.id));

  const out: string[] = [];
  const ids: string[] = [];
  after.forEach((x, k) => {
    const n = k + 1;
    const o = old.get(x.id);
    if (!o) { ids.push(x.id); out.push(i18nT('新加第 {n} 项「{p0}」（{p1}，{p2} 完成）', { n, p0: truncate(x.title, 40), p1: deptName(x.deptId), p2: x.due })); return; }
    const parts: string[] = [];
    if (o.deptId !== x.deptId) parts.push(i18nT('责任部门 {p0} → {p1}', { p0: deptName(o.deptId), p1: deptName(x.deptId) }));
    if (o.title !== x.title) parts.push(i18nT('执行事项改为「{p0}」', { p0: truncate(x.title, 40) }));
    if ((o.standard || '') !== (x.standard || '')) parts.push(i18nT('交付标准改了'));
    if ((o.actions || '') !== (x.actions || '')) parts.push(!o.actions ? i18nT('补上了执行建议') : !x.actions ? i18nT('清掉了执行建议') : i18nT('执行建议改了'));
    if ((o.start || '') !== (x.start || '')) parts.push(i18nT('开始日期 {p0} → {p1}', { p0: o.start || i18nT('下发当天'), p1: x.start || i18nT('下发当天') }));
    if (o.due !== x.due) parts.push(i18nT('完成时间 {p0} → {p1}', { p0: o.due || '-', p1: x.due }));
    if ((o.assigneeId || '') !== (x.assigneeId || '')) parts.push(i18nT('下发给 {p0} → {p1}', { p0: who(o.assigneeId), p1: who(x.assigneeId) }));
    const was = oldNo.get(x.id)!;
    if (parts.length || moved.has(x.id)) ids.push(x.id);
    if (parts.length) {
      const line = i18nT('第 {n} 项「{p0}」：{p1}', { n: was, p0: truncate(o.title, 30), p1: parts.join(i18nT('；')) });
      out.push(was === n ? line : i18nT('{p0}（现在排第 {n}）', { p0: line, n }));
    } else if (moved.has(x.id)) {
      out.push(i18nT('第 {n} 项「{p0}」挪到了第 {m} 位', { n: was, p0: truncate(x.title, 30), m: n }));
    }
  });
  const left = new Set(after.map((x) => x.id));
  before.forEach((o, k) => { if (!left.has(o.id)) out.push(i18nT('删掉了第 {n} 项「{p0}」', { n: k + 1, p0: truncate(o.title, 40) })); });
  return { lines: out, ids };
}
