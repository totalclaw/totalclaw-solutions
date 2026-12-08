import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {DEFAULT_LIBTV_REGION,LIBTV_SITES,canvasUrl,isLibtvSiteUrl,libtvSite,preferredRegion} from '../public/libtv-site.mjs'
import en from '../public/i18n/en.mjs'
import tr from '../public/i18n/tr.mjs'
import ar from '../public/i18n/ar.mjs'
import ms from '../public/i18n/ms.mjs'
import vi from '../public/i18n/vi.mjs'

const foreign=['en','tr','ar','ms','vi']
// 假想的国际版只用来测选择逻辑，不代表真实地址
const withIntl={...LIBTV_SITES,intl:{id:'intl',web:'https://intl.example',api:'https://api.intl.example',mcp:'https://mcp.intl.example/mcp',language:'en',domains:['intl.example']}}

test('UI language picks the wanted LibTV region: Chinese → cn, every other UI language → intl',()=>{
  for(const language of ['zh-CN','zh','zh-TW','ZH_cn',undefined,''])assert.equal(preferredRegion(language),'cn',String(language))
  for(const language of foreign)assert.equal(preferredRegion(language),'intl',language)
})

test('only the verified China site is in the table; Chinese UI is unchanged and shows no note',()=>{
  assert.deepEqual(Object.keys(LIBTV_SITES),['cn'])
  assert.equal(DEFAULT_LIBTV_REGION,'cn')
  const site=libtvSite({language:'zh-CN'})
  assert.equal(site.id,'cn')
  assert.equal(site.web,'https://www.liblib.tv')
  assert.equal(site.api,'https://api.liblib.tv')
  assert.equal(site.mcp,'https://mcp.liblib.tv/mcp')
  assert.equal(site.language,'zh')
  assert.equal(site.chinaOnly,false)
  assert.equal(libtvSite().id,'cn')
})

test('foreign UI languages fall back to the China site and flag it, since LibTV has no international site',()=>{
  for(const language of foreign){
    const site=libtvSite({language})
    assert.equal(site.id,'cn',language)
    assert.equal(site.wanted,'intl',language)
    assert.equal(site.chinaOnly,true,language)
    assert.equal(site.api,'https://api.liblib.tv',language)
  }
})

test('once an intl entry exists, foreign UIs switch to it automatically and Chinese stays on cn',()=>{
  for(const language of foreign){
    const site=libtvSite({language,sites:withIntl})
    assert.equal(site.id,'intl',language)
    assert.equal(site.chinaOnly,false,language)
  }
  assert.equal(libtvSite({language:'zh-CN',sites:withIntl}).id,'cn')
})

test('a manual override wins only when it names a region in the table',()=>{
  assert.equal(libtvSite({language:'en',override:'cn',sites:withIntl}).id,'cn')
  assert.equal(libtvSite({language:'en',override:'cn',sites:withIntl}).forced,true)
  assert.equal(libtvSite({language:'en',override:'cn',sites:withIntl}).chinaOnly,true)
  assert.equal(libtvSite({language:'zh-CN',override:' INTL ',sites:withIntl}).id,'intl')
  // Unknown values, hosts and non-strings are ignored rather than trusted.
  for(const override of ['intl','https://evil.example','toString','__proto__',42,null]){
    const site=libtvSite({language:'en',override})
    assert.equal(site.id,'cn',String(override))
    assert.equal(site.forced,false,String(override))
  }
  assert.equal(libtvSite({language:'en',override:'jp',sites:withIntl}).id,'intl')
})

test('canvas links and the built-in browser allowlist come from the table',()=>{
  const cn=libtvSite()
  assert.equal(canvasUrl(cn,'abc 1'),'https://www.liblib.tv/canvas?projectId=abc%201')
  assert.equal(canvasUrl(cn),'https://www.liblib.tv/')
  for(const url of ['https://www.liblib.tv/canvas?projectId=1','https://liblib.tv/','https://libtv-res.liblib.art/x.png','https://liblibai-web-static.liblib.cloud/a.js'])assert.equal(isLibtvSiteUrl(url),true,url)
  for(const url of ['http://www.liblib.tv/','https://liblib.tv.evil.example/','https://evilliblib.tv/','https://intl.example/','not a url',''])assert.equal(isLibtvSiteUrl(url),false,url)
  assert.equal(isLibtvSiteUrl('https://intl.example/',withIntl),true)
})

test('the China-only note is translated into every foreign UI language',()=>{
  const source=readFileSync(new URL('../public/dialogs.mjs',import.meta.url),'utf8')
  const key=/t\("(LibTV 目前只有中国站[^"]+)"\)/.exec(source)?.[1]
  assert.ok(key)
  for(const [code,table] of Object.entries({en,tr,ar,ms,vi})){
    assert.equal(typeof table[key],'string',code)
    assert.match(table[key],/liblib\.tv/,code)
  }
})

test('server code takes LibTV hosts from the site table instead of hard-coding them',()=>{
  for(const file of ['../local/libtv.mjs','../local/magi-video.mjs','../local/canvas-projects.mjs','../public/host-browser.mjs','../public/studio.mjs','../public/tool-pages.mjs']){
    const source=readFileSync(new URL(file,import.meta.url),'utf8')
    assert.doesNotMatch(source,/https:\/\/(?:www|api)\.liblib\.tv/,file)
  }
})

test('the local server honours LIBTV_REGION only for regions in the table',async()=>{
  const {serverLibtvSite}=await import('../local/magi-video.mjs')
  const saved=process.env.LIBTV_REGION
  try{
    delete process.env.LIBTV_REGION
    assert.equal(serverLibtvSite().api,'https://api.liblib.tv')
    process.env.LIBTV_REGION='CN'
    assert.equal(serverLibtvSite().forced,true)
    process.env.LIBTV_REGION='https://evil.example'
    assert.equal(serverLibtvSite().api,'https://api.liblib.tv')
    assert.equal(serverLibtvSite().forced,false)
  }finally{
    if(saved===undefined)delete process.env.LIBTV_REGION
    else process.env.LIBTV_REGION=saved
  }
})
