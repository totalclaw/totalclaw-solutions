// 第 02 步「修改字幕」：改的就是这一镜的对白旁白 —— 分镜、视频提示词和成片字幕一起变（2026-12-14）
import test from 'node:test'
import assert from 'node:assert/strict'
import {applyShotCaption,captionDraft,captionVoiceover} from '../public/shot-caption.mjs'
import {autoCaption,exportCaptions} from '../public/film-subtitles.mjs'

const shot=(id,voiceover,extra={})=>({id,title:id,visual:'晨光里的弧形塔楼',framing:'远景',lighting:'晨光',voiceover,sound:'城市环境声',camera:'缓推',duration:5,...extra})
const project=shots=>({brief:'社区商业招商',assets:[],shots})

test('只有一句旁白：框里只放这句话，保存时保留「旁白（女声）：」标签',()=>{
  const s=shot('s1','旁白（女声）：“曲线围合，社区活力在此生长。”'),p=project([s])
  assert.deepEqual(captionDraft(p,s),{mode:'narration',text:'曲线围合，社区活力在此生长。',legacy:''})
  const {voiceover}=captionVoiceover(p,s,'曲线围合，盛放社区蓬勃活力')
  assert.equal(voiceover,'旁白（女声）：曲线围合，盛放社区蓬勃活力')
  assert.equal(applyShotCaption(p,s,voiceover),true)
  assert.equal(autoCaption(p,s),'曲线围合，盛放社区蓬勃活力')
  assert.equal(exportCaptions(p).captions.get('s1'),'曲线围合，盛放社区蓬勃活力')
})

test('没有旁白的镜头可以加一句；清空就不念旁白',()=>{
  const s=shot('s1','无旁白'),p=project([s])
  assert.equal(captionDraft(p,s).text,'')
  assert.equal(captionVoiceover(p,s,'暮色降临，人潮汇聚').voiceover,'旁白：暮色降临，人潮汇聚')
  const spoken=shot('s2','旁白：暮色降临。')
  assert.equal(captionVoiceover(project([spoken]),spoken,'  ').voiceover,'无旁白')
})

test('两句或念不完都不让保存（否则后续流程会被 AI 改写，用户写的就保不住了）',()=>{
  const s=shot('s1','旁白：暮色降临。',{duration:4}),p=project([s])
  assert.match(captionVoiceover(p,s,'暮色降临。人潮汇聚').error,/只念一句/)
  const long=captionVoiceover(p,s,'流动的车轨映着霓虹，夜间的商业活力在这座城市的每一个角落持续升温，等你来见证').error
  assert.ok(Array.isArray(long)&&/超过本镜可用/.test(long[0]))
})

test('保存同步已保存 / 已复核提示词里的旁白行；已有视频的镜头标成要重新生成；旧版第 04 步的手改字幕清掉',()=>{
  const old='旁白：曲线围合，社区活力在此生长。'
  const s=shot('s1',old,{
    promptDraft:{text:'当前分镜的分段描述：塔楼\n本镜对白／旁白：'+old},
    review:{prompt:'画面：塔楼\n本镜对白／旁白：'+old},
    mediaKey:'video-1',
  })
  const p=project([s])
  p.subtitles={edits:{s1:{source:'曲线围合，社区活力在此生长。',text:'曲线围合，盛放社区蓬勃活力'}}}
  assert.equal(captionDraft(p,s).legacy,'曲线围合，盛放社区蓬勃活力','第 04 步以前改过的字幕给用户参考')
  const {voiceover}=captionVoiceover(p,s,'曲线围合，盛放社区蓬勃活力')
  applyShotCaption(p,s,voiceover)
  assert.match(s.promptDraft.text,/本镜对白／旁白：旁白：曲线围合，盛放社区蓬勃活力$/)
  assert.match(s.review.prompt,/本镜对白／旁白：旁白：曲线围合，盛放社区蓬勃活力$/)
  assert.equal(s.promptChanged,true)
  assert.equal(p.subtitles.edits,undefined)
  assert.equal(applyShotCaption(p,s,voiceover),false,'没改就什么都不动')
})

test('有角色台词的镜头：直接改整段对白旁白',()=>{
  const s=shot('s1','店员：欢迎光临。'),p=project([s])
  const draft=captionDraft(p,s)
  assert.equal(draft.mode,'raw')
  assert.equal(draft.text,'店员：欢迎光临。')
  assert.equal(captionVoiceover(p,s,'店员：里边请。').voiceover,'店员：里边请。')
})
