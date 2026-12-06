import { MetadataRoute } from 'next'
import { ALL_TOOLS } from '@/lib/toolsCatalog'

const BASE_URL = 'https://sugesto.xyz'
const BLOG_API = 'https://api.sugesto.xyz'

// Date of the last real change to the pages below. Update it when their content changes:
// Google trusts lastmod only when it is accurate.
const SITE_UPDATED = new Date('2026-12-06')

interface BlogSlug {
  slug: string
  updated_at?: string
}

async function getBlogSlugs(): Promise<BlogSlug[]> {
  try {
    const res = await fetch(`${BLOG_API}/api/blog/slugs/`, { next: { revalidate: 3600 } })
    if (!res.ok) return []
    const data: unknown = await res.json()
    if (!Array.isArray(data)) return []
    return data
      .map((s) => (typeof s === 'string' ? { slug: s } : (s as BlogSlug)))
      .filter((s) => s && typeof s.slug === 'string')
  } catch {
    return []
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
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

  const posts = await getBlogSlugs()
  const blogPages: MetadataRoute.Sitemap = posts.length
    ? [
        page('/blog', 0.6),
        ...posts.map((p) => ({
          url: `${BASE_URL}/blog/${p.slug}`,
          lastModified: p.updated_at ? new Date(p.updated_at) : SITE_UPDATED,
          priority: 0.6,
        })),
      ]
    : []

  return [...mainPages, ...toolPages, ...blogPages]
}
