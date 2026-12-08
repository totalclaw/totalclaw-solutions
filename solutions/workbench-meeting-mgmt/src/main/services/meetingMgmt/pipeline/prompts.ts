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
  '- title: what to do (执行事项), concrete and actionable. standard: the deliverable / acceptance standard (交付标准), checkable.',
  '- due: suggested completion date YYYY-MM-DD. If the decision states a date or deadline, use it. Otherwise pick a date 7 to 14 days after today (7 for urgent items).',
  '- summary: a short Markdown overview of the plan (goal, key tasks, timeline), 3-8 lines.',
].join('\n');

export function planPrompt(i: { today: string; decisions: string; depts: string; meeting: string; custom?: string; projects?: string }): string {
  // 会议关联了多个项目（2.1.0）：每项任务还要选归哪个项目（只能选列出来的，或 "" 表示不挂项目）
  const withProject = !!i.projects?.trim();
  return [
    i.custom?.trim() || PLAN_GUIDE,
    '',
    'Output: ONLY a JSON object, no markdown fence:',
    withProject
      ? '{ "summary": <markdown>, "items": [ { "decision": <decision number>, "dept": <department id from the list>, "project": <project id from the list, or "">, "title": <string>, "standard": <string>, "due": "YYYY-MM-DD" } ] }'
      : '{ "summary": <markdown>, "items": [ { "decision": <decision number>, "dept": <department id from the list>, "title": <string>, "standard": <string>, "due": "YYYY-MM-DD" } ] }',
    'The department MUST be one of the listed ids. Never invent a department.',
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
export function planRevisePrompt(i: { calendar: string; depts: string; people: string; defaults?: string; items: string; summary: string; instruction: string; history?: string }): string {
  return [
    'You help the task owner of a meeting edit its task list through conversation. Turn the latest instruction into edit operations.',
    'Rules:',
    '1. Output operations ONLY for what the instruction asks. Items you do not mention stay exactly as they are; never repeat unchanged items.',
    '2. "no" is the item number in "Current items". Numbers refer to that list and do not shift while you write operations.',
    '3. Operations:',
    '   {"op":"update","no":N, ...ONLY the fields to change among "dept","title","standard","due","assignee"}',
    '   {"op":"add","dept":<department>,"title":<string>,"standard":<string>,"due":"YYYY-MM-DD","assignee":<person or "">,"after":N}  ("after": place it right after item N; omit to append at the end)',
    '   {"op":"delete","no":N}',
    '   {"op":"move","no":N,"to":M}  (item N becomes the M-th item of the list)',
    '   Split an item = update it + add the other part with "after". Merge two items = update one + delete the other.',
    '4. "dept" MUST be copied exactly from the department list. If the user names a department that is not in the list, do not pick a similar one: make no operation for it and ask.',
    '5. "assignee" MUST be a name copied exactly from the people list; "" means the department default. If several people share that name, write "name@department".',
    '6. Dates are YYYY-MM-DD. Look weekdays and relative dates (下周三, 本周五, 月底, next Friday) up in the Calendar; do not work out weekdays yourself. "推迟一周 / 提前三天" shift the item\'s current date.',
    '7. Ask instead of guessing: when the instruction could mean more than one item and you cannot tell which, or it does not say what to change to (e.g. "推迟一下" without how long, "换个人" without who), make NO operations and put ONE short question in "ask", naming the candidate items. Use the conversation so far to resolve references like "那项 / 再往后推两天" before asking.',
    '8. Never invent numbers, names or dates. For a new task keep the user\'s own wording (do not add product names or details they did not say) and leave "standard" empty unless they gave one. When asked to make a text more specific, rewrite it with what is already known.',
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
    'Current items (no. | department | title | standard | due | assignee, "" = department default):',
    i.items,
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
