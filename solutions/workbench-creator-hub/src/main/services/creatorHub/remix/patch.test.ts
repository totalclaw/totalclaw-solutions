import { describe, expect, it } from 'vitest';
import { blankProject, defaultShot, type RemixProject } from './model';
import { applyPatch, parseOps, projectBrief } from './patch';
import { buildJianyingDraft, jianyingDraftCandidates, safeDraftName, timeMapper } from './jianying';
import type { ProbeInfo } from './plan';

const NOW = 1_700_000_000_000;
function proj(n: number): RemixProject {
  const p = blankProject('t', NOW);
  p.shots = Array.from({ length: n }, (_, i) => ({ ...defaultShot(`/Users/me/v${i}.mp4`, 'video', 0, 4), id: `s${i}`, text: `台词${i}` }));
  return p;
}

describe('自然语言修片', () => {
  it('形状不对 / 字段不在白名单的拒收', () => {
    const { ops, skipped } = parseOps({ ops: [
      { op: 'set', target: 'shot', index: 0, field: 'speed', value: 1.5 },
      { op: 'set', target: 'shot', index: 0, field: 'src', value: '/etc/passwd' },
      { op: 'delete', target: 'shot', index: 0 },
      { op: 'remove', target: 'title' },
      { op: 'set', target: 'secrets', field: 'x' },
    ] });
    expect(ops).toHaveLength(1);
    expect(skipped.map((s) => s.reason)).toEqual(['bad_field', 'bad_op', 'bad_target', 'bad_target']);
  });
  it('改字段 + 删除 + 移动：镜号按原工程，after 是收口后的值', () => {
    const p = proj(4);
    const { ops } = parseOps({ ops: [
      { op: 'set', target: 'shot', index: 3, field: 'speed', value: 10 },
      { op: 'remove', target: 'shot', index: 1 },
      { op: 'move', target: 'shot', index: 3, to: 0 },
      { op: 'set', target: 'title', field: 'text', value: '新标题' },
      { op: 'set', target: 'audio', field: 'bgmVolume', value: 0.1 },
      { op: 'set', target: 'shot', index: 9, field: 'speed', value: 2 },
    ] });
    const r = applyPatch(p, ops, NOW);
    expect(r.project.shots.map((s) => s.id)).toEqual(['s3', 's0', 's2']);
    expect(r.project.shots[0].speed).toBe(4);
    expect(r.project.title.text).toBe('新标题');
    expect(r.project.audio.bgm.volume).toBe(0.1);
    const speed = r.changes.find((c) => c.field === 'speed');
    expect(speed).toMatchObject({ before: 1, after: 4 });
    expect(r.skipped.map((s) => s.reason)).toContain('bad_index');
    // 原工程没被改
    expect(p.shots).toHaveLength(4);
  });
  it('改了等于没改的不算改动', () => {
    const p = proj(1);
    const r = applyPatch(p, parseOps({ ops: [{ op: 'set', target: 'shot', index: 0, field: 'speed', value: 1 }] }).ops, NOW);
    expect(r.changes).toEqual([]);
    expect(r.skipped[0].reason).toBe('no_change');
  });
  it('给模型的摘要不带本机路径', () => {
    const s = JSON.stringify(projectBrief(proj(2)));
    expect(s).not.toContain('/Users/me');
    expect(s).toContain('v1.mp4');
  });
});

describe('剪映草稿', () => {
  const probes: Record<string, ProbeInfo> = {
    '/Users/me/v0.mp4': { duration: 10, width: 1920, height: 1080, hasAudio: true, hasVideo: true },
    '/Users/me/v1.mp4': { duration: 10, width: 1080, height: 1920, hasAudio: true, hasVideo: true },
  };
  let n = 0;
  const uuid = () => `U${(n += 1)}`;
  it('时间换算：转场重叠的成片时间 → 首尾相接的草稿时间', () => {
    const p = proj(2);
    p.shots[0].transition = 'fade';
    p.shots[0].transitionSec = 1;
    const map = timeMapper(p);
    expect(map(1)).toBe(1);
    expect(map(4)).toBe(5);
  });
  it('多轨：视频 + 配音 + 字幕；微秒；裁切模式放大', () => {
    const p = proj(2);
    p.shots[0].fit = 'crop';
    p.shots[1].mute = true;
    p.subtitles.cues = [{ start: 0.5, end: 2, text: '你好' }];
    p.title = { ...p.title, enabled: true, text: '标题' };
    const { content, meta, total } = buildJianyingDraft({ project: p, probes, voice: [{ file: '/d/v1.wav', start: 1, dur: 1.5 }], draftName: 'x', draftDir: '/drafts/x', draftRoot: '/drafts', now: NOW, os: 'mac', uuid });
    expect(total).toBe(8);
    expect(content.duration).toBe(8_000_000);
    const tracks = content.tracks as any[];
    expect(tracks.map((t) => t.type)).toEqual(['video', 'audio', 'text']);
    const segs = tracks[0].segments;
    expect(segs[1].target_timerange).toEqual({ start: 4_000_000, duration: 4_000_000 });
    expect(segs[1].volume).toBe(0);
    expect(segs[0].clip.scale.x).toBeGreaterThan(1.5);
    const mats = content.materials as any;
    expect(mats.videos).toHaveLength(2);
    expect(mats.texts).toHaveLength(2);
    expect(JSON.parse(mats.texts[0].content).text).toBe('你好');
    expect(tracks[2].segments[0].clip.transform.y).toBeLessThan(0);
    expect(meta.draft_fold_path).toBe('/drafts/x');
    expect(meta.tm_duration).toBe(8_000_000);
  });
  it('草稿目录候选与文件夹名', () => {
    expect(jianyingDraftCandidates('darwin', '/Users/me', '')[0]).toBe('/Users/me/Movies/JianyingPro/User Data/Projects/com.lveditor.draft');
    expect(jianyingDraftCandidates('win32', 'C:\\Users\\me', 'C:\\Users\\me\\AppData\\Local')[0]).toContain('JianyingPro\\User Data');
    expect(jianyingDraftCandidates('linux', '/h', '')).toEqual([]);
    expect(safeDraftName('a/b:c?', '1')).toBe('a_b_c__1');
  });
});
