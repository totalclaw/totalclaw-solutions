import {t,currentLanguage,languages,statusText,plural,fileLabel} from './locale.mjs'
import {languageFlag} from './flags.mjs'
import {briefPhotos} from './brief-product.mjs'
import {channels,channelLabel,serviceMessage} from './display-copy.mjs'
import {icon} from './icons.mjs'
import {isModelSetupError} from './model-setup.mjs'
import {displayUrl} from './display-url.mjs'
import {chosenVoiceTake,voiceTakes} from './voice-takes.mjs'
import {awaitingSound} from './sound-results.mjs'
import {subtitleSettings} from './film-subtitles.mjs'
import {assetImageStatus,awaitingImage,imageInProgress} from './asset-images.mjs'
import {lookSources,lookStatus,lookWaitMessage,outfitBlocker} from './character-looks.mjs'
import {reviewedShot,awaitingVideoResult,needsVideo,hasVideo,canRegenerateVideo} from './video-prompts.mjs'
import {localMagi,ownMaxSeconds,sampleIssue} from './sample-videos.mjs'
import {ownMedia} from './jimeng-account.mjs'
import {storyboardPending} from './storyboard-frames.mjs'
import {types,shotFields,stages,seeds} from './templates.mjs'
import {cutTimeline} from './shot-cuts.mjs'
import {soundTracks,currentSound,soundSignature,filmSoundtrack,narrationAuditionStyle,narrationDisabled,speechEnabled,shotSpeechLines} from './soundtrack.mjs'
import {voiceSampleLimit,narrationStyleLimit,shotNarrationTiming,storyNarrationSeconds} from './narration-delivery.mjs'
import {offscreenNarration} from './premium-audio.mjs'
import {directionFields,shotDirection,needsDirectionReview} from './shot-direction.mjs'
import {durationPresets,durationText,maxFilmSeconds,signature,projectName,hasCurrentStories,currentStoryDraft,hasCurrentShots,reachedStage} from './projects.mjs'
import {numberStoryScript} from './story-numbering.mjs'
import {polishButton,polishPanel,polishFieldButton} from './polish-module.mjs'
import {rankNarrationPresets} from './narration-presets.mjs'

  function e(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  const num=n=>String(n).padStart(2,'0')
  const link=(url,label)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${t(label)} ${icon('link',13)}</a>`
  const button=(action,label,symbol='',cls='soft',data='')=>`<button type="button" class="${cls}" data-action="${action}" ${data}>${symbol?icon(symbol,16):''}${t(label)}</button>`
  export function regenerateButton(shot,action){
    if(!hasVideo(shot))return ''
    const attrs=canRegenerateVideo(shot)&&!storyboardPending(shot)?'title="'+t("使用当前提示词重新生成这一镜")+'"':'disabled title="'+t("正在等待本镜视频结果")+'"'
    return button(action,'重新生成','spark','soft','data-value="'+e(shot.id)+'" '+attrs)
  }
  const rebuildLabels=['','按当前故事重新生成分镜','按当前分镜重新生成资产清单','按当前资产重新生成配音方案','按当前配音重新生成分镜视频提示词']
  const advanceButton=(project,target,action,label,symbol,attrs='')=>{
    if(project.promptReviewRun?.to===target&&project.promptReviewRun.paused)return button(action,'继续复核',symbol,'primary',attrs)
    const revisit=reachedStage(project)>=target
    const hint=revisit&&!attrs.includes('title=')?' title="'+t(rebuildLabels[target])+'"':''
    return button(action,revisit?'重新进入下一步':label,symbol,'primary',attrs+hint)
  }
  // 大图（base64）换成 blob: 地址再写进页面：整页重画时不再连带拼接、解析几 MB 的图片文字（见 display-url.mjs）
  export const previewButton=(url,name,attributes='',cls='')=>button('imageview',`<img src="${e(displayUrl(url))}" alt="${e(name)}" decoding="async">`,'','preview-trigger '+cls,'title="'+t("查看原图（1:1）")+'" '+attributes)
  const choice=(action,val,label,sel)=>button(action,label,'','choice'+(sel?' selected':''),`data-value="${e(val)}" aria-pressed="${sel}"`)
  const panelhead=(title,symbol,extra='')=>`<header class="panelhead"><div class="heading"><span class="heading-icon">${icon(symbol,19)}</span><h2>${t(title)}</h2></div>${extra}</header>`
  const badge=(s,green=false)=>`<span class="pill${green?' green':''}">${e(s)}</span>`
  const select=(id,options,value,mark='')=>`<div class="select-wrap ${mark?'hasicon':''}">${mark?`<span class="platform-mark">${mark}</span>`:''}<select id="${id}" name="${id}">${options.map(([k,v])=>`<option value="${e(k)}" ${k===value?'selected':''}>${e(t(v))}</option>`).join('')}</select>${icon('chevron',16)}</div>`
  const input=(id,value='',type='text',placeholder='')=>`<input class="input" id="${id}" name="${id}" type="${type}" value="${e(value)}" placeholder="${e(t(placeholder))}" autocomplete="off">`
  function maxStage(p){
    if(signature(p)!==p.storySignature||!hasCurrentShots(p))return 0
    if(p.storyboardNeedsAssets||(!p.assets.length&&!p.inventoryReviewed))return 1
    return p.confirmed&&!outfitBlocker(p.assets)?4:2
  }
  // 语言下拉带国旗（交互见 language-menu.mjs）；值仍在隐藏的 select#studioLanguage 上，切换逻辑照旧听它的 change
  function languagePicker(){
    const now=currentLanguage(),name=(languages.find(([code])=>code===now)||languages[0])[1]
    const flag=code=>`<img class="lang-flag" src="${languageFlag(code)}" alt="" aria-hidden="true" draggable="false">`
    return `<div class="lang-picker" data-lang-picker><button type="button" class="lang-trigger" data-lang-toggle aria-haspopup="listbox" aria-expanded="false" aria-label="${e(t('语言')+' · '+name)}" title="${e(t('语言'))}">${flag(now)}<span class="lang-name" lang="${now}">${name}</span>${icon('chevron',14)}</button><ul class="lang-menu" role="listbox" aria-label="${e(t('语言'))}" hidden>${languages.map(([code,label])=>`<li role="option" tabindex="-1" lang="${code}" data-lang-option="${code}" aria-selected="${code===now}">${flag(code)}<span>${label}</span>${code===now?icon('check',14):''}</li>`).join('')}</ul><select id="studioLanguage" class="lang-native" tabindex="-1" aria-hidden="true">${languages.map(([code,label])=>`<option lang="${code}" value="${code}"${code===now?' selected':''}>${label}</option>`).join('')}</select></div>`
  }
  // view：当前在哪个页面（start 开始创作 / home 创作工作台 / batch 批量分剪 / projects 我的项目 / skills 技能广场 / models 模型配置）；旧调用传 true 表示 projects
  function header(config,view='home'){const on=v=>(view===true?'projects':view||'home')===v?'active':'';return `<header class="top"><div class="top-inner"><button class="brand" data-action="home" aria-label="${t("泰途创作工作台")}"><small class="brand-name">${t("广告/视频创作工作台")}</small></button><nav aria-label="${t("主导航")}"><button class="nav ${on('start')}" data-action="start">${icon('spark',16)}${t("开始创作")}</button><button class="nav ${on('home')}" data-action="home">${icon('board',16)}${t("创作工作台")}</button><button class="nav ${on('batch')}" data-action="batchCut">${icon('film',16)}${t("批量分剪")}</button><button class="nav ${on('skills')}" data-action="skills">${icon('layers',16)}${t("技能广场")}</button><button class="nav ${on('projects')}" data-action="projects">${icon('folder',16)}${t("我的项目")}</button></nav><div class="top-actions">${languagePicker()}${button('settings',`${t('模型配置')} <i class="${config?'on':''}"></i>`,'settings','api-button'+(on('models')?' active':''))}</div></div></header>`}
  const hero=p=>`<div class="hero"><div><div class="eyebrow">${t("AI PRODUCTION STUDIO")}</div><h1 aria-label="${t('泰途'+'广告/视频创作工作台')}"><em>${t("泰途")}</em>${t("广告/视频创作工作台")}</h1><p>${t("从一句创意，到一支完整的广告片。")}</p></div><span class="hero-corner notranslate" translate="no"><i aria-hidden="true"></i> ${e(p.ratio)} · ${e(durationText(p.duration,t))}</span></div>`
  /** 项目名称栏（2026-12-14 用户要求在步骤条上方显示项目名）：没起名的老项目显示推断出的名字，点「修改名称」起名 */
  function projectBar(p){
    const named=!!String(p.name||'').trim()
    return `<div class="project-bar"><span class="project-bar-label">${icon('folder',15)}${t('当前项目')}</span><strong class="project-bar-name" title="${e(projectName(p,t('未命名创意')))}">${e(projectName(p,t('未命名创意')))}</strong>${named?'':`<span class="pill">${t('未命名')}</span>`}${button('renameProject',named?'修改名称':'起个名字','edit','soft project-bar-edit')}</div>`
  }
  function flow(p){
    const outfitIssue=p.assets.length&&outfitBlocker(p.assets)
    return `<nav class="flow" aria-label="${t("制作流程")}">${stages.map((title,i)=>{
      const lock=i>=3&&outfitIssue?' disabled title="'+e(statusText(outfitIssue))+'"':''
      return (i?'<i class="flowline"></i>':'')+`<button class="flowstep ${p.stage===i?'current':i<p.stage?'complete':''}" aria-current="${p.stage===i?'step':'false'}" data-action="stage" data-value="${i}"${lock}><span class="step-num">${i<p.stage?icon('check',15):num(i+1)}</span>${t(title)}</button>`
    }).join('')}</nav>`
  }
  function inspiration(){
    const cards=seeds.map(s=>`<div class="seed">${previewButton('/media/'+s.id+'.webp',t(s.name))}
      <button class="seed-apply" data-action="seed" data-value="${e(s.id)}" aria-label="${e(t('使用{0}示例：{1}',t(s.category),t(s.name)))}"><span><small>${e(t(s.category))}</small><strong>${e(t(s.name))}</strong></span><span class="seed-plus">${icon('plus',13)}</span></button></div>`)
    return `<aside class="panel side inspo">${panelhead('创意灵感','bulb','<span class="side-note">'+t("点击名称使用示例")+'</span>')}<div class="inspirations">${cards.join('')}</div></aside>`
  }
  function durationChoices(p){
    const custom=p.customDuration||!durationPresets.includes(p.duration)
    // 60 秒以上的档位按分钟标注，例如「3 分钟」
    const unit=n=>n>60&&n%60===0?[n/60,t("分钟")]:[n,t("秒")]
    const presets=durationPresets.map(n=>{const [v,u]=unit(n);return choice('duration',n,`<b>${v}</b><span>${u}</span>`,!custom&&p.duration===n)}).join('')
    const options=[...durationPresets.map(n=>[n,durationText(n,t)]),['custom','自定义']]
    const long=Number.isInteger(p.duration)&&p.duration>60?durationText(p.duration,t):''
    const seconds=custom?`<label class="customseconds subtle"><input id="seconds" class="input" type="number" min="4" max="${maxFilmSeconds}" step="1" value="${e(p.duration||'')}" aria-label="${t("自定义视频时长")}">${t("秒")}<small id="secondsText" class="tiny"${long?'':' hidden'}>${e(long?'= '+long:'')}</small></label>`:''
    // 控件与长片提示包在同一个容器里：.story-settings>.field 是两行 subgrid（标签 + 控件），多出第三个子元素会叠到按钮上
    return `<div class="duration-field"><div class="duration-control"><div class="segments duration" role="group" aria-label="${t("视频时长")}">${presets}${choice('duration','custom','自定义',custom)}</div>
      ${select('durationPreset',options,custom?'custom':p.duration)}${seconds}</div>${p.duration>75?`<p class="hint duration-note">${icon('layers',14)}<span>${t("长片按章节逐段设计分镜，每张视频卡 4–30 秒，全片最长 10 分钟。")}</span></p>`:''}</div>`
  }
  function referencePhotoField(project){
    const file='<input type="file" multiple id="briefPhotoInput" accept="image/jpeg,image/png,image/webp" aria-label="'+t("上传参考图")+'" hidden>'
    const cards=briefPhotos(project).map(photo=>{
      const label=t('图{0}',photo.number)
      const attrs='data-value="'+e(photo.id)+'"'
      const removeLabel=e(t('移除图{0}',photo.number))
      return '<div class="brief-photo"><div class="brief-photo-thumb">'+previewButton(photo.url,label+' · '+photo.fileName)+
        '<button type="button" class="brief-photo-remove" data-action="removeBriefPhoto" '+attrs+' aria-label="'+removeLabel+'" title="'+removeLabel+'">'+icon('close',12)+'</button></div>'+
        '<div class="brief-photo-info"><strong>'+label+(photo.name?' · <bdi>'+e(photo.name)+'</bdi>':'')+'</strong><small dir="auto">'+e(photo.fileName)+'</small>'+
        (photo.description?'<p class="brief-photo-description" dir="auto">'+e(photo.description)+'</p>':'')+
        (photo.issue?'<p role="status">'+e(statusText(serviceMessage(photo.issue)))+'</p>':'')+
        '<div class="brief-photo-actions">'+button('recognizeBriefPhoto',photo.name||photo.issue?'重新识别':'识别图片','','soft',attrs)+button('replaceBriefPhoto','更换照片','upload','soft',attrs)+button('editBriefPhoto','编辑','edit','soft',attrs+' aria-haspopup="dialog" aria-label="'+e(t('编辑图{0}',photo.number))+'"')+'</div></div></div>'
    })
    return file+cards.join('')+'<div class="brief-photo-empty">'+button('chooseBriefPhoto','上传','upload','soft','aria-controls="briefPhotoInput"')+'</div>'
  }
  export const storyActionLabel=p=>t(currentStoryDraft(p)?'继续审核故事':hasCurrentStories(p)?'重新生成故事':'生成故事')
  const treatmentLabels=new Map([['inUse','产品使用展示'],['productOnly','纯产品展示动画'],['narrative','产品剧情广告']])
  const briefTagPool=['高端商业广告','TVC广告','高端创意展示','微距特写','强运镜','光影对比','电影质感','自然光','冷暖对比','极简构图','产品细节',
    '侧逆光勾边','环绕运镜','材质纹理','动静对比','光影转场','低机位仰拍','层次构图','柔光漫射','浅景深聚焦']
  const tagHistoryKey='frame-studio-brief-tag-history'
  let recentTags=[]
  try{
    const stored=JSON.parse(sessionStorage.getItem(tagHistoryKey)??localStorage.getItem(tagHistoryKey)??'[]')
    if(Array.isArray(stored))recentTags=stored.slice(0,10)
  }catch{}
  let shownTags=[],tagProjectId,tagStories
  function projectBriefTags(project){
    if(shownTags.length&&tagProjectId===project.id&&tagStories===project.stories)return shownTags
    const available=briefTagPool.filter(tag=>!recentTags.includes(tag))
    shownTags=[]
    while(shownTags.length<5){
      const index=Math.floor(Math.random()*available.length)
      shownTags.push(available.splice(index,1)[0])
    }
    tagProjectId=project.id
    tagStories=project.stories
    // A reload can render a blank project before restoring the saved one.
    recentTags=[...shownTags,...recentTags].slice(0,10)
    const history=JSON.stringify(recentTags)
    try{sessionStorage.setItem(tagHistoryKey,history);localStorage.setItem(tagHistoryKey,history)}catch{}
    return shownTags
  }
  function briefField(p){
    const placeholder=t('请描述你的创意。上传的图都是参考图，可写「图1参考建筑外观，图2参考室内布局」；写好后可点「AI 润色」结合参考图把创意写得更具体。')
    const tags=projectBriefTags(p).map(tag=>button('appendBriefTag',tag,'','brief-tag',`data-value="${e(t(tag))}" aria-controls="brief"`)).join('')
    return `<div class="field"><div class="fieldhead"><label for="brief">${t("创意描述")}</label>${polishButton('brief','brief')}</div>
      ${polishPanel('brief','brief')}<div class="briefbox"><textarea id="brief" maxlength="2000" autocomplete="off" class="textarea" placeholder="${e(placeholder)}">${e(p.brief)}</textarea><span id="count" class="count">${p.brief.length} / 2000</span></div><div class="brief-brand" id="briefBrand" aria-live="polite"></div>
      <div class="brief-tags" role="group" aria-label="${e(t('创意标签'))}">${tags}</div>${referencePhotoField(p)}</div>`
  }
  /** 系统主模型还是泰途默认模型时，在故事设定里提醒：故事、分镜经常写不出来，一键去配 DeepSeek（main：主模型服务商 id，未知为空） */
  function mainModelHint(main){
    if(main!=='totalclaw')return ''
    return `<p class="tp-warn main-model-hint">${icon('info',14)}<span>${t('当前系统主模型是泰途默认模型，故事和分镜可能生成不出来。建议先配置 DeepSeek API Key。')}</span>${button('openDeepseek','配置 DeepSeek','key','soft')}</p>`
  }
  function storyForm(p,main=''){
    return `<section class="panel">${panelhead('故事设定','slate')}<div class="formbody story-form"><div class="story-settings">
      <div class="field"><label for="platform">${t("投放渠道")}</label>${select('platform',channels,p.platform,icon('play',15))}</div>
      <div class="field"><div class="label">${t("画面比例")}</div><div class="segments" role="group" aria-label="${t("画面比例")}">${choice('ratio','16:9',icon('screen',15)+'16:9',p.ratio==='16:9')}${choice('ratio','9:16',icon('portrait',15)+'9:16',p.ratio==='9:16')}</div></div>
      <div class="field"><label for="durationPreset">${t("视频时长")}</label>${durationChoices(p)}</div>
      </div>${briefField(p)}<div id="mainModelHint">${mainModelHint(main)}</div></div><footer class="formfoot"><span class="hint">${icon('layers',15)}${t("生成 3 个故事脚本供选择")}</span>${button('stories',`<span id="storyActionLabel">${storyActionLabel(p)}</span>`,'spark','primary')}</footer></section>`
  }
  // 写好但还没审核完的故事草稿：先给看（只读），点「继续审核故事」后才能选用
  function draftStories(p,busy=false){
    const draft=currentStoryDraft(p),rows=(draft?.stories||[]).map((s,i)=>[s,i]).filter(([s])=>s&&typeof s==='object')
    if(!rows.length)return ''
    const body=s=>typeof s.script==='string'&&s.script.trim()?s.script:(Array.isArray(s.beats)?s.beats.map(b=>b?.text||'').filter(Boolean).join('\n\n'):'')
    const cards=rows.map(([s,i])=>`<article class="storycard draft">
        <div class="story-pick" aria-disabled="true"><span class="between story-meta">${badge(t('方案 {0}',num(i+1)),true)}${badge(t('草稿 · 未审核'))}</span>
        <strong class="story-title">${e(s.title||t('未命名方案'))}</strong><span class="muted-text">${e(s.summary||s.angle||'')}</span></div>
        ${body(s)?`<details class="story-details"><summary>${t('脚本详情')}</summary><div class="script">${e(body(s))}</div></details>`:''}
        ${button('draftPick','审核后选用这个方案','check','soft story-edit',`data-value="story-${i+1}"${busy?' disabled':''}`)}
      </article>`)
    const missing=(draft.stories||[]).length?3-rows.length:0
    return `<section id="storyDrafts" class="panel">${panelhead('故事草稿（未审核）','book')}<div class="content"><p class="tiny">${t(missing>0?'已写好 {0} 个方案，还差 {1} 个；点下方「继续审核故事」补齐并审核，审核通过后就能选用。':'已写好 {0} 个方案，审核还没完成；点下方「继续审核故事」接着审核，通过后就能选用。',rows.length,missing)}</p><div class="cards">${cards.join('')}</div><div class="actionrow end">${button('stories','继续审核故事','spark','primary',busy?'disabled':'')}</div></div></section>`
  }
  function stories(p,current,generating=false){
    if(!p.stories.length)return draftStories(p,generating)
    const cards=p.stories.map((s,i)=>{
      const numberLabel=t('方案 {0}',num(i+1)), treatment=treatmentLabels.get(s.premiumTreatment)
      const label=treatment?numberLabel+' · '+t(treatment):numberLabel, selected=p.selected===s.id
      return `<article class="storycard ${selected?'chosen':''}">
        <button type="button" class="story-pick" data-action="storypick" data-value="${e(s.id)}" aria-label="${e(t('选择{0} · {1}',label,s.title))}" aria-pressed="${selected}">
          <span class="between story-meta">${badge(label,true)}${s.angle?badge(s.angle):''}</span>
          <strong class="story-title">${e(s.title)}</strong><span class="muted-text">${e(s.summary)}</span>
        </button>
        <details class="story-details"><summary>${t('脚本详情')}</summary><div class="script">${e(numberStoryScript(s.script,p.brief))}</div></details>
        ${longStoryNarration(s.script,p.duration)?`<p class="tiny story-narration-long">${e(longStoryNarration(s.script,p.duration))}</p>`:''}
        <div class="actionrow end story-actions">${polishButton('story',s.id,{disabled:generating})}${button('editStory','编辑方案','edit','primary story-edit',`data-value="${e(s.id)}" aria-label="${t('编辑方案 {0}',num(i+1))}"`)}</div>
        ${polishPanel('story',s.id)}
      </article>`
    })
    // 分镜正在生成时按钮不消失，变灰不可点（状态条上能看到进度）
    const advance='<div class="actionrow end">'+(generating?button('shots','确认故事，生成分镜','film','primary','disabled aria-disabled="true" title="'+e(t('分镜正在生成，完成后可重新进入'))+'"'):advanceButton(p,1,'shots','确认故事，生成分镜','film'))+'</div>'
    return `<section id="stories" class="panel"${current?'':' hidden'}>${panelhead('选择故事脚本','book')}<div class="content cards">${cards.join('')}${advance}</div></section>`
  }
  function summary(p){
    const count=p.shots.reduce((sum,shot)=>sum+(shot.cuts?.length||1),0)
    const total=count>p.shots.length?t('{0} 张卡 · {1} 个镜头',p.shots.length,count):t('{0} 个',count)
    return `<aside class="panel side">${panelhead('制作概览','slate')}<div class="content project-meta"><div><span>${t("投放渠道")}</span><b>${e(t(channelLabel(p.platform)))}</b></div><div><span>${t("画面比例")}</span><b>${e(p.ratio)}</b></div><div><span>${t("广告时长")}</span><b>${e(durationText(p.duration,t))}</b></div><div><span>${t("分镜数量")}</span><b>${e(total)}</b></div>${p.assets.length?`<div><span>${t("参考资产")}</span><b>${p.assets.filter(a=>a.url).length} / ${p.assets.length}</b></div>`:''}</div></aside>`
  }
  function cutList(cuts){
    if(!cuts||cuts.length<2)return ''
    const items=cutTimeline(cuts).map((cut,i)=>{
      const source=cut.storyShotIds?.length?e(t('故事镜头 {0}',cut.storyShotIds.join(' / '))):''
      return `<li><span class="mono">${e(t('{0}–{1} 秒',cut.start,cut.end))}</span><div>
        <strong>${t(i?'硬切':'切入')}</strong> · ${e(cut.framing)}${source?`<span class="subtle"> · ${source}</span>`:''}
        <p>${e(cut.visual)}</p></div></li>`
    })
    return `<ol class="shot-cuts" aria-label="${t('卡内镜头')}">${items.join('')}</ol>`
  }
  // 第一步的旁白会逐字进分镜，念不完要在生成之前就说
  export function longStoryNarration(script,seconds){
    const needed=storyNarrationSeconds(script)
    return needed>seconds?t('旁白念完约需 {0} 秒，全片 {1} 秒，可能念不完。建议精简旁白或加长片长。',needed,seconds):''
  }
  // 旁白照用户原文保留时不会自动精简，念不完要让用户看见
  function longNarration(shot){
    const line=shot.keepNarration&&offscreenNarration(shot.voiceover)
    const timing=line&&shotNarrationTiming(line,shot.duration)
    return timing&&!timing.fits?`<p class="error" data-long-narration>${e(t('旁白按你写的原文保留，念完约需 {0} 秒，本镜只有 {1} 秒，可能念不完。可点「修改字幕」精简，或加长片长后重新生成分镜。',timing.estimatedSeconds,shot.duration))}</p>`:''
  }
  function storyboardCards(shots){
    const detailFields=Object.entries(shotFields).filter(([key])=>key!=='duration'&&key!=='visual')
    const rows=(entries,values)=>entries.map(([key,label])=>`<dt>${t(label)}</dt><dd>${e(values[key])}</dd>`).join('')
    return shots.map((s,i)=>{
      const direction=shotDirection(s)
      const storyIds=s.cuts?.length===1?s.cuts[0].storyShotIds:null
      // 长片分章排卡：每章第一张卡前加章节标题，写明本章卡数和时长
      const chapter=Number.isInteger(s.chapter)&&s.chapter!==shots[i-1]?.chapter?(()=>{
        const cards=shots.filter(x=>x.chapter===s.chapter)
        const seconds=cards.reduce((sum,x)=>sum+Number(x.duration||0),0)
        return `<div class="chapter-head" role="heading" aria-level="3">${t('第 {0} 章',s.chapter)}<span>${t('{0} 张卡',cards.length)} · ${e(durationText(seconds,t))}</span></div>`
      })():''
      return chapter+`<article class="shot"><div class="between"><span class="sectionmeta mono">${t('SHOT {0}',num(i+1))}${storyIds?.length?' · '+e(t('故事镜头 {0}',storyIds.join(' / '))):''}</span>${badge(t('{0} 秒',s.duration))}</div><h3>${e(s.title)}</h3>
        <dl><dt>${t(shotFields.visual)}</dt><dd>${e(s.visual)}</dd></dl>
        ${cutList(s.cuts)}${longNarration(s)}
        <details class="shot-details"><summary>${t('分镜详情')}</summary>
          <dl>${rows(detailFields,s)}</dl>
          <h4>${t('本镜导演调度')}</h4><dl>${rows(Object.entries(directionFields),direction)}</dl>
        </details>
        <div class="actionrow end">${polishButton('shot',s.id)}${button('editCaption','修改字幕','text','soft shot-caption',`data-value="${e(s.id)}" aria-label="${e(t('修改镜头 {0} 的字幕',num(i+1)))}"`)}${button('editShot','编辑分镜','edit','primary shot-edit',`data-value="${e(s.id)}" aria-label="${e(t('编辑分镜 {0}',num(i+1)))}"`)}</div>${polishPanel('shot',s.id)}</article>`
    }).join('')
  }
  function storyboard(p){
    const cards=storyboardCards(p.shots)
    const refine=p.shots.some(needsDirectionReview)?button('refineDirections','按最新规则完善分镜','wand','soft'):''
    const total=p.shots.reduce((sum,shot)=>sum+Number(shot.duration),0)
    const timingIssue=total===p.duration?'':`<p class="hint" role="status">${t('分镜合计 {0} 秒，请调整至 {1} 秒',total,p.duration)}</p>`
    return `<section class="panel">${panelhead('分镜设计','film')}<div class="content cards"><div class="between"><strong>${e(projectName(p,t('未命名创意')))}</strong>${refine}</div>${cards}${timingIssue}</div><footer class="formfoot storyboard-footer">${advanceButton(p,2,'assets','确认分镜，准备资产','layers',total===p.duration?'':'disabled')}</footer></section>`
  }
  export function soundCard(p,media,spec,writingNarration=false,narrationIssue=''){
      if(spec.kind==='narration'&&narrationDisabled(p)){
        return `<article class="sound-card" data-track="narration"><div class="between"><div class="sound-title"><span class="heading-icon">${icon('waveform',20)}</span><div><h3>${t('选择音色')}</h3><span class="tiny">${t("已关闭")}</span></div></div>${button('enableNarration','展开并启用旁白','chevron','soft','aria-expanded="false"')}</div></article>`
      }
      const music=spec.kind==='music', narration=spec.kind==='narration', job=currentSound(p,spec), url=job&&media.get(job.mediaKey)
      const writing=narration&&writingNarration
      const previousUrl=narration&&!job&&p.soundJobs?.narration?.state==='done'&&media.get(p.soundJobs.narration.mediaKey)
      const active=job&&['submitted','checking','unknown','done'].includes(job.state)&&!url
      const field=(label,key,name,value,max,placeholder='')=>`<label class="sound-field"><span>${t(label)}</span><textarea class="textarea" aria-label="${e(t(label))}" data-sound-key="${e(key)}" data-sound-field="${name}" ${active?'readonly':''} maxlength="${max}" placeholder="${e(t(placeholder))}">${e(value)}</textarea></label>`
      const failed=job?.state==='failed'
      const state=previousUrl?'上版录音（仅试听）':url?(job.signature!==soundSignature(spec)&&music?'上次配乐可试听':'可试听'):active?job.state==='unknown'?'等待音频结果':'已提交，等待音频':failed?'生成失败，请重新生成此条':''
      const asset=p.assets.find(a=>a.id===spec.characterId)
      const target='data-value="'+e(spec.key)+'"'
      const generateLabel=music?'生成背景音乐':narration?'生成旁白音色':'生成角色音色'
      const subtitle=music?t('{0} 秒 · 进入视频生成前必需',spec.duration):t(narration?'旁白音色参考 · 试读文案最多 20 字':'角色音色参考 · 试读文案最多 20 字')
      const title=narration?t('选择音色'):music?t(spec.name):t('{0}的音色',spec.name)
      const writeLabel=writing?'正在编写…':narrationIssue?'重新编写':'重新生成'
      // 「应用专业配音风格」并进朗读风格下面的推荐读法（第一个「为本片推荐」），行动区不再单放
      const suggestStyle=''
      const lockedStyle=active||writing
      // 朗读风格：标题旁一个「润色」（只润色这一栏），框下一排推荐读法，点一下填进去
      const styleField=()=>{
        const tailored=narrationAuditionStyle(p,spec.line)
        const chip=(idx,name,style,mark,fit=false)=>`<button type="button" class="choice style-chip${spec.style===style?' selected':''}${fit?' fit':''}" data-action="pickNarrationStyle" data-value="${idx}" aria-pressed="${spec.style===style}" title="${e(style)}"${lockedStyle?' disabled':''}>${mark?icon('spark',13):''}${e(t(name))}${fit?`<small class="style-fit">${t('适合本片')}</small>`:''}</button>`
        return `<div class="sound-field"><div class="sound-field-head"><span>${t('朗读风格')}</span>${polishFieldButton('sound',spec.key,'style',{disabled:lockedStyle})}</div><textarea class="textarea" aria-label="${e(t('朗读风格'))}" data-sound-key="${e(spec.key)}" data-sound-field="style" ${active?'readonly':''} maxlength="${narrationStyleLimit}" placeholder="${e(t('最多 '+narrationStyleLimit+' 字，可描述适合这款产品的声线、语速、音量和情绪。'))}">${e(spec.style)}</textarea>
          ${polishPanel('sound',spec.key)}
          <div class="style-presets" role="group" aria-label="${e(t('推荐读法'))}"><span class="tiny">${t('推荐读法（点一下填入）：')}</span>${chip(-1,'为本片推荐',tailored,true)}${rankNarrationPresets(p,spec.line).map(x=>chip(x.index,x.name,x.style,false,x.fit)).join('')}</div></div>`
      }
      return `<article class="sound-card" data-track="${e(spec.key)}"><div class="between"><div class="sound-title">${asset?.url?previewButton(asset.url,asset.name,'data-preview-asset="'+e(asset.id)+'"'):`<span class="heading-icon">${icon('waveform',20)}</span>`}<div><h3>${e(title)}</h3><span class="tiny">${subtitle}</span></div></div>${state?badge(t(state),!!url):''}</div>
        ${music?'':field('音色文案',spec.key,'line',spec.line,voiceSampleLimit,'输入一句用于试音的短句。')}
        ${narration?styleField():field(music?'配乐风格':'音色与气质',spec.key,'style',spec.style,800,'')}
        ${narration?voiceTakeList(p,media,job):''}
        ${(url&&!(narration&&chosenVoiceTake(p,job)>=0))||previousUrl?`<audio controls preload="metadata" src="${e(url||previousUrl)}" aria-label="${e(t('{0}试听',previousUrl?t('上版旁白'):music||narration?t(spec.name):spec.name))}"></audio>`:''}
        ${job?.reason?`<p class="error">${e(statusText(serviceMessage(job.reason)))}</p>`:''}
        ${narration&&narrationIssue&&!writing?`<p class="error" role="alert" data-narration-issue>${e(statusText(serviceMessage(narrationIssue)))}</p>`:''}
        <div class="actionrow">${narration?button('disableNarration','不需要旁白','','soft','aria-expanded="true"')+button('writeNarration',writeLabel,'edit','soft','title="'+t("重新生成文案与朗读风格")+'"'+(active||writing?' disabled':'')):''}${suggestStyle}${narration?'':polishButton('sound',spec.key,{disabled:active||writing})}${narration&&!active?button('generateVoiceTakes',voiceTakes(p).length?'重新生成三个候选音色':'生成三个候选音色','waveform','soft',(writing||!spec.line.trim()||!spec.style.trim()||voiceTakes(p).some(take=>awaitingSound(take.job))?'disabled':'')):button(active?'checkSound':'generateSound',active?'查询进度':failed?(music?'重新生成这条配乐':'重新生成这条音色'):url?(narration?'重新生成旁白音色':'重新生成'):generateLabel,active?'time':'waveform','soft',target+(!active&&!music&&(writing||!spec.line.trim()||!spec.style.trim())?' disabled':''))}</div>${narration?'':polishPanel('sound',spec.key)}</article>`
  }
  /** 旁白的三个候选音色：各自试听，选一个作为旁白音色 */
  function voiceTakeList(p,media,narrationJob){
    const takes=voiceTakes(p)
    if(!takes.length)return ''
    const chosen=chosenVoiceTake(p,narrationJob),waiting=takes.some(take=>awaitingSound(take.job))
    const rows=takes.map(take=>{
      const job=take.job,url=job?.state==='done'&&job.mediaKey&&media.get(job.mediaKey)
      const state=url?'可试听':awaitingSound(job)?'录制中…':job?.state==='failed'?'生成失败':job?'等待提交':'未提交'
      const picked=take.index===chosen
      return `<li class="voice-take${picked?' chosen':''}"><div class="between"><strong>${e(t(take.label))}</strong>${picked?badge(t('当前使用'),true):badge(t(state),!!url)}</div>
        <p class="tiny">${e(take.spec.style)}</p>
        ${url?`<audio controls preload="metadata" src="${e(url)}" aria-label="${e(t('{0}试听',t(take.label)))}"></audio>`:''}
        ${job?.reason&&job.state==='failed'?`<p class="error">${e(statusText(serviceMessage(job.reason)))}</p>`:''}
        ${picked?'':button('useVoiceTake','用这个音色','check','soft','data-value="'+take.index+'"'+(url?'':' disabled'))}</li>`
    }).join('')
    return `<div class="voice-takes"><div class="between"><strong>${t('候选音色')}</strong>${waiting?button('checkVoiceTakes','查询进度','time','soft'):`<span class="tiny">${t('试听三条，选一个作为旁白音色')}</span>`}</div><ol>${rows}</ol></div>`
  }
  export function voiceCountLabel(p,tracks){
    const count=tracks.filter(s=>s.kind==='voice'||(s.kind==='narration'&&!narrationDisabled(p))).length
    return t('当前启用 {0} 种音色',count)
  }
  /** 视频字幕：只有一个开关。字幕就是每镜的对白旁白，要改在第 02 步分镜卡点「修改字幕」（配音、提示词、字幕一起变） */
  function subtitleCard(p){
    const {enabled}=subtitleSettings(p)
    return `<article class="sound-card subtitle-card"><div class="between"><div class="sound-title"><span class="heading-icon">${icon('text',20)}</span><div><h3>${t('视频字幕')}</h3><span class="tiny">${t('导出成片时把每镜的旁白和台词烧进画面，和配音念的一致；要改字幕，请到「分镜设计」里点该镜头的「修改字幕」')}</span></div></div>
      <label class="input-check"><input type="checkbox" data-subtitle="enabled" ${enabled?'checked':''}>${t('加字幕')}</label></div></article>`
  }
  function soundSection(p,media,writingNarration,narrationIssue){
    const tracks=soundTracks(p,{includeDisabledNarration:true})
    const cards=tracks.map(spec=>soundCard(p,media,spec,writingNarration,narrationIssue)).join('')
    const count=localMagi?`<span class="tiny" data-voice-count aria-live="polite">${e(voiceCountLabel(p,tracks))}</span>`:''
    return `<section class="panel">${panelhead('音乐配音生成','waveform')}<div class="content stack"><div class="between"><strong>${e(projectName(p,t('未命名创意')))}</strong>${count}</div>${localMagi?cards:'<p class="hint">'+t("请在本机工作台连接个人账号后生成配乐与角色音色。")+'</p>'}${subtitleCard(p)}</div><footer class="formfoot">${button('stage','返回资产','','soft','data-value="2"')}${advanceButton(p,4,'confirmSounds','进入视频生成','film')}</footer></section>`
  }
  function assetCard(asset,active,manualLocked,assets){
    const target='data-value="'+e(asset.id)+'"',pending=awaitingImage(asset)
    const waiting=lookWaitMessage(asset,assets)
    const lockReason=waiting||(manualLocked?'请等待当前图片生成并显示':'')
    const fit=lookStatus(asset,assets)
    const guideRedraw=(asset.type==='character'||asset.garmentReference)&&fit==='需要重绘'&&!lockReason&&!active
    const generateTarget=target+(lockReason?' disabled title="'+e(statusText(lockReason))+'"':guideRedraw?' title="'+t(asset.type==='prop'?'根据换装时上传的照片重绘单品':'使用当前参考资产重绘角色')+'"':' title="'+t("提交新的图片任务")+'"')
    const status=waiting&&!active&&!pending?waiting:assetImageStatus(asset,active),redraw=Boolean(asset.url||asset.error||pending||asset.previousImageTask)
    const image=asset.url?previewButton(asset.url,asset.name,target+' data-preview-asset="'+e(asset.id)+'"','assetview'):''
    const showStatus=active||pending||waiting||asset.error||!image
    const wardrobeLock=waiting||(imageInProgress(asset)?'请等待当前图片生成并显示':!asset.url&&lookSources(asset,assets).length?'请先生成这个穿搭的角色图':'')
    const overlay=showStatus?'<div class="asset-image-status" role="status">'+(active||pending?'<i class="dot-loader"></i>':icon('image',26))+
      '<span>'+e(statusText(status))+'</span>'+(asset.error&&!active&&!isModelSetupError(asset.error)?'<small>'+e(statusText(serviceMessage(asset.error)))+'</small>':'')+
      // 出图倒计时：studio.mjs 每秒按 data-eta-asset 原地更新（aria-hidden，免得读屏每秒播报）
      (awaitingImage(asset)?'<small class="asset-eta mono" data-eta-asset="'+e(asset.id)+'" aria-hidden="true" hidden></small>':'')+'</div>':''
    return '<article class="assetcard"><div class="asset-preview">'+image+overlay+'</div><div class="between">'+badge(t(types[asset.type]))+(fit&&fit!=='待生成'?badge(t(fit)):'')+'</div>'+
      '<h3>'+e(asset.name)+'</h3>'+(asset.signText&&(asset.type==='prop'||asset.type==='scene')?'<p class="tiny asset-sign">'+e(t('招牌文字：{0}',asset.signText))+'</p>':'')+'<div class="actionrow">'+button('editAsset','编辑','edit','soft',target)+button('replace','换图','upload','soft',target)+
      (asset.type==='character'?button('wardrobe',asset.wardrobeDraft?.result?'换装预览':asset.wardrobeDraft?.requestId?'继续换装':'换装','wand','soft',target+(wardrobeLock?' disabled title="'+e(statusText(wardrobeLock))+'"':'')):'')+
      (asset.custom&&fit!=='需要重绘'&&!asset.wardrobeDraft?.submitted?'':button('oneImage',redraw||guideRedraw?'重绘':'生成','spark',guideRedraw?'soft redraw-guide':'soft',generateTarget))+
      (fit==='待核对穿搭'?button('compareLook','核对穿搭','check','soft',target+(waiting||imageInProgress(asset)?' disabled':'')):'')+'</div></article>'
  }
  function archivedAssets(p){
    const entries=p.inventoryArchive?.filter(entry=>!p.assets.some(a=>a.inventoryArchiveKey===entry.key))
    if(!entries?.length)return ''
    const rows=entries.map(({key,asset})=>{
      const target='data-value="'+e(key)+'"'
      return '<li class="between"><span>'+e(asset.name)+(asset.job?' · '+t('保留原图片任务'):'')+'</span><div class="actionrow">'+
        (asset.url?button('previewArchivedAsset','查看原图','','soft',target):'')+
        button('restoreArchivedAsset','还原素材','','soft',target)+'</div></li>'
    }).join('')
    return '<details class="inventory-archive shot-details"><summary>'+e(t('已移出的素材（{0}）',entries.length))+'</summary><ul>'+rows+'</ul></details>'
  }
  function assetSection(p,filter,states){
    const visible=p.assets.filter(a=>filter==='all'||filter===a.type)
    const manualLocked=Boolean(states?.size)||p.assets.some(imageInProgress)
    const outfitIssue=outfitBlocker(p.assets)
    return '<section class="panel">'+panelhead('资产生成','layers',badge('16:9 · 2K'))+
      '<div class="content stack"><div class="between"><div class="filters">'+Object.entries({all:'全部',...types}).map(([k,v])=>choice('filter',k,v,filter===k)).join('')+
      '</div>'+button('addAsset','新增','plus','soft')+'</div><div class="assetgrid">'+visible.map(a=>assetCard(a,states?.get(a.id),manualLocked,p.assets)).join('')+'</div>'+
      (!p.assets.length&&p.inventoryReviewed?'<p class="empty">'+t("已逐镜复核，本片无需单独制作参考图。")+'</p>':!visible.length?'<p class="empty">'+t("暂无此类资产，可新增图片并关联分镜。")+'</p>':'')+archivedAssets(p)+'</div><footer class="formfoot asset-footer">'+
      (p.assets.length?button('images','一键生成图片','spark','soft'):'')+advanceButton(p,3,'confirmAssets','确认资产，进入配音','check',outfitIssue?'disabled title="'+e(statusText(outfitIssue))+'"':'')+'</footer></section>'
  }
  export function originalProgress(job){
    const states={queued:'原视频排队中',running:'原视频正在生成',awaiting_result:'原队列已结束，等待视频结果',submitted:'原视频已提交',done:'原视频已生成，待取回文件',failed:'原视频任务已结束'}
    const parts=[t(states[job.status]||'原视频已提交')]
    if(Number.isSafeInteger(job.queuePosition))parts.push(t('队列位置 {0}',job.queuePosition.toLocaleString(currentLanguage())))
    if(job.etaSeconds>0){
      const minutes=Math.ceil(job.etaSeconds/60)
      parts.push(t('预计还需约 {0}',[minutes>=60?t('{0} 小时',Math.floor(minutes/60)):'',minutes<60||minutes%60?t('{0} 分钟',minutes%60):''].filter(Boolean).join(' ')))
    }
    if(job.checkedAt)parts.push(t('上次查询 {0}',new Date(job.checkedAt).toLocaleTimeString(currentLanguage(),{hour12:false})))
    return parts.join(' · ')+(job.message?' · '+statusText(serviceMessage(job.message)):'')
  }
  function sampleCard(project,shot,index,media){
    const reviewed=reviewedShot(project,shot)
    const url=media.get(shot.mediaKey)||shot.video?.url
    const state=shot.sample?.state
    const awaiting=awaitingVideoResult(shot)
    // 回执式视频（LibTV MAGI-2 或自有模型 Seedance）：失败后「重新生成此镜头」，准备好后「生成视频」
    const magi=['libtv','own'].includes(shot.sample?.provider)
    const originalPending=shot.job&&shot.job.status!=='failed'
    const framing=storyboardPending(shot)
    const waiting=awaiting||originalPending||framing
    const waitLabel=framing?(shot.storyboardRun.phase==='video'?'正在启动视频':'正在准备分镜参考图'):
      awaiting?(state==='checking'?'正在启动视频':state==='done'?'正在载入视频':'等待视频结果'):'等待原视频结果'
    const failed=magi&&state==='failed'
    const status=state==='unstarted'?'素材已就绪，待启动生成':state==='quoted'?(magi?'素材已就绪':'待确认报价'):failed?'生成失败，请点击「重新生成此镜头」':state==='failed'||shot.job?.status==='failed'?'视频生成失败':localMagi?'等待生成视频':'等待生成样片'
    const player=url?'<video class="videofigure" controls playsinline preload="metadata" src="'+e(url)+'"></video>':waiting?'':'<div class="assetblank">'+icon('film',29)+t(status)+'</div>'
    // 已用时间 / 预计还需和细进度条由 studio.mjs 每秒按 data-eta-shot 原地更新（不放在 role=status 里，免得读屏每秒播报）
    const progress=waiting?'<span class="video-wait"><span class="video-wait-label" role="status"><i aria-hidden="true"></i>'+t(waitLabel)+'</span>'+
      '<span class="video-eta" data-eta-shot="'+e(shot.id)+'" hidden></span><span class="video-eta-bar" hidden aria-hidden="true"><b></b></span></span>':''
    const issue=sampleIssue(state,shot.error)
    const target='data-value="'+e(shot.id)+'"'
    const download=url?'<a class="soft" href="'+e(url)+'" download="'+e(fileLabel('分镜-{0}',num(index+1)))+'.mp4">'+icon('download',14)+t("下载视频")+'</a>':''
    const separate=shot.job&&!shot.sample
    const regenerate=reviewed?regenerateButton(shot,'regenerateFromCard'):''
    let actionLabel=''
    if(awaiting)actionLabel=magi?'':'查样片进度'
    else if(failed)actionLabel='重新生成此镜头'
    else if(localMagi&&magi&&['quoted','unstarted'].includes(state))actionLabel='生成视频'
    else if(!localMagi&&separate)actionLabel='查看样片报价'
    else if(!localMagi&&state==='quoted')actionLabel='查看报价'
    else if(!localMagi&&state==='failed')actionLabel='重新获取报价'
    else if(!url)actionLabel=localMagi?'生成视频':'生成样片'
    const action=!framing&&actionLabel&&(!regenerate||awaiting)&&needsVideo(shot)&&(reviewed||awaiting)?button(awaiting?'checkSample':separate?'quoteSeparateVideo':'oneVideo',actionLabel,'play','soft',target):''
    const check=originalPending?button('checkOriginalVideo','查询原任务','time','soft',target+' title="'+e(originalProgress(shot.job))+'"'):''
    const original=shot.originalVideo,originalUrl=media.get(original?.mediaKey)||original?.url
    const originalDownload=originalUrl&&originalUrl!==url?'<a class="soft" href="'+e(originalUrl)+'" download="'+e(fileLabel('原视频-{0}',num(index+1)))+'.mp4">'+t("下载原视频")+'</a>':''
    return '<article class="videocard"><div class="between"><span class="sectionmeta mono">'+t('SHOT {0}',num(index+1))+'</span>'+badge(t('{0} 秒',shot.duration))+'</div>'+
      '<div class="video-preview">'+player+progress+'</div><h3>'+e(shot.title)+'</h3>'+
      (url&&shot.video?.mode==='sample'?'<p class="tiny">'+t("样片 · 480p")+'</p>':'')+
      (url&&shot.video?.mode==='magi-2'?'<p class="tiny">1080p</p>':'')+
      (url&&shot.video?.mode==='seedance'?'<p class="tiny">'+e(t('自有模型 · {0}',shot.video.resolution||'Seedance'))+'</p>':'')+
      (!url&&localMagi&&ownMedia()&&shot.duration>ownMaxSeconds?'<p class="error">'+t('自有视频模型每镜最长 {0} 秒：请把这一镜拆成两镜，或把时长改到 {0} 秒以内。',ownMaxSeconds)+'</p>':'')+
      (url&&failed?'<p class="subtle">'+t("本次生成失败，请点击「重新生成」。")+'</p>':'')+
      (shot.sourceDuration>shot.duration?'<p class="tiny">'+t('素材 {0} 秒，合成时取前 {1} 秒。',shot.sourceDuration,shot.duration)+'</p>':'')+
      (issue?'<p class="error">'+e(statusText(serviceMessage(issue)))+(isModelSetupError(issue)?' <button type="button" class="linkbtn" data-action="settings">'+t('去模型配置')+'</button>':'')+'</p>':'')+
      (shot.job?.status==='failed'?'<p class="subtle">'+e(originalProgress(shot.job))+'</p>':'')+
      (url&&shot.speechChanged?'<p class="tiny">'+t('人声设置已更改，重新生成此镜头后生效。')+'</p>':url&&(shot.promptChanged||(shot.sample&&shot.video?.taskId!==shot.sample.id))?'<p class="tiny">'+t("当前显示旧版视频。修订版将使用已复核的提示词和参考图。")+'</p>':'')+
      '<div class="actionrow">'+button('editVideoPrompt','编辑提示词','edit','soft',target)+regenerate+check+action+download+originalDownload+'</div></article>'
  }
  /** 自有模型的视频说明：分辨率、时长、参考图上限都取宿主按当前型号给的（auth 回执里的 limits），拿不到就不写数字 */
  function ownVideoNote(l){
    const ok=l&&Number.isFinite(l.maxVideoRefs)&&Number.isFinite(l.minDuration)&&Number.isFinite(l.maxDuration)
    return ok?t('自有模型 · {0} · 每镜 {1}–{2} 秒、最多 {3} 张参考图。点击生成即使用你自己的火山方舟账号额度。',l.resolution||'',l.minDuration,l.maxDuration,l.maxVideoRefs)
      :t('自有模型（豆包 Seedance）。点击生成即使用你自己的火山方舟账号额度。')
  }
  function videos(p,media,_channel,ownLimits=null){
    const mix=filmSoundtrack(p,media)
    const hasSpeech=p.shots.some(shot=>shotSpeechLines(p,shot).length>0)
    const trackChoice=(key,label,ready,selected,unavailable)=>{
      const tipId='export-tip-'+key
      const control=`<label class="export-track"><input type="checkbox" data-export-track="${key}" ${selected?'checked':''} ${ready?'':'disabled aria-describedby="'+tipId+'"'}>${t(label)}</label>`
      if(ready)return control
      return `<span class="export-track-unavailable" tabindex="0" aria-label="${t(label)}" aria-describedby="${tipId}">${control}<span class="export-track-tip" role="tooltip" id="${tipId}">${t(unavailable)}</span></span>`
    }
    const choices=trackChoice('music','背景音乐',mix.musicReady,mix.musicUrl,'请返回上一步生成或查看背景音乐。')+
      trackChoice('narration','旁白和角色声音',hasSpeech,hasSpeech&&speechEnabled(p),'当前分镜没有启用的旁白或角色台词。')
    const completed=p.shots.filter(s=>s.video?.url||s.mediaKey).length
    const reviewed=p.shots.every(s=>reviewedShot(p,s))
    // 要生成的镜头都是失败的（如生成账号算力不足）：按钮直接叫「重试失败的镜头」，已生成的镜头不动
    const missing=p.shots.filter(needsVideo),retry=missing.length&&missing.every(s=>s.sample?.state==='failed'&&!hasVideo(s))
    const generation=missing.length?button('videos',retry?'重试失败的镜头':localMagi?'批量生成视频':'批量生成样片','play','primary'):
      p.shots.length&&p.shots.every(canRegenerateVideo)?button('regenerateVideos','批量重新生成视频','play','primary'):''
    const action=(reviewed?generation:'')+
      (completed?button('batchCut','批量分剪','film','soft'):'')+
      (completed?button('export',p.shots.some(needsVideo)?'合成当前已有视频':'合成并下载广告片','download','primary'):'')
    return '<section class="panel">'+panelhead('分镜视频','film',badge(completed+' / '+p.shots.length))+
      '<div class="content stack"><div>'+(localMagi?'<p class="subtle">'+(ownMedia()?ownVideoNote(ownLimits):t("1080p · 每镜最多 10 张参考图。点击生成即使用当前个人账号额度。"))+'</p>':'<strong>'+t("样片模式")+'</strong><p class="subtle">'+t("480p · 关联资产随分镜提交，生成前可查看服务报价。样片最长可在 7 天内转正片。")+'</p>')+'</div><div class="videogrid">'+
      p.shots.map((s,i)=>sampleCard(p,s,i,media)).join('')+'</div></div><footer class="formfoot video-footer"><div class="export-tracks" role="group" aria-label="'+t("视频人声与背景音乐")+'">'+choices+'</div><div class="video-footer-actions">'+action+'</div></footer></section>'
  }
  function workspace(p,ctx){
    const {busy,error,filter,media,configured,channel}=ctx
    const waiting=p.stage>=3&&!p.shots.every(s=>reviewedShot(p,s))
    const reviewPanel=waiting?'<section class="panel">'+panelhead('分镜资产复核','layers')+
      '<div class="content review-actions"><p>'+t("逐镜核对画面里的角色、场景与道具。")+'</p><div class="actionrow">'+
      (busy?'':button('reviewPrompts','继续复核','check','primary'))+button('stage','返回资产','','soft','data-value="2"')+'</div></div></section>':''
    const job=ctx.storyboardJob
    const activeJob=job&&job.status!=='done'&&(job.status!=='failed'||job.blockage?.canRepair)
    // 分镜真正在跑、在等或正在提交修复时才锁住「确认故事，生成分镜」；失败了（哪怕能一键修复）也可以重新生成
    const generatingShots=Boolean(job&&(job.status==='running'||job.status==='waiting'||job.repairing))
    const main=reviewPanel+[()=>storyForm(p,ctx.mainProvider)+stories(p,hasCurrentStories(p),generatingShots),()=>storyboard(p),()=>assetSection(p,filter,ctx.imageRun?.states),()=>waiting?'':soundSection(p,media,ctx.writingNarration,ctx.narrationIssue),()=>videos(p,media,channel,ctx.ownLimits)][p.stage]()
    const showJob=(activeJob||job?.blockage)&&!busy
    // 「（已等待 N 秒）」不再拼进文字：状态条右边自己显示已用时间和预计剩余
    const message=(busy&&String(busy).replace(/（已等待 \d+ 秒）$/u,''))||(showJob&&(job.message||'正在安排分镜时长…'))
    const count=showJob&&job.total?plural(job.total,'已完成 {0} / {1} 镜',job.shots.length,job.total):''
    const blockage=showJob&&job?.blockage
    const label=message?`<span${blockage?' role="status"':''}>${e(statusText(serviceMessage(message)))}${count?' · '+e(count):''}</span>`:''
    let progress=''
    if(message&&!ctx.imageRun){
      if(blockage){
        const token=blockage.failureToken?' data-failure-token="'+e(blockage.failureToken)+'"':''
        const repair=blockage.canRepair&&blockage.shotId?button('repairShot',job.repairing==='repair'?'正在提交修复…':'一键修复','wand','soft','data-value="'+e(blockage.shotId)+'"'+token+(job.repairing?' disabled':'')):''
        // 「重试」放在折叠条外面：失败后不用展开就能看到、点到
        const retry=blockage.canRetry?button('retryShots',job.repairing==='retry'?'正在重试…':'重试','reload','soft','data-blockage-retry'+token+(job.repairing?' disabled':'')):''
        progress=`<div class="blockage-row"><details class="busy storyboard-blockage" id="storyboard-status" data-blockage="${e(job.jobId+'/'+(blockage.shotId||blockage.phase))}">
          <summary title="${e(t('查看卡点'))}">${label}${icon('chevron',20)}</summary>
          <div class="blockage-body"><p>${e(statusText(blockage.detail))}</p>${repair}</div></details>${retry}${job.repairError?'<p role="alert">'+e(statusText(serviceMessage(job.repairError)))+'</p>':''}</div>`
      }else progress=`<div class="busy" role="status"${showJob?' id="storyboard-status"':''}><i class="dot-loader" aria-hidden="true"></i>${label}<span class="busy-eta" id="busyEta" hidden></span><i class="busy-bar" id="busyBar" hidden aria-hidden="true"><b></b></i></div>`
    }
    const problem=error||(job?.status==='failed'&&!job.blockage&&job.message)
    // 还没配置模型：重试没用，直接给「去模型配置」
    const setup=isModelSetupError(problem)?` <button type="button" class="linkbtn" data-action="settings">${t('去模型配置')}</button>`:''
    const issue=problem?`<div class="error issue" role="alert">${e(statusText(serviceMessage(problem)))}${setup}</div>`:''
    const status=progress||issue?`<div class="workspace-status">${progress}${issue}</div>`:''
    return `${header(configured)}<main class="workspace">${hero(p)}${projectBar(p)}${flow(p)}${status}<div class="layout"><div class="stack">${main}</div>${p.stage===0?inspiration():summary(p)}</div><div id="saveError" role="status"></div></main>`
  }

export { mainModelHint,e,num,button,input,select,link,header,workspace,maxStage,badge,choice }

