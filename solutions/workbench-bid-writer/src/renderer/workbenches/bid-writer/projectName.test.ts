// @vitest-environment happy-dom
/** 先找公告再建项目：公告标题 → 项目名称 */
import { describe, expect, it, vi } from 'vitest';
vi.mock('../../stores/notification', () => ({ useNotificationStore: () => ({ error: vi.fn() }) }));
import { projectNameFromNotice, stepMetas } from './shared';

describe('projectNameFromNotice', () => {
  it('去掉「采购方式 + 公告」尾巴', () => {
    expect(projectNameFromNotice('某某局智慧园区平台建设项目公开招标公告')).toBe('某某局智慧园区平台建设项目');
    expect(projectNameFromNotice('市一中教学设备采购项目竞争性磋商公告')).toBe('市一中教学设备采购项目');
    expect(projectNameFromNotice('XX 医院信息化运维服务项目的采购公告（第二次）')).toBe('XX 医院信息化运维服务项目');
    expect(projectNameFromNotice('道路照明改造工程招标文件.pdf')).toBe('道路照明改造工程');
  });
  it('去完太短就用原标题；空标题给空串', () => {
    expect(projectNameFromNotice('招标公告')).toBe('招标公告');
    expect(projectNameFromNotice('')).toBe('');
    expect(projectNameFromNotice(undefined)).toBe('');
  });
});

describe('步骤顺序', () => {
  it('第 1 步找招标公告，第 2 步才定项目与投标目标', () => {
    expect(stepMetas().map((m) => m.key)).toEqual(['notice', 'project', 'template', 'company', 'compose', 'review']);
  });
});
