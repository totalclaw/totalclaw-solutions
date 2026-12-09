/**
 * 设计构想「AI 润色」：用 qiye-app 主模型把用户的一句话构想写成适合生图的戒指设计描述。
 * 不碰宿主模块（host: 只在 index.cjs 里 require）：complete 由入口注入，便于单测。
 */
const MAX_IDEA = 1500;

const SYSTEM = [
  '你是戒指设计文案助手。把用户写的「设计构想」润色成一段给 AI 生图用的中文戒指设计描述。',
  '要求：',
  '1. 保留用户原意和所有具体元素（数量、材质、宝石、颜色、图案、寓意），不改动、不删减。',
  '2. 补充看得见的设计细节：整体造型、戒臂与戒头结构、镶嵌方式、宝石排布、金属光泽与表面质感。',
  '3. 与「已选参数」保持一致，不写相互矛盾的材质、宝石或风格；参数「未指定」的部分可以合理补充。',
  '4. 不写价格、品牌、营销口号、拍摄背景和画面构图。',
  '5. 一段话，80–200 字；不要标题、分点、引号或解释，只输出润色后的正文。',
].join('\n');

/** 宿主里取不到的思考 / 引号 / 前缀清掉，压成一段，最多 1500 字 */
function cleanPolished(raw) {
  let text = String(raw || '')
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/^[\s\S]*<\/think>/i, '')
    .trim();
  text = text.replace(/^(?:润色后(?:的)?(?:设计构想|描述|正文)?|设计构想|设计描述)\s*[:：]\s*/u, '');
  text = text.replace(/^["“「『]+|["”」』]+$/gu, '').replace(/\s*\n+\s*/g, '').trim();
  return text.slice(0, MAX_IDEA);
}

/**
 * @param {object} o
 * @param {(req:object) => Promise<string>} o.complete  宿主主模型（messages → 文本）
 * @returns {(input:{idea:string, params?:Array<[string,string]>}) => Promise<{idea:string}>}
 */
function createPolisher({ complete }) {
  return async function polish(input) {
    const idea = String((input && input.idea) || '').trim().slice(0, MAX_IDEA);
    if (!idea) throw new Error('先写几个字的设计构想，再让 AI 润色。');
    if (typeof complete !== 'function') throw new Error('当前 qiye-app 版本不支持调用主模型，请升级后再试。');
    const params = Array.isArray(input.params)
      ? input.params.filter((r) => Array.isArray(r) && r.length === 2).slice(0, 12).map(([k, v]) => `${String(k).slice(0, 20)}：${String(v).slice(0, 200)}`)
      : [];
    const user = `已选参数：\n${params.length ? params.join('\n') : '未指定'}\n\n用户的设计构想：\n${idea}`;
    let raw;
    try {
      raw = await complete({ messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: user }], maxTokens: 1200, temperature: 0.7, thinking: false, timeoutMs: 90_000 });
    } catch (e) {
      throw new Error(`主模型没有返回润色结果：${String((e && e.message) || e).slice(0, 160)}`);
    }
    const text = cleanPolished(raw);
    if (text.length < 4) throw new Error('主模型返回的内容为空，请重试。');
    return { idea: text };
  };
}

module.exports = { createPolisher, cleanPolished, SYSTEM };
