// 方案自带词典（i18n/{en,ar,vi,ms}.json）：发布前校验 + 旧版安装器照常安装（不认识这个目录也不拒收）。
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { LocalSource, SolutionManager, digestDir } from '../packages/installer/src/index.mjs';
import { validateSolutionI18n } from '../tools/lib/i18n-dir.mjs';
import { SOLUTION_I18N_LIMITS } from '../tools/lib/solution-i18n.mjs';
import { manifest, tmp, write } from './helpers.mjs';

const DIST = { files: ['solution.json', 'CHANGELOG.md', 'dist/', 'i18n/'] };

function pkg(files, m = { distribution: DIST }) {
  const dir = tmp('tcsol-i18n-');
  for (const [name, content] of Object.entries(files)) write(join(dir, 'i18n', name), content);
  return { dir, m };
}

const good = { 'en.json': { 发送: 'Send', '共 {n} 条': '{n} items' }, 'ar.json': { 发送: 'إرسال', '共 {n} 条': '{n} عناصر' } };

test('没有 i18n 目录：不检查', () => {
  assert.deepEqual(validateSolutionI18n(tmp(), { distribution: DIST }), []);
});

test('合法词典通过', () => {
  const { dir, m } = pkg(good);
  assert.deepEqual(validateSolutionI18n(dir, m), []);
});

test('i18n/ 不在 distribution.files：客户端收不到，报错', () => {
  const { dir } = pkg(good);
  const errs = validateSolutionI18n(dir, { distribution: { files: ['solution.json', 'dist/'] } });
  assert.match(errs.join('\n'), /distribution\.files/);
});

test('只认 en / ar / vi / ms 四个文件', () => {
  const { dir, m } = pkg({ ...good, 'zh.json': { 发送: '发送' }, 'en-US.json': {} });
  const errs = validateSolutionI18n(dir, m).join('\n');
  assert.match(errs, /zh\.json/);
  assert.match(errs, /en-US\.json/);
});

test('坏词条：可执行标记、占位符不一致、非字符串、非中文 key、未转义 @', () => {
  const { dir, m } = pkg({
    'en.json': {
      发送: '<img src=x onerror=alert(1)>',
      '共 {n} 条': 'items',
      删除: 3,
      Settings: 'Hijacked',
      提及: 'Mention @bot',
    },
  });
  const errs = validateSolutionI18n(dir, m).join('\n');
  for (const re of [/可执行标记/, /占位符不一致/, /必须是字符串/, /中文原文/, /\{'@'\}/]) assert.match(errs, re);
});

test('四语 key 集合不一致、译文残留中文、文件不是 JSON、超体积', () => {
  const { dir, m } = pkg({
    'en.json': { 发送: 'Send', 取消: 'Cancel' },
    'ar.json': { 发送: 'إرسال 发送' },
    'vi.json': '{oops',
    'ms.json': `{"发送":"${'x'.repeat(SOLUTION_I18N_LIMITS.maxFileBytes)}"}`,
  });
  const errs = validateSolutionI18n(dir, m).join('\n');
  assert.match(errs, /ar\.json 比其它语言少 1 条/);
  assert.match(errs, /译文里还有中文/);
  assert.match(errs, /vi\.json：不是合法 JSON/);
  assert.match(errs, /ms\.json：\d+ 字节，超过/);
});

test('带 i18n/ 的包在安装器里照常安装（旧宿主只按文件清单下载校验，不认识目录也不拒收）', async () => {
  const repo = tmp('tcsol-i18n-repo-');
  const id = 'demo-i18n';
  const dir = join(repo, 'solutions', id);
  write(join(dir, 'solution.json'), manifest(id, '1.0.0'));
  write(join(dir, 'CHANGELOG.md'), '## 1.0.0\n');
  write(join(dir, 'i18n', 'en.json'), good['en.json']);
  const { files, treeDigest } = digestDir(dir);
  write(join(repo, 'index', `${id}.json`), { id, version: '1.0.0', treeDigest, files });
  write(join(repo, 'index.json'), {
    schemaVersion: 2,
    kind: 'solution-index',
    removed: [],
    items: [{ ...manifest(id, '1.0.0'), path: `solutions/${id}`, fileCount: files.length, size: 1, treeDigest, filesRef: `index/${id}.json` }],
  });
  const mgr = new SolutionManager({ root: tmp(), source: new LocalSource(repo), appVersion: '2.0.26', hostApi: 2 });
  assert.equal((await mgr.install(id)).status, 'installed');
  assert.ok(mgr.verify(id)[0].ok);
  const installed = join(mgr.root, mgr.get(id).activePath);
  assert.ok(existsSync(join(installed, 'i18n', 'en.json')));
  assert.deepEqual(JSON.parse(readFileSync(join(installed, 'i18n', 'en.json'), 'utf8')), good['en.json']);
});
