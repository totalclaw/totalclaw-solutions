import { describe, expect, it } from 'vitest';
import { UNVERIFIED_MARK as MAIN_MARK, splitReasoning } from '../../../../main/services/creatorHub/assistant/verify';
import { UNVERIFIED_MARK, plainText, renderMarkdown, splitThink } from './markdown';

describe('助手回复渲染', () => {
  it('与主进程用同一个未核实标记', () => {
    expect(UNVERIFIED_MARK).toBe(MAIN_MARK);
  });

  it('先转义再排版：模型回的 HTML / 脚本一律当文字', () => {
    const html = renderMarkdown('<img src=x onerror=alert(1)> **粗** `a<b>` <script>alert(1)</script>', '未核实');
    expect(html).not.toMatch(/<img|<script/);
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(html).toContain('<strong>粗</strong>');
    expect(html).toContain('<code>a&lt;b&gt;</code>');
  });

  it('标题、列表、代码块、证据编号、未核实标记', () => {
    const html = renderMarkdown(`## 结论\n- 抖音 345 [E3]\n- 播放 99999${UNVERIFIED_MARK}\n1. 第一步\n2. 第二步\n\`\`\`\n<x>\n\`\`\``, '未核实');
    expect(html).toBe('<h4>结论</h4><ul><li>抖音 345 <span class="cite">E3</span></li><li>播放 99999<mark class="unv">未核实</mark></li></ul><ol><li>第一步</li><li>第二步</li></ol><pre><code>&lt;x&gt;</code></pre>');
  });

  it('不生成链接', () => {
    expect(renderMarkdown('[点我](javascript:alert(1)) https://evil.example', 'x')).not.toContain('<a');
  });

  it('复制纯文本时把标记换成文字', () => {
    expect(plainText(`播放 99999${UNVERIFIED_MARK}`, 'unverified')).toBe('播放 99999 (unverified)');
  });

  it('流式拆推理与主进程规则一致', () => {
    for (const s of ['<think>a</think>b', '<think>半截', '<reasoning>r</reasoning>\n\n答', '答案', '  <thinking>x</thinking>y']) {
      expect(splitThink(s)).toEqual(splitReasoning(s));
    }
  });
});
