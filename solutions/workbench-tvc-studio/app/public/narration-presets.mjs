// 朗读风格的推荐读法（2026-12-14 用户要求「优先推荐几个好听的语音，而不是让用户自己想」）。
// 朗读风格框下面一排按钮，点一下就填进框里；第一个「为本片推荐」按创意和故事现算（narrationAuditionStyle），其余是常用的好听读法。
// 每条只写声线和读法（不超过 narrationStyleLimit 字、不带引号和台词），和手填的走同一套检查。
export const narrationStylePresets=[
  {name:'温柔知性女声',fit:/香水|花|护肤|美妆|精华|面霜|母婴|婴|亲子|家居|床品|香氛|茶|治愈|温柔|陪伴|女性|午后|慢/u,style:'温柔知性的女声，音色温润柔和，语速舒缓，情绪亲切克制，意群之间稍停，尾音轻收。'},
  {name:'甜美元气女声',fit:/零食|饮料|奶茶|果汁|糖|甜|玩具|潮玩|少女|彩妆|口红|活力|元气|夏日|清爽|可爱|萌/u,style:'清亮甜美的青年女声，语速轻快，咬字有弹性，带一点笑意，重点词微微上扬。'},
  {name:'沉稳磁性男声',fit:/汽车|车|科技|数码|手机|电脑|芯片|家电|商务|金融|保险|地产|酒|威士忌|白酒|手表|腕表|男士|品质|可靠|专业/u,style:'沉稳有磁性的男声，中低声区，语速平稳，语气笃定可信，转折处留半拍，收音沉稳。'},
  {name:'阳光青年男声',fit:/运动|跑|健身|户外|球|骑行|潮流|青春|校园|游戏|电竞|能量|出发|挑战|热血/u,style:'明亮干净的青年男声，语速适中偏快，情绪积极有活力，重音清楚，句尾利落。'},
  {name:'高级质感旁白',fit:/奢|高端|高级|珠宝|钻|香水|腕表|时装|定制|品牌片|质感|艺术|匠|传承|优雅|轻奢/u,style:'醇厚细腻的中低声区，语速舒展，气息平稳，情绪内敛克制，意群间留半拍，尾音缓收。'},
  {name:'亲切聊天感',fit:/生活|日常|家常|厨房|美食|做饭|宠物|好物|种草|分享|vlog|朋友|小红书|居家|便利/u,style:'像朋友聊天一样自然口语，音色亲和，语速适中，轻松带笑，重点词轻轻带过不刻意。'},
  {name:'热烈带货感',fit:/促销|大促|特价|优惠|限时|秒杀|直播|下单|618|双十一|双11|折|买一送|爆款|抢/u,style:'声音饱满有力，语速偏快，节奏紧凑，情绪热烈有感染力，卖点处加重，收音干脆。'},
]

/**
 * 按广告内容给推荐读法排序（2026-12-14 用户要求「根据广告内容推荐音色风格」）：
 * 拿创意描述、选中的故事（标题 / 方向 / 梗概）、产品名和旁白文案去对每种读法的关键词，命中多的排前面，前两种（有命中的）标 fit；
 * 都没命中就保持原顺序、不标。纯本地匹配，不调模型、不花钱。
 * @returns {{index:number,name:string,style:string,fit:boolean}[]}
 */
export function rankNarrationPresets(project,line=''){
  const story=project?.stories?.find(s=>s.id===project.selected)
  const text=[project?.brief,story?.title,story?.angle,story?.summary,project?.product?.name,line].filter(Boolean).join(' ')
  const scored=narrationStylePresets.map((x,index)=>({index,name:x.name,style:x.style,score:(text.match(new RegExp(x.fit.source,'gu'))||[]).length}))
  // 命中最多的前两种标「适合本片」
  return scored.sort((a,b)=>b.score-a.score||a.index-b.index).map(({score,...x},i)=>({...x,fit:score>0&&i<2}))
}
