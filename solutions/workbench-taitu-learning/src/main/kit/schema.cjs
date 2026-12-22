/** Tiny argument validator. spec: { field: 'string' | 'number' | 'integer' | 'boolean' | 'date' | 'time' | {type, required, enum, of, fields, min, max, desc} } */
function norm(spec) {
  return typeof spec === 'string' ? { type: spec.replace(/\?$/, ''), required: !spec.endsWith('?') } : { required: true, ...spec };
}
function check(value, spec, path, errors) {
  const s = norm(spec);
  if (value === undefined || value === null || value === '') {
    if (s.required !== false) errors.push(`${path} is required`);
    return value === '' ? null : value;
  }
  switch (s.type) {
    case 'string':
      if (typeof value !== 'string') return void errors.push(`${path} must be a string`);
      if (s.enum && !s.enum.includes(value)) errors.push(`${path} must be one of ${s.enum.join(' | ')}`);
      if (value.length > (s.max || 4000)) errors.push(`${path} is too long`);
      return value;
    case 'number':
    case 'integer': {
      const n = typeof value === 'string' && /^-?\d+(\.\d+)?$/.test(value.trim()) ? Number(value) : value;
      if (typeof n !== 'number' || !Number.isFinite(n)) return void errors.push(`${path} must be a number`);
      if (s.type === 'integer' && !Number.isInteger(n)) errors.push(`${path} must be a whole number`);
      if (s.min !== undefined && n < s.min) errors.push(`${path} must be >= ${s.min}`);
      if (s.max !== undefined && n > s.max) errors.push(`${path} must be <= ${s.max}`);
      return n;
    }
    case 'boolean':
      if (typeof value !== 'boolean') errors.push(`${path} must be true or false`);
      return value;
    case 'date':
      if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(`${value}T00:00:00Z`)) || new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) !== value) errors.push(`${path} must be a real date YYYY-MM-DD`);
      return value;
    case 'time':
      if (typeof value !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) errors.push(`${path} must be HH:MM (24h)`);
      return value;
    case 'array': {
      if (!Array.isArray(value)) return void errors.push(`${path} must be a list`);
      if (s.min !== undefined && value.length < s.min) errors.push(`${path} needs at least ${s.min} item(s)`);
      if (value.length > (s.max || 40)) errors.push(`${path} has too many items`);
      return value.slice(0, 60).map((v, i) => check(v, s.of || 'string', `${path}[${i}]`, errors));
    }
    case 'object':
      return checkObject(value, s.fields || {}, path, errors);
    default:
      return value;
  }
}
function checkObject(value, fields, path, errors) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return void errors.push(`${path || 'args'} must be an object`);
  const out = {};
  for (const [k, spec] of Object.entries(fields)) {
    const v = check(value[k], spec, path ? `${path}.${k}` : k, errors);
    if (v !== undefined) out[k] = v;
  }
  for (const k of Object.keys(value)) if (!(k in fields)) errors.push(`${path ? `${path}.` : ''}${k} is not a parameter`);
  return out;
}
function validate(args, fields) {
  const errors = [];
  const value = checkObject(args || {}, fields || {}, '', errors);
  return { value, errors };
}
function describe(fields) {
  const one = (spec) => {
    const s = norm(spec);
    let t = s.type;
    if (s.enum) t = s.enum.map((e) => `"${e}"`).join('|');
    if (s.type === 'array') t = `[${one(s.of || 'string')}]`;
    if (s.type === 'object') t = describe(s.fields || {});
    return `${t}${s.required === false ? '?' : ''}${s.desc ? ` /*${s.desc}*/` : ''}`;
  };
  return `{${Object.entries(fields || {}).map(([k, v]) => `${k}: ${one(v)}`).join(', ')}}`;
}
module.exports = { validate, describe };
