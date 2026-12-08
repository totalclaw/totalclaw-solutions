// 技能广场的内置技能。
// 两类：
//   craft：本方案自己编写的创作手法。「使用」时把一段创作要求写进创意描述（看得见、可修改、可删），
//          随后故事、分镜、旁白都按它来，走系统主模型。
//   libtv：LibTV 官方快捷功能（经官方 CLI 调用，在 LibTV 上运行，消耗用户自己的 LibTV 额度）。

export const SKILL_CATEGORIES=[
  {id:'hot',label:'推荐'},
  {id:'film',label:'专业影视'},
  {id:'ad',label:'商业广告'},
  {id:'drama',label:'短剧'},
  {id:'anime',label:'动漫游戏'},
  {id:'mv',label:'音乐MV'},
  {id:'social',label:'自媒体'},
  {id:'general',label:'通用'},
  {id:'libtv',label:'LibTV 官方'},
]

const craft=(o)=>({kind:'craft',type:'文本',...o})

export const SKILLS=[
  craft({id:'cinematic-shots',name:'电影镜头设计',cats:['hot','film'],cover:'hero',
    desc:'把平铺直叙的场景改写成有景别变化、运镜和光影动机的电影镜头。',
    directive:'用电影语言拍：每个镜头写清景别（大远景 / 全景 / 中景 / 近景 / 特写）和镜头运动（推、拉、摇、移、跟、升降、手持）；景别按「交代—靠近—细节—释放」起伏，相邻镜头不重复同一景别；每个镜头的光都有来源（窗光、路灯、屏幕光等），明暗对比服务情绪。'}),
  craft({id:'four-act-ad',name:'四幕商业结构',cats:['hot','ad'],cover:'perfume',
    desc:'钩子—痛点—产品解决—行动号召，15–30 秒带货片的稳定结构。',
    directive:'按四幕组织：①前 3 秒用反常画面或一句扎心的话做钩子；②放大一个具体使用场景里的痛点；③产品登场，用 2–3 个可拍的细节证明它怎么解决痛点（不要空泛形容词）；④结尾给明确的行动号召和产品全貌定格。'}),
  craft({id:'macro-detail',name:'微距质感',cats:['ad'],cover:'perfume',
    desc:'用微距和慢动作放大材质、液体、纹理，适合美妆、食品、珠宝。',
    directive:'至少一半镜头用微距或近景特写表现材质：液体流动、水珠、粉末、纤维、金属拉丝；配合升格慢动作和逆光、侧逆光勾边；背景干净、浅景深，让质感成为主角。'}),
  craft({id:'auto-hero',name:'汽车大片',cats:['ad','film'],cover:'auto',
    desc:'低机位、贴地跟拍、光影掠过车身的汽车广告拍法。',
    directive:'按汽车广告拍：低机位仰拍突出车身姿态，车外跟拍和贴地跟车表现速度，侧面光影从车头掠过车尾表现线条；穿插驾驶者手部、仪表、轮毂等细节；环境选开阔的公路、海岸或城市夜景，时间偏清晨或黄昏。'}),
  craft({id:'sport-energy',name:'运动燃片',cats:['hot','ad','social'],cover:'runner',
    desc:'呼吸、心跳、慢放冲刺，节奏层层加快的运动类广告。',
    directive:'节奏由慢到快：开头用呼吸声、系鞋带、汗水等安静细节；中段剪辑逐渐加快，穿插慢放的关键动作（起跳、冲线、击球）；声音设计突出脚步、心跳和环境声；结尾一个定格加一句短口号。'}),
  craft({id:'oriental',name:'东方意境',cats:['film','mv'],cover:'g-ink',
    desc:'留白、水墨色调、慢节奏，拍出有东方审美的画面。',
    directive:'画面讲究留白和对称，色调偏青灰、米白、墨色，少用高饱和色；多用固定长镜头和缓慢平移；元素选山水、雾气、窗棂、茶、纸伞、水面倒影；节奏舒缓，旁白少而短。'}),
  craft({id:'director-notes',name:'导演分镜脚本',cats:['film'],cover:'g-film',
    desc:'给每个镜头补齐时长、画面、景别、运镜、声音，可直接交给拍摄。',
    directive:'分镜写成可执行的拍摄脚本：每镜都有时长、画面内容、景别、机位与运镜、光线、对白或旁白、音效；镜头之间写明转场方式（硬切、匹配剪辑、遮挡转场、声音先入）。'}),
  craft({id:'action-blocking',name:'动作调度',cats:['film','anime'],cover:'g-fire',
    desc:'把打斗、追逐写成清楚的动作调度：谁在哪、怎么动、镜头怎么跟。',
    directive:'动作戏写清调度：每个动作镜头交代人物位置、动作起止和方向，保持左右方位一致（不越轴）；快慢结合，关键一击用慢动作或定格；镜头以跟拍和手持为主，重要动作给一个全景交代空间。'}),
  craft({id:'casting',name:'选角设定',cats:['film','drama'],cover:'g-portrait',
    desc:'先定人物：年龄、气质、穿着、标志性细节，保证前后一致。',
    directive:'先给主要角色写定选角设定：年龄段、体型、发型、服装颜色与款式、一个标志性细节（饰品、伤疤、习惯动作），全片保持一致；角色之间在色彩和轮廓上拉开差别，一眼能分清。'}),
  craft({id:'twist-drama',name:'短剧反转',cats:['hot','drama','social'],cover:'g-drama',
    desc:'开头冲突、中段误会、结尾反转，适合竖屏短剧。',
    directive:'按短剧节奏写：第一镜直接进冲突（争吵、被拒、出糗）；中段制造一个误会或压抑；最后 3–5 秒反转，并让产品或品牌成为反转的关键；台词口语化、短句，每句都推动剧情。'}),
  craft({id:'absurd-comedy',name:'无厘头喜剧',cats:['drama','social'],cover:'g-comic',
    desc:'夸张、反差、一本正经地胡说，适合轻松的种草和品牌整活。',
    directive:'用无厘头喜剧手法：设定一个荒诞前提，角色一本正经地执行；靠夸张表情、反差和突然的停顿制造笑点；镜头多用正面对称构图和快速推镜强调笑点；结尾留一个意外的收尾包袱。'}),
  craft({id:'anime-style',name:'二次元动画风',cats:['anime'],cover:'g-anime',
    desc:'赛璐璐上色、夸张透视、速度线，日系动画观感。',
    directive:'画面按日系二次元动画风格：赛璐璐平涂上色、清晰描线、夸张透视；动作镜头加速度线和冲击帧；角色表情丰富，眼睛高光明显；天空和光效色彩明亮通透。'}),
  craft({id:'mv-rhythm',name:'MV 节奏剪辑',cats:['mv'],cover:'g-mv',
    desc:'按音乐段落设计画面：主歌叙事、副歌爆发、间奏留白。',
    directive:'按音乐结构安排：主歌用叙事镜头和较长的镜头时长；副歌切换更快、画面更有冲击力（舞台光、慢动作、色彩爆发）；间奏用空镜留白；镜头切点尽量落在节拍上。'}),
  craft({id:'talking-head',name:'口播种草',cats:['social','ad'],cover:'g-talk',
    desc:'真人对镜讲述 + 产品特写穿插，自然不像硬广。',
    directive:'以真人对镜口播为主线，语气像对朋友推荐；每讲到一个卖点就切一个产品特写或使用画面作为插入镜头；开头一句话说清「你是不是也遇到…」；口播句子短、口语化，每条不超过 15 字。'}),
  craft({id:'vlog-life',name:'生活 Vlog',cats:['social'],cover:'g-vlog',
    desc:'第一人称、自然光、手持跟拍，记录感强的生活方式内容。',
    directive:'用 Vlog 手法：第一人称视角和手持跟拍，自然光为主；画面围绕一天里的真实片段（出门、咖啡、通勤、晚餐），产品自然出现在生活里；旁白像自言自语，节奏轻松。'}),
  craft({id:'product-reveal',name:'产品揭晓',cats:['ad','general'],cover:'g-product',
    desc:'从局部、剪影到全貌，层层揭晓产品，适合新品发布。',
    directive:'新品揭晓节奏：先用局部特写和剪影制造悬念，不让观众一眼看到全貌；逐步给出更多角度；在最后几秒用干净背景下的全貌定格和产品名完成揭晓。'}),
  craft({id:'brand-tone',name:'品牌调性统一',cats:['general'],cover:'g-brand',
    desc:'固定色调、字体气质和镜头语言，让一系列片子看起来是一家的。',
    directive:'全片统一品牌调性：确定一组主色（2–3 个）贯穿服装、道具和光色；镜头语言保持一致（例如都用稳定器平移、都偏暖光）；画面里的文字风格简洁统一；结尾固定的品牌落版。'}),
  craft({id:'platform-vertical',name:'竖屏平台适配',cats:['general','social'],cover:'g-phone',
    desc:'按抖音、视频号习惯：主体居中、字幕留安全区、前 3 秒抓人。',
    directive:'为竖屏平台设计：主体放在画面中部，上下各留 15% 安全区给标题和字幕；前 3 秒必须有强钩子；单镜头时长偏短（1–2.5 秒）；关键信息同时用画面和文字表达，静音也能看懂。'}),
  // ── 以下几项按常见的影视 / 广告 / 短剧创作手法重新整理编写，分散在各分类里 ──
  craft({id:'shot-emotion',name:'镜头情绪表',cats:['film','mv'],cover:'g-film',
    desc:'景别、运镜、焦段、光型各管一种情绪，先定观众看哪、感受什么，再选镜头。',
    directive:'每个镜头先回答两件事：观众此刻该看哪里、该感受到什么，再挑手段。景别由远到近分工：远景给环境，中景给动作，近景给情绪，特写给细节。运镜跟着情绪走：慢推是压抑后的靠近，快推是爆发，后拉是孤立或揭示，跟拍带入，环绕抬高人物，上摇给气势；一个镜头只做一种运动，写清起点、方向、速度和停点。焦段决定空间感：广角夸张空间，35mm 像纪实，50mm 接近人眼，长焦压缩背景、把人分离出来。光写成具体光型和光源：逆光勾边、顶光压迫、侧光表现挣扎、柔光安抚、体积光做史诗感。节奏有松有紧，敢用静止镜头和突然的安静。'}),
  craft({id:'short-drama-beats',name:'短剧分段与对白',cats:['drama','hot'],cover:'g-drama',
    desc:'按对白句数估算每段时长，台词钉在时间点上，每集结尾留好下一集的接口。',
    directive:'把每集切成 4–15 秒的生成段：一段的时长大约是「台词句数 × 1.3 秒 + 画面动作数 × 1 秒」，15 秒内最多三四句台词，放不下就在悬念或反转处断开成两段。台词写在具体秒数上（例：6–9 秒，母亲（为难）：“这钱怎么分？”），声音部分只写音色、配乐和音效。画面描述一律用正面说法，开头注明「画面不出现任何字幕」。动作挑一个直白的大动作（摔门、递信、夺过手机），少写掰、剥这类细碎形变；两人同框时分别写明各自的手和服装特征。每集按开场—推进—高潮—余波排，最后一帧写清楚，下一集从同一画面接上。'}),
  craft({id:'golden-hook',name:'黄金三秒钩子',cats:['social','drama','hot'],cover:'g-phone',
    desc:'反常、冲突、悬念、治愈、奇观五种开场任选其一，先定钩子再写第一个画面。',
    directive:'写开场之前先从五种钩子里选一种，并让它和后面的内容直接相关：反常——一个违背常识的画面；冲突——先给人物情绪最激烈的一刻的特写，原因稍后再交代；悬念——只给反应不给答案（推开门后愣住、看完消息脸色一变）；治愈——一个让人想停下来的温暖瞬间；奇观——观众从没见过的画面。第一句台词或第一行字幕要和第一个画面同时成立。之后先压一压再放出来，用快慢对比制造爽感，不要从头炫技到尾。'}),
  craft({id:'prompt-five-parts',name:'五段式视频提示词',cats:['general'],cover:'g-talk',
    desc:'场景、素材用途、动作时序、镜头、风格五块写全，长片段按时间轴拆开。',
    directive:'每段画面的生成描述按五块写全：场景（时间、地点、天气和氛围）；素材（每张参考图分别负责人物、场景还是风格）；动作（主体做什么，按先后顺序写）；镜头（景别、运镜、每个动作占几秒）；风格（画风、光线、情绪基调）。超过 10 秒的段落按时间轴拆写，比如 0–3 秒起、3–7 秒承、7–10 秒转、10 秒以后收。人物要写到能想象出样子，不写「一个人」；动作带上质感（缓慢、连贯、顺势）；全部用正面说法，写「画面清晰锐利」而不是「不要模糊」；光线和风格不能互相打架。末尾统一加一句：人物面部稳定、五官清楚、动作自然连贯。'}),
  craft({id:'concept-opener',name:'概念片头',cats:['ad','film'],cover:'g-brand',
    desc:'把品牌理念或口号拆成一串看得见、有因果的物理事件，做有记忆点的片头。',
    directive:'先用一句话写下这支片头要让人记住的核心意思。然后想三个底层完全不同的方向（隐喻不同、叙事方式不同，而不是只换配色和材质），挑最好的一个。把每个抽象词翻译成画面里真实发生的物理事件，并串成一条有起因、有触发、有高潮、有停顿的链。相邻镜头之间至少保留一种延续：运动方向、速度、形状、主体位置或含义。每个动作都有准备、发生、余势和结果。不要用「高级感、科技感、震撼」这类空话代替具体设计；画面里不放字，风格和主体从头到尾一致；复杂镜头拆成几个简单镜头。'}),
  craft({id:'store-screen-ad',name:'门店大屏广告',cats:['ad'],cover:'g-product',
    desc:'路人随时看到、听不清声音：先亮品牌，卖点一镜一个，落版停够时间。',
    directive:'按门店屏、电梯屏、户外屏来设计：观众会从任意一秒开始看，离得远，基本听不到声音。开头几秒就让品牌和品类出现；中间每个镜头只讲一个卖点，单拿出来也能看懂；字幕和画面高潮错开出现，字号按真实观看距离放大；结尾落版至少停留两三秒。顺序可以是：看得见的问题 → 真实操作 → 用上之后的场景 → 一两个附加能力 → 可信背书 → 品牌。只用用户提供的事实，不编数据、认证、比例和二维码；演绎的场景要看得出是演绎。节奏是快速亮出、稳定停留、有理由的转场，动感靠动作对比和剪辑，不靠一直旋转晃动。'}),
  craft({id:'epic-scale',name:'大场面尺度',cats:['anime','film'],cover:'g-fire',
    desc:'修仙、战争、宫殿类大场面：用大小对比和前中后景拍出体量，关键动作交给近景。',
    directive:'拍大场面时每个镜头做三件事：一是给出尺度参照，用人和建筑、近处和远处、局部和整体的大小对比说明有多大（例：人影只到城门第二道檐），不写「宏伟壮观」；二是分清前景、中景、远景，每个镜头只有一个视觉重心，要转移注意力就靠运镜或切镜；三是关键剧情动作要看得清，远景只负责交代规模，真正重要的动作交给中景和近景，前后镜头的景别衔接要顺。运镜写明从哪到哪、往哪个方向、多快；声音写清从哪里来。不要凭空加人群、建筑或天气，不改变事情的结果。'}),
  craft({id:'real-footage',name:'真实拍摄感',cats:['film','social','ad'],cover:'g-vlog',
    desc:'去掉 AI 味：动作有准备和反作用，光有方向，场景有生活痕迹，运镜是真机位能做到的。',
    directive:'让画面看起来是真机实拍：动作写出准备、发力和碰到之后的反应，只在接触那一下用慢动作；一段只放一个主要动作，快速动作按「第几秒、在哪、看得见的结果」逐拍写，10 秒内不超过五拍。只用一个方向明确的真实光源，允许轻微过曝和浅景深，少用「电影感、唯美、奢华」这类词。场景日常、带点凌乱，路人不看镜头。运镜限于推轨、手持、稳定器、摇臂这些真实器材能做到的。写出皮肤、旧布料、灰尘这些质感，加一点颗粒，全片同一套调色。环境声始终存在，脚步和动作声比台词小。画面里要不要文字先说清：不要就写明无文字，要就写明内容和位置。'}),
  craft({id:'actor-and-space',name:'人物表演与场景稳定',cats:['drama','anime'],cover:'g-portrait',
    desc:'把人物当演员来写：姿态、步子、视线、手和呼吸；场景里的固定物不漂移、不凭空出现。',
    directive:'人物要像演员一样被指导：写清站姿和走路的分量感、目光看向哪里、克制的表情（如平静里带一点紧张）、手在做什么（自然垂下、轻轻攥着衣角）、呼吸起伏，衣角和头发随风慢半拍地摆动；路人动作自然、不看镜头、不抢戏。场景要稳定：写明房屋、家具、街道、产品这些固定物不会移动、凭空出现或消失，只有人、布料、烟、水、灯光会动；新细节只能因为运镜或遮挡变化才露出来；交代清楚前中后景和左右前后的位置关系。人物的脸型、发型、服装颜色和身材比例全片保持一致。'}),
]

// LibTV 官方快捷（`libtv image shortcut list` / `libtv video hd list` 的项）。在 LibTV 上运行，消耗用户的 LibTV 额度。
// 封面：LibTV 官方的快捷菜单没有预览图，只有分组和图标，这里按同样的分组配一枚自绘的线条图形
const LT_LOOK={
  storyboard_canvas_skill_new:['分镜叙事','board'],storyboard_canvas_skill:['分镜叙事','board'],continuous_storyboard_grid_25:['分镜叙事','grid5'],story_beat_grid_4:['分镜叙事','grid2'],
  frame_prediction_plus_3s:['分镜叙事','clockf'],frame_prediction_minus_5s:['分镜叙事','clockb'],
  multi_camera_grid_9:['空间与机位','grid3'],multi_camera_grid_9_4k:['空间与机位','grid3'],
  character_turnaround_3view:['设定图','person3'],character_face_turnaround_3view:['设定图','face'],character_setting_sheet:['设定图','person'],scene_setting_sheet:['设定图','scene'],
  product_turnaround_3view:['设定图','box3'],product_setting_sheet:['设定图','box'],
  portrait_texture_adjustment:['质感调节','face'],cinematic_lighting_correction:['质感调节','light'],
  'video-hd':['视频处理','hd'],'video-final':['视频处理','play'],
}
const libtv=(scene,name,desc,type='图片',cats=['libtv'])=>({kind:'libtv',id:'libtv-'+scene,scene,name,desc,type,cats,cover:'g-libtv',group:LT_LOOK[scene]?.[0]||'',glyph:LT_LOOK[scene]?.[1]||'board'})
export const LIBTV_SKILLS=[
  libtv('storyboard_canvas_skill_new','调度故事板','带运动轨迹的调度草图分镜',undefined,['libtv','film']),
  libtv('storyboard_canvas_skill','故事板','生成完整剧情片段'),
  libtv('continuous_storyboard_grid_25','25宫格连贯分镜','生成连续分镜长图',undefined,['libtv','film']),
  libtv('story_beat_grid_4','剧情推演四宫格','四格剧情推演',undefined,['libtv','drama']),
  libtv('multi_camera_grid_9','多机位九宫格','同一画面的多个机位'),
  libtv('multi_camera_grid_9_4k','多机位九宫格 4K','多机位，4K 输出'),
  libtv('character_turnaround_3view','角色三视图','正、侧、背视图与脸部特写',undefined,['libtv','anime']),
  libtv('character_face_turnaround_3view','角色脸部三视图','按一张参考图出脸部三视图'),
  libtv('character_setting_sheet','角色设定图','角色主视觉与设定拆解',undefined,['libtv','anime']),
  libtv('scene_setting_sheet','场景设定图','场景主视觉与设定拆解'),
  libtv('product_turnaround_3view','产品三视图','产品多角度与细节',undefined,['libtv','ad']),
  libtv('product_setting_sheet','产品设定图','产品主视觉与设定拆解',undefined,['libtv','ad']),
  libtv('portrait_texture_adjustment','人像质感调节','降低 AI 感，优化人物质感与光影'),
  libtv('cinematic_lighting_correction','电影级光影校正','调整画面光影质感',undefined,['libtv','film']),
  libtv('frame_prediction_plus_3s','画面推演：3 秒后','推演画面后续动作'),
  libtv('frame_prediction_minus_5s','画面推演：5 秒前','还原画面之前的状态'),
  {kind:'libtv',id:'libtv-video-hd',scene:'video-hd',group:LT_LOOK['video-hd'][0],glyph:LT_LOOK['video-hd'][1],name:'视频高清（超分）',desc:'Topaz / 火山画质增强，提升到更高清',type:'视频',cats:['libtv','general'],cover:'g-libtv'},
  {kind:'libtv',id:'libtv-video-final',scene:'video-final',group:LT_LOOK['video-final'][0],glyph:LT_LOOK['video-final'][1],name:'样片转正片',desc:'Seedance 2.5 样片转 1080P 正片（样片 7 天内有效）',type:'视频',cats:['libtv'],cover:'g-libtv'},
]

export const ALL_SKILLS=[...SKILLS,...LIBTV_SKILLS]

/** 使用 craft 技能：把技能要求写进创意描述末尾；已写过同一技能就替换，返回新的创意描述 */
export function applySkillToBrief(brief,skill){
  const tag=`【创作技能·${skill.name}】`
  const lines=String(brief||'').split('\n').filter(l=>!l.startsWith(tag))
  const base=lines.join('\n').replace(/\s+$/,'')
  return (base?base+'\n\n':'')+tag+skill.directive
}

/** 创意描述里已用了哪些技能（按标记识别） */
export function skillsInBrief(brief){
  return SKILLS.filter(s=>String(brief||'').includes(`【创作技能·${s.name}】`)).map(s=>s.id)
}
