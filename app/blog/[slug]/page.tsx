import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { blogPosts } from '../blogData'
import { blogHtml } from '../blogHtml.generated'
import BlogPostView from './BlogPostView'

const BASE = 'https://www.img2046.com'

// 注意：不要加 dynamicParams = false。本站 OpenNext 没配增量缓存，预渲染结果不会被直接使用，
// 设了它所有文章在 Workers 上都会 404（2026-12-08 本地预览实测）。未知文章由下面的 notFound() 返回 404。
export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = blogPosts.find((p) => p.slug === slug)
  if (!post) return {}
  const url = `${BASE}/blog/${post.slug}`
  const title = `${post.title} | 图像魔方`
  return {
    title: { absolute: title },
    description: post.excerpt,
    keywords: post.tags,
    // 每篇文章用自己的网址做 canonical（以前继承 /blog，所有文章都被当成知识库首页的副本）
    alternates: { canonical: url },
    // 还没有正文的文章只有标题和摘要，先不让搜索引擎收录
    robots: blogHtml[post.slug] ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      title,
      description: post.excerpt,
      url,
      siteName: '图像魔方',
      type: 'article',
      publishedTime: post.publishDate,
      modifiedTime: post.updateDate || post.publishDate,
      locale: 'zh_CN',
    },
    twitter: { card: 'summary_large_image', title, description: post.excerpt },
  }
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  const post = blogPosts.find((p) => p.slug === slug)
  if (!post) notFound()
  return <BlogPostView post={post} html={blogHtml[post.slug] || ''} />
}
