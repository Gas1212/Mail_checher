import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { marked } from 'marked'

// Articles are Markdown files in website/content/blog/<slug>.md, read at build time.
// Cover images live in website/public/covers/<slug>.webp (not public/blog: a folder with the
// same name as the /blog page makes the server redirect /blog in a loop). Publishing = add both, then deploy.
const BLOG_DIR = path.join(process.cwd(), 'content', 'blog')

export interface FaqItem {
  q: string
  a: string
}

export interface ArticleMeta {
  slug: string
  title: string
  description: string
  category: string
  categoryColor: string
  author: string
  date: string // YYYY-MM-DD, first publication
  updated: string // YYYY-MM-DD, last real change (= date when never updated)
  cover: string // public path, e.g. /covers/my-slug.webp; '' while the file is missing
  coverAlt: string
  keywords: string[]
  readTime: number
  // Internal links found in the body: tool slugs (/tools/<slug>) with how often each is linked,
  // and blog slugs (/blog/<slug>). Used for the tool <-> article links.
  toolLinks: Record<string, number>
  blogLinks: string[]
}

export interface Article extends ArticleMeta {
  html: string
  faq: FaqItem[]
}

const CATEGORY_COLORS: Record<string, string> = {
  'AI Writing': 'bg-sg-ai-soft text-sg-ai-text',
  SEO: 'bg-sg-teal-soft text-sg-teal-dark',
  'Email Marketing': 'bg-sg-teal-soft text-sg-teal-dark',
  'Social Media': 'bg-sg-browser-soft text-sg-browser-text',
  Productivity: 'bg-sg-chip text-sg-ink',
}

function toDate(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  return typeof value === 'string' ? value : ''
}

// An article can go live before its cover exists: no image is shown until the file is added.
function coverIfPresent(cover: string): string {
  return fs.existsSync(path.join(process.cwd(), 'public', cover)) ? cover : ''
}

function linksIn(content: string) {
  const toolLinks: Record<string, number> = {}
  Array.from(content.matchAll(/\]\(\/tools\/([a-z0-9-]+)\)/g)).forEach((m) => { toolLinks[m[1]] = (toolLinks[m[1]] || 0) + 1 })
  const blogLinks = Array.from(new Set(Array.from(content.matchAll(/\]\(\/blog\/([a-z0-9-]+)\)/g), (m) => m[1])))
  return { toolLinks, blogLinks }
}

function readFile(slug: string): Article | null {
  const file = path.join(BLOG_DIR, `${slug}.md`)
  if (!fs.existsSync(file)) return null

  const { data, content } = matter(fs.readFileSync(file, 'utf8'))
  if (data.draft === true) return null

  const date = toDate(data.date)
  const words = content.split(/\s+/).filter(Boolean).length
  const faq: FaqItem[] = Array.isArray(data.faq)
    ? data.faq.filter((f: FaqItem) => f && f.q && f.a)
    : []
  const faqWords = faq.reduce((n, f) => n + `${f.q} ${f.a}`.split(/\s+/).length, 0)
  const category = String(data.category || 'Productivity')

  return {
    slug,
    title: String(data.title || slug),
    description: String(data.description || ''),
    category,
    categoryColor: CATEGORY_COLORS[category] || CATEGORY_COLORS.Productivity,
    author: String(data.author || 'Sugesto Editorial Team'),
    date,
    updated: toDate(data.updated) || date,
    cover: coverIfPresent(String(data.cover || `/covers/${slug}.webp`)),
    coverAlt: String(data.coverAlt || data.title || ''),
    keywords: Array.isArray(data.keywords) ? data.keywords.map(String) : [],
    readTime: Math.max(1, Math.round((words + faqWords) / 230)),
    ...linksIn(content),
    html: marked.parse(content, { async: false }) as string,
    faq,
  }
}

export function getArticleSlugs(): string[] {
  if (!fs.existsSync(BLOG_DIR)) return []
  return fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    .map((f) => f.replace(/\.md$/, ''))
    .filter((slug) => readFile(slug) !== null)
}

export function getArticle(slug: string): Article | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null
  return readFile(slug)
}

// Newest first. The list page only needs the metadata.
export function getArticles(): ArticleMeta[] {
  return getArticleSlugs()
    .map((slug) => readFile(slug) as Article)
    .map(({ html, faq, ...meta }) => meta)
    .sort((a, b) => b.date.localeCompare(a.date))
}
