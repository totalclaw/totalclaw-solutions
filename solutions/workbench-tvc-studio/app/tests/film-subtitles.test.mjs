import test from 'node:test'
import assert from 'node:assert/strict'
import {autoCaption,exportCaptions,filmSrt,resetSubtitles,setShotCaption,setSubtitleOption,shotCaption,subtitleSettings} from '../public/film-subtitles.mjs'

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

test('手改的字幕导出时使用；这一镜旁白改了就回到新的自动字幕；改回原样不再记',()=>{
  const p=project()
  setShotCaption(p,p.shots[1],'图1 · 曲线塔楼商业广场')
  setShotCaption(p,p.shots[0],'旺铺亮新颜')
  assert.equal(shotCaption(p,p.shots[1]),'图1 · 曲线塔楼商业广场')
  assert.equal(shotCaption(p,p.shots[0]),'旺铺亮新颜')
  p.shots[0].voiceover='旁白：好铺位，等你来。'
  assert.equal(shotCaption(p,p.shots[0]),'好铺位，等你来。','旁白变了，过期的手改不再沿用')
  setShotCaption(p,p.shots[1],'')
  assert.equal(shotCaption(p,p.shots[1]),'')
  assert.deepEqual(Object.keys(p.subtitles.edits),['s1'],'第 2 镜改回空（和自动字幕一样）就不再记')
  resetSubtitles(p)
  assert.equal(p.subtitles.edits,undefined)
  setShotCaption(p,p.shots[2],'即租即营业。')
  assert.equal(p.subtitles.edits,undefined,'和自动字幕一样就不记')
})

test('关掉字幕时导出不带字幕；样式只接受三种；SRT 按镜头时长排时间',()=>{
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
  const srt=filmSrt(p)
  assert.match(srt,/^1\n00:00:00,000 --> 00:00:04,960\n旺铺亮新颜，好运到门前。/)
  assert.match(srt,/2\n00:00:10,000 --> 00:00:13,960\n即租即营业。/)
})
