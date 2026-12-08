// 素材封面（首屏图）：/api/media/cover-image 读成 blob 地址当 <video poster> 和列表缩略图，按素材 id + 封面版本缓存。
// 换封面：用当前画面（服务端按时间点取帧）/ 上传图片（JPG、PNG、WebP，≤10 MB）/ 恢复自动。
import {studioHeaders} from './jimeng-account.mjs'
import {t} from './locale.mjs'

const cache=new Map()   // id → {v, url} 或 {v, pending}
const MAX_UPLOAD=10*1024*1024

/** 已经读到的封面地址（同步，渲染时直接用）；版本对不上返回 '' */
export function coverCached(it){
  const c=it&&cache.get(it.id)
  return c?.url&&!c.pending&&(!it.coverV||c.v===it.coverV)?c.url:''
}
/** 读封面（没有就让本机服务当场按内容挑一帧）；失败返回 ''（同一版本不再重试） */
export function coverUrl(it){
  if(!it?.id)return Promise.resolve('')
  const c=cache.get(it.id)
  if(c&&(!it.coverV||c.v===it.coverV))return c.pending||Promise.resolve(c.url||'')
  const prev=c?.url||''
  const pending=(async()=>{
    let url='',v=it.coverV||0
    try{
      const r=await fetch('/api/media/cover-image?id='+encodeURIComponent(it.id),{method:'POST',cache:'no-store',headers:studioHeaders({})})
      if(r.ok){v=Number(r.headers.get('X-Cover-V'))||v;url=URL.createObjectURL(await r.blob())}
    }catch{/* 读不到就不显示封面 */}
    if(prev&&url)URL.revokeObjectURL(prev)
    cache.set(it.id,{v,url:url||prev})
    return url||prev
  })()
  cache.set(it.id,{v:it.coverV||0,url:prev,pending})
  return pending
}
/**
 * 把容器里带 data-cover 的元素填上封面：<video> 设 poster，<img> 设 src。
 * find(id) 给出素材（要 coverV 判断版本）；读不到就留空
 */
export function paintCovers(root,find){
  for(const el of root.querySelectorAll('[data-cover]')){
    const it=find(el.dataset.cover)
    if(!it)continue
    const set=u=>{if(!u)return;if(el.tagName==='VIDEO'){if(el.poster!==u)el.poster=u}else if(el.getAttribute('src')!==u){el.src=u;el.hidden=false}}
    const now=coverCached(it)
    if(now)set(now)
    else void coverUrl(it).then(u=>{if(el.isConnected)set(u)})
  }
}

async function call(path,body,headers){
  const r=await fetch(path,{method:'POST',cache:'no-store',headers:studioHeaders(headers),body})
  let data=null
  try{data=await r.json()}catch{}
  if(!r.ok)throw new Error(data?.error||t('封面没有改成（{0}）。',r.status))
  return data.item
}
/** 用 at 秒处的画面做封面（服务端 ffmpeg 取帧，最长边 1280） */
export const coverFromFrame=(id,at)=>call('/api/media/cover?id='+encodeURIComponent(id)+'&at='+encodeURIComponent(Math.max(0,Math.round(Number(at)*100)/100)),'{}',{'Content-Type':'application/json'})
/** 上传图片做封面：只收 JPG / PNG / WebP，10 MB 以内（服务端再按文件头核对、重新编码成 JPEG） */
export function coverFromFile(id,file){
  if(!file)return Promise.reject(new Error(t('请选择一张图片。')))
  if(!/^image\/(jpeg|png|webp)$/.test(file.type)&&!/\.(jpe?g|png|webp)$/i.test(file.name||''))return Promise.reject(new Error(t('只支持 JPG、PNG、WebP 图片。')))
  if(file.size>MAX_UPLOAD)return Promise.reject(new Error(t('封面图片不能超过 10 MB。')))
  return call('/api/media/cover-upload?id='+encodeURIComponent(id),file,{'Content-Type':file.type||'application/octet-stream'})
}
/** 恢复自动封面（按内容重新挑一帧） */
export const coverReset=id=>call('/api/media/cover-reset?id='+encodeURIComponent(id),'{}',{'Content-Type':'application/json'})
export const COVER_SOURCE={auto:'自动',frame:'选定画面',upload:'上传图片'}
