import { projectName } from './projects.mjs'
import {mirrorFile} from './project-folders.mjs'
import {fileLabel} from './locale.mjs'
import {decodeFilmAudio,playFilmAudio} from './film-audio.mjs'
import {clipAudioMix,filmSoundtrack} from './soundtrack.mjs'
import {exportCaptions} from './film-subtitles.mjs'
import {captionChunks,drawCaption} from './captions.mjs'

  function waitFor(video,event,timeout=30000){
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>finish(new Error('读取分镜超时，请检查视频链接后重试。')),timeout)
      const ok=()=>finish(),fail=()=>finish(new Error('分镜视频无法解码。请先确认每段视频可以播放。'))
      function finish(error){clearTimeout(timer);video.removeEventListener(event,ok);video.removeEventListener('error',fail);error?reject(error):resolve()}
      video.addEventListener(event,ok,{once:true});video.addEventListener('error',fail,{once:true})
    })
  }
  async function exportFilm(project,media,progress){
    const {musicReady,musicUrl}=filmSoundtrack(project,media)
    if(!musicReady)throw new Error('请先在第四步生成背景音乐。')
    const files=[]
    // 第 04 步「视频字幕」：开着时每镜带上字幕文字，合成时按样式烧进画面
    const subtitles=exportCaptions(project)
    let timeline=0
    for(const shot of project.shots){
      const storyOffset=timeline
      timeline+=shot.duration
      const url=media.get(shot.mediaKey)||shot.video?.url
      if(!url)continue
      const clipMix=clipAudioMix(project,shot)
      let res
      try{res=await fetch(url,{referrerPolicy:'no-referrer'})}catch{throw new Error('分镜链接不支持跨域读取，请下载分镜原片。')}
      if(!res.ok)throw new Error('分镜链接已失效，请使用已保存的原片。')
      const caption=subtitles.captions.get(shot.id)||''
      files.push({blob:await res.blob(),seconds:shot.duration,storyOffset,...clipMix,...(caption?{caption}:{})})
    }
    if(!files.length)throw new Error('请先完成至少一个分镜视频。')
    async function readAudio(url,label){
      if(!url)return null
      const res=await fetch(url)
      if(!res.ok)throw new Error(label+'无法读取，请在第四步检查后重试。')
      return res.blob()
    }
    const music=await readAudio(musicUrl,'背景音乐')
    const {assembleFilm}=await import('./assemble-film.mjs')
    const captionOptions=subtitles.style&&files.some(file=>file.caption)?{captionStyle:subtitles.style}:{}
    const blob=await assembleFilm(files,project.ratio,music,progress,null,timeline,captionOptions)??await recordFilm(files,project.ratio,music,progress,timeline,captionOptions.captionStyle)
    const url=URL.createObjectURL(blob),a=document.createElement('a')
    // 成片也存一份到项目的本机文件夹「成片/」
    void mirrorFile(project.id,projectName(project,''),project.id+'/film/'+Date.now(),blob,projectName(project,'')||fileLabel('TVC广告'))
    a.href=url;a.download=(projectName(project,'')||fileLabel('TVC广告'))+'.'+(blob.type.includes('mp4')?'mp4':'webm')
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
  }
  async function recordFilm(files,ratio,musicBlob,progress,filmDuration,captionStyle=''){
    if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)throw new Error('此浏览器未提供视频合成接口。请使用支持视频合成的桌面浏览器，或下载各分镜。')
    const mime=['video/mp4;codecs=avc1.42001E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))
    if(!mime)throw new Error('当前浏览器没有可用的视频编码器，可在分镜卡片下载原片。')
    const canvas=document.createElement('canvas')
    const [w,h]=ratio==='9:16'?[1080,1920]:ratio==='1:1'?[1080,1080]:[1920,1080]
    canvas.width=w;canvas.height=h
    const ctx=canvas.getContext('2d',{alpha:false}),stream=canvas.captureStream(30)
    const audio=new AudioContext(),mix=audio.createMediaStreamDestination()
    await audio.resume();for(const track of mix.stream.getAudioTracks())stream.addTrack(track)
    const recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:24000000,videoKeyFrameIntervalDuration:500})
    const loaded=[],resources=[],chunks=[]
    let recorderError
    recorder.addEventListener('dataavailable',ev=>{if(ev.data.size)chunks.push(ev.data)})
    recorder.addEventListener('error',ev=>{recorderError=ev.error||new Error('编码失败。')})
    try {
      let offset=0
      for(const file of files){
        const url=URL.createObjectURL(file.blob);resources.push(url)
        const video=document.createElement('video');video.playsInline=true;video.preload='auto'
        const ready=waitFor(video,'loadeddata');video.src=url;loaded.push(video);await ready
        const original=audio.createGain()
        original.gain.value=file.muteOriginal?0:1
        audio.createMediaElementSource(video).connect(original).connect(mix)
      }
      const wholeFilm=files.reduce((sum,file)=>sum+file.seconds,0)===filmDuration
      const actualDuration=loaded.reduce((sum,video,i)=>sum+Math.min(files[i].seconds,video.duration),0)
      const tracks=await decodeFilmAudio(audio,musicBlob,null,wholeFilm?actualDuration:filmDuration)
      const cues=files.map(file=>captionStyle&&file.caption?captionChunks(file.caption,file.seconds):[])
      function draw(video,i){
        const scale=Math.min(w/video.videoWidth,h/video.videoHeight),dw=video.videoWidth*scale,dh=video.videoHeight*scale
        ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);ctx.drawImage(video,(w-dw)/2,(h-dh)/2,dw,dh)
        const cue=cues[i]?.find(c=>video.currentTime>=c.from&&video.currentTime<c.to)
        if(cue)drawCaption(ctx,w,h,cue.text,captionStyle)
      }
      // A newly resumed AudioContext can stay at time zero while the device
      // initializes. Let its render clock start before playing the first shot.
      const silence=audio.createConstantSource()
      silence.offset.value=0;silence.connect(mix);silence.start()
      const warmup=audio.createBufferSource()
      warmup.buffer=audio.createBuffer(1,Math.ceil(audio.sampleRate*.06),audio.sampleRate)
      warmup.connect(mix)
      await new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>reject(new Error('音频设备未就绪，请保持页面在前台后重试。')),10000)
        warmup.onended=()=>{clearTimeout(timer);resolve()}
        warmup.start()
      })
      warmup.disconnect()
      for(let i=0;i<loaded.length;i++){
        const video=loaded[i],seconds=files[i].seconds
        progress(`正在合成镜头 ${i+1} / ${loaded.length}，请保持页面在前台…`)
        draw(video,i);await video.play()
        if(i===0)recorder.start(1000)
        else if(recorder.state==='paused')recorder.resume()
        const backing=playFilmAudio(audio,mix,tracks,offset,wholeFilm?offset:files[i].storyOffset,seconds,files[i].useShotNarration)
        await new Promise((resolve,reject)=>{
          let last=performance.now(),lastTime=video.currentTime
          function frame(){
            if(recorderError||video.error){reject(new Error('分镜播放或视频编码失败。'));return}
            draw(video,i)
            if(video.currentTime!==lastTime){lastTime=video.currentTime;last=performance.now()}
            if(video.ended||video.currentTime>=seconds){video.pause();resolve();return}
            if(performance.now()-last>20000){reject(new Error('视频播放停滞，请保持页面在前台后再试。'));return}
            requestAnimationFrame(frame)
          }frame()
        })
        if(i<loaded.length-1)recorder.pause()
        for(const source of backing){source.stop();source.disconnect()}
        offset+=Math.min(seconds,video.currentTime)
      }
      const done=new Promise(resolve=>recorder.addEventListener('stop',resolve,{once:true}))
      recorder.stop();await done
      if(recorderError||!chunks.length)throw new Error('广告片编码未完成。')
      return new Blob(chunks,{type:mime.split(';')[0]})
    } finally {
      if(recorder.state!=='inactive')recorder.stop()
      loaded.forEach(v=>{v.pause();v.removeAttribute('src');v.load()})
      resources.forEach(url=>URL.revokeObjectURL(url))
      stream.getTracks().forEach(t=>t.stop());await audio.close()
    }
  }

export {exportFilm}

