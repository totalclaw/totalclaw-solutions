// The encoder and the real-time recorder use the same film timeline and levels.
export async function decodeFilmAudio(context,musicBlob,narrationBlob,filmDuration){
  async function decode(blob,label){
    if(!blob)return null
    try{return await context.decodeAudioData(await blob.arrayBuffer())}
    catch{throw new Error(label+'无法解码，请在第四步试听后重试。')}
  }
  const [music,narration]=await Promise.all([decode(musicBlob,'背景音乐'),decode(narrationBlob,'旁白')])
  const rate=narration&&filmDuration>0?Math.max(1,narration.duration/filmDuration):1
  return {music,narration,rate}
}

export function playFilmAudio(context,destination,tracks,musicOffset,storyOffset,seconds,useShotNarration=false){
  const sources=[]
  const start=context.currentTime
  function play(buffer,offset,speed,level){
    if(!buffer||offset>=buffer.duration)return
    const node=context.createBufferSource(),gain=context.createGain()
    node.buffer=buffer;node.playbackRate.value=speed;gain.gain.value=level
    node.connect(gain).connect(destination)
    node.start(start,offset);node.stop(start+Math.min(seconds,(buffer.duration-offset)/speed))
    sources.push(node)
  }
  play(tracks.music,musicOffset,1,useShotNarration||tracks.narration?.duration>storyOffset*tracks.rate?0.3:1)
  if(!useShotNarration)play(tracks.narration,storyOffset*tracks.rate,tracks.rate,1)
  return sources
}
