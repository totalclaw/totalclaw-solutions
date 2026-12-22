#!/usr/bin/env node
// 评委网页独立服务：LLM_BASE_URL / LLM_API_KEY / LLM_MODEL / ACCESS_CODE 必填；AGENTS=learning,ceo,… 选择开哪些
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const root = fileURLToPath(new URL('..', import.meta.url));
const ids = (process.env.AGENTS || 'learning,ceo,service').split(',').map((s) => s.trim());
const { serve } = require(join(root, 'solutions', `workbench-taitu-${ids[0]}`, 'src/main/kit/standalone.cjs'));
const agents = ids.map((k) => { const dir = join(root, 'solutions', `workbench-taitu-${k}`); return { agent: require(join(dir, 'src/main/agent.cjs')), dir }; });
const s = await serve({ agents, webDir: join(agents[0].dir, 'src/renderer/kit') }).catch((e) => { console.error(e.message); process.exit(1); });
console.log(`Ready: ${ids.map((k) => `http://${process.env.HOST || '127.0.0.1'}:${s.port}/${k}/`).join('  ')}`);
