import {renderNarration} from './narration-render.mjs'
import {waveBlob} from './soundtrack.mjs'

self.onmessage=async({data:{channels,rate,frames}})=>{
  try{
    const aligned=await renderNarration(channels,rate,frames)
    self.postMessage({blob:waveBlob(aligned,rate)})
  }catch(error){self.postMessage({error:error.message})}
}
