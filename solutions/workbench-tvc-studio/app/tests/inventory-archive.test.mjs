import assert from 'node:assert/strict'
import test from 'node:test'
import {archiveRemovedAssets,mergeInventoryArchive,restoreInventoryAsset} from '../public/inventory-archive.mjs'
import {assetText} from '../public/templates.mjs'

function setup(){
  const asset={id:'prop',name:'旧铜铃',type:'prop',description:'用户补写的小篆刻字。',details:'苔绿铜锈。',style:'侧光。',
    shotIds:['s1','s2'],closeups:[{shotId:'s2',part:'铃身'}],shotInteractions:{s1:'轻摆',s2:'静置'},referenceIds:['brief-ref-original']}
  asset.original=assetText({...asset,description:'铜铃。'})
  return {asset,project:{id:'project',assetSetId:'set-1',shots:[{id:'s1'},{id:'s2'}],assets:[]}}
}

test('duplicate removals and repeated restores preserve a single snapshot of a hand-edited unrendered asset',()=>{
  const {asset,project}=setup()
  archiveRemovedAssets(project,[asset,structuredClone(asset)])
  const key=project.inventoryArchive[0].key
  const restored=restoreInventoryAsset(project,key)
  assert.equal(restoreInventoryAsset(project,key),undefined)
  assert.equal(restored.description,asset.description)
  assert.deepEqual(restored.referenceIds,asset.referenceIds)
  project.assets=[]
  archiveRemovedAssets(project,[restored])
  assert.equal(project.inventoryArchive.length,1)
  restored.details='后续人工修改的刻字。'
  archiveRemovedAssets(project,[restored])
  assert.equal(project.inventoryArchive.length,2)
  assert.equal(project.inventoryArchive[0].asset.details,'苔绿铜锈。')
})

test('later active assets with the same ID are retained and the old photo, original and image task can be restored',()=>{
  const {asset,project}=setup()
  Object.assign(asset,{url:'source.png',custom:true,job:{id:'paid-image-task',channel:'libtv'},wardrobeDraft:{photo:'garment.png'}})
  archiveRemovedAssets(project,[asset])
  project.assetSetId='different-cut'
  project.assets=[{id:asset.id,name:'新铜铃',url:'new.png'}]
  const restored=restoreInventoryAsset(project,project.inventoryArchive[0].key)
  assert.notEqual(restored.id,asset.id)
  assert.equal(project.assets[0].url,'new.png')
  assert.equal(restored.url,'source.png')
  assert.equal(restored.original,asset.original)
  assert.deepEqual(restored.wardrobeDraft,asset.wardrobeDraft)
  assert.deepEqual(restored.job,asset.job)
  assert.deepEqual(restored.shotIds,[])
  assert.deepEqual(restored.shotInteractions,{})
  assert.deepEqual(project.inventoryArchive[0].asset.shotIds,['s1','s2'])
})

test('saving a stale tab retains the archived sources and merges without duplicating records',()=>{
  const {asset,project}=setup(), stale=structuredClone(project)
  archiveRemovedAssets(project,[asset])
  mergeInventoryArchive(stale,project)
  mergeInventoryArchive(stale,project)
  assert.deepEqual(stale.inventoryArchive,project.inventoryArchive)
  const other={id:'other'}
  mergeInventoryArchive(other,project)
  assert.equal(other.inventoryArchive,undefined)
})
