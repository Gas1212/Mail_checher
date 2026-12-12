import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { getArticle, getArticleSlugs } from '@/lib/blog'
import { getToolsInArticle, getRelatedArticles } from '@/lib/blogLinks'
import { GuideCards } from '@/components/blog/ToolGuides'
import { toolIcon } from '@/lib/toolIcons'

const BASE_URL = 'https://sugesto.xyz'
const DEFAULT_IMAGE = '/og-image.png' // used while an article has no cover yet

interface Props {
  params: { slug: string }
}

// Every article is built ahead of time; an unknown slug is a 404.
export const dynamicParams = false

export function generateStaticParams() {
  return getArticleSlugs().map((slug) => ({ slug }))
}

export function generateMetadata({ params }: Props): Metadata {
  const article = getArticle(params.slug)
  if (!article) return {}
  const url = `${BASE_URL}/blog/${article.slug}`
  const image = article.cover || DEFAULT_IMAGE
  return {
    title: article.title,
    description: article.description,
    keywords: article.keywords,
    alternates: { canonical: url },
    openGraph: {
      title: article.title,
      description: article.description,
      url,
      type: 'article',
      publishedTime: article.date,
      modifiedTime: article.updated,
      authors: [article.author],
      images: article.cover
        ? [{ url: article.cover, width: 1600, height: 900, alt: article.coverAlt }]
        : [image],
    },
    twitter: { card: 'summary_large_image', title: article.title, description: article.description },
  }
}

function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC',
  })
}

export default function ArticlePage({ params }: Props) {
  const article = getArticle(params.slug)
  if (!article) notFound()

  const tools = getToolsInArticle(article)
  const related = getRelatedArticles(article)
  const url = `${BASE_URL}/blog/${article.slug}`
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: article.title,
      description: article.description,
      image: `${BASE_URL}${article.cover || DEFAULT_IMAGE}`,
      datePublished: article.date,
      dateModified: article.updated,
      author: { '@type': 'Organization', name: article.author, url: BASE_URL },
      publisher: {
        '@type': 'Organization',
        name: 'Sugesto',
        url: BASE_URL,
        logo: { '@type': 'ImageObject', url: `${BASE_URL}/android-chrome-512x512.png` },
      },
      mainEntityOfPage: url,
      keywords: article.keywords.join(', '),
      articleSection: article.category,
      inLanguage: 'en-US',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Blog', item: `${BASE_URL}/blog` },
        { '@type': 'ListItem', position: 2, name: article.title, item: url },
      ],
    },
    ...(article.faq.length
      ? [{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: article.faq.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        }]
      : []),
  ]

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <Navbar />
      <main className="min-h-screen bg-sg-bg pt-24 pb-16">
        <article className="max-w-3xl mx-auto px-4 sm:px-6">
          <nav className="mb-8 text-sm text-sg-muted">
            <Link href="/blog" className="hover:text-sg-teal-dark transition-colors">Blog</Link>
            <span className="mx-2">/</span>
            <span className="text-sg-body">{article.title}</span>
          </nav>

          <span className={`inline-block text-xs font-semibold px-3 py-1 rounded-full mb-4 ${article.categoryColor}`}>
            {article.category}
          </span>

          <h1 className="text-3xl sm:text-4xl font-bold text-sg-ink mb-4 leading-tight">
            {article.title}
          </h1>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-sg-muted mb-8">
            <span>By {article.author}</span>
            <span>·</span>
            <span>{article.readTime} min read</span>
            <span>·</span>
            <span>
              Last updated <time dateTime={article.updated}>{formatDate(article.updated)}</time>
            </span>
          </div>

          {article.cover && (
            <div className="mb-10 rounded-mod overflow-hidden border border-sg-line">
              <img
                src={article.cover}
                alt={article.coverAlt}
                width={1600}
                height={900}
                className="w-full h-auto"
              />
            </div>
          )}

          <div
            className="prose prose-lg prose-sugesto max-w-none"
            dangerouslySetInnerHTML={{ __html: article.html }}
          />

          {article.faq.length > 0 && (
            <section className="prose prose-lg prose-sugesto max-w-none mt-12">
              <h2>Frequently asked questions</h2>
              <dl>
                {article.faq.map((f) => (
                  <div key={f.q}>
                    <dt className="font-semibold text-sg-ink">{f.q}</dt>
                    <dd className="ml-0">{f.a}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {tools.length > 0 && (
            <section className="mt-12 rounded-mod border border-sg-line bg-white p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-sg-ink">Tools used in this guide</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {tools.map((t) => {
                  const Icon = toolIcon(t.href)
                  return (
                    <li key={t.href}>
                      <Link
                        href={t.href}
                        className="group flex h-full items-start gap-3 rounded-mod border border-sg-line p-3 transition-colors hover:border-sg-teal"
                      >
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-sg-teal/10 text-sg-teal">
                          <Icon className="h-4 w-4" aria-hidden />
                        </span>
                        <span>
                          <span className="block font-medium text-sg-ink group-hover:text-sg-teal">{t.name}</span>
                          <span className="mt-0.5 block text-sm text-sg-muted">{t.description}</span>
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          )}

          {related.length > 0 && (
            <div className="mt-12">
              <GuideCards guides={related} heading="Related articles" />
            </div>
          )}

          <div className="mt-12 pt-8 border-t border-sg-line">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-sg-teal hover:text-sg-teal-dark font-medium transition-colors"
            >
              ← Back to Blog
            </Link>
          </div>
        </article>
      </main>
      <Footer />
    </>
  )
}
