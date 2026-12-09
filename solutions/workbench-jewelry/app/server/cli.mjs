import {execFile, spawn} from 'node:child_process'
import {createHash} from 'node:crypto'
import {existsSync, readFileSync} from 'node:fs'
import {homedir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const name = process.platform === 'win32' ? 'libtv.exe' : 'libtv'
const localConfig = join(process.env.FORMA_LOCAL_DIR || join(root, '.local'), 'cli-path.txt')
const candidates = [process.env.LIBTV_CLI, existsSync(localConfig) && readFileSync(localConfig, 'utf8').trim(),
  join(root, name), join(homedir(), '.libtv', name)]
const binary = candidates.find(path => path && existsSync(path)) || name
export function problem(message, status = 400) { return Object.assign(new Error(message), {status}) }
export function accountHeaders(account,env) {
  const file=join(env.LIBTV_CONFIG_DIR || join(homedir(),'.libtv'),'credentials.json')
  let saved={}
  try {if (existsSync(file)) saved=JSON.parse(readFileSync(file,'utf8')) || {}} catch {throw problem('无法读取本机 LibTV 登录信息，请重新连接账号。',401)}
  const token=env.LIBTV_TOKEN?.trim() || saved.usertoken
  if (!token) throw problem('请重新连接创建该项目的 LibTV 账号。',401)
  const same=token===saved.usertoken, team=Number(account.team)
  if (!Number.isSafeInteger(team) || team<0 || (same && (
    (saved.useruuid && createHash('sha256').update(String(saved.useruuid)+'/'+account.team).digest('hex')!==account.owner) ||
    (saved.activeTeamId!=null && Number(saved.activeTeamId)!==team)))) {
    throw problem('LibTV 账号或团队已切换，请重新选择项目。',403)
  }
  return {token,...(same && saved.webid ? {webid:saved.webid} : {}),
    'X-from-client':'cli','x-language':'zh','Content-Type':'application/json'}
}
function cliProblem(err, output) {
  if (err.code === 'ENOENT') return problem('未找到 LibTV CLI。请将官方 libtv 程序放到启动器旁，或设置 LIBTV_CLI 后重新启动。', 503)
  if (/未登录|登录已过期|凭据|credentials|login required|not logged|401/i.test(output)) return problem('请先连接自己的 LibTV 账号。', 401)
  if (/1200000136|(?:余额|积分|算力|额度)不足|insufficient\s+(?:credits?|balance)/i.test(output)) return problem('LibTV 可用积分不足，请核对当前账号的额度。', 402)
  if (/参数校验|不支持|invalid.*(quality|resolution|ratio|model)/i.test(output)) return problem('LibTV 未接受本次生成的模型参数，请检查 CLI 版本和画布中的节点设置。', 422)
  return problem('LibTV 未能完成此操作，请检查账号、网络或对应画布中的任务状态。', 502)
}
export function run(args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = execFile(binary, args, {windowsHide:true, shell:false, encoding:'utf8', env:options.env || process.env,
      timeout:options.timeout || 65000, maxBuffer:12 * 1024 * 1024}, (err, out, stderr) => {
      if (err) {const e = cliProblem(err, stderr + out); e.detail = String(stderr + out).slice(-2000); return reject(e)}
      if (args[0] === 'download') return resolve({})
      try { return resolve(JSON.parse(out.trim())) } catch {}
      try { return resolve(JSON.parse(out.trim().split(/\r?\n/).at(-1))) } catch {}
      reject(problem('LibTV 返回了无法识别的结果，请检查 CLI 版本。', 502))
    })
    child.stdin.end()
  })
}
const loginAttempts = new Map()
export function login(key, env) {
  if (loginAttempts.has(key)) return loginAttempts.get(key)
  const attempt = new Promise((resolve, reject) => {
    const child = spawn(binary, ['login','web'], {env, windowsHide:true, stdio:['ignore','pipe','pipe']})
    let buffer = ''
    const timer = setTimeout(() => child.kill(), 300000)
    const inspect = data => {
      buffer = (buffer + data.toString()).slice(-12000)
      const match = buffer.match(/https:\/\/(?:www\.)?liblib\.tv\/[^\s<>"\x1b]+/)
      if (!match) return
      try {
        const url = new URL(match[0])
        const callback = new URL(url.searchParams.get('callback_url'))
        if (callback.protocol === 'http:' && ['127.0.0.1','localhost'].includes(callback.hostname)) resolve({url:url.href})
      } catch {}
    }
    child.stdout.on('data', inspect)
    child.stderr.on('data', inspect)
    child.on('error', err => {clearTimeout(timer);loginAttempts.delete(key);reject(cliProblem(err,''))})
    child.on('close', code => {clearTimeout(timer);loginAttempts.delete(key);code === 0 ? resolve({ready:true}) : reject(problem('LibTV 授权已结束，可以重新连接。', 401))})
  })
  loginAttempts.set(key, attempt)
  return attempt
}
