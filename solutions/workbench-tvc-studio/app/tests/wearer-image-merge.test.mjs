import test from 'node:test'
import assert from 'node:assert/strict'
import {lookSignature,lookStatus} from '../public/character-looks.mjs'

const indexedDB=Object.getOwnPropertyDescriptor(globalThis,'indexedDB')
if(!indexedDB)Object.defineProperty(globalThis,'indexedDB',{configurable:true,value:{open:()=>({})}})
const {mergeProjectImages}=await import('../public/projects.mjs')
if(!indexedDB)delete globalThis.indexedDB

const original={id:'brief-ref-coat',type:'prop',custom:true,name:'羽绒服',shotIds:['s1'],url:'uploaded-coat'}
const actor={id:'actor',type:'character',name:'陈静',url:'previous-sheet',imageRevision:'before',imageUpdatedAt:10,shotIds:['s1']}
const draft=()=>({id:'same',assetSetId:'inventory',shots:[],assets:[structuredClone(actor),structuredClone(original)]})
const bind=p=>Object.assign(p.assets[0],{look:{identity:'陈静',state:'佩戴上衣',order:1,wearableIds:[original.id]},lookRefreshRequired:true,wearableBindingAt:20})
const late=p=>Object.assign(p.assets[0],{url:'unsigned-late-result',imageRevision:'unsigned',imageUpdatedAt:30})

test('an unsigned image landing in another tab cannot replace the previously retained character sheet',()=>{
  const current=draft(),stale=draft()
  bind(current);late(stale)
  mergeProjectImages(current,stale)
  assert.equal(current.assets[0].url,'previous-sheet')
  assert.equal(lookStatus(current.assets[0],current.assets),'需要重绘')
  mergeProjectImages(stale,current)
  assert.equal(stale.assets[0].url,'previous-sheet')
  assert.equal(lookStatus(stale.assets[0],stale.assets),'需要重绘')
})

test('the other tab can adopt a photo rendered from the current upload but cannot approve a stale receipt',()=>{
  const local=draft(),stored=draft(),role=bind(stored)
  const signature=lookSignature(role,stored.assets)
  Object.assign(role,{url:'bound-render',imageRevision:'fresh',imageUpdatedAt:30,lookMatch:{signature,approved:false}})
  delete role.lookRefreshRequired
  mergeProjectImages(local,stored)
  assert.equal(local.assets[0].url,role.url)
  assert.equal(lookStatus(local.assets[0],local.assets),'待核对穿搭')
  const stale=structuredClone(stored)
  Object.assign(stale.assets[0],{url:'other-render',imageRevision:'older-reference',imageUpdatedAt:40,lookMatch:{signature:'outdated',approved:true}})
  mergeProjectImages(local,stale)
  assert.equal(local.assets[0].url,role.url)
  assert.equal(lookStatus(local.assets[0],local.assets),'待核对穿搭')
})
