export const premiumImageDirection = '你现在是世界顶级的视觉策划专家。你的任务是根据我的要求或者我提供的产品图片，生成图片，需要高端的创意产品展示，需达到国际4A水准。无边框和镜头标号。通过光影对比营造强烈的视觉冲击力与电影质感。'

export const creativeRoles = Object.freeze({
  story: '你现在是世界顶级的短片导演及视觉策划专家。你的任务是根据我提供的信息，构思并策划一支视频广告，高端的创意产品展示广告，需达到国际4A水准。请运用丰富的景别切换与动态构图，通过光影对比营造强烈的视觉冲击力与电影质感。',
  storyboard: '你是一位世界顶级的 TVC 短片导演、摄影指导及视觉策划专家。',
  art: '你是一位高端广告制作的美术指导。',
  music: '你是一位国际广告作曲家兼音乐总监。',
  copy: '你是一位国际 4A 广告公司的资深文案创意总监。',
  voice: '你是一位 TVC 配音导演。',
  video: '你负责复核本镜的出镜资产、动作与拍摄要求。',
})

export const storyboardFrameDirection = '为本镜确定一个值得停留的画面：让观众第一眼看清视觉重点，并从本镜获得新的信息。按本镜任务选择机位、景别、裁切和焦点，让光影与动作共同表达意图。剧情镜头遵循人物的处境和视线；产品特写展示具体的结构、触点或材质变化。以本镜可用的参考和已确认的资产为准，还原产品的结构、颜色、材质和使用状态。遵守项目画幅，画面无边框和镜头标号。'

export function withCreativeRole(prompt, role) {
  const body = prompt.trimStart()
  return body.startsWith(role) ? body : role + '\n' + body
}

// Older 1.1 drafts and canvas quotes can still start with this stock preamble.
export const legacyVideoRole = '你是一位世界顶级的 TVC 商业广告导演兼摄影指导。高端的创意产品展示，需达到国际4A水准。'
const videoBoilerplate = [legacyVideoRole, storyboardFrameDirection, premiumImageDirection]

export function stripVideoDirection(prompt) {
  const body = prompt.trimStart().replace(/^(分镜构图参考 \{\{(?:Mixed|Image) \d+\}\}：只参考本镜机位、裁切、光影与产品状态。产品和角色外观以各自的原资产图为准)；画面中不出现参考图的边框或镜头标号。$/gm,'$1。')
  if (!videoBoilerplate.some(line => body.includes(line))) return body
  // A review may have inserted asset anchors above a legacy editor draft.
  // Remove only complete stock lines and retain the director's authored shot text.
  return body.split(/\r?\n/).filter(line => !videoBoilerplate.includes(line.trim())).join('\n').trimStart()
}
