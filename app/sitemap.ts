import { MetadataRoute } from 'next'
import { blogPosts } from './blog/blogData'
import { blogHtml } from './blog/blogHtml.generated'

const BASE_URL = 'https://www.img2046.com'
// 工具页最近一次实质改动的日期。以前每次请求都填当天，搜索引擎会忽略这种 lastmod
const SITE_UPDATED = new Date('2026-12-08')

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    // 首页
    {
      url: BASE_URL,
      lastModified: SITE_UPDATED,
      changeFrequency: 'weekly',
      priority: 1,
    },
    // 核心工具 - 高优先级
    {
      url: `${BASE_URL}/compress`,
      lastModified: SITE_UPDATED,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/format-convert`,
      lastModified: SITE_UPDATED,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/crop`,
      lastModified: SITE_UPDATED,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/resize`,
      lastModified: SITE_UPDATED,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    // AI功能
    {
      url: `${BASE_URL}/ai-image-generator`,
      lastModified: SITE_UPDATED,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/ai-logo-design`,
      lastModified: SITE_UPDATED,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    // 编辑工具
    {
      url: `${BASE_URL}/free-canvas`,
      lastModified: SITE_UPDATED,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/filter`,
      lastModified: SITE_UPDATED,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/rounded-corners`,
      lastModified: SITE_UPDATED,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/svg-generator`,
      lastModified: SITE_UPDATED,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    // 创意工具
    {
      url: `${BASE_URL}/text-card-generator`,
      lastModified: SITE_UPDATED,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/text-behind-object`,
      lastModified: SITE_UPDATED,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/ppt-generator`,
      lastModified: SITE_UPDATED,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/photo-vocabulary`,
      lastModified: SITE_UPDATED,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/svg-editor`,
      lastModified: SITE_UPDATED,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    // 内容页面
    {
      url: `${BASE_URL}/blog`,
      lastModified: SITE_UPDATED,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    // 有正文的文章才进站点地图（没正文的文章页设了 noindex）
    ...blogPosts
      .filter((p) => blogHtml[p.slug])
      .map((p) => ({
        url: `${BASE_URL}/blog/${p.slug}`,
        lastModified: new Date(p.updateDate || p.publishDate),
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      })),
  ]
}