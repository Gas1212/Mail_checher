'use client'

import Link from 'next/link'
import { ChevronDown, ArrowRight } from 'lucide-react'
import { useCurrentTool } from '@/components/tools/ToolHero'
import { JsonLd, ORGANIZATION_ID, WEBSITE_ID } from '@/components/seo/StructuredData'
import { TOOL_SEO } from '@/lib/toolSeo'
import { toolIcon } from '@/lib/toolIcons'
import { isFreeTool, type CatalogTool, type ToolCategory } from '@/lib/toolsCatalog'
import { useToolGuides, GuideList, GuideCards } from '@/components/blog/ToolGuides'

interface FAQ {
  q: string
  a: string
}

interface Section {
  h2: string
  content: string // paragraphs separated by \n\n
}

interface ToolContentProps {
  sections: Section[]
  faqs: FAQ[]
  schemaId?: string
}

const BASE = 'https://sugesto.xyz'

const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)

/** Splits a paragraph into its first sentence and the rest, so the answer can be shown first. */
function splitLead(p: string): [string, string] {
  const m = p.match(/^([\s\S]{20,260}?[.!?])\s+([\s\S]*)$/)
  return m ? [m[1], m[2]] : [p, '']
}

const APP_CATEGORY: Record<string, string> = {
  'email-validation': 'BusinessApplication',
  'email-marketing': 'BusinessApplication',
  seo: 'DeveloperApplication',
  pdf: 'UtilitiesApplication',
  image: 'MultimediaApplication',
  audio: 'MultimediaApplication',
  utilities: 'UtilitiesApplication',
}

function buildSchema(tool: CatalogTool | undefined, category: ToolCategory | undefined, faqs: FAQ[]) {
  const graph: object[] = []
  if (tool) {
    const url = `${BASE}${tool.href}`
    const slug = tool.href.split('/').pop() || ''
    const seo = TOOL_SEO[slug]
    if (slug !== 'chrome-extensions') {
      graph.push({
        '@type': 'WebApplication',
        '@id': `${url}#app`,
        name: tool.name,
        url,
        description: seo?.description || tool.description,
        applicationCategory: APP_CATEGORY[category?.id || ''] || 'UtilitiesApplication',
        operatingSystem: 'Any (web browser)',
        browserRequirements: 'Requires JavaScript and a modern web browser.',
        isAccessibleForFree: !tool.pro,
        offers: tool.pro
          ? { '@type': 'Offer', price: '12', priceCurrency: 'USD', category: 'subscription', url: `${BASE}/pricing` }
          : { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': ORGANIZATION_ID },
      })
    }
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: BASE },
        { '@type': 'ListItem', position: 2, name: 'Tools', item: `${BASE}/tools` },
        { '@type': 'ListItem', position: 3, name: tool.name, item: url },
      ],
    })
    graph.push({ '@type': 'WebPage', '@id': url, url, name: seo?.title || tool.name, isPartOf: { '@id': WEBSITE_ID } })
  }
  if (faqs.length) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    })
  }
  return { '@context': 'https://schema.org', '@graph': graph }
}

function RelatedList({ tools }: { tools: CatalogTool[] }) {
  return (
    <ul className="space-y-1">
      {tools.map((t) => {
        const Icon = toolIcon(t.href)
        return (
          <li key={t.href}>
            <Link
              href={t.href}
              className="group flex min-h-[44px] items-center gap-3 rounded-lg px-2 text-sm font-medium text-sg-ink transition-colors duration-150 hover:bg-sg-chip"
            >
              <span className="flex h-8 w-8 flex-none items-center justify-center rounded-lg border border-sg-line bg-white">
                <Icon className="h-4 w-4 text-sg-teal" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1 truncate">{t.name}</span>
              <ArrowRight className="h-4 w-4 flex-none text-sg-muted opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

/**
 * The text under a tool (direction E): a sticky "On this page" menu with related tools,
 * the sections as cards that open with their key sentence, and the FAQ.
 * Everything is in the server HTML, so search engines and AI assistants can read it.
 */
export default function ToolContent({ sections, faqs, schemaId = 'tool-schema' }: ToolContentProps) {
  const { tool, category } = useCurrentTool()
  const related = (category?.tools || []).filter((t) => t.href !== tool?.href).slice(0, 5)
  const guides = useToolGuides()
  const items = sections.map((s) => ({ ...s, id: slugify(s.h2) }))
  const toc = [...items.map((s) => ({ id: s.id, label: s.h2 })), ...(faqs.length ? [{ id: 'faq', label: 'FAQ' }] : [])]

  return (
    <>
      <JsonLd id={schemaId} data={buildSchema(tool, category, faqs)} />

      <section aria-label={tool ? `About ${tool.name}` : 'About this tool'} className="pb-16 pt-12 sm:pt-16">
        <div className="mx-auto grid max-w-[1200px] gap-10 px-5 sm:px-8 lg:grid-cols-[230px_minmax(0,1fr)]">
          {/* Side menu: wide screens */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-8">
              <nav aria-label="On this page">
                <p className="mb-2 px-2 font-mono text-[11px] font-medium uppercase tracking-wide text-sg-muted">On this page</p>
                <ul className="space-y-0.5 border-l border-sg-line">
                  {toc.map((t) => (
                    <li key={t.id}>
                      <a
                        href={`#${t.id}`}
                        className="-ml-px block border-l border-transparent py-1.5 pl-3 text-sm text-sg-body transition-colors hover:border-sg-teal hover:text-sg-ink"
                      >
                        {t.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
              {related.length > 0 && (
                <div>
                  <p className="mb-2 px-2 font-mono text-[11px] font-medium uppercase tracking-wide text-sg-muted">Related tools</p>
                  <RelatedList tools={related} />
                </div>
              )}
              {guides.length > 0 && (
                <div>
                  <p className="mb-2 px-2 font-mono text-[11px] font-medium uppercase tracking-wide text-sg-muted">From the blog</p>
                  <GuideList guides={guides} />
                </div>
              )}
            </div>
          </aside>

          <div className="min-w-0 space-y-5">
            {/* Short menu: phones and tablets */}
            <nav aria-label="On this page" className="-mx-5 overflow-x-auto px-5 lg:hidden">
              <ul className="flex w-max gap-2">
                {toc.map((t) => (
                  <li key={t.id}>
                    <a href={`#${t.id}`} className="inline-flex min-h-[36px] items-center rounded-full border border-sg-line bg-white px-3.5 text-sm font-medium text-sg-ink">
                      {t.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            {items.map((section) => {
              const paras = section.content.split('\n\n').filter(Boolean)
              const [lead, rest] = splitLead(paras[0] || '')
              return (
                <article key={section.id} id={section.id} className="scroll-mt-24 rounded-mod border border-sg-line bg-white p-6 sm:p-8">
                  <h2 className="text-[22px] font-semibold leading-tight tracking-[-0.015em] text-sg-ink sm:text-[26px]">{section.h2}</h2>
                  <div className="mt-4 max-w-[70ch] space-y-4 text-base leading-[1.7] text-sg-body sm:text-[17px]">
                    <p>
                      <strong className="font-semibold text-sg-ink">{lead}</strong>
                      {rest && ` ${rest}`}
                    </p>
                    {paras.slice(1).map((p, j) => (
                      <p key={j}>{p}</p>
                    ))}
                  </div>
                </article>
              )
            })}

            {faqs.length > 0 && (
              <div id="faq" className="scroll-mt-24 pt-4">
                <h2 className="mb-4 text-[22px] font-semibold leading-tight tracking-[-0.015em] text-sg-ink sm:text-[26px]">
                  Frequently asked questions
                </h2>
                <div className="grid items-start gap-3 md:grid-cols-2">
                  {faqs.map((faq, i) => (
                    <details key={i} className="group rounded-xl border border-sg-line bg-white open:shadow-mod">
                      <summary className="flex min-h-[56px] cursor-pointer list-none items-start justify-between gap-4 px-5 py-4 text-left [&::-webkit-details-marker]:hidden">
                        <h3 className="text-base font-semibold text-sg-ink">{faq.q}</h3>
                        <ChevronDown className="mt-0.5 h-5 w-5 flex-none text-sg-muted transition-transform duration-150 group-open:rotate-180" aria-hidden="true" />
                      </summary>
                      <p className="border-t border-sg-hair px-5 pb-5 pt-4 text-base leading-relaxed text-sg-body">{faq.a}</p>
                    </details>
                  ))}
                </div>
              </div>
            )}

            {guides.length > 0 && <GuideCards guides={guides} heading={tool ? `Guides that use ${tool.name}` : 'Guides from the blog'} />}

            {related.length > 0 && (
              <div className="rounded-mod border border-sg-line bg-white p-4 lg:hidden">
                <p className="mb-2 px-2 font-mono text-[11px] font-medium uppercase tracking-wide text-sg-muted">Related tools</p>
                <RelatedList tools={related} />
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
