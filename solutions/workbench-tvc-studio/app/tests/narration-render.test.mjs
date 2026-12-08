import test from 'node:test'
import assert from 'node:assert/strict'
import {renderNarration} from '../public/narration-render.mjs'
import {waveBlob} from '../public/soundtrack.mjs'

test('short and long performances both fill the film, with the opening and final phrases at their recorded pitches',async()=>{
  const rate=24000,target=rate*20
  for(const seconds of [11,25]){
    const input=Float32Array.from({length:seconds*rate},(_,i)=>{
      const t=i/rate
      if(Math.abs(t-seconds/2)<.15)return 0
      return .35*Math.sin(2*Math.PI*(t<seconds/2?200:330)*t)
    })
    const [aligned]=await renderNarration([input],rate,target)
    assert.equal(aligned.length,target)
    for(const [start,hz] of [[.2,200],[19.3,330]]){
      const from=Math.round(start*rate)
      let crossings=0
      for(let i=from;i<from+rate/2;i++)if(aligned[i]<0&&aligned[i+1]>=0)crossings++
      assert.ok(Math.abs(crossings*2-hz)<=3)
    }
    const header=new DataView(await waveBlob([aligned],rate).arrayBuffer())
    assert.equal(header.getUint32(40,true)/header.getUint32(28,true),20)
  }
})

test('a recording already on time keeps its original samples',async()=>{
  const samples=[new Float32Array(24000)]
  assert.equal(await renderNarration(samples,24000,24000),samples)
})
