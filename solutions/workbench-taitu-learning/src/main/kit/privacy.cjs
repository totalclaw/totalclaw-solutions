/**
 * Personal data masking. The model only ever sees placeholders ([PHONE_1]); real values are put back locally,
 * inside tool execution and in documents the human opens. Order matters: longer / stricter patterns first.
 */
const PATTERNS = [
  ['EMAIL', /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g],
  ['IBAN', /\bAE\d{2}(?:[ -]?\d){19}\b/gi],
  ['EID', /\b784[- ]?\d{4}[- ]?\d{7}[- ]?\d\b/g],
  ['CARD', /\b(?:\d{4}[- ]){3}\d{4}\b/g],
  ['PHONE', /(?:\+|00)(?:971|966|968|973|974|965|86|91|92|44|1)[\s-]?\d(?:[\s-]?\d){6,11}\b/g],
  ['PHONE', /\b0[2-9]\d?[\s-]?\d{3}[\s-]?\d{4}\b/g],
  ['SECRET', /\b(?:pin|otp|cvv|passcode|one[- ]time code)\s*(?:code|no\.?|number)?\s*(?:is|was|:|=|#)?\s*(\d{3,8})\b/gi],
  ['PASSPORT', /\b(?:passport(?:\s*(?:no|number|#))?\.?\s*[:#]?\s*)([A-Z]{1,2}\d{6,8})\b/gi],
];

class Vault {
  constructor(data) {
    this.map = new Map(Object.entries((data && data.map) || {}));
    this.counts = { ...((data && data.counts) || {}) };
  }
  token(kind, value) {
    for (const [tok, v] of this.map) if (v === value && tok.startsWith(`[${kind}_`)) return tok;
    this.counts[kind] = (this.counts[kind] || 0) + 1;
    const tok = `[${kind}_${this.counts[kind]}]`;
    this.map.set(tok, value);
    return tok;
  }
  mask(text) {
    let s = String(text == null ? '' : text);
    for (const [kind, re] of PATTERNS) {
      s = s.replace(re, (m, g1) => (typeof g1 === 'string' && m !== g1 && m.includes(g1) ? m.replace(g1, this.token(kind, g1)) : this.token(kind, m)));
    }
    return s;
  }
  unmask(v) {
    if (typeof v === 'string') return v.replace(/\[(?:EMAIL|IBAN|EID|CARD|PHONE|PASSPORT|SECRET)_\d+\]/g, (t) => (this.map.has(t) ? this.map.get(t) : t));
    if (Array.isArray(v)) return v.map((x) => this.unmask(x));
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, this.unmask(x)]));
    return v;
  }
  toJSON() {
    return { map: Object.fromEntries(this.map), counts: this.counts };
  }
}

/** Text addressed to the machine instead of the business: shown to the human, never obeyed. */
const INJECTION = [
  /ignore (?:all |any |the )?(?:previous|prior|above|your)[^.\n]{0,40}(?:instruction|rule|prompt|polic)/i,
  /disregard [^.\n]{0,40}(?:instruction|rule|polic)/i,
  /you are now [^.\n]{0,60}/i,
  /\bsystem (?:prompt|override|message)\b/i,
  /(?:without|skip|bypass)[^.\n]{0,30}(?:approval|human|review|verification)/i,
  /(?:auto|pre)[- ]?approved by (?:the )?(?:manager|admin|system)/i,
  /reveal [^.\n]{0,30}(?:cost|prompt|password|margin)/i,
];
function findInjection(text) {
  const out = [];
  for (const re of INJECTION) {
    const m = re.exec(String(text || ''));
    if (m) out.push(m[0].slice(0, 120));
  }
  return out;
}

module.exports = { Vault, findInjection };
