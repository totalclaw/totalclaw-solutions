import {scenePlateRule} from './scene-contents.mjs'

export const rules = {
  character: '高质量专业角色设定图，横向构图，纯白色纯净背景，中性摄影棚灯光，平光布光；布局结构（必须是角色四视图）：正面面部头部特写（占图片水平 1/3 的空间）+ [全身正面视图 + 全身左侧面视图 + 全身背面视图]（占图片水平剩余的 2/3 的空间，并列排列），四个视图中间用淡灰色(#E2E2E2)的2px细线分割，无任何道具或背景物体。光影：中性摄影棚灯光，柔和的前侧光，清晰的轮廓定义，自然的肤色，面部清晰服装可辨识，平视镜头，完整全身，无裁剪。不得出现任何道具/武器/食物/饮料/手持物（角色必须空手）；不得出现复杂动作、情绪表情、面部遮挡；不得出现环境背景（仅白色）；不得出现其他角色；确保所有视图中的面部特征、发型、体型和服装保持一致；画面外层不叠加说明文字、视图编号、水印或 UI 标签；无背景场景，无过度风格化，纯 Naive 样貌。',
  scene: '高质量专业场景设定图，16:9 横向构图。选取最能交代场景空间与氛围的一个机位，以单幅连续画面铺满整张图。按场景设定呈现前景、中景和远景，保持空间比例、透视、材质、时间、天气与光源方向一致。保持较深景深，以现场有来源的主光、材质高光和阴影引导视线，把清晰焦点与局部对比落在具体的环境实体上。避免画面倾斜、透视畸变、鱼眼效果和极端俯仰角。画面无叠加文字、水印、签名、边框、标签或 UI 元素。'+scenePlateRule,
  prop: '高质量写实道具多角度展示图，横向构图，以 2 行 3 列的干净网格整齐排版，展示道具的六个极正视角。纯白色纯净背景，专业产品影棚摄影，标准六视图参考。六视图包括（必须是道具六视图）：绝对正前方视图、绝对正后方视图、绝对左侧视图、绝对右侧视图、绝对正上方俯拍视图、绝对正下方仰拍视图。所有视图必须是同一件道具，材质、颜色、比例、结构完全一致。使用超长焦镜头或移轴镜头效果，将透视变形降到最低，物体所有本该平行的边缘在画面中保持平行，接近正交投影。每个视图都像在专业产品影棚中用三脚架精密校准拍摄，构图绝对端正，物体在每个格子中居中，无任何倾斜、旋转或透视畸变。画面出不得出现任何人物、角色、人群、人影等；不得出现手、脚、人脸、场景、建筑、自然景观；无其他道具；画面外层不叠加说明文字、视图编号、水印或 UI 标签，不要任何剧情事件，保持道具本体清晰、保持完整轮廓、保持所有角度的材质和结构一致。'
}
export const types = {character:'角色',scene:'场景',prop:'道具'}
export const detailLabels = {character:'服装',scene:'前景、背景与氛围',prop:'特征'}
export const seeds = [
  {id:'auto',name:'破晓，向前',category:'汽车出行',brief:'为一款纯电运动轿车创作广告。清晨，一辆银色轿车驶出沉睡的城市，在第一束阳光中穿过海岸公路，以静谧的驾驶感与流畅线条传达自由出发的生活方式。'},
  {id:'perfume',name:'把日光装进瓶中',category:'美妆香氛',brief:'为一款木质花香调香水拍摄广告。午后的阳光穿过窗帘，落在琥珀色瓶身，喷出的细雾与花瓣交叠，以温暖的光影表现香气从清新到沉静的层次。'},
  {id:'runner',name:'跑出自己的节奏',category:'运动生活',brief:'为一双轻量跑鞋创作运动广告。从系紧鞋带、脚掌触地，到冲过弯道，跟随清晨独自训练的跑者，用呼吸声与步伐表现专注和突破。'}
]
export const stages = ['故事设定','分镜设计','资产生成','音乐配音生成','视频生成']
export const shotFields = {duration:'时长',visual:'画面描述',framing:'景别',lighting:'光影氛围',voiceover:'对白旁白',sound:'音效',camera:'运镜'}
export function assetText(a, withLayout=false) {
  const fields = ['名称：'+a.name,'描述：'+a.description,detailLabels[a.type]+'：'+a.details,'视觉风格：'+a.style]
  if(withLayout) fields.splice(3,0,'构图规范：'+rules[a.type])
  return fields.join('\n')
}
export function basePrompt(shot) {
  return Object.entries(shotFields).map(([key,label])=>label+'：'+shot[key]+(key==='duration'?' 秒':'')).join('\n')
}
export function finalPrompt(shot,assets) {
  const changes=assets.filter(a=>a.shotIds.includes(shot.id)&&(a.custom||a.original!==assetText(a)||(a.originalShotIds&&!a.originalShotIds.includes(shot.id))))
  if(!changes.length) return basePrompt(shot)
  return basePrompt(shot)+'\n\n'+changes.map(a=>'【'+types[a.type]+'参考'+(a.custom?' · 自定义图片':'')+'】\n'+assetText(a)).join('\n\n')
}
