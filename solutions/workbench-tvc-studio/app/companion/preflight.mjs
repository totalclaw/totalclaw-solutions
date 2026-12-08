import {mkdtemp,mkdir,rm} from 'node:fs/promises'
import {join} from 'node:path'
import {sandboxRunner} from './isolation.mjs'
import {readFields} from './account.mjs'

export async function verifyIsolation(root,runner=sandboxRunner){
  await mkdir(root,{recursive:true,mode:0o700})
  const paths=[]
  try{
    const challenges=[]
    for(let i=0;i<2;i++){
      const home=await mkdtemp(join(root,'preflight-'))
      paths.push(home)
      const fields=readFields(await runner(home)(['login','--headless'],45000))
      if(!fields.device_code||!fields.user_code||!(fields.verification_uri||fields.verification_uri_complete))throw new Error('独立环境未返回新的即梦授权，服务已停止。')
      challenges.push(fields)
    }
    if(challenges[0].device_code===challenges[1].device_code||challenges[0].user_code===challenges[1].user_code)throw new Error('两个测试环境收到了相同的即梦授权，服务已停止。')
  }finally{
    await Promise.all(paths.map(path=>rm(path,{recursive:true,force:true})))
  }
}

