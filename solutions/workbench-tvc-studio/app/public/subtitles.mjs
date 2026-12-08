// 字幕导出（借鉴剪映的「导出字幕」）：把一条版本的各段文字按成片时间写成 SRT。
// 每段一条字幕；太长的句子按标点或字数拆成两行。纯函数，便于单测。

const pad=(n,w=2)=>String(n).padStart(w,'0')
export function srtTime(sec){
  const ms=Math.max(0,Math.round(sec*1000))
  return `${pad(Math.floor(ms/3600000))}:${pad(Math.floor(ms/60000)%60)}:${pad(Math.floor(ms/1000)%60)},${pad(ms%1000,3)}`
}
function wrap(text,max=18){
  const s=String(text||'').replace(/\s+/g,' ').trim()
  if(s.length<=max)return s
  const mid=Math.ceil(s.length/2)
  // 在中点附近找标点断行，找不到就从中间断
  let cut=-1
  for(let d=0;d<=Math.min(4,mid);d++){
    if(/[，。！？、；：,.!?;: ]/.test(s[mid+d]||'')){cut=mid+d+1;break}
    if(/[，。！？、；：,.!?;: ]/.test(s[mid-d]||'')){cut=mid-d+1;break}
  }
  if(cut<=0||cut>=s.length)cut=mid
  return s.slice(0,cut).trim()+'\n'+s.slice(cut).trim()
}
/** @param {{seconds:number,text?:string}[]} clips 按成片顺序 @returns {string} SRT 内容（没有文字时为空串） */
export function toSrt(clips){
  const out=[]
  let t=0,n=0
  for(const c of clips){
    const len=Math.max(0,Number(c.seconds)||0)
    const text=String(c.text||'').trim()
    if(text&&len>=0.3)out.push(`${++n}\n${srtTime(t)} --> ${srtTime(t+len-0.04)}\n${wrap(text)}\n`)
    t+=len
  }
  return out.join('\n')
}
