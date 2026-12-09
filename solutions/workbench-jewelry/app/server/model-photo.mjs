import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {mkdtemp,readFile,rm,stat} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {problem} from './cli.mjs'

const run=promisify(execFile)
const limit=20*1024*1024
const convertWindows=`
$ErrorActionPreference='Stop'
Add-Type -AssemblyName PresentationCore
$im=New-Object Windows.Media.Imaging.BitmapImage
$im.BeginInit()
$im.UriSource=[Uri]::new($env:FORMA_PHOTO_INPUT)
$im.DecodePixelWidth=2048
$im.CacheOption='OnLoad'
$im.EndInit()
$enc=New-Object Windows.Media.Imaging.JpegBitmapEncoder
$enc.QualityLevel=92
$enc.Frames.Add([Windows.Media.Imaging.BitmapFrame]::Create($im))
$out=[IO.File]::Create($env:FORMA_PHOTO_OUTPUT)
try { $enc.Save($out) } finally { $out.Dispose() }
`
export async function modelPhoto(path,mime) {
  if (['image/png','image/jpeg'].includes(mime) && (await stat(path)).size<=limit)
    return {bytes:await readFile(path),mime}
  if (!['image/png','image/jpeg','image/webp'].includes(mime)) throw problem('款式原图格式无法识别。')
  const dir=await mkdtemp(join(tmpdir(),'forma-photo-')), jpeg=join(dir,'design.jpg')
  try {
    const options={windowsHide:true,timeout:60000}
    if (process.platform==='win32') {
      await run('powershell.exe',['-NoProfile','-NonInteractive','-EncodedCommand',Buffer.from(convertWindows,'utf16le').toString('base64')],
        {...options,env:{...process.env,FORMA_PHOTO_INPUT:path,FORMA_PHOTO_OUTPUT:jpeg}})
    } else if (process.platform==='darwin') {
      await run('/usr/bin/sips',['-s','format','jpeg','--resampleHeightWidthMax','2048',path,'--out',jpeg],options)
    } else {
      await run('convert',[path,'-thumbnail','2048x2048>','-quality','92',jpeg],options)
    }
    const bytes=await readFile(jpeg)
    if (bytes.length>limit || bytes[0]!==255 || bytes[1]!==216) throw Error()
    return {bytes,mime:'image/jpeg'}
  } catch {throw problem('无法将款式原图转换为 Tripo 支持的 JPEG。请检查本机图像解码器。',422)}
  finally {await rm(dir,{recursive:true,force:true})}
}
