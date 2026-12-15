import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import {MODEL_SETUP_MESSAGE,isModelSetupError} from '../public/model-setup.mjs'
import {OWN_NOT_READY} from '../local/own-media.mjs'
import {serviceMessage} from '../public/display-copy.mjs'

const require=createRequire(import.meta.url)

test('「还没配置模型」在本机服务、qiye-app 生成服务和页面里是同一句', ()=>{
  assert.equal(OWN_NOT_READY,MODEL_SETUP_MESSAGE)
  assert.equal(require('../../src/main/media-gateway.cjs').ARK_NOT_READY,MODEL_SETUP_MESSAGE)
  assert.ok(isModelSetupError('图片任务未能开始：'+MODEL_SETUP_MESSAGE))
  assert.ok(!isModelSetupError('图片生成失败。'))
  assert.ok(isModelSetupError('请先在「模型配置」里给图片、视频配置自有模型（豆包 Seedream / Seedance）'),'认得旧版本存进项目的那句')
})

test('这句不点名某一家服务商，过页面文案清理后原样显示', ()=>{
  assert.doesNotMatch(MODEL_SETUP_MESSAGE,/豆包|seedream|seedance|火山|byteplus/i)
  assert.equal(serviceMessage(MODEL_SETUP_MESSAGE),MODEL_SETUP_MESSAGE)
})

test('没配置模型时资产不标成「生成失败，请重绘」，提示带「去模型配置」', ()=>{
  const studio=readFileSync(new URL('../public/studio.mjs',import.meta.url),'utf8')
  assert.match(studio,/if\(isModelSetupError\(err\.message\)\)\{setupError=err;[^}]*break\}\s*asset\.error=err\.message/)
  const view=readFileSync(new URL('../public/view.mjs',import.meta.url),'utf8')
  assert.equal((view.match(/isModelSetupError\([^)]*\)\?[^:]*data-action=\\?"settings\\?"/g)||[]).length,2)
})

test('因没配置模型失败的资产显示「待生成」，卡片上不留过时的配置提示（配好后提示就不对了）', async()=>{
  const {assetImageStatus}=await import('../public/asset-images.mjs')
  assert.equal(assetImageStatus({error:'请先在「模型配置」里给图片、视频配置自有模型（豆包 Seedream / Seedance）'}),'待生成')
  assert.equal(assetImageStatus({error:'图片生成失败。'}),'生成失败，请点击「重绘」')
})

test('资产卡片不显示过时的「没配置模型」说明', ()=>{
  const view=readFileSync(new URL('../public/view.mjs',import.meta.url),'utf8')
  assert.match(view,/asset\.error&&!active&&!isModelSetupError\(asset\.error\)/)
})
