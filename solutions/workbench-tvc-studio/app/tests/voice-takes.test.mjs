import test from 'node:test'
import assert from 'node:assert/strict'
import {chosenVoiceTake,isVoiceTake,voiceTakeSpec,voiceTakeStyles,voiceTakes} from '../public/voice-takes.mjs'
import {soundSignature} from '../public/soundtrack.mjs'
import {narrationStyleIssue} from '../public/narration-delivery.mjs'

const line='旺铺，已经亮在这里。'

test('三个候选读法：A 是当前写的，B、C 换不同声线；都能通过旁白读法检查',()=>{
  const styles=voiceTakeStyles({line,style:'中性声线，中声区，气息平稳，语速适中'})
  assert.equal(styles.length,3)
  assert.equal(styles[0],'中性声线，中声区，气息平稳，语速适中')
  assert.match(styles[1],/女声/);assert.match(styles[2],/男声/)
  for(const style of styles)assert.equal(narrationStyleIssue(style,line),'')
  const female=voiceTakeStyles({line,style:'成熟的女声，中低声区'})
  assert.ok(!female.slice(1).some(style=>/女声/.test(style)),'当前是女声时，另两个换男声和中性')
  assert.equal(voiceTakeStyles({line,style:''}).length,3,'没写读法也给三个')
  assert.equal(new Set(voiceTakeStyles({line,style:'温暖亲切的女声，中声区，音色明亮，语速适中，重点词轻放，尾音柔和'})).size,3,'不重复')
})

test('候选试音按 signature 认领；选中的看同一个任务 id',()=>{
  const styles=voiceTakeStyles({line,style:'沉稳男声'})
  const project={voiceTakes:{line,styles},soundJobs:{}}
  styles.forEach((style,i)=>{const spec=voiceTakeSpec(i,line,style);project.soundJobs[spec.key]={id:'job'+i,signature:soundSignature(spec),state:'done',mediaKey:'m'+i}})
  project.soundJobs['narration~c'].signature='旧设置'
  const takes=voiceTakes(project)
  assert.deepEqual(takes.map(take=>take.job?.id??null),['job0','job1',null])
  assert.ok(takes.every(take=>isVoiceTake(take.spec.key)&&take.spec.kind==='narration'&&take.spec.referenceOnly))
  assert.equal(chosenVoiceTake(project,{id:'job1'}),1)
  assert.equal(chosenVoiceTake(project,{id:'other'}),-1)
  assert.equal(chosenVoiceTake(project,null),-1)
  assert.deepEqual(voiceTakes({}),[])
})
