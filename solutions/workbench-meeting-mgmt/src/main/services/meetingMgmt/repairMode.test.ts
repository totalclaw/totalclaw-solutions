/**
 * 转写失败后的自动修复选哪种办法（2026-12-01）：按语音进程池分好的类判断，和界面语言无关。
 * 以前只按中文原文匹配（「语音模型加载异常退出」「本地语音识别模型未下载」），英文 / 阿语界面下一条都匹配不上。
 */
import { describe, expect, it } from 'vitest';
import { MeetingWorkerError } from './pipeline/workerPool';
import { repairModeFor } from './service';

const werr = (kind: any, reason?: any, phase: 'start' | 'run' = 'start') => new MeetingWorkerError('Speech engine crashed', { kind, reason, phase });

describe('repairModeFor', () => {
  it.each([
    ['missing_module', undefined, 'runtime'],
    ['load_failed', 'model_file', 'redownload'],
    ['load_failed', 'asr_not_loaded', 'verify_redownload'],
    ['native_crash', undefined, 'verify_redownload'],
    ['native_crash', 'cpu_unsupported', null],
    ['oom', undefined, null],
    ['killed', undefined, null],
    ['timeout', undefined, null],
    ['exited', 'request_error', null],
  ])('进程池错误 %s/%s → %s（英文报错也一样）', (kind, reason, mode) => {
    expect(repairModeFor(werr(kind, reason), 'Speech engine crashed')).toBe(mode);
  });

  it('「模型没下载」带错误码：英文界面也会自动去下载', () => {
    const e = Object.assign(new Error('The local speech model is not downloaded'), { code: 'MM_MODEL_MISSING' });
    expect(repairModeFor(e, e.message)).toBe('redownload');
  });

  it('没有错误码的普通错误不会被当成「模型没下载」（单测里 pipeline 被整体替换时常量是 undefined，曾经因此误判）', () => {
    expect(repairModeFor(new Error('network went away'), 'network went away')).toBeNull();
    expect(repairModeFor(Object.assign(new Error('x'), { code: undefined }), 'x')).toBeNull();
    expect(repairModeFor(Object.assign(new Error('x'), { code: 'OTHER' }), 'x')).toBeNull();
  });

  it('老的错误（不是进程池抛的）仍按原文回落判断', () => {
    expect(repairModeFor(new Error('x'), "No module named 'sherpa_onnx'")).toBe('runtime');
    expect(repairModeFor(new Error('x'), 'InvalidProtobuf: failed to load model')).toBe('redownload');
    expect(repairModeFor(new Error('x'), 'DLL load failed while importing')).toBeNull();
  });
});
