// 全片时长档位（秒）：短片 15–60 秒，长片 3 / 10 分钟；自定义 4–600 秒。
export const durationPresets=[15,30,60,180,600]
export const maxFilmSeconds=600
// 时长显示：60 秒以内写「N 秒」，更长写「N 分钟」或「N 分 M 秒」。t 是当前语言的翻译函数。
export function durationText(seconds,t=(text,...args)=>args.reduce((s,v,i)=>s.replace('{'+i+'}',v),text)){
  const n=Number(seconds)
  if(!Number.isFinite(n)||n<=60)return t('{0} 秒',n)
  const minutes=Math.floor(n/60),rest=Math.round(n%60)
  return rest?t('{0} 分 {1} 秒',minutes,rest):t('{0} 分钟',minutes)
}
