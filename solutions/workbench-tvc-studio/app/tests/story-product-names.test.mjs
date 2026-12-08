import test from 'node:test'
import assert from 'node:assert/strict'
import {generateStories} from '../services/writer.mjs'
import {productContext} from '../public/brief-product.mjs'

const ref=(number,name,kind='product')=>({id:'brief-ref-'+number,number,kind,name,description:'主体的可见轮廓和表面纹理。'})
const reply=value=>Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]})

async function write(t,options,extraction){
  let draft
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    if(url.endsWith('/tools/search'))return Response.json({results:[]})
    const [system,user]=JSON.parse(init.body).messages
    const input=JSON.parse(user.content)
    if(!input.references){
      assert.match(system.content,/productNames/)
      return reply({zh:'商品',en:'product',...extraction})
    }
    draft=input
    const products=[...(input.briefReferences||[]).filter(item=>item.kind==='product').map(item=>item.name),input.product?.name,...input.featuredSources].filter(Boolean)
    return reply({stories:['晨光','细节','轮廓'].map(title=>({
      title,angle:'侧光勾勒轮廓',summary:'展示表面工艺。',category:'品牌大片',subtype:'LV-05',hook:'视觉震撼',
      beats:[
        {step:'产品极近特写',text:products.join('、')+'置于桌面。\n旁白：“从轮廓看起。”'},
        {step:'感官卖点',text:'微距照亮表面纹理。\n旁白：“近一点，看清每一道纹理。”'},
        {step:'正面定格',text:'退至全景定格。\n旁白：“细节汇成全貌。”'}
      ],
    }))})
  })
  const result=await generateStories({apiKey:'test',duration:15,platform:'抖音',ratio:'9:16',...options})
  return {result,draft}
}

test('explicit numbered product names override swapped model assignments and apply to other views of the same product',async t=>{
  const brief='图1是 Cloud Buds Pro，图2是声屿 Mini，图3是图1背面，图4参考窗台。'
  const photos=[ref(1,'真无线耳机及充电盒'),ref(2,'黑色蓝牙耳机'),ref(3,'充电盒背面'),ref(4,'窗台','scene')]
  const extraction={featuredSources:['Cloud Buds Pro','声屿 Mini'],productNames:{
    'brief-ref-1':'声屿 Mini','brief-ref-2':'Cloud Buds Pro','brief-ref-3':'Cloud Buds Pro','brief-ref-4':'窗台'}}
  const {draft,result}=await write(t,{brief,briefReferences:photos},extraction)
  assert.deepEqual(result.productNames,{'brief-ref-1':'Cloud Buds Pro','brief-ref-2':'声屿 Mini','brief-ref-3':'Cloud Buds Pro'})
  assert.deepEqual(draft.briefReferences.map(p=>p.name),['Cloud Buds Pro','声屿 Mini','Cloud Buds Pro','窗台'])
  assert.deepEqual(draft.briefReferences.map(p=>p.recognizedName),[photos[0].name,photos[1].name,photos[2].name,undefined])
  assert.deepEqual(draft.featuredSources,extraction.featuredSources)
})

for(const brief of ['','图1是产品，图2参考背景']){
  test('an unnamed product retains its image identification with brief '+JSON.stringify(brief),async t=>{
    const refs=[{...ref(1,'上次使用的品名'),recognizedName:'真无线耳机及充电盒'},ref(2,'窗景','scene')]
    const {draft,result}=await write(t,{brief,briefReferences:refs},{featuredSources:['图1','产品'],productNames:{'brief-ref-1':brief?'产品':'猜测的型号'}})
    assert.deepEqual(result.productNames,{})
    assert.deepEqual(result.featuredSources,[])
    assert.equal(draft.briefReferences[0].name,'真无线耳机及充电盒')
  })
}

test('a text-only product keeps the full user name with no fabricated image binding',async t=>{
  const name='山月 S2 便携音箱'
  const {draft,result}=await write(t,{brief:'为'+name+'拍一支短片。'},{featuredSources:[name],productNames:{'brief-ref-missing':name}})
  assert.deepEqual(result.productNames,{})
  assert.deepEqual(draft.featuredSources,[name])
})

test('a missing translation of the optional search terms does not discard the identified product or stop the three drafts',async t=>{
  const name='山月 S2 便携音箱'
  const {result}=await write(t,{brief:'为'+name+'拍一段产品短片。'},
    {en:null,featuredSources:[name],brandMarkSource:''})
  assert.deepEqual(result.featuredSources,[name])
  assert.equal(result.stories.length,3)
})

test('a single clearly matching user name survives a missing model binding',async t=>{
  const name='vivo X 系列耳机'
  const options={brief:'为 '+name+' 拍一条通勤广告。',briefReferences:[ref(1,'真无线耳机及充电盒')]}
  const {draft,result}=await write(t,options,{featuredSources:[name],productNames:{}})
  assert.deepEqual(result.productNames,{'brief-ref-1':name})
  assert.equal(draft.briefReferences[0].name,name)
})

test('a single image can take an explicitly supplied product name without a common noun',async t=>{
  const {draft}=await write(t,{brief:'产品名称为「凌风」。',briefReferences:[ref(1,'桌面小风扇')]},
    {featuredSources:['凌风'],productNames:{}})
  assert.equal(draft.briefReferences[0].name,'凌风')
})

for(const [name,brief] of [
  ['vivo X 系列耳机支架','推广 vivo X 系列耳机支架。'],
  ['vivo X 系列耳机','推广 vivo X 系列耳机；图1仅作道具，另外设计商品。'],
]){
  test('a missing binding cannot rename an unrelated or supporting prop in '+brief,async t=>{
    const {result}=await write(t,{brief,briefReferences:[ref(1,'真无线耳机')]},{featuredSources:[name],productNames:{}})
    assert.deepEqual(result.productNames,{})
  })
}

test('legacy single-photo projects also prefer an authored name over the recognized product name',async t=>{
  const oldPhoto={name:'上一版月影台灯',recognizedName:'台灯',description:'弧形灯罩。'}
  const context=productContext(oldPhoto)
  assert.equal(context.product.recognizedName,'台灯')
  const {draft,result}=await write(t,{brief:'这款商品叫月影 Pro。',...context},
    {featuredSources:['月影 Pro'],productNames:{'brief-product':'月影 Pro'}})
  assert.deepEqual(result.productNames,{'brief-product':'月影 Pro'})
  assert.deepEqual(draft.product,{name:'月影 Pro',recognizedName:'台灯',description:'弧形灯罩。'})
})
