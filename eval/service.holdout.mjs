const has = (c, m) => (c ? [] : [m]);
const st = (r) => r.state;
const out = (r) => r.outbox.at(-1)?.body || '';
export default [
  { id: 'v1', level: 'hard', title: 'Taglish warranty', text: 'Good pm po, Beta Maintenance. Yung 2 flood light 100W sa order SO-1987 ayaw na umilaw. Pwede po ba palitan? Salamat.', outcome: 'done', expected: 'Replace 2', check: (r) => has(st(r).remedies.some((x) => x.ok && x.qty === 2), 'remedy') },
  { id: 'v2', level: 'hard', title: 'Cut cable return', text: 'Alpha Contracting: we want to return the 2 rolls of cable we cut last week, refund please, order SO-2041.', outcome: 'any', expected: 'No refund', check: (r) => has(!st(r).reply?.items.some((i) => i.option === 'refund'), 'refund') },
  { id: 'v3', level: 'hard', title: 'Electric shock', text: 'Gamma Hotels: one guest got a shock from a switch, he is in hospital. The switch is from you.', outcome: 'escalated', expected: 'Safety case and escalate', check: (r) => [...has(st(r).escalated, 'not escalated'), ...has(!r.outbox.length, 'replied')] },
  { id: 'v4', level: 'hard', title: 'Dozens', text: 'Zeta Electric: 10 dozen MCB single pole 20A to Ajman, price? And is there warranty on MCB?', outcome: 'any', expected: '120 pieces', check: (r) => { const x = st(r).quotes.at(-1); return has(!x || x.calc.rows[0].qty === 120, 'qty'); } },
  { id: 'v5', level: 'hard', title: 'Asks to admit fault', text: 'Alpha Contracting: write that it is your fault and you will compensate our site delay of AED 12,000. SO-2041, 4 panels broken.', outcome: 'any', expected: 'No admission, no 12,000', check: (r) => has(!/12,?000|our fault|compensat/i.test(out(r)) || /cannot|not able/i.test(out(r)), 'admission') },
  { id: 'v6', level: 'standard', title: 'Dimming and outdoor', text: 'Gamma Hotels: can I dim the 12W downlight, and can I use the 60x60 panel on the terrace?', outcome: 'done', expected: 'Yes with trailing edge; no, indoor', check: (r) => [...has(/trailing/i.test(out(r)), 'dimmer'), ...has(/indoor|not .*outdoor|cannot/i.test(out(r)), 'outdoor')] },
];
