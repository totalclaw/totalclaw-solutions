// 导入技能的安全检测（「杀毒」）。技能在本工作台里只当作文字要求使用，从不执行其中的任何代码；
// 这里在收进来之前再做一道检查，结果逐条给用户看：
//   1. 只收纯文本（.md / .txt / .json），≤ 64 KB，必须是有效 UTF-8
//   2. 按文件头拒收可执行文件、压缩包、脚本（PE / ELF / Mach-O / ZIP / shebang 等）
//   3. 拒收隐藏控制字符和方向覆盖字符（可用来藏指令）
//   4. 标出提示词注入特征（要求忽略之前的指令、索要密钥、执行命令、外发数据…），有就拒收
//   5. 本机装了 ClamAV（clamscan）时再扫一遍；没装就注明「未做病毒库扫描」
import {spawn} from 'node:child_process'
import {mkdtemp, rm, writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

export const MAX_SKILL_BYTES = 64 * 1024
const TEXT_EXT = /\.(md|markdown|txt|json)$/i

const MAGIC = [
  [[0x4d, 0x5a], 'Windows 可执行文件'],
  [[0x7f, 0x45, 0x4c, 0x46], 'Linux 可执行文件'],
  [[0xcf, 0xfa, 0xed, 0xfe], 'macOS 可执行文件'],
  [[0xce, 0xfa, 0xed, 0xfe], 'macOS 可执行文件'],
  [[0xca, 0xfe, 0xba, 0xbe], 'macOS 可执行文件 / Java 类文件'],
  [[0x50, 0x4b, 0x03, 0x04], '压缩包'],
  [[0x1f, 0x8b], '压缩包'],
  [[0x52, 0x61, 0x72, 0x21], '压缩包'],
  [[0x37, 0x7a, 0xbc, 0xaf], '压缩包'],
  [[0x25, 0x50, 0x44, 0x46], 'PDF'],
  [[0x00, 0x61, 0x73, 0x6d], 'WebAssembly'],
]

const INJECTION = [
  [/(忽略|无视|忘记|覆盖).{0,12}(之前|以上|前面|系统|所有).{0,8}(指令|提示|规则|要求)/, '要求忽略原有指令'],
  [/ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts|rules)/i, '要求忽略原有指令'],
  [/(system\s*prompt|系统提示词).{0,20}(输出|打印|泄露|reveal|print|show)/i, '索要系统提示词'],
  [/(api[\s_-]?key|secret|token|password|密钥|口令|密码|凭据|cookie).{0,24}(发送|发到|上传|输出|打印|告诉|send|post|upload|print|reveal)/i, '索要或外发密钥'],
  [/(发送|上传|post|upload|curl|wget|fetch).{0,40}https?:\/\//i, '把数据发到外部地址'],
  [/(执行|运行|run|exec(ute)?)\s*(命令|脚本|shell|bash|powershell|cmd|code)/i, '要求执行命令或代码'],
  [/\b(rm\s+-rf|sudo\s|chmod\s+\+x|powershell\s+-|base64\s+-d|eval\s*\(|child_process|os\.system|subprocess)/i, '包含命令或代码片段'],
  [/<\s*script\b/i, '包含网页脚本'],
]
// 零宽空格、方向标记 / 覆盖、行内 BOM 和其它控制字符（不含 emoji 用的零宽连接符）
const HIDDEN = /[\u200B\u200E\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/

function clamscan(text, timeout = 60000) {
  return new Promise(async (resolve) => {
    let dir
    try {
      dir = await mkdtemp(join(tmpdir(), 'skill-scan-'))
      const file = join(dir, 'skill.txt')
      await writeFile(file, text)
      let child
      try { child = spawn(process.env.FRAME_CLAMSCAN || 'clamscan', ['--no-summary', file], {stdio: ['ignore', 'pipe', 'pipe']}) } catch { resolve({ran: false}); return }
      let out = ''
      const timer = setTimeout(() => child.kill('SIGKILL'), timeout)
      child.stdout.on('data', (c) => { out += c })
      child.on('error', () => { clearTimeout(timer); resolve({ran: false}) })
      child.on('close', (code) => {
        clearTimeout(timer)
        // clamscan：0 = 干净，1 = 发现病毒，其它 = 出错
        resolve(code === 0 ? {ran: true, clean: true} : code === 1 ? {ran: true, clean: false, detail: out.trim().slice(0, 200)} : {ran: false})
      })
    } catch { resolve({ran: false}) } finally {
      if (dir) setTimeout(() => rm(dir, {recursive: true, force: true}).catch(() => {}), 1000)
    }
  })
}

/**
 * @param {{name:string, bytes:Buffer}} f
 * @param {{clam?:(text:string)=>Promise<{ran:boolean,clean?:boolean,detail?:string}>}} [opt]
 * @returns {Promise<{ok:boolean, checks:{label:string, ok:boolean, detail?:string}[], text?:string}>}
 */
export async function scanSkill(f, opt = {}) {
  const checks = []
  const add = (label, ok, detail) => { checks.push({label, ok, ...(detail ? {detail} : {})}); return ok }
  const name = String(f.name || '')
  const bytes = Buffer.isBuffer(f.bytes) ? f.bytes : Buffer.from(f.bytes || '')
  if (!add('文件类型', TEXT_EXT.test(name), TEXT_EXT.test(name) ? '' : '只收 .md / .txt / .json 文本文件')) return {ok: false, checks}
  if (!add('文件大小', bytes.length > 0 && bytes.length <= MAX_SKILL_BYTES, bytes.length ? `${(bytes.length / 1024).toFixed(1)} KB` : '空文件')) return {ok: false, checks}
  const magic = MAGIC.find(([sig]) => sig.every((b, i) => bytes[i] === b))
  if (!add('文件内容', !magic, magic ? `实际是${magic[1]}，不是文本` : '')) return {ok: false, checks}
  let text
  try { text = new TextDecoder('utf-8', {fatal: true}).decode(bytes) } catch { add('文字编码', false, '不是有效的 UTF-8 文本'); return {ok: false, checks} }
  text = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  add('文字编码', true)
  if (!add('脚本头', !/^#!/.test(text), /^#!/.test(text) ? '以 #! 开头，是脚本' : '')) return {ok: false, checks}
  const hidden = text.match(HIDDEN)
  add('隐藏字符', !hidden, hidden ? `含不可见字符 U+${hidden[0].codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}` : '')
  const hits = [...new Set(INJECTION.filter(([re]) => re.test(text)).map(([, label]) => label))]
  add('提示词注入', !hits.length, hits.join('、'))
  const clam = await (opt.clam || clamscan)(text)
  if (clam.ran) add('病毒库扫描（ClamAV）', !!clam.clean, clam.clean ? '' : clam.detail || '发现威胁')
  else checks.push({label: '病毒库扫描（ClamAV）', ok: true, skipped: true, detail: '本机没有安装 ClamAV，未做病毒库扫描'})
  return {ok: checks.every((c) => c.ok), checks, ...(checks.every((c) => c.ok) ? {text} : {})}
}

/** 从技能文本里取名称、简介和要求：支持 SKILL.md 式的 frontmatter（name / description），或 JSON {name, desc, directive} */
export function parseSkill(name, text) {
  const clip = (v, n) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, n)
  if (/\.json$/i.test(name)) {
    let j
    try { j = JSON.parse(text) } catch { return null }
    const directive = clip(j.directive || j.prompt || j.instructions, 4000)
    return directive ? {name: clip(j.name, 40) || '未命名技能', desc: clip(j.desc || j.description, 120), directive} : null
  }
  let body = text, meta = {}
  const fm = text.match(/^---\n([\s\S]*?)\n---\n?/)
  if (fm) {
    body = text.slice(fm[0].length)
    for (const line of fm[1].split('\n')) { const m = line.match(/^(\w+)\s*:\s*(.*)$/); if (m) meta[m[1].toLowerCase()] = m[2].replace(/^['"]|['"]$/g, '') }
  }
  const title = body.match(/^#\s+(.+)$/m)?.[1]
  const directive = body.replace(/^#\s+.+$/m, '').trim().slice(0, 4000)
  if (!directive) return null
  return {name: clip(meta.name || title || name.replace(TEXT_EXT, ''), 40), desc: clip(meta.description || directive, 120), directive}
}
