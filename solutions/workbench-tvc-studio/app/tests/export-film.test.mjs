import test from 'node:test'
import assert from 'node:assert/strict'
import {assembleFilm} from '../public/assemble-film.mjs'
import {playFilmAudio} from '../public/film-audio.mjs'
import {Input,BlobSource,MP4,Output,BufferTarget,Mp4OutputFormat,EncodedPacket,EncodedPacketSink,EncodedVideoPacketSource} from '../public/mediabunny.mjs'

// Two 64 × 36 solid-color VP8 keyframes generated locally for this test.
const red=Buffer.from('cAMAnQEqQAAkAD4xGItEIiGhEVQAIAMEs4A7AAAVGmMcPgzAAP7p7P/4bVWVt//+JC/+JC/+JC/8P4AAAAA=','base64')
const green=Buffer.from('sAMAnQEqQAAkAD4xGItEIiGhEVQAIAMEs4A7AH4AABUaYxw+DMAA/uLgv//hVuGIZqv//vPn7nz9z5/zjAAAAA==','base64')

test('a baked voice skips external speech for just its own interval on the film timeline',()=>{
  const plays=[]
  const context={currentTime:0,createGain(){return {gain:{},connect(){}}},createBufferSource(){return {
    playbackRate:{},connect(gain){this.gain=gain;return gain},
    start(time,offset){plays.push([this.buffer.name,offset,this.gain.gain.value])},stop(){}
  }}}
  const tracks={music:{duration:40,name:'score'},narration:{duration:60,name:'voice'},rate:1.5}
  playFilmAudio(context,{},tracks,0,0,5,true)
  playFilmAudio(context,{},tracks,5,10,5,false)
  assert.deepEqual(plays,[['score',0,0.3],['score',5,0.3],['voice',15,1]])
})

async function clip(frames){
  const target=new BufferTarget()
  const output=new Output({format:new Mp4OutputFormat(),target})
  const source=new EncodedVideoPacketSource('vp8')
  output.addVideoTrack(source)
  await output.start()
  for(const [index,data] of frames.entries()){
    await source.add(new EncodedPacket(data,'key',index/4,1/4),
      index===0?{decoderConfig:{codec:'vp8',codedWidth:64,codedHeight:36}}:undefined)
  }
  await output.finalize()
  return new Blob([target.buffer],{type:'video/mp4'})
}

test('export retains source packet bytes including the first frame after a trimmed cut',async()=>{
  const blob=await assembleFilm([{blob:await clip([red,green,red]),seconds:0.375},{blob:await clip([green,red]),seconds:0.5}],'16:9',null,()=>{})
  const input=new Input({formats:[MP4],source:new BlobSource(blob)})
  try{
    const video=await input.getPrimaryVideoTrack()
    const frames=[]
    for await(const packet of new EncodedPacketSink(video).packets()){
      frames.push([packet.timestamp,packet.duration,packet.type,Buffer.from(packet.data)])
    }
    assert.deepEqual(frames,[[0,0.25,'key',red],[0.25,0.125,'key',green],[0.375,0.25,'key',green],[0.625,0.25,'key',red]])
    assert.equal(await video.computeDuration(),0.875)
    assert.equal(await input.getPrimaryAudioTrack(),null)
  }finally{input.dispose()}
})
