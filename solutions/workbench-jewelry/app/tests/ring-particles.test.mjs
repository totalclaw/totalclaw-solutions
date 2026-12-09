import assert from 'node:assert/strict'
import test from 'node:test'
import {mountParticles,samplePhotoPixels} from '../dist/ring-particles.mjs'

test('photo particles preserve the band, its opening and a detached asymmetric stone in source coordinates',()=>{
  const width=96,height=64,data=new Uint8ClampedArray(width*height*4)
  function occupied(x,y){
    const band=x>=8 && x<62 && y>=30 && y<56 && (x<12 || x>=58 || y<34 || y>=52)
    const stone=x>=62 && x<80 && y>=6 && y<22
    return band || stone
  }
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    if(occupied(x,y))data.set([220,200,160,255],(y*width+x)*4)
  }
  const sample=samplePhotoPixels({data,width,height})
  const points=Array.from({length:12000},(_,i)=>sample((i+.5)/12000))
  const xs=points.map(p=>p.x),ys=points.map(p=>p.y)
  const x0=Math.min(...xs),y0=Math.min(...ys)
  const scale=(Math.max(...xs)-x0)/72
  assert.ok(Math.abs((Math.max(...ys)-y0)/scale-50)<.25)
  let stoneCount=0
  for(const p of points){
    const x=8+(p.x-x0)/scale,y=6+(p.y-y0)/scale
    assert.ok([-.12,0,.12].some(dx=>[-.12,0,.12].some(dy=>occupied(x+dx,y+dy))))
    if(x>62 && y<22)stoneCount++
  }
  assert.ok(stoneCount>1000)
})

test('an empty transparent source leaves the opening mark available',()=>{
  assert.equal(samplePhotoPixels({width:12,height:8,data:new Uint8ClampedArray(12*8*4)}),null)
})

test('the opening logo retains interior highlights and dark features inside its transparent outline',()=>{
  const width=32,height=24,data=new Uint8ClampedArray(width*height*4)
  for(let y=4;y<20;y++)for(let x=4;x<28;x++){
    const tone=x<16?248:12
    data.set([tone,tone,tone,255],4*(y*width+x))
  }
  const sample=samplePhotoPixels({width,height,data},{logo:true})
  let bright=0,dark=0
  for(let i=0;i<1000;i++){
    const p=sample((i+.5)/1000)
    assert.ok(Math.abs(p.x)<=.75 && Math.abs(p.y)<=.5)
    if(p.shade>.8)bright++
    if(p.shade<.2)dark++
  }
  assert.ok(dark>0 && bright>5*dark)
})

test('the first frame and all preparation stages animate the green logo while image decoding is unavailable',t=>{
  const width=360,height=270
  const media=Object.assign(new EventTarget(),{matches:false})
  const canvas=Object.assign(new EventTarget(),{
    width,height,clientWidth:width,getBoundingClientRect:()=>({width,height}),
    getContext:()=>({
      createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
      putImageData:image=>{pixels=image.data.slice()}
    })
  })
  let frame,pixels,view
  const globals={
    window:{matchMedia:()=>media},document:new EventTarget(),
    ResizeObserver:class {observe(){} disconnect(){}},
    requestAnimationFrame:fn=>{frame=fn;return 1},cancelAnimationFrame:()=>{frame=null},
    Image:class {decode(){return Promise.reject(Error('Image decoding unavailable'))}}
  }
  for(const [key,value] of Object.entries(globals)){
    const original=Object.getOwnPropertyDescriptor(globalThis,key)
    Object.defineProperty(globalThis,key,{configurable:true,value})
    t.after(()=>{if(original)Object.defineProperty(globalThis,key,original);else delete globalThis[key]})
  }
  const preview=mountParticles(canvas,()=>new Promise(()=>{}),next=>{view=next})
  try{
    let time=100,previous
    for(const status of ['preparing','uploading','submitting','queued']){
      preview.setTask({status})
      frame(time)
      assert.equal(view,'logo')
      let green=0
      for(let i=0;i<pixels.length;i+=4){
        if(pixels[i+3]>50 && pixels[i+1]>pixels[i] && pixels[i+1]>pixels[i+2])green++
      }
      assert.ok(green>1000,'The logo must be visible during '+status)
      if(previous)assert.notDeepEqual(pixels,previous,'The logo must keep moving')
      previous=pixels;time+=100
    }
  }finally{preview.dispose()}
})
