// Keep the saved platform keys stable for existing projects.
export const channels=[
  ['抖音','抖音','9:16'],['TikTok','TikTok','9:16'],['小红书','小红书','9:16'],
  ['哔哩哔哩','哔哩哔哩（bilibili）','16:9'],['YouTube','YouTube','16:9'],
  ['微信视频号','微信视频号','9:16'],['快手','快手','9:16'],['电视广告','电视广告','16:9']
]
export const channelLabel=value=>channels.find(([key])=>key===value)?.[1]||'其他投放渠道'
export const channelRatio=value=>channels.find(([key])=>key===value)?.[2]

// Use this at display boundaries for service status and errors, including saved
// job messages. Keep original diagnostics for recovery logic and API settings.
export function serviceMessage(value){
  const message=String(value??'')
  // 上游「余额不足」的原文（含旧版存在项目里的）一律换成说得清的提示，不露 JSON 和 request_id
  if(/读图失败 HTTP 402|insufficient[_ ]balance|insufficient_quota/i.test(message)){
    return 'AI 模型账户余额不足。请到当前所用模型服务的平台充值，或在 qiye-app 设置里换一个可用的模型，然后重试。'
  }
  // Previous versions saved the editor's instructions in failed job messages.
  // Only the outcome belongs on the card; keep the record intact for recovery.
  const oldReview=/^((?:镜头\s*[\d–]+\s*[：:]\s*)?(?:(?:镜头\s*[\d–]+|分镜时间表|全片旁白)\s*复核未完成|(?:分镜提示词复核|本镜静帧画面提示词|资产清单复核)仍需修正))[。：:]\s*(.+)$/su.exec(message)
  if(oldReview&&/请|替换|改为|原文修订|填写|复核须|原样使用/u.test(oldReview[2])){
    return oldReview[1].replace(/仍需修正$/u,'未完成')+'。'
  }
  if(/params\.modeType\s*=\s*image2image/i.test(message)&&/当前为\s*text2image/i.test(message)){
    return '参考图与生图模式不匹配，任务未能开始。请重新生成。'
  }
  let text=message
    .replace(/https?:\/\/[^\s<>"'，。；）]+/gi,'服务地址')
    .replace(/(?:[\w-]+\.)+(?:com|tv|art|cn|io|ai)\b(?:\/[^\s<>"'，。；）]*)?/gi,'服务地址')
    .replace(/(?:doubao[-_ ]+)?seedream(?:[-_ ]*\d+(?:[._-]\d+)*(?:[-_ ]*(?:pro|lite))?)?/gi,'图片模型')
    .replace(/(?:doubao[-_ ]+)?seedance(?:[-_ ]*\d+(?:[._-]\d+)*(?:[-_ ]*fast)?)?|magi[-_ ]?2/gi,'视频模型')
    .replace(/seed[-_ ]*audio(?:[-_ ]*\d+(?:[._-]\d+)*)?/gi,'音频模型')
    .replace(/deepseek(?:[-_](?:chat|reasoner|flash|pro))?\s*(?:服务)?/gi,'文本服务')
    .replace(/(?:lib[\s_-]*tv|liblib(?:ai)?|哩布哩布(?:AI)?|即梦(?:云服务|AI)?|jimeng|dreamina|火山(?:引擎|方舟)?|方舟|volcengine|doubao|豆包)[ \t]*/gi,'生成服务')
    .replace(/生成服务\s*(?:生成服务|服务)/g,'生成服务')
  return text
}
