const layer=document.querySelector('.fireflies')
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
const narrowScreen=matchMedia('(max-width: 650px)')
const between=(low,high)=>low+Math.random()*(high-low)

const fullTurn=2*Math.PI
const rows=5

function startLife(dot,column,row,columns,firstLife){
  const distance=narrowScreen.matches?between(72,135):between(110,210)
  const lifetime=distance/between(6,9)*1000
  const size=between(5,17)
  const brightness=between(.86,1)
  const heading=between(0,fullTurn)
  const bend=between(.55,1.65)
  const turns=between(.65,1.6)*fullTurn
  const turnPhase=between(0,fullTurn)
  const pulsePeriodMs=between(1800,2800)
  const pulseCycles=lifetime/pulsePeriodMs
  const pulsePhase=between(0,fullTurn)
  const steps=Math.max(40,Math.ceil(pulseCycles*12))
  const frames=[]
  let x=0,y=0,minX=0,maxX=0,minY=0,maxY=0

  for(let i=0;i<=steps;i++){
    const t=i/steps
    if(i>0){
      const angle=heading+bend*Math.sin(turns*(i-.5)/steps+turnPhase)
      x+=Math.cos(angle)*distance/steps
      y+=Math.sin(angle)*distance/steps
      minX=Math.min(minX,x);maxX=Math.max(maxX,x)
      minY=Math.min(minY,y);maxY=Math.max(maxY,y)
    }
    const fade=Math.min(1,t/.16,(1-t)/.34)
    const pulse=(1+Math.sin(fullTurn*pulseCycles*t+pulsePhase))/2
    const glow=.01+.99*pulse*pulse*(3-2*pulse)
    frames.push({offset:t,transform:`translate(${x}px,${y}px)`,opacity:brightness*glow*fade})
  }
  // Leave room for the whole winding path, including the halo at either end.
  const startX=between(column,column+1)/columns*100
  const startY=between(row,row+1)/rows*100
  dot.style.left=`clamp(${size/2-minX}px,${startX}%,calc(100% - ${maxX+size/2}px))`
  dot.style.top=`clamp(${size/2-minY}px,${startY}%,calc(100% - ${maxY+size/2}px))`
  dot.style.width=size+'px'
  const flight=dot.animate(frames,{
    duration:lifetime,delay:firstLife?-between(.06,.90)*lifetime:between(1800,6200),fill:'both'
  })
  if(document.hidden)flight.pause()
  flight.onfinish=()=>{
    flight.cancel()
    if(dot.isConnected)startLife(dot,column,row,columns,false)
  }
}

function populate(){
  for(const flight of layer.getAnimations({subtree:true}))flight.cancel()
  layer.replaceChildren()
  if(reducedMotion.matches)return
  const columns=narrowScreen.matches?3:6
  for(let i=0;i<columns*rows;i++){
    const dot=document.createElement('span')
    dot.className='firefly'
    layer.append(dot)
    startLife(dot,i%columns,Math.floor(i/columns),columns,true)
  }
}

document.addEventListener('visibilitychange',()=>{
  for(const flight of layer.getAnimations({subtree:true})){
    if(document.hidden)flight.pause()
    else flight.play()
  }
})
reducedMotion.addEventListener('change',populate)
narrowScreen.addEventListener('change',populate)
populate()
