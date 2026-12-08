import test from 'node:test'
import assert from 'node:assert/strict'
import {reviewVideoPrompts} from '../services/prompt-review.mjs'
import {defaultVideoPrompt} from '../public/video-prompts.mjs'
import {framePair} from './fixtures/cut-frames.mjs'
import {adaptShotAppearance,auditFinalAppearance} from '../services/appearance-review.mjs'

test('updating the fabric in the final prompt preserves the tracking move and its small tilt',async()=>{
  const shot={id:'coat',camera:'镜头沿羽绒服绗线从左向右横移。',appearanceAssetIds:['jacket']}
  const jacket={id:'jacket',type:'prop',name:'羽绒服',description:'黑色哑光面料。',shotIds:[shot.id]}
  const timeline=['当前分镜的分段描述：','0–5 秒','画面：光带掠过亮面衣料。','运镜：轻微上摇露出领口。'].join('\n')
  const prompt=timeline+'\n\n---\n\n本镜导演调度：\n运镜与切点：沿衣身横移，领口入画时切出。'
  const row={assetIds:[jacket.id],subjects:[],prompt,defaultPrompt:prompt}
  const review=(_options,_rule,input,_budget,parse)=>{
    const fabric=input.lines.find(({text})=>text.includes('亮面衣料'))
    assert.ok(fabric)
    const keep=input.lines.filter(l=>l!==fabric).map(l=>l.line)
    assert.throws(()=>parse({keep,changes:[{line:fabric.line,edits:[{from:'亮面衣料',to:'请修改这句描述'}]}]}),/完整行/)
    return parse({keep:input.lines.filter(l=>l!==fabric).map(l=>l.line),changes:[{line:fabric.line,edits:[{from:'亮面衣料',to:'哑光衣料'}]}]})
  }
  await auditFinalAppearance({shots:[shot]},shot,row,{move:'横移',detail:''},[jacket],review)
  assert.equal(row.prompt,prompt.replace('亮面衣料','哑光衣料'))
  assert.equal(row.defaultPrompt,row.prompt)
})

test('replacement assets update every cut while keeping the timing and hard cut in the video prompt',async()=>{
  const rect={duration:2,storyShotIds:[1],visual:'黑色杯身抵住桌面。',camera:'横移，跟住黑色杯身。',framing:'黑色杯身中景。'}
  const rim={duration:4,storyShotIds:[2],visual:'黑色杯身映出窗光。',camera:'固定机位。',framing:'特写。'}
  const shot={id:'cup-shot',duration:6,title:'杯子',visual:'黑色杯身抵住桌面。',cuts:[rect,rim],appearanceAssetIds:['cup'],edit:{move:'横移',detail:''}}
  const asset={id:'cup',type:'prop',name:'杯子',description:'当前商品为白瓷杯。',shotIds:[shot.id],hasImage:true}
  const project={brandMarkSource:'',shots:[shot],assets:[asset]}
  const {reviews:[row]}=await reviewVideoPrompts(project,async(_opts,_rule,input,_budget,parse)=>{
    if(input.lines){
      if(input.phase==='finalAppearance')assert.ok(input.lines.every(x=>!x.text.includes('黑色杯身')&&!/^剪辑[：:]/.test(x.text)))
      const keep=[],changes=[]
      for(const {line,text} of input.lines){
        if(text.includes('黑色杯身'))changes.push({line,edits:[{from:'黑色杯身',to:'白瓷杯身'}]})
        else keep.push(line)
      }
      return parse({keep,changes})
    }
    const target=input.targets[0]
    assert.ok(target.cuts.every(c=>!JSON.stringify(c).includes('黑色杯身')))
    return parse({shots:[{id:shot.id,subjects:[{type:'prop',assetId:'cup',name:'杯子',direction:'沿用当前白瓷杯身。'}],patches:[]}]})
  })
  assert.doesNotMatch(row.prompt,/黑色杯身/)
  assert.match(row.prompt,/2–6 秒\n剪辑：硬切\n画面：白瓷杯身映出窗光/)
  assert.match(row.defaultPrompt,/运镜：横移，跟住白瓷杯身/)
  assert.equal(shot.cuts[0].visual,'黑色杯身抵住桌面。')
})

test('an accepted detail correction updates the same timed passage in the submitted and default prompts',async()=>{
  const old='杯盖打开，黑色内壁显露。',fresh='杯盖打开，白瓷内壁显露。'
  const shot={id:'cup',appearanceAssetIds:['p'],cuts:[{visual:'杯子置于窗台。'},{visual:old}]}
  const prop={id:'p',type:'prop',name:'茶杯',description:'白瓷内壁。',shotIds:[shot.id]}
  const timeline=['当前分镜的分段描述：','0–2 秒','画面：杯子置于窗台。','2–5 秒','剪辑：硬切','画面：{{Mixed 1}} '+old,'运镜：固定机位。','本镜对白／旁白：无需等待。'].join('\n')
  const row={assetIds:['p'],subjects:[],prompt:timeline,defaultPrompt:timeline.replace('置于窗台','映出窗框')}
  const edit={move:'固定',detail:old}
  let calls=0
  await auditFinalAppearance({shots:[shot]},shot,row,edit,[prop],(_options,_rule,input,_budget,parse)=>{
    calls++
    const detail=input.lines.find(l=>l.fields.includes('edit.detail'))
    return parse({keep:input.lines.filter(l=>l!==detail).map(l=>l.line),changes:[{line:detail.line,text:fresh}]})
  })
  assert.equal(calls,1)
  assert.equal(edit.detail,fresh)
  assert.equal(row.prompt,timeline.replace(old,fresh))
  assert.equal(row.defaultPrompt,timeline.replace('置于窗台','映出窗框').replace(old,fresh))
})

test('a final picture correction updates the old detail without touching the preceding shot or manual position notes',async()=>{
  const old='拉开红色抽绳。',fresh='按下银色搭扣。'
  const previous={id:'prev'},shot={id:'bag',appearanceAssetIds:['bag-prop']}
  const prop={id:'bag-prop',type:'prop',name:'手袋',description:'银色搭扣。',shotIds:[shot.id]}
  const visual='画面：{{Mixed 1}} 位于画面左侧。'+old+' 后景虚化。'
  const recap='前一个分镜描述：\n画面：'+old
  const draft=recap+'\n\n---\n\n当前分镜的分段描述：\n0–5 秒\n'+visual+'\n运镜：固定。'
  const row={assetIds:[prop.id],subjects:[],prompt:draft,defaultPrompt:draft.replace('后景虚化','灯光稳定')}
  const edit={move:'固定',detail:old}
  await auditFinalAppearance({shots:[previous,shot]},shot,row,edit,[prop],(_o,_r,input,_b,parse)=>{
    const line=input.lines.find(l=>l.text===visual)
    return parse({keep:input.lines.filter(l=>l!==line).map(l=>l.line),changes:[{line:line.line,edits:[{from:old,to:fresh}]}]})
  })
  assert.equal(edit.detail,fresh)
  assert.ok(row.prompt.includes(visual.replace(old,fresh)))
  assert.ok(row.defaultPrompt.includes(visual.replace(old,fresh).replace('后景虚化','灯光稳定')))
  assert.ok(row.prompt.startsWith(recap))
})

test('appearance review resolves formatting differences and repairs just the ambiguous line while preserving references',async()=>{
  const shot={id:'s7',appearanceAssetIds:['dress'],visual:'裙摆转动，红纱透光。'},
    asset={id:'dress',name:'吊带裙',description:'米白长裙',type:'prop',shotIds:['s7']}
  shot.promptDraft={text:'画面：{{Mixed 1}} 亮起，停顿，停顿。\n旁白：让红色停留。'}
  await adaptShotAppearance({shots:[shot],assets:[asset]},shot,(_options,_rule,input,_budget,validate)=>{
    const visual=input.lines.find(row=>row.fields.includes('分镜.visual')).line
    const draft=input.lines.find(row=>row.fields.some(f=>f.startsWith('用户手改/'))).line
    const changes=[{line:visual,edits:[{from:'转动, 红纱',to:'轻摆，米白裙面'}]},
      {line:draft,edits:[{from:'停顿',to:'落稳'}]}]
    const check=()=>validate({keep:[],changes})
    assert.throws(check,err=>err.reviewPath.join('/')==='changes/1')
    changes[1]={line:draft,text:'画面：{{Mixed 2}} 亮起，停顿，落稳。'}
    assert.throws(check,err=>err.reviewPath.join('/')==='changes/1')
    changes[1]={line:draft,text:'画面：{{Mixed 1}} 亮起，停顿，停顿。'}
    assert.throws(check,err=>err.reviewPath.join('/')==='changes/1'&&err.message.includes(changes[1].text))
    changes[1]={line:draft,text:'画面：{{Mixed 1}} 亮起，停顿，落稳。'}
    return check()
  },[asset])
  assert.equal(shot.visual,'裙摆轻摆，米白裙面透光。')
  assert.equal(shot.promptDraft.text,'画面：{{Mixed 1}} 亮起，停顿，落稳。\n旁白：让红色停留。')
})

test('a replacement dress updates the timed action, lighting, physical motion, director notes, previous shot and edited prompt',async()=>{
  const moves={first:'横移',turn:'固定'}
  const before={id:'first',title:'到达沙丘',visual:'红纱长裙拂过沙面。',camera:'横移。',duration:4,edit:{move:moves.first,detail:''}}
  const turn={id:'turn',title:'转身',duration:5,visual:'脸颊受红色夕阳照亮，红纱长裙完全绽开。',
    lighting:'红裙色彩饱和明亮，天边保留红色夕阳。',camera:'固定机位。',voiceover:'旁白：给生活一点红。',
    beats:[{visual:'转身后红色充满画面。',constraint:'多层纱摆呈圆形展开。'}],
    direction:{impact:'红色充满画面。',flow:'多层纱摆呈圆形展开。'},edit:{move:moves.turn,detail:''},
    appearanceAssetIds:['dress']}
  const asset={id:'dress',type:'prop',name:'不规则吊带裙',description:'米白色吊带，不对称下摆自然垂落。',hasImage:true,shotIds:['first','turn'],
    previousAppearance:['红纱长裙，多层纱摆'],shotInteractions:{turn:'手指按住红纱长裙。'}}
  const project={brief:'裙子的广告',brandMarkSource:'',shots:[before,turn],assets:[asset],shotId:'turn'}
  turn.promptDraft={assetIds:['dress'],text:defaultVideoPrompt(project,turn)+'\n\n---\n\n用户补充：停在人物转头的一瞬，天边保留红色夕阳。'}
  const original=structuredClone(project)
  const swaps=[['红纱长裙完全绽开','米白色不对称长摆向侧面轻荡'],['多层纱摆呈圆形展开','不对称长摆随转身向侧面轻荡'],
    ['红裙色彩饱和明亮','米白裙面的明暗清晰可见'],['红色充满画面','米白色斜垂长摆掠过画面'],['红纱长裙','米白吊带裙']]
  async function writer(_options,_rule,input,_budget,parse){
    if(input.phase==='finalAppearance')return parse({keep:input.lines.map(row=>row.line),changes:[]})
    if(input.lines){
      assert.deepEqual(input.changedAssetIds,['dress'])
      assert.ok(input.previous[0].text[0].includes('红纱'))
      assert.match(input.current[0].description,/米白色/)
      const changes=[],keep=[]
      for(const {line,text} of input.lines){
        let remainder=text
        const edits=[]
        for(const [from,to] of swaps)if(remainder.includes(from)){edits.push({from,to});remainder=remainder.replaceAll(from,to)}
        if(edits.length)changes.push({line,edits});else keep.push(line)
      }
      return parse({changes,keep})
    }
    if(typeof input.targets[0]==='string'){
      return parse({productShowcase:false,plan:Object.entries(moves).map(([id,move])=>({id,move,detail:''}))})
    }
    const reviewed=input.targets[0].draft
    assert.doesNotMatch(reviewed,/红纱长裙|红色充满画面|红裙色彩|纱摆呈圆形/)
    assert.match(reviewed,/红色夕阳/)
    assert.match(input.context[0].visual,/米白吊带裙拂过沙面/)
    const row={id:'turn',subjects:[{assetId:'dress',type:'prop',name:asset.name,direction:'跟随不对称下摆。'}],patches:[],
      coverage:{scale:'全景',angle:'侧面',height:'平视',focus:'对焦裙摆落下的切点。',...framePair('dress','整体')}}
    assert.throws(()=>parse({shots:[{...row,subjects:[{...row.subjects[0],direction:'转身后红色充满画面。'}]}]}),error=>{
      assert.deepEqual(error.reviewPath,['shots',0,'subjects',0,'direction'])
      assert.equal(error.reviewFix.from,'红色充满画面')
      assert.equal(error.reviewFix.to,swaps.find(([from])=>from==='红色充满画面')[1])
      return true
    })
    return parse({shots:[row]})
  }
  const {reviews:[row]}=await reviewVideoPrompts(project,writer)
  assert.equal(row.corrected,true)
  for(const prompt of [row.prompt,row.defaultPrompt]){
    assert.doesNotMatch(prompt,/红纱长裙|红色充满画面|红裙色彩|纱摆呈圆形/)
    assert.match(prompt,/米白色斜垂长摆掠过画面/)
    assert.match(prompt,/手指按住米白吊带裙/)
    assert.match(prompt,/红色夕阳/)
    assert.match(prompt,/给生活一点红/)
    assert.match(prompt,/固定机位/)
  }
  assert.match(row.prompt,/停在人物转头的一瞬/)
  assert.doesNotMatch(row.defaultPrompt,/停在人物转头的一瞬/)
  assert.deepEqual(project,original)
})

test('a replacement scene is reconciled from its current description even when no old specification was saved',async()=>{
  const shot={id:'q',title:'等候',visual:'远处霓虹招牌倒映在湿路面。',duration:4,appearanceAssetIds:['station']}
  const station={id:'station',type:'scene',name:'候车处',description:'树荫下的石凳，干燥的碎石地面。',shotIds:['q'],hasImage:true}
  const {reviews:[result]}=await reviewVideoPrompts({brandMarkSource:'',shots:[shot],assets:[station]},(_options,_rule,input,_budget,parse)=>{
    if(input.phase==='finalAppearance')return parse({keep:input.lines.map(row=>row.line),changes:[]})
    if(input.lines){
      assert.deepEqual(input.previous,[{id:'station',text:[]}])
      const visual=input.lines.find(row=>row.fields.includes('分镜.visual'))
      const changes=[{line:visual.line,edits:[{from:visual.text,to:'树影落在石凳旁的干燥碎石上。'}]}]
      assert.throws(()=>parse({keep:[],changes}),/逐行核对/)
      return parse({keep:input.lines.filter(row=>row!==visual).map(row=>row.line),changes})
    }
    return parse({shots:[{id:'q',subjects:[{type:'scene',assetId:'station',name:'候车处',direction:'沿石凳边缘取景。'}],patches:[]}]})
  })
  assert.match(result.prompt,/树影落在石凳旁的干燥碎石上/)
  assert.doesNotMatch(result.prompt,/霓虹招牌|湿路面/)
  assert.equal(result.defaultPrompt,result.prompt)
  assert.match(shot.visual,/湿路面/)
})

test('the assembled third shot reconciles a newly written camera focus and inherited palette against the current dress',async()=>{
  const oldFocus='起幅焦点锁定画面中央背对镜头的红裙女子整体与收拢的裙摆'
  const correctFocus='起幅焦点锁定画面中央背对镜头的女子与米白色斜垂裙摆'
  const oldPalette='红色仅作为零星点缀，由人物携带的视觉元素入画'
  const correctPalette='人物的视觉重心落在米白色裙面褶裥'
  const style='视觉风格：柔和的棚拍质感。\n美术基调：沙丘的红色夕阳勾勒山脊，'+oldPalette+'。\n亮度：保留沙丘阴影的层次。'
  const oldDress='换装前她身穿朱红旧裙，停在沙丘背面。'
  const dialogue='旁白：给生活一点红。'
  const third={id:'third',title:'转身',duration:5,visual:'她转身，红色夕阳映红裙摆，斜垂的下摆轻轻摆动。',lighting:oldPalette+'。',voiceover:dialogue,camera:'固定。',edit:{move:'固定',detail:''},appearanceAssetIds:['dress']}
  const shots=[{id:'first',title:'建立环境',duration:4,visual:'沙丘入画。',edit:{move:'横移',detail:''}},
    {id:'second',title:'换装前',duration:6,visual:oldDress,edit:{move:'推近',detail:''}},third]
  const assets=[
    {id:'person',name:'沙漠女子',type:'character',description:'长发，身穿米白色吊带裙。',look:{identity:'沙漠女子',wearableIds:['dress']},hasImage:true,shotIds:['third']},
    {id:'dunes',name:'沙丘',type:'scene',description:'金色沙海。',style,hasImage:true,shotIds:['first','second','third']},
    {id:'dress',name:'不规则吊带裙',type:'prop',description:'米白色吊带裙，斜垂的不对称下摆。',previousAppearance:['鲜红色多层纱摆'],hasImage:true,shotIds:['third']},
    {id:'kite',name:'风筝',type:'prop',description:'红色菱形纸面。',hasImage:true,shotIds:['third']}
  ]
  const project={brandMarkSource:'',brief:'裙装广告',shots,assets,shotId:'third'}
  const custom='让风筝线先掠过焦面。'
  third.promptDraft={assetIds:assets.map(a=>a.id),text:defaultVideoPrompt(project,third)+'\n\n---\n\n用户补充：'+custom}
  const original=structuredClone(project)
  let checkedFinal=false
  const {reviews:[row]}=await reviewVideoPrompts(project,(_options,_rule,input,_budget,parse)=>{
    if(input.phase==='finalAppearance'){
      checkedFinal=true
      assert.ok(input.lines.some(l=>l.fields.includes('coverage.focus')&&l.text.includes(oldFocus)))
      assert.ok(input.lines.some(l=>l.fields.includes('prompt/输出约束')&&l.text.includes(oldPalette)))
      assert.throws(()=>parse({keep:input.lines.map(l=>l.line),changes:[]}),/红裙/)
      const focus=input.lines.find(l=>l.fields.includes('coverage.focus'))
      const partial={keep:input.lines.map(l=>l===focus?{line:l.line,text:l.text.replace(oldFocus,correctFocus)}:l.line),changes:[]}
      assert.throws(()=>parse(partial),error=>error.reviewPath?.[0]==='keep'&&error.message.includes('红色仅作为零星点缀'))
      const changes=[],keep=[]
      for(const {line,text} of input.lines){
        const edits=[[oldFocus,correctFocus],[oldPalette,correctPalette]].filter(([from])=>text.includes(from)).map(([from,to])=>({from,to}))
        if(edits.length)changes.push({line,edits})
        else keep.push(line)
      }
      return parse({changes,keep})
    }
    if(input.lines)return parse({keep:input.lines.map(l=>l.line),changes:[]})
    if(typeof input.targets[0]==='string')return parse({productShowcase:false,plan:shots.map(s=>({id:s.id,...s.edit}))})
    return parse({shots:[{id:'third',subjects:assets.map(({id:assetId,name,type})=>({assetId,name,type,direction:'沿用参考图。'})),patches:[],
      coverage:{scale:'中景',angle:'背面',height:'平视',focus:oldFocus+'。',...framePair('person','整体','背面',45)}}]})
  })
  assert.ok(checkedFinal,'review the assembled copy with the new camera directions and art direction')
  assert.equal(row.appearanceReviewVersion,1)
  assert.equal(row.coverage.focus,correctFocus+'。')
  assert.match(row.prompt,new RegExp(correctFocus))
  for(const prompt of [row.prompt,row.defaultPrompt]){
    assert.doesNotMatch(prompt,/红裙女子|红色仅作为零星点缀/)
    for(const kept of [correctPalette,'红色夕阳映红裙摆','沙丘的红色夕阳','亮度：保留沙丘阴影的层次','红色菱形纸面',dialogue,oldDress])assert.ok(prompt.includes(kept),kept)
  }
  assert.ok(row.prompt.includes(custom))
  assert.ok(!row.defaultPrompt.includes(custom))
  assert.deepEqual(project,original)
})
