// 按完成比例推算「预计还需」：合成这类有真实进度的活，用已用时间 ÷ 完成比例估总时长，比转圈更有用。
// 刚开始（不到 3% 或不到 2 秒）估不准，只报已用时间。
export function fractionEta(startedAt,fraction,now=Date.now()){
  const used=Math.max(0,(now-startedAt)/1000)
  const f=Number(fraction)
  if(!(f>=0.03)||used<2||f>=1)return {used,left:null}
  return {used,left:Math.max(0,used*(1-f)/f)}
}
export const clockText=s=>{const v=Math.max(0,Math.round(s||0)),pad=n=>String(n).padStart(2,'0');return v>=3600?Math.floor(v/3600)+':'+pad(Math.floor(v%3600/60))+':'+pad(v%60):pad(Math.floor(v/60))+':'+pad(v%60)}
/** 「已用 0:15 · 预计还需约 0:10」；t 是界面翻译函数 */
export function etaText(t,{used,left}){
  return left==null?t('已用 {0}',clockText(used)):t('已用 {0} · 预计还需约 {1}',clockText(used),clockText(left))
}
