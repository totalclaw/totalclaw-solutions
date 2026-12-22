// A reviewer rewriting two similar screens can describe one of them twice. The
// card still has both cuts, so a segment that matches another cut far better
// than its own, or an image labelled with another image's name, is a mix-up.
const timeRow=/^\s*\d+(?:\.\d+)?\s*[–—~-]\s*\d+(?:\.\d+)?\s*秒\s*$/mu
const pairs=text=>{
  const plain=String(text||'').replace(/[^\p{L}\p{N}]/gu,'')
  return new Set(Array.from({length:Math.max(0,plain.length-1)},(_,i)=>plain.slice(i,i+2)))
}
function overlap(a,b){
  const left=pairs(a),right=pairs(b),size=Math.min(left.size,right.size)
  return size<8?undefined:[...left].filter(pair=>right.has(pair)).length/size
}
export function mixedUpCut(shot,text,refs=[]){
  const body=String(text||'')
  for(const [i,ref] of refs.entries())for(const other of refs)
    if(other.name!==ref.name&&body.includes('「'+other.name+'」 {{Mixed '+(i+1)+'}}'))
      return {ref:ref.name,used:other.name,image:i+1}
  if(!(shot.cuts?.length>1))return
  const timeline=body.split('当前分镜的分段描述：').at(-1).split(/\n\s*---\s*\n/)[0]
  const segments=timeline.split(timeRow).slice(1)
  if(segments.length!==shot.cuts.length)return
  const visuals=segments.map(segment=>/^画面[：:]([^\n]+)/mu.exec(segment)?.[1])
  for(const [i,visual] of visuals.entries()){
    const own=overlap(visual,shot.cuts[i].visual)
    if(own===undefined||own>=.35)continue
    // Reordered cuts still show everything. Only a cut that vanished is a mix-up.
    if(visuals.some(other=>(overlap(other,shot.cuts[i].visual)??0)>=.35))continue
    const closer=shot.cuts.findIndex((cut,j)=>j!==i&&(overlap(visual,cut.visual)??0)>=Math.max(.45,own+.25))
    if(closer>=0)return {cut:i+1,used:closer+1,visual:shot.cuts[i].visual}
  }
}
