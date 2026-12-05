/**
 * 工作台搜索框：本地关键词拿不准时，让模型从功能清单里选一个操作页面。
 * 只发这一句需求与功能清单（不带任何文件内容）；模型只能从清单里选，选不出返回 null，由界面兜底去知识库提问。
 */
module.exports = (env) => {
  const { h, llmJson, hasModel } = env;

  h('search.route', async (p) => {
    const q = String(p?.q || '').trim().slice(0, 300);
    const options = (Array.isArray(p?.options) ? p.options : []).filter((o) => o && typeof o.key === 'string').slice(0, 120);
    if (!q || !options.length || !hasModel()) return null;
    const prompt = `你是制药企业 GxP AI 智能体平台的导航助手。用户在工作台搜索框里写了一句需求，请从下面的功能清单里选出最适合去办这件事的一个操作页面。
- 要写 / 起草某种文件，优先选对应的「文档智能体 › 起草：…」；
- 是在问公司文件里怎么规定、某个数值是多少，选 kb.ask；
- 清单里没有合适的，key 填 null。不要编造清单以外的 key。

功能清单（key｜名称｜说明）：
${options.map((o) => `${o.key}｜${String(o.label || '').slice(0, 60)}｜${String(o.desc || '').slice(0, 60)}`).join('\n')}

用户需求：${q}

只输出 JSON：{"key": "清单里的 key 或 null", "reason": "一句话理由"}`;
    const r = await llmJson(prompt, 30000);
    const key = r?.data?.key;
    if (!key || !options.some((o) => o.key === key)) return null;
    return { key, reason: String(r.data.reason || '').slice(0, 120), model: r.model };
  });
};
