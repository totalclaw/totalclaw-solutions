/** 泰途AI 社区学堂 主进程入口（hostApi 2）。模型走宿主通道；只有本文件能 require host: 模块。 */
const agent = require('./agent.cjs');
const { bind } = require('./kit/solution.cjs');

function hostLlm(ctx) {
  const deps = ctx.host && ctx.host.deps;
  if (!deps) return null;
  try {
    const { createWorkbenchLlm } = require('host:apps/desktop-shell/src/main/services/workbenchLlm.ts');
    const wl = createWorkbenchLlm(deps, { logTag: 'taitu-learning', moduleModel: () => '' });
    return (prompt) => wl.llm('taitu-learning', prompt, 120_000, { responseLocale: 'en-US' });
  } catch (e) {
    ctx.log.warn(`宿主模型模块不可用：${e.message}`);
    return null;
  }
}

async function saveDialog(name) {
  const { dialog, app } = require('electron');
  const { join } = require('node:path');
  const r = await dialog.showSaveDialog({ defaultPath: join(app.getPath('downloads'), name) });
  return r.canceled ? null : r.filePath;
}

module.exports = bind({ agent, dataDir: 'taitu-learning', hostLlm, saveDialog });
