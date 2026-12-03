import { describe, expect, it } from 'vitest';
import { errorMessage, isNetworkError } from './shared';

describe('网络 / 代理类错误给出可操作的提示', () => {
  it('Chromium 代理隧道失败、宿主 45 秒加载超时：认成网络问题并提示设直连', () => {
    for (const raw of [
      "Error invoking remote method 'browser-tab:create': Error: 页面加载超过 45 秒仍未完成：https://creator.xiaohongshu.com/",
      'net::ERR_TUNNEL_CONNECTION_FAILED https://fe-static.xhscdn.com/a.js',
      'ERR_PROXY_CONNECTION_FAILED (-130) loading https://creator.douyin.com/',
      'ERR_NAME_NOT_RESOLVED',
    ]) {
      const msg = errorMessage(new Error(raw));
      expect(isNetworkError(msg)).toBe(true);
      expect(msg).toContain('直连');
      expect(msg).not.toMatch(/^Error/);
    }
    expect(errorMessage(new Error('页面加载超过 45 秒仍未完成：https://creator.xiaohongshu.com/'))).toContain('45');
  });

  it('宿主把认不出的错误换成「操作失败」、原文放在元信息尾巴里：取原文判断，元信息绝不露给用户（2026-12-02 真窗口截图）', () => {
    const raw = "Error invoking remote method 'browser-tab:create': 操作失败，请稍后重试\n⟪totalclaw-ipc-meta⟫{\"channel\":\"browser-tab:create\",\"sourceMessage\":\"ERR_CONNECTION_REFUSED (-102) loading 'http://127.0.0.1:50740/'\"}";
    const msg = errorMessage(new Error(raw));
    expect(msg).toContain('ERR_CONNECTION_REFUSED');
    expect(msg).toContain('直连');
    expect(msg).not.toContain('totalclaw-ipc-meta');
    expect(msg).not.toContain('操作失败');
    expect(msg).not.toContain('{');
  });

  it('平台 / 模型 / 业务错误不加网络提示，元信息尾巴同样剥掉', () => {
    for (const raw of ['页面出现平台验证 / 限频提示', '模型通道不可用', 'ERR_ABORTED', 'MY_ERR_TIMED_OUTX']) {
      expect(isNetworkError(raw)).toBe(false);
      expect(errorMessage(new Error(raw))).not.toContain('直连');
    }
    expect(errorMessage(new Error('读取失败\n⟪totalclaw-ipc-meta⟫{"channel":"x","sourceMessage":"读取失败"}'))).toBe('读取失败');
  });
});
