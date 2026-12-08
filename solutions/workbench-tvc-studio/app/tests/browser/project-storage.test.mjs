import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFile} from 'node:fs/promises'
import {verifiedMarkRegionVersion} from '../../public/brief-product.mjs'

// Run with Playwright available on the Node module path. Both tabs use the
// browser's real IndexedDB in an isolated context, with no external requests.
const require=createRequire(import.meta.url)
let chromium
try{({chromium}=require('playwright'))}catch(error){if(error.code!=='MODULE_NOT_FOUND')throw error}

async function openProjectTabs(t){
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL})
  t.after(()=>browser.close())
  const context=await browser.newContext()
  const origin='http://localhost:47833'
  await context.route(origin+'/**',async route=>{
    const path=new URL(route.request().url()).pathname
    if(path==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Storage test</title>'})
    if(!/^\/[a-z-]+\.mjs$/.test(path))return route.abort()
    const body=await readFile(new URL('../../public'+path,import.meta.url),'utf8')
    return route.fulfill({contentType:'application/javascript',body})
  })
  const first=await context.newPage(),stale=await context.newPage()
  await Promise.all([first.goto(origin),stale.goto(origin)])
  return {first,stale}
}

test('a stale tab keeps the observed appearance of the saved image and cannot restore an old observation after a redraw',{skip:!chromium},async t=>{
  const {first,stale}=await openProjectTabs(t)
  const id=await first.evaluate(async()=>{
    const {fresh,saveProject}=await import('/projects.mjs')
    const p=fresh()
    p.shots=['car-shot','next','ending'].map(id=>({id,review:{prompt:id}}))
    p.assets=[{id:'car',type:'prop',name:'车',description:'红车',details:'双门',style:'写实',shotIds:['car-shot'],url:'old',imageRevision:'1',imageUpdatedAt:1,appearanceUpdatedAt:1}]
    await saveProject(p)
    return p.id
  })
  await stale.evaluate(async id=>{window.draft=await (await import('/projects.mjs')).getProject(id)},id)
  await first.evaluate(async id=>{
    const {getProject,saveProject}=await import('/projects.mjs')
    const {recordVideoPhotoObservation}=await import('/asset-appearance.mjs')
    const p=await getProject(id)
    recordVideoPhotoObservation(p.assets[0],'1',{description:'白色双门汽车。'})
    await saveProject(p)
  },id)
  assert.deepEqual(await stale.evaluate(async()=>{
    await (await import('/projects.mjs')).saveProject(window.draft)
    const observed=(await import('/asset-appearance.mjs')).currentVideoAppearance(window.draft.assets[0]).description
    return [observed,...window.draft.shots.map(shot=>shot.review?.prompt??null)]
  }),['白色双门汽车。',null,null,'ending'])
  await first.evaluate(async id=>{
    const {getProject,saveProject}=await import('/projects.mjs')
    const {recordAppearanceChange}=await import('/asset-appearance.mjs')
    const p=await getProject(id),old=p.assets[0],next={...old,url:'redraw',imageRevision:'2',imageUpdatedAt:2,shotIds:['ending']}
    recordAppearanceChange(next,old);p.assets[0]=next
    await saveProject(p)
  },id)
  assert.deepEqual(await stale.evaluate(async()=>{
    await (await import('/projects.mjs')).saveProject(window.draft)
    const a=window.draft.assets[0]
    const {needsVideoPhotoObservation,previousAssetAppearances}=await import('/asset-appearance.mjs')
    return [a.imageRevision,needsVideoPhotoObservation(a),previousAssetAppearances(a).some(text=>text.includes('白色双门汽车')),a.shotIds,window.draft.shots.at(-1).review??null]
  }),['2',true,true,['ending'],null])
})

test('a stale tab reuses mark boxes only for the same original product or garment photograph',async()=>{
  const descriptor=Object.getOwnPropertyDescriptor(globalThis,'indexedDB')
  if(!descriptor)Object.defineProperty(globalThis,'indexedDB',{configurable:true,value:{open:()=>({})}})
  let merge
  try{({mergeProjectImages:merge}=await import('../../public/projects.mjs?mark-regions-unit'))}
  finally{if(!descriptor)delete globalThis.indexedDB}
  const region={kind:'logo',label:'肩带金色徽标',box:[.24,.12,.29,.18]}
  const local={id:'p',assetSetId:'set',shots:[],briefPhotos:[{id:'pic',kind:'product',url:'brief-photo'}],assets:[
    {id:'watch',type:'prop',custom:true,imageRevision:'2',url:'padded',markPhoto:{image:'original-watch'}},
    {id:'dress',type:'prop',imageRevision:'3',url:'rendered',garmentReference:{photo:'original-dress'}}
  ]}
  const saved=structuredClone(local)
  saved.briefPhotos[0].markRegions=[region]
  saved.assets[0].markPhoto.markRegions=[]
  saved.assets[1].garmentReference.markRegions=[region]
  merge(local,saved)
  assert.deepEqual(local,saved)
  for(const document of [saved.briefPhotos[0],saved.assets[0].markPhoto,saved.assets[1].garmentReference]){
    document.markRegionVersion=verifiedMarkRegionVersion
    document.markRegions=[region,{kind:'text',label:'下部编号',box:[.3,.6,.5,.7]}]
  }
  merge(local,saved)
  assert.deepEqual(local,saved)
  // A tab with an older "no logo" result must pick up its corrected review
  // even though both went through the same pixel-certification version.
  saved.briefPhotos[0].markReviewedAt=20
  local.briefPhotos[0].markRegions=[]
  local.briefPhotos[0].markReviewedAt=10
  const generated={id:'buds',type:'prop',imageRevision:'rev1',url:'image.png'}
  local.assets.push({...generated})
  saved.assets.push({...generated,stillMarkPhoto:{url:'image.png',revision:'rev1',markReviewedAt:20,
    markRegionVersion:verifiedMarkRegionVersion,markRegions:[region],pixels:'current product pixels'}})
  merge(local,saved)
  assert.deepEqual(local,saved)
  local.briefPhotos[0].markReviewedAt=30
  local.briefPhotos[0].markRegions=[region]
  local.assets[2].imageRevision='rev2'
  delete local.assets[2].stillMarkPhoto
  merge(local,saved)
  assert.equal(local.briefPhotos[0].markRegions.length,1)
  assert.equal(local.assets[2].stillMarkPhoto,undefined)
  local.briefPhotos[0]={...local.briefPhotos[0],url:'another-brief-photo'}
  delete local.briefPhotos[0].markRegions
  local.assets[0].markPhoto={image:'another-watch'}
  local.assets[1].garmentReference={photo:'another-dress'}
  merge(local,saved)
  assert.equal(local.briefPhotos[0].markRegions,undefined)
  assert.equal(local.assets[0].markPhoto.markRegions,undefined)
  assert.equal(local.assets[1].garmentReference.markRegions,undefined)
  local.assets[0].wearableCategory='手表'
  Object.assign(saved.assets[0],{name:'星河 R3',descriptionSource:'photo',imageRevision:'4',imageUpdatedAt:10,markPhoto:{image:'replacement'}})
  merge(local,saved)
  assert.equal(local.assets[0].name,'星河 R3')
  assert.equal(local.assets[0].wearableCategory,undefined)
})

test('storyboard receipts preserve the newest authorized take, terminal video and local edits',async()=>{
  const descriptor=Object.getOwnPropertyDescriptor(globalThis,'indexedDB')
  if(!descriptor)Object.defineProperty(globalThis,'indexedDB',{configurable:true,value:{open:()=>({})}})
  let merge
  try{({mergeStoryboardReceipts:merge}=await import('../../public/projects.mjs?receipt-unit'))}
  finally{if(!descriptor)delete globalThis.indexedDB}
  const project={id:'p',assetSetId:'assets',shotsStory:'story',shotsStoryContent:'cut',shots:[{id:'s',review:{prompt:'用户修改'},visual:'本地取景'}]}
  const saved=structuredClone(project),shot=project.shots[0],remote=saved.shots[0]
  remote.visual='旧取景'
  remote.storyboardRun={videoId:'v',frameId:'f',signature:'sig',startedAt:5,updatedAt:9,phase:'complete',previousSampleId:'old'}
  remote.sample={id:'v',frameId:'f',state:'done',checkedAt:11}
  remote.video={taskId:'v',mode:'magi-2'}
  remote.mediaKey='p/s/v'
  remote.sourceDuration=5
  shot.sample={id:'old',state:'done'}
  assert.deepEqual(merge(project,saved),[shot])
  assert.equal(shot.sample.state,'done')
  assert.equal(shot.mediaKey,'p/s/v')
  assert.equal(shot.sourceDuration,5)
  assert.equal(shot.visual,'本地取景')
  assert.deepEqual(merge(project,saved),[])
  remote.sample={...remote.sample,state:'submitted',checkedAt:99}
  assert.deepEqual(merge(project,saved),[])
  remote.storyboardRun={...remote.storyboardRun,videoId:'older',startedAt:1,updatedAt:20}
  assert.deepEqual(merge(project,saved),[])
  assert.equal(shot.storyboardRun.videoId,'v')
  remote.storyboardRun={...remote.storyboardRun,videoId:'next',startedAt:12,signature:'edited'}
  remote.sample={id:'next',frameId:'f',state:'submitted'}
  shot.sample={id:'unrelated-take',state:'checking'}
  assert.equal(merge(project,saved).length,1)
  assert.equal(shot.sample.id,'unrelated-take')
  assert.equal(shot.mediaKey,'p/s/v')
  for(const change of [{id:'other'},{assetSetId:'new'},{shotsStory:'other'},{shotsStoryContent:'recreated'}]){
    const other={...project,...change,shots:[{id:'s'}]}
    assert.deepEqual(merge(other,saved),[])
  }
  assert.deepEqual(merge({...project,shots:[{id:'rebuilt'}]},saved),[])
  assert.deepEqual(merge({...project,inventoryReviewed:false,shots:[{id:'s'}]},saved),[])
  const pending={videoId:'current',frameId:'frame',sourceSignature:'source',signature:'before',startedAt:30,updatedAt:30,phase:'draw'}
  shot.storyboardRun={...pending}
  remote.storyboardRun={...pending,unboundSignature:'before',signature:'after',updatedAt:32,binding:{sourceSignature:'source',assetIds:['product']}}
  assert.deepEqual(merge(project,saved),[shot])
  assert.deepEqual(shot.storyboardRun.binding.assetIds,['product'])
  remote.storyboardRun={...pending,updatedAt:33}
  assert.deepEqual(merge(project,saved),[])
})

test('an old tab autosaving its edit retains the accepted storyboard run and its finished video in IndexedDB',{skip:!chromium},async t=>{
  const {first,stale}=await openProjectTabs(t)
  const id=await first.evaluate(async()=>{
    const {fresh,saveProject}=await import('/projects.mjs')
    const project=fresh()
    project.shots=[{id:'s',review:{prompt:'通过'}}]
    await saveProject(project)
    return project.id
  })
  await stale.evaluate(async id=>{window.draft=await (await import('/projects.mjs')).getProject(id)},id)
  await first.evaluate(async id=>{
    const {getProject,saveProject}=await import('/projects.mjs')
    const p=await getProject(id)
    Object.assign(p.shots[0],{storyboardRun:{startedAt:1,updatedAt:3,signature:'frame',frameId:'f',videoId:'v',phase:'complete',
      planVersion:2,stillPrompt:'9:16 竖幅，哑光衣面在侧光下呈现细密绗缝。'},
      sample:{id:'v',frameId:'f',state:'done'},video:{taskId:'v'},mediaKey:id+'/s/v'})
    await saveProject(p)
  },id)
  assert.deepEqual(await stale.evaluate(async()=>{
    const {saveProject,getProject}=await import('/projects.mjs')
    window.draft.shots[0].title='另一窗口所写的新标题'
    await saveProject(window.draft)
    const {storyboardRun,sample,video,title}= (await getProject(window.draft.id)).shots[0]
    return [storyboardRun.phase,storyboardRun.stillPrompt,sample.state,video.taskId,title]
  }),['complete','9:16 竖幅，哑光衣面在侧光下呈现细密绗缝。','done','v','另一窗口所写的新标题'])
})

test('deleting one project cleans its full media namespace and fences stale writes in other tabs',{skip:!chromium},async t=>{
  const {first,stale}=await openProjectTabs(t)
  await first.evaluate(async()=>{
    const {saveProject,saveMedia,fresh}=await import('/projects.mjs')
    for(const id of ['project','project-2']){
      await saveProject({...fresh(),id})
      for(const suffix of ['old-shot/take','audio/music','audio/narration/timeline-v1-20']){
        await saveMedia(id+'/'+suffix,new Blob([id],{type:'text/plain'}))
      }
    }
  })
  await stale.evaluate(async()=>{
    window.staleDraft=await (await import('/projects.mjs')).getProject('project')
  })
  await first.evaluate(async()=>{
    const {deleteProject}=await import('/projects.mjs')
    await deleteProject('project')
    await deleteProject('project')
  })
  const codes=await stale.evaluate(async()=>{
    const {saveProject,saveMedia}=await import('/projects.mjs')
    const attempts=[saveProject(window.staleDraft),saveMedia('project/shot/late',new Blob(['stale']))]
    return (await Promise.allSettled(attempts)).map(entry=>entry.reason?.code)
  })
  assert.deepEqual(codes,['PROJECT_DELETED','PROJECT_DELETED'])
  assert.deepEqual(await first.evaluate(async()=>{
    const {getProject,listProjects,getMedia}=await import('/projects.mjs')
    const keys=['old-shot/take','audio/music','audio/narration/timeline-v1-20','shot/late']
    const removed=await Promise.all(keys.map(k=>getMedia('project/'+k)))
    const untouched=await Promise.all(keys.slice(0,3).map(async k=>(await getMedia('project-2/'+k)).text()))
    return {missing:!(await getProject('project')),listed:(await listProjects()).map(p=>p.id),clean:removed.every(b=>b===undefined),untouched}
  }),{missing:true,listed:['project-2'],clean:true,untouched:Array(3).fill('project-2')})
  // Simulate a delayed write from code loaded before project deletion existed.
  // Such tabs only knew about the projects store and never checked a marker.
  await stale.evaluate(()=>new Promise((resolve,reject)=>{
    const conn=indexedDB.open('frame-studio-projects',1)
    conn.onsuccess=()=>{
      const tx=conn.result.transaction('projects','readwrite')
      tx.objectStore('projects').put(window.staleDraft)
      tx.oncomplete=()=>{conn.result.close();resolve()}
      tx.onabort=()=>reject(tx.error)
    }
    conn.onerror=()=>reject(conn.error)
  }))
  assert.deepEqual(await first.evaluate(async()=>{
    const {getProject,listProjects}=await import('/projects.mjs')
    return [!!(await getProject('project')),(await listProjects()).map(p=>p.id)]
  }),[false,['project-2']])
})
