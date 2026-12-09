/**
 * 设计构想「AI 润色」：用 qiye-app 主模型把用户的一句话构想写成适合生图的戒指设计描述。
 * 不碰宿主模块（host: 只在 index.cjs 里 require）：complete 由入口注入，便于单测。
 */
const MAX_IDEA = 1500;

const SYSTEM = [
  '你是戒指设计文案助手。根据「已选参数」和用户写的「设计构想」，写一段给 AI 生图用的中文戒指设计描述。',
  '要求：',
  '1. 「已选参数」是硬性要求，优先级最高：类型、材质、风格、工艺、版型、镶嵌、排石、切工都要体现，且照参数写。',
  '2. 设计构想里与参数冲突的内容（材质、宝石、颜色、镶嵌方式等）一律以参数为准，直接删掉冲突的部分，不要两头都写。',
  '3. 不新增参数里没有的宝石、碎钻、彩色点缀、珐琅或其他颜色；颜色只来自所选材质和宝石。主石为「无主石」时不写主石和镶爪；辅石为「无辅石」时不写任何辅石、碎钻、点缀色。',
  '   没有的东西直接不提，不要写「无辅石」「不设辅石」「无额外点缀」这类否定说法：描述只写看得见的部分。',
  '   按「类型说明」理解戒指结构，例如排钻戒是戒圈上一排大小相近的钻石并列镶嵌，这排钻石就是主体。',
  '4. 保留构想里与参数不冲突的元素（图案、寓意、造型灵感）；参数「未指定」的部分可以补充造型、结构和表面质感，但不能引入新的宝石或颜色。',
  '5. 构想为空时，只根据参数写。',
  '6. 不写价格、品牌、营销口号、拍摄背景和画面构图。',
  '7. 一段话，80–200 字；不要标题、分点、引号或解释，只输出正文。',
].join('\n');
// 目录里的界面叫法换成模型看得懂的说法
const TERMS = [[/圆环符号/g, '圆形明亮式']];
// 类型的结构说明：只给名字时主模型常常理解错（例如把排钻戒写成单颗主石 + 不设辅石）
const TYPE_HINTS = {
  默认戒指: '常规单圈戒指，结构为戒面、戒肩、戒圈',
  单头女戒: '戒面中央一颗突出的主石，戒圈纤细，整体突出主石',
  常规女戒: '主石居中，两侧或周围配小钻，女士日常佩戴',
  常规男戒: '戒面宽厚、线条硬朗，多为方形或印面戒面',
  素圈戒: '光身戒圈，靠线条和金属表面质感表现',
  开口戒: '戒圈两端不闭合，开口两端做造型或各镶一颗宝石',
  宽版戒: '戒圈较宽，表面做纹理、浮雕或拉丝等工艺',
  装饰戒: '戒面有立体造型装饰（如花卉、动物等），造型是视觉中心',
  排钻戒: '戒圈正面一排大小相近的圆钻并列镶嵌（半圈或全圈），这排等大的钻石就是视觉主体',
  围镶戒: '中心一颗主石，外围一圈小钻紧密环绕',
};
const term = (v) => TERMS.reduce((s, [re, to]) => s.replace(re, to), v);
/** 从参数里提炼必须遵守的排除项，写在用户消息末尾 */
function mustRules(params) {
  const get = (k) => (params.find(([key]) => key === k) || [])[1] || '';
  const rules = [];
  const setting = get('镶嵌');
  if (/主石：无主石/.test(setting)) rules.push('不要主石，不写主石镶爪和镶座。');
  if (/辅石：无辅石/.test(setting)) rules.push('不要任何辅石、碎钻或彩色点缀（直接不提，不写否定句）。');
  const metal = get('材质');
  if (metal && metal !== '未指定') rules.push(`金属只用${metal}。`);
  return rules;
}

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
    if (typeof complete !== 'function') throw new Error('当前 qiye-app 版本不支持调用主模型，请升级后再试。');
    const rows = Array.isArray(input.params)
      ? input.params.filter((r) => Array.isArray(r) && r.length === 2).slice(0, 12).map(([k, v]) => [String(k).slice(0, 20), term(String(v).slice(0, 200))])
      : [];
    const chosen = rows.filter(([, v]) => v && v !== '未指定' && v !== '主石：未指定、辅石：未指定');
    if (!idea && !chosen.length) throw new Error('先写几个字的设计构想，或在下方选好参数，再让 AI 润色。');
    const rules = mustRules(rows);
    const type = (rows.find(([k]) => k === '类型') || [])[1];
    if (type && TYPE_HINTS[type]) rows.splice(rows.findIndex(([k]) => k === '类型') + 1, 0, ['类型说明', TYPE_HINTS[type]]);
    const user = `已选参数（必须照写）：\n${rows.length ? rows.map(([k, v]) => `${k}：${v}`).join('\n') : '未指定'}\n\n` +
      `用户的设计构想：\n${idea || '（空，只根据参数写）'}` + (rules.length ? `\n\n必须遵守：\n${rules.join('\n')}` : '');
    let raw;
    try {
      raw = await complete({ messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: user }], maxTokens: 1200, temperature: 0.4, thinking: false, timeoutMs: 90_000 });
    } catch (e) {
      throw new Error(`主模型没有返回润色结果：${String((e && e.message) || e).slice(0, 160)}`);
    }
    const text = cleanPolished(raw);
    if (text.length < 4) throw new Error('主模型返回的内容为空，请重试。');
    return { idea: text };
  };
}

module.exports = { createPolisher, cleanPolished, mustRules, SYSTEM, TYPE_HINTS };
