import { NextResponse, type NextRequest } from 'next/server'

// 2026-12-08 下线的 AI 页面：接口 key 失效、功能不可用，301 到最相近的工具（花叔定「下线并301」）
const GONE_AI: Record<string, string> = {
  '/ai-logo-design': '/svg-generator',
  '/ai-image-generator': '/',
  '/photo-vocabulary': '/',
}

export function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname
  // AIDEX 目录（约2000个模板页）已于 2026-10-03 下线。返回 410 告诉谷歌这些网址是永久删除，比 404 下架得快。
  if (path === '/aidex' || path.startsWith('/aidex/')) {
    return new NextResponse('<!doctype html><meta charset="utf-8"><title>410 Gone</title><p>AIDEX 已下线。<a href="/">返回图像魔方首页</a></p>', {
      status: 410,
      headers: { 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex' },
    })
  }
  const base = Object.keys(GONE_AI).find((k) => path === k || path.startsWith(k + '/'))
  if (base) return NextResponse.redirect(new URL(GONE_AI[base], req.url), 301)
  return NextResponse.next()
}

export const config = {
  matcher: ['/aidex', '/aidex/:path*', '/ai-logo-design', '/ai-logo-design/:path*', '/ai-image-generator', '/ai-image-generator/:path*', '/photo-vocabulary', '/photo-vocabulary/:path*'],
}
