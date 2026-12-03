/**
 * 视频二创 · 导出：剪映草稿（M17）、图文轮播卡（M18）。
 */
import { randomUUID } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { t as i18nT } from '@totalclaw/i18n';
import type { ProcRegistry } from '../../charityContent/media';
import { CreatorHubError } from '../core';
import { buildJianyingDraft, jianyingDraftCandidates, safeDraftName } from './jianying';
import { mediaKindOf, timeline, type RemixProject } from './model';
import { drawCard } from './overlay';
import type { ProbeInfo } from './plan';
import { frameAt, type Tools } from './tools';

/** 本机剪映草稿目录（找不到返回 ''） */
export function detectJianyingDir(): string {
  const list = jianyingDraftCandidates(process.platform, homedir(), process.env.LOCALAPPDATA || '');
  return list.find((d) => existsSync(d)) || '';
}

function stamp(now: number): string {
  const d = new Date(now);
  const z = (n: number) => String(n).padStart(2, '0');
  return `${z(d.getMonth() + 1)}${z(d.getDate())}${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}`;
}

/** 写一份剪映草稿：配音逐句拷进草稿文件夹（缓存清掉也不影响草稿） */
export function writeJianyingDraft(p: RemixProject, probes: Record<string, ProbeInfo>, root: string, now: number): { dir: string; total: number } {
  if (!root || !existsSync(root)) throw new CreatorHubError('NO_DIR', i18nT('剪映草稿目录不存在'));
  const name = safeDraftName(p.name, stamp(now));
  const dir = join(root, name);
  mkdirSync(join(dir, 'materials'), { recursive: true });
  const voice: Array<{ file: string; start: number; dur: number }> = [];
  const segs = p.audio.voice.enabled ? p.audio.voice.segments.filter((s) => s.file && s.dur && existsSync(s.file)) : [];
  segs.forEach((s, i) => {
    const f = join(dir, 'materials', `voice-${String(i + 1).padStart(3, '0')}.wav`);
    copyFileSync(s.file as string, f);
    voice.push({ file: f, start: s.start, dur: s.dur as number });
  });
  const { content, meta, total } = buildJianyingDraft({
    project: p, probes, voice, draftName: name, draftDir: dir, draftRoot: root, now, os: process.platform === 'win32' ? 'windows' : 'mac', uuid: () => randomUUID().toUpperCase(),
  });
  try {
    writeFileSync(join(dir, 'draft_content.json'), JSON.stringify(content));
    // 部分版本读 draft_info.json
    writeFileSync(join(dir, 'draft_info.json'), JSON.stringify(content));
    writeFileSync(join(dir, 'draft_meta_info.json'), JSON.stringify(meta));
  } catch (e) {
    rmSync(dir, { recursive: true, force: true });
    throw e;
  }
  return { dir, total };
}

export interface CardSpec { title: string; body: string; image: string; frame?: { src: string; sec: number } }

/** 轮播卡：每张一张 PNG，存到下载目录 remix/cards-<时间>/ */
export async function renderCards(
  tools: Tools | null, cards: CardSpec[], aspect: '3:4' | '4:5', accent: string, badge: string, outRoot: string, now: number, registry?: ProcRegistry,
): Promise<{ dir: string; files: string[] }> {
  if (!cards.length) throw new CreatorHubError('NO_CARDS', i18nT('还没有卡片'));
  const w = 1080;
  const h = aspect === '3:4' ? 1440 : 1350;
  const dir = join(outRoot, `cards-${stamp(now)}`);
  mkdirSync(dir, { recursive: true });
  const files: string[] = [];
  for (const [i, c] of cards.entries()) {
    let image = c.image && existsSync(c.image) && mediaKindOf(c.image) === 'image' ? c.image : '';
    if (!image && c.frame && tools && existsSync(c.frame.src)) {
      const f = join(dir, `.frame-${i}.jpg`);
      if (await frameAt(tools, c.frame.src, c.frame.sec, f, 1440, registry)) image = f;
    }
    const out = join(dir, `${String(i + 1).padStart(2, '0')}.png`);
    await drawCard({ image, card: { title: c.title, body: c.body }, w, h, index: i, total: cards.length, accent, badge, out });
    if (image.includes(`${dir}`) && image.includes('.frame-')) rmSync(image, { force: true });
    files.push(out);
  }
  return { dir, files };
}

/** 工程 → 默认卡片底图：每镜中间一帧 / 图片本身 */
export function cardFramesOf(p: RemixProject, count: number): Array<{ image: string; frame?: { src: string; sec: number } }> {
  const { entries } = timeline(p);
  if (!entries.length) return Array.from({ length: count }, () => ({ image: '' }));
  return Array.from({ length: count }, (_, i) => {
    const e = entries[Math.min(entries.length - 1, Math.floor((i * entries.length) / count))];
    const s = e.shot;
    const file = s.visual || s.src;
    const kind = s.visual ? s.visualKind : s.kind;
    if (kind === 'image') return { image: file };
    return { image: '', frame: { src: file, sec: (s.visual ? s.visualIn || 0 : s.in) + (s.out - s.in) / 2 } };
  });
}
