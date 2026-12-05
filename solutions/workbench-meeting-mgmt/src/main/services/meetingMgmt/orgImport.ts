/**
 * 会议智能管理 · 导入通讯录表格（没有企微自建应用、读不了通讯录接口时用）。
 *
 * 认企业微信管理后台「通讯录 → 导出成员」导出的表格，也认自己整理的表格：只要有一行表头含「姓名」，
 * 再加上下面这些列里的任意几列（列名按关键字认，顺序不限）：
 *   - 账号 / 帐号 / UserID：企微账号（群机器人按它 @ 人；没有就按姓名 + 手机号生成一个本地 id）
 *   - 手机 / 手机号：群机器人也能按手机号 @ 人
 *   - 部门：企微导出的是完整路径「公司/研发部/测试组」，多个部门用分号隔开 → 取第一个当主部门
 *   - 职务、直属上级（填姓名或账号都行）
 *   - 部门负责人 / 是否部门负责人 / 身份：是、上级、负责人 → 是本人主部门的负责人（按表里的先后排第一、第二位）
 *
 * 纯函数：入参是表格的行（二维数组），出参是部门 + 人员 + 给管理员看的提醒。
 */
import { createHash } from 'node:crypto';
import { t as i18nT } from '@totalclaw/i18n';
import type { MmDept, MmPerson } from '../../../shared/meetingMgmt/types';

export interface OrgImportResult {
  depts: MmDept[];
  people: MmPerson[];
  warnings: string[];
}

// i18n-ignore：表头关键字要和表格原文逐字比对，不能翻译
const COLS = {
  name: ['姓名', '名字', 'name'],
  userId: ['账号', '帐号', 'userid', 'user id', '成员id', '企微账号', '企业微信账号'],
  mobile: ['手机号码', '手机号', '手机', 'mobile', 'phone'],
  dept: ['所在部门', '部门名称', '部门', 'department'],
  title: ['职务', '职位', 'title', 'position'],
  leader: ['直属上级', '汇报对象', '上级'],
  isLeader: ['是否部门负责人', '部门负责人', '身份', '是否负责人'],
} as const;
// i18n-ignore：「是否部门负责人」列里表示「是」的写法
const YES = /^(是|上级|负责人|部门负责人|y|yes|true|1|√|✓)$/i;

const norm = (v: unknown): string => String(v ?? '').replace(/\s+/g, ' ').trim();
const key = (v: unknown): string => norm(v).toLowerCase().replace(/[\s_（）()]/g, '');
const shortHash = (s: string): string => createHash('sha1').update(s).digest('hex').slice(0, 10);

/** 手机号只留数字和开头的 +；不像手机号的返回空 */
export function normalizeMobile(v: unknown): string {
  let s = norm(v).replace(/[\s\-()（）]/g, '').replace(/^00/, '+');
  // 企微按注册时的手机号 @：大陆号码去掉 +86 / 86 前缀
  const cn = /^(?:\+?86)(1\d{10})$/.exec(s);
  if (cn) s = cn[1]!;
  const m = /^(\+?\d{6,15})$/.exec(s);
  return m ? m[1]! : '';
}

/**
 * 企微账号：字母、数字和 _ . @ -，最长 64，第一个字符必须是字母或数字（企微的规则）。
 * 所以 @all（应用可见范围内全员）填不进来 —— 否则发给这个人的卡片会连同专属链接群发给所有人。
 */
export function normalizeWecomUserId(v: unknown): string {
  const s = norm(v);
  return /^[A-Za-z0-9][A-Za-z0-9_.@-]{0,63}$/.test(s) ? s : '';
}

function findHeader(rows: unknown[][]): { row: number; col: Record<keyof typeof COLS, number> } | null {
  for (let r = 0; r < Math.min(rows.length, 20); r++) {
    const cells = (rows[r] || []).map(key);
    const col = {} as Record<keyof typeof COLS, number>;
    for (const k of Object.keys(COLS) as Array<keyof typeof COLS>) {
      // 先找完全相等的列名，再找包含关键字的（「部门」不要误认「部门负责人」那列）
      const words = COLS[k].map(key);
      let idx = cells.findIndex((c) => words.includes(c));
      if (idx < 0) idx = cells.findIndex((c) => c && words.some((w) => c.includes(w)) && !(k === 'dept' && /负责人|上级/.test(c)) && !(k === 'leader' && /部门负责人/.test(c)));
      col[k] = idx;
    }
    if (col.name >= 0 && (col.userId >= 0 || col.dept >= 0 || col.mobile >= 0)) return { row: r, col };
  }
  return null;
}

export function parseOrgTable(rows: unknown[][]): OrgImportResult {
  const header = findHeader(rows);
  if (!header) throw new Error(i18nT('没认出表头：表格里要有一行写着「姓名」，以及「账号」「部门」「手机」中的至少一列'));
  const { col } = header;
  const at = (row: unknown[], k: keyof typeof COLS): string => (col[k] >= 0 ? norm(row[col[k]]) : '');
  const warnings: string[] = [];
  const deptByPath = new Map<string, MmDept>();
  const deptOf = (path: string): MmDept => {
    const p = path || i18nT('未分配部门');
    let d = deptByPath.get(p);
    if (!d) {
      const parts = p.split(/[/／\\>＞]/).map((x) => x.trim()).filter(Boolean);
      d = { id: `d_${shortHash(p)}`, name: parts[parts.length - 1] || p, leaderIds: [] };
      deptByPath.set(p, d);
    }
    return d;
  };
  const people: MmPerson[] = [];
  const rawLeader = new Map<string, string>();
  const seen = new Set<string>();
  let badMobile = 0;
  for (const row of rows.slice(header.row + 1)) {
    if (!Array.isArray(row)) continue;
    const name = at(row, 'name');
    if (!name) continue;
    const uid = normalizeWecomUserId(at(row, 'userId'));
    const mobileRaw = at(row, 'mobile');
    const mobile = normalizeMobile(mobileRaw);
    if (mobileRaw && !mobile) badMobile += 1;
    const id = uid || `p_${shortHash(`${name}|${mobile}`)}`;
    if (seen.has(id)) { warnings.push(i18nT('「{p0}」在表里出现了不止一次，只取第一行', { p0: name })); continue; }
    seen.add(id);
    const deptPath = at(row, 'dept').split(/[;；,，\n]/).map((x) => x.trim()).filter(Boolean)[0] || '';
    const dept = deptOf(deptPath);
    const title = at(row, 'title');
    people.push({ id, name, deptId: dept.id, ...(title ? { title } : {}), ...(uid ? { wecomUserId: uid } : {}), ...(mobile ? { mobile } : {}) });
    const leader = at(row, 'leader');
    if (leader) rawLeader.set(id, leader.split(/[;；,，]/)[0]!.trim());
    if (YES.test(at(row, 'isLeader').split(/[;；,，\n]/)[0]?.trim() || '')) dept.leaderIds.push(id);
  }
  if (!people.length) throw new Error(i18nT('表格里没有读到人员：表头下面每行要有姓名'));
  // 直属上级：填的是账号或姓名（重名时不认，免得挂错人）
  const byUid = new Map(people.filter((p) => p.wecomUserId).map((p) => [p.wecomUserId!, p.id]));
  const byName = new Map<string, string | null>();
  for (const p of people) byName.set(p.name, byName.has(p.name) ? null : p.id);
  for (const p of people) {
    const raw = rawLeader.get(p.id);
    if (!raw) continue;
    const lid = byUid.get(raw) ?? byName.get(raw) ?? null;
    if (lid && lid !== p.id) p.leaderId = lid;
  }
  const depts = [...deptByPath.values()];
  const noLeader = depts.filter((d) => !d.leaderIds.length).map((d) => d.name);
  if (noLeader.length) {
    warnings.push(i18nT('{p0} 个部门没有标负责人，派给这些部门的任务没人接收：{p1}。可在表里加一列「是否部门负责人」填「是」后重新导入', {
      p0: noLeader.length, p1: noLeader.slice(0, 8).join(i18nT('、')) + (noLeader.length > 8 ? '…' : ''),
    }));
  }
  if (badMobile) warnings.push(i18nT('{p0} 个手机号格式不对，已忽略（群消息按手机号提醒不到这些人）', { p0: badMobile }));
  const noMention = people.filter((p) => !p.wecomUserId && !p.mobile).length;
  if (noMention) warnings.push(i18nT('{p0} 人既没有企微账号也没有手机号：群消息里只能写姓名，提醒不到本人', { p0: noMention }));
  return { depts, people, warnings };
}

// ─── 重新导入 / 改用企微同步：把新名单对回原来的人和部门 ─────────────────

/**
 * 新名单里的人 / 部门如果只是 id 变了（其实还是原来那个），沿用原来的 id。
 *
 * 为什么：表格里没有账号列时，人的 id 是「姓名 + 手机号」算出来的，部门 id 是部门路径算出来的 ——
 * 给某人补上手机号、把部门改个名、或者从表格导入改成企微同步，id 就全变了：原来的人被标成离职，
 * 他名下的任务、发言确认、声纹、管理员身份都挂在旧 id 上，新名单里的「他」是个什么都没有的新人。
 *
 * 只对「这次名单里找不到原 id」的人和部门做，按证据从强到弱对：
 *   人：企微账号 → 手机号 → 姓名 + 部门名 → 姓名（全公司就这一个）；
 *       后两步只凭姓名，所以手机号 / 企微账号两边都有却不一样的不认，早就离职的人也不拿来对（多半是重名的新人）；
 *   部门：名称 → 成员（新部门里原来就在的人，过半来自同一个这次没了的部门，即改了名）。
 * 每一步都要求两边各只有一个候选才认（重名时宁可当新人，也不把一个人的历史挂到另一个人身上）。
 */
export function keepOrgIds(
  prev: { depts: MmDept[]; people: MmPerson[] }, next: { depts: MmDept[]; people: MmPerson[] },
): { depts: MmDept[]; people: MmPerson[]; kept: { people: number; depts: number } } {
  const prevPeople = prev?.people ?? [];
  const prevDepts = prev?.depts ?? [];
  const prevIds = new Set(prevPeople.map((p) => p.id));
  const nextIds = new Set(next.people.map((p) => p.id));
  const prevDeptName = new Map(prevDepts.map((d) => [d.id, d.name.trim()]));
  const nextDeptName = new Map(next.depts.map((d) => [d.id, d.name.trim()]));
  const lc = (v: string | undefined): string => (v ?? '').trim().toLowerCase();
  const group = <T>(list: T[], keyOf: (x: T) => string): Map<string, T[]> => {
    const out = new Map<string, T[]>();
    for (const x of list) {
      const k = keyOf(x);
      if (!k) continue;
      const g = out.get(k);
      if (g) g.push(x); else out.set(k, [x]);
    }
    return out;
  };

  // 人
  const personMap = new Map<string, string>(); // 新 id → 原 id
  const taken = new Set<string>();
  const clash = (a: MmPerson, b: MmPerson): boolean => (!!a.mobile && !!b.mobile && a.mobile !== b.mobile)
    || (!!lc(a.wecomUserId) && !!lc(b.wecomUserId) && lc(a.wecomUserId) !== lc(b.wecomUserId));
  /** byName：只凭姓名对的那两步 —— 要防重名（见上） */
  const matchPeople = (keyOf: (p: MmPerson, side: 'prev' | 'next') => string, byName: boolean): void => {
    const guard = byName;
    const olds = group(prevPeople.filter((p) => !nextIds.has(p.id) && !taken.has(p.id) && !(byName && p.left)), (p) => keyOf(p, 'prev'));
    const news = group(next.people.filter((p) => !prevIds.has(p.id) && !personMap.has(p.id)), (p) => keyOf(p, 'next'));
    for (const [k, ns] of news) {
      const os = olds.get(k);
      if (!os || os.length !== 1 || ns.length !== 1) continue;
      if (guard && clash(os[0]!, ns[0]!)) continue;
      personMap.set(ns[0]!.id, os[0]!.id);
      taken.add(os[0]!.id);
    }
  };
  matchPeople((p) => lc(p.wecomUserId), false);
  matchPeople((p) => p.mobile ?? '', false);
  matchPeople((p, side) => {
    const dept = (side === 'prev' ? prevDeptName : nextDeptName).get(p.deptId) ?? '';
    return p.name.trim() && dept ? `${p.name.trim()}\n${dept}` : '';
  }, true);
  matchPeople((p) => p.name.trim(), true);
  const pid = (id: string): string => personMap.get(id) ?? id;

  // 部门
  const prevDeptIds = new Set(prevDepts.map((d) => d.id));
  const nextDeptIds = new Set(next.depts.map((d) => d.id));
  const deptMap = new Map<string, string>();
  const deptTaken = new Set<string>();
  const goneDepts = (): MmDept[] => prevDepts.filter((d) => !nextDeptIds.has(d.id) && !deptTaken.has(d.id));
  const newDepts = (): MmDept[] => next.depts.filter((d) => !prevDeptIds.has(d.id) && !deptMap.has(d.id));
  const oldByName = group(goneDepts(), (d) => d.name.trim());
  for (const [name, ns] of group(newDepts(), (d) => d.name.trim())) {
    const os = oldByName.get(name);
    if (!os || os.length !== 1 || ns.length !== 1) continue;
    deptMap.set(ns[0]!.id, os[0]!.id);
    deptTaken.add(os[0]!.id);
  }
  const prevDeptOf = new Map(prevPeople.map((p) => [p.id, p.deptId]));
  const membersOf = (deptId: string): string[] => next.people.filter((p) => p.deptId === deptId).map((p) => pid(p.id)).filter((id) => prevDeptOf.has(id));
  for (const d of newDepts().sort((a, b) => membersOf(b.id).length - membersOf(a.id).length)) {
    const members = membersOf(d.id);
    if (!members.length) continue;
    const gone = new Set(goneDepts().map((x) => x.id));
    const votes = new Map<string, number>();
    for (const id of members) { const from = prevDeptOf.get(id)!; if (gone.has(from)) votes.set(from, (votes.get(from) ?? 0) + 1); }
    const top = [...votes.entries()].sort((a, b) => b[1] - a[1])[0];
    if (!top || top[1] * 2 <= members.length) continue;
    deptMap.set(d.id, top[0]);
    deptTaken.add(top[0]);
  }
  const did = (id: string): string => deptMap.get(id) ?? id;

  return {
    people: next.people.map((p) => ({ ...p, id: pid(p.id), deptId: did(p.deptId), ...(p.leaderId ? { leaderId: pid(p.leaderId) } : {}) })),
    depts: next.depts.map((d) => ({ ...d, id: did(d.id), ...(d.parentId ? { parentId: did(d.parentId) } : {}), leaderIds: d.leaderIds.map(pid) })),
    kept: { people: personMap.size, depts: deptMap.size },
  };
}
