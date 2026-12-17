/**
 * 会议智能管理 · 发给模型的提示词（是载荷不是界面文案，不进词典；i18n codemod 需豁免本文件）。
 *
 * 约定：
 *   - 设置里的自定义提示词（organizePrompt / planPrompt / summaryPrompt）只替换「怎么做」那一段，
 *     输出格式（JSON 结构）始终由这里追加，保证解析得了；解析不了就走规则兜底。
 *   - 报告里的数字由代码算好放在材料里，模型只写叙述；叙述里出现材料里没有的数字，整句会被删掉（util.guardNumbers）。
 */

/** Whisper 的 initial_prompt：前面放参会人姓名（专名纠偏），后面是简体字形提示 */
export function asrInitialPrompt(lang: string | null, names: string[]): string {
  if (lang && !lang.startsWith('zh')) return names.filter(n => /[A-Za-z]/.test(n)).slice(0, 20).join(', ');
  const list = names.filter(Boolean).slice(0, 30).join('、');
  return `${list ? `${list}。` : ''}以下是普通话的会议发言，请使用简体中文转写。`;
}

export interface ProofreadPromptInput {
  title?: string;
  project?: string;
  attendees?: string;
  depts?: string;
  context?: string;
  /** 组织自己的术语表（热词）：指标名、仓号、班次、产品名等，按原样写法 */
  glossary?: string[];
  items: string;
}

/** 语音转写校对与标点恢复提示词（逐段校对、双模型融合、绝不改写原意或编造内容） */
export function proofreadPrompt(i: ProofreadPromptInput): string {
  const lines = [
    'You are a strict speech-to-text (ASR) transcript proofreader for a business meeting.',
    'For each numbered item below, output the cleaned, accurate spoken transcript following these rules:',
    '1. Restore natural punctuation (，。？！、；： for Chinese; standard punctuation for English).',
    '2. Fix obvious ASR homophone, accent, proper-noun, person-name, place-name, and domain-term errors using the meeting metadata, surrounding dialogue, and any "[参考]" auxiliary ASR transcript. When main text and "[参考]" disagree, choose the more contextually coherent wording or combine the clearer parts of both.',
    '3. Normalize spoken numbers, ratios, and percentages into clean Arabic numerals/symbols (e.g. 百分之八点九 → 8.9%, 千分之零点五 → 0.5‰, 三个百分点 → 3个百分点) without changing any numeric value.',
    '4. Remove obvious ASR decoding artifacts or hallucinations (random unrelated English phrases inserted in Chinese speech, <sil>, severe stutters like 都都都都, or garbled Latin fragments inside Chinese words).',
    '5. Preserve EVERY speaker\'s complete spoken meaning and details. Do NOT summarize, drop sentences, invent facts/numbers, rewrite into formal minutes, or merge/split items.',
    '6. Keep the original language of each item (Simplified Chinese for Chinese speech; keep real English acronyms/terms such as AI, OK, KPI, MES, C仓, D仓).',
    // 2026-12-04 实测（用户会议录音对照钉钉）：不加这条时模型会删口语重复、把半句话补全成带新数字的整句（「也就是百分之」→「也就是1.5%」），
    // 新数字过不了数字回核，整段校对作废
    '7. Keep the speaker\'s own wording: keep repetitions, fillers and self-corrections (e.g. 我们这边，我们这边 / 就是说就是) as spoken; only fix mis-recognized words and punctuation. Do not complete a sentence that is cut off at the end of an item. Do not add a number that nobody said: a number may differ from the item text only when the [参考] transcript has that same number with the same unit (%, ‰, 万分之, 个百分点) at that place.',
    ...(i.glossary?.length
      ? ['8. Glossary: the terms listed under "Glossary" are what this organization actually says. Speech recognition often turns them into similar-sounding but unrelated words; when a word in an item sounds like a glossary term and the glossary term fits the context, write the glossary term.']
      : []),
    '',
    'Output: ONLY a JSON object, no markdown, in this exact shape:',
    '{ "items": [ { "id": <item number>, "text": <proofread text> } ] }',
    'Every item number from the input must appear once with its matching id.',
    '',
  ];
  if (i.title) lines.push(`Meeting: ${i.title}`);
  if (i.project) lines.push(`Project: ${i.project}`);
  if (i.attendees) lines.push(`Attendees: ${i.attendees}`);
  if (i.depts) lines.push(`Departments: ${i.depts}`);
  if (i.glossary?.length) lines.push(`Glossary: ${i.glossary.join('、')}`);
  if (i.context) {
    lines.push('Previous context (for terminology consistency only, do NOT include in output):');
    lines.push(i.context);
    lines.push('');
  }
  lines.push('Items to proofread:');
  lines.push(i.items);
  return lines.join('\n');
}

const ORGANIZE_GUIDE = [
  'You are organizing the transcript of a project meeting into minutes.',
  '- Group the discussion into topics (议题) following the timeline. A topic is a subject the meeting spent time on; 2-8 topics for a typical meeting, fewer for a short one.',
  '- Identify decisions and action items (决议事项): things the meeting decided, assigned, or committed to (who does what, by when). Rewrite each as one clear sentence; keep names, departments, dates and numbers exactly as said. Do not invent decisions.',
  '- Write a 3-line summary: each line one sentence, the most important outcomes first.',
].join('\n');

export function organizePrompt(transcript: string, attendees: string, custom?: string): string {
  return [
    custom?.trim() || ORGANIZE_GUIDE,
    '',
    'Output: ONLY a JSON object, no markdown, in this exact shape:',
    '{ "topics": [ { "title": <short topic title, ≤ 20 Chinese characters>, "segments": [<segment numbers>] } ],',
    '  "decisions": [ { "text": <one sentence>, "segments": [<segment numbers where it was said>] } ],',
    '  "summary": [ <line 1>, <line 2>, <line 3> ] }',
    'Rules: segment numbers are the #numbers in the transcript; every topic lists the segments that belong to it, in order.',
    'Write titles, decisions and summary in the language of the transcript (Simplified Chinese for Chinese meetings).',
    'Do not write any number, date or name that does not appear in the transcript.',
    '',
    `Attendees: ${attendees || '(unknown)'}`,
    'Transcript (#number [time] speaker: text):',
    transcript,
  ].join('\n');
}

const PLAN_GUIDE = [
  'You turn the decisions of a meeting into an execution plan (执行方案) and a task list.',
  '- Each task has exactly ONE responsible department. If a decision involves several departments, split it into one task per department, each with that department\'s part of the work.',
  // 2.6.3（客户：「拆的不够细」）：一项决议有几个交付物 / 几个阶段就拆几项，不要一个部门一项打包
  '- Break a decision into its concrete steps when it involves more than one deliverable or stage (e.g. 询价 → 比价 → 编预算, 调研 → 方案 → 评审): one task per deliverable, in working order, each with its own deliverable and due date (in order, none later than the decision\'s deadline). Use what was said in the discussion to find the steps. Do not lump several deliverables into one task; do not split a single small action.',
  '- title: what to do (执行事项), concrete and actionable. standard: the deliverable / acceptance standard (交付标准), checkable.',
  '- due: suggested completion date YYYY-MM-DD. If the decision states a date or deadline, use it. Otherwise pick a date 7 to 14 days after today (7 for urgent items).',
  '- summary: a short Markdown overview of the plan (goal, key tasks, timeline), 3-8 lines.',
].join('\n');

export function planPrompt(i: { today: string; decisions: string; depts: string; meeting: string; custom?: string; projects?: string; material?: string }): string {
  // 会议关联了多个项目（2.1.0）：每项任务还要选归哪个项目（只能选列出来的，或 "" 表示不挂项目）
  const withProject = !!i.projects?.trim();
  return [
    i.custom?.trim() || PLAN_GUIDE,
    '',
    'Output: ONLY a JSON object, no markdown fence:',
    withProject
      ? '{ "summary": <markdown>, "items": [ { "decision": <decision number>, "dept": <department id from the list>, "project": <project id from the list, or "">, "title": <string>, "standard": <string>, "due": "YYYY-MM-DD", "actions": [<step>, ...] } ] }'
      : '{ "summary": <markdown>, "items": [ { "decision": <decision number>, "dept": <department id from the list>, "title": <string>, "standard": <string>, "due": "YYYY-MM-DD", "actions": [<step>, ...] } ] }',
    'The department MUST be one of the listed ids. Never invent a department.',
    // 2.14.0 行动计划（用户「默认在任务清单的最后一列增加行动计划」）：写在格式说明这边，任务负责人自定义的方案提示词也带上
    '"actions" is the action plan (行动计划) of the task: 2 to 4 concrete steps the receiver takes to get it done, in working order, each one short sentence starting with a verb. Base them on the task and on what was said; never add names, numbers or dates that are not in the decisions or the material.',
    ...(withProject ? ['The project MUST be one of the listed project ids (the project this task belongs to, judged from the task content), or "" if it belongs to none of them.'] : []),
    'Write in the language of the decisions (Simplified Chinese for Chinese).',
    '',
    `Today: ${i.today}`,
    `Meeting: ${i.meeting}`,
    'Departments (id: name):',
    i.depts,
    ...(withProject ? ['Projects this meeting is linked to (id: name):', i.projects!] : []),
    'Decisions (number. text):',
    i.decisions,
    ...(i.material ? ['What was said behind each decision (use it to find the steps, deliverables and dates; never add names, numbers or dates that are not here):', i.material] : []),
  ].join('\n');
}

const WEEKDAYS = ['Sun 周日', 'Mon 周一', 'Tue 周二', 'Wed 周三', 'Thu 周四', 'Fri 周五', 'Sat 周六'];

/**
 * 给模型查的日历（模型自己推星期几常错：实测「下周三」给成了周四）：今天星期几、本周 / 下周 / 下下周每天的日期、本月和下月最后一天。
 * 一周从周一算起。today 是 YYYY-MM-DD。
 */
export function calendarHint(today: string): string {
  const [y, m, d] = today.split('-').map(Number) as [number, number, number];
  const at = (offset: number): Date => new Date(Date.UTC(y, m - 1, d + offset));
  const ymd = (dt: Date): string => dt.toISOString().slice(0, 10);
  const wd = at(0).getUTCDay();
  const toMonday = -((wd + 6) % 7);
  const week = (n: number): string => Array.from({ length: 7 }, (_, k) => { const dt = at(toMonday + n * 7 + k); return `${WEEKDAYS[dt.getUTCDay()]} ${ymd(dt)}`; }).join(', ');
  // 某月最后一天 = 下个月第 0 天
  const monthEnd = (ahead: number): string => ymd(new Date(Date.UTC(y, m + ahead, 0)));
  return [
    `Today: ${today} (${WEEKDAYS[wd]})`,
    `This week 本周: ${week(0)}`,
    `Next week 下周: ${week(1)}`,
    `Week after next 下下周: ${week(2)}`,
    `Last day of this month 本月底: ${monthEnd(0)}; last day of next month 下月底: ${monthEnd(1)}`,
  ].join('\n');
}

/**
 * 「对话改任务」（2026-12-05）：把任务负责人的一句话变成对任务清单的操作（改 / 加 / 删 / 挪）。
 * 只输出要做的操作，没提到的任务不经过模型——整份重写时模型漏写一项就等于删掉一项。
 */
export function planRevisePrompt(i: { calendar: string; depts: string; people: string; defaults?: string; items: string; summary: string; instruction: string; history?: string; material?: string }): string {
  return [
    'You help the task owner of a meeting edit its task list through conversation. Turn the latest instruction into edit operations.',
    'Rules:',
    '1. Output operations ONLY for what the instruction asks. Items you do not mention stay exactly as they are; never repeat unchanged items.',
    '2. "no" is the item number in "Current items". Numbers refer to that list and do not shift while you write operations.',
    '3. Operations:',
    '   {"op":"update","no":N, ...ONLY the fields to change among "dept","title","standard","start","due","assignee","actions"}',
    '   {"op":"add","dept":<department>,"title":<string>,"standard":<string>,"start":"YYYY-MM-DD" or "","due":"YYYY-MM-DD","assignee":<person or "">,"actions":[<step>, ...],"after":N}  ("after": place it right after item N; omit to append at the end)',
    '   "actions" is the action plan (行动计划): 2 to 4 concrete steps (array of short sentences, each starting with a verb) to get the task done; [] or "" clears it.',
    '   "no" and "after" always use the numbers in the current list below, as it is BEFORE any of your ops (never renumber after an add / delete). Several adds with the same "after" stay in the order you list them.',
    '   "start" is the start date (开始日期 / 开始时间 / 从…开始); "" = the day it is dispatched. "due" is the completion date (完成时间 / 截止). Never put one into the other.',
    '   {"op":"delete","no":N}',
    '   {"op":"move","no":N,"to":M}  (item N becomes the M-th item of the list)',
    '   Split an item = update it + add the other part with "after". Merge two items = update one + delete the other.',
    '4. "dept" MUST be copied exactly from the department list. If the user names a department that is not in the list, do not pick a similar one: make no operation for it and ask.',
    '5. "assignee" MUST be a name copied exactly from the people list; "" means the department default. If several people share that name, write "name@department". "下发给 X / 交给 X / 由 X 负责 / 派给 X" sets "assignee".',
    '5a. An instruction about a group of items (所有 / 全部 / 都 / 每一项 / "the tasks of department X" / "these items") applies to EVERY item in that group: output one update per item of the group, none for the others.',
    '5b. The list has these columns only: department, title (执行事项), standard (交付标准), start, due, assignee (下发给), actions (行动计划). Asked to add or fill a column of action suggestions / action plan / steps / next steps (行动建议 / 行动计划 / 行动方案 / 行动步骤 / 下一步), write "actions" for the items (every item, unless the user names some; keep items that already have actions unless asked to rewrite them). Asked for any other new column: make no operations and say in "reply" which columns the list has.',
    '6. Dates are YYYY-MM-DD. Look weekdays and relative dates (下周三, 本周五, 月底, next Friday) up in the Calendar; do not work out weekdays yourself. "推迟一周 / 提前三天" shift the item\'s current date.',
    '7. Ask instead of guessing: when the instruction could mean more than one item and you cannot tell which, or it does not say what to change to (e.g. "推迟一下" without how long, "换个人" without who), make NO operations and put ONE short question in "ask", naming the candidate items. Use the conversation so far to resolve references like "那项 / 再往后推两天" before asking.',
    '8. Never invent numbers, names or dates that are not in the instruction, the items or the meeting material. For a new task the user dictates, keep the user\'s own wording and leave "standard" empty unless they gave one. When asked to make a text more specific, rewrite it with what is already known.',
    '8a. Splitting / making tasks finer (拆细 / 拆开 / 细化 / 拆成几步) WITHOUT saying into what: do it, do not ask back. Break the item into its concrete steps found in the item\'s own text and the meeting material (what was said behind its decision): each step one task with its own deliverable ("standard"), same department unless the material names another, due dates in working order and none later than the original item\'s due (unless the user says so). Keep the original item as the first step (update its title AND standard so they describe only that first step) and add the other steps all with "after": <the number of that item>, in working order. If the user means the whole list, do this for every item that really has several steps and leave single-action items alone. Ask only when the item and the material give nothing to split.',
    '9. "reply": one short sentence. Never say something was changed unless there is an operation for it. If nothing needs to change, say why. If the user asks a question about the list instead of asking for a change, answer it in "reply" with no operations.',
    '10. Write "ask" and "reply" in the language of the instruction; write task text in the language of the existing items.',
    'Output: ONLY a JSON object, no markdown fence:',
    '{ "ops": [ <operations, [] if none> ], "summary": <new overview in markdown, ONLY if the user asked to change the overview>, "ask": <question, ONLY when you need clarification>, "reply": <one short sentence> }',
    '',
    'Calendar:',
    i.calendar,
    'Departments:',
    i.depts,
    'People (name · department):',
    i.people,
    ...(i.defaults ? ['Department default assignee (who a task goes to when its assignee is ""):', i.defaults] : []),
    'Current overview:',
    i.summary || '(none)',
    'Current items (no. | department | title | standard | start, "" = dispatch day | due | assignee, "" = department default | actions (action plan), "" = none | decision no.):',
    i.items,
    ...(i.material ? ['Meeting material (decisions and what was said behind them):', i.material] : []),
    ...(i.history ? ['Conversation so far:', i.history] : []),
    'Instruction:',
    i.instruction,
  ].join('\n');
}

export function weeklyNarrativePrompt(facts: string): string {
  return [
    'You write the narrative part of a weekly project progress report (进度汇总报告). The numbers and tables are already computed by the system and will be shown separately.',
    'Write two short sections in Simplified Chinese, plain text (no headings, no tables):',
    'PROGRESS: 2-4 sentences on what moved forward this period and what is at risk.',
    'FOCUS: 1-3 sentences on what needs attention next period (overdue items, pending objections).',
    'Only use facts from the material. Do not write any number that is not in the material. Do not judge people.',
    'Output: ONLY a JSON object: { "progress": <string>, "focus": <string> }',
    '',
    'Material (JSON):',
    facts,
  ].join('\n');
}

const SUMMARY_GUIDE = [
  'You write the narrative part of a project closing summary report (项目总结报告). The overview, decision list, task statistics and change/arbitration records are generated by the system and shown separately.',
  'Write in Simplified Chinese, plain text (no headings, no tables):',
  'OVERALL: 2-4 sentences summarizing how the project went.',
  'LESSONS: 2-4 sentences on experience and improvement suggestions, grounded in the material (delays, objections, arbitrations).',
].join('\n');

export function summaryNarrativePrompt(facts: string, custom?: string): string {
  return [
    custom?.trim() || SUMMARY_GUIDE,
    'Only use facts from the material. Do not write any number that is not in the material. Do not judge people.',
    'Output: ONLY a JSON object: { "overall": <string>, "lessons": <string> }',
    '',
    'Material (JSON):',
    facts,
  ].join('\n');
}

/**
 * 任务「理解与支持」建议（2.1.0 需求 1）：拆完任务、下发之前，给每项任务写一段怎么理解、怎么做、注意什么、交付前自查什么。
 * 一次给一批任务（编号对应），返回每项的 Markdown。材料里没有的事实（人名、日期、数量、系统名）不许编；
 * 叙述里的数字照例由 guardNumbers 回核。
 */
export function supportPrompt(i: { tasks: string; context?: string }): string {
  return [
    'You help a department head understand and carry out tasks assigned after a meeting.',
    'For EACH task below, write short practical guidance in Markdown with exactly these four parts, each a bold label on its own line followed by content:',
    '**任务理解**: one or two sentences on what this task must achieve and why (from the task and the meeting context).',
    '**怎么做**: 3 to 5 numbered concrete steps, in order.',
    '**注意事项**: 1 to 3 bullet points: risks, dependencies, who to coordinate with.',
    '**交付前自查**: 2 to 4 checklist items written as "- [ ] ...", checking the delivery standard is met.',
    'Rules:',
    '- Use only facts given in the task and the context. Never invent people, dates, quantities, systems or deadlines. If something needed is unknown, say what to confirm and with whom (by role, not by name).',
    '- Keep each task under 300 Chinese characters (or 180 English words). No preamble, no closing remarks.',
    '- Write the labels and content in the language of the task (Simplified Chinese for Chinese tasks; translate the four labels for other languages).',
    '',
    'Output: ONLY a JSON object, no markdown fence:',
    '{ "items": [ { "no": <task number>, "support": <markdown string> } ] }',
    '',
    ...(i.context?.trim() ? ['Context:', i.context.trim(), ''] : []),
    'Tasks (number | department | task | delivery standard | due date):',
    i.tasks,
  ].join('\n');
}

// ─── 2.2.0 智能体助手（assist.*，逻辑在 assist.ts）──────────────────────────
//
// 约定（E2E 假模型照这里写）：
//   - 每个提示词第一行是固定标记「【会议助手:<kind>】」，假模型按它分流；之后是说明和材料。
//   - 调用时 json: true（llm.ts 会在末尾追加 “Return ONLY one valid JSON object…”）。
//   - 会议原话一律按「#序号 [时:分:秒] 发言人: 原文」逐行给（序号从 1 起，就是这次给模型的顺序），
//     模型引用原话写 { "seg": <序号>, "quote": <从那一段里逐字抄的一小段> }；代码按序号找回段落 id，
//     逐字核对（去掉空白和标点后比），对不上的引用丢掉。
//   - 叙述里材料没有的数字整句删掉（util.guardNumbers）；返回的任务 / 部门编号必须是材料里给过的。

/** 助手提示词的第一行（E2E 假模型按它分流） */
export function assistMarker(kind: string): string {
  return `【会议助手:${kind}】`;
}

const ASSIST_TRANSCRIPT_NOTE = 'Segments are numbered (#number). To cite one, give its number as "seg" and copy a short phrase from that segment character for character as "quote" (do not paraphrase, do not join two segments).';

/**
 * kind = progress-draft（assist.progress.draft）：执行人的一句话 → 进展草稿。
 * 模型返回：{ "percent": <0~100 的整数，说不出就 null>, "note": <整理后的完整句子>, "complete": <true|false>, "hints": [<要本人补的地方，最多 2 条>] }
 * 话里明说的百分比 / 「六成」「一半」「做完了」由代码认，覆盖模型的 percent。
 */
export function progressDraftPrompt(i: { title: string; standard: string; status: string; percent: number; text: string; mode: 'progress' | 'complete' }): string {
  return [
    assistMarker('progress-draft'),
    'You help an employee turn what they said about their task into a progress update for their manager.',
    'Rules:',
    '1. "note": rewrite what they said as one or two clear, complete sentences, in the language they used. Keep every fact they said (what is done, what is left, problems, dates). Do NOT add any fact, number, date, name or reason they did not say. Only remove filler words.',
    '2. "percent": how far along the WHOLE task is, 0-100, estimated only from what they said; null if nothing they said tells how far along it is.',
    '3. "complete": true ONLY if they clearly say the whole task is finished. "Almost done", "one part is done", "will finish on Friday" are NOT complete.',
    '4. "hints": at most 2 short notes, in the language they used, on important things the manager will ask about that they did not say (e.g. when it will be finished, what is blocking it). [] if nothing important is missing.',
    ...(i.mode === 'complete' ? ['They are marking the task as finished: write the note as a completion summary.'] : []),
    '',
    'Output: ONLY a JSON object, no markdown fence:',
    '{ "percent": <integer 0-100 or null>, "note": <string>, "complete": <true or false>, "hints": [<string>] }',
    '',
    `Task: ${i.title}`,
    `Delivery standard: ${i.standard || '(none)'}`,
    `Current status: ${i.status}; current progress: ${i.percent}%`,
    'What they said:',
    i.text,
  ].join('\n');
}

/**
 * kind = progress-check（assist.progress.check）：进展对照交付标准逐条核对。
 * 模型返回：{ "items": [ { "no": <要求序号>, "verdict": "met" | "missing" | "unclear", "evidence": <met 时从材料里逐字抄的依据；missing 写缺什么；unclear 写要核对什么> } ],
 *            "summary": <一两句结论>, "rejectDraft": <有 missing 时给提交人的驳回理由，否则 ""> }
 * met 的依据在材料里找不到原文 → 代码改判 unclear。
 */
export function progressCheckPrompt(i: { title: string; requirements: string; material: string }): string {
  return [
    assistMarker('progress-check'),
    'You check a progress submission against the delivery standard of a task, requirement by requirement, for the person who has to approve or accept it.',
    'Rules:',
    '1. For EACH numbered requirement decide: "met" (the material clearly shows it is done), "missing" (the material shows it is not done, or says nothing about something it should show), or "unclear" (cannot tell from the material).',
    '2. "evidence": for "met", copy a short phrase from the material (progress note, link, attachment name or attachment content) that shows it, character for character. For "missing", say briefly what is missing. For "unclear", say briefly what the approver should check.',
    '3. Use only the material. Never assume something was done because it is likely.',
    '4. "summary": one or two sentences. "rejectDraft": if any requirement is "missing", a short polite message to the submitter listing what to add; otherwise "".',
    '5. Write in the language of the requirements.',
    '',
    'Output: ONLY a JSON object, no markdown fence:',
    '{ "items": [ { "no": <requirement number>, "verdict": "met" | "missing" | "unclear", "evidence": <string> } ], "summary": <string>, "rejectDraft": <string> }',
    '',
    `Task: ${i.title}`,
    'Requirements (number. text):',
    i.requirements,
    'Material:',
    i.material,
  ].join('\n');
}

/**
 * kind = speaker-brief（assist.meeting.brief）：确认发言前给本人的摘要。只给本人的发言（#序号 [时间] 原文，不带发言人）。
 * 模型返回：{ "points": [ { "text": <一句话>, "cites": [ { "seg": <序号>, "quote": <逐字原话> } ] } ],
 *            "assigned": [ 同 points ], "suspicious": [ { "seg": <序号>, "reason": <简短原因> } ] }
 * 没有一条核对得上的引用的要点会被丢掉；suspicious 只认给出的序号。
 */
export function speakerBriefPrompt(i: { meeting: string; speaker: string; transcript: string }): string {
  return [
    assistMarker('speaker-brief'),
    `Below is everything ${i.speaker} said in a meeting. Before they confirm their speech, give them a short personal summary.`,
    '- "points": the main points they made (at most 6), one sentence each.',
    '- "assigned": things the meeting gave to them or that they promised to do (at most 6), one sentence each; [] if none.',
    '- "suspicious": segments that look mis-transcribed or not said by them (garbled words, a sentence that does not fit, content that contradicts their other segments), each with a short reason; [] if none; at most 5.',
    '- Every point and assigned item MUST cite the segment(s) it comes from.',
    `- ${ASSIST_TRANSCRIPT_NOTE}`,
    '- Use only these segments. Do not invent facts, numbers, dates or names. Write in the language of the segments.',
    '',
    'Output: ONLY a JSON object, no markdown fence:',
    '{ "points": [ { "text": <string>, "cites": [ { "seg": <number>, "quote": <string> } ] } ], "assigned": [ { "text": <string>, "cites": [ { "seg": <number>, "quote": <string> } ] } ], "suspicious": [ { "seg": <number>, "reason": <string> } ] }',
    '',
    `Meeting: ${i.meeting}`,
    `Segments by ${i.speaker} (#number [time] text):`,
    i.transcript,
  ].join('\n');
}

/**
 * kind = minutes-ask（assist.meeting.ask）：问纪要。给的是代码按问题挑出来的相关发言（#序号 [时间] 发言人: 原文）。
 * 模型返回：{ "answer": <回答>, "cites": [ { "seg": <序号>, "quote": <逐字原话> } ], "noAnswer": <true|false> }
 * 没有一条核对得上的引用 → 当作「会上没有找到相关内容」。
 */
export function minutesAskPrompt(i: { meeting: string; context: string; transcript: string; history: string; question: string }): string {
  return [
    assistMarker('minutes-ask'),
    'Answer a question about a meeting using ONLY the transcript excerpts below.',
    'Rules:',
    '1. Answer briefly (1-4 sentences) in the language of the question.',
    `2. Support every claim with citations. ${ASSIST_TRANSCRIPT_NOTE}`,
    '3. If the excerpts do not contain the answer, set "noAnswer" to true and say briefly that the meeting did not discuss it. Do not guess.',
    '4. Do not write numbers, dates or names that are not in the excerpts.',
    '',
    'Output: ONLY a JSON object, no markdown fence:',
    '{ "answer": <string>, "cites": [ { "seg": <number>, "quote": <string> } ], "noAnswer": <true or false> }',
    '',
    `Meeting: ${i.meeting}`,
    ...(i.context ? ['Topics, decisions and summary (for orientation only; cannot be cited):', i.context] : []),
    'Transcript excerpts (#number [time] speaker: text):',
    i.transcript,
    ...(i.history ? ['Conversation so far:', i.history] : []),
    'Question:',
    i.question,
  ].join('\n');
}

/**
 * kind = minutes-revise（assist.minutes.revise，2.3.0）：主持人用一句话改纪要的摘要 / 议题，只出草稿，点「应用」才保存。
 * 段落按会议里的全局顺序编号（#序号），长会议只给每个议题的头尾和与要求相关的段（其余用「…」省略）。
 * 模型返回：{ "reply": <一两句话说改了什么>, "summary": [<行>] 或 null（不改）, "topics": [ { "title": <标题>, "segs": [<序号或 "a-b" 区间>] } ] 或 null（不改）, "unsupported": <true|false> }
 * 校验在 assist.reviseMinutes：序号要在范围内、一段只归一个议题，没分到的段接到时间上前一个议题；材料里没有的数字整句删掉。
 */
export function minutesRevisePrompt(i: { meeting: string; summary: string; topics: string; transcript: string; history: string; instruction: string; total: number }): string {
  return [
    assistMarker('minutes-revise'),
    'You help the meeting host revise the meeting minutes: the summary (at most 3 lines) and the topic grouping of the transcript.',
    'Change ONLY what the instruction asks for, keep everything else exactly as it is.',
    'Rules:',
    '1. Write in the language of the existing minutes. Keep each summary line short (under 80 characters).',
    '2. Do not add facts, numbers, dates or names that are not in the transcript or the current minutes.',
    `3. Topics group the transcript segments #1 to #${i.total} in time order. Every segment that is in a topic now must stay in exactly one topic. To remove a topic, merge its segments into a neighbouring topic. To split a topic, give each part a title and its own segment range.`,
    '4. If you change the topics, return the FULL new topic list (all topics, in time order). If you do not change topics, return "topics": null. Same for "summary".',
    '5. If the instruction is not about the summary or the topics (for example a question), or it cannot be done, set "unsupported": true and explain briefly in "reply".',
    '6. "reply" is one or two short sentences, in the language of the instruction, saying what you changed.',
    '',
    'Output: ONLY a JSON object, no markdown fence:',
    '{ "reply": <string>, "summary": [<string>] or null, "topics": [ { "title": <string>, "segs": [<number or "a-b">] } ] or null, "unsupported": <true or false> }',
    '',
    `Meeting: ${i.meeting}`,
    'Current summary:',
    i.summary || '(empty)',
    'Current topics (segment ranges):',
    i.topics || '(none)',
    'Transcript (#number [time] speaker: text; "…" means segments omitted for length):',
    i.transcript,
    ...(i.history ? ['Earlier requests in this conversation:', i.history] : []),
    'Instruction:',
    i.instruction,
  ].join('\n');
}

/**
 * kind = summary-revise（assist.project.summary.revise，2.4.0）：项目负责人用一句话改项目总结报告，只出草稿，点「应用」才保存。
 * 报告按「## 小标题」分成章节（S1、S2…），模型只回要改的章节：改写（section + text）、新增（section="new" + heading + after）、
 * 删除（section + remove）。没改的章节代码原样保留；章节正文里材料没有的数字由 guardNumbers 整句删掉。
 */
export function summaryRevisePrompt(i: { project: string; facts: string; sections: string; history: string; instruction: string }): string {
  return [
    assistMarker('summary-revise'),
    'You help the project owner revise the project summary report. The report is split into sections S1, S2, ... by its "##" headings.',
    'Change ONLY what the instruction asks for. Return only the sections you change; every other section stays exactly as it is.',
    'Rules:',
    '1. Write in the language of the existing report. Keep Markdown (lists, tables, bold). Do not put "#" or "##" headings inside a section text.',
    '2. Use only facts from the project material and the current report. Never invent numbers, dates, names, causes or results. If the material does not say something, do not write it.',
    '3. To rewrite a section: { "section": "S3", "text": <the FULL new text of that section> }.',
    '   To add a section: { "section": "new", "heading": <short heading>, "after": <section id it goes after, or null for the end>, "text": <text> }.',
    '   To delete a section: { "section": "S4", "remove": true }. Sections marked (read only) must not be changed.',
    '4. If the instruction is not about changing the report (for example a question), or it cannot be done with the material, set "unsupported": true and explain briefly in "reply".',
    '5. "reply" is one or two short sentences, in the language of the instruction, saying what you changed.',
    '',
    'Output: ONLY a JSON object, no markdown fence:',
    '{ "reply": <string>, "changes": [ { "section": <string>, "heading": <string or null>, "after": <string or null>, "text": <string or null>, "remove": <true or false> } ], "unsupported": <true or false> }',
    '',
    `Project: ${i.project}`,
    'Project material (JSON):',
    i.facts,
    'Current report sections:',
    i.sections,
    ...(i.history ? ['Earlier requests in this conversation:', i.history] : []),
    'Instruction:',
    i.instruction,
  ].join('\n');
}

/**
 * kind = review-precheck（assist.meeting.precheck）：终审前检查。决议按 1. 2. 编号，原话按 #序号。
 * 模型返回：{ "items": [ { "kind": "decision_no_owner" | "date_conflict" | "number_conflict" | "other", "text": <一句话>, "segs": [<序号>], "decision": <决议序号或 null> } ] }
 * 一条既没有核对得上的序号、也没有有效的决议序号 → 丢掉。「认人没把握」「被说不是我」由代码判，不在这里。
 */
export function reviewPrecheckPrompt(i: { meeting: string; decisions: string; transcript: string }): string {
  return [
    assistMarker('review-precheck'),
    'You help the host do a final check of meeting minutes before approving them. Report real problems only:',
    '- "decision_no_owner": a decision that needs someone to act, but neither the decision nor the transcript says who (a person or a department).',
    '- "date_conflict": a deadline or date stated differently in different places (decision vs transcript, or two speakers).',
    '- "number_conflict": a quantity or number stated differently in different places.',
    '- "other": another clear error, e.g. a decision that contradicts what was said.',
    'Rules: every item must give the transcript segments (#numbers in "segs") that show the problem, and/or the decision number in "decision". Do not report wording or style. Do not invent. At most 8 items; [] if there is no problem. "text" is one sentence in the language of the minutes.',
    '',
    'Output: ONLY a JSON object, no markdown fence:',
    '{ "items": [ { "kind": "decision_no_owner" | "date_conflict" | "number_conflict" | "other", "text": <string>, "segs": [<number>], "decision": <decision number or null> } ] }',
    '',
    `Meeting: ${i.meeting}`,
    'Decisions (number. text):',
    i.decisions || '(none)',
    'Transcript (#number [time] speaker: text):',
    i.transcript,
  ].join('\n');
}

/**
 * kind = objection-brief（assist.objection.brief）：给处理异议的人（复核 / 回应 / 裁决）准备材料。
 * 模型返回：{ "background": <会上为什么这么定，材料里没有就 "">, "cites": [ { "seg": <序号>, "quote": <逐字原话> } ],
 *            "objection": <异议整理成一两句>, "adoptDraft": <回复草稿>, "rejectDraft": <回复草稿> }
 * 影响（截止日差几天、手上几项在办…）由代码算，在 Facts 里给模型看，模型不另算数字。
 */
export function objectionBriefPrompt(i: {
  role: string; adoptLabel: string; rejectLabel: string; task: string; objection: string; review: string; facts: string;
  meeting: string; decision: string; transcript: string;
}): string {
  return [
    assistMarker('objection-brief'),
    'You prepare material for the person who has to handle an objection (异议) to a task.',
    `Their role: ${i.role}`,
    'Write:',
    '- "background": 1-3 sentences on why the meeting decided this task, using ONLY the meeting material below; "" if there is no meeting material or it does not explain it.',
    `- "cites": transcript segments supporting the background. ${ASSIST_TRANSCRIPT_NOTE}`,
    '- "objection": restate the objection in 1-2 plain sentences.',
    `- "adoptDraft": a short reply (1-3 sentences) written as the handler, for: ${i.adoptLabel}.`,
    `- "rejectDraft": a short reply (1-3 sentences) written as the handler, for: ${i.rejectLabel}.`,
    'Rules: do not invent facts, dates, numbers or names; do not decide for the handler; be polite and specific. Write in the language of the task.',
    '',
    'Output: ONLY a JSON object, no markdown fence:',
    '{ "background": <string>, "cites": [ { "seg": <number>, "quote": <string> } ], "objection": <string>, "adoptDraft": <string>, "rejectDraft": <string> }',
    '',
    'Task:',
    i.task,
    'Objection:',
    i.objection,
    ...(i.review ? ['Earlier handling:', i.review] : []),
    'Facts computed by the system:',
    i.facts || '(none)',
    ...(i.meeting ? [`Meeting: ${i.meeting}`] : ['Meeting: (this task did not come from a meeting)']),
    ...(i.decision ? ['Decision this task came from:', i.decision] : []),
    ...(i.transcript ? ['Transcript excerpts (#number [time] speaker: text):', i.transcript] : []),
  ].join('\n');
}

/**
 * kind = followup-risk（assist.followup.risk）：任务负责人派出去、有风险的任务（代码已算好风险分和事实）。
 * 模型返回：{ "items": { "<任务 id>": { "reason": <一句话判断>, "message": <给执行人的催办话术> } } }（键用给出的任务 id 原样）
 */
export function followupRiskPrompt(i: { tasks: string }): string {
  return [
    assistMarker('followup-risk'),
    'You help a task owner follow up on tasks they assigned that look at risk. The facts for each task were computed by the system.',
    'For EACH task write:',
    '- "reason": one sentence judging the risk, based only on its facts.',
    '- "message": a short, polite nudge (1-2 sentences) addressed to the assignee by name, asking for an update or what help they need. Do not blame or threaten.',
    'Do not write numbers or dates that are not in the facts. Write in the language of the task titles.',
    '',
    'Output: ONLY a JSON object, no markdown fence. Use the task ids exactly as given as the keys:',
    '{ "items": { "<task id>": { "reason": <string>, "message": <string> } } }',
    '',
    'Tasks (task id | title | assignee | status | progress | due | facts):',
    i.tasks,
  ].join('\n');
}

/**
 * kind = followup-nudge（assist.followup.draft）：首页「待跟进」点「催办」时，给这一件事起草催办的话（事实由代码算好）。
 * 模型返回：{ "reason": <一句话判断>, "message": <给等着处理的人的催办话术> }
 */
export function followupNudgePrompt(i: { need: string; title: string; details: string; names: string; facts: string }): string {
  return [
    assistMarker('followup-nudge'),
    'You help someone nudge colleagues about one item they are waiting on. The facts were computed by the system.',
    'Write:',
    '- "reason": one sentence on why this needs a nudge now, based only on the facts.',
    '- "message": a short, polite nudge (1-2 sentences) addressed to the people below by name, saying what is needed from them. Do not blame or threaten.',
    'Do not write numbers or dates that are not given below. Write in the language of the item title.',
    '',
    'Output: ONLY a JSON object, no markdown fence:',
    '{ "reason": <string>, "message": <string> }',
    '',
    `What is needed from them: ${i.need}`,
    `Item: ${i.title}`,
    `Details: ${i.details || '-'}`,
    `Waiting on: ${i.names}`,
    `Facts: ${i.facts || '(none)'}`,
  ].join('\n');
}

/**
 * kind = meeting-draft（assist.meeting.draft）：一句话建会议。模型只抽取原话，时间换算、认人、认项目都由代码做。
 * 模型返回：{ "title": <会议主题>, "time": <原话里说时间的词，如「明天下午三点」，没说就 "">, "host": <另指定的主持人原话名字或 "">,
 *            "people": [<参会人名字，原样>], "projects": [<项目名，原样>] }
 */
export function meetingDraftPrompt(i: { text: string }): string {
  return [
    assistMarker('meeting-draft'),
    'Someone described in one sentence a meeting they want to set up. Extract the fields. Copy names and time words exactly as said; do not convert, translate or guess.',
    '- "title": a short meeting title (at most 20 Chinese characters or 8 English words) based on what they said.',
    '- "time": the words that say when the meeting is, copied exactly (e.g. 明天下午三点, 下周一上午10点, tomorrow 3pm); "" if not said.',
    '- "host": the name of the host if they said someone else will host; "" otherwise.',
    '- "people": names of people to invite, copied exactly as said. Leave out the speaker ("我", "I").',
    '- "projects": names of projects mentioned, copied exactly as said.',
    '',
    'Output: ONLY a JSON object, no markdown fence:',
    '{ "title": <string>, "time": <string>, "host": <string>, "people": [<string>], "projects": [<string>] }',
    '',
    'Sentence:',
    i.text,
  ].join('\n');
}

/**
 * kind = board-ask（assist.board.ask）：看板问答。Facts 是代码按看板算好的（部门 D1…、任务 T1…）。
 * 模型返回：{ "answer": <回答>, "tasks": [<"T1">…], "depts": [<"D1">…] }
 * 回答里每个数字都要能在 Facts 里找到：第一次有对不上的数字 → 带 bad 再问一次（strict）；还对不上就删掉那几句。
 */
/**
 * kind = route（assist.chat，2.5.0）：统一会议助手先挑这一句交给哪个本事。只给当前能用的本事（后台按权限和正在看的东西算好）；
 * 返回 { tool, args }，tool 不在给的里面按「做不了」处理。args 里的编号（F1、P2、M3…）只认上下文里给过的。
 */
export function assistRoutePrompt(i: { tools: Array<{ name: string; use: string; args?: string }>; context: string; history: string; message: string }): string {
  return [
    assistMarker('route'),
    'You route messages for the assistant of a meeting-management system. Pick the ONE tool that should handle the user\'s latest message.',
    'Rules:',
    '1. Pick only a tool from the list below. If the message asks for information, pick an ask tool even when it mentions changing something.',
    '2. If the message asks to change or do something that no listed tool can do, pick "none".',
    '3. Fill "args" only with the fields the chosen tool lists. Refs (F1, P2, M3 …) must be ones that appear in the context.',
    '4. Use the conversation so far to understand short follow-ups like "also merge the last two" or "yes, do it".',
    '',
    'Output: ONLY a JSON object, no markdown fence:',
    '{ "tool": <string>, "args": { } }',
    '',
    'What the user is looking at:',
    i.context || '(nothing in particular)',
    'Tools:',
    ...i.tools.map((t) => `- ${t.name}: ${t.use}${t.args ? ` args: ${t.args}` : ''}`),
    '- none: the message asks for something none of these tools can do.',
    ...(i.history ? ['Conversation so far:', i.history] : []),
    'Message:',
    i.message,
  ].join('\n');
}

/**
 * kind = transcript-revise（assist.chat → revise_transcript，2.5.0）：终审之前，用一句话改会议发言的原文（错字、识别错的词、漏的字）。
 * 只给这个人能改的段；模型回要改的段和改后的整段文字。代码核对：段号要是给过的、改后不能为空、和原文一样的不算。
 */
export function transcriptRevisePrompt(i: { meeting: string; transcript: string; history: string; instruction: string }): string {
  return [
    assistMarker('transcript-revise'),
    'You help fix the transcript of a meeting: wrong words from speech recognition, typos, missing words.',
    'Change ONLY what the instruction asks for. Never change what people meant, never add content they did not say, never rewrite style.',
    'Rules:',
    '1. You may only edit the segments listed below (#number). Return each changed segment with its FULL new text.',
    '2. Keep the language and wording of the original; fix only the words the instruction is about.',
    '3. If the instruction is not about the wording of these segments (for example a question, or a change to the summary or tasks), or it cannot be done, set "unsupported": true and explain briefly in "reply".',
    '4. "reply" is one short sentence, in the language of the instruction, saying what you changed.',
    '',
    'Output: ONLY a JSON object, no markdown fence:',
    '{ "reply": <string>, "edits": [ { "seg": <number>, "text": <string> } ], "unsupported": <true or false> }',
    '',
    `Meeting: ${i.meeting}`,
    'Segments you may edit (#number [time] speaker: text):',
    i.transcript,
    ...(i.history ? ['Earlier requests in this conversation:', i.history] : []),
    'Instruction:',
    i.instruction,
  ].join('\n');
}

/**
 * kind = overall-ask（assist.chat → ask_overall，2.5.0）：不针对一场会议的问题，按这个人能看到的会议、任务、项目回答。
 * 数字只能是材料里有的（同看板问答，代码核对）；refs 是答案依据的编号（M / T / P），界面做成链接。
 */
export function overallAskPrompt(i: { facts: string; question: string; history?: string; bad?: string[] }): string {
  return [
    assistMarker('overall-ask'),
    'Answer the user\'s question about their meetings, tasks and projects using ONLY the facts below (computed by the system, limited to what this user may see).',
    'Rules:',
    '1. Answer in 1-6 sentences in the language of the question. Be concrete: name the meeting, task or project.',
    '2. Every number you write must appear in the facts exactly as written. Do not calculate new numbers.',
    '3. "refs": the refs (M1, T2, P3, D4 …) of the meetings, tasks, projects and departments your answer is about. Only refs that appear in the facts.',
    '4. If the facts do not answer the question, set "noAnswer": true and say so plainly.',
    ...(i.bad?.length ? [`IMPORTANT: your previous answer used numbers that are not in the facts (${i.bad.join(', ')}). Rewrite it using only numbers that appear in the facts, or no numbers at all.`] : []),
    '',
    'Output: ONLY a JSON object, no markdown fence:',
    '{ "answer": <string>, "refs": [<string>], "noAnswer": <true or false> }',
    '',
    'Facts:',
    i.facts,
    ...(i.history ? ['Conversation so far:', i.history] : []),
    'Question:',
    i.question,
  ].join('\n');
}

export function boardAskPrompt(i: { facts: string; question: string; history?: string; bad?: string[] }): string {
  return [
    assistMarker('board-ask'),
    'Answer a manager\'s question about task progress using ONLY the facts below (computed by the system).',
    'Rules:',
    '1. Answer in 1-5 sentences in the language of the question.',
    '2. Every number you write must appear in the facts exactly as written. Do not calculate new numbers (no sums, differences, averages or new percentages).',
    '3. "tasks": the refs (T1, T2…) of the tasks your answer is about; "depts": the refs (D1, D2…) of the departments. Only refs that appear in the facts.',
    '4. If the facts do not answer the question, say so plainly.',
    ...(i.bad?.length ? [`IMPORTANT: your previous answer used numbers that are not in the facts (${i.bad.join(', ')}). Rewrite it using only numbers that appear in the facts, or no numbers at all.`] : []),
    '',
    'Output: ONLY a JSON object, no markdown fence:',
    '{ "answer": <string>, "tasks": [<string>], "depts": [<string>] }',
    '',
    'Facts:',
    i.facts,
    ...(i.history ? ['Conversation so far:', i.history] : []),
    'Question:',
    i.question,
  ].join('\n');
}
