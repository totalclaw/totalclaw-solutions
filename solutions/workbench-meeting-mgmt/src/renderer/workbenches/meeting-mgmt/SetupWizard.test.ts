// @vitest-environment happy-dom
/**
 * 配置引导：电脑配置与模型推荐、下载按钮走组件安装器、演示组织确认、群机器人保存 / 测试、给自己填手机号、
 * 手机端自动开、声纹录音提交、大模型测试、完成。
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia } from 'pinia';
import SetupWizard from './SetupWizard.vue';
import AsrModelPicker from './AsrModelPicker.vue';
import { mmBoot } from './shared';
import { i18n, t as i18nT } from '../../i18n';

const $t = (s: string, args?: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(args?.[k] ?? k));
let wrappers: VueWrapper[] = [];

const PRESETS = [{ id: 'dashscope', protocol: 'chat-audio', baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1', models: ['qwen3-asr-flash'], keyUrl: 'https://k' }, { id: 'siliconflow', protocol: 'transcriptions', baseUrl: 'https://api.siliconflow.cn/v1', models: ['FunAudioLLM/SenseVoiceSmall', 'TeleAI/TeleSpeechASR'], keyUrl: '' }, { id: 'openai', protocol: 'transcriptions', baseUrl: 'https://api.openai.com/v1', models: ['whisper-1'], keyUrl: '' }, { id: 'custom', protocol: 'transcriptions', baseUrl: '', models: [], keyUrl: '' }];

function status(over: Record<string, any> = {}) {
  return {
    done: false,
    org: { source: 'demo', people: 20, depts: 6, lastSync: null, mentionable: 0 },
    push: { channel: null, hasWebhook: false, webhookMasked: '', appConfigured: false },
    me: { id: 'linxiao', name: '林晓', deptName: '运营中心', mobile: '', voiceprint: false },
    mobile: { running: false },
    voiceprints: { collected: 0, total: 20 },
    hardware: { cpu: 'Apple M5 Pro', cores: 18, memGb: 24, arch: 'arm64', platform: 'darwin', appleSilicon: true, freeDiskGb: 120 },
    models: { python: true, ffmpeg: true, asrModel: 'small', senseVoice: false, fireRed: false, speaker: false, asrReady: false },
    recommend: { engine: 'firered', installIds: ['asr-meeting-sensevoice', 'asr-meeting-firered2'], sizeMb: 1406, estMinPerHour: 12, workers: 1, tier: 'good', speakerInstallId: 'speaker-campplus' },
    estimates: { firered: 12, sensevoice: 2 },
    asr: { mode: 'local', localModel: 'auto', cloud: null, presets: PRESETS },
    ...over,
  };
}

function setup(bootOver: Record<string, any> = {}, statusOver: Record<string, any> = {}) {
  let st: any = status(statusOver);
  const calls: Array<[string, any]> = [];
  const invoke = vi.fn(async (action: string, payload: any) => {
    calls.push([action, payload]);
    switch (action) {
      case 'setup.status': return st;
      case 'boot': return mmBoot.value;
      case 'mobile.start': st = status({ ...st, mobile: { running: true, url: 'http://192.168.1.5:8280' } }); return st.mobile;
      case 'mobile.status': return st.mobile;
      case 'mobile.link': return { url: 'http://192.168.1.5:8280/m?t=abc' };
      case 'wecom.webhook.save': st = { ...st, push: { channel: 'webhook', hasWebhook: true, webhookMasked: '…key=693a****5aaa', appConfigured: false } }; return st.push;
      case 'wecom.webhook.test': return { ok: true };
      case 'org.person.contact': st = { ...st, me: { ...st.me, mobile: payload.mobile }, org: { ...st.org, mentionable: 1 } }; return {};
      case 'voiceprint.enrollData': st = { ...st, me: { ...st.me, voiceprint: true } }; return { ok: true, seconds: 12 };
      case 'setup.llmTest': return { ok: true, reply: '收到', ms: 1800 };
      case 'setup.finish': return { ok: true, doneAt: 1 };
      case 'org.sync': st = { ...st, org: { ...st.org, source: 'wecom', people: 2, depts: 2 } }; return { source: 'wecom', added: [], changed: [], left: [], needIdentity: false };
      case 'asr.cloud.test': return payload.apiKey === 'bad' ? { ok: false, error: 'API Key 不对、已失效' } : { ok: true, ms: 320 };
      case 'asr.cloud.save': st = { ...st, asr: { ...st.asr, cloud: { provider: payload.provider, baseUrl: payload.baseUrl, model: payload.model, hasKey: true } } }; return st.asr;
      case 'asr.mode.save': st = { ...st, asr: { ...st.asr, mode: payload.mode, localModel: payload.localModel } }; return st.asr;
      default: throw new Error(`unexpected action ${action}`);
    }
  });
  const install = vi.fn(async (id: string) => {
    if (id === 'asr-meeting-sensevoice') st = { ...st, models: { ...st.models, senseVoice: true } };
    if (id === 'asr-meeting-firered2') st = { ...st, models: { ...st.models, fireRed: true, asrReady: !!st.models.senseVoice } };
    if (id === 'speaker-campplus') st = { ...st, models: { ...st.models, speaker: true } };
    return { ok: true, id };
  });
  (window as any).electronAPI = { workbenches: { meetingMgmt: { invoke, onEvent: () => () => {} } }, pyExt: { install, onInstallProgress: () => () => {} } };
  mmBoot.value = { me: { person: { id: 'linxiao', name: '林晓', deptId: 'd_ops' }, isAdmin: true, canCreateProject: true }, org: { source: 'demo', deptCount: 6, peopleCount: 20 }, settings: { adminIds: ['linxiao'] }, wecomConnected: false, mobile: { running: false }, badges: { home: 0, meetings: 0, tasks: 0 }, ...bootOver } as any;
  const w = mount(SetupWizard, { global: { plugins: [createPinia()], mocks: { $t } }, attachTo: document.body });
  wrappers.push(w);
  return { w, calls, install, names: () => calls.map((c) => c[0]) };
}

afterEach(() => {
  wrappers.forEach((w) => w.unmount());
  wrappers = [];
  delete (window as any).electronAPI;
  mmBoot.value = null;
  vi.restoreAllMocks();
});

describe('配置引导', () => {
  it('第 1 步：显示电脑配置，跳出推荐的最好模型（FireRedASR2 + SenseVoice 兜底），一键依次下载；声纹模型也下好后这一步打勾', async () => {
    const { w, install } = setup();
    await flushPromises();
    expect(w.find('[data-test="mm-setup-hw"]').text()).toContain('Apple M5 Pro');
    const best = w.find('[data-test="mm-asr-best"]');
    expect(best.text()).toContain('FireRedASR2（最准）+ SenseVoice 兜底');
    expect(best.text()).toContain('1 小时录音约 12 分钟');
    expect(w.find('[data-test="mm-setup-progress"]').text()).toContain('已完成 0 / 6');
    await w.find('[data-test="mm-asr-best-install"]').trigger('click');
    await flushPromises();
    expect(install.mock.calls.map((c) => c[0])).toEqual(['asr-meeting-sensevoice', 'asr-meeting-firered2']);
    await w.find('[data-test="mm-setup-spk-install"]').trigger('click');
    await flushPromises();
    expect(install).toHaveBeenCalledWith('speaker-campplus');
    expect(w.find('[data-test="mm-asr-best-ready"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-setup-step-models"]').classes()).toContain('ok');
    expect(w.find('[data-test="mm-setup-progress"]').text()).toContain('已完成 1 / 6');
  });

  it('模型下载中切换页面再切回来：从主进程 modelDownload 恢复实时进度，不重置下载状态', async () => {
    const listeners: Array<(ev: any) => void> = [];
    const dl = { activeId: 'asr-meeting-sensevoice', queue: ['asr-meeting-firered2'], percent: 55, line: '正在下载 SenseVoice：125 MB / 228 MB（55%）', error: '', updatedAt: 1 };
    let st: any = status({ modelDownload: dl });
    const invoke = vi.fn(async (action: string) => {
      if (action === 'setup.status') return st;
      if (action === 'model.download.start') return dl;
      return {};
    });
    (window as any).electronAPI = {
      workbenches: { meetingMgmt: { invoke, onEvent: (cb: any) => { listeners.push(cb); return () => {}; } } },
      pyExt: { install: vi.fn(), onInstallProgress: () => () => {} },
    };
    mmBoot.value = { me: { person: { id: 'linxiao', name: '林晓', deptId: 'd_ops' }, isAdmin: true, canCreateProject: true }, org: { source: 'demo', deptCount: 6, peopleCount: 20 }, settings: { adminIds: ['linxiao'] }, wecomConnected: false, mobile: { running: false }, badges: { home: 0, meetings: 0, tasks: 0 } } as any;
    const w = mount(SetupWizard, { global: { plugins: [createPinia()], mocks: { $t } }, attachTo: document.body });
    wrappers.push(w);
    await flushPromises();
    expect(w.find('[data-test="mm-asr-log"]').text()).toContain('55%');
    expect((w.find('[data-test="mm-asr-best-install"]').element as HTMLButtonElement).disabled).toBe(true);
    // 推送新进度
    listeners.forEach((cb) => cb({ type: 'model_download', status: { ...dl, percent: 80, line: '正在下载 SenseVoice：182 MB / 228 MB（80%）' } }));
    await flushPromises();
    expect(w.find('[data-test="mm-asr-log"]').text()).toContain('80%');
  });

  it('已下载的模型提供「重新下载」，点击带 force: true 重新入队下载', async () => {
    const started: Array<any> = [];
    const idle = { activeId: null, queue: [], percent: null, line: '', error: '', updatedAt: 0 };
    const st: any = status({
      models: { python: true, ffmpeg: true, asrModel: 'small', senseVoice: true, fireRed: true, speaker: true, overlap: true, asrReady: true },
    });
    const invoke = vi.fn(async (action: string, payload?: any) => {
      if (action === 'setup.status') return st;
      if (action === 'model.download.start') {
        started.push(payload);
        return idle;
      }
      return {};
    });
    (window as any).electronAPI = {
      workbenches: { meetingMgmt: { invoke, onEvent: () => () => {} } },
      pyExt: { install: vi.fn(), onInstallProgress: () => () => {} },
    };
    mmBoot.value = { me: { person: { id: 'linxiao', name: '林晓', deptId: 'd_ops' }, isAdmin: true, canCreateProject: true }, org: { source: 'demo', deptCount: 6, peopleCount: 20 }, settings: { adminIds: ['linxiao'] }, wecomConnected: false, mobile: { running: false }, badges: { home: 0, meetings: 0, tasks: 0 } } as any;
    const w = mount(SetupWizard, { global: { plugins: [createPinia()], mocks: { $t } }, attachTo: document.body });
    wrappers.push(w);
    await flushPromises();
    await w.find('[data-test="mm-asr-best-reinstall"]').trigger('click');
    await flushPromises();
    await w.find('[data-test="mm-asr-reinstall-sensevoice"]').trigger('click');
    await flushPromises();
    await w.find('[data-test="mm-setup-spk-reinstall"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-setup-ovl-ok"]').exists()).toBe(true);
    await w.find('[data-test="mm-setup-ovl-reinstall"]').trigger('click');
    await flushPromises();
    expect(started).toEqual([
      { ids: ['asr-meeting-sensevoice', 'asr-meeting-firered2'], force: true },
      { ids: ['asr-meeting-sensevoice'], force: true },
      { ids: ['speaker-campplus'], force: true },
      { ids: ['speaker-overlap-seg3'], force: true },
    ]);
  });

  it('重叠说话检测模型没下载：显示「下载」，点了入队下载，下载中按钮转圈、其它下载按钮禁用', async () => {
    const started: Array<any> = [];
    const st: any = status();
    const invoke = vi.fn(async (action: string, payload?: any) => {
      if (action === 'setup.status') return st;
      if (action === 'model.download.start') {
        started.push(payload);
        return { activeId: 'speaker-overlap-seg3', queue: [], percent: 10, line: '正在下载 重叠说话检测模型：0 MB / 2 MB（10%）', error: '', updatedAt: 1 };
      }
      return {};
    });
    (window as any).electronAPI = {
      workbenches: { meetingMgmt: { invoke, onEvent: () => () => {} } },
      pyExt: { install: vi.fn(), onInstallProgress: () => () => {} },
    };
    mmBoot.value = { me: { person: { id: 'linxiao', name: '林晓', deptId: 'd_ops' }, isAdmin: true, canCreateProject: true }, org: { source: 'demo', deptCount: 6, peopleCount: 20 }, settings: { adminIds: ['linxiao'] }, wecomConnected: false, mobile: { running: false }, badges: { home: 0, meetings: 0, tasks: 0 } } as any;
    const w = mount(SetupWizard, { global: { plugins: [createPinia()], mocks: { $t } }, attachTo: document.body });
    wrappers.push(w);
    await flushPromises();
    expect(w.find('[data-test="mm-setup-ovl-ok"]').exists()).toBe(false);
    await w.find('[data-test="mm-setup-ovl-install"]').trigger('click');
    await flushPromises();
    expect(started).toEqual([{ ids: ['speaker-overlap-seg3'] }]);
    expect(w.find('[data-test="mm-setup-ovl-install"] i').classes()).toContain('spin');
    expect(w.find('[data-test="mm-setup-spk-install"]').attributes('disabled')).toBeDefined();
    expect(w.find('[data-test="mm-setup-install-log"]').text()).toContain('10%');
  });

  it('组织 → 推送 → 手机端 → 声纹 → 大模型 → 完成：每步状态独立，完成时调 setup.finish', async () => {
    const { w, names, calls } = setup();
    await flushPromises();
    await w.find('[data-test="mm-setup-step-org"]').trigger('click');
    expect(w.find('[data-test="mm-setup-step-org"]').classes()).not.toContain('ok'); // 演示组织要点一下「就用演示组织」才算
    await w.find('[data-test="mm-setup-org-demo"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-setup-step-org"]').classes()).toContain('ok');
    expect(names()).not.toContain('org.sync'); // 已经是演示组织，不用再同步

    await w.find('[data-test="mm-setup-next"]').trigger('click');
    await w.find('[data-test="mm-setup-hook"]').setValue('https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=693a91f6-7a1b-4bc4-97a0-0ec2b1fa5aaa');
    await w.find('[data-test="mm-setup-hook-save"]').trigger('click');
    await flushPromises();
    await w.find('[data-test="mm-setup-hook-test"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-setup-hook-result"]').text()).toContain('已发到群里');
    await w.find('[data-test="mm-setup-mobile"]').setValue('13800000001');
    await w.find('[data-test="mm-setup-mobile-save"]').trigger('click');
    await flushPromises();
    expect(calls.find((c) => c[0] === 'org.person.contact')![1]).toEqual({ personId: 'linxiao', mobile: '13800000001' });
    expect(w.find('[data-test="mm-setup-mentionable"]').text()).toContain('1 / 20');
    expect(w.find('[data-test="mm-setup-step-push"]').classes()).toContain('ok');

    // 手机端：进这一步就自动开服务
    await w.find('[data-test="mm-setup-next"]').trigger('click');
    await flushPromises();
    expect(names()).toContain('mobile.start');
    expect(w.find('[data-test="mm-setup-step-mobile"]').classes()).toContain('ok');

    // 声纹：声纹模型没下载时不让提交；回第 1 步下载后，勾授权 + 录完才能提交（录音组件 emit recorded 模拟）
    await w.find('[data-test="mm-setup-next"]').trigger('click');
    const submit = () => w.find('[data-test="mm-setup-voice-submit"]');
    await w.find('[data-test="mm-setup-consent"]').setValue(true);
    w.findComponent({ name: 'VoiceRecorder' }).vm.$emit('recorded', { data: 'QUJD', ext: 'webm', seconds: 12 });
    await flushPromises();
    expect(submit().attributes('disabled')).toBeDefined();
    await w.find('[data-test="mm-setup-step-models"]').trigger('click');
    await w.find('[data-test="mm-setup-spk-install"]').trigger('click');
    await flushPromises();
    await w.find('[data-test="mm-setup-step-voice"]').trigger('click');
    // 刚录好的和勾过的授权都还在，不用重来
    expect(submit().attributes('disabled')).toBeUndefined();
    await submit().trigger('click');
    await flushPromises();
    expect(calls.find((c) => c[0] === 'voiceprint.enrollData')![1]).toEqual({ personId: 'linxiao', consent: true, data: 'QUJD', ext: 'webm' });
    expect(w.find('[data-test="mm-setup-voice-result"]').text()).toContain('声纹已采集');

    await w.find('[data-test="mm-setup-next"]').trigger('click');
    await w.find('[data-test="mm-setup-llm-test"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-setup-llm-result"]').text()).toContain('收到');

    await w.find('[data-test="mm-setup-next"]').trigger('click');
    expect(w.find('[data-test="mm-setup-finish"]').exists()).toBe(true);
    await w.find('[data-test="mm-setup-done"]').trigger('click');
    await flushPromises();
    expect(names()).toContain('setup.finish');
    expect(w.emitted('done')).toBeTruthy();
  });

  it('自建应用同步失败（企微 60020）：把错误里的出口 IP 单独显示出来，方便填进企业可信 IP', async () => {
    setup();
    const invoke = (window as any).electronAPI.workbenches.meetingMgmt.invoke;
    invoke.mockImplementation(async (a: string) => {
      if (a === 'setup.status') return status();
      if (a === 'wecom.save') return {};
      if (a === 'org.sync') return { error: '本机出口 IP（113.57.20.8）不在企业可信 IP 中：请在企业微信管理后台「应用管理 → 本应用 → 企业可信 IP」里加上它，约 1 分钟后生效', added: [], changed: [], left: [] };
      return null;
    });
    const w = mount(SetupWizard, { global: { plugins: [createPinia()], mocks: { $t } } });
    wrappers.push(w);
    await flushPromises();
    await w.find('[data-test="mm-setup-step-org"]').trigger('click');
    expect(w.find('[data-test="mm-setup-app-guide"]').text()).toContain('设置可信域名');
    await w.find('[data-test="mm-setup-corp"]').setValue('ww123');
    await w.find('[data-test="mm-setup-agent"]').setValue('1000002');
    await w.find('[data-test="mm-setup-secret"]').setValue('s3cret');
    await w.find('[data-test="mm-setup-app-sync"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-setup-egress-ip"]').text()).toContain('113.57.20.8');
  });

  it('企业可信 IP 的说明：有转发通道时让人填转发服务器的固定 IP（全公司一次），能一键复制；没有这条通道时还是原来的说法', async () => {
    // 没有这条通道（方案主进程是旧的 / 被关掉）：原来的说法，不出现固定 IP
    const off = setup();
    await flushPromises();
    await off.w.find('[data-test="mm-setup-step-org"]').trigger('click');
    expect(off.names()).toContain('wecom.relay');
    expect(off.w.find('[data-test="mm-setup-relay-ip"]').exists()).toBe(false);
    expect(off.w.find('[data-test="mm-setup-app-guide"]').text()).toContain('填这台电脑所在网络的公网出口 IP');
    expect(off.w.text()).toContain('且本机出口 IP 在企业可信 IP 里');
    off.w.unmount();

    const on = setup();
    const invoke = (window as any).electronAPI.workbenches.meetingMgmt.invoke;
    const base = invoke.getMockImplementation()!;
    invoke.mockImplementation(async (a: string, p: any) => (a === 'wecom.relay' ? { enabled: true, ips: ['39.103.124.158', '1.1.1.1'], signedIn: true } : base(a, p)));
    const w = mount(SetupWizard, { global: { plugins: [createPinia()], mocks: { $t } }, attachTo: document.body });
    wrappers.push(w);
    await flushPromises();
    await w.find('[data-test="mm-setup-step-org"]').trigger('click');
    const li = w.find('[data-test="mm-setup-relay-ip"]');
    expect(li.text()).toContain('填 39.103.124.158。这是泰途转发服务器的固定 IP，全公司只用填这一次');
    expect(li.text()).toContain('看不到 Secret、通讯录和消息内容');
    expect(w.find('[data-test="mm-setup-app-guide"]').text()).not.toContain('填这台电脑所在网络的公网出口 IP');
    expect(w.text()).toContain('「企业可信 IP」全公司只用填一个固定 IP');
    expect(w.text()).not.toContain('且本机出口 IP 在企业可信 IP 里');
    const writeText = vi.fn(async () => {});
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    await w.find('[data-test="mm-setup-relay-ip-copy"]').trigger('click');
    await flushPromises();
    expect(writeText).toHaveBeenCalledWith('39.103.124.158');
    expect(w.find('[data-test="mm-setup-relay-ip-copy"]').text()).toBe('已复制');
    void on;
  });

  it.each([
    ['两条路都被企微拒绝', '企业微信的「企业可信 IP」里还没有泰途转发服务器的固定 IP：请在企业微信管理后台「应用管理 → 本应用 → 企业可信 IP」里加上 39.103.124.158，约 1 分钟后生效。全公司只用加这一次，以后换电脑、换网络、新同事装机都不用再改（企业微信错误码 60020）'],
    ['直连被拒、转发通道没通', '企业可信 IP 里要有泰途转发服务器的固定 IP 39.103.124.158（全公司只用加一次，在企业微信管理后台「应用管理 → 本应用 → 企业可信 IP」）。这一次本机直连被企业微信拒绝（本机出口 IP 113.57.20.8 不在可信 IP 里），改从转发服务器出去也没成功：连不上泰途转发服务器。请稍后重试（企业微信错误码 60020）'],
    // 别的语言界面：主进程给的是译文，认的是句子里的企微错误码（各语言的译文都留着它），不靠「可信 IP」这几个字
    ['英文界面的译文', 'The Trusted Corporate IPs must include the Taitu relay server\'s fixed IP 39.103.124.158 (the whole company adds it only once). This time WeCom rejected the direct connection from this computer (its outbound IP 113.57.20.8 is not a trusted IP), and going out through the relay server did not succeed either: Cannot connect to the Taitu relay server. Please try again later (WeCom error code 60020)'],
    ['阿语界面的译文', 'عنوان IP الثابت لخادم الترحيل من Taitu غير مدرج بعد: أضف 39.103.124.158 في لوحة إدارة WeCom (رمز خطأ WeCom 60020)'],
  ])('同步失败（%s）：单独显示出来给人复制的是转发服务器的固定 IP，不是这台电脑的 IP', async (_name, err) => {
    setup();
    const invoke = (window as any).electronAPI.workbenches.meetingMgmt.invoke;
    invoke.mockImplementation(async (a: string) => {
      if (a === 'setup.status') return status();
      if (a === 'wecom.save') return {};
      if (a === 'wecom.relay') return { enabled: true, ips: ['39.103.124.158'], signedIn: true };
      if (a === 'org.sync') return { error: err, added: [], changed: [], left: [] };
      return null;
    });
    const w = mount(SetupWizard, { global: { plugins: [createPinia()], mocks: { $t } } });
    wrappers.push(w);
    await flushPromises();
    await w.find('[data-test="mm-setup-step-org"]').trigger('click');
    await w.find('[data-test="mm-setup-corp"]').setValue('ww123');
    await w.find('[data-test="mm-setup-agent"]').setValue('1000002');
    await w.find('[data-test="mm-setup-secret"]').setValue('s3cret');
    await w.find('[data-test="mm-setup-app-sync"]').trigger('click');
    await flushPromises();
    const note = w.find('[data-test="mm-setup-egress-ip"]');
    expect(note.text()).toContain('39.103.124.158');
    expect(note.text()).not.toContain('113.57.20.8');
  });

  it.each(['en-US', 'ar', 'ms', 'vi'])('%s 界面：出口 IP 不在可信 IP 里的错误是译文，照样把 IP 单独显示出来；别的错误里碰巧有 IP 的不显示（审查 R12）', async (locale) => {
    setup();
    const prev = i18n.global.locale.value;
    i18n.global.locale.value = locale as typeof prev;
    try {
      const KEY = '本机出口 IP（{p0}）不在企业可信 IP 中：请在企业微信管理后台「应用管理 → 本应用 → 企业可信 IP」里加上它，约 1 分钟后生效';
      const said = i18nT(KEY, { p0: '113.57.20.8' });
      // 这一条在这个语言下确实有译文（不然测的还是中文）
      expect(said).not.toContain('可信 IP');
      expect(said).toContain('113.57.20.8');
      let err = said;
      const invoke = (window as any).electronAPI.workbenches.meetingMgmt.invoke;
      invoke.mockImplementation(async (a: string) => {
        if (a === 'setup.status') return status();
        if (a === 'wecom.save') return {};
        if (a === 'org.sync') return { error: err, added: [], changed: [], left: [] };
        return null;
      });
      const w = mount(SetupWizard, { global: { plugins: [createPinia()], mocks: { $t } } });
      wrappers.push(w);
      await flushPromises();
      await w.find('[data-test="mm-setup-step-org"]').trigger('click');
      await w.find('[data-test="mm-setup-corp"]').setValue('ww123');
      await w.find('[data-test="mm-setup-agent"]').setValue('1000002');
      await w.find('[data-test="mm-setup-secret"]').setValue('s3cret');
      await w.find('[data-test="mm-setup-app-sync"]').trigger('click');
      await flushPromises();
      expect(w.find('[data-test="mm-setup-egress-ip"]').text()).toContain('113.57.20.8');
      err = 'connect ECONNREFUSED 10.0.0.8:443';
      await w.find('[data-test="mm-setup-app-sync"]').trigger('click');
      await flushPromises();
      expect(w.find('[data-test="mm-setup-egress-ip"]').exists()).toBe(false);
    } finally {
      i18n.global.locale.value = prev;
    }
  });

  it('通讯录换了、原身份不在里面：直接在引导里选「你是谁」，选完接着配置；不用退出去', async () => {
    setup();
    let chosen = '';
    const calls: string[] = [];
    const invoke = (window as any).electronAPI.workbenches.meetingMgmt.invoke;
    invoke.mockImplementation(async (a: string, p: any) => {
      calls.push(a);
      if (a === 'setup.status') {
        if (!chosen) throw new Error('当前身份无效，请先选择身份');
        return status({ me: { id: 'ZhangSan', name: '张三', deptName: '总部', mobile: '', voiceprint: false } });
      }
      if (a === 'people.list') return { depts: [{ id: '1', name: '总部' }], people: [{ id: 'ZhangSan', name: '张三', deptId: '1', title: '总经理' }, { id: 'LiSi', name: '李四', deptId: '1' }] };
      if (a === 'identity.set') { chosen = p.personId; return {}; }
      if (a === 'boot') return mmBoot.value;
      return null;
    });
    const w = mount(SetupWizard, { global: { plugins: [createPinia()], mocks: { $t } } });
    wrappers.push(w);
    await flushPromises();
    expect(w.find('[data-test="mm-setup-identity"]').text()).toContain('你是哪一位');
    expect(w.text()).not.toContain('当前身份无效');
    await w.find('[data-test="mm-setup-me-ZhangSan"]').trigger('click');
    await flushPromises();
    expect(chosen).toBe('ZhangSan');
    expect(w.find('[data-test="mm-setup-identity"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-setup-models"]').exists()).toBe(true);
  });

  it('阿语界面：主进程抛出的是译文「身份无效」，照样认出来给选人，不当成加载失败', async () => {
    setup();
    const prev = i18n.global.locale.value;
    i18n.global.locale.value = 'ar';
    try {
      let chosen = '';
      const invoke = (window as any).electronAPI.workbenches.meetingMgmt.invoke;
      invoke.mockImplementation(async (a: string, p: any) => {
        if (a === 'setup.status') {
          if (!chosen) throw new Error(`Error invoking remote method 'workbench:mm:invoke': Error: ${i18nT('当前身份无效，请先选择身份')}`);
          return status({ me: { id: 'ZhangSan', name: '张三', deptName: '总部', mobile: '', voiceprint: false } });
        }
        if (a === 'people.list') return { depts: [{ id: '1', name: '总部' }], people: [{ id: 'ZhangSan', name: '张三', deptId: '1' }] };
        if (a === 'identity.set') { chosen = p.personId; return {}; }
        if (a === 'boot') return mmBoot.value;
        return null;
      });
      const w = mount(SetupWizard, { global: { plugins: [createPinia()], mocks: { $t } } });
      wrappers.push(w);
      await flushPromises();
      expect(w.find('[data-test="mm-setup-identity"]').exists()).toBe(true);
      await w.find('[data-test="mm-setup-me-ZhangSan"]').trigger('click');
      await flushPromises();
      expect(chosen).toBe('ZhangSan');
    } finally {
      i18n.global.locale.value = prev;
    }
  });

  it('Secret：保存后留在框里不清空；重新打开时带出 CorpID / AgentID，点眼睛取回已保存的原文', async () => {
    setup();
    const invoke = (window as any).electronAPI.workbenches.meetingMgmt.invoke;
    invoke.mockImplementation(async (a: string) => {
      if (a === 'setup.status') return status({ wecom: { corpId: 'ww1', agentId: '1000002', hasSecret: true }, push: { channel: 'app', hasWebhook: false, webhookMasked: '', appConfigured: true } });
      if (a === 'wecom.secret.reveal') return { secret: 'saved-secret' };
      if (a === 'wecom.save') return {};
      if (a === 'org.sync') return { added: [], changed: [], left: [], needIdentity: false };
      if (a === 'boot') return mmBoot.value;
      return null;
    });
    const w = mount(SetupWizard, { global: { plugins: [createPinia()], mocks: { $t } } });
    wrappers.push(w);
    await flushPromises();
    await w.find('[data-test="mm-setup-step-org"]').trigger('click');
    expect((w.find('[data-test="mm-setup-corp"]').element as HTMLInputElement).value).toBe('ww1');
    expect((w.find('[data-test="mm-setup-agent"]').element as HTMLInputElement).value).toBe('1000002');
    const secret = () => w.find('[data-test="mm-setup-secret"]').element as HTMLInputElement;
    expect(secret().value).toBe('');
    expect(secret().placeholder).toContain('已保存');
    await w.find('[data-test="mm-setup-secret-eye"]').trigger('click');
    await flushPromises();
    expect(secret().value).toBe('saved-secret');
    expect(secret().type).toBe('text');
    await w.find('[data-test="mm-setup-app-sync"]').trigger('click');
    await flushPromises();
    expect(secret().value).toBe('saved-secret');
  });

  it('配置不够时说明原因：内存不到 16GB → 推荐 SenseVoice', async () => {
    const env = setup();
    const invoke = (window as any).electronAPI.workbenches.meetingMgmt.invoke;
    invoke.mockImplementation(async (a: string) => (a === 'setup.status'
      ? status({ hardware: { cpu: 'Intel', cores: 4, memGb: 7.8, arch: 'x64', platform: 'win32', appleSilicon: false, freeDiskGb: 50 }, recommend: { engine: 'sensevoice', installIds: ['asr-meeting-sensevoice'], sizeMb: 228, estMinPerHour: 3, workers: 1, tier: 'weak', downgradeReason: 'memory', speakerInstallId: 'speaker-campplus' } })
      : null));
    const w = mount(SetupWizard, { global: { plugins: [createPinia()], mocks: { $t } } });
    wrappers.push(w);
    await flushPromises();
    const best = w.find('[data-test="mm-asr-best"]').text();
    expect(best).toContain('SenseVoice（快速）');
    expect(best).toContain('内存 7.8 GB');
    void env;
  });

  it('改填在线接口：选服务商带出地址和模型，测试连接、保存后转写方式改成在线接口，这一步也算完成', async () => {
    const { w, calls } = setup();
    await flushPromises();
    await w.find('[data-test="mm-asr-mode-cloud"]').trigger('click');
    await w.find('[data-test="mm-asr-cloud-provider"]').setValue('siliconflow');
    expect((w.find('[data-test="mm-asr-cloud-url"]').element as HTMLInputElement).value).toBe('https://api.siliconflow.cn/v1');
    expect((w.find('[data-test="mm-asr-cloud-model"]').element as HTMLInputElement).value).toBe('FunAudioLLM/SenseVoiceSmall');
    await w.find('[data-test="mm-asr-cloud-model"]').setValue('TeleAI/TeleSpeechASR');
    await w.find('[data-test="mm-asr-cloud-key"]').setValue('bad');
    await w.find('[data-test="mm-asr-cloud-test"]').trigger('click');
    await flushPromises();
    expect(w.find('[data-test="mm-asr-cloud-test-msg"]').text()).toContain('API Key 不对');
    await w.find('[data-test="mm-asr-cloud-key"]').setValue('sk-ok');
    await w.find('[data-test="mm-asr-cloud-save"]').trigger('click');
    await flushPromises();
    expect(calls.find((c) => c[0] === 'asr.cloud.save')?.[1]).toEqual({ provider: 'siliconflow', baseUrl: 'https://api.siliconflow.cn/v1', model: 'TeleAI/TeleSpeechASR', apiKey: 'sk-ok' });
    expect(calls.find((c) => c[0] === 'asr.mode.save')?.[1]).toEqual({ mode: 'cloud', localModel: 'auto' });
  });

  it('通知推送这一步：手机号填了还没保存，先保存群机器人（会重新读一次状态）—— 手机号还在，接着能保存（审查 R10）', async () => {
    const { w, calls } = setup();
    await flushPromises();
    await w.find('[data-test="mm-setup-step-push"]').trigger('click');
    const mobile = () => (w.find('[data-test="mm-setup-mobile"]').element as HTMLInputElement).value;
    await w.find('[data-test="mm-setup-mobile"]').setValue('13800000001');
    await w.find('[data-test="mm-setup-hook"]').setValue('https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=693a91f6');
    await w.find('[data-test="mm-setup-hook-save"]').trigger('click');
    await flushPromises();
    expect(calls.filter((c) => c[0] === 'setup.status').length).toBeGreaterThanOrEqual(2); // 保存后确实重新读了状态
    expect(mobile()).toBe('13800000001');
    await w.find('[data-test="mm-setup-mobile-save"]').trigger('click');
    await flushPromises();
    expect(calls.find((c) => c[0] === 'org.person.contact')![1]).toEqual({ personId: 'linxiao', mobile: '13800000001' });
    expect(mobile()).toBe('13800000001');
    expect(w.find('[data-test="mm-setup-mobile-save"]').attributes('disabled')).toBeDefined(); // 已保存，没有新改动
  });

  it('转写模型在后台下载时改填在线接口：下载完成（重新读状态）不把界面切回本机、不清掉正在填的服务商 / 地址 / API Key；没动过表单时照常跟着状态走（审查 R10）', async () => {
    const listeners: Array<(ev: any) => void> = [];
    const dl = { activeId: 'asr-meeting-sensevoice', queue: [], percent: 55, line: '正在下载 SenseVoice：125 MB / 228 MB（55%）', error: '', updatedAt: 1 };
    const idle = { activeId: null, queue: [], percent: null, line: '下载完成', error: '', updatedAt: 2 };
    let st: any = status({ modelDownload: dl });
    const invoke = vi.fn(async (action: string) => (action === 'setup.status' ? st : {}));
    (window as any).electronAPI = { workbenches: { meetingMgmt: { invoke, onEvent: (cb: any) => { listeners.push(cb); return () => {}; } } }, pyExt: { install: vi.fn(), onInstallProgress: () => () => {} } };
    const val = (w: VueWrapper, dt: string) => (w.find(`[data-test="${dt}"]`).element as HTMLInputElement | HTMLSelectElement).value;
    const w = mount(AsrModelPicker, { global: { plugins: [createPinia()], mocks: { $t } }, attachTo: document.body });
    wrappers.push(w);
    await flushPromises();
    expect(w.find('[data-test="mm-asr-log"]').text()).toContain('55%');
    // 等下载的工夫改填在线接口（还没保存）
    await w.find('[data-test="mm-asr-mode-cloud"]').trigger('click');
    await w.find('[data-test="mm-asr-cloud-provider"]').setValue('siliconflow');
    await w.find('[data-test="mm-asr-cloud-key"]').setValue('sk-typing');
    // 下载完成：组件重新读一次状态（已保存的还是「本机模型」）
    st = status({ models: { ...st.models, senseVoice: true }, modelDownload: idle });
    listeners.forEach((cb) => cb({ type: 'model_download', status: idle }));
    await flushPromises();
    expect(invoke.mock.calls.filter((c) => c[0] === 'setup.status')).toHaveLength(2);
    expect(w.find('[data-test="mm-asr-cloud"]').exists()).toBe(true);
    expect(val(w, 'mm-asr-cloud-provider')).toBe('siliconflow');
    expect(val(w, 'mm-asr-cloud-url')).toBe('https://api.siliconflow.cn/v1');
    expect(val(w, 'mm-asr-cloud-key')).toBe('sk-typing');

    // 没动过表单：别处把转写方式改成了在线接口，重新读状态后界面跟过去
    const w2 = mount(AsrModelPicker, { global: { plugins: [createPinia()], mocks: { $t } }, attachTo: document.body });
    wrappers.push(w2);
    await flushPromises();
    expect(w2.find('[data-test="mm-asr-best"]').exists()).toBe(true);
    st = status({ asr: { mode: 'cloud', localModel: 'auto', cloud: { provider: 'openai', baseUrl: 'https://api.openai.com/v1', model: 'whisper-1', hasKey: true }, presets: PRESETS } });
    await (w2.vm as any).reload();
    await flushPromises();
    expect(w2.find('[data-test="mm-asr-cloud"]').exists()).toBe(true);
    expect(val(w2, 'mm-asr-cloud-provider')).toBe('openai');
    expect(val(w2, 'mm-asr-cloud-model')).toBe('whisper-1');
  });

  it('配置引导所有网页直达跳转都经 electronAPI.openExternal 打开系统浏览器', async () => {
    const { w } = setup();
    const openExternal = vi.fn(async () => ({ ok: true }));
    (window as any).electronAPI.openExternal = openExternal;
    await flushPromises();

    // 第 1 步：在线语音识别 API Key 获取页
    await w.find('[data-test="mm-asr-mode-cloud"]').trigger('click');
    await w.find('.mm-asr__keylink').trigger('click');
    expect(openExternal).toHaveBeenLastCalledWith('https://k');

    // 第 2 步：企微后台 通讯录 / 我的企业 / 应用管理
    await w.find('[data-test="mm-setup-step-org"]').trigger('click');
    await w.find('[data-test="mm-setup-link-contacts"]').trigger('click');
    expect(openExternal).toHaveBeenLastCalledWith('https://work.weixin.qq.com/wework_admin/frame#contacts');
    await w.find('[data-test="mm-setup-link-profile"]').trigger('click');
    expect(openExternal).toHaveBeenLastCalledWith('https://work.weixin.qq.com/wework_admin/frame#profile');
    await w.find('[data-test="mm-setup-link-apps"]').trigger('click');
    expect(openExternal).toHaveBeenLastCalledWith('https://work.weixin.qq.com/wework_admin/frame#apps');

    // 第 3 步：企微群机器人官方配置说明
    await w.find('[data-test="mm-setup-step-push"]').trigger('click');
    await w.find('[data-test="mm-setup-link-webhook-doc"]').trigger('click');
    expect(openExternal).toHaveBeenLastCalledWith('https://developer.work.weixin.qq.com/document/path/91770');

    // 第 4 步：手机页在浏览器直接打开
    await w.find('[data-test="mm-setup-step-mobile"]').trigger('click');
    await flushPromises();
    await w.find('[data-test="mm-mobile-open"]').trigger('click');
    expect(openExternal).toHaveBeenLastCalledWith('http://192.168.1.5:8280/m?t=abc');
  });

  it('在组织里还没对应身份（等企业管理员对应）：只能停在组织这一步，「先跳过」「下一步」都不显示（之前「先跳过」点了没反应）', async () => {
    const { w } = setup({ account: { name: '用户0409', companyRole: 'member', roleNames: ['编辑者'] }, binding: { personId: null, orgReady: false, canConfigure: true, isAdmin: false, mode: 'cloud', wecomName: '' } });
    await flushPromises();
    expect(w.find('[data-test="mm-setup-org"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-setup-skip"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-setup-next"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-setup-step-push"]').attributes('disabled')).toBeDefined();
    // 对应好之后照常能跳过 / 下一步
    mmBoot.value = { ...mmBoot.value!, binding: { personId: 'LiSi', orgReady: true, canConfigure: false, isAdmin: false, mode: 'cloud', wecomName: '李四' } } as any;
    await flushPromises();
    expect(w.find('[data-test="mm-setup-skip"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-setup-next"]').exists()).toBe(true);
  });

  it('2.12.0 企业微信由企业管理统一配置：组织 / 推送两步只显示说明（不能导入、不能填自建应用和群机器人）；2.12.1 也没有「立即同步」（自动跟上企业管理）；企业管理员有「去企业管理配置」', async () => {
    const managed = { managed: true, configured: true, hasWebhook: true, cardBaseUrl: 'https://mm.taituai.com/a1b2', dirSource: 'wecom', companyAdmin: true, following: false };
    const { w, names } = setup({ account: { name: '小刘', companyRole: 'owner', roleNames: [] }, binding: { personId: 'LiSi', orgReady: true, canConfigure: false, isAdmin: true, mode: 'cloud', wecomName: '李四' }, wecomOrg: managed });
    await flushPromises();
    await w.find('[data-test="mm-setup-step-org"]').trigger('click');
    expect(w.find('[data-test="mm-wecom-managed"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-wecom-managed-text"]').text()).toContain('自建应用已下发到这台电脑');
    for (const sel of ['mm-setup-org-import', 'mm-setup-corp', 'mm-setup-secret', 'mm-setup-app-sync', 'mm-setup-org-demo', 'mm-setup-org-sync']) expect(w.find(`[data-test="${sel}"]`).exists(), sel).toBe(false);
    expect(names()).not.toContain('org.sync');
    await w.find('[data-test="mm-wecom-managed-go"]').trigger('click');
    expect(window.location.hash).toBe('#/enterprise?section=wecom');
    await w.find('[data-test="mm-setup-step-push"]').trigger('click');
    expect(w.find('[data-test="mm-wecom-managed"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-setup-hook"]').exists()).toBe(false);
    // 2.12.1：企业管理配的是自建应用（直接发给个人），不再要人填手机号
    expect(w.find('[data-test="mm-setup-mobile"]').exists()).toBe(false);
    // 普通成员：没有去企业管理的按钮，提示找企业管理员
    w.unmount();
    wrappers = [];
    const m = setup({ account: { name: '用户0409', companyRole: 'member', roleNames: [] }, binding: { personId: 'LiSi', orgReady: true, canConfigure: false, isAdmin: true, mode: 'cloud', wecomName: '李四' }, wecomOrg: { ...managed, companyAdmin: false, configured: false, hasWebhook: false, cardBaseUrl: '', dirSource: null } });
    await flushPromises();
    await m.w.find('[data-test="mm-setup-step-org"]').trigger('click');
    expect(m.w.find('[data-test="mm-wecom-managed-go"]').exists()).toBe(false);
    expect(m.w.find('[data-test="mm-wecom-managed-text"]').text()).toContain('请企业管理员到「企业管理 → 企业微信」配置');
  });

  it('2.12.1 在组织里收不到企业管理的配置（App 太旧）：组织 / 推送两步也不给填自建应用、导入表格、群机器人，只说更新 App；没有去企业管理的按钮（老 App 的企业管理里没有这一项）', async () => {
    const unavailable = { managed: true, configured: false, hasWebhook: false, cardBaseUrl: '', dirSource: null, companyAdmin: true, following: false, unavailable: 'old-app', localLeft: false };
    const { w } = setup({ account: { name: '小刘', companyRole: 'owner', roleNames: [] }, binding: { personId: 'LiSi', orgReady: true, canConfigure: false, isAdmin: true, mode: 'cloud', wecomName: '李四' }, wecomOrg: unavailable });
    await flushPromises();
    await w.find('[data-test="mm-setup-step-org"]').trigger('click');
    expect(w.find('[data-test="mm-wecom-managed-text"]').text()).toContain('泰途 App 版本太旧，收不到企业管理里的配置');
    for (const sel of ['mm-setup-org-import', 'mm-setup-corp', 'mm-setup-agent', 'mm-setup-secret', 'mm-setup-app-sync', 'mm-setup-org-demo', 'mm-setup-app-guide', 'mm-wecom-managed-go', 'mm-setup-org-sync', 'mm-wecom-managed-local']) expect(w.find(`[data-test="${sel}"]`).exists(), sel).toBe(false);
    expect(w.find('[data-test="mm-setup-step-org"]').text()).toContain('要更新 App');
    await w.find('[data-test="mm-setup-step-push"]').trigger('click');
    expect(w.find('[data-test="mm-wecom-managed"]').exists()).toBe(true);
    expect(w.find('[data-test="mm-setup-hook"]').exists()).toBe(false);
    expect(w.find('[data-test="mm-setup-step-push"]').classes()).not.toContain('ok');
    // 本机以前在会议里配过：照用，说明「以前配的先照用」；会议里同样不能同步 / 填
    w.unmount();
    wrappers = [];
    const m = setup({ account: { name: '小刘', companyRole: 'owner', roleNames: [] }, binding: { personId: 'LiSi', orgReady: true, canConfigure: false, isAdmin: true, mode: 'cloud', wecomName: '李四' }, wecomOrg: { ...unavailable, localLeft: true } });
    await flushPromises();
    await m.w.find('[data-test="mm-setup-step-org"]').trigger('click');
    expect(m.w.find('[data-test="mm-wecom-managed-local"]').exists()).toBe(true);
    expect(m.w.find('[data-test="mm-setup-org-sync"]').exists()).toBe(false);
    expect(m.w.find('[data-test="mm-setup-corp"]').exists()).toBe(false);
  });

  it('2.12.1 企业管理里还没配企业微信、这台电脑 0 人：不说「已同步」，只说企业管理还没配；通讯录到了但没有对应的人才说对应的事', async () => {
    const pending = { managed: true, configured: false, hasWebhook: false, cardBaseUrl: '', dirSource: null, companyAdmin: true, following: false, localLeft: false };
    const { w } = setup({ account: { name: '小刘', companyRole: 'owner', roleNames: [] }, binding: { personId: null, orgReady: false, canConfigure: true, isAdmin: true, mode: 'cloud', wecomName: '刘延泽' }, wecomOrg: pending }, {
      org: { source: 'none', people: 0, depts: 0, lastSync: null, mentionable: 0 },
    });
    await flushPromises();
    await w.find('[data-test="mm-setup-step-org"]').trigger('click');
    expect(w.find('[data-test="mm-setup-org-now"]').text()).toContain('0 人');
    expect(w.find('[data-test="mm-wecom-managed-text"]').text()).toContain('企业管理里还没有配置企业微信');
    for (const sel of ['mm-setup-prebind-synced', 'mm-setup-prebind', 'mm-setup-prebind-managed', 'mm-setup-org-sync']) expect(w.find(`[data-test="${sel}"]`).exists(), sel).toBe(false);
    expect(w.text()).not.toContain('已同步');
    // 企业管理配好了、通讯录到了这台电脑，但里面没有他对应的「刘延泽」
    mmBoot.value = { ...mmBoot.value!, binding: { ...mmBoot.value!.binding!, orgReady: true }, wecomOrg: { ...pending, configured: true, dirSource: 'wecom' } } as any;
    await flushPromises();
    const note = w.find('[data-test="mm-setup-prebind-managed"]');
    expect(note.text()).toContain('「刘延泽」');
    expect(note.text()).toContain('「企业管理 → 企业微信」重新同步通讯录');
  });

  it('2.12.1 企业管理统一配置时，这台电脑按下发的配置同步通讯录失败：只读显示原因（改好后自动重试），不给按钮', async () => {
    const managed = { managed: true, configured: true, hasWebhook: false, cardBaseUrl: '', dirSource: 'wecom', companyAdmin: true, following: false, localLeft: false };
    const { w } = setup({ account: { name: '小刘', companyRole: 'owner', roleNames: [] }, binding: { personId: null, orgReady: false, canConfigure: true, isAdmin: true, mode: 'cloud', wecomName: '刘延泽' }, wecomOrg: managed }, {
      org: { source: 'none', people: 0, depts: 0, lastSync: { at: 1, by: 'x', source: 'wecom', added: [], changed: [], left: [], error: '企业微信接口报错：not allow to access from your ip' }, mentionable: 0 },
    });
    await flushPromises();
    await w.find('[data-test="mm-setup-step-org"]').trigger('click');
    expect(w.find('[data-test="mm-setup-org-sync-error"]').text()).toContain('not allow to access from your ip');
    expect(w.find('[data-test="mm-setup-org-sync"]').exists()).toBe(false);
  });

  it('2.12.1 企业微信由企业管理统一配置时，组织 / 推送两步打不打勾看企业管理下发的：本机以前自己配的通讯录和自建应用不算；企业管理配好、通讯录到了才算', async () => {
    const pending = { managed: true, configured: false, hasWebhook: false, cardBaseUrl: '', dirSource: null, companyAdmin: true, following: false, localLeft: true };
    const bind = { personId: 'LiSi', orgReady: true, canConfigure: false, isAdmin: true, mode: 'cloud', wecomName: '李四' };
    // 本机有 7 人的企微通讯录、通知走自建应用（都是以前在会议里自己配的）
    const { w } = setup({ account: { name: '小刘', companyRole: 'owner', roleNames: [] }, binding: bind, wecomOrg: pending }, {
      org: { source: 'wecom', people: 7, depts: 6, lastSync: null, mentionable: 0 },
      push: { channel: 'app', hasWebhook: false, webhookMasked: '', appConfigured: true },
    });
    await flushPromises();
    const orgStep = () => w.find('[data-test="mm-setup-step-org"]');
    const pushStep = () => w.find('[data-test="mm-setup-step-push"]');
    expect(orgStep().text()).toContain('等企业管理配置');
    expect(pushStep().text()).toContain('等企业管理配置');
    expect(orgStep().classes()).not.toContain('ok');
    expect(pushStep().classes()).not.toContain('ok');
    // 企业管理里配好了、下发到这台电脑：打勾
    mmBoot.value = { ...mmBoot.value!, wecomOrg: { ...pending, configured: true, dirSource: 'wecom', localLeft: false } } as any;
    await flushPromises();
    expect(orgStep().classes()).toContain('ok');
    expect(pushStep().classes()).toContain('ok');
  });
});
