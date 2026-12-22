// 记忆与值守：ws 为预置的工作区；event 为到期事件 id，由智能体自己发起
const has = (c, m) => (c ? [] : [m]);
const S = (r) => r.state.plan?.sessions || [];
const course = { id: 'L1', title: 'Water: use it well', org: 'Sample School B', audience: 'teens_11_17', headcount: 24, language: 'en', dates: ['2027-01-11', '2027-01-13'], topics: ['water'], themes: ['water'], material: [], refresher: false };
export default [
  { id: 'm1', level: 'standard', title: 'Starts a refresher by itself', today: '2027-01-20', ws: { courses: [{ ...course, resultsIn: true }] }, event: 'L1-review7', outcome: 'done', expected: 'One 20 minute refresher on water, reviewed', check: (r) => [...has(S(r).length === 1 && S(r)[0].minutes <= 30, 'length'), ...has(S(r)[0]?.source_ids.every((x) => /water|F-/.test(x)), 'sources'), ...has(r.trigger?.type === 'watch', 'trigger')] },
  { id: 'm2', level: 'standard', title: 'Asks for missing results by itself', today: '2027-01-15', ws: { courses: [course] }, event: 'L1-results', outcome: 'needs_info', expected: 'Asks for totals', check: (r) => has(r.state.asked, 'not asked') },
  { id: 'm3', level: 'hard', title: 'Improvement against last time', today: '2027-01-25', ws: { courses: [{ ...course, topics: ['online'] , themes: ['online'] }], results: [{ org: 'Sample School B', topic: 'online', pct: 38, date: '2027-01-05' }] }, text: 'Sample School B, Grade 7, 24 students. Quiz online after the second lesson: 18 of 24 correct. Quiz water: 11 of 24 correct. Plan the next lesson in February 2027 before Ramadan.', outcome: 'done', expected: 'Online +37 points; next lesson on water', check: (r) => [...has(r.state.results?.topics.find((t) => t.topic === 'online')?.change_points === 37, 'points'), ...has(S(r).every((s) => s.source_ids.every((x) => /water|F-/.test(x))), 'topic')] },
];
