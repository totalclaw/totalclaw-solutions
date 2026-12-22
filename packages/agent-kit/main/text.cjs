/** Evidence helpers: a value only counts when its quote is literally in the source. */
const AR = '٠١٢٣٤٥٦٧٨٩';
const FA = '۰۱۲۳۴۵۶۷۸۹';
const digits = (s) => String(s || '').replace(/[٠-٩]/g, (c) => String(AR.indexOf(c))).replace(/[۰-۹]/g, (c) => String(FA.indexOf(c)));
const squash = (s) => digits(s).normalize('NFKC').toLowerCase().replace(/[\s​-‏‪-‮]+/g, ' ').trim();
const quoted = (quote, source) => { const q = squash(quote).replace(/^["'“”]+|["'“”]+$/g, ''); return q.length > 1 && squash(source).includes(q); };
const numbersIn = (s) => (digits(s).replace(/(\d)[,，](?=\d{3}\b)/g, '$1').match(/\d+(?:\.\d+)?/g) || []).map(Number);
const WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, dozen: 12, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, eighty: 80, hundred: 100, thousand: 1000 };
/** Number words of the languages customers really write in (Latin letters and Arabic). Ambiguous ones such as "do" are left out. */
const MORE = { oru: 1, randu: 2, moonnu: 3, naalu: 4, anchu: 5, ek: 1, teen: 3, chaar: 4, char: 4, paanch: 5, panch: 5, das: 10, bees: 20, isa: 1, isang: 1, dalawa: 2, dalawang: 2, tatlo: 3, tatlong: 3, apat: 4, lima: 5, limang: 5, wahid: 1, itnain: 2, thalatha: 3, arba3a: 4, khamsa: 5, 'واحد': 1, 'واحدة': 1, 'اثنين': 2, 'اثنان': 2, 'ثلاثة': 3, 'ثلاث': 3, 'أربعة': 4, 'اربعة': 4, 'خمسة': 5, 'خمس': 5, 'عشرة': 10, 'عشر': 10 };
const hasNumber = (n, s) => numbersIn(s).includes(n) || squash(s).split(/[^\p{L}\d]+/u).some((w) => WORDS[w] === n || MORE[w] === n);
const money = (n) => `AED ${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
module.exports = { digits, squash, quoted, numbersIn, hasNumber, money };
