import {createStretchModule} from './signalsmith-stretch.mjs'

// Give existing phrase breaks part of the extra time before changing the performance tempo.
function spacePhrases(channels,rate,extra){
  const length=channels[0].length,window=Math.round(rate*.02),breaks=[]
  let quietStart=0
  for(let pos=0;pos<length;pos+=window){
    const end=Math.min(pos+window,length)
    let energy=0
    for(const channel of channels)for(let i=pos;i<end;i++)energy+=channel[i]*channel[i]
    if(energy/(channels.length*(end-pos))<.000035)continue
    if(quietStart>0&&pos-quietStart>=rate*.14)breaks.push(Math.floor((quietStart+pos)/2))
    quietStart=end
  }
  if(!breaks.length)return channels
  const gap=Math.min(Math.round(rate*.55),Math.floor(extra*.5/breaks.length))
  if(gap<=0)return channels
  return channels.map(channel=>{
    const spaced=new Float32Array(length+breaks.length*gap)
    let from=0,offset=0
    for(const at of breaks){
      spaced.set(channel.subarray(from,at),offset)
      offset+=at-from+gap
      from=at
    }
    spaced.set(channel.subarray(from),offset)
    return spaced
  })
}

export async function renderNarration(channels,rate,frames){
  if(!channels.length||!channels[0].length||!Number.isSafeInteger(frames)||frames<1)throw new Error('旁白没有可用音频或目标时长。')
  if(channels[0].length===frames)return channels
  if(frames>channels[0].length)channels=spacePhrases(channels,rate,frames-channels[0].length)
  const engine=await createStretchModule()
  engine._main()
  engine._presetDefault(channels.length,rate)
  const ahead=engine._inputLatency(),delay=engine._outputLatency(),window=ahead+delay
  const pointer=engine._setBuffers(channels.length,window)
  const speed=channels[0].length/frames,block=256
  const result=channels.map(()=>new Float32Array(frames))
  // Use the engine's buffered seek mode. Prime its output latency before frame zero.
  for(let out=-delay;out<frames;out+=block){
    const count=Math.min(block,frames-out),end=Math.round((out+delay)*speed)+ahead
    const start=end-window,first=Math.max(0,start),last=Math.min(channels[0].length,end)
    for(let c=0;c<channels.length;c++){
      const input=new Float32Array(engine.HEAP8.buffer,pointer+c*window*4,window)
      input.fill(0)
      if(last>first)input.set(channels[c].subarray(first,last),first-start)
    }
    engine._seek(window,speed)
    engine._process(0,count)
    if(out+count<=0)continue
    for(let c=0;c<result.length;c++){
      const output=new Float32Array(engine.HEAP8.buffer,pointer+(channels.length+c)*window*4,count)
      result[c].set(output.subarray(Math.max(0,-out)),Math.max(0,out))
    }
  }
  return result
}
