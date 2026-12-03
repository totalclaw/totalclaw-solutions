import { describe, expect, it } from 'vitest';
import { parseChannelSwitcher, tidyFirstComment, verifyChannels } from './extractPub';
import { xWeight } from './rules';

const SWITCHER = {
  url: 'https://www.youtube.com/channel_switcher',
  title: 'YouTube',
  links: [] as Array<[string, string]>,
  text: '选择频道\n测试用户甲\n@demo-main\n1.2K 位订阅者\n山野日记品牌号\n@shanye.brand\n无订阅者\n创建频道',
};

describe('YouTube 频道切换页（R24）', () => {
  it('按页面结构认出频道名与 @账号', () => {
    expect(parseChannelSwitcher(SWITCHER)).toEqual([
      { name: '测试用户甲', handle: '@demo-main' },
      { name: '山野日记品牌号', handle: '@shanye.brand' },
    ]);
  });
  it('没有 @账号行就认不出（交给模型）；模型给的频道名必须在页面原文里', () => {
    const page = { ...SWITCHER, text: '选择频道 测试用户甲 山野日记品牌号 创建频道' };
    expect(parseChannelSwitcher(page)).toEqual([]);
    const got = verifyChannels({ channels: [{ name: '山野日记品牌号', handle: '@shanye.brand' }, { name: '编造的频道' }, { name: '测试用户甲', handle: '' }] }, page);
    expect(got).toEqual([{ name: '山野日记品牌号' }, { name: '测试用户甲' }]);
  });
});

describe('首评草稿收尾', () => {
  it('去掉正文里没有的链接', () => {
    const out = tidyFirstComment('欢迎留言 https://evil.example/x 也可以看 https://ok.example/a', '正文 https://ok.example/a', 'instagram');
    expect(out).not.toContain('evil');
    expect(out).toContain('https://ok.example/a');
  });
  it('X 按加权字数截断', () => {
    const out = tidyFirstComment('字'.repeat(200), '正文', 'twitter');
    expect(xWeight(out)).toBeLessThanOrEqual(280);
  });
  it('去掉模型裹的引号', () => {
    expect(tidyFirstComment('“谢谢大家”', '', 'facebook')).toBe('谢谢大家');
  });
});
