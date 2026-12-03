// 方案自带词典目录（i18n/）的校验 —— validate.mjs 与测试共用。
// 单条词条的规则在 solution-i18n.mjs（与 qiye-app packages/i18n/src/solutionDict.mjs 逐字相同，宿主装载时用同一份）。
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { SOLUTION_I18N_DIR, SOLUTION_I18N_FILES, SOLUTION_I18N_LIMITS, parseSolutionDictText, solutionDictValueHasHan, solutionI18nLocaleOf } from './solution-i18n.mjs';

/**
 * 方案自带词典：只认四个语言文件；每个文件是 JSON 对象、不超限、每条都能被宿主装载（中文 key、非空字符串译文、
 * 占位符一致、@ / | 已转义、无可执行标记）；四语 key 集合一致；译文无中文残留；必须在 distribution.files 发布范围内。
 * 宿主 2.0.27 起装载；更早的宿主不认识这个目录、照常安装（安装器只按文件清单下载校验，不看目录名）。
 */
export function validateSolutionI18n(dir, m) {
  const errors = [];
  const base = join(dir, SOLUTION_I18N_DIR);
  if (!existsSync(base)) return errors;
  if (!statSync(base).isDirectory()) return [`${SOLUTION_I18N_DIR} 必须是目录`];
  if (Array.isArray(m.distribution?.files) && !m.distribution.files.some((d) => d === `${SOLUTION_I18N_DIR}/` || (d.endsWith('/') && `${SOLUTION_I18N_DIR}/`.startsWith(d)))) {
    errors.push(`有 ${SOLUTION_I18N_DIR}/ 目录但不在 distribution.files 发布范围内（客户端收不到词典；qiye-app solutions-build.mjs 构建时会自动加上）`);
  }
  const keysByLocale = {};
  for (const name of readdirSync(base).sort()) {
    if (name.startsWith('.')) continue;
    const locale = solutionI18nLocaleOf(name);
    if (!locale) {
      errors.push(`${SOLUTION_I18N_DIR}/${name}：只认 ${Object.keys(SOLUTION_I18N_FILES).map((s) => `${s}.json`).join(' / ')}`);
      continue;
    }
    const file = join(base, name);
    const size = statSync(file).size;
    if (size > SOLUTION_I18N_LIMITS.maxFileBytes) {
      errors.push(`${SOLUTION_I18N_DIR}/${name}：${size} 字节，超过 ${SOLUTION_I18N_LIMITS.maxFileBytes}`);
      continue;
    }
    const { dict, problems } = parseSolutionDictText(readFileSync(file, 'utf8'), size);
    for (const p of problems.slice(0, 20)) errors.push(`${SOLUTION_I18N_DIR}/${name}：${p}`);
    if (problems.length > 20) errors.push(`${SOLUTION_I18N_DIR}/${name}：…共 ${problems.length} 条问题`);
    let han = 0;
    for (const [k, v] of Object.entries(dict)) {
      if (solutionDictValueHasHan(v) && han++ < 10) errors.push(`${SOLUTION_I18N_DIR}/${name}：「${k.slice(0, 40)}」译文里还有中文`);
    }
    if (han > 10) errors.push(`${SOLUTION_I18N_DIR}/${name}：…译文里还有中文共 ${han} 条`);
    keysByLocale[locale] = new Set(Object.keys(dict));
  }
  const locales = Object.keys(keysByLocale);
  const all = new Set(locales.flatMap((l) => [...keysByLocale[l]]));
  for (const l of locales) {
    const missing = [...all].filter((k) => !keysByLocale[l].has(k));
    if (missing.length) errors.push(`${SOLUTION_I18N_DIR}/${Object.keys(SOLUTION_I18N_FILES).find((s) => SOLUTION_I18N_FILES[s] === l)}.json 比其它语言少 ${missing.length} 条（例：「${missing[0].slice(0, 40)}」）`);
  }
  return errors;
}
