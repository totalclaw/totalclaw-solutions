/**
 * 会议智能管理 · 配置引导里的「电脑配置检测 + 推荐哪个本机转写模型」。
 *
 * 2026-11-17 起会议转写默认用 sherpa-onnx 的两个模型（选型实测见 streamingAsrModel.ts 的 MEETING_ASR_MODELS）：
 *   - FireRedASR2（最准，含方言；约 1.2 GB，处理时约 4 GB 内存）+ SenseVoice 兜底嘈杂片段 —— 内存 ≥ 16GB、≥ 8 核推荐；
 *   - SenseVoice（快、小，228 MB）—— 配置不够时推荐，也比原来的 Whisper large-v3 准一倍。
 * 耗时以实测为基准（M5 Pro 18 核 / 24GB），按这台电脑用得上的核数等比例换算，只是粗估。
 */
import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream, existsSync, mkdirSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { cpus, totalmem } from 'node:os';
import { dirname, join } from 'node:path';
import { t as i18nT } from '@totalclaw/i18n';
import { autoParallelism } from './pipeline/runtime';
import { HOTWORD_MODEL_FILES, MEETING_HOTWORD_ID, hotwordModelTargetDir } from './pipeline/hotwordModel';
import { diskFullError, ensureFreeSpace, freeDiskBytes, isDiskFullError } from './pipeline/audio';
import { userFacingError } from '../../utils/userFacingError';

export interface HardwareInfo {
  cpu: string;
  cores: number;
  memGb: number;
  arch: string;
  platform: string;
  appleSilicon: boolean;
  /** 模型目录所在磁盘的剩余空间；读不到为 null */
  freeDiskGb: number | null;
}

export interface AsrRecommendation {
  engine: 'firered' | 'sensevoice';
  /** 要下载的组件 id（electronAPI.pyExt.install），按顺序装；FireRedASR2 方案 = SenseVoice（兜底）+ FireRedASR2 */
  installIds: string[];
  sizeMb: number;
  /** 处理 1 小时录音大约几分钟（粗估） */
  estMinPerHour: number;
  workers: number;
  /** 为什么不推荐 FireRedASR2（推荐它时为空） */
  downgradeReason?: 'memory' | 'cores' | 'disk';
  /** 电脑配置评级 */
  tier: 'good' | 'ok' | 'weak';
}

/** 配置引导推荐下载的声纹模型：CAM++（ERes2NetV2 实测没有更好，见 speakerModel.ts） */
export const SPEAKER_INSTALL_ID = 'speaker-campplus';
/** 两人同时说话检测模型（可选，1.5MB）：装了就在重叠处切开分别认人，没装照旧处理 */
export const OVERLAP_INSTALL_ID = 'speaker-overlap-seg3';
export const MEETING_ASR_IDS = { firered: 'asr-meeting-firered2', sensevoice: 'asr-meeting-sensevoice' } as const;
export const ASR_SIZES_MB = { firered: 1178, sensevoice: 228 } as const;

/** 实测基准：每小时录音的分钟数（转写 + 提声纹）、当时并行用上的核数 */
const BASE = { firered: { minPerHour: 12, coresUsed: 8 }, sensevoice: { minPerHour: 1.5, coresUsed: 12 } } as const;

export function detectHardware(modelsDir?: string): HardwareInfo {
  const list = cpus();
  const cpu = (list[0]?.model || '').replace(/\s+/g, ' ').trim();
  let freeDiskGb: number | null = null;
  if (modelsDir) {
    // 模型目录还没建（第一次下载前）时按它所在的磁盘算
    const free = freeDiskBytes(modelsDir);
    freeDiskGb = free === null ? null : Math.round(free / 1024 ** 3 * 10) / 10;
  }
  return {
    cpu, cores: list.length, memGb: Math.round(totalmem() / 1024 ** 3 * 10) / 10,
    arch: process.arch, platform: process.platform,
    appleSilicon: process.platform === 'darwin' && process.arch === 'arm64',
    freeDiskGb,
  };
}

export function estimateMinPerHour(engine: 'firered' | 'sensevoice', hw: Pick<HardwareInfo, 'cores' | 'memGb' | 'appleSilicon'>): { minutes: number; workers: number } {
  const arg = engine === 'firered' ? 'sherpa:{"kind":"fire_red_aed"}' : 'sherpa:{"kind":"sense_voice"}';
  const p = autoParallelism(arg, undefined, { cores: hw.cores, memGb: hw.memGb });
  const used = Math.max(1, Math.min(hw.cores, p.workers * p.threads));
  // 非 Apple 芯片的单核一般慢一些（同样核数按 1.5 倍算），粗估
  const factor = (BASE[engine].coresUsed / used) * (hw.appleSilicon ? 1 : 1.5);
  return { minutes: Math.max(1, Math.round(BASE[engine].minPerHour * factor)), workers: p.workers };
}

export function recommendAsr(hw: HardwareInfo): AsrRecommendation {
  let downgradeReason: AsrRecommendation['downgradeReason'];
  if (hw.memGb < 16) downgradeReason = 'memory';
  else if (hw.cores < 8) downgradeReason = 'cores';
  // 两个模型约 1.4GB，留 1.5GB 余量
  else if (hw.freeDiskGb !== null && hw.freeDiskGb < 3) downgradeReason = 'disk';
  const engine = downgradeReason ? 'sensevoice' : 'firered';
  const est = estimateMinPerHour(engine, hw);
  const tier = downgradeReason ? (hw.memGb < 8 || hw.cores < 4 ? 'weak' : 'ok') : 'good';
  return {
    engine,
    installIds: engine === 'firered' ? [MEETING_ASR_IDS.sensevoice, MEETING_ASR_IDS.firered] : [MEETING_ASR_IDS.sensevoice],
    sizeMb: engine === 'firered' ? ASR_SIZES_MB.firered + ASR_SIZES_MB.sensevoice : ASR_SIZES_MB.sensevoice,
    estMinPerHour: est.minutes, workers: est.workers, tier, ...(downgradeReason ? { downgradeReason } : {}),
  };
}

// ─── 会议语音模型 CDN 直下（断点续传 + SHA-256 校验，不依赖外网 HF / GitHub 代理）─────────

export const MEETING_MODELS_CDN_BASE = 'https://cdn2.taituai.com/meeting-models';
export const ALLOWED_MEETING_MODEL_IDS = new Set<string>([MEETING_ASR_IDS.sensevoice, MEETING_ASR_IDS.firered, SPEAKER_INSTALL_ID, OVERLAP_INSTALL_ID, MEETING_HOTWORD_ID]);

export interface CdnModelFileSpec {
  file: string;
  sha256: string;
  bytes: number;
}

export interface MeetingModelDownloadProgress {
  id: string;
  percent: number;
  bytes: number;
  totalBytes: number;
  line: string;
}

export interface CdnDownloadOptions {
  baseUrl?: string;
  signal?: AbortSignal;
  onProgress?: (p: MeetingModelDownloadProgress) => void;
  fetchImpl?: typeof fetch;
  /** 测试注入：覆盖目标目录和文件清单 */
  targetOverride?: { destDir: string; label: string; files: CdnModelFileSpec[]; refsMain?: { file: string; rev: string } };
  chunkTimeoutMs?: number;
  maxRetries?: number;
  /**
   * 重新下载：先逐个核对本地文件的 SHA-256，只重下不对的（完好的一个字节都不动）；没下完的 .part 照样续传（下完再整体校验，
   * 坏的 .part 校验不过会丢掉从头下）。新文件校验通过后才原子替换旧文件，下载失败 / 取消 / 断网时旧文件原样保留。
   */
  force?: boolean;
}

export type CdnDownloadResult =
  | { ok: true; destDir: string }
  /** code：disk_full = 磁盘空间不够（换通道也没用）；cancelled = 取消；unsupported = 不认识的模型；failed = 其它（CDN 不通 / 校验不过…） */
  | { ok: false; error: string; code?: 'disk_full' | 'cancelled' | 'unsupported' | 'failed' };

export type ModelFileStatus = 'ok' | 'missing' | 'size' | 'sha';
export interface ModelFileCheck { file: string; path: string; bytes: number; status: ModelFileStatus }

function modelLabel(id: string): string {
  if (id === MEETING_ASR_IDS.firered) return 'FireRedASR2';
  if (id === MEETING_ASR_IDS.sensevoice) return 'SenseVoice';
  if (id === SPEAKER_INSTALL_ID) return i18nT('声纹模型 CAM++');
  if (id === OVERLAP_INSTALL_ID) return i18nT('重叠说话检测模型');
  if (id === MEETING_HOTWORD_ID) return i18nT('热词增强模型');
  return id;
}

type CdnTarget = { destDir: string; label: string; files: CdnModelFileSpec[]; refsMain?: { file: string; rev: string } };

/**
 * 模型落在哪：**运行时实际在用的那份**优先（文件齐、大小对的目录），没有才用 CDN 的默认位置。
 * 否则 HF 缓存里有一份「大小对、内容坏」的模型时，核对 / 重下都只看默认位置 —— 白下 1.2GB，运行时仍加载坏的那份。
 */
async function resolveCdnTarget(id: string): Promise<CdnTarget | null> {
  if (id === MEETING_HOTWORD_ID) {
    // 方案自带的固定版本（宿主没有这个模型的规格）：落到 <语音模型目录>/meeting-hotword/<版本名>/
    const { whisperModelsDir } = await import('../whisperModels');
    return { destDir: hotwordModelTargetDir(whisperModelsDir()), label: modelLabel(id), files: HOTWORD_MODEL_FILES.map((f) => ({ ...f })) };
  }
  if (id === MEETING_ASR_IDS.sensevoice || id === MEETING_ASR_IDS.firered) {
    const sam = await import('../streamingAsrModel');
    const spec = sam.streamingAsrSpec(id);
    if (!spec) return null;
    return { destDir: sam.streamingAsrModelDir(spec) ?? sam.streamingArchiveDir(spec), label: modelLabel(id), files: spec.files };
  }
  if (id === SPEAKER_INSTALL_ID || id === OVERLAP_INSTALL_ID) {
    // 两个都是固定版本的单文件模型，落到 HF 缓存同样的目录结构里（pinnedSpeakerModelPath 按这个路径找）
    const [{ SPEAKER_MODEL, OVERLAP_MODEL, pinnedSpeakerModelPath }, { whisperModelsDir }] = await Promise.all([import('../speakerModel'), import('../whisperModels')]);
    const spec = id === SPEAKER_INSTALL_ID ? SPEAKER_MODEL : OVERLAP_MODEL;
    const active = typeof pinnedSpeakerModelPath === 'function' ? pinnedSpeakerModelPath(spec) : null;
    const destDir = active ? dirname(active) : join(whisperModelsDir(), `models--${spec.repoId.replace('/', '--')}`, 'snapshots', spec.revision);
    const repoRoot = dirname(dirname(destDir));
    return {
      destDir,
      label: modelLabel(id),
      files: [{ file: spec.file, sha256: spec.sha256, bytes: spec.bytes }],
      refsMain: { file: join(repoRoot, 'refs', 'main'), rev: spec.revision },
    };
  }
  return null;
}

async function checkModelFile(path: string, f: CdnModelFileSpec, withSha: boolean): Promise<ModelFileStatus> {
  try {
    if (!existsSync(path)) return 'missing';
    if (statSync(path).size !== f.bytes) return 'size';
    if (withSha && f.sha256 && (await sha256File(path)).toLowerCase() !== f.sha256.toLowerCase()) return 'sha';
    return 'ok';
  } catch {
    return 'missing';
  }
}

/**
 * 逐个核对模型文件（先看大小，再算 SHA-256）：重新下载前用它判断哪些文件真的坏了。
 * 1.2GB 的 FireRedASR2 算一遍 SHA-256 约几秒。
 */
export async function inspectMeetingModelFiles(
  id: string,
  opts: { targetOverride?: CdnDownloadOptions['targetOverride']; sha?: boolean } = {},
): Promise<{ destDir: string; label: string; files: ModelFileCheck[] } | null> {
  const target = opts.targetOverride ?? (await resolveCdnTarget(id));
  if (!target) return null;
  const files: ModelFileCheck[] = [];
  for (const f of target.files) {
    const path = join(target.destDir, f.file);
    files.push({ file: f.file, path, bytes: f.bytes, status: await checkModelFile(path, f, opts.sha !== false) });
  }
  return { destDir: target.destDir, label: target.label, files };
}

function sha256File(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const h = createHash('sha256');
    const s = createReadStream(filePath, { highWaterMark: 1024 * 1024 });
    s.on('data', (chunk) => h.update(chunk));
    s.on('error', reject);
    s.on('end', () => resolve(h.digest('hex')));
  });
}

/**
 * 校验通过的新文件换掉旧文件。直接 rename 覆盖失败时（Windows 上目标被占用等）先把旧文件挪成 .old，
 * 换上新文件后再删 .old；换的时候失败就把旧文件挪回来 —— 任何一步失败旧文件都还在，不会两头落空。
 */
export function safeReplaceFile(from: string, to: string): void {
  try {
    renameSync(from, to);
    return;
  } catch (first) {
    if (!existsSync(to)) throw first;
    const bak = `${to}.old-${process.pid}-${Date.now()}`;
    renameSync(to, bak); // 挪不开就抛错，旧文件原地不动
    try {
      renameSync(from, to);
    } catch (second) {
      try { renameSync(bak, to); } catch { /* 极端情况：旧文件留在 .old，下次核对会发现缺文件 */ }
      throw second;
    }
    try { unlinkSync(bak); } catch { /* 占用中：留着不影响使用 */ }
  }
}

async function downloadOneFile(
  url: string,
  dest: string,
  spec: CdnModelFileSpec,
  opts: {
    fetchImpl: typeof fetch;
    signal?: AbortSignal;
    chunkTimeoutMs: number;
    maxRetries: number;
    onBytes: (fileBytes: number) => void;
  },
): Promise<void> {
  const part = `${dest}.part`;
  mkdirSync(dirname(dest), { recursive: true });
  let lastErr = '';
  for (let attempt = 1; attempt <= opts.maxRetries; attempt++) {
    if (opts.signal?.aborted) throw new Error(i18nT('下载已取消'));
    let offset = 0;
    try {
      if (existsSync(part)) {
        const sz = statSync(part).size;
        if (sz > spec.bytes) unlinkSync(part);
        else offset = sz;
      }
    } catch { offset = 0; }

    // 已完整下完的 .part 直接走校验
    if (offset < spec.bytes) {
      const ctrl = new AbortController();
      const onOuterAbort = () => ctrl.abort();
      opts.signal?.addEventListener('abort', onOuterAbort, { once: true });
      let timer: ReturnType<typeof setTimeout> | null = null;
      const bump = () => {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => ctrl.abort(), opts.chunkTimeoutMs);
      };
      let ws: ReturnType<typeof createWriteStream> | null = null;
      let wsErr: Error | null = null;
      try {
        if (opts.signal?.aborted) throw new Error(i18nT('下载已取消'));
        bump();
        const headers: Record<string, string> = offset > 0 ? { Range: `bytes=${offset}-` } : {};
        const resp = await opts.fetchImpl(url, { headers, signal: ctrl.signal });
        if (resp.status === 416) {
          try { unlinkSync(part); } catch { /* ignore */ }
          continue;
        }
        if (!resp.ok && resp.status !== 206) throw new Error(`HTTP ${resp.status}`);
        const append = resp.status === 206 && offset > 0;
        let cur = append ? offset : 0;
        ws = createWriteStream(part, { flags: append ? 'a' : 'w' });
        ws.on('error', (err: Error) => { wsErr = err; ctrl.abort(); });
        const body = resp.body;
        if (!body) throw new Error('empty response body');
        const reader = body.getReader();
        opts.onBytes(cur);
        while (true) {
          if (wsErr) throw wsErr;
          bump();
          const { done, value } = await reader.read();
          if (wsErr) throw wsErr;
          if (done) break;
          if (!value?.byteLength) continue;
          cur += value.byteLength;
          if (!ws.write(Buffer.from(value.buffer, value.byteOffset, value.byteLength))) {
            await new Promise<void>((res, rej) => {
              if (wsErr) { rej(wsErr); return; }
              const onDrain = () => { ws!.off('error', onErr); res(); };
              const onErr = (err: Error) => { ws!.off('drain', onDrain); rej(err); };
              ws!.once('drain', onDrain);
              ws!.once('error', onErr);
            });
          }
          if (wsErr) throw wsErr;
          opts.onBytes(cur);
        }
        if (wsErr) throw wsErr;
        await new Promise<void>((res, rej) => {
          if (wsErr) { rej(wsErr); return; }
          const onErr = (err: Error) => rej(err);
          ws!.once('error', onErr);
          ws!.end(() => { ws!.off('error', onErr); if (wsErr) rej(wsErr); else res(); });
        });
        ws = null;
      } catch (e: any) {
        // 网络断开 / 取消：把已经收到的数据写完再关（.part 下次续传），写入流自己出错才直接丢弃
        const w = ws as ReturnType<typeof createWriteStream> | null;
        if (w && !wsErr) {
          await new Promise<void>((res) => {
            const done = () => res();
            w.once('error', done);
            try { w.end(done); } catch { res(); }
          });
        } else {
          try { w?.destroy(); } catch { /* ignore */ }
        }
        if (opts.signal?.aborted) throw new Error(i18nT('下载已取消'));
        const streamErr = wsErr as Error | null;
        // 磁盘写满：重试也是一样，直接报（.part 保留，清出空间后接着续传）
        const errno = (streamErr as NodeJS.ErrnoException | null)?.code || e?.code;
        if (errno === 'ENOSPC' || errno === 'EDQUOT' || isDiskFullError(e)) throw diskFullError(dirname(dest), Math.max(0, spec.bytes - offset));
        lastErr = streamErr ? String(streamErr.message || streamErr) : ctrl.signal.aborted ? i18nT('下载连接超时') : String(e?.message || e);
        if (attempt < opts.maxRetries) continue;
        throw new Error(lastErr);
      } finally {
        if (timer) clearTimeout(timer);
        opts.signal?.removeEventListener('abort', onOuterAbort);
      }
    }

    const actualSize = existsSync(part) ? statSync(part).size : 0;
    if (actualSize !== spec.bytes) {
      lastErr = i18nT('文件下载不完整（{p0}/{p1}）', { p0: String(actualSize), p1: String(spec.bytes) });
      if (actualSize > spec.bytes) try { unlinkSync(part); } catch { /* ignore */ }
      if (attempt < opts.maxRetries) continue;
      throw new Error(lastErr);
    }
    const digest = await sha256File(part);
    if (spec.sha256 && digest.toLowerCase() !== spec.sha256.toLowerCase()) {
      try { unlinkSync(part); } catch { /* ignore */ }
      lastErr = i18nT('文件校验不通过：{p0}', { p0: spec.file });
      if (attempt < opts.maxRetries) continue;
      throw new Error(lastErr);
    }
    safeReplaceFile(part, dest);
    opts.onBytes(spec.bytes);
    return;
  }
  throw new Error(lastErr || i18nT('下载失败'));
}

/**
 * 从公司 CDN 直下会议语音模型（支持 Range 断点续传 + SHA-256 校验），直接落到宿主识别的标准目录（运行时在用的那份优先）。
 * force（重新下载）= 先核对、只重下 SHA-256 不对的文件；下载前查磁盘空间；新文件校验通过才替换旧文件。
 */
export async function downloadMeetingModelFromCdn(
  id: string,
  opts: CdnDownloadOptions = {},
): Promise<CdnDownloadResult> {
  const target = opts.targetOverride ?? (await resolveCdnTarget(id));
  if (!target) return { ok: false, error: i18nT('不支持的模型：{p0}', { p0: id }), code: 'unsupported' };
  const base = (opts.baseUrl || process.env.TOTALCLAW_MEETING_MODELS_CDN || MEETING_MODELS_CDN_BASE).replace(/\/+$/, '');
  const fetchImpl = opts.fetchImpl ?? globalThis.fetch;
  const totalBytes = target.files.reduce((s, f) => s + f.bytes, 0) || 1;
  const chunkTimeoutMs = opts.chunkTimeoutMs ?? 30_000;
  const maxRetries = opts.maxRetries ?? 3;
  let completed = 0;
  let lastEmit = 0;

  const report = (curFileBytes: number, force = false, line?: string) => {
    const now = Date.now();
    if (!force && now - lastEmit < 350) return;
    lastEmit = now;
    const got = Math.min(totalBytes, completed + curFileBytes);
    const percent = Math.min(99, Math.floor((got / totalBytes) * 100));
    opts.onProgress?.({
      id,
      percent,
      bytes: got,
      totalBytes,
      line: line ?? i18nT('正在下载 {p0}：{p1} MB / {p2} MB（{p3}%）', {
        p0: target.label,
        p1: Math.floor(got / 1048576),
        p2: Math.max(1, Math.ceil(totalBytes / 1048576)),
        p3: percent,
      }),
    });
  };

  try {
    mkdirSync(target.destDir, { recursive: true });
    report(0, true, opts.force ? i18nT('正在核对本机 {p0} 模型文件（SHA-256）…', { p0: target.label }) : undefined);
    // 1. 先核对：完好的文件跳过（普通下载看大小，重新下载算 SHA-256）
    const need: CdnModelFileSpec[] = [];
    for (const f of target.files) {
      if (opts.signal?.aborted) throw new Error(i18nT('下载已取消'));
      const st = await checkModelFile(join(target.destDir, f.file), f, !!opts.force);
      if (st === 'ok') completed += f.bytes;
      else need.push(f);
    }
    if (!need.length) {
      report(0, true, opts.force ? i18nT('{p0} 本机模型文件 SHA-256 校验通过，无需重新下载', { p0: target.label }) : undefined);
    } else {
      // 2. 磁盘空间：要下的总量减去已经续传到 .part 的部分（旧文件在新文件校验通过前不删，所以要整份的空间）
      let partBytes = 0;
      for (const f of need) {
        try { const sz = statSync(join(target.destDir, `${f.file}.part`)).size; if (sz <= f.bytes) partBytes += sz; } catch { /* 没有 .part */ }
      }
      ensureFreeSpace(target.destDir, need.reduce((s, f) => s + f.bytes, 0) - partBytes);
      report(0, true);
      // 3. 逐个下载、校验、原子替换
      for (const f of need) {
        const dest = join(target.destDir, f.file);
        await downloadOneFile(`${base}/${id}/${f.file}`, dest, f, {
          fetchImpl,
          signal: opts.signal,
          chunkTimeoutMs,
          maxRetries,
          onBytes: (n) => report(n),
        });
        completed += f.bytes;
        report(0, true);
      }
    }
    if (target.refsMain && (opts.force || !existsSync(target.refsMain.file))) {
      try {
        mkdirSync(dirname(target.refsMain.file), { recursive: true });
        writeFileSync(target.refsMain.file, target.refsMain.rev, 'utf8');
      } catch { /* 非必须 */ }
    }
    return { ok: true, destDir: target.destDir };
  } catch (e: any) {
    const code = isDiskFullError(e) ? 'disk_full' : opts.signal?.aborted ? 'cancelled' : 'failed';
    return { ok: false, error: userFacingError(e, i18nT('操作失败，请稍后重试')), code };
  }
}

/**
 * 备用通道（pyPluginInstaller）重下前用：把**确实坏了**的文件（大小不对 / SHA-256 不对）挪成 .corrupt-*，
 * 让安装器发现缺文件去补下；完好的文件不动。备用通道也失败时 restore() 原样挪回，成功后 discard() 删掉。
 * （安装器看到文件齐、大小对就当已装好，不挪开的话坏文件永远修不好；直接删又违背「下载失败不能丢旧文件」）
 */
export async function quarantineCorruptMeetingModelFiles(
  id: string,
  opts: { targetOverride?: CdnDownloadOptions['targetOverride'] } = {},
): Promise<{ moved: string[]; restore(): void; discard(): void }> {
  const insp = await inspectMeetingModelFiles(id, { targetOverride: opts.targetOverride, sha: true });
  const moved: Array<{ path: string; aside: string }> = [];
  for (const f of insp?.files ?? []) {
    if (f.status !== 'sha' && f.status !== 'size') continue;
    const aside = `${f.path}.corrupt-${process.pid}-${Date.now()}`;
    try { renameSync(f.path, aside); moved.push({ path: f.path, aside }); } catch { /* 挪不动就留着，安装器照旧判断 */ }
  }
  return {
    moved: moved.map(m => m.path),
    restore() {
      for (const m of moved) {
        try {
          if (existsSync(m.path)) unlinkSync(m.aside); // 安装器已经放了新文件：坏的那份不要了
          else renameSync(m.aside, m.path);
        } catch { /* ignore */ }
      }
    },
    discard() {
      for (const m of moved) { try { unlinkSync(m.aside); } catch { /* ignore */ } }
    },
  };
}

/** 核对本机已下载模型文件的字节数与 SHA-256；全部匹配返回 true，任一缺失或损坏返回 false。 */
export async function verifyMeetingModelIntegrity(
  id: string,
  opts: { targetOverride?: CdnDownloadOptions['targetOverride'] } = {},
): Promise<boolean> {
  const insp = await inspectMeetingModelFiles(id, { targetOverride: opts.targetOverride, sha: true });
  return !!insp && insp.files.every(f => f.status === 'ok');
}
