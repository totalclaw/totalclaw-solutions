import {dirname, basename, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {runCommand} from './account.mjs'

const passwd=fileURLToPath(new URL('./sandbox-passwd',import.meta.url))

// The private home is the only writable persistent directory visible to the CLI.
export function sandboxRunner(home, binary=process.env.FRAME_DREAMINA_LINUX_BIN) {
  if(process.platform!=='linux')throw new Error('即梦账号生成服务需要 Linux x86-64 及 Bubblewrap。')
  if(!binary)throw new Error('请在服务端配置即梦 Linux CLI 的绝对路径。')
  return (args,timeout)=>{
    const mounts=[],translated=[]
    for(const arg of args){
      const match=/^--(images?|download_dir)=(.+)$/.exec(arg)
      if(!match){translated.push(arg);continue}
      const [,flag,path]=match
      const read=flag!=='download_dir'
      const host=read?dirname(path):path
      const destination='/job'
      if(!mounts.length)mounts.push(read?'--ro-bind':'--bind',resolve(host),destination)
      translated.push('--'+flag+'='+destination+(read?'/'+basename(path):''))
    }
    return runCommand('/usr/bin/bwrap',sandboxFlags(home,binary,mounts,translated),timeout,args[0]==='login')
  }
}
function sandboxFlags(home,binary,mounts,translated){
    return ['--unshare-all','--share-net','--die-with-parent','--new-session','--clearenv',
      '--ro-bind','/usr','/usr','--symlink','usr/bin','/bin','--symlink','usr/lib','/lib','--symlink','usr/lib64','/lib64',
      '--proc','/proc','--dev','/dev','--tmpfs','/tmp','--dir','/etc','--dir','/etc/ssl',
      '--ro-bind','/etc/ssl/certs','/etc/ssl/certs','--ro-bind','/etc/resolv.conf','/etc/resolv.conf',
      '--ro-bind','/etc/hosts','/etc/hosts','--ro-bind',passwd,'/etc/passwd',
      '--dir','/home','--bind',resolve(home),'/home/dreamina','--ro-bind',resolve(binary),'/dreamina',
      ...mounts,'--uid','1000','--gid','1000','--setenv','HOME','/home/dreamina','--setenv','PATH','/usr/bin',
      '--setenv','LANG','C.UTF-8','--chdir','/home/dreamina','--','/dreamina',...translated]
}

export function canvasCommand(home,binary,args){
  if(!binary)throw Object.assign(new Error('生成服务尚未配置官方画布 CLI。'),{status:503})
  const translated=[...args], mounts=[]
  // Paths are server-created temporary files. Only resource subcommands need a mount.
  const resource=args[3]==='resource'?args[4]:''
  const flag=resource==='upload'?'--file':resource==='download'?'--output':null
  if(flag){
    const i=args.indexOf(flag,5)
    if(i===-1||!args[i+1])throw new Error('样片临时文件缺失。')
    const path=resolve(args[i+1]);mounts.push(resource==='upload'?'--ro-bind':'--bind',dirname(path),'/job')
    translated[i+1]='/job/'+basename(path)
  }
  return {binary:'/usr/bin/bwrap',args:sandboxFlags(home,binary,mounts,translated)}
}

