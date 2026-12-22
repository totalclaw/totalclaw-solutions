import {projectCover} from './project-cover.mjs'
import {t,statusText,setLanguage,loadLanguage,currentLanguage,followHostLanguage} from './locale.mjs'
import {installLanguageMenu,languageMenuState,restoreLanguageMenu} from './language-menu.mjs'
import {boardTimer,learnedEta,mediaEtaText,mediaPace,nextEta,shotPace,stepPace,staleBoardStarts,storyEtaRange} from './eta-learning.mjs'
import {applySkillToBrief} from './skills.mjs'
import {createCanvasPage} from './canvas-page.mjs'
import {openLibtv as openLibtvWeb,libtvWebUrl} from './host-browser.mjs'
import {generationError,generationFailure,inventoryTimeoutMs,promptReviewTimeoutMs,readGenerationProgress,storyboardTimeoutMs,storyDeadlineMs} from './story-progress.mjs'
import {beginReview,continueReviews,reviewDestination} from './review-continuation.mjs'
import {channelRatio,serviceMessage} from './display-copy.mjs'
import {selectedTagCategory} from './creative-category.mjs'
import {numberStoryScript} from './story-numbering.mjs'
import {applyPhotoRecognition,attachBriefPhoto,briefPhotos,editableBriefPhotos,isBriefAsset,photoManifest,photoRecognitionFields,proposedMarkRegions,recognitionKey,referenceContext,renumberBriefPhotos,productPhotoMaxBytes,saveBriefProductNames} from './brief-product.mjs'
import {formatPropViews,propViewNames,readPropViews} from './prop-views.mjs'
import {showImagePreview,refreshAssetPreviews} from './image-viewer.mjs'
import {mainModelHint,e,button,header,workspace,maxStage,originalProgress,soundCard,voiceCountLabel,storyActionLabel} from './view.mjs'
import {assetText,seeds,types,detailLabels,shotFields} from './templates.mjs'
import {validateShotCuts} from './shot-cuts.mjs'
import {brandContext} from './brand-marks.mjs'
import {fresh,durationText,maxFilmSeconds,signature,storyContent,hasCurrentStories,currentStoryDraft,projectName,reachedStage,saveProject,getProject,listProjects,deleteProject,getMedia,saveMedia,mergeProjectImages,mergeStoryboardReceipts,mergeCompletedStoryboard,storyboardInput} from './projects.mjs'
import {storyboardJobs} from './storyboard-job.mjs'
import {modal,close,dialog,settings,modalError,deleteProjectDialog,assetEditor,accountPanel,storyEditor,shotEditor,captionEditor,briefPhotoEditor} from './dialogs.mjs'
import {accountRequest,imageData,ownMedia,studioHeaders} from './jimeng-account.mjs'
import {icon} from './icons.mjs'
import {exportFilm} from './export-film.mjs'
import {createBatchPage} from './batch-cut.mjs'
import {createMarketingPage} from './marketing-page.mjs'
import {createToolPages,mediaChannel} from './tool-pages.mjs'
import {createPages,keepTyped} from './pages.mjs'
import {createProjectsPage} from './projects-page.mjs'
import {narrationStylePresets} from './narration-presets.mjs'
import {readWriterPreference,saveWriterPreference} from './writer-key.mjs'
import {wardrobeDialog,compareLookDialog} from './dialogs.mjs'
import {lookSignature,lookSources,lookStatus,lookWaitMessage,namedWearables,needsFeaturedItemReview,reconcileUploadedWearables,uploadedWearableAmbiguities,waitingSource,imageChanged,outfitBlocker} from './character-looks.mjs'
import {applyFinishedImage,applyReviewedAssetText,awaitingImage,imageInProgress,imageCheckDelay,migrateImageJobs,normalizeSceneSettings,rememberFailedLookCorrection,sceneStyleInput,supersedeAssetImage,submitAssetImage,refreshAssetImage,wardrobeTargetCurrent} from './asset-images.mjs'
import {wardrobeTargets,garmentPart} from './wardrobe.mjs'
import {wearableCategoryFields} from './featured-items.mjs'
import {syncReplacedGarments} from './garment-copy.mjs'
import {fingerprint,needsVideoPhotoObservation,recordAppearanceChange,recordVideoPhotoObservation,videoPhotoRevision} from './asset-appearance.mjs'
import {focusOutfitReference} from './outfit-references.mjs'
import {localMagi,ownMaxSeconds,takesVoiceRefs,prepareSample,submitSample,fetchSample,sampleCheckDelay,validateVideoInputs} from './sample-videos.mjs'
import {assetFeatureField,certifyMarkCrops,needsMarkVerification,verifyMarkLocations} from './product-mark-details.mjs'
import {markReviewOverview} from './mark-crop.mjs'
import {advanceStoryboard,authorizeStoryboard,stillPromptBasis,storyboardPending,storyboardPlan} from './storyboard-frames.mjs'
import {defaultVideoPrompt,saveVideoPrompt,withReviewedShotAudio,canRegenerateVideo,hasLatestVideo,awaitingVideoResult,needsVideo,reviewInput,reviewedShot,applyReviews,flagPreviousDirection,videoPrompt,videoReferences,shotAssetSignature,appearanceAssetIds,invalidateVideoAppearance} from './video-prompts.mjs'
import {mostlyBlack} from './mark-originals.mjs'
import {restoreSilencedLabels} from './premium-audio.mjs'
import {removeSavedBodyInserts} from './body-inserts.mjs'
import {archiveRemovedAssets,mergeInventoryArchive,restoreInventoryAsset} from './inventory-archive.mjs'
import {videoPromptEditor} from './dialogs.mjs'
import {shotDirection,directionFields,directionVersion,alignShotDirection,withShotDirection,showsClothingChange,updateStoryboardShot,needsNarrationReview,needsDirectionReview} from './shot-direction.mjs'
import {soundTracks,soundSignature,currentSound,filmSoundtrack,fitMusic,shotVoices,shotSpeechSignature,speechEnabled,speechTakeChanged,narrationInput,narrationEdits,narrationDirection,narrationAuditionStyle,setNarrationEnabled} from './soundtrack.mjs'
import {narrationStyleIssue,repeatedNarrationSentence,voiceSampleLimit} from './narration-delivery.mjs'
import {awaitingSound,soundCheckDelay,readSoundResult} from './sound-results.mjs'
import {isVoiceTake,voiceTakeSpec,voiceTakeStyles,voiceTakes} from './voice-takes.mjs'
import {brandFacts,brandInsertText,brandNow,initBrand,onBrand,openBrandPanel,textMentionsBrand} from './brand.mjs'
import {initPolish} from './polish-module.mjs'
import {isModelSetupError} from './model-setup.mjs'
import {setSubtitleOption} from './film-subtitles.mjs'
import {applyShotCaption,captionDraft,captionVoiceover} from './shot-caption.mjs'
import {WORK_TOOLS,workTool,workSig} from './work-state.mjs'

  loadLanguage()
  // 跟随 qiye-app 系统语言：嵌在 qiye-app 里时地址带 ?hostLang=（宿主 <html lang>），宿主语言变了才覆盖手动选的语言
  followHostLanguage(new URLSearchParams(location.search).get('hostLang'))
  installLanguageMenu()
  const root=document.querySelector('#studio')
  let p=fresh(), busy='',error='',filter='all',edit=null,pending=null,saveTimer,toastTimer
  let progressInPreview=false
  let saved=true,storageError='',writeQueue=Promise.resolve()
  let deleteTarget=null,deletingProject=false,leavingDeletedProject=false
  const media=new Map()
  // 批量分剪是独立页面：打开时藏起 Studio 主区域，页面自己画页头（导航「批量分剪」高亮）
  // 独立页面（我的项目、批量分剪…）：和 Studio 主区域同级，同一时间只显示一个；离开页面回到 Studio 用 pages.show('studio')
  const pages=createPages(root)
  pages.painter('studio',()=>render())
  // 各功能页的工作状态存进当前项目（project.work[存档名]，见 work-state.mjs）；内容没变不重存
  const workSigs=new Map()
  const work={
    project:()=>p?{id:p.id,name:projectName(p,t('未命名创意'))}:null,
    load(key){const v=p?.work?.[key];if(!v)return null;workSigs.set(p.id+'|'+key,workSig(v));return v},
    save(key,snap){
      if(!p||!key)return
      const k=p.id+'|'+key,sig=workSig(snap)
      if(workSigs.get(k)===sig)return
      workSigs.set(k,sig);p.work={...(p.work||{}),[key]:snap};changed()
    },
  }
  const projectsPage=createProjectsPage({pages,header:()=>header(keys.writer||hasFilmKey(),'projects'),openBatch:opts=>{void flushDraft().then(()=>batchPage.show(opts))},
    openCanvas:project=>{void flushDraft().then(()=>canvasPage.show(null,{project}))}})
  const batchPage=createBatchPage({pages,work,header:()=>header(keys.writer||hasFilmKey(),'batch'),project:()=>p,media:()=>media,apiKey:()=>keys.hostWriter?'':keys.writer})
  // 技能写进创意描述：回到创作工作台第一步
  const useSkillInBrief=skill=>{if(!pages.show('studio'))return;close();p.brief=applySkillToBrief(p.brief,skill);if(p.stage!==0)setStage(0);render();void persist();toast(t('已把「{0}」写进创意描述，可以再修改。',t(skill.name)));byId('brief')?.focus()}
  const canvasPage=createCanvasPage({pages,header:view=>header(keys.writer||hasFilmKey(),view),mediaChannel,
    openStart:()=>{void toolPages.show('start')},openSkills:()=>{void toolPages.show('skills')},openModels:()=>{void toolPages.show('models')},useSkillInBrief})
  // 营销成片：素材 + 卖点 → AI 文案 → 一键成片（独立页面，从「开始创作」进入）
  const marketingPage=createMarketingPage({pages,work,toast:m=>toast(m),header:view=>header(keys.writer||hasFilmKey(),view),apiKey:()=>keys.hostWriter?'':keys.writer,
    project:()=>p,media:()=>media,openBatch:opts=>{void flushDraft().then(()=>batchPage.show(opts))}})
  const toolPages=createToolPages({pages,work,newWork:tool=>void newWorkDialog(tool),toast:m=>toast(m),header:view=>header(keys.writer||hasFilmKey(),view),keys:()=>keys,apiKey:()=>keys.hostWriter?'':keys.writer,
    openBatch:opts=>{void flushDraft().then(()=>batchPage.show(opts))},
    openMarketing:()=>{void flushDraft().then(()=>marketingPage.show())},
    projects:async()=>({current:p.id,list:(await listProjects()).map(x=>({id:x.id,updated:x.updated,cover:projectCover(x),name:projectName(x,t('未命名创意')),meta:new Date(x.updated).toLocaleString(currentLanguage(),{dateStyle:'short',timeStyle:'short'})}))}),openStudio:()=>{pages.show('studio');setStage(0)},
    // 技能广场「使用」：先新建一个项目，再打开这个项目自己的画布（画布跟着项目走，不同创作不会堆在同一张画布上）
    useSkill:skill=>void newWorkDialog('canvas',skill),
    // 技能广场里 LibTV 官方快捷的可选来源：当前项目里已在 LibTV 生成完的资产画面和样片视频
    libtvSources:()=>({projectId:p?.id||'',items:p?[
      ...(p.assets||[]).filter(a=>a.job?.channel==='libtv'&&a.job.status==='done'&&a.job.id).map(a=>({id:a.job.id,name:a.name||t('资产画面'),type:'image'})),
      ...(p.shots||[]).map((shot,i)=>shot.sample?.provider==='libtv'&&shot.sample.state==='done'?{id:shot.sample.id,name:t('镜头 {0}',i+1)+(shot.title?' · '+shot.title:''),type:'video'}:null).filter(Boolean)]:[]}),
    openCanvas:()=>{void canvasPage.show()},
    // 画布 @ 引用：这个项目在创作工作台里已出图的资产（正在编辑的项目用内存里最新的）
    projectAssets:async id=>{const pr=p?.id===id?p:await getProject(id);return (pr?.assets||[]).filter(a=>a.url&&a.name).map(a=>({id:a.id,name:String(a.name).replace(/[\s@]+/g,'').slice(0,20),url:a.url}))},
    onModels:()=>{if(keys.hostWriter)void refreshHostModel();void updateAccount('libtvAuth')}})
  const showProjects=async(message='')=>projectsPage.show(await listProjects(),p.id,message)
  let imageRun=null
  let lookReview
  const checkingSavedImages=new Set()
  let imageCheckTimer
  const decodingPreviews=new WeakSet()
  const imageUpdates=typeof BroadcastChannel==='function'?new BroadcastChannel('frame-studio-asset-images'):null
  function acceptStoredImages(record){
    if(mergeCompletedStoryboard(p,record)){localShotJobs?.stop();render()}
    mergeInventoryArchive(p,record)
    const updated=mergeProjectImages(p,record)
    const receipts=mergeStoryboardReceipts(p,record)
    if(!updated.length&&!receipts.length)return
    for(const shot of receipts)if(shot.mediaKey&&!media.has(shot.mediaKey))void restoreSharedVideo(p,shot)
    for(const asset of updated)refreshAssetPreviews(asset)
    if(p.stage>=2)render()
    const input=document.getElementById('videoPromptText')
    const editorAction=modal.querySelector('[data-action="saveVideoPrompt"]')
    if(p.stage===4&&!busy&&modal.open&&editorAction&&input&&!input.readOnly&&input.value===input.defaultValue){
      const shot=p.shots.find(s=>s.id===editorAction.dataset.value)
      if(shot&&!reviewedShot(p,shot)){
        close()
        void dispatch('editVideoPrompt',shot.id).catch(err=>{error=err.message;render()})
      }
    }
  }
  async function restoreSharedVideo(project,shot){
    const key=shot.mediaKey
    try{
      const blob=await getMedia(key)
      if(p!==project||shot.mediaKey!==key||!blob||media.has(key))return
      media.set(key,URL.createObjectURL(blob))
      if(p.stage===4)render()
    }catch{showSaveError()}
  }
  if(imageUpdates)imageUpdates.onmessage=async({data})=>{
    if(data?.projectId!==p.id)return
    try{acceptStoredImages(await getProject(data.projectId))}catch(err){showSaveError()}
    if(data.storyboardJob)resumeLocalShotJob()
  }
  function announceImage(project,asset){
    if(project===p)refreshAssetPreviews(asset)
    if(!storageError)imageUpdates?.postMessage({projectId:project.id})
  }
  const checkingSavedSamples=new Map(),submittingSamples=new Set()
  const drawingStoryboards=new Set()
  let storyboardTimer
  let sampleCheckTimer
  let startingVideos=false
  const checkingSounds=new Map(),submittingSounds=new Set()
  let soundCheckTimer
  let narrationController
  let narrationIssue=''
  let reviewController
  const checkingOriginals=new Set()
  const keys={writer:'',rememberWriter:document.documentElement.hasAttribute('data-local-studio'),writerStorageError:'',account:{state:'unknown'}}
  const localShotJobs=document.documentElement.hasAttribute('data-local-studio')?storyboardJobs({
    project:()=>p,writer:()=>keys.writer,flush:async()=>{await flushDraft();if(storageError)throw Error(storageError)},apply:applyShotResult,render,
    adopt:project=>{mergeCompletedStoryboard(p,project);error='';window.scrollTo({top:0,behavior:'instant'})},
    announce:projectId=>imageUpdates?.postMessage({projectId,storyboardJob:true}),
  }):null
  function resumeLocalShotJob(){
    localShotJobs?.restore().catch(err=>{storageError=err.message;showSaveError()})
  }
  // 方案内运行（qiye-app）：文本模型由 系统主模型提供，不用、也不保存 DeepSeek 密钥
  if(document.documentElement.hasAttribute('data-host-writer')){
    Object.assign(keys,{writer:'qiye-app',hostWriter:true,hostModel:''})
    void refreshHostModel()
  }else{
    try{Object.assign(keys,await readWriterPreference())}
    catch{keys.rememberWriter=false;keys.writerStorageError='无法读取浏览器保存的密钥，可重新输入后在本页使用。'}
  }
  async function refreshHostModel(){
    try{
      const r=await fetch('/api/host-writer',{method:'POST',cache:'no-store',headers:studioHeaders({'Content-Type':'application/json'}),body:'{}'})
      if(r.ok)keys.hostModel=String((await r.json()).model||'')
    }catch{/* 只影响「API 配置」里显示的模型名 */}
    const shown=document.getElementById('hostModelName')
    if(shown)shown.textContent=keys.hostModel
    // 主模型是哪家：泰途默认模型时故事设定里提示去配 DeepSeek（只换提示那一小块，不重画整页，免得打断输入）
    try{
      const r=await fetch('/api/host-settings',{method:'POST',cache:'no-store',headers:studioHeaders({'Content-Type':'application/json'}),body:JSON.stringify({method:'mainGet'})})
      if(r.ok)keys.mainProvider=String((await r.json())?.result?.active?.provider||'')
    }catch{/* 只影响提示 */}
    const hint=document.getElementById('mainModelHint')
    if(hint)hint.innerHTML=mainModelHint(keys.mainProvider)
  }
  let loginTimer,loginVersion=0
  const byId=id=>document.getElementById(id)
  const value=id=>byId(id)?.value?.trim()||''
  const hasFilmKey=()=>keys.account.state==='connected'
  function toast(message){byId('toast').textContent=statusText(serviceMessage(message));clearTimeout(toastTimer);toastTimer=setTimeout(()=>byId('toast').textContent='',3800)}
  function showSaveError(){
    const el=byId('saveError')
    if(el)el.textContent=statusText(serviceMessage(storageError))
  }
  function render(){
    scheduleImageChecks()
    scheduleSampleChecks()
    scheduleStoryboards()
    scheduleSoundChecks()
    const opened=root.querySelector('.storyboard-blockage[open]')?.dataset.blockage
    const focused=document.activeElement?.closest('.storyboard-blockage')&&document.activeElement.tagName
    const retryFocused=document.activeElement?.matches('[data-blockage-retry]')
    // 忙时进度一更新就整页重画；语言下拉开着的话重画后照原样打开、焦点回到原来的选项
    const languageMenu=languageMenuState(root)
    root.innerHTML=workspace(p,{ownLimits:keys.account?.channel==='own'?keys.account.limits:null,busy:progressInPreview?'':busy,error,filter,media,imageRun,storyboardJob:localShotJobs?.visible(),mainProvider:keys.mainProvider||'',writingNarration:!!narrationController&&!narrationController.signal.aborted,narrationIssue,configured:keys.writer||hasFilmKey(),channel:'libtv'})
    const disclosure=root.querySelector('.storyboard-blockage')
    if(disclosure){
      disclosure.open=disclosure.dataset.blockage===opened
      if(focused==='SUMMARY'||focused==='BUTTON')disclosure.querySelector(focused.toLowerCase())?.focus({preventScroll:true})
    }
    if(retryFocused)root.querySelector('[data-blockage-retry]')?.focus({preventScroll:true})
    if(busy){
      root.querySelectorAll('button:not([data-action=imageview]):not([data-lang-toggle]),input,select:not(#studioLanguage),textarea').forEach(x=>x.disabled=true)
    }
    restoreLanguageMenu(languageMenu,root)
    showSaveError()
    briefBrandHint()
    tickStory()
    if(p.stage===2&&!busy){
      for(const asset of p.assets)if(asset.imagePreviewPending&&!decodingPreviews.has(asset))void displayAssetPreview(p,asset)
    }
  }
  /** 创意描述提到自家品牌（泰途AI 等）时：有品牌资料就给「插入品牌介绍」，没有就引导去补充 */
  function briefBrandHint(){
    const box=byId('briefBrand')
    if(!box)return
    const name=brandNow()?.profile?.name
    if(!name||!textMentionsBrand(p.brief)){box.innerHTML='';return}
    const inserted=p.brief.includes('【'+name+'介绍】')
    box.innerHTML=brandFacts()
      ?(inserted?`<span>${icon('check',14)} ${e(t('已带上「{0}」的品牌介绍',name))}</span>`:`<span>${icon('info',14)} ${e(t('提到了「{0}」，可以把品牌介绍一起写进去，故事会更贴合',name))}</span><button type="button" class="linkbtn" data-action="brandInsert">${t('插入品牌介绍')}</button>`)+`<button type="button" class="linkbtn" data-action="brandEdit">${t('品牌资料')}</button>`
      :`<span>${icon('info',14)} ${e(t('提到了「{0}」，但还没有品牌介绍',name))}</span><button type="button" class="linkbtn" data-action="brandEdit">${t('补充品牌资料')}</button>`
  }
  initBrand()
  onBrand(()=>briefBrandHint())
  // 「编辑方案」保存和 AI 润色「采用」共用：同样的指纹处理、重画、保存
  async function commitStoryEdit(story,fields){
    // Keep the original story fingerprint when an older draft only gained display numbering.
    const previousContent=storyContent(story)
    for(const [key,text] of Object.entries(fields)){
      const previous=key==='script'?numberStoryScript(story.script,p.brief):(story[key]??'').trim()
      if(text!==previous)story[key]=text
    }
    if(p.shots.length&&p.shotsStory===story.id&&!p.shotsStoryContent&&storyContent(story)!==previousContent)p.shotsStoryContent=previousContent
    render()
    await persist();toast(storageError||'方案修改已保存。')
  }
  // 「编辑分镜」保存和 AI 润色「采用」共用：同样的卡内镜头处理、资产复核失效、保存。readCut 读多镜头卡每个镜头的值
  async function commitShotEdit(shot,fields,direction,readCut=(i,key)=>shot.cuts[i][key]){
    const multi=shot.cuts?.length>1
    const cuts=shot.cuts?.length?validateShotCuts(shot.cuts.map((cut,i)=>({
      storyShotIds:cut.storyShotIds,duration:multi?readCut(i,'duration'):fields.duration,
      ...Object.fromEntries(['visual','framing','camera'].map(key=>[key,multi?readCut(i,key):fields[key]!==shot[key]?fields[key]:cut[key]]))
    })),fields.duration):undefined
    if(updateStoryboardShot(shot,fields,direction,cuts)){
      p.storyboardNeedsAssets=true
      invalidateAssetReview([shot.id])
      await persist()
    }
  }
  // AI 润色：故事方案 / 分镜卡 / 音乐配音卡；「采用」走上面同一条保存路径（音乐配音卡等同在输入框里手动改）
  initPolish({
    project:()=>p,busy:()=>busy,
    writerKey:()=>keys.writer,writerReady:()=>requireKeys('writer',async()=>{}),
    context:()=>({brief:p.brief.trim(),platform:p.platform,duration:p.duration}),
    apply:{
      // 创意描述：等同在输入框里手动改（字数、标签、故事是否过期都走输入框同一套处理）
      async brief(_id,fields){
        const box=byId('brief')
        if(!box||box.disabled)return false
        box.value=fields.brief.slice(0,2000)
        box.dispatchEvent(new Event('input',{bubbles:true}))
        await persist();toast(storageError||'创意描述已更新。')
      },
      async story(id,fields){
        const story=p.stories.find(s=>s.id===id)
        if(!story||!fields.title.trim()||!fields.script.trim())return false
        await commitStoryEdit(story,{...fields,script:numberStoryScript(fields.script,p.brief)})
      },
      async shot(id,changes){
        const shot=p.shots.find(s=>s.id===id)
        if(!shot)return false
        const fields={...Object.fromEntries(['title',...Object.keys(shotFields)].map(key=>[key,shot[key]])),...changes}
        await commitShotEdit(shot,fields,shotDirection(shot))
        render();toast(storageError||'分镜修改已保存。')
      },
      async sound(key,fields){
        const card=root.querySelector('[data-track="'+CSS.escape(key)+'"]')
        const inputs=Object.keys(fields).map(name=>card?.querySelector('[data-sound-field="'+name+'"]'))
        if(!inputs.length||inputs.some(field=>!field||field.readOnly||field.disabled))return false
        for(const field of inputs){field.value=fields[field.dataset.soundField];field.dispatchEvent(new Event('input',{bubbles:true}))}
        await persist();toast(storageError||'修改已保存。')
      }
    }
  })
  async function displayAssetPreview(project,asset){
    const selector='[data-action=imageview][data-value="'+CSS.escape(asset.id)+'"] img'
    const url=asset.url
    const current=()=>p===project&&project.assets.includes(asset)&&asset.url===url&&asset.imagePreviewPending
    decodingPreviews.add(asset)
    try{
      // Filters can hide this card. Decode its thumbnail even in that case.
      let image=root.querySelector(selector)||new Image()
      while(current()){
        if(!image.hasAttribute('src'))image.src=url
        await image.decode()
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
        const visible=root.querySelector(selector)
        if(!visible||visible===image||(visible.complete&&visible.naturalWidth))break
        image=visible
      }
    }catch{
      if(!current())return
      asset.error='生成的图片无法显示，请重绘或换图。'
      if(asset.look){delete asset.lookMatch;asset.lookRefreshRequired=true}
    }finally{
      decodingPreviews.delete(asset)
    }
    if(!current())return
    delete asset.imagePreviewPending
    void persist()
    if(p.stage!==2||busy)return
    render()
    if(!asset.error)void resumeQueuedLooks(project)
  }
  function persist(){
    clearTimeout(saveTimer)
    saveTimer=undefined
    if(leavingDeletedProject)return writeQueue
    if(p.storyReviewDraft&&!currentStoryDraft(p))delete p.storyReviewDraft
    p.updated=Date.now()
    const record=structuredClone(p)
    writeQueue=writeQueue.catch(()=>{}).then(()=>saveProject(record)).then(()=>{
      if(p.id!==record.id||leavingDeletedProject)return
      saved=!saveTimer;storageError=''
      acceptStoredImages(record)
      try{localStorage.setItem('frame-studio-active',record.id)}catch{}
      showSaveError()
    }).catch(err=>{
      if(p.id!==record.id)return
      if(err.code==='PROJECT_DELETED'){
        if(!deletingProject)leaveDeletedProject(record.id)
        return
      }
      storageError=err.message;showSaveError()
    })
    return writeQueue
  }
  function changed(){saved=false;clearTimeout(saveTimer);saveTimer=setTimeout(persist,350)}
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&!saved)persist()})
  async function loadMedia(){
    for(const shot of p.shots)flagPreviousDirection(shot,p)
    flagSpeechChanges(p)
    for(const url of media.values())URL.revokeObjectURL(url)
    media.clear()
    for(const job of Object.values(p.soundJobs||{})){
      if(!job.mediaKey)continue
      const blob=await getMedia(job.mediaKey)
      if(blob)media.set(job.mediaKey,URL.createObjectURL(blob))
      else if(job.state==='done')delete job.mediaKey
      else delete job.mediaKey
    }
    await Promise.all(p.shots.filter(s=>s.mediaKey).map(async s=>{
      try{
        const blob=await getMedia(s.mediaKey)
        if(blob){media.set(s.mediaKey,URL.createObjectURL(blob));return}
        delete s.mediaKey
        if(!s.video?.url&&s.video?.taskId){
          if(['sample','magi-2','seedance'].includes(s.video.mode))s.sample??={id:s.video.taskId,provider:s.video.mode==='magi-2'?'libtv':s.video.mode==='seedance'?'own':'jimeng',state:'submitted'}
          else s.job={id:s.video.taskId,channel:'account'}
          delete s.video
        }
      }catch{}
    }))
    for(const shot of p.shots){
      const original=shot.originalVideo
      if(!original?.mediaKey||media.has(original.mediaKey))continue
      const blob=await getMedia(original.mediaKey)
      if(blob)media.set(original.mediaKey,URL.createObjectURL(blob))
      else if(!original.url&&!shot.job)shot.job={id:original.taskId,channel:original.channel,sp:original.sp,status:'done'}
    }
    if(p.stage===4&&!filmSoundtrack(p,media).musicReady)p.stage=3
  }
  function setStage(stage){
    if(stage>=3&&!checkOutfitApproval())return
    if(stage!==3)narrationController?.abort()
    narrationIssue=''
    delete p.promptReviewRun
    p.reachedStage=Math.max(reachedStage(p),stage);p.stage=stage;error=''
    persist();render()
    if(stage===2)void refreshSavedImages()
    if(stage===3)void writeNarration()
    if(stage===4)refreshOriginalVideos()
    window.scrollTo({top:0,behavior:'instant'})
  }
  function stampWearerBinding(role){role.wearableBindingAt=Math.max(Date.now(),(role.wearableBindingAt||0)+1)}
  function wearerReviewCases(project){
    return uploadedWearableAmbiguities(project).map(row=>{
      const shot=project.shots.find(s=>s.id===row.shotId)
      const product=project.assets.find(a=>a.id===row.productId)
      const roles=row.characterIds.map(id=>project.assets.find(a=>a.id===id)).map(a=>[a.id,a.name,a.look?.state,a.details])
      const source=fingerprint(JSON.stringify([row.shotId,row.cutIndex,row.productId,product.name,product.description,
        product.shotInteractions?.[row.shotId],videoPhotoRevision(product),shot.visual,shot.cuts?.map(c=>c.visual),
        shot.beats?.map(b=>[b.visual,b.blocking]),roles]))
      return {...row,source}
    })
  }
  function needsWearerReview(project){
    return wearerReviewCases(project).some(row=>!project.wearerDecisions?.some(decision=>decision.source===row.source))
  }
  function saveWearerDecisions(project,decisions){
    const signed=[]
    for(const row of wearerReviewCases(project)){
      const decision=decisions?.find(d=>d.shotId===row.shotId&&d.productId===row.productId&&d.cutIndex===row.cutIndex&&
        Array.isArray(d.characterIds)&&!d.characterIds.length&&d.reason?.trim())
      const previous=project.wearerDecisions?.find(d=>d.source===row.source)
      if(decision)signed.push({...decision,source:row.source})
      else if(previous)signed.push(previous)
    }
    if(signed.length)project.wearerDecisions=signed
    else delete project.wearerDecisions
  }
  function syncUploadedWearers(project){
    const wearers=reconcileUploadedWearables(project)
    for(const role of project.assets.filter(a=>a.type==='character'&&a.look&&!a.wearableBindingAt)){
      const garments=lookSources(role,project.assets).filter(s=>s.kind==='garment')
      if(garments.some(s=>s.asset&&(s.asset.custom||s.asset.garmentReference||isBriefAsset(s.asset.id))))role.wearableBindingAt=1
    }
    if(wearers.length){
      const ids=wearers.map(a=>a.id)
      for(const role of wearers){
        stampWearerBinding(role)
        if(!role.job){
          delete role.discardPendingImage
          if(role.lookRefreshRequired)delete role.imagePreviewPending
        }
      }
      if(project.queuedLookImages)project.queuedLookImages=project.queuedLookImages.filter(id=>!ids.includes(id))
      invalidateVideoAppearance(project,ids,wearers.flatMap(a=>a.shotIds))
      project.confirmed=false
    }
    return wearers
  }
  function checkOutfitApproval(){
    syncUploadedWearers(p)
    const pending=needsWearerReview(p)
    const blocked=outfitBlocker(p.assets)||(pending?'请先复核角色造型与单品绑定。':'')
    if(!blocked)return true
    if(pending)p.inventoryReviewed=false
    p.confirmed=false
    if(p.stage>2)p.stage=2
    delete p.promptReviewRun
    error=blocked
    void persist();render()
    return false
  }
  function requireFilmMusic(){
    if(filmSoundtrack(p,media).musicReady)return true
    if(p.stage===4)setStage(3)
    toast('请先生成可试听的背景音乐，再进入视频生成。')
    root.querySelector('[data-track="music"]')?.scrollIntoView({block:'center'})
    return false
  }
  async function reviewForStage(stage,rebuild=false){
    if(reviewController||busy)return
    const owner=p,controller=new AbortController()
    reviewController=controller
    try{
      const review=()=>reviewAndAdvance(owner,stage,rebuild,controller.signal)
      if(!navigator.locks){await review();return}
      const name='frame-studio-shot-review-'+owner.id
      const held=await navigator.locks.request(name,{ifAvailable:true},async lock=>{
        if(!lock)return false
        controller.signal.throwIfAborted()
        await review()
        await writeQueue
        return true
      })
      if(!held){
        // Another tab owns this pass. Wait for its saved checkpoints instead
        // of issuing a duplicate generation request or saving a stale draft.
        busy='正在逐镜复核人物、场景和道具，并修正提示词…';render()
        let latest
        try{latest=await navigator.locks.request(name,{mode:'shared',signal:controller.signal},()=>getProject(owner.id))}
        finally{busy='';render()}
        if(latest&&p===owner&&!controller.signal.aborted){
          reviewController=undefined
          await useProject(latest)
        }
      }
    }catch(err){if(!controller.signal.aborted){error=err.message;render()}}
    finally{if(reviewController===controller)reviewController=undefined}
  }
  async function reviewAndAdvance(owner,stage,rebuild,signal){
    if((p.stage===2||needsWearerReview(p))&&!await ensureAssetInventory(()=>reviewForStage(stage,rebuild)))return
    if(signal.aborted||p!==owner)return
    if(!checkOutfitApproval())return
    if(stage===4&&!requireFilmMusic())return
    if(p.assets.some(a=>!a.url)){error='请先生成或上传全部参考图。';render();return}
    if(rebuild||p.promptReviewRun||!p.shots.every(s=>reviewedShot(p,s))){
      if(!requireKeys('writer',()=>reviewForStage(stage,rebuild)))return
      const run=beginReview(p,stage,rebuild)
      await task('正在逐镜复核人物、场景和道具，并修正提示词…',async()=>{
        const progress=message=>{if(!signal.aborted&&p===owner&&message!==busy){busy=message;render()}}
        try{
          await continueReviews(owner,run,{
            request:(project,id,issue)=>promptReviewRequest(project,id,progress,signal,issue),signal,
            save:async()=>{await persist();if(storageError)throw new Error(storageError)},
            progress:number=>progress(t('正在自动续核第 {0} 镜…',number))
          })
        }catch(err){
          if(signal.aborted)return
          if(run.offline)throw new Error(t('网络已断开，重新连接后将继续复核。'))
          throw err
        }
        if(run.resetSoundEdits)p.soundEdits={}
      })
      if(signal.aborted||p!==owner||error||!p.shots.every(s=>reviewedShot(p,s)))return
    }
    if(stage===4){
      for(const shot of p.shots){
        const sample=shot.sample
        if(!sample)continue
        const refs=videoReferences(p,shot)
        // 收不收音色参考看生成通道（takesVoiceRefs）：自有模型、即梦样片都不带，台词写进提示词由模型直接出声
        const voicesOn=takesVoiceRefs(sample.provider||'jimeng')
        const voices=voicesOn?shotVoices(p,refs,false,shot).map(v=>v.taskId).join(','):''
        if(sample.prompt!==videoPrompt(p,shot,refs,voicesOn)||voices!==(sample.voiceTasks||'')||
          sample.assetSignature&&sample.assetSignature!==shotAssetSignature(p,shot,refs)){
          shot.promptChanged=true
          // A pending storyboard needs the old quote ID to renew it before submitting.
          const resumingQuote=storyboardPending(shot)&&shot.storyboardRun.videoId===sample.id
          if(!resumingQuote&&['preparing','quoted','unstarted'].includes(sample.state))delete shot.sample
        }
      }
    }
    if(!checkOutfitApproval())return
    p.confirmed=true;setStage(stage)
  }
  function requireKeys(kind,action){
    if(kind==='writer'?keys.writer:hasFilmKey())return true
    // 自有模型：图片 / 视频不需要 LibTV 账号；有没有配好由本机服务在提交时核对（没配好会说明去「模型配置」配置）
    if(kind==='film'&&localMagi&&ownMedia())return true
    pending=action
    settings(keys,kind==='writer'?'生成前请配置 DeepSeek API Key。':'请连接 LibTV 个人账号，授权完成后将继续生成。',kind)
    if(kind==='film')void updateAccount('libtvAuth')
    return false
  }
  function stopLogin(){
    loginVersion++
    clearTimeout(loginTimer)
    if(keys.account.state==='working')keys.account={state:'unknown'}
  }
  // 授权链接经本机服务用系统浏览器打开后（见 host-browser.mjs）：按回来的状态刷新面板，授权链接可能已经换成新的
  document.addEventListener('tvc:libtv-login',ev=>{
    const reply=ev.detail||{}
    if(reply.state==='connected'){void updateAccount('libtvAuth');return}
    if(reply.state!=='pending')return
    keys.account={...reply,expires:reply.expires||Date.now()+600000}
    const panel=byId('accountPanel')
    if(panel)panel.innerHTML=accountPanel(keys.account)
    if(panel){clearTimeout(loginTimer);loginTimer=setTimeout(()=>updateAccount('libtvAuth'),4000)}
  })
  async function updateAccount(action){
    const panel=byId('accountPanel')
    if(!panel||!(modal.open||pages.is('models')))return
    if(!localMagi){panel.textContent=t('请在本机工作台连接 LibTV。');return}
    const version=++loginVersion
    clearTimeout(loginTimer)
    // 等结果期间页面可能整页重画（如模型配置页读完模型设置、点「更换」），#accountPanel 会换成新的元素：
    // 只看这次请求是不是最新的，结果画到当时页面上的面板里；以前要求还是同一个元素，换了就丢掉结果，面板一直转「正在连接」
    const active=()=>version===loginVersion
    const visible=()=>modal.open||pages.is('models')
    const paint=state=>{const p=byId('accountPanel');if(p)p.innerHTML=accountPanel(state);return p}
    const previous=keys.account
    // 已连接时再查一次（如进模型配置页）不先显示「正在连接」，查完有变化才换；授权等待中保留授权链接
    if(previous.state!=='pending'&&!(previous.state==='connected'&&action==='libtvAuth')){keys.account={state:'working'};paint(keys.account)}
    try{
      const reply=await accountRequest(action,action==='libtvLogout'?{confirmed:true}:undefined)
      if(!active())return
      const state=reply.state==='signedOut'&&previous.state==='pending'&&previous.expires>Date.now()?previous:reply
      // 与本机服务等回调的时长一致（LibTV CLI 默认等 10 分钟）
      if(reply.state==='pending')state.expires=reply.expires||Date.now()+600000
      keys.account=state
      const now=paint(state)
      if(state.state==='pending'&&visible())loginTimer=setTimeout(()=>updateAccount('libtvAuth'),4000)
      if(state.state==='connected'&&now?.dataset.resume==='film'&&pending)await dispatch('saveKeys')
    }catch(err){
      if(!active())return
      keys.account={state:'error',message:err.message};paint(keys.account)
    }
  }
  function confirmAction(title,body,run){
    pending=run;dialog(title,`<p class="muted-text">${e(t(body))}</p>`,button('close','取消')+button('confirmAction','确认继续','check','primary'))
  }
  async function task(message,work,{inPreview=false}={}){
    if(busy)return
    progressInPreview=inPreview;busy=message;error='';render()
    try{await work()}catch(err){error=err.message||'操作未完成，请重试。'}
    finally{progressInPreview=false;busy='';await persist();render()}
  }
  async function api(action,input,credentials,signal,onProgress){
    const project=p
    const imageReview=['identifyReference','identifyAssetPhoto','verifyProductMarkCrops'].includes(action)
    const headers=studioHeaders({'content-type':'application/json',...(onProgress?{accept:'application/x-ndjson'}:{})})
    let response
    try{response=await fetch('/api/studio',{method:'POST',headers,body:JSON.stringify({action,input,credentials}),cache:'no-store',signal})}
    catch{
      if(onProgress)throw new Error(generationError(action,signal?.aborted))
      if(action==='narration')throw new Error('暂时无法编写旁白，请重新编写。')
      if(action==='reviseLookPrompt')throw new Error('穿搭修改意见未能提交给文本服务，请重试。')
      if(imageReview)throw new Error(signal?.aborted?'识别超时，照片已保留，可重新识别。':'未能连接图片识别服务，照片已保留，可重新识别。')
      throw new Error('连接中断。已提交的任务可继续查询，请先核对服务商任务记录。')
    }
    let data
    try{
      data=onProgress&&response.ok&&response.headers.get('content-type')?.includes('application/x-ndjson')
        ?await readGenerationProgress(response,onProgress,action):await response.json()
    }catch(err){
      if(err.status)throw err
      if(onProgress)throw new Error(generationError(action,signal?.aborted))
      if(action==='narration')throw new Error('暂时无法编写旁白，请重新编写。')
      if(action==='reviseLookPrompt')throw new Error('穿搭提示词的回复不完整，请重试。')
      if(imageReview)throw new Error('图片识别响应中断，原图已保留，可重新识别这张图。')
      throw new Error('生成服务响应中断。请先核对服务商任务记录。')
    }
    if(!response.ok)throw generationFailure(action,data,response.status)
    if(action!=='stories'&&p===project&&project.brief.trim()===input.brief&&typeof data.brandMarkSource==='string'){
      Object.assign(project,{brandMarkSource:data.brandMarkSource,brandMarkBrief:input.brief})
    }
    return data
  }
  function formInput(photos){return {brief:p.brief.trim(),duration:p.duration,platform:p.platform,ratio:p.ratio,...referenceContext(p,photos)}}
  async function identifyPhoto(photo,photos,replaceEdits=false){
    const brief=p.brief.trim()
    delete photo.issue
    try{
      const image=await visionProductImage(photo.url)
      const result=await api('identifyReference',{image,number:photo.number,brief,manifest:photoManifest(photos)},{apiKey:keys.writer},AbortSignal.timeout(90000))
      applyPhotoRecognition(photo,result,recognitionKey(brief,photos),replaceEdits)
    }catch(err){
      delete photo.recognizedFor
      photo.issue=err.message
      // 账户没钱了：和哪张图无关，只说一次原因，调用方据此停下
      if(err.status===402)throw Object.assign(new Error(t('{0}（参考图已保留，还没有识别。）',statusText(err.message))),{status:402,reason:err.message})
      throw new Error(t('图{0}（{1}）：{2}',photo.number,photo.fileName,statusText(err.message)))
    }
  }
  async function recognizeBriefPhoto(id){
    if(!requireKeys('writer',()=>recognizeBriefPhoto(id)))return
    const photos=editableBriefPhotos(p),photo=photos.find(item=>item.id===id)
    if(photo)await task('正在识别图'+photo.number+'…',()=>identifyPhoto(photo,photos,true))
  }
  async function uploadBriefPhotos(files,replaceId){
    if(!files.length||busy)return
    const owner=p,photos=editableBriefPhotos(p),added=[],issues=[]
    await task('正在读取参考图…',async()=>{
      const index=replaceId?photos.findIndex(item=>item.id===replaceId):-1
      if(replaceId&&index<0)return
      for(const file of files){
        try{
          if(!['image/jpeg','image/png','image/webp'].includes(file.type)||!file.size||file.size>productPhotoMaxBytes)throw new Error('请选择 10 MB 以内的 JPG、PNG 或 WebP 图片。')
          const url=await imageData(file),preview=new Image()
          preview.src=url
          try{await preview.decode()}catch{throw new Error('图片无法读取。')}
          const number=index>=0?index+1:photos.length+1
          const photo={id:crypto.randomUUID(),number,fileName:file.name,url}
          if(index>=0)photos[index]=photo
          else photos.push(photo)
          added.push(photo)
        }catch(err){issues.push(file.name+'：'+err.message)}
      }
      if(issues.length)throw new Error(issues.join('；'))
    })
    if(!added.length)return
    async function recognizeAdded(){
      if(p!==owner||!requireKeys('writer',recognizeAdded))return
      await task('正在识别图'+added[0].number+'…',async()=>{
        const failures=[...issues]
        for(const photo of added){
          busy='正在识别图'+photo.number+'…';render()
          try{await identifyPhoto(photo,photos)}catch(err){
            failures.push(err.message)
            if(err.status===402){
              for(const rest of added.slice(added.indexOf(photo)+1))rest.issue=err.reason
              break
            }
          }
        }
        if(failures.length)throw new Error(failures.join('；'))
      })
    }
    await recognizeAdded()
  }
  function validDuration(){
    if(Number.isInteger(p.duration)&&p.duration>=4&&p.duration<=600)return true
    byId('seconds')?.focus();toast('广告时长须为 4–600 秒的整数，每张视频生成卡至少 4 秒。');return false
  }
  function selectDuration(value){
    p.customDuration=value==='custom'
    if(!p.customDuration)p.duration=Number(value)
    changed();render()
    if(p.customDuration)byId('seconds').select()
  }
  // 生成故事的进度：按以往几次的实际耗时估计总时长，状态条上显示已用时间、预计还要多久和进度条
  const storyEtaKey='frame-studio-story-seconds'
  let storyClock=null
  const storyEstimate=resume=>{let v=180;try{v=learnedEta(localStorage.getItem(storyEtaKey),storyEtaRange,180)}catch{}return Math.round(v*(resume?.7:1))}
  const clock=sec=>Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0')
  // 分镜任务（在本机服务后台跑，可能跨页面刷新）：开始时间按任务号记在本机，预计时长按以往实际耗时学习（规则见 eta-learning.mjs）
  const boardEtaKey='frame-studio-storyboard-seconds'
  const boardTimes=boardTimer(localStorage,{etaKey:boardEtaKey})
  // 启动时清掉一天以前留下的分镜开始时间（任务早已结束或被放弃）
  try{for(const key of staleBoardStarts(localStorage))localStorage.removeItem(key)}catch{}
  const shotTimes=shotPace(localStorage)
  const stepTimes=stepPace(localStorage)
  function boardClock(){
    const job=localShotJobs?.visible()
    const running=boardTimes.tick({job,projectId:p.id,completed:p.shots?.length?p.completedStoryboardJob:undefined})
    if(!running)return null
    const guess=240+Math.max(0,Math.ceil(((p.duration||15)-15)/15))*90
    return {start:running.start,total:boardTimes.estimate(guess),done:job.total?job.shots.length/job.total:0,board:true,shots:shotTimes.tick(job)}
  }
  // 第 05 步视频卡上的倒计时（分「准备分镜参考图」和「生成视频」两段，规则见 eta-learning.mjs 的 mediaPace）
  const mediaTimes=mediaPace(localStorage)
  function mediaItem(shot){
    const run=shot.storyboardRun,sample=shot.sample,seconds=shot.duration
    const generating=sample&&['checking','submitted','unknown'].includes(sample.state)
    if(storyboardPending(shot)){
      if(run.phase==='video'&&sample?.id===run.videoId&&generating)return {id:shot.id,phase:'video',start:sample.submittedAt,seconds}
      return {id:shot.id,phase:'prepare',start:run.startedAt,seconds,retried:run.failures>0}
    }
    if(generating&&awaitingVideoResult(shot))return {id:shot.id,phase:'video',start:sample.submittedAt,seconds}
    return {id:shot.id,phase:sample?.state==='done'?'done':'failed'}
  }
  // 第 03 步资产出图的倒计时：从提交图片任务算起，按以往出图的实际用时估（eta-learning.mjs 的 image 段）
  function assetMediaItem(asset){
    if(awaitingImage(asset)&&asset.job.submittedAt>0)return {id:'asset:'+asset.id,phase:'image',start:asset.job.submittedAt}
    return {id:'asset:'+asset.id,phase:asset.url&&!asset.error?'done':'failed'}
  }
  function tickVideos(){
    // 每秒都要走（学习用时），只在第 05 步算；卡片上的文字和进度条按 data-eta-shot 原地更新，不整页重绘
    const items=[...(p?.stage===4&&p.shots?p.shots.map(mediaItem):[]),...(p?.stage===2&&p.assets?p.assets.map(assetMediaItem):[])]
    const times=mediaTimes.tick(items)
    for(const eta of document.querySelectorAll('[data-eta-asset]')){
      const c=times.get('asset:'+eta.dataset.etaAsset)
      eta.hidden=!c
      if(c)eta.textContent=t(...mediaEtaText(c,clock))
    }
    for(const eta of document.querySelectorAll('[data-eta-shot]')){
      const c=times.get(eta.dataset.etaShot),bar=eta.nextElementSibling?.classList.contains('video-eta-bar')?eta.nextElementSibling:null
      eta.hidden=!c
      if(bar)bar.hidden=!c
      if(!c)continue
      eta.textContent=t(...mediaEtaText(c,clock))
      if(bar)bar.firstElementChild.style.inlineSize=(c.overdue?95:Math.min(95,Math.max(3,c.share*100))).toFixed(1)+'%'
    }
  }
  function tickStory(){
    tickVideos()
    // 分镜计时每秒都要走（记开始时间、学习耗时、清理），但只显示在分镜状态条里；
    // 故事的预计时长只显示在生成故事的忙碌提示里，别的忙碌任务不借用任何一个
    const board=boardClock()
    const eta=document.getElementById('busyEta'),bar=document.getElementById('busyBar')
    if(!eta||!bar)return
    const c=eta.closest('#storyboard-status')?board:busy&&storyClock?storyClock:null
    // 其它忙碌提示（逐镜复核、资产清单…）：按提示类型学到的用时倒计时
    const step=stepTimes.tick(!c&&busy?String(busy):'')
    if(!c&&step){
      eta.hidden=bar.hidden=false
      eta.textContent=' · '+(step.left>5?(step.remaining?t('已用 {0} · 还剩 {1} 镜，预计还需约 {2}',clock(step.used),step.remaining,clock(step.left)):t('已用 {0} · 预计还需约 {1}',clock(step.used),clock(step.left))):t('已用 {0} · 比预计慢，仍在处理',clock(step.used)))
      bar.firstElementChild.style.width=Math.min(97,Math.max(3,step.share*100)).toFixed(1)+'%'
      return
    }
    if(!c){eta.hidden=bar.hidden=true;return}
    const used=(Date.now()-c.start)/1000,left=c.total-used
    eta.hidden=bar.hidden=false
    // 分镜任务失败过：说清是第几次重试、多久后自动继续，而不是只说「比预计慢」
    const job=c.board?localShotJobs?.visible():null,wait=job?.retryAt?(job.retryAt-Date.now())/1000:0
    if(job?.attempts){
      eta.textContent=' · '+(wait>1?t('已用 {0} · 第 {1} 次重试，{2} 后自动继续',clock(used),job.attempts,clock(wait)):t('已用 {0} · 第 {1} 次重试中',clock(used),job.attempts))
      bar.firstElementChild.style.width=Math.min(95,Math.max(3,(c.done||0)*95)).toFixed(1)+'%'
      return
    }
    // 撰写镜头阶段：按每镜用时倒计时（剩几镜、还要多久），进度条按已写好的镜头走
    if(c.shots){
      const s=c.shots
      eta.textContent=' · '+(s.left>5?t('已用 {0} · 还剩 {1} 镜，预计还需约 {2}',clock(used),s.remaining,clock(s.left)):t('已用 {0} · 这一镜比预计慢，仍在撰写',clock(used)))
      bar.firstElementChild.style.width=Math.min(97,Math.max(3,s.share*100)).toFixed(1)+'%'
      return
    }
    eta.textContent=' · '+(left>5?t('已用 {0} · 预计还需约 {1}',clock(used),clock(left)):c.board?t('已用 {0} · 比预计慢，仍在处理',clock(used)):t('已用 {0} · 比预计慢，仍在处理（最长 10 分钟）',clock(used)))
    // 已写好的镜头数也算进度（按时间估的进度不倒退）
    const share=Math.max(used/c.total,(c.done||0)*.95)
    bar.firstElementChild.style.width=Math.min(95,Math.max(3,share*100)).toFixed(1)+'%'
  }
  setInterval(tickStory,1000)
  // pick：草稿卡上「审核后选用这个方案」选中的草稿 id，审核完成后直接选中它（先去配置密钥再回来时也要带着）
  async function makeStories(force=false,pick=''){
    if(!p.brief.trim()&&!briefPhotos(p).length){byId('brief').focus();toast('请填写创意描述、上传参考图，或选择右侧示例。');return}
    if(!validDuration())return
    if(!requireKeys('writer',()=>makeStories(force,pick)))return
    if(!force&&p.stories.length&&!currentStoryDraft(p)){confirmAction(storyActionLabel(p),'生成成功后会替换本项目现有故事及后续制作内容。',()=>makeStories(true,pick));return}
    const owner=p
    const resuming=!!currentStoryDraft(p)
    const started=Date.now()
    storyClock={start:started,total:storyEstimate(resuming)}
    queueMicrotask(tickStory)
    await task(resuming?'正在复核并修正故事方案…':'正在构思 3 个故事方向…',async()=>{
      const photos=editableBriefPhotos(p),key=recognitionKey(p.brief,photos)
      const report=message=>{if(busy!==message){busy=message;render()}}
      for(const photo of photos)if(photo.recognizedFor!==key||!photo.name?.trim()||!photo.description?.trim()){
        report('正在识别图'+photo.number+'…')
        await identifyPhoto(photo,photos)
      }
      if(p!==owner)return
      const input=formInput(photos)
      const category=selectedTagCategory(p)
      if(category)input.creativeCategory=category
      const source=signature(p),pendingDraft=currentStoryDraft(p)
      if(pendingDraft)input.storyDraft=pendingDraft
      else report('正在分析创意与参考图…')
      let result
      for(let attempt=0;;attempt++){
        try{
          result=await api('stories',input,{apiKey:keys.writer},AbortSignal.timeout(storyDeadlineMs(input.duration)+10000),report)
          break
        }catch(err){
          if(p!==owner||source!==signature(p))return
          if(err.storyDraft)p.storyReviewDraft={signature:source,draft:err.storyDraft}
          else if(input.storyDraft&&err.status===422)delete p.storyReviewDraft
          if(attempt||!err.retryStoryReview||!err.storyDraft)throw err
          await persist()
          if(p!==owner||source!==signature(p))return
          input.storyDraft=err.storyDraft
          report('正在继续审核未完成的故事方案…')
        }
      }
      if(p!==owner||source!==signature(p))return
      // 记下这次从头生成的实际耗时，下次估计更准（续审的不算）
      // 存之前夹到 20–600 秒，一次异常耗时不会让估计卡死在默认值
      if(!resuming)try{const next=nextEta(localStorage.getItem(storyEtaKey),(Date.now()-started)/1000,storyEtaRange);if(next!=null)localStorage.setItem(storyEtaKey,String(next))}catch{}
      delete p.storyReviewDraft
      const {stories,brandMarkSource,featuredSources=[],productNames}=result
      saveBriefProductNames(p,productNames)
      Object.assign(p,{brandMarkSource,brandMarkBrief:input.brief,featuredSources,featuredSourceBrief:input.brief})
      Object.assign(p,{stories,storySignature:signature(p),selected:(stories.find(s=>s.id===pick)||stories[0]).id,shots:[],shotsStory:'',shotsStoryContent:'',assets:[],inventoryReviewed:false,lookInventoryVersion:0,queuedLookImages:[],soundEdits:{},soundJobs:{},voiceTakes:undefined,confirmed:false,stage:0,reachedStage:0})
    })
    storyClock=null
    if(!error)byId('stories')?.scrollIntoView({behavior:'smooth',block:'start'})
  }
  function applyShotResult(project,result){
    const story=project.stories.find(s=>s.id===project.selected)
    if(typeof result.brandMarkSource==='string')Object.assign(project,{brandMarkSource:result.brandMarkSource,brandMarkBrief:project.brief.trim()})
    const shots=result.shots
    for(const shot of shots)if(shot.stillPrompt)shot.stillPromptBasis=stillPromptBasis(project,shot)
    Object.assign(project,{shots,shotsStory:project.selected,shotsStoryContent:storyContent(story),assets:[],inventoryReviewed:false,lookInventoryVersion:0,queuedLookImages:[],soundEdits:{},soundJobs:{},voiceTakes:undefined,confirmed:false,stage:1,reachedStage:1})
  }
  async function makeShots(force=false){
    const running=localShotJobs?.visible()
    if(running&&running.status!=='failed'){resumeLocalShotJob();return}
    if(!validDuration())return
    if(!requireKeys('writer',()=>makeShots(force)))return
    if(p.shots.length&&!force){confirmAction('根据当前方案重新生成分镜','生成成功后会替换原有的分镜、资产与视频。',()=>makeShots(true));return}
    if(localShotJobs){
      error=''
      await localShotJobs.begin()
      byId('storyboard-status')?.scrollIntoView({block:'center',behavior:'smooth'})
      return
    }
    await task('正在安排分镜时长…',async()=>{
      const report=message=>{if(busy!==message){busy=message;render()}}
      const signal=AbortSignal.timeout(storyboardTimeoutMs(p.duration)+10000)
      applyShotResult(p,await api('shots',storyboardInput(p),{apiKey:keys.writer},signal,report))
      window.scrollTo(0,0)
    })
  }
  async function refineDirections(narrationOnly=false){
    const project=p,missing=p.shots.filter(narrationOnly?needsNarrationReview:needsDirectionReview)
    if(!missing.length)return true
    const needsVisual=s=>!narrationOnly&&s.directionVersion!==directionVersion
    const visualUpdates=new Set(missing.filter(s=>needsVisual(s)&&(!s.direction?.composition||showsClothingChange(s))).map(s=>s.id))
    const requests=missing.filter(s=>visualUpdates.has(s.id)||needsNarrationReview(s))
    if(requests.length&&!requireKeys('writer',()=>refineDirections(narrationOnly)))return false
    const updateVisuals=missing.some(needsVisual)
    await task(updateVisuals?'正在按当前故事逐镜完善表演、布光、运镜和环境动态…':'正在按分镜时长将旁白改写为一句…',async()=>{
      const story=p.stories.find(s=>s.id===p.selected)
      const requestedIds=new Set(requests.map(s=>s.id))
      const shots=reviewInput(p).shots.filter(s=>requestedIds.has(s.id)).map(s=>visualUpdates.has(s.id)?s:{...s,narrationOnly:true})
      const updated=shots.length?(await api('shotDirections',{...brandContext(p),...referenceContext(p),ratio:p.ratio,story,shots,shotCount:p.shots.length},{apiKey:keys.writer})).directions:[]
      if(p!==project||story?.id!==p.selected)return
      if(!Array.isArray(updated)||!shots.every(s=>updated.some(row=>row?.id===s.id)))throw new Error('分镜调度返回不完整，请重试。')
      const directions=missing.map(s=>{
        const update=updated.find(item=>item.id===s.id)
        if(visualUpdates.has(s.id))return update
        const plan=needsVisual(s)?alignShotDirection(s,s.direction):{}
        return {...plan,id:s.id,...(typeof update?.voiceover==='string'?{voiceover:update.voiceover}:{})}
      })
      if(!missing.every((s,i)=>!needsNarrationReview({...s,...directions[i]})&&(!needsVisual(s)||Object.keys(directionFields).every(key=>directions[i].direction?.[key]?.trim()))))throw new Error('分镜调度返回不完整，请重试。')
      for(const [i,shot] of missing.entries()){
        const update=directions[i]
        if(shot.promptDraft){
          const text=withReviewedShotAudio(shot.promptDraft.text,shot,update)
          if(needsVisual(shot)){
            const previous=shotDirection(shot)
            const revisions=new Map(Object.entries(directionFields).map(([key,label])=>[label+'：'+previous[key],label+'：'+update.direction[key]]))
            shot.promptDraft.text=withShotDirection(text,shot).split('\n').map(line=>revisions.get(line)??line).join('\n')
          }else shot.promptDraft.text=text
        }
        if(needsVisual(shot)){
          const {visual,framing,lighting,camera,beats,direction}=update
          Object.assign(shot,{visual,framing,lighting,camera,beats,direction,directionVersion})
          if(typeof update.sound==='string')shot.sound=update.sound
          if(update.cuts)shot.cuts=update.cuts
          if(update.wardrobeChanges?.length)shot.wardrobeChanges=update.wardrobeChanges
          else if(Array.isArray(update.wardrobeChanges)||!showsClothingChange(shot))delete shot.wardrobeChanges
          if(update.stillPrompt){
            shot.stillPrompt=update.stillPrompt
            shot.stillPromptBasis=stillPromptBasis(p,shot)
          }
        }
        if(typeof update.voiceover==='string')shot.voiceover=update.voiceover
        delete shot.review
        if(shot.sample||shot.job||shot.video||shot.mediaKey)shot.promptChanged=true
      }
      if(updateVisuals)p.inventoryReviewed=false
    })
    return p===project&&!error&&!missing.some(needsNarrationReview)
  }
  const signedInventoryVersion=2
  const newAsset=a=>attachBriefPhoto({...a,original:assetText(a),originalShotIds:[...a.shotIds],url:'',custom:false},p)
  function checkedInventory(result){
    if(result?.inventoryReviewed!==true||!Array.isArray(result.assets))throw new Error('资产清单尚未完成逐镜复核，请重试。')
    return result.assets
  }
  function inventoryRequest(action,input){
    const signal=AbortSignal.timeout(inventoryTimeoutMs(input.shots.length)+10000)
    return api(action,input,{apiKey:keys.writer},signal,message=>{if(message!==busy){busy=message;render()}})
  }
  async function observeChangedImages(project,ids,signal,onProgress){
    for(const asset of project.assets.filter(a=>ids.includes(a.id)&&needsVideoPhotoObservation(a))){
      const revision=videoPhotoRevision(asset)
      onProgress(t('正在核对「{0}」新图的可见细节…',asset.name))
      const reference=await baseReference(asset)
      const image=await renderImage(reference,true)
      const observation=await api('identifyAssetPhoto',{type:asset.type,image,subjectHint:asset.name},{apiKey:keys.writer},signal)
      if(!project.assets.includes(asset)||revision!==videoPhotoRevision(asset))continue
      if(!recordVideoPhotoObservation(asset,revision,observation)){
        if(needsVideoPhotoObservation(asset))throw new Error('图片识别未返回主体描述，请重试。')
        continue
      }
      if(asset.type==='scene')normalizeSceneSettings([asset],project.assets)
      await persist()
    }
  }
  async function promptReviewRequest(project,shotId,onProgress,ownerSignal,retryIssue){
    const number=project.shots.findIndex(s=>s.id===shotId)+1
    try{
      const shot=project.shots[number-1]
      const observationBudget=project.assets.some(needsVideoPhotoObservation)?90000:0
      const deadline=AbortSignal.timeout(promptReviewTimeoutMs()+10000+observationBudget)
      const signal=ownerSignal?AbortSignal.any([ownerSignal,deadline]):deadline
      // A review can bind assets outside the previous shot links. If another
      // tab changes that catalog while the writer is working, review it again.
      let additional=[]
      for(;;){
        const affected=[...new Set([...appearanceAssetIds(project,shot),...additional])]
        await observeChangedImages(project,affected,signal,onProgress)
        signal.throwIfAborted()
        if(project.assets.some(a=>affected.includes(a.id)&&needsVideoPhotoObservation(a)))continue
        onProgress('正在复核第 '+number+' / '+project.shots.length+' 镜的出镜资产与提示词…')
        const revisions=shotAssetSignature(project,shot,project.assets)
        const input=reviewInput(project)
        if(affected.length)input.shots[number-1].appearanceAssetIds=affected
        const result=await api('reviewPrompts',{...input,shotId,...(retryIssue?{retryIssue}:{})},{apiKey:keys.writer},signal,onProgress)
        const bound=result.reviews?.find(row=>row.id===shotId)?.assetIds||[]
        const refs=project.assets.filter(a=>bound.includes(a.id))
        const discovered=appearanceAssetIds(project,shot,refs)
        if(discovered.every(id=>affected.includes(id))&&revisions===shotAssetSignature(project,shot,project.assets))return result
        additional=[...new Set([...additional,...discovered])]
      }
    }catch(err){
      throw new Error(t('镜头 {0}：{1}',number,statusText(serviceMessage(err.message))),{cause:err})
    }
  }
  async function makeAssets(confirmed=false){
    const total=p.shots.reduce((sum,shot)=>sum+Number(shot.duration),0)
    if(total!==p.duration){toast(t('分镜合计 {0} 秒，请调整至 {1} 秒',total,p.duration));return}
    if(!requireKeys('writer',()=>makeAssets(confirmed)))return
    if(!confirmed&&(p.assets.length||p.inventoryReviewed)){
      confirmAction('重新生成资产清单','将按当前分镜重新提取资产。成功后会替换原资产清单和图片，并重置关联的配音设置与视频提示词。',()=>makeAssets(true));return
    }
    if(!await refineDirections(true))return
    await task('正在从分镜提取角色、场景和道具…',async()=>{
      const {story,shots}=reviewInput(p)
      const result=await inventoryRequest('assets',{...brandContext(p),...referenceContext(p),creativeCategory:story?.category,shots:shots.map(({promptDraft,...shot})=>shot)})
      const next=checkedInventory(result).map(newAsset)
      if(p.assets.length||p.inventoryReviewed){
        for(const shot of p.shots){
          delete shot.review
          delete shot.promptDraft
          if(shot.job||shot.sample||shot.video||shot.mediaKey)shot.promptChanged=true
          if(['preparing','quoted','unstarted'].includes(shot.sample?.state))delete shot.sample
          delete shot.error
        }
      }
      delete p.storyboardNeedsAssets
      Object.assign(p,{assets:next,assetSetId:crypto.randomUUID(),inventoryReviewed:true,featuredItemsReviewed:true,lookInventoryVersion:signedInventoryVersion,queuedLookImages:[],soundEdits:{},soundJobs:{},voiceTakes:undefined,confirmed:false,stage:2,reachedStage:2})
      syncUploadedWearers(p)
      saveWearerDecisions(p,result.wearerDecisions)
      if(needsWearerReview(p))p.inventoryReviewed=false
      filter='all';window.scrollTo(0,0)
    })
  }
  function invalidateAssetReview(ids){
    for(const s of p.shots)delete s.review
    for(const s of p.shots.filter(s=>ids.includes(s.id))){
      if(s.sample||s.video||s.job||s.mediaKey)s.promptChanged=true
      if(['preparing','quoted'].includes(s.sample?.state))delete s.sample
      delete s.error
    }
    p.confirmed=false
  }
  async function renderImage(url,product,productLimit=2048,onDark=false){
    try{
      const img=new Image();img.src=url;await img.decode()
      const scale=product?Math.min(1,productLimit/Math.max(img.naturalWidth,img.naturalHeight)):Math.min(2560/img.naturalWidth,1440/img.naturalHeight)
      const w=Math.max(1,Math.round(img.naturalWidth*scale)),h=Math.max(1,Math.round(img.naturalHeight*scale))
      const canvas=document.createElement('canvas');canvas.width=product?w:2560;canvas.height=product?h:1440
      const ctx=canvas.getContext('2d');ctx.drawImage(img,(canvas.width-w)/2,(canvas.height-h)/2,w,h)
      // A mostly black logo would vanish on black, so it keeps the white backing.
      const backing=onDark&&!mostlyBlack(ctx.getImageData(0,0,canvas.width,canvas.height).data)?'#000000':'#ffffff'
      ctx.globalCompositeOperation='destination-over';ctx.fillStyle=backing;ctx.fillRect(0,0,canvas.width,canvas.height)
      return canvas.toDataURL('image/jpeg',.91)
    }catch{throw new Error('图片无法读取，请选择有效图片。')}
  }
  async function readImage(file,product=false){
    if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('请选择 JPG、PNG 或 WebP 图片。')
    if(product&&file.size>30*1024*1024)throw new Error('单品照片请小于 30 MB。')
    const url=URL.createObjectURL(file)
    try{return await renderImage(url,product)}finally{URL.revokeObjectURL(url)}
  }
  async function uploadedProductPhoto(file){
    if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('请选择 JPG、PNG 或 WebP 图片。')
    if(file.size>30*1024*1024)throw new Error('单品照片请小于 30 MB。')
    const source=await imageData(file),preview=new Image()
    preview.src=source
    try{await preview.decode()}catch{throw new Error('图片无法读取，请选择有效图片。')}
    return source
  }
  async function visionProductImage(source){
    const comma=source.indexOf(',')
    const limit=Math.ceil(productPhotoMaxBytes/3)*4
    if(/^data:image\/(?:jpeg|png|webp);base64,/.test(source)&&source.length-comma-1<=limit){
      // Image.decode/drawImage applies EXIF orientation, including mirroring.
      // Bake that orientation into the vision input to match the crop canvas
      // even when the provider ignores metadata. Keep untagged pixels intact.
      if(!source.startsWith('data:image/jpeg;')||!atob(source.slice(comma+1)).includes('Exif\0\0'))return source
    }
    const oriented=await renderImage(source,true,6000)
    return oriented.length-oriented.indexOf(',')-1<=limit?oriented:renderImage(source,true)
  }
  const photoFields={assetName:'name',assetDescription:'description',assetDetails:'details',assetStyle:'style'}
  async function analyzeAssetPhoto(retry=false){
    const editor=edit,input=byId('uploadImage')
    if(!editor?.upload||!input||!modal.open)return
    editor.photoController?.abort()
    delete editor.photoController
    delete editor.markPhoto
    const file=input.files[0],panel=byId('assetPhotoAnalysis')
    const message=panel.querySelector('[role=status]'),again=panel.querySelector('button'),save=modal.querySelector('[data-action=saveAsset]')
    if(!retry){
      editor.editedFields=new Set()
      editor.features=assetFeatureField(p,file?null:editor.a)
      // 换了新图：等识别结果填写；替换已有资产时名称不清空（还是同一项资产）
      for(const [id,key] of Object.entries(photoFields))byId(id).value=file&&!(key==='name'&&editor.a)?'':key==='details'?editor.features.details:editor.a?.[key]||''
    }
    panel.hidden=!file
    again.hidden=true
    save.disabled=!file
    if(!file)return
    if(!keys.writer){
      message.textContent=t('自动识别需要在 API 配置中填写密钥，也可以手动填写资产信息。')
      return
    }
    const controller=new AbortController()
    editor.photoController=controller
    const current=()=>edit===editor&&editor.photoController===controller&&input.isConnected&&modal.open&&input.files[0]===file
    const type=editor.adding?value('assetType'):editor.a.type
    message.textContent=t('正在识别图片主体…')
    save.disabled=true
    try{
      const source=type==='prop'?await uploadedProductPhoto(file):null
      const image=source?await visionProductImage(source):await readImage(file,true)
      if(!current())return
      const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(90000)])
      const result=await api('identifyAssetPhoto',{image,type,subjectHint:editor.a?.name||''},{apiKey:keys.writer},signal)
      if(!current())return
      const recognized={...result,type}
      if(source){
        editor.markPhoto={image:source,...photoRecognitionFields(result)}
        editor.features=assetFeatureField(p,{...recognized,custom:true,descriptionSource:'photo',markPhoto:editor.markPhoto})
        recognized.details=editor.features.details
      }
      if(type==='scene')normalizeSceneSettings([recognized],p.assets)
      for(const [id,key] of Object.entries(photoFields)){
        if(!editor.editedFields.has(id))byId(id).value=recognized[key]
      }
      message.textContent=t('已识别，可编辑后保存。')
    }catch(err){
      if(!current())return
      message.textContent=statusText(serviceMessage(err.message))
      again.hidden=false
      // 识别失败：替换已有资产时把原来的资料填回空着的栏（用户已改过的不动），可以直接改几个字保存，不用从头填
      if(editor.a)for(const [id,key] of Object.entries(photoFields)){
        const box=byId(id)
        if(box&&!box.value.trim()&&!editor.editedFields.has(id))box.value=key==='details'?assetFeatureField(p,editor.a).details:editor.a[key]||''
      }
    }finally{
      if(current()){delete editor.photoController;save.disabled=false}
    }
  }
  async function refineSceneStyle(){
    if(edit?.a?.type!=='scene'||edit.upload)return
    if(!keys.writer){modalError('请先在右上角的 API 配置中填写文本服务密钥，再细化视觉风格。');return}
    const field=byId('assetStyle'),trigger=modal.querySelector('[data-action=refineSceneStyle]')
    const readScene=()=>({name:value('assetName'),description:value('assetDescription'),details:value('assetDetails'),style:field.value.trim()})
    const linked=()=>Array.from(modal.querySelectorAll('[name=shotLink]:checked'),box=>box.value)
    const scene=readScene(),ids=linked()
    if(!scene.name||!scene.description){modalError('请先填写场景名称和描述。');return}
    const input=sceneStyleInput(p,scene,ids,edit.a.referenceIds)
    const label=trigger.innerHTML
    trigger.disabled=true;trigger.textContent=t('正在细化…')
    try{
      const result=await api('refineSceneStyle',input,{apiKey:keys.writer})
      if(!modal.open||byId('assetStyle')!==field)return
      if(JSON.stringify(scene)!==JSON.stringify(readScene())||JSON.stringify(ids)!==JSON.stringify(linked())){
        modalError('场景内容已更改，请按当前内容再次细化。');return
      }
      const refined={type:'scene',style:result.style}
      normalizeSceneSettings([refined],p.assets)
      field.value=refined.style
      const message=byId('dialog-error')
      if(message){message.textContent='';message.className=''}
      field.focus()
    }catch(err){
      if(modal.open&&byId('assetStyle')===field)modalError(err.message)
    }finally{trigger.disabled=false;trigger.innerHTML=label}
  }
  async function saveAsset(){
    if(!edit||edit.photoController)return
    const editor=edit
    const {a,upload,adding}=edit
    const type=adding?value('assetType'):a.type
    const name=value('assetName'),description=value('assetDescription'),details=value('assetDetails'),style=value('assetStyle')
    const shotIds=[...modal.querySelectorAll('[name=shotLink]:checked')].map(i=>i.value)
    const referenceOnly=a&&!a.shotIds.length&&(isBriefAsset(a.id)||a.look||p.assets.some(role=>role.look?.wearableIds.includes(a.id)))
    if(!name||!description||(!shotIds.length&&!referenceOnly)){modalError('请填写名称、视觉描述，并选择至少一个关联分镜。');return}
    const saveBtn=modal.querySelector('[data-action=saveAsset]');saveBtn.disabled=true
    try{
      const file=upload?byId('uploadImage').files[0]:null
      const wearable=type==='prop'&&(garmentPart(name)||garmentPart(a))
      const url=upload?await readImage(file,Boolean(wearable)):a.url
      const markPhoto=upload&&type==='prop'?(editor.markPhoto||{image:await uploadedProductPhoto(file)}):null
      if(edit!==editor||!modal.open||editor.photoController)return
      if(upload&&byId('uploadImage')?.files[0]!==file||adding&&value('assetType')!==type)return
      const updated={...a,type,name,description,details,style,shotIds,url,custom:upload||!!a?.custom}
      // 招牌文字（如公司名称）：只有道具和场景有；改了要重绘这项资产
      const signText=(type==='prop'||type==='scene')&&byId('assetSignText')?value('assetSignText').slice(0,60):''
      if(signText)updated.signText=signText
      else delete updated.signText
      if(type==='prop'&&editor.features.marks.length)updated.featureMarkLabels=editor.features.marks
      else delete updated.featureMarkLabels
      if(!upload&&type==='prop'&&a&&a.name!==name){
        Object.assign(updated,wearableCategoryFields(name,a.name),{propSubject:name})
      }
      if(upload&&type==='prop'){
        updated.markPhoto=markPhoto
        delete updated.stillMarkPhoto
        updated.propSubject=name
        updated.descriptionSource='photo'
        delete updated.wearableCategory
        if(a)updated.previousWearableName=a.name
        if(a&&a.name!==name){
          for(const role of p.assets.filter(role=>namedWearables(role,p.assets).includes(a))){
            role.explicitGarmentIds=[...new Set([...(role.explicitGarmentIds||[]),a.id])]
          }
        }
      }
      normalizeSceneSettings([updated],p.assets)
      const sameLinks=a&&JSON.stringify(shotIds)===JSON.stringify(a.shotIds)
      const baseline=a&&{...a,details:editor.features.details}
      const appearanceChanged=a&&(upload||assetText(updated)!==assetText(baseline)||(updated.signText||'')!==(a.signText||''))
      if(a&&!upload&&!appearanceChanged){
        // Saving the recognized lettering records an existing detail of this photo.
        // It does not change the image, the reviewed appearance or the shot bindings.
        if(a.original===assetText(a))updated.original=assetText(updated)
        if(sameLinks){
          if(details!==a.details||JSON.stringify(updated.featureMarkLabels)!==JSON.stringify(a.featureMarkLabels)){
            Object.assign(a,{details,original:updated.original})
            if(updated.featureMarkLabels)a.featureMarkLabels=updated.featureMarkLabels
            else delete a.featureMarkLabels
            await persist()
          }
          edit=null;close();return
        }
      }
      if(appearanceChanged){
        recordAppearanceChange(updated,a)
        delete updated.wardrobeDraft
        supersedeAssetImage(updated)
      }
      if(adding||(!upload&&appearanceChanged)||!sameLinks)p.inventoryReviewed=false
      if(adding){updated.id=crypto.randomUUID();updated.original=null;updated.originalShotIds=[];p.assets.push(updated)}
      else{if(!upload&&!a.custom&&appearanceChanged)updated.url='';p.assets[p.assets.indexOf(a)]=updated}
      let redrawRoles=[]
      if(upload||a?.url!==updated.url){
        delete updated.lookMatch
        updated.imageRevision=crypto.randomUUID()
        syncUploadedWearers(p)
        if(upload)syncReplacedGarments(p.assets,[updated])
        const affected=imageChanged(updated,p.assets,updated.imageRevision)
        if(upload)redrawRoles=[updated,...affected].filter(role=>role.type==='character'&&lookStatus(role,p.assets)==='需要重绘')
        const manual=new Set([updated.id,...affected.map(role=>role.id)])
        p.queuedLookImages=p.inventoryReviewed?(p.queuedLookImages||[]).filter(id=>!manual.has(id)):[]
        if(upload&&updated.type==='prop')affected.forEach(stampWearerBinding)
      }else syncUploadedWearers(p)
      if(needsWearerReview(p)){p.inventoryReviewed=false;p.confirmed=false}
      const links=[...new Set([...(a?.shotIds||[]),...shotIds,...redrawRoles.flatMap(role=>role.shotIds)])]
      if(appearanceChanged&&JSON.stringify(shotIds)===JSON.stringify(a.shotIds)){
        invalidateVideoAppearance(p,[updated.id,...redrawRoles.map(role=>role.id)],links)
        p.confirmed=false
      }else invalidateAssetReview(links)
      if(redrawRoles.length&&filter!=='all')filter='character'
      await persist();edit=null;close();render()
      if(upload||updated.appearanceUpdatedAt!==a?.appearanceUpdatedAt)announceImage(p,updated)
      const redrawButton=redrawRoles.map(role=>root.querySelector('.redraw-guide[data-value="'+CSS.escape(role.id)+'"]:enabled')).find(Boolean)
      if(redrawButton){
        const bounds=redrawButton.getBoundingClientRect()
        if(bounds.top<0||bounds.bottom>innerHeight)redrawButton.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
        redrawButton.focus({preventScroll:true})
      }
      toast(redrawButton?'资产已替换，请点击高亮的「重绘」更新角色。':redrawRoles.length?'资产已替换，关联角色需要重绘。':'资产已保存。')
      void resumeQueuedLooks(p)
    }catch(err){if(edit===editor&&modal.open)modalError(err.message)}finally{if(!editor.photoController)saveBtn.disabled=false}
  }
  let wardrobeScan
  function stopWardrobeScan(){
    wardrobeScan?.abort()
    wardrobeScan=null
  }
  function openWardrobe(asset){
    stopWardrobeScan()
    const garments=lookSources(asset,p.assets).filter(s=>s.kind==='garment'&&s.asset)
    const initialPart=garments.length===1?garmentPart(garments[0].asset):''
    const draft=asset.wardrobeDraft??={part:initialPart||'上装',note:'',photo:''}
    wardrobeDialog(asset,draft)
    if(draft.result||draft.requestId)return
    const part=byId('wardrobePart'),note=byId('wardrobeNote'),target=byId('wardrobeTarget')
    const message=byId('wardrobeAnalysis')
    const input=byId('wardrobePhoto')
    const generate=modal.querySelector('[data-action=runWardrobe]')
    function refreshTargets(){
      const {options,selected}=wardrobeTargets(asset,p.assets,draft)
      target.replaceChildren(new Option(t('请选择道具'),''),...options.map(a=>new Option(a.name,a.id)),new Option(t('新建单品资产'),'new'))
      target.value=selected
      generate.disabled=!draft.photo||!selected||!!wardrobeScan
    }
    refreshTargets()
    part.onchange=()=>{draft.part=part.value;draft.partEdited=true;delete draft.targetId;refreshTargets();changed()}
    target.onchange=()=>{draft.targetId=target.value;generate.disabled=!draft.photo||!target.value||!!wardrobeScan;changed()}
    let noteChanges=0
    note.oninput=()=>{noteChanges++;draft.note=note.value;draft.noteEdited=true;changed()}
    async function identify(photo){
      if(!keys.writer){message.textContent=t('自动识别需要在 API 配置中填写密钥，也可以手动填写资产信息。');return}
      stopWardrobeScan()
      const controller=wardrobeScan=new AbortController()
      const current=()=>wardrobeScan===controller&&draft.photo===photo&&asset.wardrobeDraft===draft&&input.isConnected&&modal.open
      byId('wardrobeRetry').hidden=true
      message.textContent=t('正在识别图片主体…');generate.disabled=true
      try{
        const image=await visionProductImage(photo)
        if(!current())return
        const result=await api('identifyAssetPhoto',{type:'prop',image,subjectHint:'穿戴单品，'+draft.part},{apiKey:keys.writer},AbortSignal.any([controller.signal,AbortSignal.timeout(90000)]))
        if(!current())return
        draft.item=result
        if(!draft.noteEdited)note.value=draft.note=[result.name,result.description,result.details].filter(Boolean).join('，').replace(/([。；])，/g,'$1')
        if(!draft.partEdited)part.value=draft.part=garmentPart(result.name)||draft.part
        message.textContent=t('已识别，可修改单品描述。')
        changed()
      }catch(err){if(current()){message.textContent=statusText(serviceMessage(err.message));byId('wardrobeRetry').hidden=false}}
      finally{if(current()){wardrobeScan=null;refreshTargets()}}
    }
    input.onchange=async()=>{
      const file=input.files[0]
      if(!file)return
      stopWardrobeScan()
      wardrobeScan=new AbortController()
      const editsAtSelection=noteChanges
      generate.disabled=true
      try{
        const photo=await uploadedProductPhoto(file)
        if(!input.isConnected||input.files[0]!==file||!modal.open)return
        if(editsAtSelection===noteChanges){draft.note='';delete draft.noteEdited}
        Object.assign(draft,{photo,photoName:file.name})
        delete draft.item;delete draft.submitted
        changed();openWardrobe(asset)
      }catch(err){
        if(input.isConnected&&input.files[0]===file){stopWardrobeScan();input.value='';modalError(err.message);refreshTargets()}
      }
    }
    if(draft.photo&&!draft.item)void identify(draft.photo)
    byId('wardrobeRetry').querySelector('button').onclick=()=>{if(draft.photo)void identify(draft.photo)}
  }
  async function baseReference(asset,purpose){
    if(purpose==='mark'||purpose==='mark-dark')return renderImage(asset.url,true,2048,purpose==='mark-dark')
    if(!asset.url||asset.url.startsWith('data:'))return asset.url
    try{
      const url=new URL(asset.url,location.href)
      if(url.protocol!=='https:'&&!(url.origin===location.origin&&url.protocol==='http:'))throw new Error()
      const res=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000)})
      if(!res.ok)throw new Error()
      return await readImage(await res.blob(),true)
    }catch{throw new Error('无法读取参考图「'+asset.name+'」，请通过「换图」重新上传。')}
  }
  async function runWardrobe(asset){
    const d=asset.wardrobeDraft
    if(!d?.photo||d.result||imageInProgress(asset)||wardrobeScan)return
    const selected=byId('wardrobeTarget')?.value??wardrobeTargets(asset,p.assets,d).selected
    if(!selected){modalError('请选择道具');return}
    if(p.assets.some(a=>a.id===selected&&imageInProgress(a))){modalError('请等待当前图片生成并显示');return}
    d.targetId=selected
    if(!requireKeys('film',()=>runWardrobe(asset)))return
    close()
    await submitImages([asset],true,d)
    void refreshSavedImages()
  }

  function openLookReview(asset){
    const review={project:p,asset,sourceRevision:videoPhotoRevision(asset),signature:lookSignature(asset,p.assets),feedback:''}
    const draft=asset.lastImageRequest?.failedLookCorrection
    if(draft&&draft.sourceRevision===review.sourceRevision&&draft.signature===review.signature){
      review.feedback=draft.feedback
      review.writtenFor=draft.feedback
      review.prompt=draft.prompt
    }
    lookReview=review
    compareLookDialog(asset,p.assets,{feedback:review.feedback})
  }
  function currentLookReview(review){
    const {project,asset,sourceRevision,signature}=review
    return p===project&&p.assets.includes(asset)&&!imageInProgress(asset)&&!waitingSource(asset,p.assets)&&
      videoPhotoRevision(asset)===sourceRevision&&lookSignature(asset,p.assets)===signature&&lookStatus(asset,p.assets)==='待核对穿搭'
  }
  async function reviseReviewedLook(review){
    const {asset,project,sourceRevision,signature}=review
    if(review.controller||!review.feedback.trim())return
    const stale='角色图或穿戴参考已更新，请打开最新角色图重新核对。'
    if(!currentLookReview(review)){close();toast(stale);return}
    const resume=()=>{
      if(!currentLookReview(review)){toast(stale);return}
      lookReview=review
      compareLookDialog(asset,p.assets,{feedback:review.feedback})
      return reviseReviewedLook(review)
    }
    if(!requireKeys('writer',resume)||!requireKeys('film',resume))return
    const controller=new AbortController()
    review.controller=controller
    const feedback=review.feedback.trim()
    compareLookDialog(asset,p.assets,{feedback,busy:true})
    const editor=byId('lookFeedback')
    const active=()=>lookReview===review&&!controller.signal.aborted&&modal.open&&editor.isConnected
    try{
      if(review.writtenFor!==feedback){
        const image=await renderImage(await baseReference(asset),true,1536)
        if(!active())return
        const fields=({name,description,details,style})=>({name,description,details,style})
        const previous=asset.lookCorrection
        const currentPrompt=[assetText(asset,true),asset.look?.state,asset.wardrobeEdit?.note,
          previous?.signature===signature&&previous.sourceRevision===sourceRevision?previous.prompt:''].filter(Boolean).join('\n')
        const wearables=lookSources(asset,project.assets).filter(s=>s.kind==='garment').map(({asset:item})=>({
          ...fields(item),details:assetFeatureField(project,item).details
        }))
        const {instruction}=await api('reviseLookPrompt',{feedback,currentPrompt,character:fields(asset),wearables,image},
          {apiKey:keys.writer},AbortSignal.any([controller.signal,AbortSignal.timeout(75000)]))
        if(!active())return
        if(typeof instruction!=='string'||!instruction.trim())throw new Error('文本服务没有返回穿搭修改指令，请重试。')
        review.prompt=instruction.trim()
        review.writtenFor=feedback
      }
      const submit=async()=>{
        if(!active())return
        // Another open window may have already redrawn the picture the user inspected.
        const latest=await getProject(project.id)
        if(!active())return
        if(latest)acceptStoredImages(latest)
        const stored=latest?.assets?.find(a=>a.id===asset.id)
        if(!stored||latest.assetSetId!==project.assetSetId||lookStatus(stored,latest.assets)!=='待核对穿搭'||!currentLookReview(review)){
          close();toast(stale);return
        }
        modal.querySelector('[role="status"]').textContent=t('正在提交图片…')
        await submitImages([asset],true,undefined,{feedback,prompt:review.prompt,sourceRevision,signature})
        if(!asset.job&&videoPhotoRevision(asset)===sourceRevision)throw new Error(asset.error||'角色重绘未提交，请重试。')
        if(active())close()
        void refreshSavedImages()
      }
      if(navigator.locks){
        await navigator.locks.request('frame-look-redraw-'+project.id+'-'+asset.id,{ifAvailable:true},async lock=>{
          if(!lock)throw new Error('另一个窗口正在提交此角色的重绘，请等待图片更新。')
          await submit()
        })
      }else await submit()
    }catch(err){
      if(active()){
        if(!currentLookReview(review)){close();toast(stale);return}
        compareLookDialog(asset,project.assets,{feedback})
        modalError(err.message)
      }
    }finally{delete review.controller}
  }
  function originalCardState(shot){
    if(!shot.job||p.stage!==4)return
    const id=CSS.escape(shot.id)
    const check=root.querySelector('[data-action=checkOriginalVideo][data-value="'+id+'"]')
    const checking=checkingOriginals.has(shot.job.id)
    if(check){check.title=originalProgress(shot.job);check.disabled=checking||!!busy;check.textContent=t(checking?'正在查询…':'查询原任务')}
  }
  async function checkOriginalVideo(shot,manual=false){
    const project=p,job=shot?.job
    if(!job||job.status==='failed'||checkingOriginals.has(job.id))return
    if(job.channel!=='account'){
      if(manual)toast('请在原服务商的任务记录中查看这段旧视频。')
      return
    }
    const current=()=>p===project&&project.shots.includes(shot)&&shot.job===job
    checkingOriginals.add(job.id);originalCardState(shot)
    let redraw=false
    try{
      const result=await accountRequest('videoStatus',{taskId:job.id})
      if(!current())return
      if(result.taskId!==job.id)throw new Error('原任务编号与返回结果不一致。')
      Object.assign(job,{status:result.status,queuePosition:result.queuePosition,etaSeconds:result.etaSeconds,checkedAt:Date.now(),message:''})
      if(result.status==='failed'){job.message=result.reason||'';redraw=true}
      if(!shot.sample)delete shot.error
      if(result.status==='done'){
        const blob=await accountRequest('videoFile',{taskId:job.id})
        if(!current())return
        if(!blob.size||!blob.type.startsWith('video/'))throw new Error('原视频已生成，暂未取回可播放的文件。')
        const key=project.id+'/'+shot.id+'/'+job.id
        await saveMedia(key,blob)
        if(!current())return
        if(media.has(key))URL.revokeObjectURL(media.get(key))
        media.set(key,URL.createObjectURL(blob))
        shot.originalVideo={taskId:job.id,mediaKey:key,channel:job.channel,sp:job.sp,url:result.url}
        if(!shot.video||!shot.sample||shot.video.taskId!==shot.sample.id){shot.video=result;shot.mediaKey=key}
        delete shot.job;delete shot.accountRequestId;redraw=true
      }
    }catch(err){
      if(!current())return
      job.message=err.message;job.checkedAt=Date.now()
      if(job.status!=='done'&&(err.status===410||/^(即梦生成失败|方舟返回视频生成失败|此分镜的视频生成已取消)/.test(err.message))){
        job.status='failed';delete job.queuePosition;delete job.etaSeconds;redraw=true
      }
    }finally{
      checkingOriginals.delete(job.id)
      if(p===project&&project.shots.includes(shot)&&(shot.job===job||redraw)){
        await persist()
        if(p===project&&p.stage===4){if(redraw)render();else originalCardState(shot)}
      }
    }
  }
  function refreshOriginalVideos(){
    if(p.stage!==4||document.hidden||modal.open||busy)return
    for(const shot of p.shots){
      if(shot.job&&Date.now()-(shot.job.checkedAt||0)>=60000)void checkOriginalVideo(shot)
    }
  }
  function pendingImageChecks(){
    return p.assets.filter(a=>awaitingImage(a)&&!checkingSavedImages.has(a.job.id)&&!imageRun?.states.has(a.id))
  }
  function scheduleImageChecks(){
    clearTimeout(imageCheckTimer)
    const pending=pendingImageChecks()
    if(pending.length)imageCheckTimer=setTimeout(refreshSavedImages,Math.min(...pending.map(a=>imageCheckDelay(a.job))))
  }
  async function refreshSavedImages(){
    const project=p
    const due=pendingImageChecks().filter(a=>imageCheckDelay(a.job)===0)
    const checks=due.map(asset=>checkSavedImage(project,asset))
    scheduleImageChecks()
    await Promise.all(checks)
    await resumeQueuedLooks(project)
  }
  async function checkSavedImage(project,asset){
    const job=asset.job,discard=asset.discardPendingImage
    const current=()=>p===project&&project.assets.includes(asset)&&asset.job===job&&asset.discardPendingImage===discard
    checkingSavedImages.add(job.id)
    try{
      const copy={...asset,job:{...job}}
      let received=false
      try{
        received=await refreshAssetImage(copy,{
          call:accountRequest,
          download:async(id,options)=>{
            const url=await imageData(await accountRequest('libtvImageFile',{taskId:id},options))
            const image=new Image()
            image.src=url
            try{await image.decode()}catch{throw Object.assign(new Error('生成的图片无法显示，请重绘或换图。'),{invalidImage:true})}
            return url
          }
        })
      }catch(err){
        copy.error=err.message
        if(err.invalidImage)delete copy.job
      }
      if(!current())return
      if(received&&job.lookCorrection&&job.lookCorrection.sourceRevision!==videoPhotoRevision(asset)){
        received=false
        copy.error='角色图已更新，请核对当前图片后再修改。'
      }else if(received&&(!wardrobeTargetCurrent(job,project.assets)||(job.lookSignature||'')!==lookSignature(asset,project.assets))){
        received=false
        asset.lookRefreshRequired=true
        copy.error='参考图已更新，请使用最新单品图重新生成角色。'
      }
      if(!received&&copy.job&&copy.job.status===job.status&&copy.error===asset.error){
        job.checkedAt=copy.job.checkedAt
        job.verifiedAt=copy.job.verifiedAt
        return
      }
      if(received){
        const previousSignature=lookSignature(asset,p.assets)
        const prop=applyFinishedImage(asset,copy.url,p.assets,job)
        if(lookSignature(asset,p.assets)!==previousSignature)stampWearerBinding(asset)
        invalidateVideoAppearance(p,prop?[asset.id,prop.id]:[asset.id])
        p.confirmed=false
        if(prop){if(filter==='character')filter='all';toast('换装已完成，请重绘对应的道具资产。')}
      }else if(!copy.job&&copy.error&&!discard)rememberFailedLookCorrection(asset,job,project.assets)
      if(!awaitingImage(copy))delete copy.discardPendingImage
      for(const field of ['job','error','discardPendingImage']){
        if(copy[field]===undefined)delete asset[field];else asset[field]=copy[field]
      }
      await persist()
      if(received)announceImage(project,asset)
      if(p===project&&p.stage===2)render()
    }finally{
      checkingSavedImages.delete(job.id)
      scheduleImageChecks()
    }
  }
  async function resumeQueuedLooks(project){
    if(p!==project||p.stage!==2||checkingSavedImages.size||busy||modal.open||document.hidden||!p.inventoryReviewed||!p.queuedLookImages?.length)return
    const ready=p.assets.filter(a=>p.queuedLookImages.includes(a.id)&&a.look&&!waitingSource(a,p.assets)&&!imageInProgress(a))
    if(ready.length)await submitImages(ready,false)
  }
  function updatePropDescription(asset,description){
    if(asset.description===description)return
    const original=asset.original===assetText(asset)
    asset.description=description
    if(original)asset.original=assetText(asset)
  }
  function applyReviewedProp(asset,review){
    const subject=asset.propSubject,interactions=JSON.stringify(asset.shotInteractions)
    const themesChanged=JSON.stringify(asset.featuredSources||[])!==JSON.stringify(review.featuredSources||[])
    if(review.featuredSources?.length)asset.featuredSources=review.featuredSources
    else delete asset.featuredSources
    asset.propSubject=review.propSubject||(asset.garmentReference?asset.name:undefined)
    asset.shotInteractions=review.shotInteractions
    if(themesChanged||subject!==asset.propSubject||interactions!==JSON.stringify(asset.shotInteractions))invalidateAssetReview(asset.shotIds)
  }
  async function ensureAssetInventory(resume,assetId){
    const project=p
    const canContinue=()=>p===project&&(!assetId||p.assets.some(a=>a.id===assetId))
    if(!canContinue())return false
    const wearers=syncUploadedWearers(p)
    const pendingWearers=needsWearerReview(p)
    if(pendingWearers){p.inventoryReviewed=false;p.confirmed=false}
    if(wearers.length)await persist()
    if(p.inventoryReviewed&&p.lookInventoryVersion===signedInventoryVersion)return true
    let needsViews=false
    for(const asset of p.assets.filter(a=>a.type==='prop'&&!a.garmentReference&&!(a.custom&&a.descriptionSource==='photo')&&!isBriefAsset(a.id))){
      const parsed=readPropViews(asset.description)
      if(propViewNames.some(key=>!parsed.views[key]))needsViews=true
      else updatePropDescription(asset,formatPropViews(parsed))
    }
    if(!needsViews&&p.inventoryReviewed&&p.lookInventoryVersion===1&&!p.assets.some(a=>!a.look&&namedWearables(a,p.assets).length)){
      // A redraw in an already approved project only needs the requested legacy prop.
      const legacy=p.assets.filter(a=>(!assetId||a.id===assetId)&&a.type==='prop'&&!a.custom&&!a.garmentReference&&!isBriefAsset(a.id)&&!a.propSubject)
      if(!legacy.length)return true
      if(!requireKeys('writer',resume))return false
      let ready=false
      await task('正在核对道具本体与分镜中的使用方式…',async()=>{
        const input=reviewInput(p),ids=new Set(legacy.map(a=>a.id))
        const result=await inventoryRequest('reviewAssets',{...input,propSheetsOnly:true,assets:input.assets.filter(a=>ids.has(a.id))})
        const byId=new Map(result.assets?.map(a=>[a.id,a]))
        const missing=legacy.filter(a=>!byId.get(a.id)?.propSubject)
        if(missing.length)throw new Error('复核服务漏回了 '+missing.map(a=>'「'+a.name+'」').join('、')+' 的道具本体记录。请在对应资产卡点击「重绘」，工作台会先补核该件道具。')
        if(p!==project)return
        for(const a of legacy){
          const result=byId.get(a.id),sent=input.assets.find(asset=>asset.id===a.id)
          if(applyReviewedAssetText(a,sent,result))invalidateAssetReview(a.shotIds)
          applyReviewedProp(a,result)
        }
        syncUploadedWearers(p)
        ready=canContinue()
      })
      return ready
    }
    if(!requireKeys('writer',resume))return false
    let reviewed,wearerDecisions
    const snapshots=new Map()
    await task('正在逐镜复核现有资产清单…',async()=>{
      const input=reviewInput(p)
      input.assets.forEach((a,i)=>{
        a.custom=!!(p.assets[i].custom||p.assets[i].garmentReference)
        if(p.assets[i].garmentReference?.photo)a.hasImage=true
        if(p.assets[i].explicitGarmentIds?.length)a.explicitGarmentIds=p.assets[i].explicitGarmentIds
        if(p.assets[i].propSubject)a.propSubject=p.assets[i].propSubject
        if(a.custom&&p.assets[i].descriptionSource==='photo')a.descriptionSource='photo'
        snapshots.set(a.id,{sent:a,revision:videoPhotoRevision(p.assets[i]),text:assetText(p.assets[i])})
      })
      const result=await inventoryRequest('reviewAssets',input)
      reviewed=checkedInventory(result)
      wearerDecisions=result.wearerDecisions
    })
    if(!reviewed||p!==project)return false
    const byId=new Map(p.assets.map(a=>[a.id,a]))
    const retained=new Set(reviewed.map(a=>a.id))
    const removed=p.assets.filter(a=>!retained.has(a.id))
    const usage=a=>JSON.stringify([[...a.shotIds].sort(),(a.closeups||[]).map(d=>[d.shotId,d.part]).sort(),a.look])
    const changed=removed.length||reviewed.some(a=>!byId.has(a.id)||usage(byId.get(a.id))!==usage(a))
    for(const a of reviewed){
      const old=byId.get(a.id),snapshot=snapshots.get(a.id)
      if(!old||old.type!==a.type||snapshot?.text!==assetText(old)||snapshot.revision!==videoPhotoRevision(old))continue
      const copyChanged=!isBriefAsset(old.id)&&applyReviewedAssetText(old,snapshot.sent,a)
      const referencesChanged=JSON.stringify(old.referenceIds??[])!==JSON.stringify(a.referenceIds??[])
      if(referencesChanged){
        if(a.referenceIds?.length)old.referenceIds=a.referenceIds
        else delete old.referenceIds
      }
      if(old.type==='prop')applyReviewedProp(old,a)
      if(copyChanged||referencesChanged){
        invalidateVideoAppearance(p,[old.id],old.shotIds)
        p.confirmed=false
      }
    }
    if(changed){
      archiveRemovedAssets(p,removed)
      if(p.queuedLookImages)p.queuedLookImages=p.queuedLookImages.filter(id=>retained.has(id))
      p.assets=reviewed.map(a=>{
        const old=byId.get(a.id)
        if(!old)return newAsset(a)
        if(JSON.stringify(old.look)!==JSON.stringify(a.look)){
          stampWearerBinding(old)
          delete old.lookMatch
          supersedeAssetImage(old)
          if(a.look&&old.url)old.lookRefreshRequired=true
          else delete old.lookRefreshRequired
        }
        if(a.look)old.look=a.look
        else delete old.look
        old.shotIds=a.shotIds
        if(a.closeups?.length)old.closeups=a.closeups
        else delete old.closeups
        return old
      })
      invalidateAssetReview(p.shots.map(s=>s.id))
      filter='all'
    }
    p.inventoryReviewed=true
    p.featuredItemsReviewed=true
    p.lookInventoryVersion=signedInventoryVersion
    syncUploadedWearers(p)
    saveWearerDecisions(p,wearerDecisions)
    if(needsWearerReview(p)){p.inventoryReviewed=false;p.confirmed=false}
    await persist();render()
    return p.inventoryReviewed&&!storageError&&canContinue()
  }
  async function batchImages(one=''){
    if(one&&p.assets.some(imageInProgress))return
    if(!await ensureAssetInventory(()=>batchImages(one),one))return
    const items=p.assets.filter(a=>!imageInProgress(a)&&(lookStatus(a,p.assets)==='需要重绘'||!a.custom||a.wardrobeDraft?.submitted)&&(one?a.id===one:!a.url||lookStatus(a,p.assets)==='需要重绘'))
    if(!items.length){void refreshSavedImages();return}
    if(one&&waitingSource(items[0],p.assets)){
      toast(lookWaitMessage(items[0],p.assets));return
    }
    if(!requireKeys('film',()=>batchImages(one)))return
    if(!one)p.queuedLookImages=items.filter(a=>waitingSource(a,p.assets)).map(a=>a.id)
    const ready=items.filter(a=>!waitingSource(a,p.assets))
    if(ready.length)await submitImages(ready,!!one)
    else await saveSamples()
    void refreshSavedImages()
  }
  async function submitImages(items,redraw,wardrobe,lookCorrection){
    if(!items.length||busy)return
    imageRun={states:new Map()}
    const save=async()=>{await persist();if(storageError)throw new Error(storageError)}
    await task('正在提交图片…',async()=>{
      let setupError=null
      try{
        for(const asset of items){
          if(waitingSource(asset,p.assets)){
            if(!redraw)p.queuedLookImages=[...new Set([...(p.queuedLookImages||[]),asset.id])]
            continue
          }
          p.queuedLookImages=p.queuedLookImages?.filter(id=>id!==asset.id)
          imageRun.states.set(asset.id,'正在提交图片');render()
          try{
            await submitAssetImage(asset,{
              project:p,projectId:p.id,projectName:projectName(p),branding:brandContext(p),redraw,wardrobe,lookCorrection,assets:p.assets,save,
              readReference:async(source,purpose)=>focusOutfitReference(await baseReference(source),purpose),
              // 自有模型：资产图走 Seedream（回执记下通道，之后的查询按回执走）
              channel:localMagi&&ownMedia()?'own':'libtv',
              call:(action,input,id,options)=>accountRequest(action,input,{...options,requestId:id})
            })
          }catch(err){
            // 还没配置模型：资产保持「待生成」（重绘也没用），页面顶部提示并给「去模型配置」
            if(isModelSetupError(err.message)){setupError=err;p.queuedLookImages=[];break}
            asset.error=err.message
            if(err.status===401)keys.account={state:'signedOut'}
            if(err.connection||[401,402,403,429].includes(err.status)){p.queuedLookImages=[];break}
          }finally{imageRun.states.delete(asset.id)}
          await save()
        }
      }finally{imageRun=null}
      if(setupError)throw setupError
    })
  }
  async function saveSamples(){await persist();if(storageError)throw new Error(storageError)}
  function flagSpeechChanges(project){
    for(const shot of project.shots){
      if(!shot.video&&!shot.mediaKey)continue
      shot.speechChanged=speechTakeChanged(project,shot)
    }
  }
  function voicePlan(project,shot){
    const voices=shotVoices(project,videoReferences(project,shot),true,shot)
    return JSON.stringify([voices,shotSpeechSignature(project,shot)])
  }
  async function collectSound(project,spec,job,forceVerify){
    const current=()=>p===project&&project.soundJobs?.[spec.key]===job
    if(!current()||!awaitingSound(job))return false
    const {status,reason,file}=await readSoundResult(job,forceVerify)
    if(!current())return false
    if(status!=='done'){
      if(status===job.state&&reason===job.reason)return false
      job.state=status;job.reason=reason
      return true
    }
    const key=project.id+'/audio/'+job.id
    const blob=spec.kind==='music'?await fitMusic(file,spec.duration):file
    await saveMedia(key,blob)
    if(!current())return false
    media.set(key,URL.createObjectURL(blob));job.mediaKey=key;job.state='done';delete job.reason
    if(spec.referenceOnly&&!isVoiceTake(spec.key)&&speechEnabled(project))flagSpeechChanges(project)
    return true
  }
  function pendingSoundChecks(){
    if(!localMagi)return []
    const pending=Object.values(p.soundJobs||{}).filter(job=>awaitingSound(job)&&!checkingSounds.has(job.id)&&!submittingSounds.has(job.id))
    // The signature stores the spec that was submitted, including the exact music duration.
    return pending.flatMap(job=>{
      let spec
      try{spec=JSON.parse(job.signature)}catch{}
      return spec&&p.soundJobs[spec.key]===job?[{spec,job}]:[]
    })
  }
  function scheduleSoundChecks(){
    clearTimeout(soundCheckTimer)
    const pending=pendingSoundChecks()
    if(pending.length)soundCheckTimer=setTimeout(refreshSounds,Math.min(...pending.map(({job})=>soundCheckDelay(job))))
  }
  function checkSound(project,spec,job,forceVerify=false){
    if(checkingSounds.has(job.id))return checkingSounds.get(job.id)
    const current=()=>p===project&&project.soundJobs?.[spec.key]===job
    const check=collectSound(project,spec,job,forceVerify).catch(err=>{
      if(!current()||job.reason===err.message)return false
      job.reason=err.message
      return true
    }).then(async changed=>{
      if(!changed||!current())return
      await persist()
      if(!current())return
      if(p.stage===3){
        const take=isVoiceTake(spec.key),trackKey=take?'narration':spec.key
        const visible=soundTracks(p).find(s=>s.key===trackKey)
        const card=[...root.querySelectorAll('[data-track]')].find(c=>c.dataset.track===trackKey)
        if(visible&&card&&(take||currentSound(p,visible)===job))card.outerHTML=soundCard(p,media,visible,!!narrationController&&!narrationController.signal.aborted,narrationIssue)
      }else if(p.stage===4)render()
    }).finally(()=>{checkingSounds.delete(job.id);scheduleSoundChecks()})
    checkingSounds.set(job.id,check)
    return check
  }
  function refreshSounds(){
    const project=p
    const checks=pendingSoundChecks().filter(({job})=>soundCheckDelay(job)===0).map(({spec,job})=>checkSound(project,spec,job))
    scheduleSoundChecks()
    return Promise.all(checks)
  }
  async function writeNarration(manual=false){
    if(!localMagi||busy||p.stage!==3||(narrationController&&!narrationController.signal.aborted))return
    const track=soundTracks(p).find(s=>s.kind==='narration')
    if(!track||(!manual&&track.line.trim()&&track.style.trim()))return
    const owner=p,input=narrationInput(p),source=JSON.stringify(input)
    const edit=narrationEdits(p,source)
    if(!manual&&edit.userEdited)return
    const previousLine=edit.line,previousStyle=edit.style
    function updateCard(writing){
      const card=root.querySelector('[data-track="narration"]')
      const spec=soundTracks(p).find(s=>s.kind==='narration')
      if(card&&spec&&!busy)card.outerHTML=soundCard(p,media,spec,writing,narrationIssue)
    }
    if(!keys.writer){
      narrationIssue='自动编写旁白需要在 API 配置中填写文本服务密钥。'
      updateCard(false)
      if(manual)requireKeys('writer',()=>writeNarration(true))
      return
    }
    const controller=new AbortController(),timeout=AbortSignal.timeout(90000)
    narrationController=controller
    narrationIssue=''
    updateCard(true)
    try{
      const {brandMarkSource}=brandContext(owner)
      const direction=narrationDirection(owner)
      const previousDraft=manual&&(track.line||track.style)?{line:track.line,style:track.style}:undefined
      const draft=await api('narration',{...input,referenceOnly:true,...referenceContext(owner),brandMarkSource,direction,previousDraft},{apiKey:keys.writer},AbortSignal.any([controller.signal,timeout]))
      if(controller.signal.aborted||owner!==p||!soundTracks(p).some(track=>track.kind==='narration')||source!==JSON.stringify(narrationInput(p)))return
      const currentEdit=narrationEdits(p,source)
      if(currentEdit.line!==previousLine||currentEdit.style!==previousStyle)return
      if(JSON.stringify(narrationDirection(p))!==JSON.stringify(direction)||!draft?.line?.trim()||draft.line.length>voiceSampleLimit||!draft?.style?.trim())
        throw new Error('暂时无法编写旁白，请重新编写。')
      const line=!manual&&previousLine?.trim()?previousLine:draft.line
      const style=!manual&&previousStyle?.trim()?track.style:draft.style
      p.soundEdits??={}
      p.soundEdits.narration={...currentEdit,source,line,style,compactStyle:true,referenceOnly:true}
      await persist()
    }catch(err){
      if(!controller.signal.aborted&&owner===p&&p.stage===3)
        narrationIssue=timeout.aborted?'旁白编写超时，请重新编写。':err.message||'暂时无法编写旁白，请重新编写。'
    }finally{
      if(narrationController===controller){
        narrationController=null
        if(owner===p&&p.stage===3)updateCard(false)
      }
    }
  }
  function checkSoundSpec(spec){
    if(!spec.style.trim()||(spec.kind!=='music'&&!spec.line.trim()))throw new Error(spec.kind==='music'?'请先填写配乐风格。':spec.kind==='voice'?'请先填写音色文案和音色与气质。':'请先填写音色文案和朗读风格。')
    if(spec.referenceOnly&&spec.line.length>voiceSampleLimit)throw new Error('请将音色文案缩短到 20 字以内。')
    if(spec.kind==='narration'){
      const issue=narrationStyleIssue(spec.style,spec.line)
      if(issue)throw new Error(issue)
      const repeated=repeatedNarrationSentence(spec.line)
      if(repeated)throw new Error(t('旁白正文中这句出现了多次，请保留一次：「{0}」',repeated))
    }
  }
  /** 生成账号没连上就弹出授权，授权后重试 retry；已连上返回 true */
  async function soundAccountReady(owner,retry){
    // 自有模型：配音配乐走 Seed Audio，不需要 LibTV 账号；没配好时这里直接报错说明去哪里配
    const own=localMagi&&ownMedia()
    const auth=await accountRequest('libtvAuth',undefined,own?{channel:'own'}:{})
    if(auth.state==='connected')return p===owner
    const login=await accountRequest('libtvOpenLogin')
    if(p!==owner)return false
    if(login.state==='connected')return true
    pending=retry
    dialog('连接生成账号','<a class="primary" href="'+e(login.url)+'" target="_blank" rel="noopener noreferrer" data-external>'+t("前往账号授权页")+'</a>',
      button('close','取消')+button('confirmAction','已授权，继续','check','primary'))
    return false
  }
  /** 提交一条音频任务（准备 → 报价 → 运行）；同样的设置已在等结果就不重复提交 */
  async function submitSoundJob(spec){
    p.soundJobs??={}
    let job=p.soundJobs[spec.key]?.signature===soundSignature(spec)?p.soundJobs[spec.key]:null
    if(awaitingSound(job))return
    // 自有模型（Seed Audio）和 LibTV 各有各的回执：换了通道的草稿重新准备
    const channel=localMagi&&ownMedia()?'own':'libtv'
    if(!job||!['preparing','quoted'].includes(job.state)||(job.channel||'libtv')!==channel){
      job=p.soundJobs[spec.key]={id:crypto.randomUUID(),signature:soundSignature(spec),state:'preparing',projectName:projectName(p),...(channel==='own'?{channel}:{})}
    }
    delete job.reason
    await saveSamples()
    try{
      const result=await accountRequest('libtvAudioPrepare',{...spec,projectId:p.id,projectName:job.projectName},{requestId:job.id,channel})
      job.state=result.status;job.reason=result.reason
      if(job.state==='quoted'){
        submittingSounds.add(job.id)
        job.state='checking';job.submittedAt=Date.now();delete job.checkedAt;delete job.verifiedAt
        await saveSamples()
        const accepted=await accountRequest('libtvAudioRun',{taskId:job.id,confirmed:true},{channel})
        job.state=accepted.status;job.reason=accepted.reason
      }
    }catch(err){
      if([400,401,402,403,404,409,413,422,429].includes(err.status))job.state='failed'
      job.reason=err.message
      throw err
    }finally{
      submittingSounds.delete(job.id);scheduleSoundChecks()
      await saveSamples()
    }
  }
  /** 旁白：用当前文案按三种声线各录一条试音，让用户试听后选一个 */
  async function generateVoiceTakes(spec){
    checkSoundSpec(spec)
    const styles=voiceTakeStyles(spec)
    if(styles.length<3)throw new Error('暂时凑不出三种不同的读法，请调整朗读风格后再试。')
    const owner=p
    if(!await soundAccountReady(owner,()=>generateVoiceTakes(spec)))return
    const same=()=>owner===p&&soundTracks(p).some(s=>soundSignature(s)===soundSignature(spec))
    if(!same())return
    confirmAction(t('生成三个候选音色'),t('将用你配置的生成服务按三种不同音色各录一条旁白试音（各约 3–5 秒）；朗读风格写了女声或男声时，三个都是这个性别。费用由该服务账号承担。录好后试听，选一个作为旁白音色。'),async()=>{
      if(!same())return
      await task(t('正在提交候选音色…'),async()=>{
        p.soundEdits??={}
        p.soundEdits.narration={...p.soundEdits.narration,line:spec.line,style:spec.style,referenceOnly:true,source:JSON.stringify(narrationInput(p)),compactStyle:true}
        p.voiceTakes={line:spec.line,styles}
        await saveSamples()
        for(const [i,style] of styles.entries())await submitSoundJob(voiceTakeSpec(i,spec.line,style))
      })
      if(!error)void refreshSounds()
    })
  }
  /** 选用一个候选：把它的读法写回「朗读风格」，那条试音就是旁白音色 */
  async function useVoiceTake(index){
    const take=voiceTakes(p)[index]
    if(!take?.job||take.job.state!=='done'||!take.job.mediaKey)throw new Error('这条候选还没录好，请稍后再选。')
    p.soundEdits??={}
    p.soundEdits.narration={...p.soundEdits.narration,line:take.spec.line,style:take.spec.style,referenceOnly:true,source:JSON.stringify(narrationInput(p)),compactStyle:true,userEdited:true}
    const spec=soundTracks(p).find(s=>s.kind==='narration')
    if(!spec||spec.line!==take.spec.line||spec.style!==take.spec.style)throw new Error('旁白设置已变化，请重新生成候选音色。')
    p.soundJobs.narration={...take.job,signature:soundSignature(spec)}
    if(speechEnabled(p))flagSpeechChanges(p)
    await persist()
    render()
    toast(t('已选用{0}作为旁白音色。',t(take.label)))
  }
  async function generateSound(spec){
    checkSoundSpec(spec)
    const owner=p
    if(!await soundAccountReady(owner,()=>generateSound(spec)))return
    if(p!==owner||!soundTracks(owner).some(s=>soundSignature(s)===soundSignature(spec)))return
    const name=spec.kind==='voice'?t('{0}的音色',spec.name):t(spec.name)
    const message=spec.kind==='voice'?t('将用你配置的生成服务按 1.3 倍音量生成一条{0}，费用由该服务账号承担。',name):'将用你配置的生成服务生成，费用由该服务账号承担。'
    confirmAction(t('生成{0}',name),message,async()=>{
      if(owner!==p||!soundTracks(p).some(s=>soundSignature(s)===soundSignature(spec)))return
      await task(t('正在提交{0}…',name),async()=>{
        if(awaitingSound(currentSound(p,spec)))return
        if(spec.referenceOnly){
          p.soundEdits??={}
          p.soundEdits[spec.key]={...p.soundEdits[spec.key],line:spec.line,style:spec.style,referenceOnly:true}
          if(spec.kind==='narration')Object.assign(p.soundEdits[spec.key],{source:JSON.stringify(narrationInput(p)),compactStyle:true})
        }
        await submitSoundJob(spec)
      })
      if(!error)void refreshSounds()
    })
  }
  const pendingSample=s=>s.sample&&(['submitted','checking','done'].includes(s.sample.state)||(['libtv','own'].includes(s.sample.provider)&&s.sample.state==='unknown'))&&!hasLatestVideo(s)
  async function collectSample(project,shot,forceVerify){
    const source=shot.sample,copy={...shot,sample:{...source}}
    const current=()=>p===project&&project.shots.includes(shot)&&shot.sample===source
    let file
    try{
      await fetchSample(copy,async(item,blob)=>{
        const key=project.id+'/'+item.id+'/'+source.id
        if(!current())return
        await saveMedia(key,blob);item.mediaKey=key;file=blob
      },forceVerify)
    }catch(err){copy.error=err.message}
    if(!current())return false
    source.checkedAt=copy.sample.checkedAt
    source.verifiedAt=copy.sample.verifiedAt
    const changed=source.state!==copy.sample.state||source.credits!==copy.sample.credits||shot.error!==copy.error||!!file
    if(!changed)return false
    shot.sample=copy.sample
    if(copy.error)shot.error=copy.error;else delete shot.error
    if(file){
      if(shot.mediaKey!==copy.mediaKey&&shot.mediaKey!==shot.originalVideo?.mediaKey&&media.has(shot.mediaKey)){URL.revokeObjectURL(media.get(shot.mediaKey));media.delete(shot.mediaKey)}
      shot.mediaKey=copy.mediaKey;shot.video=copy.video
      shot.speechChanged=speechTakeChanged(project,shot)
      if(media.has(shot.mediaKey))URL.revokeObjectURL(media.get(shot.mediaKey))
      media.set(shot.mediaKey,URL.createObjectURL(file))
    }
    return true
  }
  function pendingSampleChecks(){
    return p.shots.filter(s=>pendingSample(s)&&!(s.storyboardRun?.phase==='video'&&s.storyboardRun.videoId===s.sample.id)&&!checkingSavedSamples.has(s.sample.id)&&!submittingSamples.has(s.sample.id))
  }
  function scheduleSampleChecks(){
    clearTimeout(sampleCheckTimer)
    const pending=pendingSampleChecks()
    if(pending.length)sampleCheckTimer=setTimeout(refreshSavedSamples,Math.min(...pending.map(s=>sampleCheckDelay(s.sample))))
  }
  function checkSavedSample(project,shot,forceVerify=false){
    const id=shot.sample.id
    if(checkingSavedSamples.has(id))return checkingSavedSamples.get(id)
    const check=collectSample(project,shot,forceVerify).then(async changed=>{
      if(!changed||p!==project)return
      await persist()
      if(p===project&&p.stage===4)render()
    }).finally(()=>{checkingSavedSamples.delete(id);scheduleSampleChecks()})
    checkingSavedSamples.set(id,check)
    return check
  }
  function refreshSavedSamples(){
    const project=p
    const checks=pendingSampleChecks().filter(s=>sampleCheckDelay(s.sample)===0).map(s=>checkSavedSample(project,s))
    scheduleSampleChecks()
    return Promise.all(checks)
  }
  async function refreshSamples(items,forceVerify=false){
    const outstanding=items.filter(s=>pendingSample(s)||s.sample?.state==='unknown')
    if(!outstanding.length)return
    await task('正在查询已提交的视频…',async()=>{
      await Promise.all(outstanding.map(s=>checkSavedSample(p,s,forceVerify)))
    },{inPreview:true})
  }
  async function shotsForBatch(project,one,separate){
    const items=project.shots.filter(s=>(!one||s.id===one)&&!storyboardPending(s)&&needsVideo(s))
    if(!items.length){toast(project.shots.some(s=>(!one||s.id===one)&&storyboardPending(s))?'正在准备分镜参考图':'所有分镜均已完成。');return []}
    const old=items.filter(s=>s.job)
    const fresh=items.filter(s=>s.job?!!s.sample||(separate&&s.id===one):!s.accountRequestId)
    if(old.length&&!separate)for(const shot of old)void checkOriginalVideo(shot)
    if(items.some(s=>!s.job&&s.accountRequestId&&!s.sample))toast('旧版视频提交结果待核对，请先查看原任务记录。')
    await refreshSamples(fresh)
    return fresh.filter(s=>!s.sample||['preparing','quoted','unstarted','failed'].includes(s.sample.state)||(s.sample.state==='done'&&hasLatestVideo(s)&&(s.promptChanged||s.speechChanged)))
  }
  async function batchVideos(one='',mode='batch'){
    if(startingVideos||!checkOutfitApproval())return
    startingVideos=true
    try{await startVideos(one,mode)}finally{startingVideos=false}
  }
  function scheduleStoryboards(){
    clearTimeout(storyboardTimer)
    if(!localMagi||p.stage!==4||storageError||leavingDeletedProject)return
    const pending=p.shots.filter(s=>storyboardPending(s)&&!drawingStoryboards.has(s.storyboardRun.videoId))
    if(!pending.length)return
    const next=Math.min(...pending.map(s=>s.storyboardRun.nextCheck||0))
    storyboardTimer=setTimeout(()=>{
      for(const shot of pending)if((shot.storyboardRun?.nextCheck||0)<=Date.now())void driveStoryboard(p,shot)
    },Math.max(0,next-Date.now()))
  }

  async function driveStoryboard(project,shot){
    const run=shot.storyboardRun
    if(!run||!storyboardPending(shot)||drawingStoryboards.has(run.videoId))return
    drawingStoryboards.add(run.videoId)
    const active=()=>p===project&&p.stage===4&&!leavingDeletedProject&&shot.storyboardRun===run&&p.shots.includes(shot)
    const checkCurrent=()=>{if(!active())throw new Error('分镜项目已切换。')}
    const save=async()=>{
      checkCurrent()
      run.updatedAt=Math.max(Date.now(),run.updatedAt+1)
      await saveSamples()
      checkCurrent()
      imageUpdates?.postMessage({projectId:project.id})
    }
    const process=async()=>{
      const latest=await getProject(project.id)
      checkCurrent()
      if(!latest)throw new Error('此项目已删除。')
      acceptStoredImages(latest)
      if(!active())return
      const savedShot=latest.shots.find(s=>s.id===shot.id)
      if(savedShot?.storyboardRun?.videoId!==run.videoId){
        run.phase='stopped'
        shot.error='分镜任务已更新，请重新打开项目。'
        return
      }
      await advanceStoryboard(project,shot,run,{
        call:accountRequest,readReference:baseReference,save,checkCurrent,projectName:run.projectName,
        writeStill:input=>api('stillPrompt',input,{apiKey:keys.writer},AbortSignal.timeout(90000)),
        selectReferences:input=>api('stillReferences',input,{apiKey:keys.writer},AbortSignal.timeout(90000)),
        markOptions:markLocationOptions(save),
        async makeVideo(receipt,check){
          // Submission state is saved before the paid call. A reload resumes its
          // original receipt instead of creating another video.
          if(shot.sample?.id===receipt.videoId){
            const sample=shot.sample
            if(['submitted','done'].includes(sample.state))return
            if(['checking','unknown'].includes(sample.state)){
              const status=await accountRequest('libtvStatus',{taskId:sample.id,verify:true},{channel:sample.provider==='own'?'own':'libtv'})
              check()
              if(status.taskId!==sample.id)throw new Error('视频回执与当前镜头的任务编号不匹配。')
              sample.state=status.status
              sample.checkedAt=Math.max(Date.now(),(sample.submittedAt||0)+1,(sample.checkedAt||0)+1)
              sample.verifiedAt=sample.checkedAt
              await save()
              if(sample.state==='failed')throw new Error(status.reason||'视频生成失败，请重新生成此镜头。')
              if(!['quoted','unstarted'].includes(sample.state))return
              // The provider confirmed the quote never launched. Prepare it
              // again with today's detail references before the first paid run.
            }
          }
          if(receipt.voicePlan!=null&&voicePlan(project,shot)!==receipt.voicePlan)
            throw new Error('本镜的人声设置已更新，请按当前设置重新生成。')
          const key=project.id+'/storyboard/'+receipt.frameId
          let blob=await getMedia(key)
          if(!blob){
            blob=await accountRequest('libtvImageFile',{taskId:receipt.frameId},receipt.channel?{channel:receipt.channel}:{})
            check()
            if(!blob.size||!blob.type.startsWith('image/'))throw new Error('分镜参考图下载失败。')
            await saveMedia(key,blob)
          }
          const image=await imageData(blob)
          check()
          const frame={image,check,frameId:receipt.frameId,videoId:receipt.videoId,renewQuote(){
            // Reuse the completed still. Only an unpaid video quote gets a
            // fresh request ID when its images or soundtrack instructions change.
            drawingStoryboards.delete(receipt.videoId)
            receipt.previousSampleId=receipt.videoId
            receipt.videoId=crypto.randomUUID()
            receipt.startedAt=Math.max(Date.now(),(receipt.startedAt||0)+1)
            drawingStoryboards.add(receipt.videoId)
            return receipt.videoId
          }}
          await prepareSample(project,shot,baseReference,save,frame,markLocationOptions(save))
          check()
          if(shot.sample?.id!==receipt.videoId)throw new Error('分镜任务已更新。')
          if(shot.sample.state==='failed')throw new Error(shot.error||'视频生成失败，请重新生成此镜头。')
          if(['quoted','unstarted'].includes(shot.sample.state)){
            submittingSamples.add(receipt.videoId)
            try{await submitSample(project,shot,shot.sample,save)}finally{submittingSamples.delete(receipt.videoId)}
          }
        }
      })
      if(!active())return
      run.failures=0
      run.nextCheck=Date.now()+30000
      await save()
    }
    try{
      if(navigator.locks)await navigator.locks.request('frame-storyboard-'+project.id+'-'+shot.id,process)
      else await process()
    }catch(err){
      if(active()){
        const transient=err.connection||[408,429,500,502,503,504].includes(err.status)
        run.failures=(run.failures||0)+1
        if(transient&&run.failures<=3)run.nextCheck=Date.now()+30000
        else{run.phase='stopped';shot.error=err.message}
        await save().catch(showSaveError)
      }
    }finally{
      drawingStoryboards.delete(run.videoId)
      if(p===project)render()
    }
  }

  function markLocationOptions(save){
    return {save,readReference:baseReference,locate:keys.writer?async({image,asset,signal,marks,markCandidates})=>{
      const original=await visionProductImage(image)
      const candidates=Array.isArray(markCandidates)?proposedMarkRegions(markCandidates):undefined
      const markOverview=candidates?.length?await markReviewOverview(original,candidates):undefined
      const located=await api('identifyAssetPhoto',{type:'prop',image:original,subjectHint:asset.name,regionsOnly:true,
        marks,markCandidates:candidates,markOverview},{apiKey:keys.writer},signal)
      return certifyMarkCrops(image,located.markRegions,crops=>
        api('verifyProductMarkCrops',{image:original,crops},{apiKey:keys.writer},signal),{signal})
    }:undefined}
  }

  function confirmStoryboardVideos(project,shots){
    const previousTakes=shots.map(shot=>shot.storyboardRun?.videoId)
    const approvedVoices=shots.map(shot=>voicePlan(project,shot))
    const plans=shots.map(shot=>{
      validateVideoInputs(project,shot,{storyboard:true})
      return storyboardPlan(project,shot)
    })
    const needsScan=plans.map((plan,i)=>needsMarkVerification(project,shots[i],plan.refs))
    if(plans.some((plan,i)=>!plan.prompt||!plan.binding&&plan.refs.length||needsScan[i])&&!requireKeys('writer',()=>{if(p===project&&p.stage===4)confirmStoryboardVideos(project,shots)}))return
    const drawable=shots.filter((shot,i)=>!shot.storyboardRun||shot.storyboardRun.signature!==plans[i].signature||
      shot.storyboardRun.imageFailed||!shot.storyboardRun.frameSubmitted)
    const uncertain=shots.filter((shot,i)=>!drawable.includes(shot)&&needsScan[i]).length
    const newFrames=drawable.length
    const copy=uncertain?t('将生成 {0} 条视频。核对商品标识后，最多生成 {1} 张分镜参考图，费用由你配置的生成服务账号承担。',shots.length,newFrames+uncertain):
      newFrames?t('将生成 {0} 张分镜参考图和 {1} 条视频，费用由你配置的生成服务账号承担。',newFrames,shots.length):
      t('将沿用本镜的分镜参考图生成 {0} 条视频，费用由你配置的生成服务账号承担。',shots.length)
    const notice=shots.some(s=>s.job&&s.job.status!=='failed')?'<p>'+t('原视频仍在排队。确认后将另行提交视频，两笔任务分别计费。')+'</p>':''
    // 长片一次提交的卡多：写明本次提交的视频总时长，确认前看清规模
    const seconds=shots.reduce((sum,shot)=>sum+Number(shot.duration||0),0)
    const scale=project.duration>60&&shots.length>1?'<p>'+e(t('本次提交 {0} 条视频，合计 {1}（全片 {2}）。条数多时会分批排队生成，用时较长。',shots.length,durationText(seconds,t),durationText(project.duration,t)))+'</p>':''
    pending=async()=>{
      if(p!==project||p.stage!==4)return
      const queue=async()=>{
        const latest=await getProject(project.id)
        if(!latest||p!==project||project.stage!==4)throw new Error('分镜项目已切换或已删除。')
        acceptStoredImages(latest)
        const saveLocations=async()=>{
          if(p!==project||project.stage!==4)throw new Error('分镜项目已切换。')
          await saveSamples()
        }
        for(const shot of shots){
          const {linked}=validateVideoInputs(project,shot,{storyboard:true})
          await verifyMarkLocations(project,shot,linked,markLocationOptions(saveLocations))
        }
        if(p!==project||project.stage!==4)throw new Error('分镜项目已切换。')
        for(const [i,shot] of shots.entries()){
          validateVideoInputs(project,shot,{storyboard:true})
          plans[i]=storyboardPlan(project,shot,plans[i])
          if(shot.storyboardRun?.videoId===previousTakes[i]&&voicePlan(project,shot)!==approvedVoices[i])
            throw new Error('本镜的人声设置已更新，请按当前设置重新生成。')
        }
        for(const [i,shot] of shots.entries()){
          if(shot.storyboardRun?.videoId!==previousTakes[i])continue
          const run=authorizeStoryboard(shot,plans[i])
          // 分镜图的通道跟着回执走（沿用已画好的分镜图时保留原通道）
          run.channel??=ownMedia()?'own':'libtv'
          run.voicePlan=approvedVoices[i]
          run.projectName??=projectName(project)
          delete shot.error
        }
        await saveSamples()
      }
      await task('正在核对商品标识和分镜参考图…',async()=>{
        if(navigator.locks)await navigator.locks.request('frame-storyboard-queue-'+project.id,queue)
        else await queue()
      })
    }
    dialog('确认生成视频','<p>'+e(copy)+'</p>'+scale+notice,button('close','取消')+button('confirmAction',t('确认生成 {0} 条视频',shots.length),'play','primary'))
  }

  async function startVideos(one,mode){
    if(!requireFilmMusic())return
    const project=p
    if(project.shots.some(s=>!reviewedShot(project,s))){
      await reviewForStage(4)
      if(p!==project||!project.shots.every(s=>reviewedShot(project,s)))return
    }
    const prepare=mode==='regenerate'?project.shots.filter(s=>(!one||s.id===one)&&!storyboardPending(s)&&canRegenerateVideo(s)):await shotsForBatch(project,one,mode==='separate')
    if(!prepare.length||p!==project||p.stage!==4)return
    const prefix=localMagi?'libtv':'sample'
    // 自有模型：分镜图和镜头视频不需要 LibTV 账号；自有模型没配好时这里直接报错说明去哪里配
    const own=localMagi&&ownMedia()
    const account=await accountRequest(prefix+'Auth',undefined,own?{channel:'own'}:{})
    if(p!==project||p.stage!==4)return
    if(account.state!=='connected'){
      const login=await accountRequest(prefix==='libtv'?'libtvOpenLogin':prefix+'Login')
      if(p!==project||p.stage!==4)return
      if(login.state!=='connected'){
        pending=()=>{if(p===project&&p.stage===4)return batchVideos(one,mode)}
        dialog('连接生成账号',`<p>${t("请使用自己的账号授权分镜生成。")}</p>${login.code?'<p>'+t("请核对设备码")+' <strong>'+e(login.code)+'</strong></p>':''}<a class="primary" href="${e(login.url)}" target="_blank" rel="noopener noreferrer" data-external>${t("前往账号授权页")}</a>`,
          button('close','取消')+button('confirmAction','已授权，继续','check','primary'))
        return
      }
    }
    if(localMagi){confirmStoryboardVideos(project,prepare);return}
    await task('正在获取样片报价…',async()=>{
      for(const shot of prepare){
        try{await prepareSample(p,shot,baseReference,saveSamples)}
        catch(err){shot.error=err.message}
      }
    })
    const quoted=prepare.filter(s=>['quoted','unstarted'].includes(s.sample?.state)&&!s.error&&Number.isSafeInteger(s.sample.credits))
    if(!quoted.length){await refreshSamples(prepare);return}
    const quotes=quoted.map(shot=>({shot,sample:shot.sample}))
    const launch=async()=>{
      if(p!==project||p.stage!==4)return
      await task('正在提交样片…',async()=>{
        for(const {shot,sample} of quotes){
          const id=sample.id
          submittingSamples.add(id)
          try{await submitSample(project,shot,sample,async()=>{await saveSamples();render()})}
          catch(err){shot.error=err.message;break}
          finally{submittingSamples.delete(id);scheduleSampleChecks()}
        }
      },{inPreview:true})
      await refreshSamples(quoted)
    }
    const body='<p>'+t("480p 样片 · 使用当前个人账号")+'</p><ul>'+quoted.map(s=>'<li>'+e(s.title)+' · '+t('{0} 秒 · 服务报价最多 {1}',s.sourceDuration,s.sample.credits)+'</li>').join('')+'</ul><strong>'+t('生成服务报价合计最多 {0}，从你自己的服务账号扣除',quoted.reduce((sum,s)=>sum+s.sample.credits,0))+'</strong>'
    pending=launch
    const originalNotice=quoted.some(s=>s.job&&s.job.status!=='failed')?'<p class="subtle">'+t("原视频仍在排队。确认后将另行提交视频，两笔任务分别计费。")+'</p>':''
    dialog('确认生成样片',body+originalNotice,button('close','取消')+button('confirmAction',t('确认生成 {0} 条样片',quoted.length),'play','primary'))
  }
  function updateSavedAssets(project){
    const legacy=project.lookInventoryVersion!==signedInventoryVersion
    const originals=project.assets
    const removed=legacy&&removeSavedBodyInserts(project)
    if(removed)archiveRemovedAssets(project,originals.filter(a=>!project.assets.includes(a)))
    const needsReview=!project.featuredItemsReviewed&&project.inventoryReviewed&&needsFeaturedItemReview(project)
    if(needsReview){
      project.inventoryReviewed=false
      project.confirmed=false
    }
    const assets=project.assets
    const jobsChanged=migrateImageJobs(assets)
    // Leave a take in progress alone; its prompt is repaired the next time the project opens.
    const relabelled=(project.shots||[]).filter(shot=>!storyboardPending(shot)&&!awaitingVideoResult(shot)&&
      !['preparing','quoted'].includes(shot.sample?.state)&&restoreSilencedLabels(shot))
    for(const shot of relabelled)if(shot.video||shot.sample||shot.mediaKey)shot.promptChanged=true
    const unversioned=assets.filter(a=>a.type==='character'&&!a.wearableBindingAt)
    const wearers=[...syncUploadedWearers(project),...syncReplacedGarments(assets)]
    const unboundJobs=assets.filter(a=>a.type==='character'&&a.wearableBindingAt&&a.job&&!a.discardPendingImage&&
      (a.job.lookSignature||'')!==lookSignature(a,assets))
    for(const role of unboundJobs){
      role.discardPendingImage=true
      if(role.url)role.lookRefreshRequired=true
      delete role.lookMatch
    }
    const needsWearerAudit=project.inventoryReviewed&&needsWearerReview(project)
    if(needsWearerAudit){project.inventoryReviewed=false;project.confirmed=false}
    if(wearers.length){
      const shots=new Set(wearers.flatMap(role=>role.shotIds))
      for(const shot of project.shots.filter(s=>shots.has(s.id))){
        delete shot.review
        if(shot.video||shot.sample||shot.mediaKey||shot.job)shot.promptChanged=true
      }
    }
    return legacy&&normalizeSceneSettings(assets)||wearers.length>0||jobsChanged||relabelled.length>0||removed||needsReview||needsWearerAudit||
      unversioned.some(a=>a.wearableBindingAt)||unboundJobs.length>0
  }
  async function flushDraft(){if(!saved||saveTimer)await persist();else await writeQueue}
  async function resumeSavedReview(){
    if((p.stage>=3||p.promptReviewRun?.to>=3)&&!needsWearerReview(p)&&!checkOutfitApproval())return
    const run=p.promptReviewRun
    // Opening a draft can move it back when an asset or the music file is
    // missing. Let that stage complete its own prerequisites before advancing.
    if(run&&(run.from!==p.stage||run.to===4&&p.stage===3&&!filmSoundtrack(p,media).musicReady)){
      delete p.promptReviewRun
      await persist()
    }
    if(p.promptReviewRun?.offline&&!navigator.onLine){error=t('网络已断开，重新连接后将继续复核。');render();return}
    // 上次停在某一镜（复核没通过 / 出错）：再进来时从那一镜接着自动复核，已通过的镜头不重做，
    // 不再只摆出旧的报错等用户自己想办法（2026-12-14 实测卡住）
    const paused=p.promptReviewRun?.paused?p.promptReviewRun:null
    if(paused){
      if(!keys.writer||paused.from!==p.stage){error=paused.message||'';render();return}
      await reviewForStage(paused.to)
      return
    }
    const target=reviewDestination(p)
    if(target!==undefined&&keys.writer)await reviewForStage(target)
    else if(!p.promptReviewRun)void writeNarration()
  }
  /** 新建 / 重命名项目的起名框：必填，最多 40 字；回车等于点确定 */
  let renameTarget=null   // 「我的项目」卡片上改名的项目（不是当前项目时）
  let newWork=null   // 正在新建的项目从哪个功能（和技能）开始
  /**
   * 每个功能都落在项目里：从「开始创作」点开一个功能（或从技能广场「使用」一个技能），先弹「新建项目」，
   * 项目名默认是功能 / 技能名；这次的内容、导出的成片都存进这个项目，之后在「我的项目」里点「继续」接着做。
   * 同一功能做过的项目列在下面，点一下直接接着做。
   */
  async function newWorkDialog(tool,skill=null){
    if(!WORK_TOOLS[tool])tool='story'
    newWork={tool,skill}
    let mine=[]
    try{mine=(await listProjects()).filter(x=>workTool(x)===tool).sort((a,b)=>b.updated-a.updated).slice(0,5)}catch{/* 列不出来就只能新建 */}
    const what=t(WORK_TOOLS[tool])
    const intro=skill?t('从技能开始一次新的创作：先建一个项目，这次的画布和生成的作品都归到这个项目里，不会和别的创作混在一起。')
      :t('先建一个项目：这次「{0}」的内容和导出的成片都存进这个项目，以后在「我的项目」里点「继续」就能接着做。',what)
    const again=mine.length?`<div class="field nw-recent"><span class="tiny">${e(t('或者接着做之前的「{0}」：',what))}</span>${mine.map(x=>
      `<button type="button" class="soft nw-item" data-action="continueWork" data-value="${e(x.id)}">${icon('folder',14)}<b dir="auto">${e(projectName(x,t('未命名创意')))}</b><span class="tiny">${e(new Date(x.updated).toLocaleString(currentLanguage(),{dateStyle:'short',timeStyle:'short'}))}</span></button>`).join('')}</div>`:''
    dialog('新建项目',
      `<p class="muted-text">${e(intro)}</p>`+
      `<label class="field project-name-field"><span>${e(t('项目名称'))}</span><input class="input" id="workProjectName" maxlength="40" value="${e(skill?t(skill.name):what)}" autocomplete="off"></label>`+again,
      button('close','取消')+button('createWorkProject',tool==='canvas'?'创建并打开画布':'创建并开始','check','primary'))
    const input=byId('workProjectName')
    input?.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&!ev.isComposing){ev.preventDefault();modal.querySelector('[data-action="createWorkProject"]')?.click()}})
    input?.focus();input?.select()
  }
  /** 打开项目里某个功能的页面，内容是这个项目存的（新项目就是空白的） */
  async function openWork(tool,project,skill=null){
    if(tool==='canvas'){await flushDraft();await canvasPage.show(skill,{project:{id:project.id,name:projectName(project,t('未命名创意'))}});return}
    if(tool==='story'){if(!pages.show('studio'))return;await useProject(project);return}
    // 当前项目换成它：剪辑、导出的成片、生成的作品都按这个项目存
    if(p.id!==project.id)await useProject(project)
    if(tool==='marketing'){await marketingPage.show({fresh:true});return}
    if(tool==='edit'||tool==='batch'){batchPage.show({fresh:true,blank:tool==='edit'});return}
    await toolPages.openWork(tool)
  }
  function projectNameDialog(creating,target=null){
    renameTarget=target&&target.id!==p.id?target:null
    const who=renameTarget||p
    const value=creating?'':String(who.name||projectName(who,'')||'')
    dialog(creating?'新建项目':'修改项目名称',
      `<label class="field project-name-field"><span>${e(t('项目名称'))}</span><input class="input" id="projectNameInput" maxlength="40" value="${e(value)}" placeholder="${e(t('例如：某品牌 618 新品 15 秒抖音广告'))}" autocomplete="off"></label><p class="tiny">${e(t('显示在「我的项目」和创作页顶部，之后可以随时改。'))}</p>`,
      button('close','取消')+button(creating?'createNamedProject':'saveProjectName',creating?'创建项目':'保存','check','primary'))
    const input=byId('projectNameInput')
    input?.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&!ev.isComposing){ev.preventDefault();modal.querySelector('[data-action="createNamedProject"],[data-action="saveProjectName"]')?.click()}})
    input?.focus();input?.select()
  }
  async function useProject(project){
    localShotJobs?.stop()
    reviewController?.abort();narrationController?.abort()
    await flushDraft()
    p=project;p.reachedStage=reachedStage(p);updateSavedAssets(p);filter='all';error='';narrationIssue=''
    p.stage=Math.min(p.stage,maxStage(p));await loadMedia();close();await persist();render()
    resumeLocalShotJob();window.scrollTo(0,0);await resumeSavedReview()
  }
  function leaveDeletedProject(id){
    if(p.id!==id||leavingDeletedProject)return
    leavingDeletedProject=true
    clearTimeout(saveTimer)
    narrationController?.abort()
    try{
      if(localStorage.getItem('frame-studio-active')===id)localStorage.removeItem('frame-studio-active')
      sessionStorage.setItem('frame-studio-show-projects','1')
    }catch{}
    // Discard callbacks and media players still bound to the deleted project.
    location.reload()
  }
  window.addEventListener('storage',async event=>{
    if(event.key!=='frame-studio-deleted'||!event.newValue)return
    if(p.id===event.newValue){leaveDeletedProject(p.id);return}
    if(deletingProject)return
    if(deleteTarget?.id===event.newValue||projectsPage.open){
      if(deleteTarget?.id===event.newValue)close()
      deleteTarget=null
      try{if(projectsPage.open)projectsPage.refresh(await listProjects(),p.id)}catch(err){projectsPage.fail(err.message)}
    }
  })
  async function removeConfirmedProject(id){
    if(deleteTarget?.id!==id||deletingProject)return
    deletingProject=true
    const target=deleteTarget
    deleteProjectDialog(target,true)
    try{
      const canvasLinked=target.shots.some(shot=>shot.sample?.provider==='libtv'&&shot.sample.projectUrl||shot.video?.mode==='magi-2')||
        target.assets.some(asset=>asset.lastImageRequest?.id&&asset.lastImageRequest.id===asset.imageRevision||
          asset.job?.channel==='libtv'&&['submitted','done'].includes(asset.job.status))||
        Object.values(target.soundJobs||{}).some(job=>job.state==='quoted'||job.submittedAt||job.mediaKey)
      if(localMagi||canvasLinked){
        const result=await accountRequest('libtvDeleteProject',{projectId:id,confirmed:true,canvasLinked})
        if(result?.deleted!==true)throw new Error('尚未确认 LIBtv 画布已删除，项目已保留，请重试。')
      }
      await deleteProject(id)
    }catch(err){
      deleteProjectDialog(target)
      modalError(err.message)
      return
    }finally{deletingProject=false}
    deleteTarget=null
    try{
      if(localStorage.getItem('frame-studio-active')===id)localStorage.removeItem('frame-studio-active')
      localStorage.setItem('frame-studio-deleted',id)
    }catch{}
    if(p.id===id){leaveDeletedProject(id);return}
    close()
    await showProjects()
    toast('项目已删除。')
  }
  async function dispatch(action,id,failureToken){
    if(busy||deletingProject||leavingDeletedProject)return
    if(action==='close'){deleteTarget=null;pending=null;edit?.photoController?.abort();edit=null;close();return}
    if(action==='reviewPrompts'){await reviewForStage(p.promptReviewRun?.to??(p.stage>=3?p.stage:3));return}
    if(action==='regenerateFromCard'){await batchVideos(id,'regenerate');return}
    if(['editVideoPrompt','resetVideoPrompt','saveVideoPrompt','regenerateVideo'].includes(action)){
      const shot=p.shots.find(s=>s.id===id)
      if(!shot)return
      if(!reviewedShot(p,shot)){
        await reviewForStage(p.stage)
        if(!reviewedShot(p,shot))return
      }
      if(action==='editVideoPrompt'){videoPromptEditor(p,shot);return}
      const input=byId('videoPromptText')
      if(!input||input.readOnly)return
      if(action==='resetVideoPrompt'){input.value=defaultVideoPrompt(p,shot);input.scrollTop=0;return}
      if(input.value===input.defaultValue)input.value=videoPrompt(p,shot)
      const regenerate=action==='regenerateVideo'
      if(regenerate&&(!canRegenerateVideo(shot)||startingVideos))return
      const owner=p,proposed={...shot},candidate={...p,shots:p.shots.map(s=>s===shot?proposed:s)}
      saveVideoPrompt(candidate,proposed,input.value)
      if(proposed.review!==shot.review){
        if(!keys.writer){modalError('请先在「API 配置」中填写文本服务密钥，以便复核修改。');return}
        const controls=[...modal.querySelectorAll('.modalfoot button:enabled')].filter(btn=>btn.dataset.action!=='close')
        const active=modal.querySelector('[data-action="'+action+'"]'),label=active.innerHTML
        const current=()=>p===owner&&modal.open&&input===byId('videoPromptText')
        input.readOnly=true;controls.forEach(btn=>btn.disabled=true);active.textContent=t('正在复核…')
        try{
          const {reviews,editPlan}=await promptReviewRequest(candidate,id,message=>{if(current())active.textContent=statusText(message)})
          if(!current())return
          applyReviews(candidate,reviews,id,editPlan)
          shot.review=proposed.review;shot.edit=proposed.edit;shot.promptChanged=true
          if(proposed.promptDraft)shot.promptDraft=proposed.promptDraft;else delete shot.promptDraft
          if(!proposed.sample&&['quoted','preparing'].includes(shot.sample?.state))delete shot.sample
          await saveSamples()
          if(!current())return
          render()
        }finally{controls.forEach(btn=>btn.disabled=false);input.readOnly=false;active.innerHTML=label}
        if(!regenerate)toast('提示词已复核并保存。')
      }
      close()
      if(regenerate)await batchVideos(id,'regenerate')
      return
    }
    if(action==='confirmAction'){const fn=pending;pending=null;close();if(fn)await fn();return}
    if(action==='home'){if(!pages.is('studio')){pages.show('studio');return}close();setStage(0);return}
    if(action==='projects'){deleteTarget=null;close();await flushDraft();await showProjects();return}
    if(action==='defaultProject'){deleteTarget=null;close();await flushDraft();projectsPage.show(await listProjects(),p.id,'','works');return}
    if(action==='deleteProject'){
      const project=await getProject(id)
      if(project){deleteTarget=project;deleteProjectDialog(project)}else await showProjects()
      return
    }
    if(action==='confirmDeleteProject'){await removeConfirmedProject(id);return}
    // 打开 / 继续一个项目：回到建它的那个功能页面（营销成片、视频剪辑…），AI 文字成片的项目进创作工作台
    if(action==='openProject'){
      const project=await getProject(id)
      if(!project)return
      const tool=workTool(project)
      if(tool==='story'){if(!pages.show('studio'))return;close();await useProject(project);return}
      close();await flushDraft();await openWork(tool,project)
      return
    }
    // 新建项目先起名（2026-12-14 用户要求）：名字用在「我的项目」卡片、项目名称栏和存放目录
    if(action==='newProject'){if(!pages.show('studio'))return;projectNameDialog(true);return}
    // 创作页项目名称栏（不带 id）或「我的项目」卡片（带项目 id）上的改名
    if(action==='renameProject'){
      const target=id&&id!==p.id?await getProject(id):null
      if(id&&id!==p.id&&!target){await showProjects();return}
      projectNameDialog(false,target);return
    }
    if(action==='createWorkProject'){
      const name=String(byId('workProjectName')?.value||'').replace(/\s+/g,' ').trim()
      if(!name){modalError('请填写项目名称。');byId('workProjectName')?.focus();return}
      const {tool,skill}=newWork||{tool:'story',skill:null}
      const project=fresh();project.name=name
      if(tool!=='story')project.tool=tool
      if(tool==='canvas')project.canvas=true
      try{await saveProject(project)}catch(err){modalError(err.message||'没能创建项目。');return}
      newWork=null;close()
      await openWork(tool,project,skill)
      return
    }
    // 新建项目框里「接着做之前的」
    if(action==='continueWork'){
      const project=await getProject(id)
      newWork=null;close()
      if(project)await openWork(workTool(project),project)
      return
    }
    // 画布项目卡片上的「在创作工作台打开」：不管是哪个功能建的，都进创作工作台
    if(action==='openProjectStudio'){if(!pages.show('studio'))return;close();const project=await getProject(id);if(project)await useProject(project);return}
    if(action==='createNamedProject'||action==='saveProjectName'){
      const name=String(byId('projectNameInput')?.value||'').replace(/\s+/g,' ').trim()
      if(!name){modalError('请填写项目名称。');byId('projectNameInput')?.focus();return}
      if(action==='createNamedProject'){const project=fresh();project.name=name;close();await useProject(project);return}
      if(renameTarget){
        const project=renameTarget;renameTarget=null
        project.name=name;project.updated=Date.now()
        try{await saveProject(project)}catch(err){modalError(err.message||'没能保存项目名称。');return}
      }else{p.name=name;await persist();render()}
      close()
      try{if(projectsPage.open)projectsPage.refresh(await listProjects(),p.id)}catch(err){projectsPage.fail(err.message)}
      return
    }
    if(action==='start'){close();await flushDraft();await toolPages.show('start');return}
    if(action==='skills'){close();await flushDraft();await toolPages.show('skills');return}
    if(action==='settings'){pending=null;close();await flushDraft();await toolPages.show('models');return}
    if(action==='openDeepseek'){pending=null;close();await flushDraft();toolPages.openDeepseek();return}
    if(action==='settingsDialog'){pending=null;settings(keys);if(keys.hostWriter)void refreshHostModel();await updateAccount('libtvAuth');return}
    // 登录：本机服务起 libtv login web 并直接用系统浏览器打开授权页（qiye-app 内置浏览器跳不回本机回调）
    if(action==='loginAccount'){await updateAccount('libtvOpenLogin');return}
    if(action==='checkAccount'){await updateAccount('libtvAuth');return}
    if(action==='openLibtvSite'){openLibtvWeb(libtvWebUrl());return}
    if(action==='logoutAccount'||action==='logoutCancel'){const p=byId('accountPanel');keys.account={state:action==='logoutAccount'?'confirmLogout':'connected'};if(p)p.innerHTML=accountPanel(keys.account);return}
    if(action==='logoutConfirm'){await updateAccount('libtvLogout');return}
    if(action==='saveKeys'){
      const next=keys.hostWriter?{}:{writer:value('deepseekKey')}
      if(byId('accountPanel')?.dataset.resume==='film'&&keys.account.state!=='connected'){modalError('请先登录 LibTV 个人账号。');return}
      if(!keys.hostWriter)next.rememberWriter=byId('rememberWriter').checked
      if(!keys.hostWriter&&(next.rememberWriter!==keys.rememberWriter||(next.rememberWriter&&next.writer!==keys.writer))){
        const buttons=modal.querySelectorAll('button')
        buttons.forEach(b=>b.disabled=true)
        try{await saveWriterPreference(next.writer,next.rememberWriter);keys.writerStorageError=''}
        catch{modalError(next.rememberWriter?'无法在此浏览器记住密钥。可取消勾选后仅在本页使用。':'无法清除已记住的密钥，请检查浏览器存储权限后重试。');return}
        finally{buttons.forEach(b=>b.disabled=false)}
      }
      Object.assign(keys,next)
      const fn=pending;pending=null;close();render();toast('API 配置已更新。');if(fn)await fn();else if(reviewDestination(p)!==undefined||p.stage===3)await resumeSavedReview();return
    }
    if(action==='stage'){
      const target=Number(id)
      if(target===p.stage)return
      if(target>=3&&p.stage>=2&&needsWearerReview(p)){await reviewForStage(target);return}
      if(target>=3&&!checkOutfitApproval())return
      if(target<p.stage){setStage(target);return}
      const available=maxStage(p)
      if(target>available){
        if(target===p.stage+1&&target<=reachedStage(p)){
          if(p.stage===0&&signature(p)!==p.storySignature){await makeStories();return}
          await dispatch(['shots','assets','confirmAssets','confirmSounds'][p.stage]);return
        }
        toast(['请先确认故事并生成分镜。','请先确认分镜并准备资产。','请先完成图片并确认资产。'][Math.min(2,available)]);return
      }
      if(target>=3)await reviewForStage(target);else setStage(target);return
    }
    if(action==='brandEdit'){await openBrandPanel({toast});briefBrandHint();return}
    if(action==='brandInsert'){
      const room=2000-p.brief.length-1,text=brandInsertText(Math.min(600,room))
      if(!text){toast(room<20?'创意描述已经快满 2000 字了。':'品牌资料里还没有介绍。');return}
      p.brief=(p.brief.trimEnd()+'\n'+text).slice(0,2000);changed();render();byId('brief')?.focus();return
    }
    if(action==='seed'){const s=seeds.find(s=>s.id===id);p.brief=t(s.brief);delete p.briefPremiumTags;changed();render();byId('brief').focus();return}
    if(action==='appendBriefTag'){
      const field=byId('brief'),end=field.value.length
      let separator=''
      if(end&&!/\s$/u.test(field.value)){
        if(currentLanguage()!=='zh-CN')separator=' '
        else if(!/[，。！？、；：,.!?;:]$/u.test(field.value))separator='，'
      }
      const addition=separator+id
      if(end+addition.length>field.maxLength){toast('剩余字数不足，无法添加整个标签。');return}
      field.setRangeText(addition,end,end,'end')
      p.briefPremiumTags=[...new Set([...(p.briefPremiumTags||[]),id])]
      field.focus({preventScroll:true})
      field.dispatchEvent(new Event('input',{bubbles:true}))
      await persist()
      return
    }
    if(action==='ratio'){p.ratio=id;changed();render();return}
    if(action==='duration'){selectDuration(id);return}
    if(action==='stories'){await makeStories();return}
    // 草稿卡上的「审核后选用这个」：记下想要的方案，审核完成后直接选中它
    if(action==='draftPick'){await makeStories(false,id);return}
    if(action==='chooseBriefPhoto'||action==='replaceBriefPhoto'){
      const input=byId('briefPhotoInput')
      input.multiple=action==='chooseBriefPhoto';input.dataset.replace=input.multiple?'':id
      input.value='';input.click();return
    }
    if(action==='recognizeBriefPhoto'){await recognizeBriefPhoto(id);return}
    if(action==='editBriefPhoto'){
      const photo=briefPhotos(p).find(item=>item.id===id)
      if(photo)briefPhotoEditor(photo)
      return
    }
    if(action==='saveBriefPhoto'){
      const photo=editableBriefPhotos(p).find(item=>item.id===id)
      if(!photo)return
      for(const [field,text] of Object.entries({name:value('briefPhotoName'),description:value('briefPhotoDescription')})){
        if((photo[field]??'')===text)continue
        photo[field]=text
        photo[field+'Edited']=Boolean(text)
      }
      close();render()
      root.querySelector('[data-action="editBriefPhoto"][data-value="'+CSS.escape(id)+'"]')?.focus({preventScroll:true})
      await persist()
      return
    }
    if(action==='removeBriefPhoto'){
      renumberBriefPhotos(p,id)
      error='';await persist();render();return
    }
    if(action==='editStory'){
      const index=p.stories.findIndex(s=>s.id===id)
      if(index>=0){
        const story=p.stories[index]
        storyEditor({...story,script:numberStoryScript(story.script,p.brief)},index+1,p.duration)
      }
      return
    }
    if(action==='saveStory'){
      const story=p.stories.find(s=>s.id===id)
      if(!story)return
      const fields={title:value('storyTitle'),angle:value('storyAngle'),summary:value('storySummary'),script:numberStoryScript(value('storyScript'),p.brief)}
      if(!fields.title||!fields.script){
        modalError(!fields.title?'请填写方案标题。':'请填写脚本正文。')
        byId(!fields.title?'storyTitle':'storyScript').focus()
        return
      }
      close()
      await commitStoryEdit(story,fields)
      return
    }
    if(action==='storypick'){p.selected=id;changed();render();resumeLocalShotJob();return}
    if(action==='editShot'){
      const index=p.shots.findIndex(shot=>shot.id===id)
      if(index>=0)shotEditor(p.shots[index],index+1)
      return
    }
    if(action==='editCaption'){
      const index=p.shots.findIndex(shot=>shot.id===id)
      if(index>=0)captionEditor(p.shots[index],index+1,captionDraft(p,p.shots[index]))
      return
    }
    if(action==='useLegacyCaption'){
      const box=byId('shot-caption')
      if(box){box.value=id;box.focus()}
      return
    }
    if(action==='saveCaption'){
      const shot=p.shots.find(item=>item.id===id),box=byId('shot-caption')
      if(!shot||!box)return
      const result=captionVoiceover(p,shot,box.value)
      if(result.error){modalError(Array.isArray(result.error)?t(...result.error):result.error);box.focus();return}
      const filmed=Boolean(shot.sample||shot.job||shot.video||shot.mediaKey)
      if(applyShotCaption(p,shot,result.voiceover)){
        await persist()
        toast(storageError||(filmed?'字幕已更新。这一镜需要重新生成视频，声音才会念新的字幕。':'字幕已更新，分镜旁白、配音和成片字幕会保持一致。'))
      }
      close();render();return
    }
    if(action==='saveShot'){
      const shot=p.shots.find(item=>item.id===id)
      if(!shot)return
      const labels={title:'镜头标题',...shotFields,...directionFields}
      const values={}
      const multi=shot.cuts?.length>1
      for(const [key,label] of Object.entries(labels)){
        if(multi&&['visual','framing','camera'].includes(key)){values[key]=shot[key];continue}
        const field=byId('shot-'+key)
        values[key]=key==='duration'?field.valueAsNumber:field.value.trim()
        // 自有视频模型（Seedance）每镜最长 15 秒，LibTV MAGI-2 最长 30 秒
        const maxSeconds=localMagi&&ownMedia()?ownMaxSeconds:30
        const invalidDuration=key==='duration'&&(!Number.isInteger(values[key])||values[key]<4||values[key]>maxSeconds)
        if(invalidDuration||!values[key]){
          const details=field.closest('details')
          if(details)details.open=true
          modalError(invalidDuration?(maxSeconds===30?'镜头时长须为 4–30 秒的整数。':t('自有视频模型每镜 4–{0} 秒，请填整数；更长的镜头请拆成两镜。',maxSeconds)):t('请填写「{0}」。',t(label)))
          field.focus();return
        }
      }
      const fields=Object.fromEntries(['title',...Object.keys(shotFields)].map(key=>[key,values[key]]))
      const direction=Object.fromEntries(Object.keys(directionFields).map(key=>[key,values[key]]))
      try{
        await commitShotEdit(shot,fields,direction,(i,key)=>key==='duration'?byId('shot-cut-'+i+'-duration').valueAsNumber:value('shot-cut-'+i+'-'+key))
      }catch(issue){modalError(issue.message);return}
      close();render();return
    }
    if(action==='shots'){await makeShots();return}
    if(action==='retryShots'){await localShotJobs?.retry(failureToken);return}
    if(action==='repairShot'){await localShotJobs?.repair(id,failureToken);return}
    if(action==='refineDirections'){await refineDirections();return}
    if(action==='assets'){await makeAssets();return}
    if(action==='previewArchivedAsset'){
      const asset=p.inventoryArchive?.find(entry=>entry.key===id)?.asset
      if(asset?.url){
        const img=new Image()
        img.alt=asset.name;img.src=asset.url
        showImagePreview(img)
      }
      return
    }
    if(action==='restoreArchivedAsset'){
      const asset=restoreInventoryAsset(p,id)
      if(asset){
        syncUploadedWearers(p)
        invalidateAssetReview(asset.shotIds);filter='all'
        await persist();render()
        if(!storageError&&awaitingImage(asset))void refreshSavedImages()
      }
      return
    }
    if(action==='filter'){filter=id;render();return}
    if(['compareLook','approveLook','rejectLook','reviseLook'].includes(action)){
      if(action==='approveLook'){
        const review=lookReview,project=p,latest=await getProject(project.id)
        if(p!==project||!review||lookReview!==review)return
        const stored=latest?.assets.find(a=>a.id===id)
        if(latest)acceptStoredImages(latest)
        if(!stored||latest.assetSetId!==project.assetSetId||lookStatus(stored,latest.assets)!=='待核对穿搭'||
          videoPhotoRevision(stored)!==review.sourceRevision||lookSignature(stored,latest.assets)!==review.signature){
          close();toast('角色图或穿戴参考已更新，请打开最新角色图重新核对。');return
        }
      }
      if(syncUploadedWearers(p).length){await persist();render()}
      const a=p.assets.find(asset=>asset.id===id)
      if(action==='compareLook'){
        if(a&&!imageInProgress(a)&&!waitingSource(a,p.assets)&&lookStatus(a,p.assets)==='待核对穿搭')openLookReview(a)
        return
      }
      if(!a||a!==lookReview?.asset||!modal.open||!byId('lookFeedback')||lookReview.controller)return
      if(!currentLookReview(lookReview)){close();toast('角色图或穿戴参考已更新，请打开最新角色图重新核对。');return}
      if(action==='reviseLook'){
        lookReview.feedback=value('lookFeedback')
        await reviseReviewedLook(lookReview)
        return
      }
      if(action==='approveLook')a.lookMatch.approved=true
      else{
        delete a.lookMatch
        invalidateAssetReview(a.shotIds)
      }
      close();await persist();render();return
    }
    if(['wardrobe','runWardrobe','applyWardrobe','resetWardrobe'].includes(action)){
      const asset=p.assets.find(a=>a.id===id&&a.type==='character')
      if(!asset||imageInProgress(asset))return
      if(action!=='resetWardrobe'&&(waitingSource(asset,p.assets)||!asset.url&&lookSources(asset,p.assets).length)){
        const reason=lookWaitMessage(asset,p.assets)||'请先生成这个穿搭的角色图'
        if(modal.open)modalError(reason);else toast(reason)
        return
      }
      const draft=asset.wardrobeDraft
      if(action==='wardrobe'){openWardrobe(asset);return}
      if(action==='runWardrobe'){await runWardrobe(asset);return}
      if(action==='resetWardrobe'){
        const reset=()=>{delete asset.wardrobeDraft;changed();render();openWardrobe(asset)}
        if(draft?.requestId&&!draft.result){confirmAction('放弃本次换装','之前提交的换装任务可能仍在生成。放弃后，再次生成会作为新任务计费。',reset);return}
        reset();return
      }
      if(!draft?.result)return
      const prop=applyFinishedImage(asset,draft.result,p.assets,{wardrobe:draft,lookSignature:lookSignature(asset,p.assets)})
      stampWearerBinding(asset)
      invalidateVideoAppearance(p,prop?[asset.id,prop.id]:[asset.id])
      p.confirmed=false;error='';close();await persist();announceImage(p,asset);render();toast(storageError||'换装已应用到角色和关联分镜。');return
    }
    if(action==='oneImage'||action==='images'){await batchImages(id);return}
    if(['addAsset','editAsset','replace'].includes(action)){
      if(action==='replace'&&(!p.inventoryReviewed||!p.lookInventoryVersion)&&p.assets.some(a=>a.id===id&&a.type==='prop')&&p.assets.some(a=>a.type==='character')){
        if(!await ensureAssetInventory(()=>dispatch(action,id),id))return
      }
      const adding=action==='addAsset',a=adding?null:p.assets.find(a=>a.id===id), upload=action!=='editAsset'
      if(!adding&&!a)return
      const features=assetFeatureField(p,a)
      edit={a,adding,upload,features}
      assetEditor(p,a&&{...a,details:features.details},upload,adding,filter==='all'?'character':filter);return
    }
    if(action==='refineSceneStyle'){await refineSceneStyle();return}
    if(action==='saveAsset'){await saveAsset();return}
    if(action==='retryAssetPhoto'){await analyzeAssetPhoto(true);return}
    if(action==='confirmAssets'){
      if(p.promptReviewRun?.from===2){await reviewForStage(p.promptReviewRun.to);return}
      if(!await ensureAssetInventory(()=>dispatch('confirmAssets')))return
      if(!checkOutfitApproval())return
      if(p.assets.some(a=>!a.url)){toast('请先生成或上传全部资产图片。');return}
      const rebuild=reachedStage(p)>=3
      if(rebuild&&Object.keys(p.soundEdits||{}).length){
        confirmAction('重新生成配音方案','将根据当前资产和分镜重新填写配乐风格、人物音色与第一句台词，替换手动编辑的内容。',()=>reviewForStage(3,true));return
      }
      await reviewForStage(3,rebuild);return
    }
    if(action==='confirmSounds'){await reviewForStage(4,reachedStage(p)>=4);return}
    if(action==='disableNarration'||action==='enableNarration'){
      const card=root.querySelector('[data-track="narration"]')
      if(!card||!soundTracks(p,{includeDisabledNarration:true}).some(s=>s.kind==='narration'))return
      narrationIssue=''
      setNarrationEnabled(p,action==='enableNarration')
      if(p.narrationDisabled)narrationController?.abort()
      const tracks=soundTracks(p,{includeDisabledNarration:true})
      const spec=tracks.find(s=>s.kind==='narration')
      card.outerHTML=soundCard(p,media,spec)
      root.querySelector('[data-voice-count]').textContent=voiceCountLabel(p,tracks)
      root.querySelector(p.narrationDisabled?'[data-action=enableNarration]':'[data-action=disableNarration]')?.focus({preventScroll:true})
      void persist()
      if(action==='enableNarration')await writeNarration()
      return
    }
    if(action==='writeNarration'){await writeNarration(true);return}
    // 推荐读法：-1 = 为本片推荐（按创意现算），其余是 narration-presets.mjs 里的常用读法
    if(action==='useNarrationStyle'||action==='pickNarrationStyle'){
      const card=root.querySelector('[data-track="narration"]')
      const field=card?.querySelector('[data-sound-field=style]')
      if(!field||field.readOnly||narrationController)return
      const line=card.querySelector('[data-sound-field=line]').value
      const idx=action==='pickNarrationStyle'?Number(id):-1
      const preset=idx>=0?narrationStylePresets[idx]:null
      if(idx>=0&&!preset)return
      field.value=preset?preset.style:narrationAuditionStyle(p,line)
      field.dispatchEvent(new Event('input',{bubbles:true}))
      const spec=soundTracks(p).find(s=>s.kind==='narration')
      card.outerHTML=soundCard(p,media,spec)
      root.querySelector('[data-track="narration"] [data-sound-field=style]')?.focus({preventScroll:true})
      await persist()
      return
    }
    if(action==='generateVoiceTakes'){
      const spec=soundTracks(p).find(s=>s.kind==='narration')
      if(spec&&localMagi)await generateVoiceTakes(spec)
      return
    }
    if(action==='useVoiceTake'){await useVoiceTake(Number(id));return}
    if(action==='checkVoiceTakes'){
      await Promise.all(voiceTakes(p).filter(take=>awaitingSound(take.job)).map(take=>checkSound(p,take.spec,take.job,true)))
      return
    }
    if(action==='generateSound'||action==='checkSound'){
      const spec=soundTracks(p).find(s=>s.key===id)
      if(!spec||!localMagi)return
      const job=currentSound(p,spec)
      if(awaitingSound(job)||action==='checkSound'){
        if(awaitingSound(job))await checkSound(p,spec,job,true)
        return
      }
      await generateSound(spec);return
    }
    if(action==='checkSample'){await refreshSamples(p.shots.filter(s=>s.id===id),true);return}
    if(action==='checkOriginalVideo'){await checkOriginalVideo(p.shots.find(s=>s.id===id),true);return}
    if(action==='videos'||action==='oneVideo'||action==='quoteSeparateVideo'){await batchVideos(id,action==='quoteSeparateVideo'?'separate':'batch');return}
    if(action==='regenerateVideos'&&p.stage===4&&p.shots.length&&p.shots.every(s=>!needsVideo(s)&&canRegenerateVideo(s)&&reviewedShot(p,s))){
      await batchVideos('','regenerate');return
    }
    if(action==='batchCut'){await flushDraft();batchPage.show();return}
    if(action==='export'){
      if(!requireFilmMusic())return
      await task('正在合成广告片，请保持此页面在前台…',()=>exportFilm(p,media,msg=>{busy=msg;render()}))
      return
    }
  }
  document.addEventListener('click',event=>{
    const target=event.target.closest('[data-action]')
    if(target?.dataset.action==='imageview'){showImagePreview(target.querySelector('img'));return}
    if(target&&!target.disabled)dispatch(target.dataset.action,target.dataset.value||'',target.dataset.failureToken).catch(err=>{
      if(modal.open)modalError(err.message);else{error=err.message;render()}
    })
  })
  document.addEventListener('input',event=>{
    if(edit?.upload&&Object.hasOwn(photoFields,event.target.id))edit.editedFields?.add(event.target.id)
    const {soundKey,soundField}=event.target.dataset
    if(soundKey&&['style','line'].includes(soundField)){
      if(!soundTracks(p).some(s=>s.key===soundKey))return
      p.soundEdits??={}
      if(soundKey==='narration'){
        const card=event.target.closest('[data-track]')
        const source=JSON.stringify(narrationInput(p))
        const line=card.querySelector('[data-sound-field=line]').value
        const style=card.querySelector('[data-sound-field=style]').value
        p.soundEdits.narration={...narrationEdits(p,source),source,line,style,compactStyle:true,userEdited:true,referenceOnly:true}
        if(narrationController||narrationIssue){
          narrationController?.abort()
          narrationController=null
          narrationIssue=''
          card.querySelector('[data-narration-issue]')?.remove()
          const rewrite=card.querySelector('[data-action=writeNarration]')
          rewrite.disabled=false
          rewrite.lastChild.textContent=t('重新生成')
        }
      }
      p.soundEdits[soundKey]??={};p.soundEdits[soundKey][soundField]=event.target.value
      changed()
      const card=event.target.closest('[data-track]'),spec=soundTracks(p).find(s=>s.key===soundKey)
      const suggestStyle=card?.querySelector('[data-action=useNarrationStyle]')
      if(suggestStyle)suggestStyle.disabled=spec.style===narrationAuditionStyle(p,spec.line)
      if(!currentSound(p,spec)&&card){
        if(spec.kind==='narration'&&card.querySelector('audio')&&card.querySelector('.pill')){
          card.querySelector('.pill').textContent=t('上版旁白可试听')
        }else{
          card.querySelector('audio')?.remove();card.querySelector('.pill')?.remove()
        }
        const action=card.querySelector('[data-action=generateSound],[data-action=checkSound]')
        action.dataset.action='generateSound';action.textContent=t(spec.kind==='music'?'生成背景音乐':spec.kind==='narration'?'生成旁白音色':'生成角色音色')
        if(spec.kind!=='music'){
          action.disabled=!spec.line.trim()||!spec.style.trim()
        }
      }
    }
    if(event.target.id==='brief'||event.target.id==='seconds'){
      if(event.target.id==='brief'){
        p.brief=event.target.value
        if(p.briefPremiumTags){
          p.briefPremiumTags=p.briefPremiumTags.filter(label=>p.brief.includes(label))
          if(!p.briefPremiumTags.length)delete p.briefPremiumTags
        }
        byId('count').textContent=p.brief.length+' / 2000'
        briefBrandHint()
      }else{
        p.customDuration=true
        p.duration=Number(event.target.value)
        const minutes=byId('secondsText')
        if(minutes){
          const long=Number.isInteger(p.duration)&&p.duration>60&&p.duration<=maxFilmSeconds
          minutes.hidden=!long
          minutes.textContent=long?'= '+durationText(p.duration,t):''
        }
      }
      changed()
      const current=hasCurrentStories(p)
      byId('storyActionLabel').textContent=storyActionLabel(p)
      const panel=byId('stories')
      if(panel)panel.hidden=!current
    }
  })
  // 换界面语言：Studio 主区域和当前打开的独立页面（模型配置、批量分剪、我的项目…）连同页头导航立即按新语言重画，已输入的内容保留
  function languageChanged(fromPicker=false){
    keepTyped(root,render)
    const page=pages.is('studio')?root:pages.repaint()
    if(fromPicker)page?.querySelector('[data-lang-toggle]')?.focus({preventScroll:true})
  }
  // qiye-app 顶栏换了系统语言（或刚打开时宿主告知当前语言）：宿主渲染层发 tvc:locale
  addEventListener('message',ev=>{
    const d=ev.data
    if(ev.source!==parent||parent===window||!d||d.type!=='tvc:locale'||typeof d.locale!=='string')return
    if(followHostLanguage(d.locale))languageChanged()
  })
  if(parent!==window)try{parent.postMessage({type:'tvc:locale?'},'*')}catch{}
  document.addEventListener('change',event=>{
    if(event.target.id==='durationPreset'){selectDuration(event.target.value);return}
    const subtitle=event.target.dataset?.subtitle
    if(subtitle==='enabled'){
      setSubtitleOption(p,'enabled',event.target.checked)
      changed();render();return
    }
    if(event.target.id==='studioLanguage'){
      if(setLanguage(event.target.value))languageChanged(true)
      return
    }
    if(event.target.id==='briefPhotoInput'){void uploadBriefPhotos(Array.from(event.target.files),event.target.dataset.replace);return}
    const track=event.target.dataset.exportTrack
    if((track==='music'||track==='narration')&&!event.target.disabled){
      p.exportTracks??={}
      p.exportTracks[track]=event.target.checked
      if(track==='narration'){
        flagSpeechChanges(p)
        error=''
        render()
        root.querySelector('[data-export-track=narration]')?.focus({preventScroll:true})
      }
      void persist()
      return
    }
    if(event.target.id==='platform'){
      p.platform=event.target.value
      p.ratio=channelRatio(p.platform)??p.ratio
      changed();render()
    }
    if(event.target.id==='uploadImage'){void analyzeAssetPhoto();return}
    if(event.target.id==='assetType'){
      const label=modal.querySelector('label[for=assetDetails]')
      if(label)label.textContent=t(detailLabels[value('assetType')])
      if(byId('uploadImage')?.files.length)void analyzeAssetPhoto()
    }
  })
  modal.addEventListener('cancel',event=>{if(deletingProject){event.preventDefault();return}deleteTarget=null;pending=null;edit?.photoController?.abort();edit=null})
  modal.addEventListener('close',()=>{
    stopLogin()
    if(!modal.open||!byId('wardrobePhoto'))stopWardrobeScan()
    if(!modal.open||!byId('lookFeedback')){lookReview?.controller?.abort();lookReview=null}
  })
  render()
  async function init(){
    try{
      if(sessionStorage.getItem('frame-studio-show-projects')){
        sessionStorage.removeItem('frame-studio-show-projects')
        await showProjects()
        toast('项目已删除。')
        return
      }
    }catch(err){storageError=err.message}
    // 一打开就和工作目录里的项目备份对一遍（换了浏览器存储——开发版 / 安装版、换端口——做过的项目从备份取回），不等它
    void listProjects().catch(()=>{})
    try{const last=localStorage.getItem('frame-studio-active');if(last){const draft=await getProject(last);if(draft){p=draft;p.reachedStage=reachedStage(p);if(updateSavedAssets(p))await persist();p.stage=Math.min(p.stage,maxStage(p));await loadMedia();saved=true}}}
    catch(err){storageError='本地草稿库不可用，本页仍可进行创作。'}
    render()
    resumeLocalShotJob()
    await resumeSavedReview()
    refreshOriginalVideos()
    await refreshSavedImages()
    await refreshSavedSamples()
    await refreshSounds()
  }
  init()
  window.addEventListener('pagehide',()=>{localShotJobs?.stop();reviewController?.abort();narrationController?.abort();lookReview?.controller?.abort()})
  window.addEventListener('pageshow',event=>{if(event.persisted){resumeLocalShotJob();void resumeSavedReview()}})
  window.addEventListener('online',()=>{resumeLocalShotJob();if(p.promptReviewRun?.offline)void resumeSavedReview()})
  setInterval(refreshOriginalVideos,20000)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){refreshSavedImages();refreshSavedSamples();refreshSounds();refreshOriginalVideos()}})



