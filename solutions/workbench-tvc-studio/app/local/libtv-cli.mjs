// 官方 LibTV CLI：找不到就按官方一键安装脚本的做法自动装到 ~/.libtv（LIBTV_CLI_INSTALL_DIR 可改）。
// 不依赖 PowerShell / curl / unzip：版本号取官方 activity 接口，按平台下载官方 zip，用 zlib 解出 libtv 可执行文件。
// 见 resources/skills/libtv-cli/scripts/install.md。
import {existsSync} from 'node:fs'
import {chmod, mkdir, rm, writeFile} from 'node:fs/promises'
import {homedir} from 'node:os'
import {join} from 'node:path'
import * as zlib from 'node:zlib'
import {replaceFile} from './atomic-file.mjs'

const VERSION_URL='https://api2.liblib.art/api/www/landing-activities/getById?id=240'
const ZIP_BASE='https://liblibai-web-static.liblib.cloud/cli'
const VERSION_RE=/^\d+(\.\d+){1,3}$/

const fail=(message,status=503)=>Object.assign(new Error(message),{status})

export function exeName(platform=process.platform){return platform==='win32'?'libtv.exe':'libtv'}

/** 官方安装脚本按平台取的 zip 名；不支持的平台返回 '' */
export function libtvZipName(platform=process.platform,arch=process.arch){
  if(platform==='win32')return arch==='arm64'?'libtv-windows-arm64.zip':'libtv-windows-amd64.zip'
  if(platform==='darwin')return arch==='arm64'?'libtv-macos-arm64.zip':'libtv-macos-x64.zip'
  if(platform==='linux')return arch==='arm64'?'libtv-linux-arm64.zip':arch==='x64'?'libtv-linux-x64.zip':''
  return ''
}

/** 从 zip 里取出 libtv（或 libtv.exe）的内容。只认中央目录，支持存储 / deflate 两种方式 */
export function extractLibtv(zip,name){
  let eocd=-1
  for(let i=zip.length-22;i>=Math.max(0,zip.length-22-65535);i--)if(zip.readUInt32LE(i)===0x06054b50){eocd=i;break}
  if(eocd<0)throw fail('LibTV CLI 安装包不完整，请重试。',502)
  const count=zip.readUInt16LE(eocd+10)
  let at=zip.readUInt32LE(eocd+16)
  for(let n=0;n<count;n++){
    if(zip.readUInt32LE(at)!==0x02014b50)break
    const method=zip.readUInt16LE(at+10),crc=zip.readUInt32LE(at+16),size=zip.readUInt32LE(at+20),raw=zip.readUInt32LE(at+24)
    const nameLen=zip.readUInt16LE(at+28),extraLen=zip.readUInt16LE(at+30),commentLen=zip.readUInt16LE(at+32),local=zip.readUInt32LE(at+42)
    const file=zip.subarray(at+46,at+46+nameLen).toString('utf8')
    at+=46+nameLen+extraLen+commentLen
    if(file.split('/').at(-1)!==name)continue
    if(zip.readUInt32LE(local)!==0x04034b50)break
    const start=local+30+zip.readUInt16LE(local+26)+zip.readUInt16LE(local+28)
    const body=zip.subarray(start,start+size)
    const out=method===0?Buffer.from(body):method===8?zlib.inflateRawSync(body):null
    if(!out)throw fail('LibTV CLI 安装包格式不支持，请重试。',502)
    if(out.length!==raw||(typeof zlib.crc32==='function'&&zlib.crc32(out)!==crc))throw fail('LibTV CLI 安装包校验失败，请重试。',502)
    return out
  }
  throw fail('LibTV CLI 安装包里没有找到可执行文件。',502)
}

/**
 * @param {object} o
 * @param {string} o.work  工作目录（老版本把 CLI 放这里）
 * @param {string} [o.preferred]  显式指定的路径（FRAME_LIBTV_CLI）
 * @param {string} [o.installDir]  安装目录，默认 LIBTV_CLI_INSTALL_DIR 或 ~/.libtv
 */
export function libtvCli({work,preferred=process.env.FRAME_LIBTV_CLI||'',installDir=process.env.LIBTV_CLI_INSTALL_DIR||join(homedir(),'.libtv'),fetchFn=globalThis.fetch,platform=process.platform,arch=process.arch,exists=existsSync}={}){
  const exe=exeName(platform)
  const target=join(installDir,exe)
  const candidates=[preferred,work&&join(work,exe),target].filter(Boolean)
  let installing=null
  const find=()=>candidates.find(p=>exists(p))||''

  async function install(){
    const zipName=libtvZipName(platform,arch)
    if(!zipName)throw fail('这台电脑的系统暂不支持官方 LibTV CLI。')
    let version=''
    try{
      const res=await fetchFn(VERSION_URL,{signal:AbortSignal.timeout(20000)})
      const body=await res.json()
      version=String(JSON.parse(body?.data?.linkUrl||'{}').version||'')
    }catch{}
    if(!VERSION_RE.test(version))throw fail('暂时取不到 LibTV CLI 的最新版本，请检查网络后重试。')
    let zip
    try{
      const res=await fetchFn(`${ZIP_BASE}/${version}/${zipName}`,{signal:AbortSignal.timeout(300000)})
      if(!res.ok)throw new Error(String(res.status))
      zip=Buffer.from(await res.arrayBuffer())
    }catch{throw fail('LibTV CLI 下载失败，请检查网络后重试。')}
    const bin=extractLibtv(zip,exe)
    await mkdir(installDir,{recursive:true})
    const tmp=target+'.'+process.pid+'.tmp'
    try{
      await writeFile(tmp,bin,{mode:0o755})
      await chmod(tmp,0o755)
      await replaceFile(tmp,target)
    }catch(err){
      await rm(tmp,{force:true}).catch(()=>{})
      throw fail(err.code==='EBUSY'||err.code==='EPERM'?'LibTV CLI 正在被占用，没能装好，请关掉正在用它的窗口后重试。':'LibTV CLI 没能写入 '+installDir+'，请检查目录权限。')
    }
    return target
  }

  return {
    /** 现在能用的 CLI 路径；没有返回 '' */
    find,
    /** 能用就直接返回路径；没有就自动装（同一时间只装一次） */
    async ensure(){
      const found=find()
      if(found)return found
      installing||=install().finally(()=>{installing=null})
      return installing
    },
    installing:()=>!!installing,
    target,
  }
}
