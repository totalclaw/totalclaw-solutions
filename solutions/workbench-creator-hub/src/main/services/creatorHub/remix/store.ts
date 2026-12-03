/**
 * 视频二创 · 本机存储：
 *   - 索引 creator-hub/remix.json（工程概要、配方、品牌套件、本人音色登记、渲染记录、设置）—— 小文件走 core.io；
 *   - 工程正文 creator-hub/remix/projects/<id>.json（原子写）；
 *   - 大文件（中间片、试看、配音缓存、帧、品牌图、人声样本）都在 creator-hub/remix/ 下；成片在下载目录 remix/。
 *   - 第三方语音服务的密钥只存本机加密（safeStorage），界面只拿到「已配置」。
 */
import { existsSync, mkdirSync, readdirSync, rmSync, statSync, unlinkSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { readJsonSafe, writeJsonAtomic } from '../../../utils/atomicJson';
import type { HubIo } from '../core';
import type { EncoderName, EncoderProbe } from './encoders';
import { normalizeBrandKit, normalizeProject, normalizeRecipe, summarize, type BrandKit, type ProjectSummary, type Recipe, type RemixProject } from './model';

export type CloneProvider = 'elevenlabs' | 'minimax';

export interface VoiceProfile {
  id: string;
  name: string;
  /** 人声样本（已转成 WAV 存在工作台数据目录） */
  sample: string;
  durationSec: number;
  /** 登记时勾选的「这是我本人的声音」声明 */
  declaredSelf: true;
  declaredAt: number;
  declaration: string;
  provider?: CloneProvider;
  providerVoiceId?: string;
  registeredAt?: number;
  error?: string;
}

export type RenderKind = 'full' | 'preview' | 'jianying' | 'cards';
export type RenderState = 'queued' | 'running' | 'done' | 'failed' | 'cancelled';
export interface RenderRecord {
  id: string;
  projectId: string;
  projectName: string;
  kind: RenderKind;
  state: RenderState;
  progress: number;
  stage?: string;
  output?: string;
  error?: string;
  encoder?: string;
  at: number;
  startedAt?: number;
  finishedAt?: number;
  sec?: number;
}

export interface RemixSettings {
  encoder: 'auto' | EncoderName;
  probe?: EncoderProbe;
  jianyingDir?: string;
  brollDir?: string;
}

export interface RemixIndex {
  v: 1;
  projects: ProjectSummary[];
  recipes: Recipe[];
  brandKits: BrandKit[];
  voices: VoiceProfile[];
  renders: RenderRecord[];
  settings: RemixSettings;
}

export const INDEX_FILE = 'creator-hub/remix.json';
const MAX_RENDERS = 100;

export interface Sealer {
  seal(plain: string): string;
  open(sealed: string): string;
}

export class RemixStore {
  constructor(private io: HubIo, private dataPath: (rel: string) => string, private outputRoot: () => string, private sealer?: Sealer) {}

  // ── 目录 ──
  root(): string { return this.dataPath('creator-hub/remix'); }
  dir(...parts: string[]): string {
    const d = join(this.root(), ...parts);
    mkdirSync(d, { recursive: true });
    return d;
  }
  outputDir(): string {
    const d = join(this.outputRoot(), 'remix');
    mkdirSync(d, { recursive: true });
    return d;
  }
  /** 文件在不在本区自己的目录（数据目录 / 成片目录）里：删除、清理只动这些 */
  owns(file: string): boolean {
    const f = resolve(file);
    return [this.root(), join(this.outputRoot(), 'remix')].map((r) => resolve(r)).some((r) => f.startsWith(r + sep));
  }

  // ── 索引 ──
  index(): RemixIndex {
    const raw = this.io.read<any>(INDEX_FILE, null);
    const now = Date.now();
    return {
      v: 1,
      projects: Array.isArray(raw?.projects) ? raw.projects.filter((x: any) => x && typeof x.id === 'string') : [],
      recipes: (Array.isArray(raw?.recipes) ? raw.recipes : []).map((r: unknown) => normalizeRecipe(r, now)).filter((x: Recipe | null): x is Recipe => !!x),
      brandKits: (Array.isArray(raw?.brandKits) ? raw.brandKits : []).map(normalizeBrandKit).filter((x: BrandKit | null): x is BrandKit => !!x),
      voices: Array.isArray(raw?.voices) ? raw.voices.filter((v: any) => v && v.declaredSelf === true && typeof v.sample === 'string') : [],
      renders: Array.isArray(raw?.renders) ? raw.renders.slice(-MAX_RENDERS) : [],
      settings: { encoder: 'auto', ...(raw?.settings && typeof raw.settings === 'object' ? raw.settings : {}) },
    };
  }
  private writeIndex(ix: RemixIndex): void {
    this.io.write(INDEX_FILE, { ...ix, renders: ix.renders.slice(-MAX_RENDERS) });
  }
  update(fn: (ix: RemixIndex) => void): RemixIndex {
    const ix = this.index();
    fn(ix);
    this.writeIndex(ix);
    return ix;
  }

  // ── 工程 ──
  private projectFile(id: string): string {
    if (!/^[A-Za-z0-9_-]{1,40}$/.test(id)) throw new Error('bad id');
    return join(this.dir('projects'), `${id}.json`);
  }
  get(id: string): RemixProject | null {
    let f: string;
    try { f = this.projectFile(String(id || '')); } catch { return null; }
    const raw = readJsonSafe<any>(f, null);
    return raw ? normalizeProject(raw, Date.now()) : null;
  }
  save(p: RemixProject): RemixProject {
    const clean = normalizeProject(p, Date.now());
    writeJsonAtomic(this.projectFile(clean.id), clean);
    this.update((ix) => {
      const s = summarize(clean);
      const i = ix.projects.findIndex((x) => x.id === clean.id);
      if (i >= 0) ix.projects[i] = s;
      else ix.projects.push(s);
    });
    return clean;
  }
  /** 删除工程；cleanOutputs 时把它渲染出的成片 / 试看一起删（只删本区目录里的文件） */
  remove(id: string, cleanOutputs: boolean): { removedFiles: number } {
    const p = this.get(id);
    let removed = 0;
    if (p && cleanOutputs) {
      for (const o of p.outputs) {
        if (o.path && this.owns(o.path) && existsSync(o.path)) {
          try { unlinkSync(o.path); removed += 1; } catch { /* 被占用就留着 */ }
        }
      }
    }
    try { unlinkSync(this.projectFile(id)); } catch { /* 已经没了 */ }
    try { rmSync(join(this.root(), 'work', id), { recursive: true, force: true }); } catch { /* 缓存可能不存在 */ }
    this.update((ix) => {
      ix.projects = ix.projects.filter((x) => x.id !== id);
      ix.renders = ix.renders.filter((r) => r.projectId !== id || r.state === 'running' || r.state === 'queued');
    });
    return { removedFiles: removed };
  }

  // ── 渲染记录 ──
  putRender(r: RenderRecord): void {
    this.update((ix) => {
      const i = ix.renders.findIndex((x) => x.id === r.id);
      if (i >= 0) ix.renders[i] = r;
      else ix.renders.push(r);
    });
  }

  // ── 缓存 ──
  cacheDirs(): string[] {
    return ['work', 'previews', 'tts-cache', 'frames'].map((d) => join(this.root(), d));
  }
  /** 清缓存：中间片 / 试看 / 配音缓存 / 抽帧；正在渲染的工程的工作目录不动 */
  clearCache(busyProjects: Set<string>): number {
    let freed = 0;
    for (const d of this.cacheDirs()) {
      if (!existsSync(d)) continue;
      for (const name of readdirSync(d)) {
        if (d.endsWith(`${sep}work`) && busyProjects.has(name)) continue;
        const p = join(d, name);
        try {
          freed += sizeOf(p);
          rmSync(p, { recursive: true, force: true });
        } catch { /* 删不掉跳过 */ }
      }
    }
    // 试看记录指向的文件已删：工程里的 preview 输出一并去掉（在调用方刷新工程时会自然过滤）
    return freed;
  }

  // ── 密钥（第三方语音服务） ──
  private secretsFile(): string { return join(this.root(), 'secrets.json'); }
  setSecret(name: string, value: string): void {
    if (!this.sealer) throw new Error('NO_SEAL');
    const f = this.secretsFile();
    const cur = readJsonSafe<Record<string, string>>(f, {});
    if (value) cur[name] = this.sealer.seal(value);
    else delete cur[name];
    writeJsonAtomic(f, cur);
  }
  getSecret(name: string): string {
    if (!this.sealer) return '';
    const cur = readJsonSafe<Record<string, string>>(this.secretsFile(), {});
    try { return cur[name] ? this.sealer.open(cur[name]) : ''; } catch { return ''; }
  }
  hasSecret(name: string): boolean {
    return !!readJsonSafe<Record<string, string>>(this.secretsFile(), {})[name];
  }
  canSeal(): boolean { return !!this.sealer; }
}

function sizeOf(p: string): number {
  try {
    const st = statSync(p);
    if (!st.isDirectory()) return st.size;
    return readdirSync(p).reduce((n, c) => n + sizeOf(join(p, c)), 0);
  } catch {
    return 0;
  }
}
