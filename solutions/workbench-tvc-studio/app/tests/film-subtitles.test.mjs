import test from 'node:test'
import assert from 'node:assert/strict'
import {autoCaption,exportCaptions,setSubtitleOption,subtitleSettings} from '../public/film-subtitles.mjs'

const shot=(id,voiceover,duration=5)=>({id,title:id,visual:'画面',framing:'中景',lighting:'自然光',voiceover,sound:'环境声',camera:'固定',duration})
const project=()=>({brief:'商业物业招商广告',assets:[],shots:[shot('s1','旁白：旺铺亮新颜，好运到门前。'),shot('s2','无对白'),shot('s3','旁白：即租即营业。',4)]})

test('字幕默认开、白字描边；每镜取这一镜要念的旁白，没有旁白的镜头为空',()=>{
  const p=project()
  assert.deepEqual(subtitleSettings(p),{enabled:true,style:'clean'})
  assert.equal(autoCaption(p,p.shots[0]),'旺铺亮新颜，好运到门前。')
  assert.equal(autoCaption(p,p.shots[1]),'')
  const {style,captions}=exportCaptions(p)
  assert.equal(style,'clean')
  assert.deepEqual([...captions.values()],['旺铺亮新颜，好运到门前。','','即租即营业。'])
})

test('字幕永远和配音念的一致：旧版第 04 步手改的字幕不再烧进成片',()=>{
  // 2026-12-14：手改的字幕和配音念的对不上 —— 字幕改为只在第 02 步改对白旁白
  const p=project()
  p.subtitles={edits:{s1:{source:'旺铺亮新颜，好运到门前。',text:'另写的一句'}}}
  assert.equal(exportCaptions(p).captions.get('s1'),'旺铺亮新颜，好运到门前。')
  p.shots[0].voiceover='旁白：好铺位，等你来。'
  assert.equal(exportCaptions(p).captions.get('s1'),'好铺位，等你来。')
})

test('关掉字幕时导出不带字幕；样式只接受三种',()=>{
  const p=project()
  setSubtitleOption(p,'style','pop')
  setSubtitleOption(p,'style','rainbow')
  assert.equal(subtitleSettings(p).style,'pop')
  setSubtitleOption(p,'enabled',false)
  const off=exportCaptions(p)
  assert.equal(off.style,'')
  assert.ok([...off.captions.values()].every(text=>text===''))
  setSubtitleOption(p,'enabled',true)
  assert.equal(p.subtitles.enabled,undefined)
})
