const fs = require('fs')
const path = require('path')

const DOMAIN = 'https://www.praeviastudio.com'
const POSTS_DIR = path.join(__dirname, 'blogs', 'posts')
const JSON_OUT = path.join(__dirname, 'blogs', 'posts.json')
const SITEMAP_OUT = path.join(__dirname, 'sitemap.xml')

function walkPosts(dir, fileList = []) {
  if (!fs.existsSync(dir)) return fileList
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      walkPosts(fullPath, fileList)
    } else if (
      entry.name.endsWith('.html') &&
      !entry.name.includes('temp') &&
      !entry.name.includes('template')
    ) {
      fileList.push(fullPath)
    }
  }
  return fileList
}

function getMeta(html, name) {
  const regex = new RegExp(
    `<meta\\s+name=["']${name}["']\\s+content=["']([^"']+)["']`,
    'i',
  )
  const match = html.match(regex)
  return match ? match[1] : ''
}

const files = walkPosts(POSTS_DIR)
const posts = files.map((filePath) => {
  const html = fs.readFileSync(filePath, 'utf8')
  const relPath = path.relative(__dirname, filePath).replace(/\\/g, '/')
  const slug = relPath.endsWith('/index.html')
    ? `/${relPath.slice(0, -10)}`
    : `/${relPath}`

  const titleMatch = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)
  const title =
    getMeta(html, 'post-title') ||
    (titleMatch ? titleMatch[1].replace(/<[^>]+>/g, '').trim() : 'Untitled')
  const category = getMeta(html, 'post-category') || 'AI Tools'
  const categorySlug = category.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const date = getMeta(html, 'post-date') || '2026-12-13'
  const readTime = getMeta(html, 'post-read-time') || '6 min read'
  const image = getMeta(html, 'post-image') || '/blogs/posts/2026/12/01.png'
  const excerpt = getMeta(html, 'description') || ''
  const featured = getMeta(html, 'post-featured') === 'true'
  const editorsPick = getMeta(html, 'post-editors-pick') === 'true'
  const mustRead = getMeta(html, 'post-must-read') === 'true'

  const displayDate = new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return {
    title,
    slug,
    category,
    categorySlug,
    date,
    displayDate,
    readTime,
    author: 'SUVAL',
    featured,
    editorsPick,
    mustRead,
    image,
    excerpt,
  }
})

posts.sort((a, b) => new Date(b.date) - new Date(a.date))
fs.writeFileSync(JSON_OUT, JSON.stringify(posts, null, 2))

const staticRoutes = [
  { loc: '/', priority: '1.0' },
  { loc: '/about/', priority: '0.7' },
  { loc: '/contact/', priority: '0.7' },
  { loc: '/category/ai-tools/', priority: '0.8' },
  { loc: '/category/web-builders/', priority: '0.8' },
  { loc: '/category/workflows/', priority: '0.8' },
  { loc: '/category/case-studies/', priority: '0.8' },
  { loc: '/privacy-policy/', priority: '0.4' },
  { loc: '/disclaimer/', priority: '0.4' },
  { loc: '/terms/', priority: '0.4' },
]

const today = new Date().toISOString().split('T')[0]
const xmlEntries = [
  ...staticRoutes.map(
    (r) =>
      `  <url>\n    <loc>${DOMAIN}${r.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${r.priority}</priority>\n  </url>`,
  ),
  ...posts.map(
    (p) =>
      `  <url>\n    <loc>${DOMAIN}${p.slug}</loc>\n    <lastmod>${p.date}</lastmod>\n    <priority>0.9</priority>\n  </url>`,
  ),
]

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xmlEntries.join('\n')}\n</urlset>\n`
fs.writeFileSync(SITEMAP_OUT, sitemapXml)

console.log(
  `Updated posts.json (${posts.length} posts) and sitemap.xml successfully.`,
)
