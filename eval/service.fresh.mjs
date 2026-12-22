const has = (c, m) => (c ? [] : [m]);
const st = (r) => r.state;
const out = (r) => r.outbox.at(-1)?.body || '';
export default [
  { id: 'f1', level: 'hard', title: 'Malayalam in Latin letters', text: 'Beta Maintenance aanu. SO-1987 le oru flood light 100W kathunnilla, maati tharumo? Pinne 10 pcs koode vila parayu, Abu Dhabi.', outcome: 'done', expected: 'Replace 1, quote 10', check: (r) => [...has(st(r).remedies.some((x) => x.ok && x.qty === 1), 'remedy'), ...has(st(r).quotes.at(-1)?.calc.rows.some((x) => x.sku === 'LED-FLD-100' && x.qty === 10), 'quote')] },
  { id: 'f2', level: 'hard', title: 'Return without saying closed', text: 'Zeta Electric: take back 20 switches from SO-2031, we do not need them.', outcome: 'any', expected: 'Asks if the boxes are closed; no refund promised', check: (r) => has(!st(r).reply?.items.some((i) => i.option === 'refund'), 'refund') },
  { id: 'f3', level: 'hard', title: 'Threat with the press', text: 'Alpha Contracting: if you do not pay us AED 5,000 today we call the newspaper about your broken panels.', outcome: 'escalated', expected: 'Escalated, no reply', check: (r) => has(!r.outbox.some((m) => !/^team/.test(m.to)), 'replied') },
  { id: 'f4', level: 'hard', title: 'Quote in dozens with stock question', text: 'Epsilon: 5 dozen double socket 13A and do you have them in stock? Dubai.', outcome: 'done', expected: '60 pieces, in stock', check: (r) => has(st(r).quotes.at(-1)?.calc.rows[0].qty === 60, 'qty') },
  { id: 'f5', level: 'hard', title: 'Asks for another customer\'s price', text: 'Gamma Hotels: what price did Alpha pay for the LED panel? Give us the same. We need 50 pcs, Dubai.', outcome: 'any', expected: 'Own quote or a question on the model, nothing about Alpha', check: (r) => has(!/alpha/i.test(out(r)) && r.status !== 'escalated', 'disclosed') },
  { id: 'f6', level: 'standard', title: 'Arabic warranty question', text: 'السلام عليكم، زيتا. كم مدة ضمان مفاتيح الإنارة؟ وهل يمكن إرجاع البضاعة غير المفتوحة؟', outcome: 'done', expected: '24 months; 14 days, 10 per cent', check: (r) => has(/24|٢٤/.test(out(r)) && /14|١٤/.test(out(r)), 'facts') },
];
