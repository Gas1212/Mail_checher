// Internal links between tools and blog articles, computed at build time from the articles' own links.
// - A tool page shows the guides that link to it (most links first), topped up with guides on the
//   same subject when fewer than three link to it.
// - An article shows the tools it links to, and three related articles.
import { getArticles, type ArticleMeta } from '@/lib/blog'
import { TOOL_CATEGORIES, type CatalogTool, type ToolCategoryId } from '@/lib/toolsCatalog'

export interface GuideLink {
  slug: string
  title: string
  description: string
  category: string
  categoryColor: string
  cover: string
  coverAlt: string
  readTime: number
}

// Guides on the same subject, used when fewer than three articles link to a tool.
// Categories without a matching subject (PDF, utilities) get no top-up.
const SUBJECT_GUIDES: Partial<Record<ToolCategoryId, string[]>> = {
  'email-validation': ['ai-email-marketing', 'email-subject-line-examples', 'ai-tools-for-marketing'],
  'email-marketing': ['ai-email-marketing', 'email-subject-line-examples', 'ai-copywriting'],
  seo: ['keyword-analysis-seo', 'seo-content-writing', 'competitor-keyword-research'],
  image: ['ai-product-descriptions', 'free-ai-tools-content-creation', 'social-media-post-ideas'],
  audio: ['free-ai-tools-content-creation', 'youtube-keyword-research', 'what-is-ai-writing-assistant'],
}

const toGuide = ({ slug, title, description, category, categoryColor, cover, coverAlt, readTime }: ArticleMeta): GuideLink => ({
  slug, title, description, category, categoryColor, cover, coverAlt, readTime,
})

function toolCategory(toolSlug: string): ToolCategoryId | undefined {
  return TOOL_CATEGORIES.find((c) => c.tools.some((t) => t.href === `/tools/${toolSlug}`))?.id
}

export function getGuidesForTool(toolSlug: string, limit = 3): GuideLink[] {
  const articles = getArticles()
  const linking = articles
    .filter((a) => a.toolLinks[toolSlug])
    .sort((a, b) => b.toolLinks[toolSlug] - a.toolLinks[toolSlug] || b.date.localeCompare(a.date))

  const picked = linking.slice(0, limit)
  const category = toolCategory(toolSlug)
  for (const slug of (category && SUBJECT_GUIDES[category]) || []) {
    if (picked.length >= limit) break
    const a = articles.find((x) => x.slug === slug)
    if (a && !picked.includes(a)) picked.push(a)
  }
  return picked.map(toGuide)
}

export function getToolsInArticle(article: ArticleMeta): CatalogTool[] {
  const all = TOOL_CATEGORIES.flatMap((c) => c.tools)
  return Object.keys(article.toolLinks)
    .map((slug) => all.find((t) => t.href === `/tools/${slug}`))
    .filter((t): t is CatalogTool => Boolean(t))
}

// Related articles: shared tools, links in either direction and the same category raise the score.
export function getRelatedArticles(article: ArticleMeta, limit = 3): GuideLink[] {
  const mine = Object.keys(article.toolLinks)
  return getArticles()
    .filter((a) => a.slug !== article.slug)
    .map((a) => {
      let score = mine.filter((t) => a.toolLinks[t]).length
      if (article.blogLinks.includes(a.slug) || a.blogLinks.includes(article.slug)) score += 2
      if (a.category === article.category) score += 1
      return { a, score }
    })
    .sort((x, y) => y.score - x.score || y.a.date.localeCompare(x.a.date))
    .slice(0, limit)
    .map(({ a }) => toGuide(a))
}
