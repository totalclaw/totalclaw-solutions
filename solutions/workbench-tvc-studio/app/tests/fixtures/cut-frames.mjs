export function framePair(assetId,part,view='侧面',size=70){
  const frame={assetId,part,view,size,crop:part==='整体'?'完整主体':'主体局部',visual:part==='整体'?'主体从画面左侧入画。':part+'在画面右侧清晰可见。'}
  return {opening:frame,closing:{...frame}}
}

export function plannedShots(shots){
  const moves=['固定','横移','环绕','推近','拉远','升降','移焦','跟拍','变焦','滚转','摇摄','俯仰']
  return shots.map((shot,i)=>({...shot,edit:{move:i<moves.length?moves[i]:moves[i%moves.length]+'→'+moves[(i+1)%moves.length],detail:''}}))
}
