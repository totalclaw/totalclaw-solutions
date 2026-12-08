import test from 'node:test'
import assert from 'node:assert/strict'
import {environmentScene,isSceneSheetPrompt,projectCharacterNames,sceneEnvironmentText,scenePlateRule} from '../public/scene-contents.mjs'

test('the desert plate preserves the dune in a shared middle ground and removes wardrobe lighting and dependent staging',()=>{
  const scene={id:'plate',type:'scene',name:'沙丘（女孩入画）',shotIds:['s3'],
    description:'沙丘大面积留白，女孩转身。随后抬手。热浪在地平线轻微抖动。',
    details:'前景为沙脊波纹细沙，中景为女孩与沙丘斜面，远景为层叠沙丘与天空。',
    style:['亮度：暗部通过沙地反光补亮。',
      '对比度：对比最强处为逆光下薄纱的高光与沙丘阴影的交界，柔和处为沙丘亮面到暗面的渐变；对比作用在于凸显裙摆透光质感与沙丘的体量感。',
      '疏密对比：细节集中在裙摆织纹与沙粒漏下的网孔处，沙丘大面积留白形成疏朗背景，视线由沙脊引导线汇聚到女孩与裙摆。',
      '色调：红色仅作为零星点缀，由人物携带的视觉元素入画，环境本身保持纯粹沙色。',
      '远近关系：前景为沙脊波纹细沙，中景为女孩与沙丘斜面，远景为层叠沙丘与天空。'].join('\n')}
  const plate=environmentScene(scene)
  assert.equal(plate.name,'沙丘')
  assert.equal(plate.details,'前景为沙脊波纹细沙，中景为沙丘斜面，远景为层叠沙丘与天空。')
  assert.match(plate.description,/沙丘大面积留白.*热浪/)
  for(const setting of ['沙地反光补亮','沙丘亮面到暗面的渐变','沙丘大面积留白','环境本身保持纯粹沙色','中景为沙丘斜面'])assert.ok(plate.style.includes(setting))
  assert.doesNotMatch([plate.name,plate.description,plate.details,plate.style].join('\n'),/女孩|裙摆|人物|抬手|薄纱|零星点缀/)
  assert.deepEqual(environmentScene(plate),plate)
  assert.match(scene.style,/中景为女孩与沙丘斜面/)
})

test('scene fields remove named and anonymous occupants, their anatomy and reflections, including negated directions',()=>{
  const people=projectCharacterNames([{type:'character',name:'小林 · 米白长裙',look:{identity:'林沙'}},{type:'character',name:'Ana'},{type:'scene',name:'人民广场'}])
  const park='人民广场的人行道通向人工湖，山脚有脚手架、扶手和人字形屋顶，墙裙上保留树木的阴影。'
  assert.equal(sceneEnvironmentText(park,[],people),park)
  const locations='前景为空观众席和护栏，中景为青年旅舍与儿童游乐场，学生宿舍旁有人行天桥。'
  assert.equal(sceneEnvironmentText(locations,[],people),locations)
  assert.equal(sceneEnvironmentText('前景为观众席坐满观众，远景为体育场的拱顶。'),'前景为观众席，远景为体育场的拱顶。')
  for(const staging of ['小林站在中景','林沙背对镜头','一个人在远景等车','两名孩子坐在台阶上','远景人头攒动','妈妈带着小朋友','食指伸进画面','三名厨师抬手','镜中映出一个人的侧脸','不要出现人物','the girl crosses the square','Ana leans towards the doorway','orta planda bir kadın']){
    const text=sceneEnvironmentText(park+staging+'，其倒影落在玻璃上。远景保留树影。',[],people)
    assert.equal(text,park+'远景保留树影。',staging)
  }
  assert.equal(sceneEnvironmentText('the midground contains a girl and a stone bench, the background stays in focus.'),'the midground contains a stone bench, the background stays in focus.')
  assert.equal(sceneEnvironmentText('Orta planda bir kız ve kum tepesi.'),'Orta planda kum tepesi.')
  assert.doesNotMatch(scenePlateRule,/人[物影]|人物|角色|衣物|配饰/)
})

test('only the named scene sheet is inferred from a legacy image prompt',()=>{
  assert.ok(isSceneSheetPrompt('场景名称：花园\n构图规范：高质量专业场景设定图，16:9 横向构图。'))
  assert.equal(isSceneSheetPrompt('角色：女孩\n背景：花园空景'),false)
  const role={type:'character',name:'小林',description:'她转身走到沙丘前。'}
  assert.equal(environmentScene(role),role)
})
