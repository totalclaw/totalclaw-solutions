/**
 * 声纹采集闸门（enrollConflict）：新录的声纹和别人已有的几乎一样就拒收（多半录成了别人）。
 * 纯函数，不需要 ffmpeg / 模型。
 */
import { describe, expect, it } from 'vitest';
import { MM_ENROLL_CONFLICT_SIM } from '../../../../shared/meetingMgmt/types';
import { enrollConflict } from './voiceprint';

const norm = (v: number[]) => { const n = Math.hypot(...v); return v.map((x) => x / n); };

describe('enrollConflict', () => {
  it('门槛 0.85：同一段声音（1.0）、很像（0.9）拒；同一间屋子不同人常见的 0.53 放行', () => {
    expect(MM_ENROLL_CONFLICT_SIM).toBe(0.85);
    const a = norm([1, 0, 0]);
    expect(enrollConflict({ vector: a }, [{ personId: 'x', vector: a }])).toEqual({ personId: 'x', score: 1 });
    const close = norm([0.9, Math.sqrt(1 - 0.81), 0]);
    expect(enrollConflict({ vector: a }, [{ personId: 'x', vector: close }])?.personId).toBe('x');
    const far = norm([0.53, Math.sqrt(1 - 0.53 * 0.53), 0]);
    expect(enrollConflict({ vector: a }, [{ personId: 'x', vector: far }])).toBeNull();
  });

  it('几个人都像时报最像的那个；两种模型都有用 ERes2NetV2（vector2），维度对不上的跳过', () => {
    const a = norm([1, 0, 0]);
    const r = enrollConflict({ vector: a }, [
      { personId: 'p1', vector: norm([0.86, 0.51, 0]) },
      { personId: 'p2', vector: norm([0.99, 0.14, 0]) },
    ]);
    expect(r?.personId).toBe('p2');
    // vector2 不像、vector 像：以 vector2 为准（不冲突）
    expect(enrollConflict({ vector: a, vector2: norm([1, 0]) }, [{ personId: 'p', vector: a, vector2: norm([0, 1]) }])).toBeNull();
    // 对方只有旧模型 vector：退回 vector 比
    expect(enrollConflict({ vector: a, vector2: norm([1, 0]) }, [{ personId: 'p', vector: a }])?.personId).toBe('p');
    // 维度不同（不同模型 / 坏数据）不比
    expect(enrollConflict({ vector: a }, [{ personId: 'p', vector: [1, 0] }])).toBeNull();
    expect(enrollConflict({ vector: [] }, [{ personId: 'p', vector: [] }])).toBeNull();
    expect(enrollConflict({ vector: [NaN, 0, 0] }, [{ personId: 'p', vector: a }])).toBeNull();
  });
});
