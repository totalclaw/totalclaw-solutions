// 营销成片（独立页面）：一组素材 + 产品卖点 → AI 写几条不同角度的口播文案 → 确认后一键成片，每条文案出一条 MP4。
//   左：添加素材（视频进本机素材库并自动做 AI 分析；图片只留在页面里，合成时当静止镜头）+ 视频文案（AI 写文案 / 手动输入）
//   右：视频文案列表（可改标题和正文、勾选、重新生成、删除）+ 成片设置（AI 配音、背景音乐、字幕样式）+ 成片结果
// 合成：每条文案先整条配音一次（有配音模型时），按字数把配音时长分到每句；本机服务 /api/marketing/plan 给每句配素材片段；
// 字幕按句烧进画面；assemble-film.mjs 在浏览器里合成，成片存进工作目录「分剪导出/营销成片-…/」。
import {t,statusText} from './locale.mjs'
import {icon} from './icons.mjs'
import {studioHeaders} from './jimeng-account.mjs'
import {coverUrl} from './media-cover.mjs'
import {CAPTION_STYLES} from './captions.mjs'
import {filmSoundtrack,fitMusic} from './soundtrack.mjs'
import {toSrt} from './subtitles.mjs'
import {loadBrand,openBrandPanel} from './brand.mjs'
import {estimateSeconds,scriptSeconds,sentenceSeconds,shotCues,splitSentences} from './marketing-script.mjs'
import {etaText,fractionEta} from './progress-eta.mjs'
import {PUBLISH_BITRATE} from './film-quality.mjs'
import {pickState,restoreState,settleRunning,withProject} from './work-state.mjs'

const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const pad=n=>String(n).padStart(2,'0')
const clock=s=>{const v=Math.max(0,s||0);return pad(Math.floor(v/60))+':'+pad(Math.floor(v%60))}
const MAX_MATS=30
const DURATIONS=[15,30,60],RATIOS=['9:16','16:9','1:1']
const IMAGE_TYPES=['image/jpeg','image/png','image/webp']
const VIDEO_RE=/\.(mp4|mov|m4v|webm|mkv)$/i
/** 成片最后一句多停一会儿，别在最后一个字上硬切 */
const TAIL=0.5

function stamp(){
  const d=new Date()
  return d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+'-'+pad(d.getHours())+pad(d.getMinutes())+pad(d.getSeconds())
}
const safe=s=>String(s||'').replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').trim().slice(0,30)

async function post(path,body,headers={}){
  const r=await fetch(path,{method:'POST',cache:'no-store',headers:studioHeaders(headers),body})
  let data=null
  try{data=await r.json()}catch{}
  if(!r.ok)throw new Error(data?.error||t('本机服务没有完成操作（{0}）。',r.status))
  return data
}
const api=(path,body)=>post(path,JSON.stringify(body||{}),{'Content-Type':'application/json'})

/** 视频截一张缩略图（读不出就空） */
function videoThumb(blob){
  return new Promise(resolve=>{
    const url=URL.createObjectURL(blob),v=document.createElement('video')
    let seconds=0
    const done=thumb=>{clearTimeout(timer);v.removeAttribute('src');v.load();URL.revokeObjectURL(url);resolve({seconds,thumb})}
    const timer=setTimeout(()=>done(''),15000)
    v.preload='auto';v.muted=true;v.playsInline=true
    v.onloadedmetadata=()=>{seconds=Number.isFinite(v.duration)?v.duration:0;v.currentTime=Math.min(0.5,seconds/3)}
    v.onseeked=()=>{try{const c=document.createElement('canvas'),h=120;c.width=Math.max(40,Math.round(h*v.videoWidth/Math.max(1,v.videoHeight)));c.height=h;c.getContext('2d').drawImage(v,0,0,c.width,h);done(c.toDataURL('image/jpeg',0.7))}catch{done('')}}
    v.onerror=()=>done('')
    v.src=url
  })
}
/** 配音时长（秒）；解不出返回 0 */
async function audioSeconds(blob){
  try{return (await new OfflineAudioContext(1,1,48000).decodeAudioData(await blob.arrayBuffer())).duration||0}catch{return 0}
}
function base64Blob(b64,type){
  const bin=atob(b64),bytes=new Uint8Array(bin.length)
  for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i)
  return new Blob([bytes],{type})
}

/**
 * @param {{pages:object, header:(view:string)=>string, toast?:(m:string)=>void, apiKey?:()=>string,
 *   project:()=>object, media:()=>Map, openBatch?:(o?:object)=>void}} o
 */
export function createMarketingPage(o){
  const page=document.createElement('div')
  page.id='marketingPage';page.className='tp-page mk-page'
  o.pages.add('marketing',page,{canLeave(){
    if(st.running){st.error=t('正在合成，请等合成结束或点「停止」后再离开。');render();return false}
    return true
  },repaint:()=>render()})

  // 素材：{key, kind:'video'|'image', name, seconds, thumb, lib?, analysis?, file?, blob?, state:'uploading'|'ready'|'failed', error?}
  const st={
    tab:'ai',product:'',points:'',audience:'',offer:'',duration:30,ratio:'9:16',count:3,manual:'',
    mats:[],lib:[],libOpen:false,libLoaded:false,
    scripts:[],busy:'',error:'',note:'',genBusy:false,regen:'',
    voice:true,tts:null,music:'none',localMusic:null,captionStyle:'clean',keepAudio:false,
    running:false,stop:false,results:[],folder:'',
  }
  let seq=0,pollTimer=0,etaTimer=0
  // ── 跟着项目走（work-state.mjs）：文案、素材、选项和已出的成片存进项目，重新打开接着做 ──
  const DEF=pickState(st,Object.keys(st))
  const KEYS=['tab','product','points','audience','offer','duration','ratio','count','manual','scripts','voice','music','localMusic','captionStyle','keepAudio','folder']
  const here=path=>withProject(path,o.work?.project())
  function remember(){
    if(!o.work||page.hidden)return
    o.work.save('marketing',{...pickState(st,KEYS),
      // 视频素材只记素材库 id（文件在素材库里），图片素材连文件一起存；缩略图地址每次重新生成
      mats:st.mats.filter(m=>m.state==='ready').map(m=>m.kind==='image'?{key:m.key,kind:'image',name:m.name,file:m.file}
        :{key:m.key,kind:'video',lib:m.lib,name:m.name,seconds:m.seconds,coverV:m.coverV||0,coverSource:m.coverSource||''}),
      // 成片本身在项目文件夹里，这里只记文件名和结果
      results:st.results.map(r=>pickState(r,['id','index','title','state','msg','note','file','error','seconds','size','voiced','lib']))})
  }
  /** 换成当前项目里存的内容（没存过就是空白的） */
  function restore(){
    const saved=o.work?.load('marketing')||null
    for(const m of st.mats)if(m.kind==='image'&&m.thumb?.startsWith('blob:'))URL.revokeObjectURL(m.thumb)
    for(const r of st.results)if(r.url)URL.revokeObjectURL(r.url)
    restoreState(st,DEF,saved)
    st.mats=(saved?.mats||[]).map(m=>m.kind==='image'?(m.file instanceof Blob?{...m,seconds:0,thumb:URL.createObjectURL(m.file),state:'ready'}:null)
      :m.lib?{...m,thumb:'',analysis:{state:'idle'},state:'ready'}:null).filter(Boolean)
    st.results=settleRunning((saved?.results||[]).map(r=>({...r})))
    // 新加的素材 / 文案编号接着存档里最大的往后排，不和已有的重号
    seq=Math.max(0,...[...st.mats.map(m=>m.key),...st.scripts.map(x=>x.id),...st.results.map(x=>x.id)].map(k=>Number(String(k).match(/(\d+)$/)?.[1])||0))
    for(const m of st.mats)if(m.kind==='video'){void loadCover(m);void loadThumb(m).then(()=>{if(m.analysis?.state==='running')watch()})}
  }
  /** 重新打开后预览 / 去剪辑：成片从项目文件夹读回来 */
  async function resultBlob(r){
    if(r.blob)return r.blob
    if(r.state!=='done'||!r.file||!st.folder)return null
    const res=await fetch(here('/api/batch-cut/file'),{method:'POST',cache:'no-store',headers:studioHeaders({'Content-Type':'application/json'}),body:JSON.stringify({folder:st.folder,file:r.file})})
    if(!res.ok){let m='';try{m=(await res.json()).error}catch{}throw new Error(m||t('成片读取失败。'))}
    r.blob=await res.blob()
    return r.blob
  }
  const music=()=>{try{return filmSoundtrack(o.project(),o.media())}catch{return {musicReady:false}}}
  const videoSeconds=()=>st.mats.filter(m=>m.kind==='video'&&m.state==='ready').reduce((a,m)=>a+(m.seconds||0),0)
  const imageCount=()=>st.mats.filter(m=>m.kind==='image').length
  /** 素材够不够：视频合计约 15 秒，或 5 张图片（混用时一张图按 3 秒算） */
  const enough=()=>videoSeconds()+imageCount()*3>=15
  const canWrite=()=>!!(st.product.trim()&&st.points.trim())
  const chosen=()=>st.scripts.filter(s=>s.on&&s.text.trim())
  const uploading=()=>st.mats.some(m=>m.state==='uploading')

  // ── 素材 ──
  async function loadLib(){
    try{st.lib=(await api('/api/media/list')).items.filter(it=>!it.job||it.job.state==='done');st.libLoaded=true}catch(err){st.error=err.message}
  }
  function addLib(it){
    if(st.mats.length>=MAX_MATS){st.error=t('最多添加 {0} 个素材。',MAX_MATS);return}
    if(st.mats.some(m=>m.lib===it.id))return
    const m={key:'lib-'+it.id,kind:'video',lib:it.id,name:it.name,seconds:it.seconds,thumb:'',analysis:it.analysis||{state:'idle'},state:'ready',coverV:it.coverV||0,coverSource:it.coverSource||''}
    st.mats.push(m)
    void loadCover(m)
    if(m.analysis.state==='done')void loadThumb(m)
    else if(m.analysis.state!=='running')void analyze(m)
    else watch()
  }
  /** 素材库封面（按内容挑的帧或用户选的）当素材缩略图，首帧空白的视频也有图 */
  async function loadCover(m){
    const u=await coverUrl({id:m.lib,coverV:m.coverV})
    if(u){m.thumb=u;paintMats()}
  }
  async function loadThumb(m){
    try{const r=await api('/api/media/status',{id:m.lib,thumbs:true});m.analysis=r.item.analysis;if(r.thumbs?.length)m.thumb||=r.thumbs.find(Boolean)||'';paintMats()}catch{/* 只影响缩略图 */}
  }
  async function analyze(m){
    try{const r=await api('/api/media/analyze',{id:m.lib});m.analysis=r.item.analysis?.state==='done'?r.item.analysis:{state:'running',progress:0}}catch{/* 没分析也能用：按 3 秒一段切 */}
    watch()
  }
  /** 分析中：每 2 秒取一次进度 */
  function watch(){
    clearTimeout(pollTimer)
    if(!st.mats.some(m=>m.analysis?.state==='running'))return
    pollTimer=setTimeout(async()=>{
      for(const m of st.mats.filter(x=>x.analysis?.state==='running')){
        try{const r=await api('/api/media/status',{id:m.lib,thumbs:true});m.analysis=r.item.analysis;if(r.thumbs?.length)m.thumb||=r.thumbs.find(Boolean)||''}catch{m.analysis={state:'failed'}}
      }
      paintMats();watch()
    },2000)
  }
  async function importFiles(files){
    for(const file of files){
      if(st.mats.length>=MAX_MATS){st.error=t('最多添加 {0} 个素材，多出的没有加入。',MAX_MATS);break}
      if(IMAGE_TYPES.includes(file.type)){
        if(file.size>30*1024*1024){st.error=t('图片「{0}」超过 30 MB。',file.name);continue}
        st.mats.push({key:'img-'+(++seq),kind:'image',name:file.name,seconds:0,thumb:URL.createObjectURL(file),file,state:'ready'})
        continue
      }
      if(!file.type.startsWith('video/')&&!VIDEO_RE.test(file.name)){st.error=t('「{0}」不是支持的视频或图片（JPG、PNG、WebP）。',file.name);continue}
      const m={key:'up-'+(++seq),kind:'video',name:file.name,seconds:0,thumb:'',blob:file,state:'uploading',analysis:{state:'idle'}}
      st.mats.push(m);paintMats()
      void videoThumb(file).then(i=>{m.thumb||=i.thumb;if(!m.seconds)m.seconds=Math.round(i.seconds*10)/10;paintMats()})
      try{
        const r=await fetch('/api/media/import?name='+encodeURIComponent(file.name),{method:'POST',cache:'no-store',headers:studioHeaders({'Content-Type':file.type||'video/mp4'}),body:file})
        const data=await r.json().catch(()=>null)
        if(!r.ok)throw new Error(data?.error||t('导入失败（{0}）。',r.status))
        Object.assign(m,{key:'lib-'+data.item.id,lib:data.item.id,seconds:data.item.seconds,state:'ready'})
        void loadCover(m)
        st.libLoaded=false
        void analyze(m)
      }catch(err){m.state='failed';m.error=err.message}
      paintMats();paintFoot()
    }
    render()
  }
  function removeMat(key){
    const i=st.mats.findIndex(m=>m.key===key)
    if(i<0)return
    const [m]=st.mats.splice(i,1)
    if(m.kind==='image')URL.revokeObjectURL(m.thumb)
  }
  /** 素材 → 片段表：分析过的视频用句子级片段；还没分析完的按 3 秒一段切；图片是一个静止片段 */
  function planMaterials(){
    return st.mats.filter(m=>m.state==='ready').map(m=>{
      if(m.kind==='image')return {id:m.key,name:m.name,still:true,segments:[{n:1,start:0,end:4,text:''}]}
      const segs=m.analysis?.state==='done'&&m.analysis.segments?.length?m.analysis.segments.map(g=>({n:g.n,start:g.start,end:g.end,text:g.text||''})):null
      if(segs)return {id:m.key,name:m.name,segments:segs}
      const n=Math.max(1,Math.round((m.seconds||3)/3)),len=(m.seconds||3)/n
      return {id:m.key,name:m.name,segments:Array.from({length:n},(_,i)=>({n:i+1,start:Math.round(i*len*100)/100,end:Math.round((i+1)*len*100)/100,text:''}))}
    })
  }
  async function loadBlobs(){
    const list=st.mats.filter(m=>m.kind==='video'&&m.state==='ready'&&!m.blob)
    for(const [i,m] of list.entries()){
      st.busy=t('正在读取素材 {0} / {1}…',i+1,list.length);paintBusy()
      const r=await fetch('/api/media/file?id='+encodeURIComponent(m.lib),{method:'POST',cache:'no-store',headers:studioHeaders({})})
      if(!r.ok)throw new Error(t('素材「{0}」读取失败，可能已从素材库删除。',m.name))
      m.blob=await r.blob()
    }
    st.busy=''
  }

  // ── 文案 ──
  const newScript=s=>({id:'s'+(++seq),title:s.title||t('营销文案'),angle:s.angle||'',text:s.text||'',on:true})
  function brief(){return {product:st.product.trim(),points:st.points.trim(),audience:st.audience.trim(),offer:st.offer.trim(),duration:st.duration,apiKey:o.apiKey?.()||''}}
  async function brandInfo(){
    try{const p=(await loadBrand()).profile||{};return {name:p.name||'',slogan:p.slogan||'',tone:p.tone||''}}catch{return {}}
  }
  async function writeScripts(){
    if(!canWrite()||st.genBusy)return
    st.genBusy=true;st.error='';st.note='';render()
    try{
      const r=await api('/api/marketing/scripts',{...brief(),count:st.count,brand:await brandInfo()})
      st.scripts=[...r.scripts.map(newScript),...st.scripts].slice(0,20)
      if(r.dropped)st.note=t('有 {0} 句带了资料里没有的数字或说法，已删掉。',r.dropped)
    }catch(err){st.error=err.message}
    st.genBusy=false;render()
  }
  async function rewrite(id){
    const s=st.scripts.find(x=>x.id===id)
    if(!s||st.regen)return
    if(!canWrite()){st.error=t('重新生成要用左边的产品名称和卖点，请先填好。');st.tab='ai';render();return}
    st.regen=id;st.error='';render()
    try{
      const r=await api('/api/marketing/scripts',{...brief(),count:1,angles:s.angle?[s.angle]:[],avoid:[s.text],brand:await brandInfo()})
      const n=r.scripts[0]
      Object.assign(s,{title:n.title,angle:n.angle||s.angle,text:n.text})
    }catch(err){st.error=err.message}
    st.regen='';render()
  }
  function addManual(){
    const text=st.manual.trim()
    if(!text)return
    // 用空行或「---」隔开可以一次加几条
    const parts=text.split(/\n\s*-{3,}\s*\n|\n\s*\n/).map(x=>x.replace(/\s*\n\s*/g,'').trim()).filter(Boolean).slice(0,10)
    st.scripts=[...parts.map((x,i)=>newScript({title:t('手动文案')+(parts.length>1?' '+(i+1):''),angle:'',text:x})),...st.scripts].slice(0,20)
    st.manual='';render()
  }
  async function fillBrand(){
    let d
    try{d=await loadBrand(true)}catch(err){st.error=err.message;render();return}
    const p=d.profile||{}
    const points=Array.isArray(p.points)?p.points.join('；'):String(p.points||'')
    if(p.name)st.product=p.name
    if(points)st.points=points
    if(p.audience)st.audience=String(p.audience)
    if(!points&&!p.audience){st.note=t('品牌资料里还没有卖点和人群，可以先补充。');render();await openBrandPanel({toast:o.toast});return}
    st.note=t('已用「{0}」的品牌资料填写，可以再修改。',p.name||t('品牌'))
    render()
  }

  // ── 合成 ──
  async function checkTts(){
    try{const r=await api('/api/media-models');st.tts=!!(r.host&&r.kinds?.find(k=>k.kind==='tts')?.usable)}catch{st.tts=false}
  }
  async function musicBlob(){
    if(st.music==='local'&&st.localMusic)return st.localMusic
    if(st.music==='project'){
      const m=music()
      if(!m.musicUrl)return null
      const r=await fetch(m.musicUrl)
      if(!r.ok)throw new Error(t('项目背景音乐无法读取，请换成本地音乐或不加音乐。'))
      return r.blob()
    }
    return null
  }
  async function make(){
    const list=chosen()
    if(!list.length||st.running)return
    if(!enough()){st.error=t('素材不够：视频合计至少约 15 秒，或至少 5 张图片。');render();return}
    if(uploading()){st.error=t('还有素材在上传，请稍候。');render();return}
    st.running=true;st.stop=false;st.error='';st.note=''
    st.folder=t('营销成片')+'-'+(safe(st.product)||t('未命名'))+'-'+stamp()
    for(const r of st.results)if(r.url)URL.revokeObjectURL(r.url)
    st.results=list.map((s,i)=>({id:s.id,index:i+1,title:s.title,state:'waiting',msg:'',note:'',file:''}))
    render()
    // 每秒刷新「已用 / 预计还需」，等配音、等配画面这些没有进度的步骤也能看到时间在走
    clearInterval(etaTimer);etaTimer=setInterval(()=>{if(st.results.some(x=>x.state==='working'))paintResults()},1000)
    try{
      await loadBlobs()
      const materials=planMaterials()
      if(st.voice)await checkTts()
      const bgm=await musicBlob()
      const {assembleFilm}=await import('./assemble-film.mjs')
      for(const [k,s] of list.entries()){
        const r=st.results[k]
        if(st.stop){r.state='stopped';continue}
        r.state='working';r.started=Date.now();r.frac=null;paintResults()
        try{
          const sentences=splitSentences(s.text)
          if(!sentences.length)throw new Error(t('这条文案是空的。'))
          // 配音：整条一次，按字数把实际时长分到每句；没有配音模型就按语速估，只出字幕
          let narration=null,secs=null
          if(st.voice&&st.tts){
            r.msg=t('正在生成配音…');paintResults()
            try{
              const g=await api('/api/media-generate',{kind:'tts',text:sentences.join('')})
              const blob=g.audio?.base64?base64Blob(g.audio.base64,g.audio.mimeType||'audio/mpeg'):null
              const dur=blob?await audioSeconds(blob):0
              if(dur>0){narration=blob;secs=sentenceSeconds(sentences,dur)}
              else r.note=t('配音读不出来，这条只有字幕。')
            }catch(err){
              // 原因照实写出来（以前英文原因一律换成笼统的一句，看不出是哪家服务、为什么失败）
              const why=String(err?.message||'').replace(/\s+/g,' ').trim().slice(0,200)
              r.note=why?t('配音没有成功（{0}），这条只有字幕。',why):t('配音服务没有返回声音，这条只有字幕。可以在「模型配置 → 自有模型 → 语音合成」检查配音服务。')
            }
          }else if(st.voice)r.note=t('没有可用的配音模型，这条只有字幕，没有配音。')
          if(!secs)secs=sentences.map(estimateSeconds)
          secs[secs.length-1]=Math.round((secs[secs.length-1]+TAIL)*100)/100
          if(st.stop){r.state='stopped';continue}
          r.msg=t('AI 正在给每句话配画面…');paintResults()
          const plan=await api('/api/marketing/plan',{script:{sentences},materials,seconds:secs,seed:k,apiKey:o.apiKey?.()||''})
          if(plan.note)r.note=(r.note?r.note+' ':'')+t(plan.note)
          const files=[]
          let cur=-1,at=0
          for(const sh of plan.shots){
            if(sh.sentence!==cur){cur=sh.sentence;at=0}
            const m=st.mats.find(x=>x.key===sh.id)
            if(!m)continue
            const cues=shotCues(sentences[sh.sentence],secs[sh.sentence],at,at+sh.seconds)
            at+=sh.seconds
            files.push(m.kind==='image'?{image:m.file,seconds:sh.seconds,cues}:{blob:m.blob,seconds:sh.seconds,trimStart:sh.start,muteOriginal:!st.keepAudio,useShotNarration:false,cues})
          }
          if(!files.length)throw new Error(t('没有配上画面，请检查素材。'))
          const film=files.reduce((sum,f)=>sum+f.seconds,0)
          let bed=null
          if(bgm){try{bed=await fitMusic(bgm,film)}catch{r.note=(r.note?r.note+' ':'')+t('背景音乐读不出来，这条没有加音乐。')}}
          r.composeAt=Date.now()
          const blob=await assembleFilm(files,st.ratio,bed,(msg,frac)=>{r.msg=msg.replace('镜头','画面');r.frac=frac??null;paintResults()},narration,film,{captionStyle:st.captionStyle,bitrate:PUBLISH_BITRATE})
          if(!blob)throw new Error(t('当前环境没有可用的视频编码器，无法合成。'))
          r.file=pad(k+1)+'-'+(safe(s.title)||t('营销成片'))+'.mp4'
          r.msg=t('正在保存…');paintResults()
          await post(here('/api/batch-cut/save?folder='+encodeURIComponent(st.folder))+'&file='+encodeURIComponent(r.file),blob,{'Content-Type':'video/mp4'})
          // 封面：用到的素材里有自选封面的，按画面顺序取第一个嵌进成片（另存同名 JPG）；失败不影响成片
          const coverIds=[...new Set(plan.shots.map(sh=>st.mats.find(x=>x.key===sh.id)).filter(x=>x?.lib&&x.coverSource&&x.coverSource!=='auto').map(x=>x.lib))]
          if(coverIds.length)await api(here('/api/batch-cut/cover'),{folder:st.folder,file:r.file,ids:coverIds}).catch(()=>{})
          // 同名 SRT：每句一条，时间和成片一致
          const srt=toSrt(sentences.map((x,i)=>({seconds:secs[i],text:x})))
          if(srt)await post(here('/api/batch-cut/save?folder='+encodeURIComponent(st.folder))+'&file='+encodeURIComponent(r.file.replace(/\.mp4$/,'.srt')),new Blob([srt],{type:'application/x-subrip'}),{'Content-Type':'application/x-subrip'}).catch(()=>{/* 字幕失败不影响成片 */})
          Object.assign(r,{state:'done',msg:'',blob,seconds:film,size:blob.size,voiced:!!narration})
        }catch(err){
          r.state='failed';r.msg='';r.error=err.message||t('合成失败')
          if(/编码器/.test(err.message||''))throw err
        }
        paintResults()
      }
    }catch(err){st.error=err.message}
    finally{clearInterval(etaTimer);st.running=false;st.busy='';render()}
  }
  /** 去剪辑：把这条成片放进素材库，再打开批量分剪 */
  async function toEdit(id){
    const r=st.results.find(x=>x.id===id)
    if(!r)return
    try{
      if(!r.lib){
        if(!await resultBlob(r))return
        const up=await fetch('/api/media/import?name='+encodeURIComponent(r.file),{method:'POST',cache:'no-store',headers:studioHeaders({'Content-Type':'video/mp4'}),body:r.blob})
        const d=await up.json().catch(()=>null)
        if(!up.ok)throw new Error(d?.error||t('导入失败（{0}）。',up.status))
        r.lib=d.item.id
      }
      o.toast?.(t('成片已放进素材库，在批量分剪左侧素材库勾选「{0}」即可剪辑。',r.file))
      o.openBatch?.()
    }catch(err){st.error=err.message;render()}
  }

  // ── 界面 ──
  function matTile(m){
    const a=m.analysis
    const tag=m.state==='uploading'?`<i class="mk-tag run"><i class="dot-loader"></i>${t('上传中')}</i>`
      :m.state==='failed'?`<i class="mk-tag bad" title="${e(statusText(m.error)||'')}">${t('失败')}</i>`
      :m.kind==='image'?`<i class="mk-tag">${t('图片')}</i>`
      :a?.state==='running'?`<i class="mk-tag run">${t('分析 {0}%',Math.round((a.progress||0)*100))}</i>`
      :`<i class="mk-tag mono">${clock(m.seconds)}</i>`
    return `<div class="mk-mat" title="${e(m.name)}">${m.thumb?`<img src="${e(m.thumb)}" alt="">`:`<span class="mk-mat-ph">${icon(m.kind==='image'?'image':'film',22)}</span>`}
      ${tag}<button type="button" class="mk-mat-x" data-mk="removeMat" data-value="${e(m.key)}" ${st.running?'disabled':''} aria-label="${t('移除')}">${icon('close',12)}</button><small>${e(m.name)}</small></div>`
  }
  function matsBox(){
    const n=st.mats.length,vs=Math.round(videoSeconds()),ic=imageCount()
    const picker=st.libOpen?`<div class="mk-lib">${st.libLoaded?(st.lib.length?st.lib.map(it=>{const on=st.mats.some(m=>m.lib===it.id);return `<button type="button" class="mk-lib-row ${on?'on':''}" data-mk="pickLib" data-value="${e(it.id)}" ${on||st.running?'disabled':''}><span>${e(it.name)}</span><small class="mono">${clock(it.seconds)}${on?' · '+t('已添加'):''}</small></button>`}).join(''):`<p class="tiny">${t('素材库还是空的。')}</p>`):`<p class="tiny"><i class="dot-loader"></i> ${t('正在读取素材库…')}</p>`}</div>`:''
    return `<div class="mk-mats-box"><div class="mk-sec-head"><b>${t('添加素材')}</b><span class="mono tiny">${n}/${MAX_MATS}</span></div>
      <div class="mk-mats">${st.mats.map(matTile).join('')}${n<MAX_MATS?`<button type="button" class="mk-add" data-mk="addFiles" ${st.running?'disabled':''}>${icon('plus',20)}<small>${t('本地导入')}</small></button>`:''}</div>
      <input type="file" class="mk-files" accept="video/mp4,video/quicktime,video/webm,video/*,image/jpeg,image/png,image/webp" multiple hidden>
      <div class="mk-mats-foot"><button type="button" class="linkbtn" data-mk="libToggle" ${st.running?'disabled':''}>${icon('folder',14)} ${t(st.libOpen?'收起素材库':'从素材库添加')}</button></div>
      ${picker}
      <p class="tiny mk-hint ${n&&!enough()?'warn':''}">${t('支持视频和图片（JPG、PNG、WebP），视频合计至少约 15 秒，或至少 5 张图片。素材越多，画面越不重复。')}${n?' '+t('现有：视频 {0} 秒 · 图片 {1} 张',vs,ic):''}</p></div>`
  }
  const choiceRow=(key,list,cur,fmt=x=>x)=>`<div class="tp-choices">${list.map(x=>`<button type="button" class="choice ${cur===x?'selected':''}" data-mk="set" data-key="${key}" data-value="${x}" ${st.genBusy?'disabled':''}><b>${e(fmt(x))}</b></button>`).join('')}</div>`
  function left(){
    const ai=st.tab==='ai'
    const busy=st.genBusy
    const aiForm=`<div class="field"><div class="fieldhead"><label for="mkProduct">${t('产品名称')}<i class="mk-req">*</i></label><button type="button" class="linkbtn" data-mk="brandFill" ${busy?'disabled':''}>${t('用品牌资料填写')}</button></div>
        <input class="input" id="mkProduct" data-mk-field="product" maxlength="40" value="${e(st.product)}" placeholder="${t('例如：泰途AI 企业助手')}" ${busy?'disabled':''}></div>
      <div class="field"><label for="mkPoints">${t('产品卖点')}<i class="mk-req">*</i></label><textarea class="textarea" id="mkPoints" data-mk-field="points" rows="3" maxlength="600" placeholder="${t('写 2–5 个卖点，用逗号或换行隔开。只写真实情况，AI 不会另编数字。')}" ${busy?'disabled':''}>${e(st.points)}</textarea></div>
      <div class="field"><label for="mkAudience">${t('适用人群')}</label><input class="input" id="mkAudience" data-mk-field="audience" maxlength="100" value="${e(st.audience)}" placeholder="${t('例如：中小企业老板、行政和运营')}" ${busy?'disabled':''}></div>
      <div class="field"><label for="mkOffer">${t('优惠活动')}</label><input class="input" id="mkOffer" data-mk-field="offer" maxlength="100" value="${e(st.offer)}" placeholder="${t('例如：新用户免费试用 14 天（没有可不填）')}" ${busy?'disabled':''}></div>
      <div class="mk-settings"><b class="mk-sub">${t('视频设置')}</b>
        <div class="field"><div class="fieldhead"><span>${t('时长（秒）')}</span></div>${choiceRow('duration',DURATIONS,st.duration)}</div>
        <div class="field"><div class="fieldhead"><span>${t('画面比例')}</span></div>${choiceRow('ratio',RATIOS,st.ratio)}</div>
        <div class="field"><div class="fieldhead"><span>${t('文案条数')}</span></div>${choiceRow('count',[1,2,3,4,5],st.count)}</div></div>
      <button type="button" class="primary tp-wide" data-mk="gen" ${!canWrite()||busy?'disabled':''}>${busy?'<i class="dot-loader"></i> '+t('AI 正在写文案…'):icon('wand',15)+' '+t('生成文案')}</button>`
    const manualForm=`<div class="field"><label for="mkManual">${t('口播文案')}</label><textarea class="textarea" id="mkManual" data-mk-field="manual" rows="8" maxlength="3000" placeholder="${t('粘贴或输入要配音的文案。一次加几条时，用空行隔开。')}">${e(st.manual)}</textarea>
        <p class="tiny">${t('按语速约每秒 4.5 个字估时长：15 秒约 65 字，30 秒约 135 字。')}</p></div>
      <div class="field"><div class="fieldhead"><span>${t('画面比例')}</span></div>${choiceRow('ratio',RATIOS,st.ratio)}</div>
      <button type="button" class="primary tp-wide" data-mk="addManual" ${st.manual.trim()?'':'disabled'}>${icon('plus',15)} ${t('加入文案列表')}</button>`
    return `<aside class="mk-left" aria-label="${t('素材和文案')}"><section class="mk-sec">${matsBox()}</section>
      <section class="mk-sec"><div class="mk-sec-head"><b>${t('视频文案')}</b></div>
        <div class="bc-tabs" role="tablist"><button type="button" role="tab" aria-selected="${ai}" class="${ai?'on':''}" data-mk="tab" data-value="ai">${icon('wand',14)} ${t('AI 写文案')}</button><button type="button" role="tab" aria-selected="${!ai}" class="${ai?'':'on'}" data-mk="tab" data-value="manual">${icon('edit',14)} ${t('手动输入')}</button></div>
        ${ai?aiForm:manualForm}</section></aside>`
  }
  function card(s){
    const busy=st.regen===s.id,dis=st.running||busy?'disabled':''
    return `<article class="mk-card ${s.on?'on':''}" data-id="${s.id}"><div class="mk-card-head">
        <input type="checkbox" data-mk-on="${s.id}" ${s.on?'checked':''} ${st.running?'disabled':''} aria-label="${t('选中这条文案')}">
        <input class="mk-title" data-mk-field="title" data-id="${s.id}" maxlength="24" value="${e(s.title)}" aria-label="${t('标题')}" ${dis}>
        ${s.angle?`<span class="mk-angle">${e(s.angle)}</span>`:''}<span class="mono tiny mk-est" data-est="${s.id}">${t('约 {0} 秒',scriptSeconds(s.text))}</span></div>
      <textarea class="textarea mk-text" data-mk-field="text" data-id="${s.id}" rows="4" maxlength="1500" aria-label="${t('口播文案')}" ${dis}>${e(s.text)}</textarea>
      <div class="mk-card-foot"><span class="tiny" data-sents="${s.id}">${t('{0} 句',splitSentences(s.text).length)}</span>
        <button type="button" class="soft" data-mk="regen" data-value="${s.id}" ${dis||st.regen?'disabled':''}>${busy?'<i class="dot-loader"></i> '+t('正在重写…'):icon('reload',14)+' '+t('重新生成')}</button>
        <button type="button" class="soft" data-mk="del" data-value="${s.id}" ${dis}>${icon('trash',14)} ${t('删除')}</button></div></article>`
  }
  function options(){
    const m=music()
    const ttsNote=st.tts===false?`<p class="tiny">${t('没有可用的配音模型：成片只带字幕（可在「模型配置」里配置配音）。')}</p>`:''
    const dis=st.running?'disabled':''
    return `<div class="mk-opts">
      <label class="input-check"><input type="checkbox" id="mkVoice" ${st.voice?'checked':''} ${dis}>${t('AI 配音')}</label>
      <label class="input-check"><input type="checkbox" id="mkKeep" ${st.keepAudio?'checked':''} ${dis}>${t('保留素材原声')}</label>
      <label class="mk-opt">${t('背景音乐')}<select id="mkMusic" ${dis}><option value="none" ${st.music==='none'?'selected':''}>${t('不加')}</option>${m.musicReady?`<option value="project" ${st.music==='project'?'selected':''}>${t('当前项目的背景音乐')}</option>`:''}<option value="local" ${st.music==='local'?'selected':''}>${st.localMusic?e(t('本地：{0}',st.localMusic.name)):t('选本地音乐文件…')}</option></select></label>
      <input type="file" class="mk-music" accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/aac,audio/wav,audio/x-wav,audio/ogg,audio/flac,audio/*" hidden>
      <label class="mk-opt">${t('字幕')}<select id="mkCaption" ${dis}>${CAPTION_STYLES.map(c=>`<option value="${c.id}" ${st.captionStyle===c.id?'selected':''}>${t(c.label)}</option>`).join('')}</select></label>
      </div>${ttsNote}`
  }
  // 合成阶段有真实进度：按完成比例估「预计还需」；之前的配音、配画面只报这一条已用的时间
  function workingEta(r){
    const now=Date.now()
    if(r.composeAt&&r.frac!=null){const c=fractionEta(r.composeAt,r.frac,now);return etaText(t,{used:(now-r.started)/1000,left:c.left})}
    return etaText(t,{used:(now-(r.started||now))/1000,left:null})
  }
  function results(){
    if(!st.results.length)return '<div class="mk-results"></div>'
    const done=st.results.filter(r=>r.state==='done').length
    const row=r=>{
      const status=r.state==='done'?`<span class="mk-ok">${icon('check',14)} ${t('已完成')} · ${clock(r.seconds)} · ${(r.size/1048576).toFixed(1)} MB${r.voiced?' · '+t('含配音'):''}</span>`
        :r.state==='failed'?`<span class="mk-bad">${e(statusText(r.error))}</span>`
        :r.state==='working'?`<span class="busy-inline"><i class="dot-loader"></i> ${e(r.msg||t('正在合成…'))} · ${e(workingEta(r))}</span>`
        :r.state==='stopped'?`<span class="tiny">${t('已停止')}</span>`:`<span class="tiny">${t('排队中')}</span>`
      return `<div class="mk-result"><div class="mk-result-main"><b>${pad(r.index)} · ${e(r.title)}</b>${status}${r.note?`<small class="mk-note">${icon('info',12)} ${e(r.note)}</small>`:''}</div>
        ${r.state==='done'?`<div class="mk-result-act"><button type="button" class="soft" data-mk="preview" data-value="${r.id}">${icon(r.preview?'close':'play',14)} ${t(r.preview?'收起':'预览')}</button><button type="button" class="soft" data-mk="toEdit" data-value="${r.id}">${icon('film',14)} ${t('去剪辑')}</button></div>`:''}
        ${r.preview&&r.url?`<video class="mk-preview" controls playsinline src="${r.url}"></video>`:''}</div>`
    }
    return `<div class="mk-results"><div class="mk-sec-head"><b>${t('成片')}</b>${done?`<button type="button" class="soft" data-mk="reveal">${icon('folder',14)} ${t('打开文件夹')}</button>`:''}</div>
      ${done?`<p class="tiny">${o.work?t('已存到：项目文件夹 / 成片 / {0}',e(st.folder)):t('已存到：工作目录 / 分剪导出 / {0}',e(st.folder))}</p>`:''}${st.results.map(row).join('')}</div>`
  }
  function foot(){
    const n=chosen().length
    const why=!st.mats.length?t('先在左边添加素材'):!enough()?t('素材不够：视频合计至少约 15 秒，或至少 5 张图片'):uploading()?t('素材上传中…'):''
    return `<div class="mk-foot"><span class="tiny">${why?e(why):t('已选 {0} 条，每条出一条 MP4',n)}</span>
      ${st.running?`<button type="button" class="soft" data-mk="stop" ${st.stop?'disabled':''}>${t(st.stop?'正在停止…':'停止')}</button>`:''}
      <button type="button" class="primary" data-mk="make" ${!n||st.running||!!why?'disabled':''}>${st.running?'<i class="dot-loader"></i> '+t('正在成片…'):icon('spark',15)+' '+t('一键成片')+(n?` (${n})`:'')}</button></div>`
  }
  function right(){
    const list=st.scripts.length?`<div class="mk-cards">${st.scripts.map(card).join('')}</div>`
      :`<div class="mk-empty">${icon('text',30)}<p>${t('生成的视频文案会在这里展示，支持预览和编辑，确认文案后即可一键智能成片')}</p></div>`
    const all=st.scripts.length&&st.scripts.every(s=>s.on)
    return `<section class="mk-right" aria-label="${t('视频文案列表')}"><div class="mk-sec-head"><b>${t('视频文案列表')}</b>
        ${st.scripts.length?`<label class="input-check tiny"><input type="checkbox" id="mkAll" ${all?'checked':''} ${st.running?'disabled':''}>${t('全选')}</label>`:''}</div>
      ${list}${st.scripts.length?options()+foot():''}${results()}</section>`
  }
  function render(){
    if(page.hidden)return
    // 重绘后把光标放回原来的输入框
    const a=document.activeElement,keep=a&&page.contains(a)?{id:a.id,field:a.dataset?.mkField,sid:a.dataset?.id,s:a.selectionStart,e:a.selectionEnd}:null
    page.innerHTML=o.header('start')+`<main class="tp-main mk-main"><div class="tp-top"><button type="button" class="soft tp-back" data-action="start">${icon('left',14)} ${t('开始创作')}</button><div><h1>${t('营销成片')}</h1><p class="tiny">${t('添加素材、写好卖点，AI 写几条不同角度的口播文案；确认后一键成片：每句话配上素材画面，自动加字幕、配音和背景音乐。')}</p></div></div>
      <div class="mk-status">${st.busy?`<p class="busy"><i class="dot-loader"></i>${e(st.busy)}</p>`:''}${st.error?`<p class="error">${e(statusText(st.error))}</p>`:''}${st.note?`<p class="tp-warn">${icon('info',14)} ${e(st.note)}</p>`:''}</div>
      <div class="mk-body">${left()}${right()}</div></main>`
    if(keep){
      const el=keep.id?page.querySelector('#'+keep.id):keep.field?page.querySelector(`[data-mk-field="${keep.field}"][data-id="${keep.sid}"]`):null
      if(el&&!el.disabled){el.focus();try{el.setSelectionRange(keep.s,keep.e)}catch{}}
    }
    remember()
  }
  function paintMats(){const b=page.querySelector('.mk-mats-box');if(b)b.outerHTML=matsBox();paintFoot();remember()}
  function paintFoot(){const f=page.querySelector('.mk-foot');if(f)f.outerHTML=foot()}
  function paintResults(){const b=page.querySelector('.mk-results');if(b)b.outerHTML=results();remember()}
  function paintBusy(){const b=page.querySelector('.mk-status');if(b)b.innerHTML=st.busy?`<p class="busy"><i class="dot-loader"></i>${e(st.busy)}</p>`:''}

  page.addEventListener('click',async ev=>{
    const el=ev.target.closest('[data-mk]')
    if(!el||el.disabled)return
    const act=el.dataset.mk,val=el.dataset.value
    if(act==='tab'){st.tab=val;render();return}
    if(act==='set'){const k=el.dataset.key;st[k]=k==='ratio'?val:Number(val);render();return}
    if(act==='addFiles'){page.querySelector('.mk-files')?.click();return}
    if(act==='removeMat'){removeMat(val);st.error='';render();return}
    if(act==='libToggle'){st.libOpen=!st.libOpen;render();if(st.libOpen&&!st.libLoaded){await loadLib();render()}return}
    if(act==='pickLib'){const it=st.lib.find(x=>x.id===val);if(it){st.error='';addLib(it)}render();return}
    if(act==='brandFill'){await fillBrand();return}
    if(act==='gen'){await writeScripts();return}
    if(act==='addManual'){addManual();return}
    if(act==='regen'){await rewrite(val);return}
    if(act==='del'){st.scripts=st.scripts.filter(s=>s.id!==val);render();return}
    if(act==='make'){await make();return}
    if(act==='stop'){st.stop=true;paintFoot();return}
    if(act==='preview'){
      const r=st.results.find(x=>x.id===val)
      if(r&&!r.preview&&!r.url){try{if(await resultBlob(r))r.url=URL.createObjectURL(r.blob)}catch(err){st.error=err.message;render();return}}
      if(r?.url)r.preview=!r.preview
      paintResults();return
    }
    if(act==='toEdit'){await toEdit(val);return}
    if(act==='reveal'){try{const r=await api(here('/api/batch-cut/reveal'),{folder:st.folder});if(!r.opened){st.error=t('请到这个文件夹查看：{0}',r.path);render()}}catch(err){st.error=err.message;render()}return}
  })
  // 打字、勾选也存（不整页重绘的改动）
  page.addEventListener('input',()=>queueMicrotask(remember))
  page.addEventListener('change',()=>queueMicrotask(remember))
  page.addEventListener('input',ev=>{
    const el=ev.target,f=el.dataset?.mkField
    if(!f)return
    if(el.dataset.id){
      const s=st.scripts.find(x=>x.id===el.dataset.id)
      if(!s)return
      if(f==='title')s.title=el.value
      if(f==='text'){
        s.text=el.value
        const est=page.querySelector(`[data-est="${s.id}"]`);if(est)est.textContent=t('约 {0} 秒',scriptSeconds(s.text))
        const n=page.querySelector(`[data-sents="${s.id}"]`);if(n)n.textContent=t('{0} 句',splitSentences(s.text).length)
        paintFoot()
      }
      return
    }
    st[f]=el.value
    const g=page.querySelector('[data-mk="gen"]');if(g&&!st.genBusy)g.disabled=!canWrite()
    const m=page.querySelector('[data-mk="addManual"]');if(m)m.disabled=!st.manual.trim()
  })
  page.addEventListener('change',ev=>{
    const el=ev.target
    if(el.classList.contains('mk-files')){const files=[...el.files];el.value='';st.error='';void importFiles(files);render();return}
    if(el.classList.contains('mk-music')){
      const f=el.files?.[0];el.value=''
      if(f){st.localMusic=f;st.music='local'}else if(!st.localMusic)st.music='none'
      render();return
    }
    if(el.dataset.mkOn!==undefined){const s=st.scripts.find(x=>x.id===el.dataset.mkOn);if(s)s.on=el.checked;el.closest('.mk-card')?.classList.toggle('on',el.checked);const all=page.querySelector('#mkAll');if(all)all.checked=st.scripts.every(x=>x.on);paintFoot();return}
    if(el.id==='mkAll'){for(const s of st.scripts)s.on=el.checked;render();return}
    if(el.id==='mkVoice'){st.voice=el.checked;return}
    if(el.id==='mkKeep'){st.keepAudio=el.checked;return}
    if(el.id==='mkCaption'){st.captionStyle=el.value;return}
    if(el.id==='mkMusic'){
      st.music=el.value
      if(el.value==='local'&&!st.localMusic){page.querySelector('.mk-music')?.click()}
      return
    }
  })

  return {
    get open(){return o.pages.is('marketing')},
    /** fresh：换成当前项目里存的内容（从「开始创作」新建 / 从「我的项目」继续时）；正在出片时不换 */
    async show(opts={}){
      if(opts.fresh&&!st.running&&!st.genBusy&&!st.busy)restore()
      if(!o.pages.show('marketing'))return
      if(st.music==='none'&&!st.scripts.length&&music().musicReady)st.music='project'
      render()
      await Promise.all([checkTts(),loadBrand().catch(()=>{})])
      if(o.pages.is('marketing'))render()
    },
  }
}
