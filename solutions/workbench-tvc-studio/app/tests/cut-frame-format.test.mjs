import test from 'node:test'
import assert from 'node:assert/strict'
import {checkCutFrames} from '../services/cut-framing.mjs'

const shots=[{id:'earlier'},{id:'now'}]
const refs=[{id:'dress',name:'连衣裙',type:'prop'}]
const frame={assetId:'dress',crop:'主体局部',view:'侧面',size:70,part:'裙摆',visual:'裙摆在画面右侧展开。'}
function read(opening=frame,closing=frame,{detailOnly=false,history=[]}={}){
  return checkCutFrames(shots[1],{opening,closing},refs,history,shots,detailOnly)
}
function checkPath(fn,path){
  assert.throws(fn,error=>{
    assert.deepEqual(error.reviewPath,path)
    return true
  })
}

test('equivalent cut framing formats retain the crop, observation axis and visible details',()=>{
  const {opening,closing}=read(
    {...frame,assetId:' dress ',crop:' 局部特写 ',view:'俯拍',size:'约占画幅７０％',visual:'裙摆在右侧。\n焦点落在褶皱。'},
    {...frame,crop:'微距特写',view:'仰拍',size:'80.0%',part:' 裙摆\r\n褶皱 '},
    {detailOnly:true}
  )
  assert.deepEqual(opening,{...frame,view:'俯视',visual:'裙摆在右侧。 焦点落在褶皱。',subject:'prop:dress',name:'连衣裙'})
  assert.equal(closing.view,'仰视')
  assert.equal(closing.size,80)
  assert.equal(closing.crop,'微距细节')
  assert.equal(closing.part,'裙摆褶皱')
  assert.equal(read({...frame,view:'左前方平视'}).opening.view,'前侧面')
})

test('incomplete frames localize repairs to the affected field without guessing camera direction or assets',()=>{
  for(const size of ['0%','130%','40–70%',0.7,null])checkPath(()=>read(frame,{...frame,size}),['closing','size'])
  checkPath(()=>read({...frame,view:'平视'}),['opening','view'])
  checkPath(()=>read({...frame,view:'侧面或背面'}),['opening','view'])
  checkPath(()=>read({...frame,assetId:'missing'}),['opening','assetId'])
  checkPath(()=>read({...frame,visual:'{{Mixed 1}}'}),['opening','visual'])
  checkPath(()=>read(frame,null),['closing'])
})

test('canonicalized cut frames still enforce local crops and reject visually repeated cuts',()=>{
  checkPath(()=>read({...frame,crop:'主体全貌'},frame,{detailOnly:true}),['opening','crop'])
  checkPath(()=>read({...frame,crop:'微距特写',part:'整体'}),['opening','part'])
  const previous=read()
  assert.throws(()=>read({...frame,crop:'局部特写',size:'70 %',part:'裙\n摆'},frame,{history:[{id:'earlier',...previous}]}),/前镜尾帧与本镜首帧/)
})
