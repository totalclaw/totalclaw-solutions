import {t,currentLanguage,statusText} from './locale.mjs'
import {serviceMessage} from './display-copy.mjs'
import {e,button,input,select,link,num,previewButton,regenerateButton} from './view.mjs'
import {types,rules,detailLabels,stages,shotFields} from './templates.mjs'
import {directionFields,shotDirection} from './shot-direction.mjs'
import {projectName,durationText} from './projects.mjs'
import {storyNarrationLines,storyNarrationSeconds} from './narration-delivery.mjs'
import {icon} from './icons.mjs'
import {wardrobeParts} from './wardrobe.mjs'
import {lookSources,wearableReferencePhoto} from './character-looks.mjs'
import {videoPrompt,videoReferences} from './video-prompts.mjs'
import {libtvSite} from './libtv-site.mjs'

export function videoPromptEditor(project,shot){
  const refs=videoReferences(project,shot),target='data-value="'+e(shot.id)+'"'
  const gallery=refs.length?'<div class="video-refs">'+refs.map((a,i)=>'<figure>'+
    (a.url?previewButton(a.url,a.name,'data-preview-asset="'+e(a.id)+'"'):'')+
    '<figcaption><b>{{Mixed '+(i+1)+'}}</b><span>'+e(t(types[a.type]))+' · '+e(a.name)+'</span></figcaption></figure>').join('')+'</div>':''
  const number=project.shots.findIndex(s=>s.id===shot.id)+1
  const regenerate=regenerateButton(shot,'regenerateVideo')
  const save=button('saveVideoPrompt','保存提示词','check','primary',target)
  dialog(t('编辑分镜提示词')+' · '+num(number)+' '+shot.title,gallery+
    '<div class="field"><label for="videoPromptText">'+t("本镜生成提示词")+'</label><textarea class="textarea video-prompt-input" id="videoPromptText" spellcheck="false">'+e(videoPrompt(project,shot,refs))+'</textarea></div>',
    button('resetVideoPrompt','恢复默认','','soft',target)+button('close','取消')+
    (regenerate?'<div class="video-prompt-actions">'+save+regenerate+'</div>':save),true)
}

export function compareLookDialog(asset,assets,{feedback='',busy=false}={}){
  const image=(label,a,product=false)=>'<figure><figcaption>'+e(t(label)+' · '+a.name)+'</figcaption>'+previewButton(product?wearableReferencePhoto(a):a.url,a.name,'data-preview-asset="'+e(a.id)+'"'+(product?' data-wearable-photo':''))+'</figure>'
  const frames=[image('重绘角色',asset),...lookSources(asset,assets).map(s=>image(s.kind==='identity'?'同一人物':'穿戴单品',s.asset,s.kind==='garment'))]
  const target='data-value="'+e(asset.id)+'"'+(busy?' disabled':'')
  const hint='按意见重绘将改写角色提示词，并用你配置的生成服务生成新图。'
  const note='<div class="field look-feedback"><label for="lookFeedback">'+t('修改意见（选填）')+'</label>'+
    '<textarea class="textarea" id="lookFeedback" dir="auto" rows="2" maxlength="2000" aria-describedby="lookFeedbackHint" placeholder="'+
    e(t('例如：去掉人物旁边的耳机和充电盒、腰上的耳机，保留耳朵上佩戴的耳机。'))+'"'+(busy?' disabled':'')+'>'+e(feedback)+'</textarea>'+
    '<p id="lookFeedbackHint" class="tiny">'+t(hint)+'</p></div>'
  const state=busy?'<p class="row subtle" role="status"><i class="dot-loader"></i>'+t('正在按修改意见改写提示词…')+'</p>':''
  dialog(t('核对穿搭')+' · '+asset.name,'<div class="stack"><div class="wardrobe-photos">'+frames.join('')+'</div><p class="subtle">'+t("核对角色身份，并逐个检查四个视图里的款式、颜色、材质和细节。点击图片可查看原图。")+'</p>'+note+state+'</div>',
    button('rejectLook','不一致，标记重绘','','soft',target)+button('reviseLook','按意见重绘','wand','soft',target)+button('approveLook','一致，确认穿搭','check','primary',target),true)
  const input=modal.querySelector('#lookFeedback'),revise=modal.querySelector('[data-action="reviseLook"]'),approve=modal.querySelector('[data-action="approveLook"]')
  function updateActions(){
    const hasFeedback=Boolean(input.value.trim())
    revise.disabled=busy||!hasFeedback
    revise.classList.toggle('primary',hasFeedback)
    revise.classList.toggle('soft',!hasFeedback)
    approve.classList.toggle('primary',!hasFeedback)
    approve.classList.toggle('soft',hasFeedback)
  }
  updateActions()
  input.addEventListener('input',updateActions)
}

export function wardrobeDialog(asset, draft) {
  const idAttr = 'data-value="' + e(asset.id) + '"'
  const locked = Boolean(draft.requestId || draft.result)
  const frame = (label, url, empty) => '<figure><figcaption>' + t(label) + '</figcaption>' +
    (url ? previewButton(url, t(label),label==='当前角色'?'data-preview-asset="'+e(asset.id)+'"':'') : '<div class="wardrobe-empty">' + t(empty) + '</div>') + '</figure>'
  const photos = '<div class="wardrobe-photos">' + frame('当前角色', asset.url, '将按角色设定生成穿戴后的四视图。') +
    (draft.result ? frame('换装预览', draft.result) : frame('单品参考', draft.photo, '上传服装、鞋子或配饰的照片')) + '</div>'
  const photoName = draft.photo ? (draft.photoName || t('已上传单品照片')) : t('未选择文件')
  const fileLabel = '<span class="wardrobe-filename" id="wardrobePhotoName" dir="auto">' + e(photoName) + '</span>'
  const upload = locked ? '<div class="field"><span>'+t("单品照片")+'</span>' + fileLabel + '</div>'
    : '<div class="field"><label for="wardrobePhoto">'+t("上传单品照片")+'</label><div class="input wardrobe-file">' +
      '<input id="wardrobePhoto" type="file" accept="image/jpeg,image/png,image/webp" aria-describedby="wardrobePhotoName">' +
      '<span class="soft" aria-hidden="true">'+t("选择文件")+'</span>' + fileLabel + '</div></div>'
  const controls = '<fieldset class="wardrobe-fields stack"' + (locked ? ' disabled' : '') + '>' +
    '<div class="field"><label for="wardrobePart">'+t("换装部位")+'</label>' + select('wardrobePart', wardrobeParts.map(s => [s,s]), draft.part) + '</div>' +
    upload + '<div><span id="wardrobeAnalysis" role="status" class="tiny"></span> <span id="wardrobeRetry" hidden>'+button('retryWardrobePhoto','重新识别','','soft',idAttr)+'</span></div>'+
    (!locked?'<div class="field"><label for="wardrobeTarget">'+t('对应的道具资产')+'</label>'+select('wardrobeTarget',[],'')+'</div>':'')+
    '<div class="field"><label for="wardrobeNote">'+t("单品描述或穿戴要求（选填）")+'</label><textarea class="textarea" rows="2" maxlength="500" id="wardrobeNote" placeholder="'+t("例如：米白色帆布鞋，裤脚露出鞋面")+'">' + e(draft.note) + '</textarea></div></fieldset>'
  const action = draft.result ? button('applyWardrobe','应用到角色','check','primary',idAttr)
    : button('runWardrobe',draft.requestId ? '继续查询换装' : draft.failed?'重绘':'生成并应用换装','wand','primary',idAttr + (draft.photo ? '' : ' disabled'))
  dialog(t('角色换装')+' · ' + asset.name, '<div class="stack" id="wardrobeForm">' + photos + controls +
    '<p class="subtle">'+t("16:9 · 2K。用你配置的生成服务生成。")+' '+t('换装完成后，请在对应道具卡片点击「重绘」。')+'</p></div>',
    (locked ? button('resetWardrobe', draft.result ? '重新选单品' : '放弃本次换装', '', 'soft', idAttr) : '') +
    button('close', '关闭') + action, true)
}

  const modal=document.querySelector('#modal')
  function close(){if(modal.open)modal.close()}
  function dialog(title,body,foot='',wide=false){
    modal.className='modal'+(wide?' widemodal':'')
    modal.innerHTML=`<div class="modalhead"><h2 class="modal-title" id="dialog-title">${e(t(title))}</h2>${button('close',icon('close',16),'','iconbtn','aria-label="'+t("关闭")+'"')}</div><div class="modalbody">${body}<div id="dialog-error" role="alert"></div></div>${foot?`<div class="modalfoot">${foot}</div>`:''}`
    modal.setAttribute('aria-labelledby','dialog-title')
    if(!modal.open)modal.showModal()
  }
  function modalError(msg){const el=document.querySelector('#dialog-error');if(el){el.className='error';el.textContent=modal.querySelector('#accountPanel,#projectDeletionNotice')?statusText(msg):statusText(serviceMessage(msg));el.scrollIntoView({block:'nearest'})}}
  // 外语界面：LibTV 目前只有中国站，在连接状态旁说明一句（官方有国际版后站点表加上 intl 就不再显示）
  function accountPanel(account){
    const note=libtvSite({language:currentLanguage()}).chinaOnly?'<p class="tiny" data-libtv-region="cn">'+icon('info',13)+' '+t("LibTV 目前只有中国站（liblib.tv），暂无国际版：登录页和画布以中文为主，需要用中国站账号登录。")+'</p>':''
    return accountState(account)+note
  }
  function accountState(account){
    const state=account?.state
    if(state==='connected')return '<div class="actionrow account-on"><span class="pill green">'+icon('check',14)+' '+t("LibTV 账号已连接")+'</span>'+button('openLibtvSite','打开 LibTV','','soft','title="'+e(t('用系统浏览器打开，和授权 LibTV 账号时是同一个浏览器、同一个登录状态'))+'"')+button('logoutAccount','断开连接','','soft')+'</div>'
    if(state==='confirmLogout')return '<p class="tp-warn">'+icon('info',14)+' '+t("断开后，这台电脑上的 LibTV 登录会退出（包括其他用 LibTV CLI 的地方），需要时重新登录即可。进行中的 LibTV 任务不受影响，但要重新登录后才能取回结果。")+'</p><div class="actionrow">'+button('logoutConfirm','确认断开','','primary')+button('logoutCancel','取消','','soft')+'</div>'
    if(state==='working')return '<p class="row subtle" role="status"><i class="dot-loader"></i>'+t("正在连接 LibTV…")+'</p>'
    if(state==='pending')return '<div class="actionrow"><a class="primary" href="'+e(account.url)+'" target="_blank" rel="noopener noreferrer" data-external>'+t("前往 LibTV 官方授权")+'</a>'+button('checkAccount','检查登录状态','','soft')+'</div><p class="tiny">'+t(account.opened===false?"没能自动打开浏览器，请点上面的按钮，或把授权页链接复制到 Chrome、Edge 等浏览器里打开。":"已用系统浏览器（如 Chrome、Edge）打开 LibTV 授权页，在浏览器里登录后这里会自动连上；没看到浏览器可以点上面的按钮再开一次。")+'</p>'
    return (state==='error'?'<p class="error">'+e(t(account.message))+'</p>':'')+button('loginAccount','登录 LibTV 账号','link','primary')
  }
  function settings(keys,needed='',kind=''){
    const account=`<section><div class="fieldhead"><span>${t("LibTV 个人账号")}</span></div><div class="account-panel" id="accountPanel" aria-live="polite" data-resume="${e(kind)}">${accountPanel(keys.account)}</div></section>`
    const writer=`<div class="field"><div class="fieldhead"><label for="deepseekKey">DeepSeek API Key</label>${link('https://platform.deepseek.com/api_keys','登录 DeepSeek')}</div>${input('deepseekKey','','password','输入用于故事与分镜创作的 API Key')}<label class="input-check"><input type="checkbox" id="rememberWriter" ${keys.rememberWriter?'checked':''}>${t("在此浏览器记住 DeepSeek 密钥")}</label>${keys.writerStorageError?`<p class="subtle">${e(t(keys.writerStorageError))}</p>`:''}</div>`
    const hostWriter=`<div class="field"><div class="fieldhead"><span>${t("文本模型")}</span><span class="pill green">${icon('check',14)} ${t("系统主模型")}</span></div><p class="subtle">${t("故事、分镜、提示词和图片识别都用系统主模型，不需要另填密钥。")} ${t("当前模型：")}<b id="hostModelName">${e(keys.hostModel||t('系统默认'))}</b></p><p class="tiny">${t("如需更换，在「模型配置」页面里更换系统主模型。")}</p></div>`
    dialog('API 配置',`${needed?`<p class="busy">${e(t(needed))}</p>`:''}${keys.hostWriter?hostWriter:writer}<hr class="sep">${account}`,button('close','取消')+button('saveKeys',kind==='film'?'保存并继续':'保存配置','check','primary'))
    if(!keys.hostWriter)document.getElementById('deepseekKey').value=keys.writer
  }
  export function briefPhotoEditor(photo){
    const body='<div class="field"><label for="briefPhotoName">'+t('名称')+'</label><input id="briefPhotoName" class="input" dir="auto" value="'+e(photo.name)+'"></div>'+
      '<div class="field"><label for="briefPhotoDescription">'+t('描述')+'</label><textarea id="briefPhotoDescription" class="textarea" dir="auto" rows="4" placeholder="'+e(t('填写图片描述，留空时自动识别'))+'">'+e(photo.description)+'</textarea></div>'
    dialog(t('编辑图{0}',photo.number),body,button('close','取消')+button('saveBriefPhoto','保存修改','check','primary','data-value="'+e(photo.id)+'"'))
    document.getElementById('briefPhotoName').focus()
  }
  function storyEditor(story,number,seconds){
    const body=`<div class="field"><label for="storyTitle">${t("方案标题")}</label>${input('storyTitle',story.title)}</div>
      <div class="field"><label for="storyAngle">${t("创意方向")}</label><textarea id="storyAngle" class="textarea" rows="2">${e(story.angle)}</textarea></div>
      <div class="field"><label for="storySummary">${t("故事梗概")}</label><textarea id="storySummary" class="textarea" rows="2">${e(story.summary)}</textarea></div>
      <div class="field"><label for="storyScript">${t("脚本正文")}</label><textarea id="storyScript" class="textarea" rows="10">${e(story.script)}</textarea></div>
      <div class="field"><label class="input-check"><input type="checkbox" id="storyKeepNarration" ${story.keepNarration?'checked':''}>${t("旁白照原文使用，AI 生成分镜时不改写")}</label><p class="tiny" id="storyNarrationHint" aria-live="polite"></p></div>`
    dialog(t('编辑方案 {0}',num(number)),body,button('close','取消')+button('saveStory','保存修改','check','primary',`data-value="${e(story.id)}"`),true)
    const script=document.getElementById('storyScript'),keep=document.getElementById('storyKeepNarration'),hint=document.getElementById('storyNarrationHint')
    const original=storyNarrationLines(script.value).join('\n')
    let chosen=false
    function update(){
      // 改过旁白就默认照原文用；用户自己点过勾选框后听用户的
      if(!chosen)keep.checked=!!story.keepNarration||storyNarrationLines(script.value).join('\n')!==original
      const needed=storyNarrationSeconds(script.value)
      hint.textContent=keep.checked&&needed>seconds?t('旁白念完约需 {0} 秒，全片 {1} 秒，可能念不完。建议精简旁白或加长片长。',needed,seconds):''
    }
    script.addEventListener('input',update)
    keep.addEventListener('change',()=>{chosen=true;update()})
    update()
    document.getElementById('storyTitle').focus()
  }
  export function shotEditor(shot,number){
    const direction=shotDirection(shot)
    const textField=(key,label,text)=>`<div class="field"><label for="shot-${key}">${t(label)}</label><textarea id="shot-${key}" class="textarea" rows="2">${e(text)}</textarea></div>`
    const multi=shot.cuts?.length>1
    const cutFields=multi?shot.cuts.map((cut,i)=>`<fieldset class="cut-editor"><legend>${t('镜头 {0}',i+1)} · ${t(i?'硬切':'切入')}</legend>
      <div class="field"><label for="shot-cut-${i}-duration">${t('时长（秒）')}</label><input id="shot-cut-${i}-duration" class="input" type="number" min="1" max="30" step="1" value="${e(cut.duration)}"></div>
      ${['visual','framing','camera'].map(key=>textField('cut-'+i+'-'+key,shotFields[key],cut[key])).join('')}</fieldset>`).join(''):''
    const body=`<div class="formgrid"><div class="field"><label for="shot-title">${t('镜头标题')}</label>${input('shot-title',shot.title)}</div>
      <div class="field"><label for="shot-duration">${t('时长（秒）')}</label><input id="shot-duration" class="input" type="number" min="4" max="30" step="1" value="${e(shot.duration)}"></div></div>`+
      cutFields+Object.entries(shotFields).filter(([key])=>key!=='duration'&&(!multi||!['visual','framing','camera'].includes(key))).map(([key,label])=>textField(key,label,shot[key])).join('')+
      `<details class="shot-direction"><summary>${t('本镜导演调度')}</summary>${Object.entries(directionFields).map(([key,label])=>textField(key,label,direction[key])).join('')}</details>`
    dialog(t('编辑分镜 {0}',num(number)),body,button('close','取消')+button('saveShot','保存修改','check','primary',`data-value="${e(shot.id)}"`),true)
    document.getElementById('shot-title').focus()
  }
  /** 第 02 步「修改字幕」：字幕就是这一镜的对白旁白，改这里配音和成片字幕一起变 */
  export function captionEditor(shot,number,draft){
    const narration=draft.mode==='narration'
    const hint=narration?t('字幕就是这一镜念的旁白：保存后分镜的「对白旁白」、视频提示词里的配音台词和成片字幕一起更新。一个镜头念一句，要在 {0} 秒内念完；清空则这一镜不念旁白。',shot.duration)
      :t('这一镜有角色台词：直接修改整段对白旁白（每行「说话人：台词」）。保存后视频提示词里的配音台词和成片字幕一起更新。')
    const legacy=draft.legacy?`<p class="tiny caption-legacy">${t('第 04 步曾改为：')}<q>${e(draft.legacy)}</q> ${button('useLegacyCaption','用这句','undo','soft',`data-value="${e(draft.legacy)}"`)}</p>`:''
    const filmed=shot.sample||shot.job||shot.video||shot.mediaKey?`<p class="hint">${t('这一镜已经生成过视频。旁白是视频里直接念的，改了字幕后需要重新生成这一镜，声音才会跟着变。')}</p>`:''
    const body=`<p class="tiny">${hint}</p>${legacy}<div class="field"><label for="shot-caption">${t(narration?'字幕（旁白）':'对白旁白')}</label><textarea id="shot-caption" class="textarea" rows="${narration?2:4}" maxlength="400">${e(draft.text)}</textarea></div>${filmed}`
    dialog(t('修改字幕 · 镜头 {0}',num(number)),body,button('close','取消')+button('saveCaption','保存字幕','check','primary',`data-value="${e(shot.id)}"`))
    document.getElementById('shot-caption').focus()
  }
  function projects(list,current){
    const rows=[...list].sort((a,b)=>b.updated-a.updated).map(p=>{
      const name=projectName(p,t('未命名创意')),idAttr=`data-value="${e(p.id)}"`
      const open=button('openProject',p.id===current?'当前项目':'打开','','soft',idAttr)
      const remove=button('deleteProject','删除','','soft project-delete',idAttr+` aria-label="${e(t('删除项目「{0}」',name))}"`)
      return `<div class="project"><div class="project-text"><b dir="auto">${e(name)}</b><p class="tiny">${e(t(stages[p.stage]))} · ${e(durationText(p.duration,t))} · ${new Date(p.updated).toLocaleDateString(currentLanguage())}</p></div><div class="project-actions">${open}${remove}</div></div>`
    })
    const body=rows.length?`<div class="stack">${rows.join('')}</div><p class="next-step">${t('项目保存在当前浏览器中。')}</p>`:`<p class="muted-text">${t('暂无项目。')}</p>`
    dialog('我的项目',body,button('newProject','新建项目','plus','primary'))
  }
  export function deleteProjectDialog(project,deleting=false){
    const name=projectName(project,t('未命名创意'))
    const body=`<p class="muted-text" id="projectDeletionNotice">${e(t('将永久删除项目「{0}」及其本地素材。关联的 LIBtv 画布将移入 LIBtv 回收站。',name))}</p>`
    const idAttr=`data-value="${e(project.id)}"`
    const actions=deleting?`<span class="row subtle" role="status"><i class="dot-loader"></i>${t('正在删除项目…')}</span>`:
      button('projects','取消')+button('confirmDeleteProject','确认删除','','soft confirm-delete',idAttr)
    dialog('删除项目',body,actions)
    if(deleting)modal.querySelector('[data-action="close"]').disabled=true
    else modal.querySelector('[data-action="projects"]').focus()
  }
  /** 招牌 / 画面文字（如公司名称）：生成或重绘这项资产时按原样写在招牌、标牌上 */
  function signTextField(a){
    return `<div class="field"><label for="assetSignText">${t('招牌文字（如公司名称）')}</label>${input('assetSignText',a?.signText||'','text','例如公司名称、店名；不需要文字就留空')}<p class="tiny">${t('填写后，生成或重绘这项资产时会把这段文字原样写在招牌、标牌或门头上。')}</p></div>`
  }
  function assetEditor(p,a,upload,adding,category){
    const type=adding?category:a.type
    const field=(id,title,value,required=false)=>{
      const label='<label for="'+id+'">'+t(title)+'</label>'
      const refine=id==='assetStyle'&&type==='scene'&&!upload
      const head=refine?'<div class="fieldhead">'+label+button('refineSceneStyle','细化视觉风格','wand','soft')+'</div>':label
      return `<div class="field">${head}<textarea id="${id}" class="textarea" ${refine?'rows="7"':''} ${required?'required':''}>${e(value)}</textarea></div>`
    }
    const selectType=select('assetType',Object.entries(types),type)
    const shotIds=a?.shotIds||p.shots.map(s=>s.id)
    const recognition='<div id="assetPhotoAnalysis" class="actionrow" hidden><span class="tiny" role="status"></span>'+button('retryAssetPhoto','重新识别','','soft','hidden')+'</div>'
    dialog(adding?'新增图片资产':upload?'替换资产图片':'编辑资产',`${adding?`<div class="field"><label for="assetType">${t("资产类别")}</label>${selectType}</div>`:''}${upload?`<div class="field"><label for="uploadImage">${t("本地图片")}</label><input class="input" id="uploadImage" type="file" accept="image/jpeg,image/png,image/webp"><p class="tiny">${t("JPG、PNG 或 WebP，将按原比例置入 16:9 参考图。")}</p>${recognition}</div>`:''}<div class="field"><label for="assetName">${t("名称")}</label>${input('assetName',a?.name||'','text','为这项资产命名')}</div>${adding||type==='prop'||type==='scene'?signTextField(a):''}${field('assetDescription',upload?'新图片的视觉描述':'描述',a?.description,true)}${field('assetDetails',detailLabels[type],a?.details)}${field('assetStyle','视觉风格',a?.style)}<div class="field"><div class="label">${t("关联分镜")}</div>${p.shots.map((s,i)=>`<label class="input-check"><input type="checkbox" name="shotLink" value="${e(s.id)}" ${shotIds.includes(s.id)?'checked':''}>${t('镜头 {0}',num(i+1))}</label>`).join('')}</div>${upload?'':`<details><summary>${t("固定构图规范")}</summary><p class="prompt">${e(currentLanguage()==='zh-CN'?rules[type]:t('图像规则：'+types[type]))}</p></details>`}`,button('close','取消')+button('saveAsset','保存资产','check','primary'))
  }

export {modal,close,dialog,modalError,settings,projects,assetEditor,accountPanel,storyEditor}

