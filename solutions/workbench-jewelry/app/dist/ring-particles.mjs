import {openingLogoPixels} from './assets/particle-logo.mjs'

const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
let sampleLogo

async function rasterize(url,longSide){
  const image=new Image()
  image.src=url
  await image.decode()
  const scale=longSide/Math.max(image.naturalWidth,image.naturalHeight)
  const canvas=document.createElement('canvas')
  canvas.width=Math.max(1,Math.round(image.naturalWidth*scale))
  canvas.height=Math.max(1,Math.round(image.naturalHeight*scale))
  const context=canvas.getContext('2d',{willReadFrequently:true})
  context.drawImage(image,0,0,canvas.width,canvas.height)
  return context.getImageData(0,0,canvas.width,canvas.height)
}

// Sample the photo in its own coordinate system. The backdrop affects dot density only.
export function samplePhotoPixels({data,width,height},{logo=false}={}){
  const length=width*height
  const bin=i=>(data[i]>>4)*256+(data[i+1]>>4)*16+(data[i+2]>>4)
  const border=new Map()
  let edgePixels=0,clearPixels=0
  for(let y=0;!logo && y<height;y+=2)for(let x=0;x<width;x+=2){
    if(x>width*.08 && x<width*.92 && y>height*.08 && y<height*.92)continue
    const i=(y*width+x)*4
    edgePixels++
    if(data[i+3]<16){clearPixels++;continue}
    const key=bin(i),color=border.get(key)||[0,0,0,0]
    for(let c=0;c<3;c++)color[c]+=data[i+c]
    color[3]++;border.set(key,color)
  }
  const transparent=logo || clearPixels>edgePixels*.7
  const palette=[...border.values()].sort((a,b)=>b[3]-a[3]).slice(0,64)
  for(const entry of palette)for(let c=0;c<3;c++)entry[c]/=entry[3]
  const brightBackdrop=!transparent && palette.length && palette[0][0]+palette[0][1]+palette[0][2]>520
  const distanceCache=new Map(),contrast=new Float32Array(length),tone=new Float32Array(length)
  const stride=width+1,sums=new Float32Array(stride*(height+1))
  for(let y=0;y<height;y++){
    let rowSum=0
    for(let x=0;x<width;x++){
      const p=y*width+x,i=p*4,key=bin(i)
      let difference=distanceCache.get(key)
      if(difference===undefined){
        let d=Infinity
        for(const [r,g,b] of palette)d=Math.min(d,(data[i]-r)**2+(data[i+1]-g)**2+(data[i+2]-b)**2)
        difference=clamp((Math.sqrt(d)-9)/56,0,1)
        distanceCache.set(key,difference)
      }
      contrast[p]=(transparent?1:difference)*data[i+3]/255
      tone[p]=(.25*data[i]+.59*data[i+1]+.16*data[i+2])/255
      rowSum+=contrast[p]
      sums[(y+1)*stride+x+1]=sums[y*stride+x+1]+rowSum
    }
  }
  const weights=new Float64Array(length),shades=new Float32Array(length)
  const columns=new Float64Array(width),rows=new Float64Array(height)
  const radius=Math.max(2,Math.round(Math.max(width,height)*.018))
  let total=0
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const p=y*width+x,alpha=data[p*4+3]/255
    const left=Math.max(x-radius,0),right=Math.min(x+radius+1,width)
    const top=Math.max(y-radius,0),bottom=Math.min(y+radius+1,height)
    const local=(sums[bottom*stride+right]-sums[bottom*stride+left]-sums[top*stride+right]+sums[top*stride+left])/((right-left)*(bottom-top))
    const gx=tone[y*width+Math.min(x+1,width-1)]-tone[y*width+Math.max(x-1,0)]
    const gy=tone[Math.min(y+1,height-1)*width+x]-tone[Math.max(y-1,0)*width+x]
    const edge=clamp(Math.hypot(gx,gy)*3.2,0,1)
    const support=Math.max(contrast[p],local*.88)
    const light=brightBackdrop?1-tone[p]:tone[p]
    const weight=logo ? alpha*(.025+light**1.8+.68*edge) :
      alpha*((.14+.85*light**1.3+1.4*edge)*support**1.65+edge*.014)
    shades[p]=clamp(logo ? light**1.35+.12*edge : .10+.60*light+.38*edge,0,1)
    total+=weight;weights[p]=total;columns[x]+=weight;rows[y]+=weight
  }
  if(!total)return null
  function extent(mass){
    if(logo)return [0,mass.length]
    let leading=0,trailing=mass.length-1,excluded=0,limit=total*.018
    while(leading<trailing && excluded+mass[leading]<limit)excluded+=mass[leading++]
    excluded=0
    while(trailing>leading && excluded+mass[trailing]<limit)excluded+=mass[trailing--]
    return [leading,trailing+1]
  }
  const [left,right]=extent(columns),[top,bottom]=extent(rows)
  const scale=2/Math.max(right-left,bottom-top,1),cx=(left+right)/2,cy=(top+bottom)/2
  return fraction=>{
    const mass=fraction*total
    let lo=0,hi=length-1
    while(lo<hi){
      const middle=(lo+hi)>>>1
      if(weights[middle]<=mass)lo=middle+1
      else hi=middle
    }
    const x=lo%width+Math.random(),y=Math.floor(lo/width)+Math.random()
    return {x:(x-cx)*scale,y:(y-cy)*scale,shade:shades[lo]}
  }
}

// Rasterize subpixel squares in one upload per frame. Thousands of individual
// Canvas draw calls can otherwise stall a software-rendered or mobile viewport.
function drawPoint(frame,x,y,diameter,color){
  const right=Math.min(frame.width,Math.ceil(x+diameter)),bottom=Math.min(frame.height,Math.ceil(y+diameter))
  const left=Math.max(0,Math.floor(x)),top=Math.max(0,Math.floor(y)),pixels=frame.data
  for(let row=top;row<bottom;row++){
    const coverageY=Math.min(y+diameter,row+1)-Math.max(y,row)
    for(let col=left;col<right;col++){
      const coverageX=Math.min(x+diameter,col+1)-Math.max(x,col)
      const i=(row*frame.width+col)*4
      const opacity=coverageX*coverageY*color[3]
      pixels[i]=color[0];pixels[i+1]=color[1];pixels[i+2]=color[2]
      pixels[i+3]+=opacity*(1-pixels[i+3]/255)
    }
  }
}

export function mountParticles(canvas,getSourceURL,onView) {
  const ctx=canvas.getContext('2d')
  const count=canvas.clientWidth<520?8200:15800
  // The opening frame is ready even while both the side view and the source photo are pending.
  sampleLogo??=samplePhotoPixels(openingLogoPixels(),{logo:true})
  const points=Array.from({length:count},(_,i)=>{
    const dot=sampleLogo((i+Math.random())/count)
    const axis=Math.random()*Math.PI
    return {...dot,z:.045*(dot.shade-.5),target:null,width:.56+Math.random()**1.6*1.50,
      angle:Math.random()*Math.PI*2,speed:(1.6+Math.random()*1.85)*(Math.random()<.5?-1:1),
      axisX:Math.cos(axis),axisY:Math.sin(axis),aspect:.52+.42*Math.random(),
      radius:.75+.8*Math.random(),driftPhase:Math.random()*Math.PI*2}
  })
  let yaw=0,pitch=0,panX=0,panY=0,zoom=1,frame,bitmap,disposed=false
  let lastTime=0,phase=0,blend=0,hasTarget=false,showSubject=false,photoView=false
  const colors=[[59,156,100,165],[83,192,121,200],[118,226,148,230],[165,250,184,250]]
  function updateView(){
    photoView=hasTarget&&showSubject
    onView(photoView?'photo':'logo')
    redraw()
  }
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
  const pointers=new Map()
  let hover=null
  function draw(time){
    frame=0
    const {width,height}=canvas.getBoundingClientRect()
    if(!width || !height)return
    if(lastTime && !motion.matches && time-lastTime<1000/32){redraw();return}
    const dpr=Math.min(window.devicePixelRatio||1,2,2000/Math.max(width,height))
    if(canvas.width!==Math.round(width*dpr) || canvas.height!==Math.round(height*dpr)){
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr)
    }
    if(!bitmap||bitmap.width!==canvas.width||bitmap.height!==canvas.height)bitmap=ctx.createImageData(canvas.width,canvas.height)
    else bitmap.data.fill(0)
    const size=Math.min(width*.40,height*.36)*zoom
    const dt=lastTime?Math.min(.1,(time-lastTime)/1000):0
    lastTime=time
    if(!motion.matches)phase+=dt
    const goal=photoView?1:0
    blend=motion.matches?goal:blend+clamp(goal-blend,-dt*1.05,dt*1.05)
    const mix=blend*blend*(3-2*blend)
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch)
    const animated=!motion.matches
    const travel=clamp(size*.016,1.25,6)+size*.07*Math.sin(Math.PI*mix)
    const pixel=clamp(size/213,.53,2),halo=Math.min(85,height*.09)
    for(let i=0;i<count;i++) {
      const p=points[i]
      const t=p.target
      const x=p.x*cy+p.z*sy,z=p.z*cy-p.x*sy,y=p.y*cp-z*sp,depth=z*cp+p.y*sp
      const perspective=5/(5-depth)
      const px=x*perspective*(1-mix)+(t?t.x*mix:0)
      const py=y*perspective*(1-mix)+(t?t.y*mix:0)
      let screenX=width*(.5+panX*mix)+px*size,screenY=height*(.47+panY*mix)+py*size
      const shade=p.shade*(1-mix)+(t?t.shade*mix:0)
      const markSize=.64+1.2*p.shade
      const photoSize=1+.48*((t?.shade??.5)-.5)
      let diameter=pixel*p.width*(markSize*(1-mix)+photoSize*mix)
      if(animated){
        // Orbit the source pixel, with a traveling ripple that changes the
        // excursion locally. Both settled shapes keep the same motion field.
        const angle=p.angle+phase*p.speed
        const ripple=.92+.32*Math.sin(2.5*px-3.7*py+phase*1.35)
        const radius=travel*p.radius*ripple
        const u=Math.cos(angle),v=p.aspect*Math.sin(angle)
        const wander=p.driftPhase+phase*.54
        screenX+=radius*(u*p.axisX-v*p.axisY+.35*Math.cos(wander))
        screenY+=radius*(u*p.axisY+v*p.axisX+.35*Math.sin(wander))
        diameter*=1+.045*u
      }
      if(hover && animated){
        const dx=hover.x-screenX,dy=hover.y-screenY
        diameter*=1+1.3*Math.max(0,1-(dx*dx+dy*dy)/(halo*halo))**2
      }
      drawPoint(bitmap,screenX*dpr,screenY*dpr,diameter*dpr,colors[Math.min(3,Math.floor(shade*4))])
    }
    ctx.putImageData(bitmap,0,0)
    if(!motion.matches&&!document.hidden)redraw()
  }
  function redraw(){if(!disposed&&!frame)frame=requestAnimationFrame(draw)}
  function scale(mult){zoom=clamp(zoom*mult,.45,3.2);redraw()}
  const observer=new ResizeObserver(redraw)
  observer.observe(canvas)
  const listeners=new AbortController(),opts={signal:listeners.signal}
  document.addEventListener('visibilitychange',redraw,opts)
  motion.addEventListener('change',redraw,opts)
  const span=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
  function move(dx,dy){
    if(photoView){
      panX=clamp(panX+dx/Math.max(1,canvas.clientWidth),-.75,.75)
      panY=clamp(panY+dy/Math.max(1,canvas.clientHeight),-.75,.75)
    }else{
      yaw+=dx*.009;pitch=clamp(pitch+dy*.009,-1.55,1.55)
    }
    redraw()
  }
  canvas.addEventListener('pointerdown',e=>{
    canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  },opts)
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'){hover={x:e.offsetX,y:e.offsetY};redraw()}
    const prev=pointers.get(e.pointerId)
    if(!prev)return
    const before=pointers.size===2?span():0
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(before)scale(span()/before)
    else if(pointers.size===1)move(e.clientX-prev.x,e.clientY-prev.y)
  },opts)
  canvas.addEventListener('pointerleave',()=>{hover=null;redraw()},opts)
  for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>pointers.delete(e.pointerId),opts)
  canvas.addEventListener('wheel',e=>{e.preventDefault();scale(Math.exp(-clamp(e.deltaY,-180,180)*.002))},{...opts,passive:false})
  canvas.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home'].includes(e.key))return
    e.preventDefault()
    if(e.key==='Home'){yaw=0;pitch=0;panX=0;panY=0;zoom=1}
    if(e.key==='ArrowLeft')move(-15,0)
    if(e.key==='ArrowRight')move(15,0)
    if(e.key==='ArrowUp')move(0,-15)
    if(e.key==='ArrowDown')move(0,15)
    if(e.key==='+'||e.key==='=')scale(1.15)
    if(e.key==='-')scale(1/1.15)
    redraw()
  },opts)
  updateView()
  Promise.resolve().then(getSourceURL).then(url=>disposed || !url?null:rasterize(url,448)).then(raster=>{
    if(disposed || !raster)return
    const sample=samplePhotoPixels(raster)
    if(!sample)return
    for(let i=0;i<count;i++)points[i].target=sample((i+Math.random())/count)
    hasTarget=true;updateView()
  }).catch(()=>{/* Keep the logo if the selected source cannot be read. */})
  return {
    setTask(record){
      showSubject=record.status==='downloading' || record.status==='running' && record.progress!==0
      updateView()
    },
    dispose(){disposed=true;cancelAnimationFrame(frame);observer.disconnect();listeners.abort()}
  }
}
