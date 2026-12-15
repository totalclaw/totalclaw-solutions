// 自有模型还没配好（没选服务或没填密钥）时，本机服务、qiye-app 生成服务和页面都用这一句。
// 页面认出这句后不把资产 / 镜头标成「生成失败，请重绘」（重绘也没用），而是在页面顶部提示并给「去模型配置」按钮。
// src/main/media-gateway.cjs 的 ARK_NOT_READY 是同一句（CommonJS 不能引用这里，由测试保证一致）。
export const MODEL_SETUP_MESSAGE='还没有配置图片和视频的自有模型。请先在「模型配置」里选好服务，并填写服务账号的密钥。'
// 1.5.12 及以前是另一句（还点名了豆包），已经存在项目里的也要认得
const LEGACY='请先在「模型配置」里给图片、视频配置自有模型'
export const isModelSetupError=text=>{const s=String(text||'');return s.includes(MODEL_SETUP_MESSAGE)||s.includes(LEGACY)}
