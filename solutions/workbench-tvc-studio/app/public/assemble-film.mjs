// Local browser distribution of Mediabunny 1.66.5 (MPL-2.0).
// Original package and source: https://registry.npmjs.org/mediabunny/-/mediabunny-1.66.5.tgz
import {
  Input, ALL_FORMATS, BlobSource, EncodedPacketSink, EncodedVideoPacketSource,
  AudioBufferSink, AudioBufferSource, CanvasSink, CanvasSource,
  BufferTarget, Output, Mp4OutputFormat, canEncodeAudio, canEncodeVideo,
} from './mediabunny.mjs'
import {decodeFilmAudio,playFilmAudio} from './film-audio.mjs'
import {captionChunks,drawCaption} from './captions.mjs'

const rate=48000
const epsilon=0.000001

// 逐帧合成都在页面主线程上画：编码器不排队时 await 只让出微任务，页面拿不到机会响应点击和重绘，
// 慢一点的电脑（没有硬件编码）上就是整页卡死、鼠标一直转圈。每干约 40 毫秒就让出一次，页面始终能动。
let lastBreath=0
export async function breathe(){
  const now=performance.now()
  if(now-lastBreath<40)return
  await new Promise(resolve=>setTimeout(resolve,0))
  lastBreath=performance.now()
}

async function canCopyVideo(clips,format,w,h){
  let signature
  for(const clip of clips){
    const {video,config,codec,start,end,nativeEnd}=clip
    if(!config||!format.getSupportedCodecs().includes(codec))return false
    const width=await video.getDisplayWidth(),height=await video.getDisplayHeight()
    if(Math.abs(width-height*w/h)>1)return false
    const key=JSON.stringify([codec,config.codec,config.codedWidth,config.codedHeight,width,height,
      config.colorSpace,await video.getTransformationMatrix(),Array.from(new Uint8Array(config.description||0))])
    if(signature&&signature!==key)return false
    signature=key
    const packets=new EncodedPacketSink(video)
    const first=await packets.getFirstPacket({verifyKeyPackets:true})
    if(first?.type!=='key'||Math.abs(first.timestamp-start)>epsilon)return false
    // A retained B-frame can reference a later display frame outside the trim.
    // Packet copy is safe only when the retained packets form a decode-order prefix.
    if(end<nativeEnd-epsilon){
      let pastEnd=false
      for await(const packet of packets.packets(undefined,undefined,{metadataOnly:true})){
        if(packet.timestamp>=end-epsilon)pastEnd=true
        else if(pastEnd)return false
      }
    }
  }
  return true
}

async function copyVideo(clip,source,offset){
  let first=true
  for await(const packet of new EncodedPacketSink(clip.video).packets()){
    if(packet.timestamp>=clip.end-epsilon)break
    const retimed=packet.clone({timestamp:offset+packet.timestamp-clip.start,
      duration:Math.min(packet.duration,clip.end-packet.timestamp)})
    await source.add(retimed,first?{decoderConfig:clip.config}:undefined)
    first=false
    await breathe()
  }
}

async function encodeVideo(clip,source,canvas,offset,captionStyle,tick=()=>{}){
  const ctx=canvas.getContext('2d',{alpha:false})
  const sink=new CanvasSink(clip.video,{width:canvas.width,height:canvas.height,fit:'contain',poolSize:1})
  let first=true
  for await(const frame of sink.canvases(clip.start,clip.end)){
    const time=Math.max(clip.start,frame.timestamp)
    const duration=Math.min(frame.timestamp+frame.duration,clip.end)-time
    if(duration<=0)continue
    ctx.drawImage(frame.canvas,0,0)
    // 字幕上屏：这一刻落在哪一屏就画哪一屏
    if(clip.captions){const at=time-clip.start,c=clip.captions.find(x=>at>=x.from&&at<x.to);if(c)drawCaption(ctx,canvas.width,canvas.height,c.text,captionStyle)}
    await source.add(offset+time-clip.start,duration,{keyFrame:first})
    first=false
    tick(offset+time-clip.start+duration)
    await breathe()
  }
  if(first)throw new Error('分镜未能解码出画面，请检查分镜原片。')
}

// 图片素材当静止镜头（营销成片用）：模糊的同图铺底，原图完整居中，缓慢推近；每秒 30 帧
async function encodeStill(clip,source,canvas,offset,captionStyle,tick=()=>{}){
  const ctx=canvas.getContext('2d',{alpha:false}),w=canvas.width,h=canvas.height,img=clip.still
  const bg=document.createElement('canvas');bg.width=w;bg.height=h
  const b=bg.getContext('2d'),cover=Math.max(w/img.width,h/img.height)
  b.filter='blur(36px) brightness(0.7)'
  b.drawImage(img,(w-img.width*cover)/2,(h-img.height*cover)/2,img.width*cover,img.height*cover)
  const fit=Math.min(w/img.width,h/img.height),frames=Math.max(1,Math.round(clip.duration*30))
  for(let k=0;k<frames;k++){
    const time=k/30,duration=Math.min(1/30,clip.duration-time)
    if(duration<=0)break
    const z=fit*(1+0.06*k/frames),iw=img.width*z,ih=img.height*z
    ctx.drawImage(bg,0,0)
    ctx.drawImage(img,(w-iw)/2,(h-ih)/2,iw,ih)
    if(clip.captions){const c=clip.captions.find(x=>time>=x.from&&time<x.to);if(c)drawCaption(ctx,w,h,c.text,captionStyle)}
    await source.add(offset+time,duration,{keyFrame:k===0})
    tick(offset+time+duration)
    await breathe()
  }
}

async function mixClip(clip,offset,tracks){
  const frames=Math.round((offset+clip.duration)*rate)-Math.round(offset*rate)
  const mix=new OfflineAudioContext(2,frames,rate)
  function add(buffer,at){
    const skip=Math.max(0,-at),when=Math.max(0,at)
    const duration=Math.min(buffer.duration-skip,clip.duration-when)
    if(duration<=0)return
    const node=mix.createBufferSource()
    node.buffer=buffer
    node.connect(original);node.start(when,skip,duration)
  }
  const original=mix.createGain()
  original.gain.value=tracks.narration&&!clip.useShotNarration?0.5:1
  original.connect(mix.destination)
  if(clip.audio&&!clip.muteOriginal){
    if(await clip.audio.canDecode()){
      const sink=new AudioBufferSink(clip.audio)
      for await(const sample of sink.buffers(undefined,clip.end)){add(sample.buffer,sample.timestamp-clip.start);await breathe()}
    }else{
      // Some browsers expose AAC only through their native container decoder.
      const buffer=await mix.decodeAudioData(await clip.blob.arrayBuffer())
      add(buffer,Math.max(0,await clip.audio.getFirstTimestamp())-clip.start)
    }
  }
  playFilmAudio(mix,mix.destination,tracks,offset,clip.storyOffset??offset,clip.duration,clip.useShotNarration)
  return mix.startRendering()
}

// Returns null for a browser/codec combination that needs the legacy recorder.
// options.captionStyle：给了就把每段的 caption（语音文字）烧进画面（此时一律逐帧合成，不走原画拼接）
// 每段也可以直接给 cues（[{from,to,text}]，相对这一段开头）代替 caption；给 image（图片 Blob）则这一段是静止画面
export async function assembleFilm(files,ratio,musicBlob,progress,narrationBlob,filmDuration,options={}){
  const inputs=[],clips=[]
  let output
  try{
    // trimStart：从素材的第几秒开始取（批量分剪用；整片导出不传，从头取）
    for(const {blob,seconds,storyOffset,muteOriginal,useShotNarration,trimStart=0,caption='',cues,image} of files){
      const captionsFor=duration=>{
        if(!options.captionStyle)return null
        const list=Array.isArray(cues)?cues.filter(c=>c?.text&&c.to>c.from):caption?captionChunks(caption,duration):null
        return list?.length?list:null
      }
      if(image){
        const duration=Math.max(0.1,Number(seconds)||0)
        clips.push({still:await createImageBitmap(image),start:0,end:duration,duration,storyOffset,muteOriginal:true,useShotNarration,captions:captionsFor(duration)})
        continue
      }
      const input=new Input({formats:ALL_FORMATS,source:new BlobSource(blob)})
      inputs.push(input)
      if(!await input.canRead())return null
      const video=await input.getPrimaryVideoTrack()
      if(!video)return null
      const first=Math.max(0,await video.getFirstTimestamp()),nativeEnd=await video.computeDuration()
      const start=first+Math.max(0,Math.min(Number(trimStart)||0,nativeEnd-first-0.05))
      const duration=Math.min(seconds,nativeEnd-start)
      if(!(duration>0))throw new Error('分镜没有可合成的画面。')
      clips.push({blob,video,start,duration,storyOffset,muteOriginal,useShotNarration,captions:captionsFor(duration),end:start+duration,nativeEnd,audio:await input.getPrimaryAudioTrack(),
        codec:await video.getCodec(),config:await video.getDecoderConfig()})
    }
    const [w,h]=ratio==='9:16'?[1080,1920]:ratio==='1:1'?[1080,1080]:[1920,1080]
    const format=new Mp4OutputFormat({fastStart:'in-memory'})
    const copy=!clips.some(c=>c.captions||c.still)&&await canCopyVideo(clips,format,w,h)
    let source,canvas
    if(copy)source=new EncodedVideoPacketSource(clips[0].codec)
    else{
      // 码率：整片导出默认 24 Mbps 当母版；营销成片、批量分剪是发平台的成品（平台会再压），传 12 Mbps，文件小一半、占内存少
      const config={width:w,height:h,bitrate:Number(options.bitrate)>0?Number(options.bitrate):24000000}
      if(!await canEncodeVideo('avc',config))return null
      for(const clip of clips)if(clip.video&&!await clip.video.canDecode())return null
      canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
      source=new CanvasSource(canvas,{codec:'avc',bitrate:config.bitrate,latencyMode:'quality'})
    }
    let sound,tracks
    if(musicBlob||narrationBlob||clips.some(c=>c.audio)){
      const config={sampleRate:rate,numberOfChannels:2,bitrate:192000}
      const codec=await canEncodeAudio('aac',config)?'aac':await canEncodeAudio('opus',config)?'opus':null
      if(!codec||typeof OfflineAudioContext==='undefined')return null
      sound=new AudioBufferSource({codec,bitrate:config.bitrate})
      const wholeFilm=files.reduce((sum,file)=>sum+file.seconds,0)===filmDuration
      if(wholeFilm)for(const clip of clips)clip.storyOffset=undefined
      const seconds=wholeFilm?clips.reduce((sum,clip)=>sum+clip.duration,0):filmDuration
      tracks=await decodeFilmAudio(new OfflineAudioContext(2,1,rate),musicBlob,narrationBlob,seconds)
    }
    const target=new BufferTarget()
    output=new Output({format,target})
    output.addVideoTrack(source,copy?{transformationMatrix:await clips[0].video.getTransformationMatrix()}:{})
    if(sound)output.addAudioTrack(sound)
    await output.start()
    let offset=0
    // 进度：第二个参数是已合成的比例（0–1），页面用它算「已用 / 预计还需」；最多每 0.5 秒报一次
    const total=clips.reduce((sum,clip)=>sum+clip.duration,0)||1
    let label='',told=0
    const tick=done=>{const now=performance.now();if(now-told<500)return;told=now;progress(label,Math.min(1,done/total))}
    for(const [i,clip] of clips.entries()){
      label=(copy?'正在原画拼接镜头 ':'正在逐帧合成镜头 ')+(i+1)+' / '+clips.length+'…'
      progress(label,offset/total)
      if(copy)await copyVideo(clip,source,offset)
      else if(clip.still)await encodeStill(clip,source,canvas,offset,options.captionStyle,tick)
      else await encodeVideo(clip,source,canvas,offset,options.captionStyle,tick)
      if(sound)await sound.add(await mixClip(clip,offset,tracks))
      offset+=clip.duration
    }
    source.close();sound?.close()
    await output.finalize()
    return new Blob([target.buffer],{type:'video/mp4'})
  }finally{
    try{if(output?.state==='started')await output.cancel()}
    finally{for(const input of inputs)input.dispose();for(const clip of clips)clip.still?.close?.()}
  }
}
