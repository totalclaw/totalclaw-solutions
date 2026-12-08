/**
 * 「任务理解与支持」建议的 Markdown → 结构化块（2.1.0）。
 *
 * 只认 AI 建议里会出现的几种写法：**粗体标签** 行、编号列表、- 列表、- [ ] 清单、普通段落；
 * 不生成 HTML（界面按块用模板渲染，文字一律当纯文本），建议里混进 <script> 之类也只会原样显示。
 * 电脑端和手机页各自实现一份（手机页在 mobile/appScript 里），规则一致。
 */
export type SupportBlock =
  | { kind: 'label'; text: string }
  | { kind: 'p'; text: string }
  | { kind: 'ol'; items: string[] }
  | { kind: 'ul'; items: string[] }
  | { kind: 'check'; items: string[] };

/** 行内的 **加粗** 去掉星号（只做纯文本显示） */
const plain = (s: string): string => s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/__(.+?)__/g, '$1').trim();

export function parseSupportMd(md: string | null | undefined): SupportBlock[] {
  const out: SupportBlock[] = [];
  const push = (kind: 'ol' | 'ul' | 'check', text: string): void => {
    const last = out[out.length - 1];
    if (last && last.kind === kind) last.items.push(text);
    else out.push({ kind, items: [text] } as SupportBlock);
  };
  for (const raw of String(md ?? '').replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    // 「**任务理解**：一句话」这种标签后面直接跟内容的：拆成标签 + 段落
    const lab = /^(?:#{1,6}\s*)?\*\*([^*]{1,30})\*\*\s*[:：]?\s*(.*)$/.exec(line) || /^#{1,6}\s+(.{1,30})$/.exec(line);
    if (lab) {
      out.push({ kind: 'label', text: plain(lab[1]!).replace(/[:：]$/, '') });
      if (lab[2]?.trim()) out.push({ kind: 'p', text: plain(lab[2]) });
      continue;
    }
    const check = /^[-*+]\s*\[[ xX]?\]\s*(.+)$/.exec(line);
    if (check) { push('check', plain(check[1]!)); continue; }
    const ol = /^\d{1,2}[.)、]\s*(.+)$/.exec(line);
    if (ol) { push('ol', plain(ol[1]!)); continue; }
    const ul = /^[-*+•]\s+(.+)$/.exec(line);
    if (ul) { push('ul', plain(ul[1]!)); continue; }
    out.push({ kind: 'p', text: plain(line) });
  }
  return out;
}
