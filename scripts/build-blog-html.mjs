// 把 content/blog/*.md 转成 HTML，写进 app/blog/blogHtml.generated.ts。
// 文章页是服务端组件，只把当前这篇的 HTML 传给页面，不会把全部文章打进前端包。
// 改了 content/blog 之后运行：node scripts/build-blog-html.mjs
import { readFileSync, readdirSync, existsSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { marked } from 'marked'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dir = join(root, 'content', 'blog')

// 主题是已失效 AI 功能的文章先不放正文（页面会 noindex），等功能恢复再放
// （2026-12-08：AI 抠图页面根本不存在，文生图和 Logo 的接口 key 已失效）
const SKIP = new Set([
  'ai-background-removal-tutorial',
  'remove-unwanted-background-easily',
  'ai-image-generation-tutorial',
  'generate-unique-images-for-blog-posts',
  'ai-logo-design-guide',
])

// 页面上真正存在的文章（blogData 里登记的）
const dataSlugs = new Set(
  [...readFileSync(join(root, 'app', 'blog', 'blogData.ts'), 'utf8').matchAll(/slug: "([^"]+)"/g)].map((m) => m[1]),
)
const files = readdirSync(dir).filter((f) => f.endsWith('.md'))
const withBody = new Set(files.map((f) => f.replace(/\.md$/, '')).filter((s) => dataSlugs.has(s) && !SKIP.has(s)))

// 站内链接指向不存在的页面或没有正文的文章时，去掉链接只留文字，避免死链
function routeExists(path) {
  if (path === '/' || path === '/blog') return true
  const blog = path.match(/^\/blog\/([a-z0-9-]+)/)
  if (blog) return withBody.has(blog[1])
  const top = path.split(/[/?#]/)[1]
  return existsSync(join(root, 'app', top))
}
// 2026-12-08 下线的 AI 页面（中间件 301）：Logo 改链到 SVG 编辑器（/svg-generator；/svg-editor 前端报错打不开）；文生图、拍照学单词没有对应工具，只留文字
const MOVED = { '/ai-logo-design': '/svg-generator' }
const OFFLINE = ['/ai-image-generator', '/photo-vocabulary']
function fixLinks(md) {
  return md.replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, (all, text, href) => {
    const top = '/' + href.split(/[/?#]/)[1]
    if (MOVED[top]) return `[${text}](${MOVED[top]})`
    if (OFFLINE.includes(top)) return text
    return routeExists(href) ? all : text
  })
}

const out = {}
for (const file of files.sort()) {
  const slug = file.replace(/\.md$/, '')
  if (!withBody.has(slug)) continue
  // 页面已经用 blogData 里的标题渲染 H1，去掉正文开头的一级标题，避免一页两个 H1
  const md = readFileSync(join(dir, file), 'utf8').replace(/^\s*#\s+[^\n]*\n/, '')
  out[slug] = marked.parse(fixLinks(md), { gfm: true })
}

const body =
  '// 由 scripts/build-blog-html.mjs 生成，不要手改。\n' +
  'export const blogHtml: Record<string, string> = ' +
  JSON.stringify(out, null, 2) +
  '\n'
writeFileSync(join(root, 'app', 'blog', 'blogHtml.generated.ts'), body)
console.log(`blogHtml: ${Object.keys(out).length} 篇`)
