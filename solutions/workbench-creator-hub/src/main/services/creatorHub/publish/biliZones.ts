/**
 * 哔哩哔哩投稿分区与创作声明（本机静态清单，纯数据）。
 *
 * 不去调 B 站的分区接口（那是平台私有接口）：这里是投稿页上能看到的常用分区，名称照 B 站页面原文写，
 * 你在投稿页「分区」下拉里按名称选同一项即可。B 站调整分区时以投稿页为准；清单里没有的可以直接填分区号。
 * 名称是平台页面上的原文（用户要在中文的 B 站页面上找同一个字样），所以不翻译。
 */

export interface BiliZone {
  tid: number;
  name: string;
  parent: string;
}

// i18n-ignore：B 站投稿页上的分区名原文
export const BILI_ZONES: readonly BiliZone[] = [
  { tid: 24, name: 'MAD·AMV', parent: '动画' },
  { tid: 25, name: 'MMD·3D', parent: '动画' },
  { tid: 47, name: '短片·手书', parent: '动画' },
  { tid: 210, name: '手办·模玩', parent: '动画' },
  { tid: 86, name: '特摄', parent: '动画' },
  { tid: 27, name: '综合', parent: '动画' },
  { tid: 17, name: '单机游戏', parent: '游戏' },
  { tid: 171, name: '电子竞技', parent: '游戏' },
  { tid: 172, name: '手机游戏', parent: '游戏' },
  { tid: 65, name: '网络游戏', parent: '游戏' },
  { tid: 173, name: '桌游棋牌', parent: '游戏' },
  { tid: 121, name: 'GMV', parent: '游戏' },
  { tid: 136, name: '音游', parent: '游戏' },
  { tid: 201, name: '科学科普', parent: '知识' },
  { tid: 124, name: '社科·法律·心理', parent: '知识' },
  { tid: 228, name: '人文历史', parent: '知识' },
  { tid: 207, name: '财经商业', parent: '知识' },
  { tid: 208, name: '校园学习', parent: '知识' },
  { tid: 209, name: '职业职场', parent: '知识' },
  { tid: 229, name: '设计·创意', parent: '知识' },
  { tid: 122, name: '野生技能协会', parent: '知识' },
  { tid: 95, name: '数码', parent: '科技' },
  { tid: 230, name: '软件应用', parent: '科技' },
  { tid: 231, name: '计算机技术', parent: '科技' },
  { tid: 232, name: '科工机械', parent: '科技' },
  { tid: 138, name: '搞笑', parent: '生活' },
  { tid: 250, name: '出行', parent: '生活' },
  { tid: 251, name: '三农', parent: '生活' },
  { tid: 239, name: '家居房产', parent: '生活' },
  { tid: 161, name: '手工', parent: '生活' },
  { tid: 162, name: '绘画', parent: '生活' },
  { tid: 21, name: '日常', parent: '生活' },
  { tid: 76, name: '美食制作', parent: '美食' },
  { tid: 212, name: '美食侦探', parent: '美食' },
  { tid: 213, name: '美食测评', parent: '美食' },
  { tid: 214, name: '田园美食', parent: '美食' },
  { tid: 215, name: '美食记录', parent: '美食' },
  { tid: 218, name: '喵星人', parent: '动物圈' },
  { tid: 219, name: '汪星人', parent: '动物圈' },
  { tid: 222, name: '小宠异宠', parent: '动物圈' },
  { tid: 221, name: '野生动物', parent: '动物圈' },
  { tid: 75, name: '动物综合', parent: '动物圈' },
  { tid: 28, name: '原创音乐', parent: '音乐' },
  { tid: 31, name: '翻唱', parent: '音乐' },
  { tid: 59, name: '演奏', parent: '音乐' },
  { tid: 30, name: 'VOCALOID·UTAU', parent: '音乐' },
  { tid: 29, name: '音乐现场', parent: '音乐' },
  { tid: 193, name: 'MV', parent: '音乐' },
  { tid: 243, name: '乐评盘点', parent: '音乐' },
  { tid: 244, name: '音乐教学', parent: '音乐' },
  { tid: 130, name: '音乐综合', parent: '音乐' },
  { tid: 20, name: '宅舞', parent: '舞蹈' },
  { tid: 198, name: '街舞', parent: '舞蹈' },
  { tid: 199, name: '明星舞蹈', parent: '舞蹈' },
  { tid: 200, name: '国风舞蹈', parent: '舞蹈' },
  { tid: 154, name: '舞蹈综合', parent: '舞蹈' },
  { tid: 156, name: '舞蹈教程', parent: '舞蹈' },
  { tid: 182, name: '影视杂谈', parent: '影视' },
  { tid: 183, name: '影视剪辑', parent: '影视' },
  { tid: 85, name: '小剧场', parent: '影视' },
  { tid: 184, name: '预告·资讯', parent: '影视' },
  { tid: 71, name: '综艺', parent: '娱乐' },
  { tid: 241, name: '娱乐杂谈', parent: '娱乐' },
  { tid: 242, name: '粉丝创作', parent: '娱乐' },
  { tid: 137, name: '明星综合', parent: '娱乐' },
  { tid: 258, name: '汽车知识科普', parent: '汽车' },
  { tid: 245, name: '赛车', parent: '汽车' },
  { tid: 246, name: '改装玩车', parent: '汽车' },
  { tid: 247, name: '新能源车', parent: '汽车' },
  { tid: 240, name: '摩托车', parent: '汽车' },
  { tid: 227, name: '购车攻略', parent: '汽车' },
  { tid: 176, name: '汽车生活', parent: '汽车' },
  { tid: 235, name: '篮球', parent: '运动' },
  { tid: 249, name: '足球', parent: '运动' },
  { tid: 164, name: '健身', parent: '运动' },
  { tid: 236, name: '竞技体育', parent: '运动' },
  { tid: 237, name: '运动文化', parent: '运动' },
  { tid: 238, name: '运动综合', parent: '运动' },
  { tid: 157, name: '美妆护肤', parent: '时尚' },
  { tid: 252, name: '仿妆cos', parent: '时尚' },
  { tid: 158, name: '穿搭', parent: '时尚' },
  { tid: 159, name: '时尚潮流', parent: '时尚' },
  { tid: 203, name: '热点', parent: '资讯' },
  { tid: 204, name: '环球', parent: '资讯' },
  { tid: 205, name: '社会', parent: '资讯' },
  { tid: 206, name: '综合', parent: '资讯' },
  { tid: 22, name: '鬼畜调教', parent: '鬼畜' },
  { tid: 26, name: '音MAD', parent: '鬼畜' },
  { tid: 126, name: '人力VOCALOID', parent: '鬼畜' },
  { tid: 216, name: '鬼畜剧场', parent: '鬼畜' },
];

export function biliZone(tid: unknown): BiliZone | undefined {
  const n = Number(tid);
  return BILI_ZONES.find((z) => z.tid === n);
}

/** 创作声明（投稿页必填项「创作声明」的选项；转载固定为「内容为转载」） */
export interface BiliStatement {
  value: number;
  /** B 站投稿页上的原文 */
  label: string;
}

// i18n-ignore：B 站投稿页上的选项原文
export const BILI_STATEMENTS: readonly BiliStatement[] = [
  { value: -1, label: '内容无需标注' },
  { value: 1, label: '含AI生成内容' },
  { value: 2, label: '含虚构演绎内容' },
  { value: 3, label: '内容含营销信息' },
  { value: 4, label: '个人观点，仅供参考' },
  { value: -2, label: '内容为转载' },
];

export function biliStatement(v: unknown): BiliStatement {
  const n = Number(v);
  return BILI_STATEMENTS.find((s) => s.value === n) || BILI_STATEMENTS[0];
}
