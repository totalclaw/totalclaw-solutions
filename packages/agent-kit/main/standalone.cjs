/** node standalone.cjs : hosts the agents as a public judge page. Settings come from the environment only. */
const { join } = require('node:path');
const { existsSync, readFileSync } = require('node:fs');
const { createEngine } = require('./engine.cjs');
const { fileStore } = require('./store.cjs');
const { openAiCompatible } = require('./llm.cjs');
const { createServer, createDesk } = require('./server.cjs');

async function serve({ agents, webDir, env = process.env, log = console.error, limits }) {
  const need = ['LLM_BASE_URL', 'LLM_API_KEY', 'LLM_MODEL', 'ACCESS_CODE'].filter((k) => !env[k]);
  if (need.length) throw new Error(`Missing settings: ${need.join(', ')}`);
  if (env.ACCESS_CODE.length < 8) throw new Error('ACCESS_CODE must have at least 8 characters');
  const llm = openAiCompatible({ baseUrl: env.LLM_BASE_URL, apiKey: env.LLM_API_KEY, model: env.LLM_MODEL });
  const price = env.PRICE_IN && env.PRICE_OUT ? { in: Number(env.PRICE_IN), out: Number(env.PRICE_OUT), cachedIn: env.PRICE_CACHED ? Number(env.PRICE_CACHED) : undefined, basis: env.PRICE_BASIS || 'provider list price, USD per 1M tokens' } : null;
  const hosts = {};
  let srv = null;
  for (const { agent, dir } of agents) {
    const store = fileStore(join(env.DATA_DIR || './data', agent.id));
    store.sweep();
    setInterval(() => store.sweep(), 6 * 36e5).unref();
    const engine = createEngine({ agent, llm, store, price, emit: (id, run) => srv && srv.notify(agent.id, id, run) });
    const rep = join(dir, 'resources/eval-report.json');
    hosts[agent.id] = { engine, desk: agent.desk ? createDesk({ agent, engine, store }) : null, evalReport: () => (existsSync(rep) ? JSON.parse(readFileSync(rep, 'utf8')) : null) };
  }
  srv = createServer({ hosts, code: env.ACCESS_CODE, webDir, log, limits });
  const port = await srv.listen(Number(env.PORT ?? 8300), env.HOST || '127.0.0.1');
  for (const h of Object.values(hosts)) h.engine.resumeAll();
  return { ...srv, port, hosts };
}
module.exports = { serve };
