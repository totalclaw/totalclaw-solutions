/**
 * 渲染层传来的页面快照：只留字符串字段并限长（与 ipc 层 sanitizePage 同一规则；
 * 本区自己带一份，避免功能区反向 import ipc 入口造成循环依赖）。
 */
import type { PageCapture } from '../../../../shared/creatorHub/types';

const TEXT_LIMIT = 60_000;

export function sanitizePage(raw: unknown): PageCapture {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const links = Array.isArray(p.links) ? p.links : [];
  return {
    url: String(p.url || '').slice(0, 2000),
    title: String(p.title || '').slice(0, 300),
    text: String(p.text || '').slice(0, TEXT_LIMIT),
    links: links
      .filter((l): l is [unknown, unknown] => Array.isArray(l) && l.length >= 2)
      .slice(0, 200)
      .map(([t, h]) => [String(t || '').slice(0, 200), String(h || '').slice(0, 2000)] as [string, string]),
    media: (Array.isArray(p.media) ? p.media : []).slice(0, 10).map((u) => String(u || '').slice(0, 4000)),
  };
}
