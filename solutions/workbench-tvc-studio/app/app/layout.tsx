import type { Metadata } from 'next'
export const metadata: Metadata = {
  title: '广告/视频创作工作台',
  description: '用一句创意完成 TVC 广告的故事、分镜、资产与视频制作。',
  icons: { icon: '/favicon.svg' },
}
export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="zh-CN"><head><link rel="stylesheet" href="/studio.css" /></head><body>{children}</body></html>
}
