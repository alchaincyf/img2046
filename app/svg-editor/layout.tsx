import type { Metadata } from 'next'
import type { ReactNode } from 'react'

// 本页自己的 canonical：不写的话会继承根布局里首页的 canonical，被谷歌当成首页的副本
export const metadata: Metadata = {
  // 以前没有自己的标题和描述，继承首页的，和首页重复
  title: { absolute: '在线 SVG 绘图编辑器 - 拖拽绘制和编辑矢量图形 | 图像魔方' },
  description: '免费的在线 SVG 绘图编辑器：用矩形、圆形、线条、文字和钢笔工具直接在画布上绘制矢量图，调整颜色和样式，导出 SVG 文件。在浏览器里完成，不用安装软件。',
  alternates: {
    canonical: 'https://www.img2046.com/svg-editor',
  },
}

export default function Layout({ children }: { children: ReactNode }) {
  return children
}
