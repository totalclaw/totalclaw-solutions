import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFile} from 'node:fs/promises'
import {cropMarkImage,normalizeMarkRegions} from '../public/mark-crop.mjs'

test('logo boxes preserve their full extent and reject malformed or ambiguous coordinates',async()=>{
  const mark={kind:'text',label:' CALVIN KLEIN JEANS ',box:['0.25',-.004,.81,.25]}
  assert.deepEqual(normalizeMarkRegions([mark,{...mark,kind:'logo'},
    {...mark,box:[.6,.3,.1,.4]},{...mark,box:[.3,.4,.3,.5]},
    {...mark,box:[.3,NaN,.6,.7]},{...mark,box:[23,47,60,90]},
    {...mark,box:[0,,1,1]},{...mark,label:'  '},{...mark,kind:'product'}]),
    [{kind:'text',label:'CALVIN KLEIN JEANS',box:[.25,0,.81,.25]}])
  assert.deepEqual(normalizeMarkRegions(null),[])
  assert.deepEqual(mark.box,['0.25',-.004,.81,.25])
  await assert.rejects(cropMarkImage('anything',{...mark,box:[0,.4,0,1]}),/有效的标识位置/)
})

test('rejects whole-product boxes and multiline or reference-token labels but allows wide wordmarks',()=>{
  const mark={kind:'text',label:'Example Studio',box:[0,.48,1,.54]}
  assert.deepEqual(normalizeMarkRegions([
    {...mark,box:[0,0,1,1]},{...mark,box:[.04,.06,.98,.93]},
    {...mark,label:'原字样\n{{Mixed 4}}'},{...mark,label:'{{Mixed 1}}'},
    {...mark,label:'图2\u2028图3'},{...mark,label:'Mixed 20'},{...mark,label:'x'.repeat(161)},mark
  ]),[mark])
})

test('a reviewed full-frame plaque retains its entire box when normalized and recropped',()=>{
  const plaque={kind:'text',label:'铭牌上的型号和刻印',box:[0,.02,1,.99]}
  const full={...plaque,fillsFrame:true}
  assert.deepEqual(normalizeMarkRegions([plaque,{...plaque,fillsFrame:'true'}]),[])
  assert.deepEqual(normalizeMarkRegions(normalizeMarkRegions([full])),[full])
  const small={kind:'logo',label:'瓶盖徽标',box:[.48,.14,.52,.18]}
  assert.deepEqual(normalizeMarkRegions([{...small,fillsFrame:true}]),[small])
})

test('subpixel differences at the same wordmark deduplicate without merging two genuine inscriptions',()=>{
  const small={kind:'logo',label:'充电盒正面「vivo」字标',box:[.39,.51,.51,.54]}
  const larger={kind:'logo',label:'盒身深灰色「vivo」',box:[.389,.509,.511,.541]}
  const secondSite={...small,label:'耳机柄侧面「vivo」',box:[.25,.19,.29,.21]}
  const different={...small,label:'邻近的「35」字样',kind:'text',box:[.391,.511,.509,.539]}
  assert.deepEqual(normalizeMarkRegions([small,larger,secondSite,different]),[larger,secondSite,different])
})

const require=createRequire(import.meta.url)
let chromium
try{({chromium}=require('playwright'))}catch(error){if(error.code!=='MODULE_NOT_FOUND')throw error}

async function markImagePage(t){
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL})
  t.after(()=>browser.close())
  const page=await browser.newPage()
  const code=await readFile(new URL('../public/mark-crop.mjs',import.meta.url),'utf8')
  const moduleUrl='data:text/javascript;base64,'+Buffer.from(code).toString('base64')
  await page.evaluate(async url=>{window.markImageTools=await import(url)},moduleUrl)
  return page
}

test('a real browser crops and enlarges the original RGBA pixels with edge-clamped margins', {skip:!chromium,timeout:20000},async t=>{
  const page=await markImagePage(t)
  const result=await page.evaluate(async()=>{
    const {cropMarkImage}=window.markImageTools
    const source=document.createElement('canvas')
    source.width=100;source.height=40
    const ctx=source.getContext('2d')
    ctx.fillStyle='#ff8800';ctx.fillRect(50,0,50,40)
    ctx.fillStyle='#184874';ctx.fillRect(0,20,20,20)
    ctx.fillStyle='#fff';ctx.fillRect(2,24,3,6)
    const original=source.toDataURL('image/png')
    const png=await cropMarkImage(original,{label:'左下字标',kind:'logo',box:[0,.5,.2,1]})
    const image=new Image()
    image.src=png
    await image.decode()
    const output=document.createElement('canvas')
    output.width=image.naturalWidth;output.height=image.naturalHeight
    const pixels=output.getContext('2d')
    pixels.drawImage(image,0,0)
    const crop=pixels.getImageData(0,0,output.width,output.height).data
    // x: 0..22 and y: 17..39 are the exact rectangle including its safety
    // margin. Check every output pixel against the independently read source.
    const expected=ctx.getImageData(0,17,23,23).data
    let match=true
    for(let row=0;row<output.height;row++)for(let col=0;col<output.width;col++){
      const src=4*(Math.floor(row/4)*23+Math.floor(col/4))
      const dst=4*(row*output.width+col)
      for(let channel=0;channel<4;channel++)if(crop[dst+channel]!==expected[src+channel])match=false
    }
    const full=new Image()
    full.src=await cropMarkImage(original,{label:'满幅铭牌',kind:'text',box:[0,.02,1,.99],fillsFrame:true})
    await full.decode()
    return {width:output.width,height:output.height,png:png.startsWith('data:image/png;base64,'),
      full:[full.naturalWidth,full.naturalHeight],match,originalRetained:original===source.toDataURL('image/png')}
  })
  assert.deepEqual(result,{width:92,height:92,png:true,full:[400,160],match:true,originalRetained:true})
})

test('preserves all glyph pixels on separately located long, tilted and vertical product markings', {skip:!chromium,timeout:20000},async t=>{
  const page=await markImagePage(t)
  const results=await page.evaluate(async()=>{
    const {createMarkCropper,normalizeMarkRegions}=window.markImageTools
    const src=document.createElement('canvas')
    src.width=1400;src.height=1200
    const ctx=src.getContext('2d')
    ctx.font='bold 42px Arial'
    ctx.translate(90,175)
    ctx.rotate(.08)
    ctx.fillText('CALVIN KLEIN JEANS',0,0)
    ctx.resetTransform()
    ctx.translate(1050,280)
    ctx.rotate(Math.PI/2)
    ctx.fillText('CALVIN KLEIN JEANS',0,0)
    const source=src.toDataURL()

    function ink(data,width,height){
      let x0=width,y0=height,x1=-1,y1=-1,count=0
      for(let y=0;y<height;y++)for(let x=0;x<width;x++){
        if(data[(y*width+x)*4+3]){
          x0=Math.min(x0,x);y0=Math.min(y0,y)
          x1=Math.max(x1,x);y1=Math.max(y1,y);count++
        }
      }
      return {x0,y0,x1,y1,count}
    }
    const halves=[0,700]
    const original=halves.map(x=>ink(ctx.getImageData(x,0,700,1200).data,700,1200))
    const regions=normalizeMarkRegions(original.map((s,i)=>({
      kind:'logo',label:'CALVIN KLEIN JEANS',
      // The estimate is short on both ends and misses 12 pixels along
      // each long edge. The old crop cut off the tops of the letters.
      box:[(halves[i]+s.x0+12)/1400,(s.y0+12)/1200,(halves[i]+s.x1-12)/1400,(s.y1-12)/1200]
    })))
    const cropMark=await createMarkCropper(source)
    const results=[]
    for(const [i,region] of regions.entries()){
      const image=new Image()
      image.src=await cropMark(region)
      await image.decode()
      const crop=document.createElement('canvas')
      crop.width=image.naturalWidth;crop.height=image.naturalHeight
      const pixels=crop.getContext('2d')
      pixels.drawImage(image,0,0)
      const s=ink(pixels.getImageData(0,0,crop.width,crop.height).data,crop.width,crop.height)
      results.push({all:s.count===original[i].count,extent:[s.x1-s.x0,s.y1-s.y0],
        expected:[original[i].x1-original[i].x0,original[i].y1-original[i].y0],
        clearance:Math.min(s.x0,s.y0,crop.width-s.x1-1,crop.height-s.y1-1)})
    }
    return results
  })
  assert.equal(results.length,2)
  for(const result of results){
    assert.ok(result.all)
    assert.deepEqual(result.extent,result.expected)
    assert.ok(result.clearance>0)
  }
})

test('the visual review numbers every location on a separate reduced overview', {skip:!chromium,timeout:20000},async t=>{
  const page=await markImagePage(t)
  const result=await page.evaluate(async()=>{
    const {markReviewOverview}=window.markImageTools
    const src=document.createElement('canvas')
    src.width=2000;src.height=1000
    const ctx=src.getContext('2d')
    ctx.fillStyle='#ccc';ctx.fillRect(0,0,2000,1000)
    const source=src.toDataURL()
    const base={kind:'logo',label:'同款标记'}
    const image=new Image()
    image.src=await markReviewOverview(source,[{...base,box:[.25,.3,.45,.4]},{...base,box:[.7,.7,.9,.8]}])
    await image.decode()
    const reduced=document.createElement('canvas')
    reduced.width=image.naturalWidth;reduced.height=image.naturalHeight
    const pixels=reduced.getContext('2d')
    pixels.drawImage(image,0,0)
    function hasRedEdge(x,y){
      const colors=pixels.getImageData(x-4,y,8,1).data
      return [0,4,8,12,16,20,24,28].some(i=>colors[i]-colors[i+2]>100)
    }
    return {size:[reduced.width,reduced.height],first:hasRedEdge(400,280),second:hasRedEdge(1120,590),
      cleanCenter:pixels.getImageData(425,260,1,1).data[0]===204,
      empty:await markReviewOverview(source,[])===undefined}
  })
  assert.deepEqual(result,{size:[1600,800],first:true,second:true,cleanCenter:true,empty:true})
})
