/**
 * 会议智能管理 · AI「任务理解与支持」建议（2.1.0 需求 1）。
 *
 * 拆完任务、下发之前给每项任务生成一段建议（任务理解 / 怎么做 / 注意事项 / 交付前自查），随任务下发给接收人。
 * 一批最多 12 项一次调用；某一批没出来就跳过这一批（返回里没有那几项，界面提示「有几项没生成出来」），不整体失败。
 * 叙述里材料没有的数字整句删掉（guardNumbers），防止模型编日期、数量。
 */
import { guardNumbers, numberTokens, parseLlmJson, truncate } from './util';
import { supportPrompt } from './prompts';
import type { MmLlm } from './types';

export interface SupportTaskInput {
  /** 回填用的键（方案条目 id / 'draft'） */
  key: string;
  title: string;
  standard?: string;
  due?: string;
  deptName?: string;
}

const BATCH = 12;
/** 单项建议的最长字数（和 rules.MM_SUPPORT_MAX_CHARS 一致） */
const MAX_CHARS = 6000;

export async function generateSupport(i: { items: SupportTaskInput[]; context?: string; llm: MmLlm; timeoutMs?: number }): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  const context = String(i.context ?? '').slice(0, 4000);
  for (let start = 0; start < i.items.length; start += BATCH) {
    const batch = i.items.slice(start, start + BATCH);
    const lines = batch.map((x, k) => `${k + 1}. | ${x.deptName || '-'} | ${truncate(x.title.replace(/\s+/g, ' '), 200)} | ${truncate((x.standard || '-').replace(/\s+/g, ' '), 300)} | ${x.due || '-'}`);
    let raw: string | null = null;
    try {
      raw = await i.llm(supportPrompt({ tasks: lines.join('\n'), context }), { json: true, timeoutMs: i.timeoutMs ?? 180_000 });
    } catch {
      continue;
    }
    const j = parseLlmJson<any>(raw);
    if (!j || !Array.isArray(j.items)) continue;
    for (const it of j.items) {
      const no = Number(it?.no);
      if (!Number.isInteger(no) || no < 1 || no > batch.length) continue;
      const task = batch[no - 1]!;
      const text = typeof it?.support === 'string' ? it.support.trim() : '';
      if (!text) continue;
      // 材料里有的数字（截止日期、交付标准、会议里的数字）才能出现在建议里
      const allowed = new Set([...numberTokens(`${task.title} ${task.standard || ''} ${task.due || ''}`), ...numberTokens(context)]);
      const guarded = guardNumbers(text, allowed).text;
      if (guarded) out[task.key] = guarded.slice(0, MAX_CHARS);
    }
  }
  return out;
}
