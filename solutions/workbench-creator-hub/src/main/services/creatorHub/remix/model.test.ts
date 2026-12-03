import { describe, expect, it } from 'vitest';
import {
  absPath, applyRecipe, blankProject, brandLayers, clampIntoSafe, cueVoiceLines, defaultShot, insideSafe, normalizeBrandKit, normalizeProject,
  normalizeRecipe, projectDuration, recipeFromProject, safeAreaFor, searchProjects, shotVoiceLines, sliceProject, summarize, timeline, type RemixProject,
} from './model';

const NOW = 1_700_000_000_000;

function proj(shots: Array<Partial<ReturnType<typeof defaultShot>>>): RemixProject {
  const p = blankProject('t', NOW);
  p.shots = shots.map((s, i) => ({ ...defaultShot(`/v/${i}.mp4`, 'video', 0, 4), ...s }));
  return p;
}

describe('安全区', () => {
  it('竖屏用平台表，横屏用播放器边距，其余画幅缩小遮挡', () => {
    const d = safeAreaFor('douyin', '9:16');
    expect(d.bottom).toBeGreaterThan(0.15);
    expect(d.right).toBeGreaterThan(d.left);
    const land = safeAreaFor('douyin', '16:9');
    expect(land.right).toBe(land.left);
    const card = safeAreaFor('douyin', '3:4');
    expect(card.bottom).toBeLessThan(d.bottom);
    expect(card.top).toBeLessThan(d.top);
  });
  it('把框推进安全区', () => {
    const s = safeAreaFor('tiktok', '9:16');
    const r = clampIntoSafe(s, 0.95, 0.97, 0.2, 0.05);
    expect(insideSafe(s, r.x + 0.1, r.y + 0.025)).toBe(true);
    expect(insideSafe(s, r.x - 0.1, r.y - 0.025)).toBe(true);
    // 比安全区还宽：贴中心
    const wide = clampIntoSafe(s, 0.1, 0.5, 0.99, 0.1);
    expect(wide.x).toBeCloseTo((s.left + 1 - s.right) / 2, 3);
  });
});

describe('收口', () => {
  it('只收绝对路径', () => {
    expect(absPath('/a/b.mp4')).toBe('/a/b.mp4');
    expect(absPath('C:\\v\\a.mp4')).toBe('C:\\v\\a.mp4');
    expect(absPath('a/b.mp4')).toBe('');
    expect(absPath('../x')).toBe('');
    expect(absPath('/a\nb')).toBe('');
    expect(absPath(42)).toBe('');
  });
  it('数值夹到范围、颜色只认 #RRGGBB、坏分镜丢掉', () => {
    const p = normalizeProject({
      aspect: '21:9', platform: 'nope', title: { color: 'red', scale: 99 },
      shots: [{ src: 'relative.mp4' }, { src: '/ok.mp4', speed: 100, zoom: 0, in: 5, out: 4, color: 'neon', transition: 'spin' }],
      subtitles: { cues: [{ start: 2, end: 1, text: 'x' }, { start: 0, end: 1, text: '' }, { start: 1, end: 2, text: '好' }] },
    }, NOW);
    expect(p.aspect).toBe('9:16');
    expect(p.platform).toBe('douyin');
    expect(p.title.color).toBe('#FFFFFF');
    expect(p.title.scale).toBe(3);
    expect(p.shots).toHaveLength(1);
    expect(p.shots[0].speed).toBe(4);
    expect(p.shots[0].zoom).toBe(1);
    expect(p.shots[0].out).toBeCloseTo(5.1, 3);
    expect(p.shots[0].color).toBe('none');
    expect(p.shots[0].transition).toBe('none');
    expect(p.subtitles.cues).toEqual([{ start: 1, end: 2, text: '好' }]);
  });
  it('B-Roll 画面按扩展名认图片', () => {
    const p = normalizeProject({ shots: [{ src: '/a.mp4', visual: '/b/x.PNG' }] }, NOW);
    expect(p.shots[0].visualKind).toBe('image');
  });
});

describe('时间轴', () => {
  it('转场让相邻两镜重叠，总长扣掉转场', () => {
    const p = proj([{ transition: 'fade', transitionSec: 1 }, { transition: 'none' }, {}]);
    const t = timeline(p);
    expect(t.entries.map((e) => e.start)).toEqual([0, 3, 7]);
    expect(t.total).toBe(11);
  });
  it('转场不超过较短一镜的 40%', () => {
    const p = proj([{ out: 1, transition: 'fade', transitionSec: 2 }, {}]);
    expect(timeline(p).entries[0].xfade).toBeCloseTo(0.4, 3);
  });
  it('倍速改变镜长、停用的镜不计', () => {
    const p = proj([{ speed: 2 }, { enabled: false }, {}]);
    expect(projectDuration(p)).toBe(6);
  });
});

describe('5 秒试看切片', () => {
  it('窗口跨两镜：入出点按窗口裁好、字幕与配音平移', () => {
    const p = proj([{}, { in: 10, out: 14 }]);
    p.subtitles.cues = [{ start: 3.5, end: 4.5, text: 'a' }, { start: 9, end: 10, text: 'late' }];
    p.audio.voice.segments = [{ id: 'v1', start: 3, text: 'x', dur: 1 }, { id: 'v2', start: 2, text: 'y', dur: 0.5 }];
    p.title = { ...p.title, enabled: true, text: 'T', durationSec: 4 };
    const s = sliceProject(p, 2, 5);
    expect(s.shots).toHaveLength(2);
    expect(s.shots[0].in).toBe(2);
    expect(s.shots[0].out).toBe(4);
    expect(s.shots[1].in).toBe(10);
    expect(s.shots[1].out).toBe(13);
    expect(projectDuration(s)).toBe(5);
    expect(s.subtitles.cues).toEqual([{ start: 1.5, end: 2.5, text: 'a' }]);
    expect(s.audio.voice.segments.map((x) => x.id)).toEqual(['v1', 'v2']);
    expect(s.audio.voice.segments[0].start).toBe(1);
    expect(s.title.durationSec).toBe(2);
    expect(s.audio.bgm.offset).toBe(2);
  });
  it('倍速镜按源秒数换算入出点', () => {
    const p = proj([{ speed: 2, in: 0, out: 8 }]);
    const s = sliceProject(p, 1, 2);
    expect(s.shots[0].in).toBe(2);
    expect(s.shots[0].out).toBe(6);
  });
});

describe('配音行', () => {
  it('分镜台词按镜开头排', () => {
    const p = proj([{ text: '第一句' }, { text: '' }, { text: '第三句' }]);
    const lines = shotVoiceLines(p);
    expect(lines.map((l) => l.start)).toEqual([0.15, 8.15]);
    expect(lines[0].slot).toBeCloseTo(3.75, 3);
  });
  it('字幕译文行（text2）', () => {
    const lines = cueVoiceLines([{ start: 1, end: 3, text: '你好', text2: 'hello' }, { start: 4, end: 5, text: '没译' }], 'text2');
    expect(lines).toEqual([{ id: 'cu-0', start: 1, text: 'hello', slot: 2 }]);
  });
});

describe('配方与品牌套件', () => {
  it('配方往返：不带素材，套回工程只改样式', () => {
    const p = proj([{ fit: 'crop', color: 'warm', transition: 'fade' }]);
    p.title = { ...p.title, enabled: true, style: 'card', bg: '#112233' };
    const r = recipeFromProject(p, '我的配方', NOW);
    expect(JSON.stringify(r)).not.toContain('/v/0.mp4');
    const back = normalizeRecipe(JSON.parse(JSON.stringify(r)), NOW);
    expect(back?.title.style).toBe('card');
    expect(back?.shotDefaults.color).toBe('warm');
    const other = proj([{}, {}]);
    other.title.text = '保留我的标题';
    const applied = applyRecipe(other, back!);
    expect(applied.shots.every((s) => s.color === 'warm' && s.fit === 'crop')).toBe(true);
    expect(applied.title.text).toBe('保留我的标题');
    expect(applied.shots[0].src).toBe('/v/0.mp4');
  });
  it('坏配方返回 null', () => {
    expect(normalizeRecipe(null, NOW)).toBeNull();
  });
  it('品牌套件 → 角标落在安全区里的角上', () => {
    const kit = normalizeBrandKit({ badgeText: '@山野日记', corner: 'tr', guideText: '关注我' })!;
    const safe = safeAreaFor('douyin', '9:16');
    const layers = brandLayers(kit, safe);
    expect(layers.map((l) => l.kind)).toEqual(['badge', 'guide']);
    expect(insideSafe(safe, layers[0].x, layers[0].y)).toBe(true);
    expect(layers[0].x).toBeGreaterThan(0.5);
    expect(normalizeBrandKit({})).toBeNull();
  });
});

describe('列表', () => {
  it('概要与搜索', () => {
    const a = { ...summarize(proj([{}])), name: '旅行 vlog', updatedAt: 2 };
    const b = { ...summarize(proj([{}])), name: '美食', updatedAt: 3 };
    expect(searchProjects([a, b], '').map((x) => x.name)).toEqual(['美食', '旅行 vlog']);
    expect(searchProjects([a, b], 'VLOG').map((x) => x.name)).toEqual(['旅行 vlog']);
    expect(a.cover).toBe('/v/0.mp4');
  });
});
