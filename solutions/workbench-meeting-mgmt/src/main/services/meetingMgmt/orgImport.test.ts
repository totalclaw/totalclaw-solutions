/**
 * 导入通讯录表格：企微后台导出格式（前面有说明行、部门是完整路径、多部门分号隔开）、自己整理的表格、
 * 部门负责人、直属上级（姓名 / 账号）、手机号规整、提醒。
 */
import { describe, expect, it } from 'vitest';
import type { MmDept, MmPerson } from '../../../shared/meetingMgmt/types';
import { keepOrgIds, normalizeMobile, normalizeWecomUserId, parseOrgTable } from './orgImport';

describe('parseOrgTable', () => {
  it('企微后台导出的样子：跳过前面的说明行，部门取完整路径的最后一级，多部门取第一个当主部门', () => {
    const rows = [
      ['通讯录导出 2026-11-16'],
      [],
      ['姓名', '帐号', '别名', '职务', '部门', '性别', '手机', '是否部门负责人', '直属上级'],
      ['林晓', 'LinXiao', '', '运营总监', '速腾/运营中心', '女', '13800000001', '是', ''],
      ['周婷', 'ZhouTing', '', '采购经理', '速腾/采购部;速腾/运营中心', '女', '+86 138-0000-0002', '是', '林晓'],
      ['何静', 'HeJing', '', '采购专员', '速腾/采购部', '女', '', '否', 'ZhouTing'],
      ['', '', '', '', '', '', '', '', ''],
    ];
    const r = parseOrgTable(rows);
    expect(r.people.map((p) => p.name)).toEqual(['林晓', '周婷', '何静']);
    expect(r.depts.map((d) => d.name).sort()).toEqual(['运营中心', '采购部']);
    const pur = r.depts.find((d) => d.name === '采购部')!;
    const ops = r.depts.find((d) => d.name === '运营中心')!;
    expect(ops.leaderIds).toEqual(['LinXiao']);
    expect(pur.leaderIds).toEqual(['ZhouTing']);
    const zt = r.people.find((p) => p.name === '周婷')!;
    expect(zt).toMatchObject({ id: 'ZhouTing', wecomUserId: 'ZhouTing', deptId: pur.id, title: '采购经理', mobile: '13800000002', leaderId: 'LinXiao' });
    expect(r.people.find((p) => p.name === '何静')).toMatchObject({ leaderId: 'ZhouTing' });
    expect(r.people.find((p) => p.name === '何静')!.mobile).toBeUndefined();
    expect(r.warnings).toEqual([]);
  });

  it('自己整理的表格：没有账号列也行（按姓名 + 手机号生成本地 id）；没负责人的部门、没法提醒的人都给出提醒', () => {
    const r = parseOrgTable([
      ['姓名', '部门', '手机号'],
      ['张三', '研发部', '13900000001'],
      ['李四', '研发部', '12345'],
      ['王五', '', ''],
    ]);
    expect(r.people).toHaveLength(3);
    expect(r.people[0]!.id).toMatch(/^p_[0-9a-f]{10}$/);
    expect(r.people[0]!.wecomUserId).toBeUndefined();
    expect(r.people[1]!.mobile).toBeUndefined();
    expect(r.people[2]!.deptId).toBe(r.depts.find((d) => d.name === '未分配部门')!.id);
    expect(r.warnings.join('\n')).toContain('2 个部门没有标负责人');
    expect(r.warnings.join('\n')).toContain('1 个手机号格式不对');
    expect(r.warnings.join('\n')).toContain('2 人既没有企微账号也没有手机号');
    // 再导一次 id 不变（离职 / 新增按 id 比）
    expect(parseOrgTable([['姓名', '部门', '手机号'], ['张三', '研发部', '13900000001']]).people[0]!.id).toBe(r.people[0]!.id);
  });

  it('重名的直属上级不认（免得挂错人）；同一个账号出现两次只取第一行', () => {
    const r = parseOrgTable([
      ['姓名', '账号', '部门', '直属上级'],
      ['张伟', 'zw1', 'A', ''],
      ['张伟', 'zw2', 'A', ''],
      ['小李', 'xl', 'A', '张伟'],
      ['小李', 'xl', 'B', ''],
    ]);
    expect(r.people.find((p) => p.id === 'xl')!.leaderId).toBeUndefined();
    expect(r.people.filter((p) => p.id === 'xl')).toHaveLength(1);
    expect(r.warnings.some((w) => w.includes('小李'))).toBe(true);
  });

  it('多部门成员的「是否部门负责人」（是;否）按主部门识别，不静默丢负责人', () => {
    const r = parseOrgTable([
      ['姓名', '账号', '部门', '是否部门负责人'],
      ['陈丽芳', 'clf', '公司/采购部;公司/运营中心', '是;否'],
      ['王明', 'wm', '公司/采购部', '否'],
    ]);
    const pur = r.depts.find((d) => d.name === '采购部')!;
    expect(pur.leaderIds).toEqual(['clf']);
  });

  it('认不出表头 / 没有人：给出能看懂的原因', () => {
    expect(() => parseOrgTable([['编号', '金额'], ['1', '2']])).toThrow('没认出表头');
    expect(() => parseOrgTable([['姓名', '部门']])).toThrow('没有读到人员');
  });
});

describe('规整', () => {
  it('手机号去掉空格、短横线和大陆的 +86；企微账号只认合法字符', () => {
    expect(normalizeMobile('138 0000 0001')).toBe('13800000001');
    expect(normalizeMobile('+8613800000001')).toBe('13800000001');
    expect(normalizeMobile('0085291234567')).toBe('+85291234567');
    expect(normalizeMobile('abc')).toBe('');
    expect(normalizeWecomUserId('Zhang.San@x')).toBe('Zhang.San@x');
    expect(normalizeWecomUserId('张三')).toBe('');
    // 第一个字符必须是字母或数字：@all（全员）填不进来
    expect(normalizeWecomUserId('@all')).toBe('');
    expect(normalizeWecomUserId(' @All ')).toBe('');
    expect(normalizeWecomUserId('.hidden')).toBe('');
    expect(normalizeWecomUserId('a')).toBe('a');
    expect(normalizeWecomUserId('a'.repeat(64))).toBe('a'.repeat(64));
    expect(normalizeWecomUserId('a'.repeat(65))).toBe('');
  });
});

describe('重新导入 / 改用企微同步：沿用原来的 id（keepOrgIds）', () => {
  const dept = (id: string, name: string, leaderIds: string[] = []): MmDept => ({ id, name, leaderIds });
  const person = (id: string, name: string, deptId: string, over: Partial<MmPerson> = {}): MmPerson => ({ id, name, deptId, ...over });

  it('补了手机号（id 是「姓名 + 手机」算的，会变）：按姓名 + 部门对回原来的人；直属上级、部门负责人里的 id 一起换回', () => {
    const prev = { depts: [dept('d_a', '研发部', ['p_old1'])], people: [person('p_old1', '张三', 'd_a'), person('p_old2', '李四', 'd_a', { leaderId: 'p_old1' })] };
    const next = { depts: [dept('d_a', '研发部', ['p_new1'])], people: [person('p_new1', '张三', 'd_a', { mobile: '13800000001' }), person('p_new2', '李四', 'd_a', { mobile: '13800000002', leaderId: 'p_new1' })] };
    const r = keepOrgIds(prev, next);
    expect(r.people.map((p) => p.id)).toEqual(['p_old1', 'p_old2']);
    expect(r.people[0]!.mobile).toBe('13800000001');
    expect(r.people[1]!.leaderId).toBe('p_old1');
    expect(r.depts[0]!.leaderIds).toEqual(['p_old1']);
    expect(r.kept).toEqual({ people: 2, depts: 0 });
  });

  it('证据从强到弱：企微账号（不分大小写）→ 手机号 → 姓名 + 部门 → 全公司唯一的姓名；id 本来就对得上的不动', () => {
    const prev = { depts: [dept('d_a', '研发部'), dept('d_b', '市场部')], people: [
      person('p1', '张三', 'd_a', { wecomUserId: 'ZhangSan' }), person('p2', '李四', 'd_a', { mobile: '13800000002' }),
      person('p3', '王五', 'd_b'), person('keep', '赵六', 'd_b'), person('p5', '钱七', 'd_a'),
    ] };
    const next = { depts: [dept('d_a', '研发部'), dept('d_b', '市场部')], people: [
      person('zhangsan', '张三丰', 'd_b', { wecomUserId: 'zhangsan' }), // 改了名、换了部门，账号还是那个
      person('n2', '李四（研发）', 'd_b', { mobile: '13800000002' }),   // 改了名，手机号还是那个
      person('n3', '王五', 'd_b', { mobile: '13800000003' }),
      person('keep', '赵六', 'd_a'),
      person('n5', '钱七', 'd_b', { mobile: '13800000005' }),            // 换了部门、补了手机号：全公司就这一个钱七
    ] };
    expect(keepOrgIds(prev, next).people.map((p) => p.id)).toEqual(['p1', 'p2', 'p3', 'keep', 'p5']);
  });

  it('不认：同名的有两个人（任一边）；手机号 / 企微账号两边都有却不一样；早就离职的人只凭姓名', () => {
    const prev = { depts: [dept('d_a', '研发部'), dept('d_b', '市场部')], people: [
      person('o1', '张伟', 'd_a'), person('o2', '张伟', 'd_a'), // 原来就有两个张伟
      person('o3', '李娜', 'd_a', { mobile: '13800000001' }),
      person('o4', '王芳', 'd_a', { left: true }),
      person('o5', '刘洋', 'd_a', { wecomUserId: 'liuyang' }),
    ] };
    const next = { depts: [dept('d_a', '研发部'), dept('d_b', '市场部')], people: [
      person('n1', '张伟', 'd_a'),
      person('n3', '李娜', 'd_a', { mobile: '13900000009' }), // 同名同部门但手机号不同：另一个人
      person('n4', '王芳', 'd_a'),                             // 原来那位王芳早就离职了：只凭姓名不认（多半是重名的新人）
      person('n5', '刘洋', 'd_a', { wecomUserId: 'liuyang2' }), // 账号不同：另一个人
    ] };
    const r = keepOrgIds(prev, next);
    expect(r.people.map((p) => p.id)).toEqual(['n1', 'n3', 'n4', 'n5']);
    expect(r.kept.people).toBe(0);
    // 新名单里有两个同名同部门的，原来只有一个：也不认（分不清谁是谁）
    const r2 = keepOrgIds({ depts: [dept('d_a', '研发部')], people: [person('o1', '张伟', 'd_a')] },
      { depts: [dept('d_a', '研发部')], people: [person('n1', '张伟', 'd_a'), person('n2', '张伟', 'd_a')] });
    expect(r2.people.map((p) => p.id)).toEqual(['n1', 'n2']);
  });

  it('一个原来的人只对给一个新的人；原来已经标了离职的人再出现也接回原来的 id', () => {
    const prev = { depts: [dept('d_a', '研发部')], people: [person('o1', '张三', 'd_a', { mobile: '13800000001', left: true })] };
    const next = { depts: [dept('d_a', '研发部')], people: [person('n1', '张三', 'd_a', { mobile: '13800000001' }), person('n2', '张三', 'd_a')] };
    expect(keepOrgIds(prev, next).people.map((p) => p.id)).toEqual(['o1', 'n2']);
  });

  it('部门：同名的沿用原 id（表格导入改成企微同步）；改了名的按成员认（过半来自同一个这次没了的部门）；上级部门、人员的主部门一起换回', () => {
    const prev = { depts: [dept('d_h1', '研发部'), dept('d_h2', '市场部'), dept('d_h3', '总部')], people: [
      person('a', '甲', 'd_h1'), person('b', '乙', 'd_h1'), person('c', '丙', 'd_h2'), person('d', '丁', 'd_h2'), person('e', '戊', 'd_h2'),
    ] };
    const next = { depts: [{ ...dept('101', '研发部'), parentId: '100' }, { ...dept('102', '市场营销部'), parentId: '100' }, dept('100', '总部'), dept('103', '新设部门')], people: [
      person('a', '甲', '101'), person('b', '乙', '101'), person('c', '丙', '102'), person('d', '丁', '102'), person('x', '新人', '102'), person('e', '戊', '103'), person('y', '新人二', '103'), person('z', '新人三', '103'),
    ] };
    const r = keepOrgIds(prev, next);
    expect(r.depts.map((d) => d.id)).toEqual(['d_h1', 'd_h2', 'd_h3', '103']);
    expect(r.depts[0]!.parentId).toBe('d_h3');
    expect(r.people.find((p) => p.id === 'c')!.deptId).toBe('d_h2');
    expect(r.people.find((p) => p.id === 'e')!.deptId).toBe('103'); // 新设部门里只有 1 / 3 是市场部来的，且市场部已被认走：算新部门
    expect(r.kept.depts).toBe(3);
  });

  it('一个部门拆成两个：只有人多的那个接原来的 id，另一个算新部门；没有原来的人的新部门不动', () => {
    const prev = { depts: [dept('d_old', '市场部')], people: [person('a', '甲', 'd_old'), person('b', '乙', 'd_old'), person('c', '丙', 'd_old')] };
    const next = { depts: [dept('n1', '市场一部'), dept('n2', '市场二部'), dept('n3', '全新部门')], people: [person('a', '甲', 'n2'), person('b', '乙', 'n2'), person('c', '丙', 'n1'), person('q', '新人', 'n3')] };
    const r = keepOrgIds(prev, next);
    expect(r.depts.map((d) => d.id)).toEqual(['n1', 'd_old', 'n3']);
  });
});
