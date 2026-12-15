import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fractionEta,etaText,clockText} from '../public/progress-eta.mjs'
import {PUBLISH_BITRATE} from '../public/film-quality.mjs'

const t=(s,...a)=>s.replace(/\{(\d)\}/g,(_,i)=>a[i])
const src=name=>readFileSync(new URL('../public/'+name,import.meta.url),'utf8')

test('按完成比例估「预计还需」：刚开始只报已用时间', ()=>{
  const now=100000
  assert.deepEqual(fractionEta(now-20000,0.5,now),{used:20,left:20})
  assert.equal(fractionEta(now-20000,0.01,now).left,null,'不到 3% 估不准')
  assert.equal(fractionEta(now-1000,0.5,now).left,null,'不到 2 秒估不准')
  assert.equal(fractionEta(now-5000,null,now).left,null,'没有进度只报已用')
  assert.equal(etaText(t,{used:75,left:30}),'已用 01:15 · 预计还需约 00:30')
  assert.equal(etaText(t,{used:9,left:null}),'已用 00:09')
  assert.equal(clockText(3725),'1:02:05')
})

test('逐帧合成每一帧都让出主线程（慢电脑上页面不卡死），并报合成比例', ()=>{
  const s=src('assemble-film.mjs')
  for(const fn of ['copyVideo','encodeVideo','encodeStill']){
    const body=s.slice(s.indexOf('async function '+fn),s.indexOf('\n}\n',s.indexOf('async function '+fn)))
    assert.match(body,/await breathe\(\)/,fn+' 没有让出主线程')
  }
  assert.match(s,/progress\(label,Math\.min\(1,done\/total\)\)/)
  assert.match(s,/bitrate:Number\(options\.bitrate\)>0\?Number\(options\.bitrate\):24000000/,'整片导出仍是 24 Mbps 母版')
})

test('营销成片、批量分剪显示倒计时、用发平台码率，且不提前加载合成库', ()=>{
  assert.equal(PUBLISH_BITRATE,12000000)
  for(const name of ['marketing-page.mjs','batch-cut.mjs']){
    const s=src(name)
    assert.match(s,/bitrate:PUBLISH_BITRATE/,name)
    assert.match(s,/etaText\(t,/,name)
    assert.doesNotMatch(s,/^import [^\n]*from '\.\/assemble-film\.mjs'/m,name+' 静态引用了合成库')
  }
})

test('出图也有倒计时：image 段默认 60 秒，学到的用时会更新', async()=>{
  const {mediaPace,mediaEtaText,defaultMediaEta}=await import('../public/eta-learning.mjs')
  assert.equal(defaultMediaEta('image'),60)
  const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}
  let now=1_000_000
  const pace=mediaPace(storage,{now:()=>now})
  const c=pace.tick([{id:'a',phase:'image',start:now-15000}]).get('a')
  assert.equal(Math.round(c.used),15);assert.equal(Math.round(c.left),45)
  assert.deepEqual(mediaEtaText({...c,overdue:false},s=>String(Math.round(s))),['已用 {0} · 预计还需约 {1}','15','45'])
  for(let i=0;i<20;i++){now+=1000;pace.tick([{id:'a',phase:'image',start:1_000_000-15000}])}
  now+=1000;pace.tick([{id:'a',phase:'done'}])
  assert.ok(store.size>0,'看着跑完的这次用时被记下来')
  assert.equal(mediaEtaText({phase:'image',used:90,left:0,overdue:true},String)[0],'已用 {0} · 比预计慢，仍在生成')
})

test('资产卡片和生成工具都接上了倒计时', ()=>{
  assert.match(src('view.mjs'),/data-eta-asset=/)
  assert.match(src('studio.mjs'),/phase:'image',start:asset\.job\.submittedAt/)
  assert.match(src('tool-pages.mjs'),/data-gen-eta/)
})

test('生成工具：视频就地可播放，结果标题写服务名而不是内部代号', ()=>{
  const s=src('tool-pages.mjs')
  assert.match(s,/<video class="tp-out"[^`]*data-gen-video=/)
  assert.match(s,/querySelectorAll\('video\[data-gen-video\]'\)[\s\S]{0,120}mediaUrl\(id\)/)
  assert.match(s,/st\.active\.label\+\(r\?\.model&&r\.model!==st\.active\.id/)
})

test('画布节点生成时也有倒计时，结束后学这次用时', ()=>{
  const s=src('canvas-page.mjs')
  assert.match(s,/data-cv-eta=/)
  assert.match(s,/running\.add\(id\);runStart\.set\(id,Date\.now\(\)\)/)
  assert.match(s,/etaTimes\.tick\(\[\{id,phase:/)
})

test('重新打开画布时清掉上一次操作留下的提示', ()=>{
  assert.match(src('canvas-page.mjs'),/async show\(skillId,opts=\{\}\)\{[\s\S]{0,1400}panel='';menu=null;note=busyNote/)
})
