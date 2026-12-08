'use client'

import React from 'react'
import { Box, Typography, Container, Chip, Divider, Paper } from '@mui/material'
import CalendarTodayIcon from '@mui/icons-material/CalendarToday'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import Link from 'next/link'
import { blogPosts, type BlogPost } from '../blogData'

// 文章数据由服务端页面（page.tsx）查好传进来；html 是 content/blog 里的正文，没有正文时只显示摘要
export default function BlogPostView({ post, html }: { post?: BlogPost; html: string }) {
  if (!post) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Typography variant="h4" sx={{ mb: 2 }}>
          文章不存在
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          该文章可能已被移动或删除。
        </Typography>
        <Link href="/blog" style={{ textDecoration: 'none', color: 'inherit' }}>
          返回知识库
        </Link>
      </Container>
    )
  }

  // 相关文章推荐
  const relatedPosts = blogPosts
    .filter(p => p.slug !== post.slug && (
      p.category === post.category ||
      p.tags.some(tag => post.tags.includes(tag))
    ))
    .slice(0, 3)

  return (
    <Container maxWidth="md" sx={{ py: 8 }}>
      {/* 面包屑导航 */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="body2" color="text.secondary">
          <Link href="/" style={{ textDecoration: 'none', color: 'inherit' }}>首页</Link>
          {' / '}
          <Link href="/blog" style={{ textDecoration: 'none', color: 'inherit' }}>知识库</Link>
          {' / '}
          <span>{post.category}</span>
        </Typography>
      </Box>

      {/* 文章标题 */}
      <Typography variant="h1" component="h1" sx={{ fontSize: { xs: '2rem', md: '2.5rem' }, fontWeight: 'bold', mb: 2 }}>
        {post.title}
      </Typography>

      {/* 文章元信息 */}
      <Box sx={{ display: 'flex', gap: 3, mb: 3, flexWrap: 'wrap', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CalendarTodayIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
          <Typography variant="body2" color="text.secondary">
            {post.publishDate}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AccessTimeIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
          <Typography variant="body2" color="text.secondary">
            阅读时间 {post.readTime}
          </Typography>
        </Box>
        <Chip label={post.category} size="small" color="primary" />
      </Box>

      {/* 封面图：blogData 里的 coverImage 文件一张都不存在（public/images/blog 没有这个目录），
          显示出来是破图，先不渲染；有真图后再恢复 */}

      {/* 文章摘要 */}
      <Paper elevation={0} sx={{ bgcolor: 'grey.100', p: 3, mb: 4, borderLeft: 4, borderColor: 'primary.main' }}>
        <Typography variant="body1" sx={{ fontStyle: 'italic', lineHeight: 1.8 }}>
          {post.excerpt}
        </Typography>
      </Paper>

      {/* 文章内容 */}
      <Box
        sx={{
          '& h2': { mt: 4, mb: 2, fontSize: '1.75rem', fontWeight: 'bold' },
          '& h3': { mt: 3, mb: 1.5, fontSize: '1.5rem', fontWeight: 'bold' },
          '& p': { mb: 2, lineHeight: 1.8 },
          '& ul, & ol': { mb: 2, pl: 3 },
          '& li': { mb: 1 },
          '& code': { bgcolor: 'grey.100', px: 1, py: 0.5, borderRadius: 1, fontFamily: 'monospace' },
          '& pre': { bgcolor: 'grey.100', p: 2, borderRadius: 1, overflow: 'auto', mb: 2 },
          '& img': { maxWidth: '100%', height: 'auto', borderRadius: 1, my: 2 },
          '& table': { width: '100%', borderCollapse: 'collapse', mb: 2, display: 'block', overflowX: 'auto' },
          '& th, & td': { border: '1px solid', borderColor: 'grey.300', px: 1.5, py: 1, textAlign: 'left', verticalAlign: 'top' },
          '& th': { bgcolor: 'grey.100', fontWeight: 'bold' },
          '& blockquote': { borderLeft: 4, borderColor: 'grey.300', pl: 2, ml: 0, color: 'text.secondary' },
          '& a': { color: 'primary.main', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }
        }}
        dangerouslySetInnerHTML={{ __html: html }}
      />

      <Divider sx={{ my: 4 }} />

      {/* 标签 */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          相关标签
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {post.tags.map(tag => (
            <Chip key={tag} label={tag} size="small" variant="outlined" />
          ))}
        </Box>
      </Box>

      {/* 相关文章 */}
      {relatedPosts.length > 0 && (
        <>
          <Divider sx={{ my: 4 }} />
          <Typography variant="h6" gutterBottom sx={{ mb: 3 }}>
            相关文章推荐
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {relatedPosts.map(relatedPost => (
              <Link key={relatedPost.slug} href={`/blog/${relatedPost.slug}`} style={{ textDecoration: 'none' }}>
                <Paper
                  elevation={1}
                  sx={{
                    p: 2,
                    transition: 'all 0.2s',
                    '&:hover': {
                      boxShadow: 3,
                      transform: 'translateX(8px)'
                    }
                  }}
                >
                  <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                    {relatedPost.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {relatedPost.excerpt}
                  </Typography>
                </Paper>
              </Link>
            ))}
          </Box>
        </>
      )}
    </Container>
  )
}
