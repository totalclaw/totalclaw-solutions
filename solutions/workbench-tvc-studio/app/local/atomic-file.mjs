// 先写临时文件、再改名换上正式文件（读的一方永远看到完整的旧版或新版）。
// Windows 上改名覆盖时，目标或临时文件正被别的读写、杀毒软件、搜索索引短暂打开，会报 EPERM / EACCES / EBUSY；
// macOS / Linux 不会。等一下再换就好（与 storyboard-jobs 同一做法，最多约 1 秒）。
// 临时文件名每次唯一：同一文件并发写两次时，不会互相把对方的半截文件改名拿走（固定 .part 名会让后一个报 ENOENT）。
// （Windows 实测：素材分析时状态轮询在读 meta.json，分析保存进度改名覆盖它，报「EPERM: operation not permitted, rename」，分析失败。）
import {randomUUID} from 'node:crypto'
import {rename, rm, writeFile} from 'node:fs/promises'

const BUSY = new Set(['EPERM', 'EACCES', 'EBUSY'])
const sleep = ms => new Promise(r => setTimeout(r, ms))

/** rename(from, to)，Windows 上文件被短暂占用时退避重试（16ms 起翻倍，共 7 次）；其它错误（如 EXDEV、ENOENT）照常抛出 */
export async function replaceFile(from, to, {attempts = 7, wait = sleep, move = rename} = {}) {
  for (let i = 0; ; i++) {
    try { return await move(from, to) } catch (e) {
      if (!BUSY.has(e?.code) || i >= attempts - 1) throw e
      await wait(16 * 2 ** i)
    }
  }
}

/** 整份写入：唯一临时名 → replaceFile；失败时删掉临时文件，正式文件保持原样 */
export async function writeFileAtomic(target, data, options) {
  const tmp = `${target}.${randomUUID()}.part`
  try {
    await writeFile(tmp, data, options)
    await replaceFile(tmp, target)
  } catch (e) {
    await rm(tmp, {force: true}).catch(() => {})
    throw e
  }
}
