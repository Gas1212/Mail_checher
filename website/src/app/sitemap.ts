import { MetadataRoute } from 'next'
import { ALL_TOOLS } from '@/lib/toolsCatalog'
import { getArticles } from '@/lib/blog'

const BASE_URL = 'https://sugesto.xyz'

// Date of the last real change to the pages below. Update it when their content changes:
// Google trusts lastmod only when it is accurate.
const SITE_UPDATED = new Date('2026-12-06')

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: `${BASE_URL}${path}`,
    lastModified: SITE_UPDATED,
    priority,
  })

  const mainPages = [
    page('', 1.0),
    page('/tools', 0.9),
    page('/pricing', 0.8),
    page('/about', 0.5),
    page('/contact', 0.4),
    page('/privacy', 0.2),
    page('/terms', 0.2),
    page('/refund', 0.2),
  ]

  // Every tool from the catalog, so a new tool is listed as soon as it is in the menu.
  const toolPages = ALL_TOOLS.map((t) => page(t.href, 0.8))

  // Blog articles come from website/content/blog, so a new article is listed at the next build.
  const posts = getArticles()
  const blogPages: MetadataRoute.Sitemap = posts.length
    ? [
        { ...page('/blog', 0.6), lastModified: new Date(posts[0].date) },
        ...posts.map((p) => ({
          url: `${BASE_URL}/blog/${p.slug}`,
          lastModified: new Date(p.updated),
          priority: 0.6,
        })),
      ]
    : []

  return [...mainPages, ...toolPages, ...blogPages]
}
