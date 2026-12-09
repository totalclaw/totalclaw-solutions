import {icon} from './icons.mjs'
const controls = '<div class="zoom-tools" data-ui><button data-zoom="minus" title="缩小" aria-label="缩小">'+icon('minus',16)+'</button><span class="zoom-readout">适应</span><button data-zoom="plus" title="放大" aria-label="放大">'+icon('plus',16)+'</button><i></i><button data-zoom="actual" title="原始像素查看">1:1</button><button data-zoom="fit" title="适应窗口" aria-label="适应窗口">'+icon('fit',16)+'</button></div>'
export function stage(label,{expand=true,tools=true,cover=false}={}) {
  return '<div class="stage'+(cover?' hero-stage':'')+'" tabindex="0" role="group" aria-label="图片查看器，可拖动或使用方向键平移"><img alt="" draggable="false"><span class="stage-label" data-ui><b></b>'+label+'</span>'+
    (expand?'<button class="expand" data-act="fullscreen" aria-label="全屏查看" title="全屏查看">'+icon('full',17)+'</button>':'')+(tools?controls:'')+'</div>'
}
export function mountStage(el,src,alt) {
  const img=el.querySelector('img')
  img.alt=alt
  let scale=1,x=0,y=0,fitted=true,drag=null,cover=el.classList.contains('hero-stage')
  function fit() {
    if (!img.naturalWidth || !el.clientWidth) return
    const ratios=[el.clientWidth/img.naturalWidth,el.clientHeight/img.naturalHeight]
    scale=cover?Math.max(...ratios):Math.min(...ratios)
    x=y=0; fitted=true; draw()
  }
  function draw(){
    const w=img.naturalWidth*scale,h=img.naturalHeight*scale
    const bx=Math.max(0,(w-el.clientWidth)/2),by=Math.max(0,(h-el.clientHeight)/2)
    x=Math.min(bx,Math.max(-bx,x));y=Math.min(by,Math.max(-by,y))
    img.style.width=w+'px';img.style.height=h+'px';img.style.transform='translate(calc(-50% + '+x+'px),calc(-50% + '+y+'px))'
    const read=el.querySelector('.zoom-readout')
    if(read)read.textContent=Math.round(scale*100)+'%'
  }
  function zoom(next,cx=0,cy=0) {
    if(!img.naturalWidth)return
    next=Math.max(Math.min(el.clientWidth/img.naturalWidth,el.clientHeight/img.naturalHeight)/3,Math.min(8,next))
    const factor=next/scale
    x=cx+(x-cx)*factor;y=cy+(y-cy)*factor;scale=next;fitted=false;draw()
  }
  img.onload=fit; img.src=src
  if(img.complete)fit()
  el.addEventListener('click',e=>{const key=e.target.closest('[data-zoom]')?.dataset.zoom
    if(key==='fit'){cover=false;fit()}
    else if(key)zoom(key==='actual'?1:scale*(key==='plus'?1.25:0.8))
  })
  el.addEventListener('wheel',e=>{e.preventDefault();const b=el.getBoundingClientRect();zoom(scale*(e.deltaY<0?1.12:1/1.12),e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)},{passive:false})
  el.onpointerdown=e=>{if(e.target.closest('button,[data-ui]'))return;el.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY};el.classList.add('dragging')}
  el.onpointermove=e=>{if(!drag)return;x+=e.clientX-drag.x;y+=e.clientY-drag.y;drag={x:e.clientX,y:e.clientY};draw()}
  el.onpointerup=el.onpointercancel=()=>{drag=null;el.classList.remove('dragging')}
  el.onkeydown=e=>{if(e.target!==el)return
    if(e.key==='+' || e.key==='=')zoom(scale*1.25)
    else if(e.key==='-')zoom(scale*.8)
    else if(e.key.startsWith('Arrow')) {e.preventDefault();x+=(e.key==='ArrowLeft'?40:e.key==='ArrowRight'?-40:0);y+=(e.key==='ArrowUp'?40:e.key==='ArrowDown'?-40:0);draw()}
  }
  const observer=new ResizeObserver(()=>fitted?fit():draw());observer.observe(el)
  return ()=>observer.disconnect()
}
