/**
 * 视频二创 · 给模型的提示词（纯函数）。模型输出一律在调用方按原文 / 工程核对后才收。
 */
import { langName } from './dubbing';
import { SHOT_FIELDS, TITLE_FIELDS, SUBTITLE_FIELDS, AUDIO_FIELDS, PROJECT_FIELDS } from './patch';
import { COLOR_GRADES, TRANSITIONS, FIT_MODES, MOTIONS, ASPECTS } from './model';

// i18n-ignore：给模型的提示词
const JSON_ONLY = '只输出一个 JSON 对象，不要任何解释、不要代码块标记。';

// i18n-ignore：给模型的提示词
const OPS_SPEC = [
  '可用的修改操作（ops 数组，每项一个对象）：',
  '- {"op":"set","target":"shot","index":镜号(0起),"field":字段,"value":值}；镜头字段：' + SHOT_FIELDS.join(', '),
  `  取值：color ∈ ${COLOR_GRADES.join('/')}；transition ∈ ${TRANSITIONS.join('/')}；fit ∈ ${FIT_MODES.join('/')}；motion ∈ ${MOTIONS.join('/')}；speed 0.25–4；in/out 是素材里的秒数；volume 0–2`,
  '- {"op":"set","target":"title","field":字段,"value":值}；标题框字段：' + TITLE_FIELDS.join(', ') + '（style ∈ bar/card/plain，durationSec 0=全程）',
  '- {"op":"set","target":"subtitles","field":字段,"value":值}；字幕字段：' + SUBTITLE_FIELDS.join(', ') + '（mode ∈ plain/karaoke/bilingual）',
  '- {"op":"set","target":"audio","field":字段,"value":值}；声音字段：' + AUDIO_FIELDS.join(', ') + '（音量 0–1）',
  '- {"op":"set","target":"project","field":字段,"value":值}；工程字段：' + PROJECT_FIELDS.join(', ') + `（aspect ∈ ${ASPECTS.join('/')}）`,
  '- {"op":"remove","target":"shot","index":镜号}；{"op":"move","target":"shot","index":镜号,"to":新位置}；{"op":"duplicate","target":"shot","index":镜号}',
  '镜号一律按「修改前」的工程编号。不能新增素材，不能改素材路径。',
].join('\n');

// i18n-ignore：给模型的提示词
export function editPrompt(brief: unknown, instruction: string): string {
  return [
    '你在帮一位创作者修改他自己的视频剪辑工程。下面是工程摘要（JSON）和他的修改要求。',
    '把要求翻译成最少的修改操作；要求里没提的不要动；做不到的（比如要新素材）不要硬凑，在 explain 里说明。',
    OPS_SPEC,
    '输出格式：{"ops":[...],"explain":"一句话说明你改了什么 / 哪些做不到"}',
    JSON_ONLY,
    '【工程摘要】',
    JSON.stringify(brief),
    '【修改要求】',
    instruction.slice(0, 1000),
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function directorPrompt(brief: unknown, platformName: string): string {
  return [
    `你是短视频剪辑导演，在帮创作者检查他自己的剪辑工程，目标平台：${platformName}。`,
    '从节奏（前 3 秒钩子、镜头时长）、字幕可读性、转场、声音（配乐 / 原声 / 配音）、标题框几方面给 3–6 条具体建议。',
    '每条建议尽量附上能直接执行的 ops；只是提醒、没法自动改的，ops 给空数组。不要编造工程里没有的内容。',
    OPS_SPEC,
    '输出格式：{"suggestions":[{"text":"建议（一句话，说清为什么）","ops":[...]}]}',
    JSON_ONLY,
    '【工程摘要】',
    JSON.stringify(brief),
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function lookPrompt(count: number): string {
  return [
    `这是一张拼图，按顺序是一条视频剪辑工程里 ${count} 个镜头各自中间一帧，左上角标着「#镜号 时间」。`,
    '请逐镜描述画面里真实能看到的内容（主体、动作、场景、画面上的文字），每镜不超过 30 字；看不清就写「看不清」，不要猜测。',
    '输出格式：{"shots":[{"n":镜号(从1开始),"note":"画面描述"}]}',
    JSON_ONLY,
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function titlesPrompt(text: string, platformName: string): string {
  return [
    `为一条${platformName}短视频起 5 个标题框文案（视频开头大字），每个不超过 16 个字。`,
    '只能依据下面的台词内容，不能出现台词里没有的数字、品牌、承诺；不要标点堆砌。',
    '输出格式：{"titles":["…"]}',
    JSON_ONLY,
    '【台词】',
    text.slice(0, 4000),
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function replicaPrompt(reference: string, topic: string, footage: string[], maxSec: number): string {
  return [
    '下面是一条参考视频的逐字稿。请只学习它的「结构」：开头钩子的类型、每段的作用、节奏（每段大约几秒）、结尾引导方式。',
    `然后为创作者自己的主题写一条全新的原创脚本，总时长不超过 ${maxSec} 秒。`,
    '硬性要求：',
    '- 台词必须是全新的原创内容，围绕创作者的主题，绝不能照抄或改写参考稿的句子；',
    '- 不能出现参考稿里的具体人名、品牌、数字；',
    '- 每镜给 sec（秒）、role（hook/body/cta）、line（这镜的台词）、visual（建议用创作者哪段素材拍什么）、purpose（这一段在结构里的作用）。',
    '输出格式：{"hook":"开头钩子文案（做标题框）","structure":"一句话概括参考稿的结构","shots":[{"sec":3,"role":"hook","line":"…","visual":"…","purpose":"…"}]}',
    JSON_ONLY,
    '【创作者的主题】',
    topic.slice(0, 500),
    '【创作者手上的素材文件名】',
    footage.slice(0, 30).join('、') || '（未提供）',
    '【参考逐字稿】',
    reference.slice(0, 6000),
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function highlightPrompt(chapters: Array<{ id: number; start: number; end: number; text: string }>): string {
  return [
    '下面是一条长视频按停顿切出的章节（带起止秒和原话）。请为每章打「适合单独剪成短视频」的分数 0–100：',
    '看信息密度、有没有完整观点 / 故事、开头能不能抓人、是否依赖上下文才看得懂。',
    '每章再起一个不超过 14 个字的短标题（只能用原话里有的信息，不能出现原话里没有的数字），并用一句话说明打分理由。',
    '输出格式：{"chapters":[{"id":章节号,"score":分数,"title":"…","reason":"…"}]}',
    JSON_ONLY,
    '【章节】',
    ...chapters.map((c) => `#${c.id} [${c.start.toFixed(1)}–${c.end.toFixed(1)}s] ${c.text.slice(0, 600)}`),
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function narrationPrompt(total: number, frames: number, lang: string, cps: number, style: string): string {
  return [
    `这是一张拼图：一条 ${total.toFixed(1)} 秒、没有声音的视频按时间均匀抽的 ${frames} 帧，每格左上角标着「#序号 分:秒」。`,
    `请为它写${langName(lang)}解说：先按画面内容把视频切成若干镜（相邻帧内容相同就合在一起），每镜给起止秒（以格子上的时间码为准，0 到 ${total.toFixed(1)} 之间，按顺序、不重叠）、画面描述（只写看得到的）、旁白。`,
    `旁白要配合画面、口语化；每镜旁白字数不能超过这镜秒数 × ${cps}（念得完）。${style ? `风格：${style.slice(0, 200)}。` : ''}`,
    '不要编造画面里看不出来的地名、人名、数字、价格。',
    '输出格式：{"title":"标题框文案","shots":[{"start":0,"end":4.5,"visual":"…","line":"…"}]}',
    JSON_ONLY,
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function brollPrompt(lines: Array<{ shot: number; text: string; options: string[] }>): string {
  return [
    '给视频的每一镜台词挑一个最贴切的空镜 / 补充画面素材（只能从该镜给出的候选文件名里挑，或者不挑）。',
    '同一个素材不要给两镜。和台词关系不大就别挑（pick 给 -1）。',
    '输出格式：{"picks":[{"shot":镜号,"pick":候选序号(0起，-1=不挑)}]}',
    JSON_ONLY,
    ...lines.map((l) => `镜 ${l.shot}：「${l.text.slice(0, 120)}」候选：${l.options.map((o, i) => `${i}=${o}`).join('；')}`),
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function hooksPrompt(shots: Array<{ n: number; text: string; note: string; sec: number }>, count: number, platformName: string): string {
  return [
    `为这条${platformName}短视频写 ${count} 个不同的开头钩子（前 1.5–3 秒），用于测试哪种开头留存更好。`,
    '每个钩子：hook = 开头说的 / 打在屏幕上的一句话（≤ 24 字），title = 标题框短句（≤ 14 字），shot = 用第几镜的画面开头（0 起），sec = 开头时长（1.5–3）。',
    '钩子类型要不同（提问、反常识、结果先行、痛点、悬念…）；只能依据下面镜头里已有的内容，不能出现原文没有的数字或承诺。',
    '输出格式：{"hooks":[{"hook":"…","title":"…","shot":0,"sec":2.5,"type":"提问"}]}',
    JSON_ONLY,
    ...shots.map((s) => `镜 ${s.n}（${s.sec.toFixed(1)}s）台词：${s.text.slice(0, 160) || '（无）'}；画面：${s.note.slice(0, 80) || '（未描述）'}`),
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function translatePrompt(lines: Array<{ id: string; text: string; max: number }>, lang: string, sourceHint: string): string {
  return [
    `把下面每一句${sourceHint ? `（${sourceHint}）` : ''}翻译成${langName(lang)}，用于视频配音和字幕。`,
    '要求：意思准确、口语自然；每句的长度不能超过给出的上限（中日韩文按字数，其它语言按字母数，空格标点不算），超了就换更短的说法；',
    '人名、品牌、数字照原文保留，不要增加原文没有的内容。',
    '输出格式：{"lines":[{"id":"…","text":"…"}]}',
    JSON_ONLY,
    ...lines.map((l) => `${l.id}（上限 ${l.max}）：${l.text}`),
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function condensePrompt(lines: Array<{ id: string; text: string; source: string; max: number }>, lang: string): string {
  return [
    `下面这些${langName(lang)}配音句子念出来比原片的时间长，请在保留原意的前提下改得更短，每句不能超过给出的上限（中日韩文按字数，其它按字母数）。`,
    '可以删掉修饰语、换更短的同义说法；人名、品牌、数字保留；不要增加内容。',
    '输出格式：{"lines":[{"id":"…","text":"…"}]}',
    JSON_ONLY,
    ...lines.map((l) => `${l.id}（上限 ${l.max}）原文：${l.source} ｜ 现在：${l.text}`),
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function cardsPrompt(text: string, count: number, kind: string): string {
  return [
    `把下面这条视频的内容整理成 ${count} 张${kind}图文卡片的文案：第 1 张是封面（标题抓人），中间几张各讲一个要点，最后一张总结 / 引导互动。`,
    '每张：title ≤ 16 字，body ≤ 80 字。只能依据原文，不能出现原文没有的数字、价格、功效承诺。',
    '输出格式：{"cards":[{"title":"…","body":"…"}]}',
    JSON_ONLY,
    '【原文】',
    text.slice(0, 6000),
  ].join('\n');
}

// i18n-ignore：给模型的提示词
export function subtitleTranslatePrompt(lines: Array<{ id: string; text: string }>, lang: string): string {
  return [
    `把下面的视频字幕逐句翻译成${langName(lang)}（做双语字幕的第二行）。意思准确、简短口语；人名、品牌、数字照原文；不增加内容。`,
    '输出格式：{"lines":[{"id":"…","text":"…"}]}',
    JSON_ONLY,
    ...lines.map((l) => `${l.id}：${l.text}`),
  ].join('\n');
}
