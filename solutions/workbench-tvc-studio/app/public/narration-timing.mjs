export async function fitNarration(blob,seconds){
  const rate=24000,frames=Math.round(seconds*rate)
  const decoder=new OfflineAudioContext(1,1,rate)
  const audio=await decoder.decodeAudioData(await blob.arrayBuffer())
  if(audio.length===frames)return blob
  const channels=Array.from({length:audio.numberOfChannels},(_,c)=>audio.getChannelData(c).slice())
  const worker=new Worker(new URL('./narration-worker.mjs',import.meta.url),{type:'module'})
  try{
    return await new Promise((resolve,reject)=>{
      worker.onmessage=({data})=>data.blob?resolve(data.blob):reject(new Error(data.error||'旁白时长校准失败。'))
      worker.onerror=()=>reject(new Error('旁白时长校准失败，请重新打开项目。'))
      worker.postMessage({channels,rate,frames},channels.map(channel=>channel.buffer))
    })
  }finally{worker.terminate()}
}
