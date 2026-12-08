// A generated character sheet has its portrait on the left. Keep the face
// and hair as the identity reference when the clothing itself is changing.
function sheetPortrait(width,height){
  if(Math.abs(width/height-16/9)>0.08)return null
  return [0,0,Math.round(width*.30),Math.round(height*.60)]
}

// Remove only near-white margins around the complete product. Inspect a
// thumbnail, but take the final crop from the full-resolution source.
function productBounds(img){
  const width=img.naturalWidth,height=img.naturalHeight
  const size=Math.min(1,640/Math.max(width,height))
  const sample=document.createElement('canvas')
  sample.width=Math.max(1,Math.round(width*size));sample.height=Math.max(1,Math.round(height*size))
  const ctx=sample.getContext('2d',{willReadFrequently:true})
  ctx.fillStyle='white';ctx.fillRect(0,0,sample.width,sample.height)
  ctx.drawImage(img,0,0,sample.width,sample.height)
  const {data}=ctx.getImageData(0,0,sample.width,sample.height)
  let left=sample.width,right=-1,top=sample.height,bottom=-1
  for(let y=0;y<sample.height;y++){
    for(let x=0;x<sample.width;x++){
      const i=(y*sample.width+x)*4
      if(Math.min(data[i],data[i+1],data[i+2])>=249)continue
      left=Math.min(left,x);right=Math.max(right,x)
      top=Math.min(top,y);bottom=y
    }
  }
  if(right-left<4||bottom-top<4)return null
  const pad=Math.ceil(Math.max(right-left,bottom-top)*.065)+2
  const x=Math.max(0,Math.floor((left-pad)*width/sample.width))
  const y=Math.max(0,Math.floor((top-pad)*height/sample.height))
  const w=Math.min(width,Math.ceil((right+1+pad)*width/sample.width))-x
  const h=Math.min(height,Math.ceil((bottom+1+pad)*height/sample.height))-y
  return w*h<width*height*.8?[x,y,w,h]:null
}

export async function focusOutfitReference(url,purpose){
  if(!url||!purpose)return url
  const img=new Image()
  img.src=url
  await img.decode()
  const rect=purpose==='portrait'?sheetPortrait(img.naturalWidth,img.naturalHeight):productBounds(img)
  if(!rect)return url
  const canvas=document.createElement('canvas')
  canvas.width=rect[2];canvas.height=rect[3]
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.drawImage(img,...rect,0,0,canvas.width,canvas.height)
  return canvas.toDataURL('image/jpeg',.96)
}

